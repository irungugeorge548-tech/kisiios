import { conn, cors, session, vaultOf, normPhone, eatTs, base } from '../lib/db.js';
const clean = s => String(s||'').replace(/[^A-Za-z0-9]/g,'').slice(0,12) || 'ShineCity';
async function tokenFor(v){
  const hb = v.env==='production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';
  const r = await fetch(`${hb}/oauth/v1/generate?grant_type=client_credentials`,{headers:{Authorization:'Basic '+Buffer.from(`${v.consumerKey}:${v.consumerSecret}`).toString('base64')}});
  const j = await r.json();
  if(!j.access_token) throw new Error('OAuth rejected: '+(j.errorMessage||'check Consumer Key/Secret'));
  return { token:j.access_token, hb };
}
export default async function handler(req,res){
  if(cors(req,res)) return;
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured'});
  let c;
  try{
    c = await conn();
    const s = await session(c, req);
    if(!s) return res.status(401).json({error:'Sign in first'});
    if(s.role!=='owner') return res.status(403).json({error:'Owner only'});
    const pass = req.query.pass || req.body?.pass;
    if(!pass) return res.status(400).json({error:'Passphrase required'});
    if(req.method==='GET'){
      const v = await vaultOf(c, s.workspace, pass); const m=v.mpesa||{}, a=v.sms||{};
      return res.status(200).json({
        mpesa:{env:m.env||'sandbox',shortcode:m.shortcode||'',till:m.till||'',consumerKey:m.consumerKey?('••••'+String(m.consumerKey).slice(-4)):'',consumerSecret:m.consumerSecret?('••••'+String(m.consumerSecret).slice(-4)):'',passkey:m.passkey?('••••'+String(m.passkey).slice(-4)):'',ready:!!(m.consumerKey&&m.consumerSecret&&m.shortcode&&m.passkey)},
        sms:{username:a.username||'',senderId:a.senderId||'',apiKey:a.apiKey?('••••'+String(a.apiKey).slice(-4)):'',ready:!!(a.username&&a.apiKey)},
        updated:v.updated||0});
    }
    const b = req.body||{};
    const cur = await vaultOf(c, s.workspace, pass);
    if(b.action==='save'){
      const pick=(src,keys)=>{const o={};keys.forEach(k=>{if(src[k]!==undefined&&String(src[k]).trim()!=='')o[k]=String(src[k]).trim();});return o;};
      const next={mpesa:{...(cur.mpesa||{}),...pick(b.mpesa||{},['env','consumerKey','consumerSecret','shortcode','passkey','till'])},sms:{...(cur.sms||{}),...pick(b.sms||{},['username','apiKey','senderId'])},updated:Date.now()};
      await c.execute('INSERT INTO vault(workspace,blob,updated) VALUES(?,?,?) ON DUPLICATE KEY UPDATE blob=VALUES(blob),updated=VALUES(updated)',[s.workspace,JSON.stringify((await import('../lib/db.js')).enc(next,pass)),Date.now()]);
      return res.status(200).json({ok:true});
    }
    if(b.action==='test-sms'){
      const a = cur.sms||{};
      if(!a.username||!a.apiKey) return res.status(400).json({error:'No SMS credentials — paste Africa\'s Talking username + API key first'});
      const to = normPhone(b.to); if(!to) return res.status(400).json({error:'Enter a valid Kenyan number'});
      const ep = a.username==='sandbox' ? 'https://api.sandbox.africastalking.com/version1/messaging' : 'https://api.africastalking.com/version1/messaging';
      const form = new URLSearchParams({username:a.username,to:'+'+to,message:'ShineCity OS test: SMS is connected.'});
      if(a.senderId && a.username!=='sandbox') form.set('from',a.senderId);
      const r = await fetch(ep,{method:'POST',headers:{apiKey:a.apiKey,Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:form.toString()});
      const j = await r.json().catch(()=>({}));
      const rec = j?.SMSMessageData?.Recipients?.[0];
      const ok = rec && (rec.statusCode===101||rec.statusCode===100||rec.status==='Success');
      await c.execute('INSERT INTO sms_log(workspace,recipient,message,status,cost,created) VALUES(?,?,?,?,?,?)',[s.workspace,to,'SETUP TEST',rec?.status||JSON.stringify(j).slice(0,80),rec?.cost||'',Date.now()]);
      return ok ? res.status(200).json({ok:true,detail:rec.status+' · '+(rec.cost||'')}) : res.status(502).json({error:'AT: '+(rec?.status||j?.SMSMessageData?.Message||JSON.stringify(j).slice(0,120))});
    }
    if(b.action==='test-mpesa'){
      const m = cur.mpesa||{};
      if(!m.consumerKey||!m.consumerSecret||!m.shortcode||!m.passkey) return res.status(400).json({error:'Save Consumer Key, Secret, Shortcode and Passkey first'});
      const phone = normPhone(b.phone); if(!phone) return res.status(400).json({error:'Enter a valid number'});
      const amount = Math.max(1, Math.round(+b.amount||1));
      let tk; try{ tk = await tokenFor(m); }catch(e){ return res.status(502).json({error:e.message}); }
      const ts = eatTs();
      const payload = {BusinessShortCode:String(m.shortcode),Password:Buffer.from(String(m.shortcode)+m.passkey+ts).toString('base64'),Timestamp:ts,TransactionType:m.till?'CustomerBuyGoodsOnline':'CustomerPayBillOnline',Amount:amount,PartyA:phone,PartyB:String(m.till||m.shortcode),PhoneNumber:phone,CallBackURL:`${base(req)}/api/mpesa-callback`,AccountReference:clean('ShineCityTest'),TransactionDescription:clean('Test')};
      const r = await fetch(`${tk.hb}/mpesa/stkpush/v1/processrequest`,{method:'POST',headers:{Authorization:`Bearer ${tk.token}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const j = await r.json().catch(()=>({}));
      if(j.ResponseCode!=='0') return res.status(502).json({error:`Daraja [${j.ResponseCode}] ${j.ResponseDescription||j.errorMessage||'rejected'}`,sent:{ref:payload.AccountReference,desc:payload.TransactionDescription,type:payload.TransactionType,partyB:payload.PartyB,amount:payload.Amount}});
      await c.execute(`INSERT INTO mpesa_requests(checkout_id,merchant_id,workspace,job_id,phone,amount,status,created) VALUES(?,?,?,?,?,?, 'pending', ?)`,[j.CheckoutRequestID,j.MerchantRequestID,s.workspace,'SETUP',phone,amount,Date.now()]);
      return res.status(200).json({ok:true,checkout:j.CheckoutRequestID,detail:'Prompt sent — sandbox may not ring the phone'});
    }
    return res.status(400).json({error:'Unknown action'});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}