import { conn, cors } from '../lib/db.js';
export default async function handler(req,res){
  if(cors(req,res)) return;
  if(req.method!=='POST') return res.status(200).json({ResultCode:0,ResultDesc:'Accepted'});
  let c;
  try{
    const cb = req.body?.Body?.stkCallback;
    if(!cb?.CheckoutRequestID) return res.status(200).json({ResultCode:0,ResultDesc:'Accepted'});
    const items = cb.CallbackMetadata?.Item||[];
    const get = n => items.find(i=>i.Name===n)?.Value;
    const ok = Number(cb.ResultCode)===0;
    const st = ok?'success':(Number(cb.ResultCode)===1032?'cancelled':Number(cb.ResultCode)===1037?'timeout':'failed');
    c = await conn();
    await c.execute('UPDATE mpesa_requests SET status=?, result_code=?, result_desc=?, receipt=?, paid_at=? WHERE checkout_id=?',
      [st,String(cb.ResultCode),String(cb.ResultDesc||'').slice(0,250), ok?String(get('MpesaReceiptNumber')||''):null, ok?Date.now():null, cb.CheckoutRequestID]);
  }catch(e){} finally{ if(c) await c.end().catch(()=>{}); }
  return res.status(200).json({ResultCode:0,ResultDesc:'Accepted'});
}
