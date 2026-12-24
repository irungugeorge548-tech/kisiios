import mysql from 'mysql2/promise';
import crypto from 'crypto';

export const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
export const pinHash = p => cyrb('sc-pin-v1:' + String(p));
const vaultKey = pass => crypto.createHash('sha256').update('sc-vault-v1:' + String(pass)).digest();

export function enc(obj, pass){
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', vaultKey(pass), iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return { iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') };
}
export function dec(payload, pass){
  try{
    const d = crypto.createDecipheriv('aes-256-gcm', vaultKey(pass), Buffer.from(payload.iv,'base64'));
    d.setAuthTag(Buffer.from(payload.tag,'base64'));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(payload.data,'base64')), d.final()]).toString('utf8'));
  }catch(e){ return null; }
}
export function cors(req,res){
  res.setHeader('Access-Control-Allow-Origin',req.headers.origin||'*');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  if(req.method==='OPTIONS'){ res.status(204).end(); return true; }
  return false;
}
export async function conn(){
  const c = await mysql.createConnection({
    host: process.env.TIDB_HOST, port: Number(process.env.TIDB_PORT||4000),
    user: process.env.TIDB_USER, password: process.env.TIDB_PASSWORD,
    database: process.env.TIDB_DATABASE||'shinecity',
    ssl:{ minVersion:'TLSv1.2', rejectUnauthorized:true }, connectTimeout: 8000,
  });
  if(!globalThis.__scT){
    globalThis.__scT = true;
    await c.execute(`CREATE TABLE IF NOT EXISTS workspaces(id VARCHAR(80) PRIMARY KEY, pass_hash CHAR(64) NOT NULL, data LONGTEXT NOT NULL, updated BIGINT NOT NULL)`);
    await c.execute(`CREATE TABLE IF NOT EXISTS sessions(token CHAR(48) PRIMARY KEY, workspace VARCHAR(80), user_id VARCHAR(40), role VARCHAR(20), expires BIGINT)`);
    await c.execute(`CREATE TABLE IF NOT EXISTS vault(workspace VARCHAR(80) PRIMARY KEY, payload LONGTEXT, updated BIGINT)`);
    await c.execute(`CREATE TABLE IF NOT EXISTS leads(id VARCHAR(40) PRIMARY KEY, workspace VARCHAR(80), payload LONGTEXT, estimate INT, status VARCHAR(20) DEFAULT 'new', created BIGINT, INDEX w(workspace,status))`);
    await c.execute(`CREATE TABLE IF NOT EXISTS throttle(k VARCHAR(120) PRIMARY KEY, hits INT, window_start BIGINT)`);
    await c.execute(`CREATE TABLE IF NOT EXISTS mpesa_requests(checkout_id VARCHAR(120) PRIMARY KEY, merchant_id VARCHAR(120), workspace VARCHAR(80), job_id VARCHAR(40), phone VARCHAR(20), amount DECIMAL(12,2), status VARCHAR(20) DEFAULT 'pending', result_code VARCHAR(10), result_desc VARCHAR(255), receipt VARCHAR(40), created BIGINT, paid_at BIGINT, INDEX ws(workspace,status))`);
    await c.execute(`CREATE TABLE IF NOT EXISTS sms_log(id BIGINT AUTO_INCREMENT PRIMARY KEY, workspace VARCHAR(80), recipient VARCHAR(20), message TEXT, status VARCHAR(60), cost VARCHAR(20), created BIGINT)`);
  }
  return c;
}
export async function workspace(c, id){
  const [r] = await c.execute('SELECT pass_hash, data, updated FROM workspaces WHERE id=?',[String(id||'').slice(0,80)]);
  if(!r.length) return null;
  let data={}; try{ data=JSON.parse(r[0].data); }catch(e){}
  return { id:String(id).slice(0,80), pass_hash:r[0].pass_hash, data, updated:Number(r[0].updated) };
}
export async function saveWorkspace(c, id, data){
  await c.execute('UPDATE workspaces SET data=?, updated=? WHERE id=?',[JSON.stringify(data), Date.now(), String(id).slice(0,80)]);
}
export async function authPass(c, id, pass){
  const w = await workspace(c, id);
  return w && pass && w.pass_hash === sha(pass) ? w : null;
}
export async function session(c, req){
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : (req.query?.token || req.body?.token || '');
  if(!token) return null;
  const [r] = await c.execute('SELECT * FROM sessions WHERE token=?',[String(token).slice(0,48)]);
  if(!r.length || Number(r[0].expires) < Date.now()) return null;
  return { token, workspace:r[0].workspace, userId:r[0].user_id, role:r[0].role };
}
export async function vaultOf(c, ws, pass){
  const [r] = await c.execute('SELECT payload FROM vault WHERE workspace=?',[ws]);
  if(!r.length) return {};
  try{ return dec(JSON.parse(r[0].payload), pass) || {}; }catch(e){ return {}; }
}
export function normPhone(p){
  let d=String(p||'').replace(/\D/g,'');
  if(d.startsWith('0')) d='254'+d.slice(1);
  if(/^[71]/.test(d)) d='254'+d;
  return d.startsWith('254') && d.length===12 ? d : null;
}
export const eatTs = () => new Date(Date.now()+3*3600*1000).toISOString().replace(/[-:T]/g,'').slice(0,14);
export const base = req => `${req.headers['x-forwarded-proto']||'https'}://${req.headers.host}`;
export const ipOf = req => String(req.headers['x-forwarded-for']||'').split(',')[0].trim() || 'local';
export async function throttle(c, key, max, windowMs){
  const now=Date.now();
  const [r]=await c.execute('SELECT hits, window_start FROM throttle WHERE k=?',[key.slice(0,120)]);
  if(!r.length){ await c.execute('INSERT INTO throttle(k,hits,window_start) VALUES(?,1,?)',[key.slice(0,120),now]); return true; }
  if(now-Number(r[0].window_start) > windowMs){ await c.execute('UPDATE throttle SET hits=1, window_start=? WHERE k=?',[now,key.slice(0,120)]); return true; }
  if(Number(r[0].hits) >= max) return false;
  await c.execute('UPDATE throttle SET hits=hits+1 WHERE k=?',[key.slice(0,120)]); return true;
}
export const mask = s => { const v=String(s||''); return v ? 'â€¢â€¢â€¢â€¢'+v.slice(-4) : ''; };

export const cyrb = str => { let h1=0xdeadbeef,h2=0x41c6ce57; for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);} h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909); return (h2>>>0).toString(16)+(h1>>>0).toString(16); };

