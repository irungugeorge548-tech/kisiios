import { conn, cors, session, enc, vaultOf, mask, normPhone, eatTs, base } from '../lib/db.js';

const MP = ['env','consumerKey','consumerSecret','shortcode','passkey','till'];
const SM = ['username','apiKey','senderId'];
const pick = (src, keys) => { const o={}; keys.forEach(k=>{ if(src[k]!==undefined && String(src[k]).trim()!=='') o[k]=String(src[k]).trim(); }); return o; };

async function tokenFor(v){
  const b = v.env==='production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';
  const auth = Buffer.from(`${v.consumerKey}:${v.consumerSecret}`).toString('base64');
  const r = await fetch(`${b}/oauth/v1/generate?grant_type=client_credentials`,{headers:{Authorization:`Basic ${auth}`}});
  const j = await r.json();
  if(!j.access_token) throw new Error(j.errorMessage||'Daraja rejected the Consumer Key/Secret');
  return { token:j.access_token, b };
}
export default async function handler(req,res){
  if(cors(req,res)) return;
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured on server'});
  let c;
  try{
    c = await conn();
    const s = await session(c, req);
    if(!s) return res.status(401).json({error:'Sign in first'});
    if(s.role!=='owner') return res.status(403).json({error:'Owner only'});
    const pass = req.query.pass || req.body?.pass;
    if(!pass) return res.status(400).json({error:'Workspace passphrase required to unlock credentials'});

    if(req.method==='GET'){
      const v = await vaultOf(c, s.workspace, pass);
      const m=v.mpesa||{}, a=v.sms||{};
      return res.status(200).json({
        mpesa:{ env:m.env||'sandbox', shortcode:m.shortcode||'', till:m.till||'', consumerKey:mask(m.consumerKey), consumerSecret:mask(m.consumerSecret), passkey:mask(m.passkey),
          ready: !!(m.consumerKey&&m.consumerSecret&&m.shortcode&&m.passkey) },
        sms:{ username:a.username||'', senderId:a.senderId||'', apiKey:mask(a.apiKey), ready: !!(a.username&&a.apiKey) },
        updated: v.updated||0,
      });
    }
    const b = req.body||{};
    const cur = await vaultOf(c, s.workspace, pass);
    if(b.action==='save'){
      const next = { mpesa:{ ...(cur.mpesa||{}), ...pick(b.mpesa||{}, MP) }, sms:{ ...(cur.sms||{}), ...pick(b.sms||{}, SM) }, updated:Date.now() };
      if(next.mpesa.till && !next.mpesa.shortcode) return res.status(400).json({error:'Enter the head-office shortcode that owns the Till (usually 174379-style paybill or your till number)'});
      await c.execute('INSERT INTO vault(workspace,payload,updated) VALUES(?,?,?) ON DUPLICATE KEY UPDATE payload=VALUES(payload), updated=VALUES(updated)',
        [s.workspace, JSON.stringify(enc(next, pass)), Date.now()]);
      return res.status(200).json({ok:true});
    }
    if(b.action==='test-sms'){
      const a = cur.sms||{};
      if(!a.username||!a.apiKey) return res.status(400).json({error:'Save Africa\'s Talking username + API key first'});
      const to = normPhone(b.to); if(!to) return res.status(400).json({error:'Enter a valid Kenyan number to test'});
      const ep = a.username==='sandbox' ? 'https://api.sandbox.africastalking.com/version1/messaging' : 'https://api.africastalking.com/version1/messaging';
      const form = new URLSearchParams({ username:a.username, to:'+'+to, message:'ShineCity OS test: SMS is connected. You can now send client confirmations and reminders.' });
      if(a.senderId) form.set('from', a.senderId);
      const r = await fetch(ep,{method:'POST',headers:{apiKey:a.apiKey,Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:form.toString()});
      const j = await r.json().catch(()=>({}));
      const rec = j?.SMSMessageData?.Recipients?.[0];
      const ok = rec && (rec.statusCode===101||rec.statusCode===100||rec.status==='Success');
      await c.execute('INSERT INTO sms_log(workspace,recipient,message,status,cost,created) VALUES(?,?,?,?,?,?)',[s.workspace,to,'SETUP TEST',rec?.status||'error',rec?.cost||'',Date.now()]);
      return ok ? res.status(200).json({ok:true, detail:`${rec.status} Â· ${rec.cost||''}`}) : res.status(502).json({error:rec?.status||j?.SMSMessageData?.Message||'Gateway rejected'});
    }
    if(b.action==='test-mpesa'){
      const m = cur.mpesa||{};
      if(!m.consumerKey||!m.consumerSecret||!m.shortcode||!m.passkey) return res.status(400).json({error:'Save Consumer Key, Secret, Shortcode and Passkey first'});
      const phone = normPhone(b.phone); if(!phone) return res.status(400).json({error:'Enter a valid Safaricom number to test'});
      const amount = Math.max(1, Math.round(+b.amount||1));
      const { token, b:hb } = await tokenFor(m);
      const ts = eatTs();
      const payload = { BusinessShortCode:String(m.shortcode), Password:Buffer.from(String(m.shortcode)+m.passkey+ts).toString('base64'), Timestamp:ts,
        TransactionType: m.till ? 'CustomerBuyGoodsOnline' : 'CustomerPayBillOnline', Amount:amount, PartyA:phone, PartyB:String(m.till||m.shortcode), PhoneNumber:phone,
        CallBackURL:`${base(req)}/api/mpesa-callback`, AccountReference:'ShineCity Test', TransactionDescription:'Setup test' };
      const r = await fetch(`${hb}/mpesa/stkpush/v1/processrequest`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const j = await r.json();
      if(j.ResponseCode!=='0') return res.status(502).json({error:j.ResponseDescription||j.errorMessage||'STK rejected'});
      await c.execute(`INSERT INTO mpesa_requests(checkout_id,merchant_id,workspace,job_id,phone,amount,status,created) VALUES(?,?,?,?,?,?, 'pending', ?)`,
        [j.CheckoutRequestID, j.MerchantRequestID, s.workspace, 'SETUP', phone, amount, Date.now()]);
      return res.status(200).json({ok:true, checkout:j.CheckoutRequestID, detail:'Prompt sent â€” enter M-Pesa PIN on the test phone'});
    }
    return res.status(400).json({error:'Unknown action'});
  }catch(e){ return res.status(500).json({error:'server error', detail:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}

