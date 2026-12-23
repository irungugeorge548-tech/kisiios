import QRCode from 'qrcode';
import { cors } from '../lib/db.js';
export default async function handler(req,res){
  if(cors(req,res)) return;
  const text = String(req.query.text||'').slice(0,600);
  if(!text) return res.status(400).send('text required');
  try{
    const svg = await QRCode.toString(text,{type:'svg',margin:1,errorCorrectionLevel:'M',color:{dark:'#101c56',light:'#ffffff'}});
    res.setHeader('Content-Type','image/svg+xml');
    res.setHeader('Cache-Control','public, max-age=86400');
    return res.status(200).send(svg);
  }catch(e){ return res.status(500).send('qr error'); }
}