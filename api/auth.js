import crypto from 'crypto';
import { conn, cors, workspace, session, saveWorkspace, pinHash, sha } from '../lib/db.js';

const DAY = 12*3600*1000;
function snapshot(w, user){
  const d = w.data, role = user.role;
  const myJobs = (d.jobs||[]).filter(j => role==='supervisor' ? true : (j.staffIds||[]).includes(user.id));
  const cids = new Set(myJobs.map(j=>j.clientId));
  return {
    biz:{ name:d.biz?.name, phone:d.biz?.phone, currency:d.biz?.currency||'KES', tagline:d.biz?.tagline||'', tiktok:d.biz?.tiktok||'' },
    policies:{ consentRequired:d.policies?.consentRequired!==false, requireDoneApproval:d.policies?.requireDoneApproval!==false },
    checklists:d.checklists||{},
    jobs: myJobs.map(j=>({ id:j.id, clientId:j.clientId, service:j.service, date:j.date, time:j.time, address:j.address,
      staffIds:j.staffIds||[], status:j.status, notes:j.notes, checks:j.checks||{}, consent:!!j.consent,
      pendingDone:!!j.pendingDone, photos:(d.photos||[]).filter(p=>p.jobId===j.id),
      money: role==='supervisor' ? { total:(j.items||[]).reduce((s,l)=>s+(+l.qty||0)*(+l.price||0),0), paid:(d.payments||[]).filter(p=>p.jobId===j.id).reduce((s,p)=>s+ +p.amount,0) } : null })),
    clients:(d.clients||[]).filter(c=>cids.has(c.id)).map(c=>({ id:c.id, name:c.name, phone:c.phone, location:c.location })),
    staff:(d.staff||[]).map(s=>({ id:s.id, name:s.name, role:s.role })),
    stock: role==='supervisor' ? (d.stock||[]) : [],
  };
}
export default async function handler(req,res){
  if(cors(req,res)) return;
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured on server'});
  let c;
  try{
    c = await conn();
    if(req.method==='GET'){
      const w = await workspace(c, req.query.w);
      if(!w) return res.status(404).json({error:'Workspace not found'});
      return res.status(200).json({ biz:w.data.biz?.name||'ShineCity', users:(w.data.users||[]).filter(u=>u.active).map(u=>({id:u.id,name:u.name,role:u.role})) });
    }
    const b = req.body||{};
    if(b.action==='login'){
      const w = await workspace(c, b.w);
      if(!w) return res.status(404).json({error:'Workspace not found'});
      const u = (w.data.users||[]).find(x=>x.id===b.userId && x.active);
      if(!u) return res.status(403).json({error:'User not found or inactive'});
      if(u.pinHash !== pinHash(b.pin) && u.pinHash !== sha(String(b.pin))) return res.status(403).json({error:'Wrong PIN'});
      const token = crypto.randomBytes(24).toString('hex');
      await c.execute('INSERT INTO sessions(token,workspace,user_id,role,expires) VALUES(?,?,?,?,?)',[token,w.id,u.id,u.role,Date.now()+DAY]);
      return res.status(200).json({ token, role:u.role, user:{id:u.id,name:u.name,role:u.role}, data:snapshot(w,u) });
    }
    const s = await session(c, req);
    if(!s) return res.status(401).json({error:'Session expired — sign in again'});
    if(b.action==='logout'){ await c.execute('DELETE FROM sessions WHERE token=?',[s.token]); return res.status(200).json({ok:true}); }
    const w = await workspace(c, s.workspace);
    if(!w) return res.status(404).json({error:'Workspace missing'});
    if(b.action==='refresh'){
      const u=(w.data.users||[]).find(x=>x.id===s.userId);
      return res.status(200).json({ data:snapshot(w,u||{id:s.userId,role:s.role}) });
    }
    if(b.action==='updateJob'){
      const j = (w.data.jobs||[]).find(x=>x.id===b.jobId);
      if(!j) return res.status(404).json({error:'Job not found'});
      if(s.role!=='supervisor' && !(j.staffIds||[]).includes(s.userId)) return res.status(403).json({error:'Not your job'});
      const p = b.patch||{};
      if(p.checks) j.checks = p.checks;
      if(typeof p.consent==='boolean'){ j.consent=p.consent; j.consentAt=new Date().toISOString(); }
      if(p.status){
        if(p.status==='Done' && s.role!=='owner' && w.data.policies?.requireDoneApproval!==false){ j.pendingDone=true; }
        else { j.status=p.status; j.pendingDone=false; }
      }
      if(p.photo && String(p.photo.dataUrl||'').length < 900000){
        w.data.photos = w.data.photos||[];
        if(w.data.photos.filter(x=>x.jobId===j.id).length < 8)
          w.data.photos.push({ id:crypto.randomBytes(5).toString('hex'), jobId:j.id, kind:p.photo.kind==='before'?'before':'after', dataUrl:p.photo.dataUrl, at:new Date().toISOString().slice(0,10) });
      }
      if(p.payment && s.role==='supervisor'){
        w.data.payments = w.data.payments||[];
        w.data.payments.push({ id:crypto.randomBytes(5).toString('hex'), jobId:j.id, amount:+p.payment.amount||0, method:p.payment.method||'Cash', code:String(p.payment.code||'').toUpperCase(), date:new Date().toISOString().slice(0,10) });
      }
      if(p.stockDelta && s.role==='supervisor'){
        const it=(w.data.stock||[]).find(x=>x.id===p.stockDelta.id);
        if(it) it.qty=Math.max(0, +it.qty + (+p.stockDelta.d||0));
      }
      w.data.audit = w.data.audit||[];
      w.data.audit.unshift({ at:new Date().toISOString(), who:s.userId, act:'staff update', target:j.id, detail:Object.keys(p).join(',') });
      w.data.audit = w.data.audit.slice(0,600);
      await saveWorkspace(c, w.id, w.data);
      const u=(w.data.users||[]).find(x=>x.id===s.userId);
      return res.status(200).json({ ok:true, data:snapshot(w,u||{id:s.userId,role:s.role}) });
    }
    return res.status(400).json({error:'Unknown action'});
  }catch(e){ return res.status(500).json({error:'server error', detail:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}