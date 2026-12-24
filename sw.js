const C='shinecity-os-v13';
const SHELL=['./','./index.html','./book.html','./styles.css','./pricing.js','./app.js','./book.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.pathname.includes('/api/'))return;
  const sameOrigin=u.origin===location.origin;
  const isCode=sameOrigin&&/\.(js|css|html|webmanifest)$/.test(u.pathname)||e.request.mode==='navigate';
  if(isCode){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;})
      .catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
    return;
  }
  if(sameOrigin||u.hostname.includes('fonts.g')){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(nr=>{
      if(nr.ok||nr.type==='opaque'){const cp=nr.clone();caches.open(C).then(c=>c.put(e.request,cp));}return nr;})));
  }
});