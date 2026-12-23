import { conn, sha, cors } from '../lib/db.js';
export default async function handler(req,res){
  if(cors(req,res)) return;
  if(!process.env.TIDB_HOST) return res.status(500).json({error:'Database not configured on server'});
  let c;
  try{
    c = await conn();
    if(req.method==='GET'){
      const {id,pass}=req.query;
      if(!id||!pass) return res.status(400).json({error:'id and pass required'});
      const [r]=await c.execute('SELECT pass_hash,data,updated FROM workspaces WHERE id=?',[String(id).slice(0,80)]);
      if(!r.length) return res.status(200).json({data:null,updated:0});
      if(r[0].pass_hash!==sha(pass)) return res.status(403).json({error:'Wrong workspace passphrase'});
      return res.status(200).json({data:JSON.parse(r[0].data), updated:Number(r[0].updated)});
    }
    if(req.method==='POST'){
      const {id,pass,data,updated}=req.body||{};
      if(!id||!pass||!data) return res.status(400).json({error:'id, pass, data required'});
      const wid=String(id).slice(0,80), ph=sha(pass), up=Number(updated)||Date.now();
      const [r]=await c.execute('SELECT pass_hash,updated FROM workspaces WHERE id=?',[wid]);
      if(r.length){
        if(r[0].pass_hash!==ph) return res.status(403).json({error:'Wrong workspace passphrase'});
        if(Number(r[0].updated)>up) return res.status(200).json({ok:true,kept:'newer-cloud'});
        await c.execute('UPDATE workspaces SET data=?,updated=? WHERE id=?',[JSON.stringify(data),up,wid]);
      } else {
        await c.execute('INSERT INTO workspaces(id,pass_hash,data,updated) VALUES(?,?,?,?)',[wid,ph,JSON.stringify(data),up]);
      }
      return res.status(200).json({ok:true,updated:up});
    }
    return res.status(405).json({error:'method not allowed'});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}); }
  finally{ if(c) await c.end().catch(()=>{}); }
}