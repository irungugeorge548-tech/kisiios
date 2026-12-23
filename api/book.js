import crypto from 'crypto';
import { conn, cors, workspace, session, throttle, ipOf, normPhone } from '../lib/db.js';
import { computeLine, priceQuote, DEFAULT_POLICIES } from '../shared/pricing.js';

export default async function handler(req,res){
  if(cors(req,res)) return;
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured'});
  let c;
  try{
    c = await conn();
    if(req.method==='GET' && !req.query.action){
      const w = await workspace(c, req.query.w);
      if(!w) return res.status(404).json({error:'Booking page not found'});
      const d=w.data, pb=d.publicBooking||{};
      if(pb.enabled===false) return res.status(403).json({error:'Online booking is switched off'});
      return res.status(200).json({
        biz:{name:d.biz?.name||'ShineCity', phone:d.biz?.phone||'', currency:d.biz?.currency||'KES', tagline:d.biz?.tagline||'', tiktok:d.biz?.tiktok||''},
        headline: pb.headline||'Book a clean in 60 seconds', hours: pb.hours||'Mon-Sat, 8am-6pm', minNoticeDays: pb.minNoticeDays??1,
        rates:(d.rates||[]).filter(r=>r.active&&r.public!==false), addons:(d.addons||[]), zones:(d.zones||[]),
        policies:{...DEFAULT_POLICIES, ...(d.policies||{})}, services:[...new Set((d.rates||[]).map(r=>r.service))],
      });
    }
    const b = req.body||{};
    if(b.action==='list'){
      const s = await session(c,req); if(!s||s.role==='staff') return res.status(403).json({error:'Not allowed'});
      const [rows] = await c.execute('SELECT * FROM leads WHERE workspace=? ORDER BY created DESC LIMIT 100',[s.workspace]);
      return res.status(200).json({leads:rows.map(r=>({id:r.id, status:r.status, estimate:r.estimate, created:Number(r.created), ...JSON.parse(r.payload)}))});
    }
    if(b.action==='status'){
      const s = await session(c,req); if(!s||s.role==='staff') return res.status(403).json({error:'Not allowed'});
      await c.execute('UPDATE leads SET status=? WHERE id=? AND workspace=?',[String(b.status).slice(0,20), String(b.id).slice(0,40), s.workspace]);
      return res.status(200).json({ok:true});
    }
    const w = await workspace(c, b.w);
    if(!w) return res.status(404).json({error:'Booking page not found'});
    if((w.data.publicBooking||{}).enabled===false) return res.status(403).json({error:'Online booking is off'});
    if(String(b.company||'').trim()) return res.status(200).json({ok:true, ref:'ignored'});
    if(!(await throttle(c, 'lead:'+ipOf(req), 8, 10*60*1000))) return res.status(429).json({error:'Too many requests - please call us instead'});
    const phone = normPhone(b.phone);
    const name = String(b.name||'').trim().slice(0,80);
    if(!name||!phone) return res.status(400).json({error:'Name and a valid Safaricom number are required'});
    const inputs = Array.isArray(b.lines)?b.lines.slice(0,12):[];
    if(!inputs.length) return res.status(400).json({error:'Add at least one item to price'});
    const d=w.data, pol={...DEFAULT_POLICIES, ...(d.policies||{})};
    const lines = inputs.map(i=>computeLine(i, d.rates||[], d.addons||[])).filter(Boolean);
    if(!lines.length) return res.status(400).json({error:'Choose a service item'});
    const zone = (d.zones||[]).find(z=>z.id===b.zoneId);
    const day = String(b.date||'').slice(0,10);
    const dow = day ? new Date(day+'T12:00').getDay() : 1;
    const q = priceQuote(lines, { zoneFee:zone?.fee||0, urgent:!!b.urgent, weekend:dow===0||dow===6,
      urgentPct:pol.urgentPct, weekendPct:pol.weekendPct, discountPct:0, vatOn:pol.vatOn, vatPct:pol.vatPct, depositPct:pol.depositPct });
    const id = crypto.randomBytes(6).toString('hex');
    const payload = { name, phone, address:String(b.address||'').slice(0,140), zoneId:b.zoneId||'', zoneName:zone?.name||'',
      date:day, time:String(b.time||'').slice(0,5), notes:String(b.notes||'').slice(0,400), consent:!!b.consent,
      lines, quote:q, urgent:!!b.urgent, source:'self-booking' };
    await c.execute('INSERT INTO leads(id,workspace,payload,estimate,status,created) VALUES(?,?,?,?,?,?)',[id,w.id,JSON.stringify(payload),q.total,'new',Date.now()]);
    return res.status(200).json({ok:true, ref:id.slice(0,6).toUpperCase(), estimate:q.total, deposit:q.deposit, bizPhone:d.biz?.phone||''});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}
