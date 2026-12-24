import { conn, cors, authPass, session, vaultOf, normPhone, eatTs, base } from '../lib/db.js';

async function creds(c, req, b){
  const s = await session(c, req);
  if(s){ const v = await vaultOf(c, s.workspace, b.pass); if(v.mpesa?.consumerKey) return { ws:s.workspace, m:v.mpesa, role:s.role }; }
  const w = await authPass(c, b.id, b.pass);
  if(w){ const v = await vaultOf(c, w.id, b.pass); if(v.mpesa?.consumerKey) return { ws:w.id, m:v.mpesa, role:'owner' }; }
  if(process.env.MPESA_CONSUMER_KEY) return { ws:String(b.id||'env').slice(0,80), role:'owner', m:{
    env:process.env.MPESA_ENV, consumerKey:process.env.MPESA_CONSUMER_KEY, consumerSecret:process.env.MPESA_CONSUMER_SECRET,
    shortcode:process.env.MPESA_SHORTCODE, passkey:process.env.MPESA_PASSKEY, till:process.env.MPESA_TILL||'' } };
  return null;
}
async function token(m){
  const key = m.shortcode+m.consumerKey;
  const cache = globalThis.__tk ||= {};
  if(cache[key] && cache[key].exp>Date.now()) return cache[key];
  const hb = m.env==='production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';
  const r = await fetch(`${hb}/oauth/v1/generate?grant_type=client_credentials`,{headers:{Authorization:'Basic '+Buffer.from(`${m.consumerKey}:${m.consumerSecret}`).toString('base64')}});
  const j = await r.json();
  if(!j.access_token) throw new Error('Daraja OAuth failed â€” check Consumer Key/Secret and environment');
  return cache[key] = { t:j.access_token, hb, exp:Date.now()+(Number(j.expires_in||3599)-60)*1000 };
}
const RESULT = {'0':'success','1032':'cancelled','1037':'timeout','1':'failed','2001':'failed','17':'failed'};

export default async function handler(req,res){
  if(cors(req,res)) return;
  if(req.method==='GET'){
    let c; try{ c=await conn(); const s=await session(c,req);
      if(!s) return res.status(200).json({configured:false, reason:'sign in'});
      const v = await vaultOf(c, s.workspace, req.query.pass);
      const m = v.mpesa||{};
      return res.status(200).json({configured:!!(m.consumerKey&&m.shortcode&&m.passkey), sandbox:m.env!=='production', mode:m.till?'till':'paybill', source:'vault'});
    }catch(e){ return res.status(200).json({configured:false}); } finally{ if(c) await c.end().catch(()=>{}); }
  }
  if(req.method!=='POST') return res.status(405).json({error:'method not allowed'});
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured'});
  const b = req.body||{}; let c;
  try{
    c = await conn();
    const cr = await creds(c, req, b);
    if(!cr) return res.status(400).json({error:'No M-Pesa credentials â€” open Settings â†’ Payments & SMS Setup and paste your Till keys'});
    const { ws, m } = cr;
    if(b.action==='initiate'){
      const phone = normPhone(b.phone), amount = Math.round(+b.amount||0);
      if(!phone) return res.status(400).json({error:'Invalid Kenyan number'});
      if(amount<1) return res.status(400).json({error:'Amount must be at least KES 1'});
      const { t, hb } = await token(m);
      const ts = eatTs();
      const payload = { BusinessShortCode:String(m.shortcode), Password:Buffer.from(String(m.shortcode)+m.passkey+ts).toString('base64'), Timestamp:ts,
        TransactionType:m.till?'CustomerBuyGoodsOnline':'CustomerPayBillOnline', Amount:amount, PartyA:phone, PartyB:String(m.till||m.shortcode), PhoneNumber:phone,
        CallBackURL:`${base(req)}/api/mpesa-callback`, AccountReference:'ShineCity', TransactionDescription:'Cleaning service' };
      const r = await fetch(`${hb}/mpesa/stkpush/v1/processrequest`,{method:'POST',headers:{Authorization:`Bearer ${t}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const j = await r.json();
      if(j.ResponseCode!=='0') return res.status(502).json({error:j.ResponseDescription||j.errorMessage||'STK rejected'});
      await c.execute(`INSERT INTO mpesa_requests(checkout_id,merchant_id,workspace,job_id,phone,amount,status,created) VALUES(?,?,?,?,?,?, 'pending', ?)`,
        [j.CheckoutRequestID,j.MerchantRequestID,ws,String(b.jobId||'').slice(0,40),phone,amount,Date.now()]);
      return res.status(200).json({ok:true, checkout:j.CheckoutRequestID});
    }
    if(b.action==='status'){
      const [rows] = await c.execute('SELECT * FROM mpesa_requests WHERE checkout_id=? AND workspace=?',[String(b.checkout||''),ws]);
      if(!rows.length) return res.status(404).json({error:'Unknown request'});
      let row = rows[0];
      if(row.status==='pending' && Date.now()-Number(row.created)>9000){
        try{
          const { t, hb } = await token(m); const ts = eatTs();
          const r = await fetch(`${hb}/mpesa/stkpushquery/v1/query`,{method:'POST',headers:{Authorization:`Bearer ${t}`,'Content-Type':'application/json'},
            body:JSON.stringify({BusinessShortCode:String(m.shortcode),Password:Buffer.from(String(m.shortcode)+m.passkey+ts).toString('base64'),Timestamp:ts,CheckoutRequestID:b.checkout})});
          const q = await r.json(); const st = RESULT[String(q.ResultCode)];
          if(st==='success'){ await c.execute(`UPDATE mpesa_requests SET status='success', result_code='0', paid_at=? WHERE checkout_id=? AND status='pending'`,[Date.now(),b.checkout]); row.status='success'; }
          else if(st){ await c.execute('UPDATE mpesa_requests SET status=?, result_code=?, result_desc=? WHERE checkout_id=?',[st,String(q.ResultCode),String(q.ResultDesc||'').slice(0,250),b.checkout]); row={...row,status:st,result_desc:q.ResultDesc}; }
        }catch(_){}
      }
      return res.status(200).json({status:row.status, receipt:row.receipt||'', amount:Number(row.amount), jobId:row.job_id, desc:row.result_desc||''});
    }
    if(b.action==='reconcile'){
      const [rows] = await c.execute(`SELECT checkout_id,job_id,amount,receipt,paid_at FROM mpesa_requests WHERE workspace=? AND status='success' ORDER BY paid_at DESC LIMIT 120`,[ws]);
      return res.status(200).json({payments:rows.map(r=>({checkout:r.checkout_id,jobId:r.job_id,amount:Number(r.amount),receipt:r.receipt||'',paidAt:Number(r.paid_at||0)}))});
    }
    return res.status(400).json({error:'Unknown action'});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}
