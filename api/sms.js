import { conn, cors, authPass, session, vaultOf, normPhone } from '../lib/db.js';
export default async function handler(req,res){
  if(cors(req,res)) return;
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured'});
  let c;
  try{
    c = await conn();
    if(req.method==='GET'){
      const s = await session(c,req);
      if(!s) return res.status(200).json({configured:false});
      const v = await vaultOf(c, s.workspace, req.query.pass);
      const a = v.sms||{};
      return res.status(200).json({configured:!!(a.username&&a.apiKey), sandbox:a.username==='sandbox', senderId:a.senderId||''});
    }
    const b = req.body||{};
    let ws=null, a=null;
    const s = await session(c, req);
    if(s){ const v=await vaultOf(c,s.workspace,b.pass); if(v.sms?.apiKey){ ws=s.workspace; a=v.sms; } }
    if(!a){ const w=await authPass(c,b.id,b.pass); if(w){ const v=await vaultOf(c,w.id,b.pass); if(v.sms?.apiKey){ ws=w.id; a=v.sms; } } }
    if(!a && process.env.AT_API_KEY){ ws=String(b.id||'env').slice(0,80); a={username:process.env.AT_USERNAME,apiKey:process.env.AT_API_KEY,senderId:process.env.AT_SENDER_ID}; }
    if(!a) return res.status(400).json({error:'No SMS credentials — Settings → Payments & SMS Setup'});
    const to = normPhone(b.to), msg = String(b.message||'').trim().slice(0,640);
    if(!to) return res.status(400).json({error:'Invalid Kenyan number'});
    if(!msg) return res.status(400).json({error:'Empty message'});
    const ep = a.username==='sandbox' ? 'https://api.sandbox.africastalking.com/version1/messaging' : 'https://api.africastalking.com/version1/messaging';
    const form = new URLSearchParams({username:a.username, to:'+'+to, message:msg});
    if(a.senderId) form.set('from', a.senderId);
    const r = await fetch(ep,{method:'POST',headers:{apiKey:a.apiKey,Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:form.toString()});
    const j = await r.json().catch(()=>({}));
    const rec = j?.SMSMessageData?.Recipients?.[0];
    const ok = rec && (rec.statusCode===101||rec.statusCode===100||rec.status==='Success');
    await c.execute('INSERT INTO sms_log(workspace,recipient,message,status,cost,created) VALUES(?,?,?,?,?,?)',[ws,to,msg,rec?.status||'error',rec?.cost||'',Date.now()]);
    if(!ok) return res.status(502).json({error:rec?.status||j?.SMSMessageData?.Message||'Gateway rejected'});
    return res.status(200).json({ok:true, cost:rec.cost, status:rec.status});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}