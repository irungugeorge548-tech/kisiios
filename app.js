/* ShineCity OS v3.1 — storage-safe, no modules, boot-error surfacing */
'use strict';
const P=window.PRICING;
const {CONDITIONS,METHODS,computeLine,priceQuote,quoteToItems,r2,cash,DEFAULT_RATES,DEFAULT_ADDONS,DEFAULT_ZONES,DEFAULT_POLICIES,DEFAULT_CHECKLISTS}=P;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const LS='shinecity.os.v3';
const mem={};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]??null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}},del(k){try{localStorage.removeItem(k)}catch(e){delete mem[k]}}};
const sess={get(k){try{return sessionStorage.getItem(k)}catch(e){return mem['s:'+k]??null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){mem['s:'+k]=v}}};
const HUES=['#2743f0','#17c964','#ffb224','#e93d82','#38bdf8','#8b5cf6','#14b8a6','#9be12e'];
const SERVICES=Object.keys(DEFAULT_CHECKLISTS);
const STATUSES=['Quote','Booked','In Progress','Done','Cancelled'];
const LOGO='<svg viewBox="0 0 48 48" fill="none"><path d="M24 6 7 20h4v18h26V20h4L24 6z" fill="#fff"/><rect x="20" y="27" width="8" height="11" rx="2" fill="#101c56"/><path d="M37 8l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z" fill="#c8f542"/><path d="M11 28l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" fill="#c8f542"/></svg>';
const ICONS={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
contact:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M5.5 16a3.5 3.5 0 0 1 7 0M15 9h3M15 13h3"/>',
inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
banknote:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
ruler:'<path d="M3 8l5-5 13 13-5 5z"/><path d="M7 7l2 2M10 10l2 2M13 13l2 2"/>',
repeat:'<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
hardhat:'<path d="M4 15a8 8 0 0 1 16 0"/><rect x="2" y="15" width="20" height="3" rx="1.5"/><path d="M12 5v6"/>',
box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',
menu:'<path d="M3 12h18M3 6h18M3 18h18"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3"/>',
moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
printer:'<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
whatsapp:'<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.6 9.2c.3 2.6 3.6 5.9 6.2 6.2l1.1-1.6-2.1-1-.9.6c-.9-.5-1.9-1.5-2.4-2.4l.6-.9-1-2.1z"/>',
phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
message:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
smartphone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>',
camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
edit:'<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
check:'<path d="M20 6L9 17l-5-5"/>','check-circle':'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
alert:'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
briefcase:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
grip:'<g fill="currentColor" stroke="none"><circle cx="9" cy="5" r="1.4"/><circle cx="15" cy="5" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="15" cy="19" r="1.4"/></g>',
'chev-up':'<path d="M18 15l-6-6-6 6"/>','chev-down':'<path d="M6 9l6 6 6-6"/>','chev-right':'<path d="M9 18l6-6-6-6"/>',
refresh:'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
cloud:'<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>','cloud-off':'<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M3 3l18 18"/>',
pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
play:'<path d="M5 3l14 9-14 9V3z" fill="currentColor" stroke="none"/>',
zap:'<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
bug:'<path d="M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z"/><path d="M8 11H4M8 15H5M16 11h4M16 15h3M9 6L7 3M15 6l2-3M12 9v8"/>',
trend:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
droplet:'<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
spark:'<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="currentColor" stroke="none"/>',
chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
bookmark:'<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
gift:'<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M19 12v9H5v-9"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
qr:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM19 19h2v2h-2z"/>'};
const icon=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;flex:0 0 auto" aria-hidden="true">${ICONS[n]||''}</svg>`;
const hydrate=()=>$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon,+(e.dataset.size||20)));

let S=null,SES=null,STAFF=null,view='today',F={q:'',status:'',service:'',sort:'date-desc',only:''},sel=new Set();
let drawerId=null,syncTimer=null,syncState='local',installEvt=null,photoKind='after',formLines=[],calcLines=[],calcOpts={},setupCache=null;
const stkTimers=new Map();
const dISO=o=>{const d=new Date();d.setDate(d.getDate()+(o||0));return d.toLocaleDateString('sv-SE');};
const mKey=d=>(d||dISO()).slice(0,7);
const mOff=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+n);return d.toLocaleDateString('sv-SE').slice(0,7);};
const mName=k=>new Date(k+'-01T12:00').toLocaleDateString('en-KE',{month:'short'});
const money=n=>(S?.biz.currency||'KES')+' '+Number(n||0).toLocaleString('en-KE',{maximumFractionDigits:0});
const hash=str=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(h2>>>0).toString(16)+(h1>>>0).toString(16);};
const pinH=p=>hash('sc-pin-v1:'+String(p));
const role=()=>SES?.role||'owner';
const isOwner=()=>role()==='owner',isSup=()=>role()==='supervisor',isStaff=()=>role()==='staff';
const client=id=>(isStaff()?STAFF.clients:S.clients).find(c=>c.id===id);
const jobsAll=()=>isStaff()?STAFF.jobs:S.jobs;
const jobTotal=j=>(j.items||[]).reduce((s,l)=>s+(+l.qty||0)*(+l.price||0),0);
const paidOf=id=>isStaff()?(jobsAll().find(j=>j.id===id)?.money?.paid||0):S.payments.filter(p=>p.jobId===id).reduce((s,p)=>s+ +p.amount,0);
const balOf=j=>jobTotal(j)-paidOf(j.id);
const isFum=j=>/fumig/i.test(j.service||'');
const activeJobs=()=>jobsAll().filter(j=>j.status!=='Cancelled');
const unpaidJobs=()=>isStaff()?[]:activeJobs().filter(j=>j.status!=='Quote'&&balOf(j)>0.5);
const hueFor=s=>HUES[[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%HUES.length];
const initials=n=>String(n||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const canMoney=()=>!isStaff(),canEdit=()=>!isStaff();
function audit(act,target,detail){if(isStaff())return;S.audit.unshift({at:new Date().toISOString(),who:SES?.name||'Owner',act,target:target||'',detail:detail||''});S.audit=S.audit.slice(0,600);}
function nextNo(kind){const y=new Date().getFullYear();if(S.counters.year!==y)S.counters={year:y,q:0,r:0};S.counters[kind]=(S.counters[kind]||0)+1;return`${kind==='q'?'Q':'R'}-${y}-${String(S.counters[kind]).padStart(3,'0')}`;}
function migrate(){
 S.rates??=JSON.parse(JSON.stringify(DEFAULT_RATES));S.addons??=JSON.parse(JSON.stringify(DEFAULT_ADDONS));
 S.zones??=JSON.parse(JSON.stringify(DEFAULT_ZONES));S.policies={...DEFAULT_POLICIES,...(S.policies||{})};
 S.checklists??=JSON.parse(JSON.stringify(DEFAULT_CHECKLISTS));S.audit??=[];S.counters??={year:new Date().getFullYear(),q:0,r:0};
 S.publicBooking={enabled:true,headline:'Book a clean in 60 seconds',hours:'Mon–Sat, 8am–6pm',minNoticeDays:1,...(S.publicBooking||{})};
 S.users??=[{id:'u_owner',name:'Moraa Onsongo',role:'owner',pinHash:pinH('1234'),active:true,phone:'0793 854 597'},
  {id:'u_sup',name:'Wycliffe Nyakundi',role:'supervisor',pinHash:pinH('2222'),active:true,phone:'0700 111 222'},
  {id:'u_clean',name:'Nyaboke Areri',role:'staff',pinHash:pinH('3333'),active:true,phone:'0700 333 444'}];
 S.integrations??={sms:true,mpesa:true,autoSms:false};S.mpesa??=[];S.mpesaApplied??=[];S.views??=[];S.photos??=[];S.leads??=[];
 S.jobs.forEach(j=>{j.checks??={};j.consent??=false;j.pendingDone??=false;});
 S.templates??={confirm:'Hello {name}! Your {service} with {biz} is confirmed for {date} at {time}{address}. Total {total}, deposit {deposit}. Asante! {phone}',
  balance:'Hello {name}, balance for {service} is {balance}. M-Pesa to {phone}. Asante sana!',
  review:'Hi {name}! Thank you for choosing {biz}. Kindly reply with a short review — and refer a friend. TikTok {tiktok}',inprogress:'Hi {name}, {biz} is on the way to {address} now. ETA {time}. See you soon!',ready:'Hi {name}, your {service} at {address} is done and ready. Total {total}. Thank you!',paid:'Hi {name}, payment of {total} received. Thank you for choosing {biz}!'};
}
function save(){if(isStaff())return;S.meta.updatedAt=Date.now();store.set(LS,JSON.stringify(S));scheduleSync();}
function load(){try{const r=store.get(LS);if(r){S=JSON.parse(r);migrate();return true;}}catch(e){}return false;}
function samplePhoto(kind){const c=document.createElement('canvas');c.width=720;c.height=520;const x=c.getContext('2d');
 x.fillStyle=kind==='before'?'#c9b493':'#efe6d2';x.fillRect(0,0,720,520);
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(${kind==='before'?'90,70,45':'255,255,255'},${Math.random()*.14})`;x.fillRect(Math.random()*720,Math.random()*520,2,2);}
 if(kind==='before'){for(let i=0;i<7;i++){x.fillStyle=`rgba(70,48,25,${.25+Math.random()*.3})`;x.beginPath();x.ellipse(90+Math.random()*540,80+Math.random()*360,30+Math.random()*70,20+Math.random()*45,Math.random()*3,0,7);x.fill();}}
 else{x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=14;for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,60+i*80);x.lineTo(720,40+i*80);x.stroke();}
  x.lineWidth=4;x.strokeStyle='#fff';[[140,120],[520,90],[610,330],[220,400]].forEach(([px,py])=>{x.beginPath();for(let a=0;a<4;a++){const g=a*Math.PI/2;x.moveTo(px,py);x.lineTo(px+Math.cos(g)*16,py+Math.sin(g)*16);}x.stroke();});}
 return c.toDataURL('image/jpeg',.72);}
function seed(){
 const t=dISO();
 const clients=[['Jane Nyaboke','0712 345 678','Nyanchwa, Kisii','Home','Walk-in'],['Kisii Central Offices','0722 111 222','Kisii CBD','Office','Jane Nyaboke'],
  ['Mama Achieng','0733 999 888','Daraja Mbili','Home','TikTok'],['Nyanchwa Guest House','0715 222 333','Nyanchwa','Institution','Referral'],
  ['Bosire Builders','0720 444 555','Suneka Road','Construction','TikTok'],['Dr. Kemunto Clinic','0733 666 777','Kisii Town','Hospital','Office client'],
  ['Ongeri Residence','0711 888 999','Nyamira','Home','TikTok'],['Suneka Sacco Hall','0725 000 111','Suneka','Institution','Referral']]
  .map(([name,phone,location,type,referral])=>({id:uid(),name,phone,location,type,referral,notes:'',createdAt:t}));
 const staff=[['Moraa Onsongo','0793 854 597','Lead / Owner','u_owner'],['Wycliffe Nyakundi','0700 111 222','Supervisor','u_sup'],['Nyaboke Areri','0700 333 444','Upholstery tech','u_clean'],['Bosire Matoke','0700 555 666','Fumigator','u_fum']]
  .map(([name,phone,role2,id])=>({id,name,phone,role:role2,active:true}));
 const mk=(ci,service,date,time,status,items,address,staffIds,notes)=>({id:uid(),clientId:clients[ci].id,service,date,time,status,items,address:address||clients[ci].location,staffIds:staffIds||[],notes:notes||'',order:0,createdAt:date,checks:{},consent:false,pendingDone:false});
 const jobs=[],payments=[];
 const pay=(j,a,m,code,d)=>payments.push({id:uid(),jobId:j.id,amount:a,method:m,code,date:d});
 [[-5,2,'Upholstery & Sofa Cleaning',3500],[-5,0,'Deep & General Cleaning',4500],[-4,3,'Carpet Cleaning',2200],[-4,4,'Fumigation (Cockroaches, Bedbugs, Insects)',3800],
  [-4,1,'Commercial & Office Cleaning',7000],[-3,6,'Deep & General Cleaning',5200],[-3,2,'Carpet Cleaning',1800],[-2,4,'Fumigation (Cockroaches, Bedbugs, Insects)',4200],
  [-2,1,'Commercial & Office Cleaning',7000],[-2,7,'Deep & General Cleaning',6000],[-1,0,'Upholstery & Sofa Cleaning',3800],[-1,5,'Commercial & Office Cleaning',9000],
  [-1,3,'Post-Construction Cleaning',12000]].forEach(([mo,ci,svc,price],i)=>{const d=mOff(mo)+'-'+String(4+(i*3)%22).padStart(2,'0');
   const j=mk(ci,svc,d,'10:00','Done',[{desc:svc,qty:1,price}]);jobs.push(j);pay(j,price,'M-Pesa',('SLK'+uid().toUpperCase()).slice(0,10),d);});
 const j1=mk(0,'Upholstery & Sofa Cleaning',t,'09:00','Done',[{desc:'Sofa — per seat',qty:1,price:3000},{desc:'Dining / accent chair',qty:2,price:250}],'Nyanchwa, Kisii',['u_clean'],'Fabric protectant applied.');
 j1.consent=true;j1.checks={'Upholstery & Sofa Cleaning':[true,true,true,true,true,true,true]};
 const j2=mk(3,'Carpet Cleaning',t,'11:30','In Progress',[{desc:'Fitted carpet — per sq ft (12×15ft)',qty:1,price:7200},{desc:'Transport — Nyanchwa',qty:1,price:200}],'Nyanchwa Guest House',['u_sup','u_clean'],'');
 j2.checks={'Carpet Cleaning':[true,true,true,false,false,false,false]};
 const j3=mk(1,'Commercial & Office Cleaning',t,'15:00','Booked',[{desc:'Office visit — flat',qty:1,price:7000}],'Kisii CBD',['u_sup'],'Carry glass kit.');
 const j4=mk(2,'Fumigation (Cockroaches, Bedbugs, Insects)',dISO(1),'14:00','Booked',[{desc:'Fumigation — per room',qty:1,price:2500}],'Daraja Mbili',['u_fum'],'Bedbugs — advise 14-day follow-up.');
 const j5=mk(4,'Post-Construction Cleaning',dISO(2),'08:30','Booked',[{desc:'Builders clean — per sq ft',qty:1,price:12000}],'Suneka Road',['u_sup','u_fum'],'Keys with foreman.');
 const j6=mk(6,'Deep & General Cleaning',dISO(-8),'10:00','Done',[{desc:'Full house deep clean',qty:1,price:5000}],'Nyamira',['u_clean'],'Balance after payday.');
 const j7=mk(7,'Upholstery & Sofa Cleaning',dISO(3),'10:00','Quote',[{desc:'Hall chairs × 40',qty:1,price:10000}],'Suneka',[],'Quote sent, awaiting deposit.');
 [j1,j2,j3,j4,j5,j6,j7].forEach((j,i)=>{j.order=i;jobs.push(j);});
 pay(j1,3500,'M-Pesa','SLK4H2X9QD',t);pay(j2,3000,'M-Pesa','SLK7T1M4ZA',t);pay(j6,2000,'Cash','',dISO(-8));
 S={biz:{name:'Kisii ShineCity Cleaners',phone:'0793 854 597',till:'',currency:'KES',tagline:'Professional Cleaning Solutions',tiktok:'@kisii.shinecity.cleaners'},
  theme:'light',accent:'cobalt',
  templates:{confirm:'Hello {name}! Your {service} with {biz} is confirmed for {date} at {time}{address}. Total {total}, deposit {deposit}. Asante! {phone}',
   balance:'Hello {name}, gentle reminder from {biz}: balance for {service} is {balance}. Kindly send via M-Pesa to {phone}. Asante sana!',
   review:'Hi {name}! Thank you for choosing {biz}. We hope your space is sparkling! Kindly reply with a short review — and refer a friend. TikTok {tiktok}'},
  clients,staff,jobs,payments,
  expenses:[{id:uid(),date:t,category:'Transport',amount:400,note:'Boda to Nyanchwa'},{id:uid(),date:dISO(-2),category:'Supplies',amount:1850,note:'Carpet shampoo 5L'},
   {id:uid(),date:dISO(-5),category:'Wages',amount:3500,note:'Casual — site clean'},{id:uid(),date:mOff(-1)+'-18',category:'Supplies',amount:2400,note:'Insecticide'},
   {id:uid(),date:mOff(-1)+'-06',category:'Marketing',amount:500,note:'TikTok boost'},{id:uid(),date:mOff(-2)+'-14',category:'Equipment',amount:4800,note:'Extractor hose'}],
  stock:[{id:uid(),name:'Multi-purpose detergent',unit:'L',qty:2,min:5},{id:uid(),name:'Carpet shampoo',unit:'L',qty:9,min:4},
   {id:uid(),name:'Insecticide concentrate',unit:'L',qty:6,min:3},{id:uid(),name:'Microfibre cloths',unit:'pcs',qty:24,min:12},{id:uid(),name:'Nitrile gloves',unit:'pairs',qty:8,min:10}],
  contracts:[{id:uid(),clientId:clients[1].id,service:'Commercial & Office Cleaning',price:7000,freq:'weekly',next:t,active:true},
   {id:uid(),clientId:clients[5].id,service:'Deep & General Cleaning',price:9000,freq:'monthly',next:dISO(4),active:true}],
  photos:[{id:uid(),jobId:j1.id,kind:'before',dataUrl:samplePhoto('before'),at:t},{id:uid(),jobId:j1.id,kind:'after',dataUrl:samplePhoto('after'),at:t}],
  views:[{id:uid(),name:'Owed to us',f:{q:'',status:'',service:'',sort:'balance-desc',only:'unpaid'}},{id:uid(),name:'Fumigation pipeline',f:{q:'',status:'',service:SERVICES[2],sort:'date-asc',only:''}}],
  sync:{enabled:false,url:'',id:'shinecity-kisii-001',pass:''},
  integrations:{sms:true,mpesa:true,autoSms:false},mpesa:[],mpesaApplied:[],leads:[],
  rates:JSON.parse(JSON.stringify(DEFAULT_RATES)),addons:JSON.parse(JSON.stringify(DEFAULT_ADDONS)),zones:JSON.parse(JSON.stringify(DEFAULT_ZONES)),
  policies:{...DEFAULT_POLICIES},checklists:JSON.parse(JSON.stringify(DEFAULT_CHECKLISTS)),audit:[],counters:{year:new Date().getFullYear(),q:0,r:0},
  publicBooking:{enabled:true,headline:'Book a clean in 60 seconds',hours:'Mon–Sat, 8am–6pm',minNoticeDays:1},
  users:[{id:'u_owner',name:'Moraa Onsongo',role:'owner',pinHash:pinH('1234'),active:true,phone:'0793 854 597'},
   {id:'u_sup',name:'Wycliffe Nyakundi',role:'supervisor',pinHash:pinH('2222'),active:true,phone:'0700 111 222'},
   {id:'u_clean',name:'Nyaboke Areri',role:'staff',pinHash:pinH('3333'),active:true,phone:'0700 333 444'},
   {id:'u_fum',name:'Bosire Matoke',role:'staff',pinHash:pinH('4444'),active:true,phone:'0700 555 666'}],
  meta:{updatedAt:Date.now()}};
 migrate();store.set(LS,JSON.stringify(S));
}
function advance(d,f){const t=new Date(d+'T12:00');if(f==='weekly')t.setDate(t.getDate()+7);else if(f==='biweekly')t.setDate(t.getDate()+14);else t.setMonth(t.getMonth()+1);return t.toLocaleDateString('sv-SE');}
function runDue(manual){if(isStaff())return 0;const t=dISO();let n=0;
 S.contracts.filter(c=>c.active&&c.next<=t).forEach(c=>{S.jobs.push({id:uid(),clientId:c.clientId,service:c.service,date:c.next,time:'09:00',status:'Booked',items:[{desc:c.service+' (contract visit)',qty:1,price:c.price}],address:client(c.clientId)?.location||'',staffIds:[],notes:'Auto-created from contract',order:S.jobs.length,createdAt:t,checks:{},consent:false,pendingDone:false});
  n++;let d=c.next;while(d<=t)d=advance(d,c.freq);c.next=d;});
 if(n){audit('contracts generated','',n+' visits');save();if(manual)toast(n+' contract job(s) created','ok');}return n;}
function followup(id){const j=S.jobs.find(x=>x.id===id);if(!j)return;
 const days=+(prompt('Follow-up in how many days? (bedbugs need ~14)','14')||0);if(!days)return;
 const d=new Date(j.date+'T12:00');d.setDate(d.getDate()+days);
 S.jobs.push({id:uid(),clientId:j.clientId,service:j.service,date:d.toLocaleDateString('sv-SE'),time:j.time||'10:00',status:'Booked',items:[{desc:'Follow-up treatment',qty:1,price:0}],address:j.address,staffIds:j.staffIds||[],notes:'Follow-up of '+j.id,order:S.jobs.length,createdAt:dISO(),checks:{},consent:j.consent,pendingDone:false});
 audit('follow-up booked',j.id,days+' days');save();closeDrawer();render();toast('Follow-up booked','ok');}
function alerts(){const a=[];
 if(!isStaff()){S.stock.filter(i=>i.qty<=i.min).forEach(i=>a.push({ic:'droplet',txt:`${i.name} low: ${i.qty} ${i.unit}`,sub:'Tap to restock',go:'stock'}));
  unpaidJobs().filter(j=>j.date<dISO(-6)).forEach(j=>a.push({ic:'banknote',txt:`${client(j.clientId)?.name||'Client'} owes ${money(balOf(j))}`,sub:j.service,job:j.id}));
  (S.leads||[]).filter(l=>l.status==='new').forEach(l=>a.push({ic:'inbox',txt:`New online request — ${l.name}`,sub:`${money(l.estimate)} · ${l.date||'no date'}`,go:'leads'}));
  S.contracts.filter(c=>c.active&&c.next<=dISO(1)).forEach(c=>a.push({ic:'repeat',txt:`Contract due: ${client(c.clientId)?.name||''}`,sub:c.next,go:'contracts'}));
  S.jobs.filter(j=>j.pendingDone).forEach(j=>a.push({ic:'check-circle',txt:`Approve completion — ${client(j.clientId)?.name||''}`,sub:j.service,job:j.id}));
  S.jobs.filter(j=>isFum(j)&&j.status==='Done'&&!S.jobs.some(f=>f.notes?.includes('Follow-up of '+j.id))).forEach(j=>{const d=new Date(j.date+'T12:00');d.setDate(d.getDate()+14);
   if(d.toLocaleDateString('sv-SE')<=dISO(3))a.push({ic:'bug',txt:`Fumigation follow-up due — ${client(j.clientId)?.name||''}`,sub:'2nd visit ~14 days later',job:j.id,follow:true});});}
 jobsAll().filter(j=>j.pendingDone).forEach(j=>{if(isStaff())a.push({ic:'clock',txt:'Waiting for owner approval',sub:j.service,job:j.id});});
 return a;}
function toast(msg,kind,action){const box=$('#toasts'),el=document.createElement('div');el.className='toast '+(kind||'');
 el.innerHTML=`${icon(kind==='ok'?'check-circle':kind==='err'?'alert':'info',17)}<span>${esc(msg)}</span>`+(action?`<button data-action="toast-act">${esc(action.label)}</button>`:'')+`<button class="tx" data-action="toast-x">${icon('x',14)}</button>`;
 if(action)el._fn=action.fn;box.appendChild(el);while(box.children.length>3)box.firstChild.remove();
 setTimeout(()=>{el.style.opacity='0';el.style.transition='.3s';setTimeout(()=>el.remove(),320);},action?7000:3800);}
const undo=(m,fn)=>toast(m,'',{label:'Undo',fn});
const NAV=[['today','sun','Today'],['jobs','calendar','Bookings'],['leads','inbox','Requests'],['clients','contact','Clients'],['money','banknote','Money'],
 ['rates','ruler','Rate card'],['contracts','repeat','Contracts'],['team','hardhat','Team & access'],['stock','box','Stock'],['settings','sliders','Settings']];
const navFor=()=>isStaff()?NAV.filter(n=>['today','jobs'].includes(n[0])):isSup()?NAV.filter(n=>!['money','rates','settings'].includes(n[0])):NAV;
function render(){
 const biz=isStaff()?STAFF.biz:S.biz;
 $('#sideBiz').textContent=biz.name;document.title='ShineCity OS — '+biz.name;
 const nav=navFor();
 $('#sideNav').innerHTML=nav.map(([k,ic,label])=>`<button data-nav="${k}" class="${view===k?'active':''}"><span>${icon(ic,18)}</span>${label}${k==='jobs'?`<em>${activeJobs().filter(j=>j.date===dISO()&&j.status!=='Done').length||''}</em>`:''}${k==='leads'?`<em>${(S?.leads||[]).filter(l=>l.status==='new').length||''}</em>`:''}${k==='stock'&&!isStaff()?`<em>${S.stock.filter(i=>i.qty<=i.min).length||''}</em>`:''}</button>`).join('');
 const tabs=nav.slice(0,4);
 $('#tabs').innerHTML=tabs.map(([k,ic,l])=>`<button data-nav="${k}" class="${view===k?'active':''}"><i>${icon(ic,22)}</i>${l}</button>`).join('')+`<button data-action="more"><i>${icon('menu',22)}</i>More</button>`;
 $('#moreGrid').innerHTML=nav.slice(4).map(([k,ic,l])=>`<button data-nav="${k}"><span>${icon(ic,24)}</span><span>${l}</span></button>`).join('')
  +`<button data-action="theme"><span>${icon('moon',24)}</span><span>Theme</span></button><button data-action="print-day"><span>${icon('printer',24)}</span><span>Day sheet</span></button><button data-action="lock"><span>${icon('lock',24)}</span><span>Lock</span></button>`;
 $('#whoBox').innerHTML=`<span class="avatar" style="background:${hueFor(SES?.name||'O')}">${initials(SES?.name)}</span><div><b>${esc(SES?.name||'Owner')}</b><small>${role()}</small></div>`;
 $('#topNew').classList.toggle('hidden',!canEdit());$('#fab').classList.toggle('hidden',!canEdit());
 const al=alerts(),b=$('#alertBadge');b.textContent=al.length;b.classList.toggle('hidden',!al.length);
 syncPill();
 const V={today:vToday,jobs:vJobs,leads:vLeads,clients:vClients,money:vMoney,rates:vRates,contracts:vContracts,team:vTeam,stock:vStock,settings:vSettings};
 $('#main').innerHTML=(V[view]||vToday)();
 hydrate();if(view==='today')bindDrag();if(view==='settings')loadSetup();countUps();
}
function go(v){if(!navFor().some(n=>n[0]===v))v='today';view=v;sel.clear();$('#moreSheet').classList.add('hidden');closePanels();render();scrollTo({top:0});}
function countUps(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 $$('[data-count]').forEach(el=>{const t=+el.dataset.count,pre=el.dataset.pre||'',t0=performance.now();
  const step=n=>{const p=Math.min(1,(n-t0)/700),e=1-Math.pow(1-p,3);el.textContent=pre+Math.round(t*e).toLocaleString('en-KE');if(p<1)requestAnimationFrame(step);};requestAnimationFrame(step);});}
const chip=s=>`<span class="chip st-${s.replace(/\s/g,'')}">${s==='In Progress'?'In progress':s}</span>`;
function jobRow(j,o={}){const c=client(j.clientId),bal=canMoney()?balOf(j):0,tot=isStaff()?(j.money?.total||0):jobTotal(j);
 const steps=(isStaff()?STAFF.checklists:S.checklists)[j.service],done=(j.checks?.[j.service]||[]).filter(Boolean).length;
 return`<div class="jrow ${o.drag?'drag-row':''}" ${o.drag?'draggable="true"':''} data-id="${j.id}" data-action="open-job">
  ${o.check?`<input type="checkbox" class="row-check" data-id="${j.id}" ${sel.has(j.id)?'checked':''} data-stop="1">`:'<span></span>'}
  ${o.drag?`<span class="grip">${icon('grip',16)}</span>`:`<span class="when">${esc(j.time||'')}</span>`}
  <div><span class="who2">${esc(c?.name||'(client)')}</span> <span class="svc">· ${esc(j.service)}</span>
   <div class="meta">${chip(j.status)}${j.pendingDone?'<span class="chip st-InProgress">awaiting approval</span>':''}${j.address?`<span class="tag">${icon('pin',12)} ${esc(j.address)}</span>`:''}
   ${steps?`<span class="tag">${icon('list',12)} ${done}/${steps.length}</span>`:''}
   ${o.drag?`<span class="move-btns"><button data-action="move" data-dir="-1" data-id="${j.id}" data-stop="1">${icon('chev-up',11)}</button><button data-action="move" data-dir="1" data-id="${j.id}" data-stop="1">${icon('chev-down',11)}</button></span>`:''}</div></div>
  <div class="amt">${canMoney()?`<b>${money(tot)}</b><br>${bal>0.5?`<span class="small red">bal ${money(bal)}</span>`:`<span class="small green">paid ${icon('check',12)}</span>`}`:`<span class="tag">${esc(j.time||'')}</span>`}</div></div>`;}
const empty=(ic,t,cta)=>`<div class="empty"><div class="big">${icon(ic,44)}</div><p>${t}</p>${cta||''}</div>`;
function vToday(){
 if(!isStaff())runDue(false);
 const t=dISO(),today=activeJobs().filter(j=>j.date===t).sort((a,b)=>(a.order??0)-(b.order??0)||(a.time||'').localeCompare(b.time||''));
 const done=today.filter(j=>j.status==='Done').length,pct=today.length?Math.round(done/today.length*100):0,C=2*Math.PI*44;
 const hr=new Date().getHours(),greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 let stats='';
 if(!isStaff()){const m=mKey(),rev=S.payments.filter(p=>mKey(p.date)===m).reduce((s,p)=>s+ +p.amount,0),exp=S.expenses.filter(e=>mKey(e.date)===m).reduce((s,e)=>s+ +e.amount,0),owed=unpaidJobs().reduce((s,j)=>s+balOf(j),0);
  stats=`<div class="cards"><div class="stat"><span>Today's jobs</span><b data-count="${today.length}">0</b><small>${done} completed</small></div>
  <div class="stat green"><span>Revenue · ${mName(m)}</span><b data-count="${rev}" data-pre="${S.biz.currency} ">0</b><small>this month</small></div>
  <div class="stat ${rev-exp>=0?'green':'red'}"><span>Profit · ${mName(m)}</span><b data-count="${rev-exp}" data-pre="${S.biz.currency} ">0</b><small>after ${money(exp)} costs</small></div>
  <div class="stat ${owed>0?'amber':''}"><span>Owed to you</span><b data-count="${owed}" data-pre="${S.biz.currency} ">0</b><small>${unpaidJobs().length} balances</small></div></div>`;}
 const low=isStaff()?[]:S.stock.filter(i=>i.qty<=i.min);
 const upcoming=activeJobs().filter(j=>j.date>t&&j.date<=dISO(7)&&j.status!=='Done').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const days=[...Array(14)].map((_,i)=>{const d=dISO(i-13);return{d,v:isStaff()?0:S.payments.filter(p=>p.date===d).reduce((s,p)=>s+ +p.amount,0)};});
 const max=Math.max(1,...days.map(x=>x.v)),pts=days.map((x,i)=>`${(i/13*100).toFixed(1)},${(52-x.v/max*44).toFixed(1)}`).join(' ');
 const newLeads=(S?.leads||[]).filter(l=>l.status==='new');
 return`<section class="hero"><div class="bubbles" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="grow"><h1>${greet}, <em>${esc((SES?.name||'ShineCity').split(' ')[0])}</em> <span style="color:var(--acid)">${icon('spark',24)}</span></h1>
   <p>${new Date().toLocaleDateString('en-KE',{weekday:'long',day:'numeric',month:'long'})} · ${today.length} job${today.length===1?'':'s'} on your sheet${isStaff()?' · assigned to you':''}</p>
   <div class="toolbar" style="margin-top:14px">${canEdit()?`<button class="btn primary" data-action="new-job">${icon('plus',15)} New booking</button>`:''}
    <button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.35)" data-action="print-day">${icon('printer',15)} Day sheet</button>
    ${isStaff()?`<button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.35)" data-action="staff-refresh">${icon('refresh',15)} Refresh</button>`:''}
    ${!isStaff()&&S.integrations.sms&&activeJobs().some(j=>j.date===dISO(1)&&j.status==='Booked')?`<button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.35)" data-action="sms-tomorrow">${icon('message',15)} SMS tomorrow</button>`:''}</div></div>
  <div class="ring"><svg width="104" height="104"><circle cx="52" cy="52" r="44" stroke="rgba(255,255,255,.2)" stroke-width="10" fill="none"/><circle cx="52" cy="52" r="44" stroke="#c8f542" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C*pct/100} ${C}"/></svg>
   <div class="ring-txt"><div><b>${pct}%</b><br><small>day done</small></div></div></div></section>
 ${stats}
 ${newLeads.length?`<div class="card good"><div class="card-head"><h3>${icon('inbox',16)} ${newLeads.length} new online request${newLeads.length===1?'':'s'}</h3><button class="btn small primary" data-nav="leads">Review & accept</button></div>
  ${newLeads.slice(0,3).map(l=>`<div class="kv"><span>${esc(l.name)} · ${esc(l.zoneName||l.address||'')}</span><b>${money(l.estimate)}</b></div>`).join('')}</div>`:''}
 ${low.length?`<div class="card warn"><div class="card-head"><h3>${icon('alert',16)} Restock before the next job</h3><button class="btn small" data-nav="stock">Open stock</button></div>
  ${low.map(i=>`<span class="chip st-Cancelled" style="margin:0 6px 6px 0">${esc(i.name)} · ${i.qty} ${esc(i.unit)}</span>`).join('')}</div>`:''}
 <div class="card"><div class="card-head"><h3>${icon('activity',16)} Today's run sheet</h3><span class="muted small">Drag ${icon('grip',12)} to plan the route</span></div>
  <div class="list" id="todayList">${today.length?today.map(j=>jobRow(j,{drag:canEdit()})).join(''):empty('droplet','No jobs today.',canEdit()?'<button class="btn primary" data-action="new-job">'+icon('plus',15)+' Book a job</button>':'')}</div></div>
 <div class="two">${!isStaff()?`<div class="card"><div class="card-head"><h3>${icon('trend',16)} Cash pulse · 14 days</h3><button class="btn small ghost" data-nav="money">Money ${icon('chev-right',13)}</button></div>
  <svg class="spark" viewBox="0 0 100 56" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--brand)"/><stop offset="1" stop-color="var(--clean)"/></linearGradient></defs>
  <polyline points="${pts}" fill="none" stroke="url(#sg)" stroke-width="2.5" stroke-linecap="round"/><polygon points="0,56 ${pts} 100,56" fill="var(--brand)" opacity=".08"/></svg>
  <div style="display:flex;justify-content:space-between"><small class="muted">${days[0].d}</small><small class="muted">today</small></div></div>`:''}
  <div class="card"><div class="card-head"><h3>${icon('clock',16)} Next 7 days</h3></div>
   ${upcoming.length?upcoming.slice(0,5).map(j=>`<div class="jrow" data-action="open-job" data-id="${j.id}" style="grid-template-columns:1fr auto">
    <div><span class="who2">${esc(client(j.clientId)?.name||'')}</span><div class="meta"><span class="tag">${esc(j.date)} ${esc(j.time||'')}</span>${chip(j.status)}</div></div>
    ${canMoney()?`<button class="btn small wa" data-action="wa-job" data-tpl="confirm" data-id="${j.id}" data-stop="1">${icon('whatsapp',14)}</button>`:''}</div>`).join(''):empty('sun','Nothing scheduled ahead.')}</div></div>
 ${unpaidJobs().length?`<div class="card"><div class="card-head"><h3>${icon('banknote',16)} Collect these balances</h3></div>
  ${unpaidJobs().sort((a,b)=>balOf(b)-balOf(a)).slice(0,6).map(j=>`<div class="jrow" style="grid-template-columns:1fr auto" data-action="open-job" data-id="${j.id}">
   <div><span class="who2">${esc(client(j.clientId)?.name||'')}</span> <span class="svc">· ${esc(j.service)}</span><div class="meta"><b class="red">${money(balOf(j))}</b></div></div>
   <button class="btn small wa" data-action="wa-job" data-tpl="balance" data-id="${j.id}" data-stop="1">${icon('whatsapp',14)} Ask</button></div>`).join('')}</div>`:''}`;
}
function filteredJobs(){let rows=[...jobsAll()];
 if(F.q){const q=F.q.toLowerCase();rows=rows.filter(j=>(client(j.clientId)?.name||'').toLowerCase().includes(q)||j.service.toLowerCase().includes(q)||(j.address||'').toLowerCase().includes(q));}
 if(F.status)rows=rows.filter(j=>j.status===F.status);
 if(F.service)rows=rows.filter(j=>j.service===F.service);
 if(F.only==='unpaid')rows=rows.filter(j=>j.status!=='Cancelled'&&j.status!=='Quote'&&balOf(j)>0.5);
 const cmp={'date-desc':(a,b)=>(b.date+b.time).localeCompare(a.date+a.time),'date-asc':(a,b)=>(a.date+a.time).localeCompare(b.date+b.time),
  'price-desc':(a,b)=>jobTotal(b)-jobTotal(a),'balance-desc':(a,b)=>balOf(b)-balOf(a),'client':(a,b)=>(client(a.clientId)?.name||'').localeCompare(client(b.clientId)?.name||'')};
 return rows.sort(cmp[F.sort]||cmp['date-desc']);}
function vJobs(){const rows=filteredJobs();
 return`<div class="card-head"><h2>${icon('calendar',20)} Bookings</h2>${canEdit()?`<button class="btn primary" data-action="new-job">${icon('plus',15)} New booking</button>`:''}</div>
 ${!isStaff()?`<div class="viewchips">${S.views.map(v=>`<span class="viewchip ${JSON.stringify(v.f)===JSON.stringify(F)?'active':''}" data-action="apply-view" data-id="${v.id}">${icon('bookmark',12)} ${esc(v.name)}<button data-action="del-view" data-id="${v.id}" data-stop="1">${icon('x',11)}</button></span>`).join('')}
  <button class="viewchip" data-action="save-view">${icon('plus',12)} Save view</button>
  ${(F.q||F.status||F.service||F.only)?`<button class="viewchip" data-action="clear-filters">${icon('x',12)} Clear</button>`:''}</div>`:''}
 <div class="toolbar"><input class="grow" data-input="f-q" placeholder="Search client, service, address…" value="${esc(F.q)}">
  <select data-change="f-status"><option value="">All statuses</option>${STATUSES.map(s=>`<option ${F.status===s?'selected':''}>${s}</option>`).join('')}</select>
  <select data-change="f-service"><option value="">All services</option>${SERVICES.map(s=>`<option ${F.service===s?'selected':''}>${esc(s)}</option>`).join('')}</select>
  <select data-change="f-sort"><option value="date-desc">Newest</option><option value="date-asc" ${F.sort==='date-asc'?'selected':''}>Oldest</option>
   ${canMoney()?`<option value="price-desc" ${F.sort==='price-desc'?'selected':''}>Highest price</option><option value="balance-desc" ${F.sort==='balance-desc'?'selected':''}>Biggest balance</option>`:''}
   <option value="client" ${F.sort==='client'?'selected':''}>Client A–Z</option></select></div>
 ${sel.size?`<div class="bulkbar"><b>${sel.size} selected</b><button class="btn small" data-action="bulk-done">${icon('check',13)} Done</button>
  <button class="btn small" data-action="bulk-cancel">${icon('x',13)} Cancel</button>${isOwner()?`<button class="btn small" data-action="bulk-delete">${icon('trash',13)} Delete</button>`:''}
  <button class="btn small" data-action="bulk-clear">${icon('x',13)}</button></div>`:''}
 <div class="card"><div class="list"><div class="jrow" style="grid-template-columns:26px 30px 1fr auto;cursor:default">
  <input type="checkbox" data-change="sel-all" ${rows.length&&rows.every(j=>sel.has(j.id))?'checked':''}><span></span>
  <span class="muted small">${rows.length} booking${rows.length===1?'':'s'}</span><span></span></div>
  ${rows.length?rows.map(j=>jobRow(j,{check:true})).join(''):empty('search','No bookings match.')}</div></div>`;}
function vLeads(){const rows=S.leads||[];
 return`<div class="card-head"><h2>${icon('inbox',20)} Online requests</h2><div class="toolbar" style="margin:0">
  <button class="btn ghost" data-action="pull-leads">${icon('refresh',14)} Fetch latest</button><button class="btn" data-nav="settings">${icon('qr',14)} Booking link & QR</button></div></div>
 <p class="muted">Requests from your public booking page arrive here with the price already calculated. Accept to turn one into a booking.</p>
 ${rows.length?rows.map(l=>`<div class="card ${l.status==='new'?'good':''}"><div class="card-head">
  <h3>${esc(l.name)} ${l.status==='new'?'<span class="chip st-Booked">new</span>':`<span class="chip st-Done">${esc(l.status)}</span>`}</h3>
  <b style="font-family:var(--disp);font-size:1.2rem">${money(l.estimate)}</b></div>
  <div class="kv"><span>${icon('phone',13)} ${esc(l.phone)}</span><span>${icon('pin',13)} ${esc(l.zoneName||'')} ${esc(l.address||'')}</span></div>
  <div class="kv"><span>${icon('calendar',13)} ${esc(l.date||'flexible')} ${esc(l.time||'')}</span><span>${l.consent?'Photo consent given':'No photo consent'}</span></div>
  ${(l.lines||[]).map(x=>`<div class="kv"><span>${esc(x.desc)} · ${x.qty} ${esc(x.unit)}</span><b>${money(x.total)}</b></div>`).join('')}
  ${l.notes?`<p class="muted small">${esc(l.notes)}</p>`:''}
  <div class="toolbar"><button class="btn small primary" data-action="lead-accept" data-id="${l.id}">${icon('check',13)} Accept → booking</button>
   <button class="btn small wa" data-action="lead-wa" data-id="${l.id}">${icon('whatsapp',13)} WhatsApp</button>
   <button class="btn small danger" data-action="lead-decline" data-id="${l.id}">${icon('x',13)} Decline</button></div></div>`).join(''):empty('inbox','No online requests yet. Share your booking link on TikTok and WhatsApp.')}`;}
function vClients(){const q=($('#c-q')?.value||'').toLowerCase(),type=$('#c-type')?.value||'';
 const rows=S.clients.filter(c=>(!q||c.name.toLowerCase().includes(q)||c.phone.includes(q)||c.location.toLowerCase().includes(q))&&(!type||c.type===type));
 const ltv=c=>S.payments.filter(p=>S.jobs.find(j=>j.id===p.jobId)?.clientId===c.id).reduce((s,p)=>s+ +p.amount,0);
 return`<div class="card-head"><h2>${icon('contact',20)} Clients</h2><button class="btn primary" data-action="new-client">${icon('plus',15)} New client</button></div>
 <div class="toolbar"><input class="grow" data-input="c-q" id="c-q" placeholder="Search name, phone, estate…" value="${esc(q)}">
  <select data-change="c-type" id="c-type"><option value="">All types</option>${['Home','Office','Hospital','Construction','Institution'].map(t=>`<option ${type===t?'selected':''}>${t}</option>`).join('')}</select>
  <button class="btn ghost" data-action="export-clients">${icon('download',14)} CSV</button></div>
 <div class="gridcards">${rows.map((c,i)=>`<div class="pcard" style="animation-delay:${i*.03}s">
  <div class="head"><span class="avatar" style="background:${hueFor(c.name)}">${initials(c.name)}</span><div><b>${esc(c.name)}</b><br><span class="tag">${esc(c.type)}</span></div></div>
  <div class="kv"><span>${icon('phone',13)} ${esc(c.phone)}</span></div><div class="kv"><span>${icon('pin',13)} ${esc(c.location)}</span></div>
  ${isOwner()?`<div class="kv"><span>Lifetime value</span><b>${money(ltv(c))}</b></div>`:''}
  <div class="kv"><span>Jobs</span><b>${S.jobs.filter(j=>j.clientId===c.id).length}</b></div>
  ${c.referral?`<div class="kv"><span>${icon('gift',13)} Referred</span><b>${esc(c.referral)}</b></div>`:''}
  <div class="acts"><button class="btn tiny wa" data-action="wa-client" data-id="${c.id}">${icon('whatsapp',13)}</button>
   <button class="btn tiny" data-action="client-jobs" data-id="${c.id}">${icon('calendar',13)} Jobs</button>
   <button class="btn tiny" data-action="edit-client" data-id="${c.id}">${icon('edit',13)}</button>
   ${isOwner()?`<button class="btn tiny danger" data-action="del-client" data-id="${c.id}">${icon('trash',13)}</button>`:''}</div></div>`).join('')||empty('contact','No clients found.')}</div>`;}
function vMoney(){const m=$('#m-month')?.value||mKey();
 const pays=S.payments.filter(p=>mKey(p.date)===m).sort((a,b)=>b.date.localeCompare(a.date)),exps=S.expenses.filter(e=>mKey(e.date)===m).sort((a,b)=>b.date.localeCompare(a.date));
 const rev=pays.reduce((s,p)=>s+ +p.amount,0),exp=exps.reduce((s,e)=>s+ +e.amount,0);
 const months=[...Array(6)].map((_,i)=>mOff(i-5)),mrev=months.map(k=>S.payments.filter(p=>mKey(p.date)===k).reduce((s,p)=>s+ +p.amount,0)),max=Math.max(1,...mrev);
 const bars=months.map((k,i)=>{const h=Math.max(3,mrev[i]/max*130),x=18+i*62;
  return`<rect x="${x}" y="${160-h}" width="38" height="${h}" rx="7" fill="${HUES[i]}"><title>${mName(k)}: ${money(mrev[i])}</title></rect>
  <text x="${x+19}" y="${152-h}" text-anchor="middle" font-size="10" fill="var(--muted)">${mrev[i]>=1000?(mrev[i]/1000).toFixed(1)+'k':mrev[i]}</text>
  <text x="${x+19}" y="176" text-anchor="middle" font-size="10" fill="var(--muted)">${mName(k)}</text>`;}).join('');
 const svc={};pays.forEach(p=>{const j=S.jobs.find(x=>x.id===p.jobId),k=j?.service||'Other';svc[k]=(svc[k]||0)+ +p.amount;});
 const ent=Object.entries(svc).sort((a,b)=>b[1]-a[1]).slice(0,8),tot=ent.reduce((s,e)=>s+e[1],0)||1,C=2*Math.PI*54;let off=0;
 const donut=ent.map(([k,v],i)=>{const len=v/tot*C;const s=`<circle cx="70" cy="70" r="54" fill="none" stroke="${HUES[i]}" stroke-width="20" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(k)}: ${money(v)}</title></circle>`;off+=len;return s;}).join('');
 const owed=unpaidJobs().sort((a,b)=>balOf(b)-balOf(a));
 return`<div class="card-head"><h2>${icon('banknote',20)} Money</h2><div class="toolbar" style="margin:0">
  <input type="month" data-change="m-month" id="m-month" value="${m}"><button class="btn ghost small" data-action="export-pay">${icon('download',13)} Payments</button>
  <button class="btn ghost small" data-action="export-exp">${icon('download',13)} Expenses</button></div></div>
 <div class="cards"><div class="stat green"><span>Revenue</span><b data-count="${rev}" data-pre="${S.biz.currency} ">0</b></div>
  <div class="stat"><span>Expenses</span><b data-count="${exp}" data-pre="${S.biz.currency} ">0</b></div>
  <div class="stat ${rev-exp>=0?'green':'red'}"><span>Profit</span><b data-count="${rev-exp}" data-pre="${S.biz.currency} ">0</b></div>
  <div class="stat amber"><span>Outstanding</span><b data-count="${owed.reduce((s,j)=>s+balOf(j),0)}" data-pre="${S.biz.currency} ">0</b></div></div>
 <div class="chart-grid"><div class="card"><h3>${icon('chart',16)} Revenue · 6 months</h3><svg viewBox="0 0 400 184" style="width:100%;height:auto">${bars}<line x1="10" y1="160" x2="392" y2="160" stroke="var(--line)" stroke-width="2"/></svg></div>
  <div class="card"><h3>${icon('droplet',16)} Service mix · ${mName(m)}</h3>${ent.length?`<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
   <svg width="140" height="140" viewBox="0 0 140 140">${donut}<text x="70" y="66" text-anchor="middle" font-size="11" fill="var(--muted)">total</text><text x="70" y="84" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)">${(tot/1000).toFixed(1)}k</text></svg>
   <div class="legend" style="flex:1;min-width:150px">${ent.map(([k,v],i)=>`<div class="li"><span class="dot" style="background:${HUES[i]}"></span>${esc(k.split('(')[0].trim())}<b>${money(v)}</b></div>`).join('')}</div></div>`:empty('droplet','No payments this month.')}</div></div>
 <div class="two"><div class="card"><h3>${icon('file',16)} Payments ledger</h3><div class="tablewrap"><table>
  <tr><th>Date</th><th>Client</th><th>Method</th><th>Code</th><th class="num">Amount</th><th></th></tr>
  ${pays.map(p=>{const j=S.jobs.find(x=>x.id===p.jobId);return`<tr><td>${esc(p.date)}</td><td>${esc(client(j?.clientId)?.name||'—')}<br><small class="muted">${esc(j?.service||'')}</small></td>
   <td><span class="tag" ${p.method==='M-Pesa'?'style="color:var(--mpesa);border-color:var(--mpesa)"':''}>${esc(p.method)}</span></td><td><span class="code">${esc(p.code||'—')}</span></td>
   <td class="num"><b>${money(p.amount)}</b></td><td><button class="btn tiny danger" data-action="del-payment" data-id="${p.id}">${icon('x',12)}</button></td></tr>`;}).join('')||'<tr><td colspan="6" class="muted">None this month.</td></tr>'}
  </table></div></div>
  <div class="card"><h3>${icon('trend',16)} Expenses</h3><div class="grid" style="grid-template-columns:1fr 1fr">
   <label>Date<input type="date" id="ex-date" value="${dISO()}"></label>
   <label>Category<select id="ex-cat">${['Supplies','Transport','Wages','Equipment','Marketing','Rent','Other'].map(c=>`<option>${c}</option>`).join('')}</select></label>
   <label>Amount<input type="number" id="ex-amt" min="0" placeholder="0"></label><label>Note<input id="ex-note"></label></div>
   <button class="btn success small" data-action="add-expense">${icon('plus',13)} Record expense</button>
   <div class="tablewrap" style="margin-top:12px"><table><tr><th>Date</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr>
   ${exps.map(e=>`<tr><td>${esc(e.date)}</td><td>${esc(e.category)}</td><td>${esc(e.note)}</td><td class="num">${money(e.amount)}</td>
    <td><button class="btn tiny danger" data-action="del-expense" data-id="${e.id}">${icon('x',12)}</button></td></tr>`).join('')||'<tr><td colspan="5" class="muted">None.</td></tr>'}</table></div></div></div>
 ${owed.length?`<div class="card"><h3>${icon('send',16)} Outstanding — one tap to chase</h3>${owed.map(j=>`<div class="jrow" style="grid-template-columns:1fr auto" data-action="open-job" data-id="${j.id}">
  <div><span class="who2">${esc(client(j.clientId)?.name||'')}</span> <span class="svc">· ${esc(j.service)}</span></div>
  <div style="display:flex;gap:8px;align-items:center"><b class="red">${money(balOf(j))}</b><button class="btn small wa" data-action="wa-job" data-tpl="balance" data-id="${j.id}" data-stop="1">${icon('whatsapp',14)}</button></div></div>`).join('')}</div>`:''}
 ${isOwner()?`<div class="card"><div class="card-head"><h3>${icon('shield',16)} Activity log</h3><button class="btn small ghost" data-action="export-audit">${icon('download',13)} CSV</button></div>
  <div class="tablewrap"><table><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr>
  ${S.audit.slice(0,40).map(a=>`<tr><td>${esc(a.at.replace('T',' ').slice(0,16))}</td><td>${esc(a.who)}</td><td>${esc(a.act)}</td><td>${esc(a.detail||a.target)}</td></tr>`).join('')||'<tr><td colspan="4" class="muted">No activity yet.</td></tr>'}</table></div></div>`:''}`;}
function vRates(){
 return`<div class="card-head"><h2>${icon('ruler',20)} Rate card — auto pricing</h2><div class="toolbar" style="margin:0">
  <button class="btn ghost" data-action="new-addon">${icon('plus',14)} Add-on</button><button class="btn ghost" data-action="new-zone">${icon('pin',14)} Zone fee</button>
  <button class="btn primary" data-action="new-rate">${icon('plus',15)} New rate</button></div></div>
 <div class="card good"><h3>${icon('zap',16)} How the calculator works</h3>
  <p class="muted small">Type a measurement — the price builds itself: area × rate × soil condition + add-ons, then the service minimum, then transport and surcharges. Staff cannot change rates.</p>
  <div class="toolbar"><button class="btn primary small" data-action="new-job">${icon('plus',13)} Try it on a booking</button>
   <button class="btn small" data-action="print-rates">${icon('printer',13)} Print price list</button></div></div>
 <div class="card"><div class="tablewrap"><table><tr><th>Item</th><th>Service</th><th>Method</th><th class="num">Rate</th><th class="num">Minimum</th><th>Public</th><th></th></tr>
  ${S.rates.map(r=>`<tr><td><b>${esc(r.label)}</b></td><td>${esc(r.service.split('(')[0])}</td><td><span class="tag">${esc(METHODS[r.method]||r.method)}</span></td>
   <td class="num">${money(r.rate)}${r.method==='area'?`/${r.unit==='m'?'m²':'ft²'}`:''}</td><td class="num">${r.min?money(r.min):'—'}</td>
   <td><button class="btn tiny ${r.public!==false?'primary':''}" data-action="toggle-rate-public" data-id="${r.id}">${r.public!==false?'Shown':'Hidden'}</button></td>
   <td class="right"><button class="btn tiny" data-action="edit-rate" data-id="${r.id}">${icon('edit',12)}</button>
    <button class="btn tiny danger" data-action="del-rate" data-id="${r.id}">${icon('trash',12)}</button></td></tr>`).join('')}</table></div></div>
 <div class="two"><div class="card"><h3>${icon('spark',16)} Add-ons</h3>${S.addons.map(a=>`<div class="kv"><span>${esc(a.label)}</span>
  <span><b>${a.type==='pct'?a.value+'%':money(a.value)}</b> <button class="btn tiny danger" data-action="del-addon" data-id="${a.id}">${icon('x',11)}</button></span></div>`).join('')||'<p class="muted small">None.</p>'}</div>
  <div class="card"><h3>${icon('pin',16)} Transport zones</h3>${S.zones.map(z=>`<div class="kv"><span>${esc(z.name)}</span>
   <span><b>${money(z.fee)}</b> <button class="btn tiny" data-action="edit-zone" data-id="${z.id}">${icon('edit',11)}</button>
   <button class="btn tiny danger" data-action="del-zone" data-id="${z.id}">${icon('x',11)}</button></span></div>`).join('')}</div></div>
 <div class="card"><h3>${icon('sliders',16)} Pricing policies</h3><div class="grid">
  <label>Deposit %<input type="number" id="p-dep" min="0" max="100" value="${S.policies.depositPct}"></label>
  <label>Urgent surcharge %<input type="number" id="p-urg" min="0" value="${S.policies.urgentPct}"></label>
  <label>Weekend surcharge %<input type="number" id="p-wk" min="0" value="${S.policies.weekendPct}"></label>
  <label>Quote valid (days)<input type="number" id="p-exp" min="1" value="${S.policies.quoteExpiryDays}"></label>
  <label>Cancellation fee %<input type="number" id="p-cancel" min="0" value="${S.policies.cancelFeePct}"></label>
  <label>VAT %<input type="number" id="p-vat" min="0" value="${S.policies.vatPct}"></label></div>
  <div class="checks"><label class="check"><input type="checkbox" id="p-vaton" ${S.policies.vatOn?'checked':''}> Charge VAT</label>
   <label class="check"><input type="checkbox" id="p-approve" ${S.policies.requireDoneApproval?'checked':''}> Owner approves staff completion</label>
   <label class="check"><input type="checkbox" id="p-consent" ${S.policies.consentRequired?'checked':''}> Require photo consent before posting</label></div>
  <button class="btn primary" data-action="save-policies">Save policies</button></div>
 <div class="card"><h3>${icon('list',16)} Job checklists</h3>${Object.entries(S.checklists).map(([k,v])=>`<div class="kv"><span>${esc(k.split('(')[0])}</span>
  <span><b>${v.length} steps</b> <button class="btn tiny" data-action="edit-checklist" data-key="${esc(k)}">${icon('edit',11)}</button></span></div>`).join('')}</div>`;}
function vContracts(){return`<div class="card-head"><h2>${icon('repeat',20)} Recurring contracts</h2><div class="toolbar" style="margin:0">
 <button class="btn ghost" data-action="run-due">${icon('zap',14)} Generate due</button><button class="btn primary" data-action="new-contract">${icon('plus',15)} New contract</button></div></div>
 <div class="gridcards">${S.contracts.map(c=>`<div class="pcard"><div class="head"><span class="avatar" style="background:${hueFor(c.service)}">${icon('repeat',20)}</span>
  <div><b>${esc(client(c.clientId)?.name||'')}</b><br><span class="tag">${esc(c.freq)}</span> ${c.active?'<span class="chip st-Done">active</span>':'<span class="chip st-Cancelled">paused</span>'}</div></div>
  <div class="kv"><span>${esc(c.service.split('(')[0])}</span></div><div class="kv"><span>Per visit</span><b>${money(c.price)}</b></div>
  <div class="kv"><span>Next</span><b>${esc(c.next)}</b></div>
  <div class="acts"><button class="btn tiny" data-action="toggle-contract" data-id="${c.id}">${c.active?icon('pause',12):icon('play',12)}</button>
   <button class="btn tiny" data-action="edit-contract" data-id="${c.id}">${icon('edit',12)}</button>
   <button class="btn tiny danger" data-action="del-contract" data-id="${c.id}">${icon('trash',12)}</button></div></div>`).join('')||empty('repeat','No contracts yet.')}</div>`;}
function vTeam(){
 return`<div class="card-head"><h2>${icon('hardhat',20)} Team & access</h2><button class="btn primary" data-action="new-staff">${icon('plus',15)} Add member</button></div>
 <div class="gridcards">${S.staff.map(s=>{const u=S.users.find(x=>x.id===s.id),n=S.jobs.filter(j=>j.staffIds?.includes(s.id)&&mKey(j.date)===mKey()).length;
  return`<div class="pcard"><div class="head"><span class="avatar" style="background:${hueFor(s.name)}">${initials(s.name)}</span>
   <div><b>${esc(s.name)}</b><br><span class="tag">${esc(s.role)}</span> ${u?`<span class="chip st-Booked">${esc(u.role)} login</span>`:'<span class="chip st-Cancelled">no login</span>'}</div></div>
  <div class="kv"><span>${icon('phone',13)} ${esc(s.phone)}</span></div><div class="kv"><span>Jobs this month</span><b>${n}</b></div>
  <div class="acts"><a class="btn tiny wa" href="https://wa.me/${normPhone(s.phone)||''}" target="_blank" rel="noopener">${icon('whatsapp',13)}</a>
   <a class="btn tiny" href="tel:${esc(s.phone.replace(/\s/g,''))}">${icon('phone',13)}</a><a class="btn tiny" href="sms:${esc(s.phone.replace(/\s/g,''))}">SMS</a>
   <button class="btn tiny" data-action="edit-staff" data-id="${s.id}">${icon('edit',12)}</button>
   ${isOwner()?`<button class="btn tiny" data-action="edit-access" data-id="${s.id}">${icon('key',12)} Access</button>
   <button class="btn tiny danger" data-action="del-staff" data-id="${s.id}">${icon('trash',12)}</button>`:''}</div></div>`;}).join('')}</div>
 ${isOwner()?`<div class="card"><h3>${icon('shield',16)} Who can do what</h3><div class="tablewrap"><table>
  <tr><th>Capability</th><th>Owner</th><th>Supervisor</th><th>Cleaner</th></tr>
  ${[['See all jobs','Yes','Yes','Assigned only'],['Update status / photos / checklist','Yes','Yes','Yes'],['See prices & balances','Yes','Yes','No'],
   ['Record payments & STK','Yes','Manual only','No'],['Edit rate card & policies','Yes','No','No'],['Reports, expenses, settings','Yes','No','No'],['Approve completion','Yes','No','No']]
   .map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div>
  <p class="muted small">Staff sign in with their own PIN and only ever receive their own jobs from the server — never your money data.</p></div>`:''}`;}
function vStock(){const rows=isStaff()?STAFF.stock:S.stock;
 return`<div class="card-head"><h2>${icon('box',20)} Stock & supplies</h2>${isOwner()?`<button class="btn primary" data-action="new-item">${icon('plus',15)} Add item</button>`:''}</div>
 <div class="card">${rows.map(i=>{const low=i.qty<=i.min,pct=Math.min(100,i.qty/Math.max(1,i.min*3)*100);
  return`<div class="srow ${low?'low':''}"><div><b>${esc(i.name)}</b> ${low?'<span class="chip st-Cancelled">LOW</span>':''}<br><small class="muted">alert below ${i.min} ${esc(i.unit)}</small>
   <div class="sbar"><i style="width:${pct}%"></i></div></div>
   <div class="stepper"><button data-action="stock-step" data-d="-1" data-id="${i.id}">${icon('minus',14)}</button><b>${i.qty} <small class="muted">${esc(i.unit)}</small></b><button data-action="stock-step" data-d="1" data-id="${i.id}">${icon('plus',14)}</button></div>
   <div style="display:flex;gap:6px">${isOwner()?`<button class="btn tiny" data-action="edit-item" data-id="${i.id}">${icon('edit',12)}</button><button class="btn tiny danger" data-action="del-item" data-id="${i.id}">${icon('trash',12)}</button>`:''}</div></div>`;}).join('')||empty('box','No items yet.')}</div>`;}
function vSettings(){const s=S.sync,pb=S.publicBooking,link=bookingLink();
 return`<h2>${icon('sliders',20)} Settings</h2>
 <div class="card good"><div class="card-head"><h3>${icon('key',16)} Payments & SMS — connect M-Pesa and texts</h3><span class="tag" id="setupState">Loading…</span></div>
  <p class="muted small">Your payment details are kept <b>private on your server</b> and only open with your workspace key. Once saved, fields show dots for safety — paste a new value to change it, or leave it blank to keep what is there.</p>
  <div class="steps">
   
   
   
   
  </div>
  <h4>M-Pesa (Daraja)</h4>
  <div class="grid"><label>Environment<select id="v-env"><option value="sandbox">Practice mode</option><option value="production">Production (real money)</option></select></label>
   <label>M-Pesa Number<input id="v-short" placeholder="174379 or her paybill"></label>
   <label>Till number (Buy Goods)<input id="v-till" placeholder="Only for Till"></label>
   <label>Consumer Key<input id="v-key" placeholder="paste"></label>
   <label>Consumer Secret<input id="v-secret" type="password" placeholder="paste"></label>
   <label>Passkey<input id="v-pass" type="password" placeholder="from Daraja / Safaricom"></label></div>
  <h4>Africa's Talking (SMS)</h4>
  <div class="grid"><label>Username<input id="v-atu" placeholder="sandbox or her username"></label>
   <label>API key<input id="v-atk" type="password" placeholder="paste"></label>
   <label>Sender ID (optional)<input id="v-ats" placeholder="SHINECITY"></label></div>
  <div class="toolbar"><button class="btn primary" data-action="save-vault">${icon('shield',14)} Save credentials</button>
   <input id="v-testphone" placeholder="Test phone 07XX…" style="width:auto">
   <button class="btn small" data-action="test-mpesa">${icon('smartphone',13)} Test KES 1 STK</button>
   <button class="btn small" data-action="test-sms">${icon('message',13)} Test SMS</button></div>
  <div class="checks"><label class="check"><input type="checkbox" id="i-mpesa" ${S.integrations.mpesa?'checked':''}> Use M-Pesa prompts</label>
   <label class="check"><input type="checkbox" id="i-sms" ${S.integrations.sms?'checked':''}> Use SMS</label>
   <label class="check"><input type="checkbox" id="i-autosms" ${S.integrations.autoSms?'checked':''}> Auto-SMS on new booking</label></div>
  <button class="btn small" data-action="save-integrations">Save switches</button></div>
 <div class="two"><div class="card"><h3>${icon('briefcase',16)} Business profile</h3><div class="grid">
  <label>Business name<input id="b-name" value="${esc(S.biz.name)}"></label><label>Phone<input id="b-phone" value="${esc(S.biz.phone)}"></label>
  <label>Till / Paybill shown on receipts<input id="b-till" value="${esc(S.biz.till||'')}"></label>
  <label>Currency<input id="b-currency" value="${esc(S.biz.currency)}"></label><label>TikTok<input id="b-tiktok" value="${esc(S.biz.tiktok||'')}"></label></div>
  <button class="btn primary" data-action="save-biz">Save profile</button></div>
  <div class="card"><h3>${icon('qr',16)} Public booking page</h3>
   <div class="checks"><label class="check"><input type="checkbox" id="pb-on" ${pb.enabled?'checked':''}> Accept online requests</label></div>
   <div class="grid"><label>Headline<input id="pb-head" value="${esc(pb.headline)}"></label>
    <label>Working hours<input id="pb-hours" value="${esc(pb.hours)}"></label>
    <label>Minimum notice (days)<input type="number" id="pb-notice" min="0" value="${pb.minNoticeDays}"></label></div>
   <button class="btn primary small" data-action="save-public">Save page</button>
   <p class="muted small" style="margin-top:10px">Share this link on TikTok bio & WhatsApp:</p>
   <p><span class="code" id="pbLink">${esc(link)}</span></p>
   <div class="toolbar"><button class="btn small" data-action="copy-link">${icon('link',13)} Copy link</button>
    <button class="btn small" data-action="open-book">${icon('chev-right',13)} Open page</button></div>
   <div class="qrbox" id="qrBox"></div>
   <button class="btn small ghost" data-action="download-qr" style="margin-top:8px">${icon('download',13)} Download QR</button></div></div>
 <div class="two"><div class="card"><h3>${icon('cloud',16)} Cloud sync & team login</h3>
  <p class="muted small">Your data saves automatically to the cloud. Your phone, laptop and team all stay in sync.</p>
  <div class="grid"><label>API URL<input id="sy-url" placeholder="https://your-app.vercel.app/api/sync" value="${esc(s.url)}"></label>
   <label>Workspace ID<input id="sy-id" value="${esc(s.id)}"></label><label>Workspace passphrase<input id="sy-pass" type="password" value="${esc(s.pass)}"></label></div>
  <div class="toolbar"><label class="inline"><input type="checkbox" id="sy-on" ${s.enabled?'checked':''} style="width:auto"> Enable</label>
   <button class="btn primary small" data-action="save-sync">Save</button><button class="btn small" data-action="sync-now">${icon('upload',13)} Push</button>
   <button class="btn small" data-action="sync-pull">${icon('download',13)} Pull</button></div>
  <p class="muted small">This is your secret key — it protects your M-Pesa and SMS details. Keep it safe.</p></div>
  <div class="card"><h3>${icon('moon',16)} Appearance & security</h3>
   <div class="toolbar"><button class="btn" data-action="theme">${S.theme==='dark'?icon('sun',15)+' Light':icon('moon',15)+' Night'}</button>
   ${[['cobalt','#2743f0'],['teal','#0d9488'],['violet','#7c3aed']].map(([a,c])=>`<button class="btn small ${S.accent===a?'primary':''}" data-action="accent" data-accent="${a}"><span style="width:12px;height:12px;border-radius:4px;background:${c};display:inline-block"></span>${a}</button>`).join('')}</div>
   <div class="grid"><label>My current PIN<input id="p-old" type="password" inputmode="numeric"></label><label>New PIN<input id="p-new" type="password" inputmode="numeric"></label></div>
   <button class="btn primary" data-action="save-pin">Change my PIN</button>
   <h3 style="margin-top:16px">${icon('download',16)} Data</h3>
   <div class="toolbar"><button class="btn small" data-action="export-json">${icon('download',13)} Backup</button>
    <button class="btn small" data-action="import-json">${icon('upload',13)} Restore</button>
    <button class="btn small danger" data-action="reset-demo">${icon('refresh',13)} Reset demo</button></div></div></div>
 <div class="card"><h3>${icon('whatsapp',16)} Message templates</h3>
  <p class="muted small">Tokens: {name} {service} {date} {time} {address} {total} {deposit} {balance} {biz} {phone} {tiktok}</p>
  <label>Confirmation<textarea id="t-confirm" rows="2">${esc(S.templates.confirm)}</textarea></label><br>
  <label>Balance reminder<textarea id="t-balance" rows="2">${esc(S.templates.balance)}</textarea></label><br>
  <label>Review request<textarea id="t-review" rows="2">${esc(S.templates.review)}</textarea><label>In-progress message<textarea id="t-inprogress" rows="2"></textarea></label><label>Ready message<textarea id="t-ready" rows="2"></textarea></label><label>Paid message<textarea id="t-paid" rows="2"></textarea></label></label><br>
  <button class="btn primary" data-action="save-tpl">Save templates</button></div>`;}
function openDrawer(id){drawerId=id;renderDrawer();$('#drawerWrap').classList.remove('hidden');document.body.style.overflow='hidden';}
function closeDrawer(){drawerId=null;$('#drawerWrap').classList.add('hidden');document.body.style.overflow='';}
function renderDrawer(){
 const j=jobsAll().find(x=>x.id===drawerId);if(!j){closeDrawer();return;}
 const c=client(j.clientId),staffMode=isStaff();
 const tot=staffMode?(j.money?.total||0):jobTotal(j),paid=staffMode?(j.money?.paid||0):paidOf(j.id),bal=tot-paid;
 const pays=staffMode?[]:S.payments.filter(p=>p.jobId===j.id),photos=staffMode?(j.photos||[]):S.photos.filter(p=>p.jobId===j.id);
 const steps=(staffMode?STAFF.checklists:S.checklists)[j.service]||[];
 const checks=j.checks?.[j.service]||[],doneN=checks.filter(Boolean).length;
 const pend=staffMode?[]:S.mpesa.filter(m=>m.jobId===j.id&&m.status==='pending');
 const hasB=photos.some(p=>p.kind==='before'),hasA=photos.some(p=>p.kind==='after');
 $('#drawer').innerHTML=`<div class="d-head"><h3>${esc(j.service.split('(')[0].trim())}</h3>${chip(j.status)}
  <button class="icon-btn" style="margin-left:auto" data-action="close-drawer">${icon('x',18)}</button></div>
 ${j.pendingDone?`<div class="card warn"><b>${icon('clock',14)} Completion awaiting owner approval</b>
  ${isOwner()?`<div class="toolbar"><button class="btn small success" data-action="approve-done" data-id="${j.id}">${icon('check',13)} Approve</button>
   <button class="btn small danger" data-action="reject-done" data-id="${j.id}">${icon('x',13)} Send back</button></div>`:''}</div>`:''}
 <div class="card" style="margin:0 0 12px"><div style="display:flex;gap:11px;align-items:center">
  <span class="avatar" style="background:${hueFor(c?.name||'?')}">${initials(c?.name)}</span>
  <div><b>${esc(c?.name||'')}</b><br><small class="muted">${icon('phone',12)} ${esc(c?.phone||'')} · ${icon('pin',12)} ${esc(j.address||c?.location||'')}</small></div>
  ${canMoney()?`<a class="btn tiny" style="margin-left:auto" href="tel:${esc((c?.phone||'').replace(/\s/g,''))}">${icon('phone',13)}</a><a class="btn tiny" href="sms:${esc((c?.phone||'').replace(/\s/g,''))}">SMS</a>
  <button class="btn tiny wa" data-action="wa-job" data-tpl="chat" data-id="${j.id}">${icon('whatsapp',13)}</button>`:''}</div>
  <div class="kv" style="margin-top:10px"><span>${icon('calendar',13)} ${esc(j.date)} · ${esc(j.time||'')}</span>
   <span>${icon('hardhat',13)} ${(j.staffIds||[]).map(id=>esc((staffMode?STAFF.staff:S.staff).find(s=>s.id===id)?.name.split(' ')[0]||'')).join(', ')||'Unassigned'}</span></div>
  ${j.notes?`<p class="muted small" style="margin:8px 0 0">${icon('file',12)} ${esc(j.notes)}</p>`:''}</div>
 <div class="stepper-status">${STATUSES.filter(s=>staffMode?s!=='Quote':true).map(s=>`<button class="${j.status===s?'on':''} s-${s.replace(/\s/g,'')}" data-action="set-status" data-status="${s}" data-id="${j.id}">${s}</button>`).join('')}</div>
 ${canMoney()?`<div class="card" style="margin:12px 0"><h4>Price breakdown</h4>
  ${(j.items||[]).map(l=>`<div class="kv"><span>${esc(l.desc)}${l.qty!==1?` × ${l.qty}`:''}</span><b>${money(l.qty*l.price)}</b></div>`).join('')}
  ${j.pricing?`<div class="calc">${j.pricing.items.map(x=>`<div class="brk"><span>${esc(x.desc)} — ${x.qty} ${esc(x.unit)} @ ${money(x.unitPrice)}${x.mult!==1?` × ${x.mult}`:''}${x.minApplied?' (minimum applied)':''}</span><b>${money(x.total)}</b></div>`).join('')}
   ${j.pricing.zoneFee?`<div class="brk"><span>Transport</span><b>${money(j.pricing.zoneFee)}</b></div>`:''}
   ${j.pricing.discount?`<div class="brk"><span>Discount</span><b>−${money(j.pricing.discount)}</b></div>`:''}</div>`:''}
  <div class="money-strip"><div><span>Total</span><b>${money(tot)}</b></div><div><span>Paid</span><b class="green">${money(paid)}</b></div><div><span>Balance</span><b class="${bal>0.5?'red':'green'}">${money(bal)}</b></div></div>
  ${pend.map(m=>`<div class="toolbar" style="margin:6px 0"><span class="chip st-InProgress">${icon('smartphone',12)} STK pending ${money(m.amount)}</span>
   <button class="btn tiny" data-action="stk-check" data-checkout="${m.checkout}">${icon('refresh',12)} Check</button></div>`).join('')}
  <h4>Payments</h4>${pays.map(p=>`<div class="kv" style="padding:5px 0;align-items:center"><span>${esc(p.date)} · <span class="tag">${esc(p.method)}</span> <span class="code">${esc(p.code||'')}</span></span>
   <span><b>${money(p.amount)}</b> <button class="btn tiny danger" data-action="del-payment" data-id="${p.id}">${icon('x',11)}</button></span></div>`).join('')||'<p class="muted small">No payments yet.</p>'}
  <div class="payform"><input type="number" id="pay-amt" min="0" placeholder="Amount" value="${bal>0?bal:''}">
   <select id="pay-method"><option>M-Pesa</option><option>Cash</option><option>Bank</option></select>
   <input id="pay-code" placeholder="M-Pesa code" style="text-transform:uppercase"><input type="date" id="pay-date" value="${dISO()}">
   <button class="btn success full" data-action="add-payment" data-id="${j.id}">${icon('plus',14)} Record payment</button>
   ${S.integrations.mpesa&&bal>0.5?`<input type="number" id="stk-amt" min="1" value="${Math.ceil(bal)}" class="full">
   <button class="btn primary full" data-action="stk-send" data-id="${j.id}">${icon('smartphone',15)} Send M-Pesa prompt to ${esc(c?.phone||'client')}</button>`:''}</div></div>`:''}
 ${steps.length?`<div class="card" style="margin:12px 0"><div class="card-head"><h4 style="margin:0">${icon('list',14)} Job checklist</h4><span class="tag">${doneN}/${steps.length} done</span></div>
  <div class="sbar" style="max-width:none"><i style="width:${steps.length?doneN/steps.length*100:0}%"></i></div>
  <div class="checks" style="margin-top:10px">${steps.map((s,i)=>`<label class="check"><input type="checkbox" class="chk" data-i="${i}" data-id="${j.id}" ${checks[i]?'checked':''}> ${esc(s)}</label>`).join('')}</div></div>`:''}
 <div class="card" style="margin:12px 0"><div class="card-head"><h4 style="margin:0">${icon('camera',14)} Proof of work</h4>
  ${hasB&&hasA&&canMoney()?`<button class="btn small primary" data-action="share-proof" data-id="${j.id}">${icon('spark',13)} TikTok image</button>`:''}</div>
  <label class="check" style="margin-bottom:8px"><input type="checkbox" id="consent" data-id="${j.id}" ${j.consent?'checked':''}> Client agreed to before/after photos being posted</label>
  <div class="photos">${photos.map(p=>`<figure><img src="${p.dataUrl}" alt="${p.kind}"><figcaption class="chip ${p.kind==='before'?'st-Cancelled':'st-Done'}">${p.kind}</figcaption></figure>`).join('')||'<p class="muted small">Snap BEFORE on arrival, AFTER when finished.</p>'}</div>
  <div class="toolbar"><button class="btn small" data-action="photo" data-kind="before" data-id="${j.id}">${icon('camera',14)} Before</button>
   <button class="btn small success" data-action="photo" data-kind="after" data-id="${j.id}">${icon('camera',14)} After</button></div></div>
 <div class="toolbar">
  ${canMoney()?`<button class="btn small wa" data-action="wa-job" data-tpl="confirm" data-id="${j.id}">${icon('whatsapp',13)} Confirm</button>
  <button class="btn small wa" data-action="wa-job" data-tpl="balance" data-id="${j.id}">${icon('whatsapp',13)} Balance</button>
  <button class="btn small wa" data-action="wa-job" data-tpl="review" data-id="${j.id}">${icon('whatsapp',13)} Review</button>
  ${S.integrations.sms?`<button class="btn small" data-action="sms-job" data-tpl="confirm" data-id="${j.id}">${icon('message',13)} SMS</button>`:''}
  <button class="btn small" data-action="print-quote" data-id="${j.id}">${icon('file',13)} Quote</button>
  <button class="btn small" data-action="print-receipt" data-id="${j.id}">${icon('file',13)} Receipt</button>
  ${isFum(j)?`<button class="btn small warn" data-action="followup" data-id="${j.id}">${icon('bug',13)} Follow-up</button>`:''}`:''}
  ${canEdit()?`<button class="btn small" data-action="edit-job" data-id="${j.id}">${icon('edit',13)} Edit</button>`:''}
  ${isOwner()?`<button class="btn small danger" data-action="del-job" data-id="${j.id}">${icon('trash',13)} Delete</button>`:''}
 </div>`;
}
function openModal(h){$('#modalCard').innerHTML=h;$('#modal').classList.remove('hidden');hydrate();}
function closeModal(){$('#modal').classList.add('hidden');}
const clientOpts=id=>'<option value="">— choose client —</option>'+S.clients.map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${esc(c.name)} (${esc(c.phone)})</option>`).join('');
function jobModal(id){
 const j=id?S.jobs.find(x=>x.id===id):null;
 calcLines=j?.pricing?.inputs?JSON.parse(JSON.stringify(j.pricing.inputs)):[];
 formLines=j?JSON.parse(JSON.stringify(j.items||[])):[{desc:'',qty:1,price:0}];
 calcOpts={zoneId:j?.pricing?.zoneId||'',urgent:!!j?.pricing?.urgent,weekend:!!j?.pricing?.weekend,discountPct:j?.pricing?.discountPct||0};
 openModal(`<h3>${j?'Edit booking':'New booking'}</h3><input type="hidden" id="j-id" value="${j?.id||''}">
  <div class="grid"><label>Client<select id="j-client">${clientOpts(j?.clientId)}</select></label>
   <label>Date<input type="date" id="j-date" value="${j?.date||dISO()}"></label>
   <label>Time<input type="time" id="j-time" value="${j?.time||'10:00'}"></label>
   <label>Address / estate<input id="j-address" value="${esc(j?.address||'')}" placeholder="Defaults to client location"></label>
   <label>Status<select id="j-status">${STATUSES.map(s=>`<option ${(j?.status||'Booked')===s?'selected':''}>${s}</option>`).join('')}</select></label>
   <label>Transport zone<select id="j-zone"><option value="">No transport fee</option>${S.zones.map(z=>`<option value="${z.id}" ${calcOpts.zoneId===z.id?'selected':''}>${esc(z.name)} — ${money(z.fee)}</option>`).join('')}</select></label></div>
  <div class="card good" style="margin:10px 0"><div class="card-head"><h4 style="margin:0">${icon('ruler',14)} Smart price calculator</h4>
   <select id="calc-rate" style="width:auto">${S.rates.filter(r=>r.active).map(r=>`<option value="${r.id}">${esc(r.label)}</option>`).join('')}</select></div>
   <div id="calcInputs"></div>
   <div class="toolbar"><button class="btn small primary" data-action="calc-add">${icon('plus',13)} Add measured item</button>
    <label class="check"><input type="checkbox" id="calc-urgent" ${calcOpts.urgent?'checked':''}> Urgent +${S.policies.urgentPct}%</label>
    <label class="check"><input type="checkbox" id="calc-weekend" ${calcOpts.weekend?'checked':''}> Weekend +${S.policies.weekendPct}%</label>
    <label class="inline small">Discount %<input type="number" id="calc-disc" min="0" max="100" value="${calcOpts.discountPct}" style="width:74px"></label></div>
   <div id="calcList"></div><div id="calcOut"></div></div>
  <h4>Manual line items (optional)</h4><div id="lines"></div>
  <button class="btn small" data-action="add-line">${icon('plus',13)} Add manual line</button>
  <div class="line-total" id="lineTotal"></div>
  <h4>Assign team</h4><div class="checks">${S.staff.filter(s=>s.active).map(s=>`<label class="check"><input type="checkbox" class="j-staff" value="${s.id}" ${j?.staffIds?.includes(s.id)?'checked':''}> ${esc(s.name)}</label>`).join('')}</div>
  <label>Notes<textarea id="j-notes" rows="2">${esc(j?.notes||'')}</textarea></label>
  <div class="toolbar end"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="save-job">${j?'Save changes':'Create booking'}</button></div>`);
 renderCalcInputs();renderCalc();renderLines();
}
function currentCalcInput(){
 const rid=$('#calc-rate').value,r=S.rates.find(x=>x.id===rid);
 const i={rateId:rid,mode:$('#c-mode')?.value||'lw',unit:$('#c-unit')?.value||r?.unit||'ft',condition:$('#c-cond')?.value||'standard',addons:$$('.c-addon:checked').map(c=>c.value)};
 if(r?.method==='area'){i.l=+($('#c-l')?.value||0);i.w=+($('#c-w')?.value||0);i.area=+($('#c-area')?.value||0);i.pieces=+($('#c-pieces')?.value||1);}
 if(r?.method==='item')i.qty=+($('#c-qty')?.value||1);
 if(r?.method==='room')i.rooms=+($('#c-rooms')?.value||1);
 if(r?.method==='hour')i.hours=+($('#c-hours')?.value||1);
 return i;
}
function renderCalcInputs(){
 const r=S.rates.find(x=>x.id===$('#calc-rate').value);if(!r){$('#calcInputs').innerHTML='';return;}
 let f='';
 if(r.method==='area')f=`<div class="grid tight"><label>Input<select id="c-mode"><option value="lw">Length × width</option><option value="manual">Known area</option></select></label>
  <label>Unit<select id="c-unit"><option value="ft" ${r.unit==='ft'?'selected':''}>feet</option><option value="m" ${r.unit==='m'?'selected':''}>metres</option></select></label>
  <label>Length<input type="number" id="c-l" min="0" step="0.1" value="6"></label><label>Width<input type="number" id="c-w" min="0" step="0.1" value="9"></label>
  <label>Known area<input type="number" id="c-area" min="0" step="0.1" value="0"></label><label>Pieces<input type="number" id="c-pieces" min="1" value="1"></label></div>`;
 else if(r.method==='item')f=`<div class="grid tight"><label>How many ${esc(r.unit||'items')}<input type="number" id="c-qty" min="1" value="1"></label></div>`;
 else if(r.method==='room')f=`<div class="grid tight"><label>Rooms<input type="number" id="c-rooms" min="1" value="2"></label></div>`;
 else if(r.method==='hour')f=`<div class="grid tight"><label>Hours<input type="number" id="c-hours" min="0.5" step="0.5" value="2"></label></div>`;
 else f=`<p class="muted small">Flat rate ${money(r.rate)} per job.</p>`;
 $('#calcInputs').innerHTML=f+`<div class="grid tight"><label>Soil condition<select id="c-cond">${Object.entries(CONDITIONS).map(([k,v])=>`<option value="${k}" ${k==='standard'?'selected':''}>${v.label} ×${v.mult}</option>`).join('')}</select></label></div>
  <div class="checks">${S.addons.map(a=>`<label class="check"><input type="checkbox" class="c-addon" value="${a.id}"> ${esc(a.label)}</label>`).join('')}</div>
  <p class="muted small">Rate ${money(r.rate)}${r.method==='area'?` per ${r.unit==='m'?'m²':'sq ft'}`:''}${r.min?` · minimum ${money(r.min)}`:''}</p>`;
}
function calcQuote(){
 const lines=calcLines.map(i=>computeLine(i,S.rates,S.addons));
 const z=S.zones.find(x=>x.id===($('#j-zone')?.value||calcOpts.zoneId));
 const day=$('#j-date')?.value||dISO(),dow=new Date(day+'T12:00').getDay();
 return priceQuote(lines,{zoneFee:z?.fee||0,urgent:$('#calc-urgent')?.checked??calcOpts.urgent,weekend:($('#calc-weekend')?.checked)||dow===0||dow===6,
  urgentPct:S.policies.urgentPct,weekendPct:S.policies.weekendPct,discountPct:+($('#calc-disc')?.value||0),vatOn:S.policies.vatOn,vatPct:S.policies.vatPct,depositPct:S.policies.depositPct});
}
function renderCalc(){
 $('#calcList').innerHTML=calcLines.map((i,ix)=>{const l=computeLine(i,S.rates,S.addons);if(!l)return'';
  return`<div class="calc-item"><div class="ci-head"><span>${esc(l.desc)}</span><span>${money(l.total)} <button class="btn tiny danger" data-action="calc-del" data-i="${ix}">${icon('x',11)}</button></span></div>
   <div class="muted small">${l.qty} ${esc(l.unit)} × ${money(l.unitPrice)} · ${esc(l.condition)} ×${l.mult}${l.minApplied?` · minimum ${money(l.min)} applied`:''}${l.extras.length?' · '+l.extras.map(e=>esc(e.desc)+' '+money(e.amount)).join(', '):''}</div></div>`;}).join('');
 const q=calcQuote(),manual=formLines.reduce((s,l)=>s+(+l.qty||0)*(+l.price||0),0);
 $('#calcOut').innerHTML=calcLines.length||manual?`<div class="calc">
  <div class="brk"><span>Measured items</span><b>${money(q.goods)}</b></div>
  ${q.zoneFee?`<div class="brk"><span>Transport</span><b>${money(q.zoneFee)}</b></div>`:''}
  ${q.urgent?`<div class="brk"><span>Urgent</span><b>${money(q.urgent)}</b></div>`:''}
  ${q.weekend?`<div class="brk"><span>Weekend</span><b>${money(q.weekend)}</b></div>`:''}
  ${q.discount?`<div class="brk"><span>Discount</span><b>−${money(q.discount)}</b></div>`:''}
  ${q.vat?`<div class="brk"><span>VAT</span><b>${money(q.vat)}</b></div>`:''}
  ${manual?`<div class="brk"><span>Manual lines</span><b>${money(manual)}</b></div>`:''}
  <div class="big">${money(q.total+manual)}</div>
  <div class="brk"><span>Deposit ${S.policies.depositPct}%</span><b>${money(cash((q.total+manual)*S.policies.depositPct/100))}</b></div>
  <div class="brk"><span>Balance on completion</span><b>${money(q.total+manual-cash((q.total+manual)*S.policies.depositPct/100))}</b></div></div>`:'';
 const lt=$('#lineTotal');if(lt)lt.textContent='Manual lines total: '+money(manual);
}
function renderLines(){
 $('#lines').innerHTML=formLines.map((l,i)=>`<div class="line-row"><input data-line="${i}" data-k="desc" placeholder="Custom item" value="${esc(l.desc)}">
  <input data-line="${i}" data-k="qty" type="number" min="1" value="${l.qty}"><input data-line="${i}" data-k="price" type="number" value="${l.price}">
  <button class="btn tiny danger" data-action="del-line" data-i="${i}">${icon('x',11)}</button></div>`).join('');
 renderCalc();
}
function saveJob(){
 const id=$('#j-id').value,cid=$('#j-client').value;
 if(!cid){toast('Choose a client','err');return;}
 const q=calcQuote(),manual=formLines.filter(l=>l.desc.trim());
 const items=[...quoteToItems(q,$('#j-zone').selectedOptions[0]?.text.split('—')[0].trim()),...manual.map(l=>({desc:l.desc,qty:+l.qty||1,price:+l.price||0}))];
 if(!items.length){toast('Add a measured item or a manual line','err');return;}
 const service=S.rates.find(r=>r.id===calcLines[0]?.rateId)?.service||S.jobs.find(j=>j.id===id)?.service||SERVICES[0];
 const body={clientId:cid,service,date:$('#j-date').value,time:$('#j-time').value,address:$('#j-address').value.trim()||client(cid)?.location||'',
  status:$('#j-status').value,items,staffIds:$$('.j-staff:checked').map(c=>c.value),notes:$('#j-notes').value,
  pricing:{inputs:JSON.parse(JSON.stringify(calcLines)),...q,zoneId:$('#j-zone').value,zoneName:$('#j-zone').selectedOptions[0]?.text.split('—')[0].trim(),urgent:$('#calc-urgent').checked,weekend:$('#calc-weekend').checked,discountPct:+$('#calc-disc').value||0}};
 let j;
 if(id){j=S.jobs.find(x=>x.id===id);Object.assign(j,body);audit('booking edited',id,money(jobTotal(j)));}
 else{j={id:uid(),order:S.jobs.length,createdAt:dISO(),checks:{},consent:false,pendingDone:false,...body};S.jobs.push(j);audit('booking created',j.id,money(jobTotal(j)));}
 save();closeModal();render();toast(id?'Booking updated':'Booking created — '+money(jobTotal(j)),'ok');
 if(!id&&S.integrations.autoSms&&S.integrations.sms)sendSms(client(cid)?.phone,fillTpl(S.templates.confirm,j)).then(()=>toast('Confirmation SMS sent','ok')).catch(()=>{});
}
function clientModal(id){const c=id?client(id):null;
 openModal(`<h3>${c?'Edit client':'New client'}</h3><input type="hidden" id="c-id" value="${c?.id||''}">
  <div class="grid"><label>Name<input id="c-name" value="${esc(c?.name||'')}"></label><label>Phone<input id="c-phone" inputmode="tel" value="${esc(c?.phone||'')}" placeholder="07XX XXX XXX"></label>
   <label>Location<input id="c-location" value="${esc(c?.location||'')}"></label>
   <label>Type<select id="c-type2">${['Home','Office','Hospital','Construction','Institution'].map(t=>`<option ${c?.type===t?'selected':''}>${t}</option>`).join('')}</select></label>
   <label>Referred by<input id="c-ref" value="${esc(c?.referral||'')}"></label></div>
  <label>Notes<textarea id="c-notes" rows="2">${esc(c?.notes||'')}</textarea></label>
  <div class="toolbar end"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="save-client">Save</button></div>`);}
function rateModal(id){const r=id?S.rates.find(x=>x.id===id):null;
 openModal(`<h3>${r?'Edit rate':'New rate'}</h3><input type="hidden" id="r-id" value="${r?.id||''}">
  <div class="grid"><label>Label<input id="r-label" value="${esc(r?.label||'')}" placeholder="Mat — per sq ft"></label>
   <label>Service<select id="r-service">${SERVICES.map(s=>`<option ${r?.service===s?'selected':''}>${esc(s)}</option>`).join('')}</select></label>
   <label>Method<select id="r-method">${Object.entries(METHODS).map(([k,v])=>`<option value="${k}" ${r?.method===k?'selected':''}>${v}</option>`).join('')}</select></label>
   <label>Rate<input type="number" id="r-rate" min="0" value="${r?.rate??40}"></label>
   <label>Unit<select id="r-unit"><option value="ft" ${r?.unit==='ft'?'selected':''}>sq ft</option><option value="m" ${r?.unit==='m'?'selected':''}>m²</option>
    <option value="seat" ${r?.unit==='seat'?'selected':''}>seat</option><option value="room" ${r?.unit==='room'?'selected':''}>room</option>
    <option value="mattress" ${r?.unit==='mattress'?'selected':''}>mattress</option><option value="chair" ${r?.unit==='chair'?'selected':''}>chair</option>
    <option value="hr" ${r?.unit==='hr'?'selected':''}>hour</option><option value="job" ${r?.unit==='job'?'selected':''}>job</option></select></label>
   <label>Minimum charge<input type="number" id="r-min" min="0" value="${r?.min??0}"></label></div>
  <div class="checks"><label class="check"><input type="checkbox" id="r-public" ${r?.public!==false?'checked':''}> Show on public booking page</label></div>
  <div class="toolbar end"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="save-rate">Save rate</button></div>`);}
function accessModal(staffId){const s=S.staff.find(x=>x.id===staffId),u=S.users.find(x=>x.id===staffId);
 openModal(`<h3>${icon('key',16)} Access — ${esc(s?.name||'')}</h3>
  <p class="muted small">Staff sign in with Workspace ID + their name + this PIN. They only receive their own jobs.</p>
  <div class="grid"><label>Role<select id="a-role"><option value="staff" ${u?.role==='staff'?'selected':''}>Cleaner / Fumigator</option>
   <option value="supervisor" ${u?.role==='supervisor'?'selected':''}>Supervisor</option><option value="owner" ${u?.role==='owner'?'selected':''}>Owner</option></select></label>
   <label>PIN (4–8 digits)<input id="a-pin" type="password" inputmode="numeric" placeholder="${u?'leave blank to keep':'set PIN'}"></label></div>
  <div class="checks"><label class="check"><input type="checkbox" id="a-on" ${u?.active!==false?'checked':''}> Login enabled</label></div>
  <div class="toolbar end">${u?`<button class="btn danger" data-action="del-access" data-id="${staffId}">Remove login</button>`:''}
   <button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="save-access" data-id="${staffId}">Save access</button></div>`);}
function simpleModal(title,fields,action,id){
 openModal(`<h3>${title}</h3><input type="hidden" id="sm-id" value="${id||''}">
  <div class="grid">${fields.map(f=>`<label>${f.label}<input id="${f.id}" type="${f.type||'text'}" value="${esc(f.value??'')}" ${f.ph?`placeholder="${esc(f.ph)}"`:''}></label>`).join('')}</div>
  <div class="toolbar end"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="${action}">Save</button></div>`);}
function contractModal(id){const c=id?S.contracts.find(x=>x.id===id):null;
 openModal(`<h3>${c?'Edit contract':'New contract'}</h3><input type="hidden" id="ct-id" value="${c?.id||''}">
  <div class="grid"><label>Client<select id="ct-client">${clientOpts(c?.clientId)}</select></label>
   <label>Service<select id="ct-service">${SERVICES.map(s=>`<option ${c?.service===s?'selected':''}>${esc(s)}</option>`).join('')}</select></label>
   <label>Price per visit<input type="number" id="ct-price" min="0" value="${c?.price||''}"></label>
   <label>Frequency<select id="ct-freq"><option value="weekly" ${c?.freq==='weekly'?'selected':''}>Weekly</option><option value="biweekly" ${c?.freq==='biweekly'?'selected':''}>Every 2 weeks</option><option value="monthly" ${c?.freq==='monthly'?'selected':''}>Monthly</option></select></label>
   <label>Next visit<input type="date" id="ct-next" value="${c?.next||dISO()}"></label></div>
  <div class="toolbar end"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="save-contract">Save</button></div>`);}
function checklistModal(key){const steps=S.checklists[key]||[];
 openModal(`<h3>${icon('list',16)} Checklist</h3><p class="muted small">${esc(key)}</p>
  <label>One step per line<textarea id="cl-steps" rows="9">${esc(steps.join('\n'))}</textarea></label>
  <div class="toolbar end"><button class="btn ghost" data-action="close-modal">Cancel</button>
   <button class="btn primary" data-action="save-checklist" data-key="${esc(key)}">Save checklist</button></div>`);}
function normPhone(p){let d=String(p||'').replace(/\D/g,'');if(d.startsWith('0'))d='254'+d.slice(1);if(/^[71]/.test(d))d='254'+d;return d.length===12&&d.startsWith('254')?d:null;}
function fillTpl(t,j){const c=client(j.clientId),tot=jobTotal(j);
 return t.replace(/\{(\w+)\}/g,(_,k)=>({name:c?.name||'there',service:j.service,date:j.date,time:j.time||'',address:j.address?' at '+j.address:'',
  total:money(tot),deposit:money(cash(tot*S.policies.depositPct/100)),balance:money(balOf(j)),biz:S.biz.name,phone:S.biz.phone,tiktok:S.biz.tiktok||''}[k]??''));}
function waJob(id,tpl){const j=S.jobs.find(x=>x.id===id),c=client(j.clientId),d=normPhone(c?.phone);
 if(!d){toast('No valid phone saved','err');return;}
 const msg=tpl==='chat'?`Hello ${c?.name||''}, ${S.biz.name} here. `:fillTpl(S.templates[tpl]||S.templates.confirm,j);
 window.open('https://wa.me/'+d+'?text='+encodeURIComponent(msg),'_blank');}
const apiBase=()=>{try{return new URL(S.sync.url).origin;}catch(e){return null;}};
const authH=()=>({'Content-Type':'application/json',Authorization:'Bearer '+(SES?.token||'')});
function needCloud(){if(!S.sync.enabled||!S.sync.url){toast('Turn on Cloud sync in Settings first','err');return false;}return true;}
async function sendSms(to,message){const r=await fetch(apiBase()+'/api/sms',{method:'POST',headers:authH(),body:JSON.stringify({pass:S.sync.pass,to,message,id:S.sync.id})});
 const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(j.error||'SMS failed');return j;}
async function smsJob(id,tpl){if(!needCloud())return;const j=S.jobs.find(x=>x.id===id),c=client(j.clientId);
 if(!normPhone(c?.phone)){toast('No valid phone','err');return;}
 try{const r=await sendSms(c.phone,fillTpl(S.templates[tpl],j));toast('SMS sent'+(r.cost?' · '+r.cost:''),'ok');}catch(e){toast(e.message,'err');}}
async function smsTomorrow(){if(!needCloud())return;
 const rows=activeJobs().filter(j=>j.date===dISO(1)&&j.status==='Booked');
 if(!rows.length){toast('Nothing booked tomorrow','err');return;}
 if(!confirm(`Send reminder SMS to ${rows.length} client(s)? ~KES 0.80 each`))return;
 let ok=0,bad=0;for(const j of rows){const c=client(j.clientId);if(!normPhone(c?.phone)){bad++;continue;}
  try{await sendSms(c.phone,fillTpl(S.templates.confirm,j));ok++;}catch(e){bad++;}}
 toast(`${ok} sent${bad?`, ${bad} failed`:''}`,bad?'err':'ok');}
function recordPayment(jobId,amount,method,code,date){if(code&&S.payments.some(p=>p.jobId===jobId&&p.code===code))return false;
 S.payments.push({id:uid(),jobId,amount:+amount,method,code:code||'',date:date||dISO()});audit('payment recorded',jobId,money(amount)+' '+(code||method));return true;}
async function stkSend(id){if(!needCloud())return;const j=S.jobs.find(x=>x.id===id),c=client(j.clientId),phone=normPhone(c?.phone);
 if(!phone){toast('Client needs a valid Safaricom number','err');return;}
 const amount=Math.round(+($('#stk-amt')?.value||balOf(j)));if(amount<1){toast('Enter amount','err');return;}
 try{const r=await fetch(apiBase()+'/api/mpesa',{method:'POST',headers:authH(),body:JSON.stringify({action:'initiate',pass:S.sync.pass,id:S.sync.id,jobId:id,amount,phone})});
  const j2=await r.json().catch(()=>({}));if(!r.ok||!j2.ok)throw new Error(j2.error||'STK failed');
  S.mpesa.push({checkout:j2.checkout,jobId:id,amount,phone,status:'pending',at:Date.now()});save();renderDrawer();render();
  toast('Prompt sent — customer enters M-Pesa PIN','ok');pollStk(j2.checkout);}catch(e){toast(e.message,'err');}}
function pollStk(checkout){if(stkTimers.has(checkout))return;let n=0;
 const t=setInterval(async()=>{n++;const done=await stkCheck(checkout,true);if(done||n>=16){clearInterval(t);stkTimers.delete(checkout);}},4000);
 stkTimers.set(checkout,t);}
async function stkCheck(checkout,silent){try{
 const r=await fetch(apiBase()+'/api/mpesa',{method:'POST',headers:authH(),body:JSON.stringify({action:'status',pass:S.sync.pass,id:S.sync.id,checkout})});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Status failed');
 const m=S.mpesa.find(x=>x.checkout===checkout);
 if(j.status==='success'){if(m)m.status='success';
  if(!S.mpesaApplied.includes(checkout)){S.mpesaApplied.push(checkout);
   if(recordPayment(j.jobId,j.amount,'M-Pesa',j.receipt||'STK',dISO()))toast('M-Pesa received — '+money(j.amount)+(j.receipt?' · '+j.receipt:''),'ok');}
  save();if(drawerId)renderDrawer();render();return true;}
 if(['cancelled','timeout','failed'].includes(j.status)){if(m)m.status=j.status;save();if(drawerId)renderDrawer();render();toast('M-Pesa prompt '+j.status,'err');return true;}
 if(!silent)toast('Still waiting for PIN…','ok');return false;
}catch(e){if(!silent)toast(e.message,'err');return false;}}
async function reconcile(){if(!S.sync.enabled||!apiBase()||isStaff())return;
 try{const r=await fetch(apiBase()+'/api/mpesa',{method:'POST',headers:authH(),body:JSON.stringify({action:'reconcile',pass:S.sync.pass,id:S.sync.id})});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.payments)return;let n=0;
  for(const p of j.payments){if(S.mpesaApplied.includes(p.checkout)||!S.jobs.some(x=>x.id===p.jobId))continue;
   S.mpesaApplied.push(p.checkout);const m=S.mpesa.find(x=>x.checkout===p.checkout);if(m)m.status='success';
   if(recordPayment(p.jobId,p.amount,'M-Pesa',p.receipt||'STK',p.paidAt?new Date(p.paidAt).toLocaleDateString('sv-SE'):dISO()))n++;}
  if(n){save();render();if(drawerId)renderDrawer();toast(n+' M-Pesa payment(s) reconciled','ok');}
 }catch(e){}}
async function pullLeads(manual){if(!needCloud())return;
 try{const r=await fetch(apiBase()+'/api/book?action=list',{headers:authH()});const j=await r.json();
  if(!r.ok)throw new Error(j.error||'Failed');S.leads=j.leads;store.set(LS,JSON.stringify(S));render();
  if(manual)toast(j.leads.filter(l=>l.status==='new').length+' new request(s)','ok');
 }catch(e){if(manual)toast(e.message,'err');}}
async function leadStatus(id,status){try{await fetch(apiBase()+'/api/book',{method:'POST',headers:authH(),body:JSON.stringify({action:'status',id,status})});}catch(e){}}
function acceptLead(id){const l=S.leads.find(x=>x.id===id);if(!l)return;
 let c=S.clients.find(x=>normPhone(x.phone)===normPhone(l.phone));
 if(!c){c={id:uid(),name:l.name,phone:l.phone,location:l.address||l.zoneName,type:'Home',referral:'Online booking',notes:'',createdAt:dISO()};S.clients.push(c);}
 const items=quoteToItems(l.quote,l.zoneName);
 const j={id:uid(),clientId:c.id,service:l.lines[0]?.detail||SERVICES[0],date:l.date||dISO(1),time:l.time||'10:00',status:'Booked',items,
  address:l.address||l.zoneName,staffIds:[],notes:`Online request ${l.ref||''}. ${l.notes||''}`,order:S.jobs.length,createdAt:dISO(),checks:{},consent:!!l.consent,pendingDone:false,
  pricing:{inputs:[],...l.quote,zoneId:l.zoneId,zoneName:l.zoneName}};
 S.jobs.push(j);l.status='accepted';leadStatus(id,'accepted');audit('online request accepted',j.id,money(l.estimate));
 save();render();toast('Request converted to booking','ok');openDrawer(j.id);}
async function loadSetup(){const st=$('#setupState');if(!st)return;
 if(!S.sync.enabled||!S.sync.url){st.textContent='Cloud sync off — turn it on below';renderQR();return;}
 st.textContent='Loading…';
 try{const r=await fetch(apiBase()+'/api/setup?pass='+encodeURIComponent(S.sync.pass),{headers:authH()});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Failed');setupCache=j;
  $('#v-env').value=j.mpesa.env||'sandbox';$('#v-short').value=j.mpesa.shortcode||'';$('#v-till').value=j.mpesa.till||'';
  $('#v-key').placeholder=j.mpesa.consumerKey||'paste Consumer Key';$('#v-secret').placeholder=j.mpesa.consumerSecret||'paste Consumer Secret';
  $('#v-pass').placeholder=j.mpesa.passkey||'paste Passkey';
  $('#v-atu').value=j.sms.username||'';$('#v-ats').value=j.sms.senderId||'';$('#v-atk').placeholder=j.sms.apiKey||'paste API key';
  st.innerHTML=`${icon('shield',13)} M-Pesa ${j.mpesa.ready?(j.mpesa.env==='production'?'LIVE ready':'sandbox ready'):'not set'} · SMS ${j.sms.ready?'ready':'not set'}`;
 }catch(e){st.textContent=e.message;}
 renderQR();}
function bookingLink(){const b=apiBase();return b?`${b}/book?w=${encodeURIComponent(S.sync.id||'')}`:'(set your API URL below to get the link)';}
function renderQR(){const box=$('#qrBox');if(!box)return;const b=apiBase();
 if(!b){box.innerHTML='<p class="muted small" style="margin:0">QR appears once the API URL is set.</p>';return;}
 box.innerHTML=`<img alt="Booking QR" src="${b}/api/qr?text=${encodeURIComponent(bookingLink())}">`;}
async function saveVault(){if(!needCloud())return;
 const body={action:'save',pass:S.sync.pass,mpesa:{env:$('#v-env').value,shortcode:$('#v-short').value,till:$('#v-till').value,
  consumerKey:$('#v-key').value,consumerSecret:$('#v-secret').value,passkey:$('#v-pass').value},
  sms:{username:$('#v-atu').value,apiKey:$('#v-atk').value,senderId:$('#v-ats').value}};
 try{const r=await fetch(apiBase()+'/api/setup',{method:'POST',headers:authH(),body:JSON.stringify(body)});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Failed');
  audit('credentials updated','','M-Pesa + SMS');save();toast('Credentials saved encrypted','ok');loadSetup();
 }catch(e){toast(e.message,'err');}}
async function testVault(kind){if(!needCloud())return;
 const phone=$('#v-testphone').value||S.biz.phone;
 if(!normPhone(phone)){toast('Enter a test phone number','err');return;}
 try{const r=await fetch(apiBase()+'/api/setup',{method:'POST',headers:authH(),body:JSON.stringify({action:kind==='mpesa'?'test-mpesa':'test-sms',pass:S.sync.pass,phone,to:phone,amount:1})});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Test failed');
  toast((kind==='mpesa'?'STK prompt sent':'SMS sent')+' — '+(j.detail||'ok'),'ok');
  if(kind==='mpesa'&&j.checkout){S.mpesa.push({checkout:j.checkout,jobId:'SETUP',amount:1,phone,status:'pending',at:Date.now()});save();pollStk(j.checkout);}
 }catch(e){toast(e.message,'err');}}
function printDoc(title,body){const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print','err');return;}
 w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
 body{font-family:'Segoe UI',Arial,sans-serif;color:#0e1b3d;max-width:720px;margin:24px auto;padding:0 18px}
 .head{display:flex;justify-content:space-between;gap:12px;border-bottom:4px solid #17c964;padding-bottom:12px}
 h1{color:#2743f0;margin:0;font-size:1.5rem}.tag{color:#0ea853;font-weight:700}
 .badge{background:#e8edff;color:#2743f0;padding:4px 14px;border-radius:99px;font-weight:800}
 table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #cbd5e1;padding:9px;text-align:left;font-size:.92rem}
 th{background:#f1f4fb}.tot{font-size:1.15rem;font-weight:800;text-align:right}.bal{color:#e5484d}.ok{color:#0ea853}
 .foot{margin-top:26px;color:#5a6b92;font-size:.82rem;border-top:2px solid #dfe6f5;padding-top:10px}</style></head><body>${body}</body></html>`);
 w.document.close();setTimeout(()=>{w.focus();w.print();},350);}
function printQuote(id){const j=S.jobs.find(x=>x.id===id),c=client(j.clientId),no=j.quoteNo||(j.quoteNo=nextNo('q'));
 const exp=new Date(j.createdAt+'T12:00');exp.setDate(exp.getDate()+S.policies.quoteExpiryDays);save();audit('quote printed',id,no);
 printDoc('Quote '+no,`<div class="head"><div><h1>${esc(S.biz.name)}</h1><div class="tag">${esc(S.biz.tagline)}</div><div>Tel: ${esc(S.biz.phone)}</div></div>
  <div style="text-align:right"><span class="badge">QUOTATION</span><br><br>${no}<br>Date: ${dISO()}<br>Valid to: ${exp.toLocaleDateString('sv-SE')}</div></div>
  <p><b>To:</b> ${esc(c?.name||'')} — ${esc(c?.phone||'')}<br><b>Site:</b> ${esc(j.address||'')}<br><b>Preferred:</b> ${esc(j.date)} ${esc(j.time||'')}</p>
  <table><tr><th>Item</th><th>Qty</th><th>Amount (${esc(S.biz.currency)})</th></tr>
  ${(j.items||[]).map(l=>`<tr><td>${esc(l.desc)}</td><td>${l.qty}</td><td>${Number(l.qty*l.price).toLocaleString()}</td></tr>`).join('')}</table>
  <p class="tot">TOTAL: ${money(jobTotal(j))}</p>
  <p><b>Deposit to confirm (${S.policies.depositPct}%): ${money(cash(jobTotal(j)*S.policies.depositPct/100))}</b> · balance on completion.<br>
  M-Pesa: ${esc(S.biz.till||S.biz.phone)}. Cancellation within 24h of the visit attracts ${S.policies.cancelFeePct}% of the total.
  Prices are estimates confirmed on inspection; heavy soiling may adjust the final figure.</p>
  <div class="foot">${esc(S.biz.name)} · ${esc(S.biz.phone)} · TikTok ${esc(S.biz.tiktok||'')}</div>`);}
function printReceipt(id){const j=S.jobs.find(x=>x.id===id),c=client(j.clientId),pays=S.payments.filter(p=>p.jobId===id),paid=paidOf(id),bal=jobTotal(j)-paid;
 const no=j.receiptNo||(j.receiptNo=nextNo('r'));save();audit('receipt printed',id,no);
 printDoc('Receipt '+no,`<div class="head"><div><h1>${esc(S.biz.name)}</h1><div class="tag">${esc(S.biz.tagline)}</div><div>Tel: ${esc(S.biz.phone)}</div></div>
  <div style="text-align:right"><span class="badge" style="background:#dcfce7;color:#166534">RECEIPT</span><br><br>${no}<br>Date: ${dISO()}</div></div>
  <p><b>Received from:</b> ${esc(c?.name||'')} — ${esc(c?.phone||'')}<br><b>Service:</b> ${esc(j.service)} on ${esc(j.date)}</p>
  <table><tr><th>Date</th><th>Method</th><th>Reference</th><th>Amount</th></tr>
  ${pays.map(p=>`<tr><td>${esc(p.date)}</td><td>${esc(p.method)}</td><td>${esc(p.code||'—')}</td><td>${Number(p.amount).toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="4">No payments recorded.</td></tr>'}</table>
  <p class="tot">Total paid: ${money(paid)}</p><p class="tot ${bal>0.5?'bal':'ok'}">${bal>0.5?'Balance due: '+money(bal):'FULLY PAID — Asante sana!'}</p>
  <div class="foot">Referrals earn our gratitude — tell a friend! ${esc(S.biz.name)} · ${esc(S.biz.phone)} · TikTok ${esc(S.biz.tiktok||'')}</div>`);}
function printDay(){const t=dISO(),rows=activeJobs().filter(j=>j.date===t).sort((a,b)=>(a.order??0)-(b.order??0));
 printDoc('Day sheet',`<div class="head"><div><h1>${esc((isStaff()?STAFF.biz:S.biz).name)}</h1><div class="tag">Run sheet · ${t}</div></div></div>
  <table><tr><th>Time</th><th>Client</th><th>Phone</th><th>Service</th><th>Address</th><th>Team</th>${canMoney()?'<th>Total</th>':''}<th>Status</th></tr>
  ${rows.map(j=>{const c=client(j.clientId);return`<tr><td>${esc(j.time||'')}</td><td>${esc(c?.name||'')}</td><td>${esc(c?.phone||'')}</td><td>${esc(j.service)}</td><td>${esc(j.address||'')}</td>
   <td>${(j.staffIds||[]).map(id=>esc((isStaff()?STAFF.staff:S.staff).find(s=>s.id===id)?.name.split(' ')[0]||'')).join(', ')}</td>${canMoney()?`<td>${Number(jobTotal(j)).toLocaleString()}</td>`:''}<td>${esc(j.status)}</td></tr>`;}).join('')}</table>
  <p>Supervisor signature: ____________________</p>`);}
function printRates(){printDoc('Price list',`<div class="head"><div><h1>${esc(S.biz.name)}</h1><div class="tag">Price list · ${dISO()}</div></div><div>Tel: ${esc(S.biz.phone)}</div></div>
 <table><tr><th>Service item</th><th>Rate</th><th>Minimum</th></tr>
 ${S.rates.filter(r=>r.active&&r.public!==false).map(r=>`<tr><td>${esc(r.label)}</td><td>${money(r.rate)}${r.method==='area'?` per ${r.unit==='m'?'m²':'sq ft'}`:r.method==='item'?` per ${esc(r.unit)}`:r.method==='room'?' per room':r.method==='hour'?' per hour':''}</td><td>${r.min?money(r.min):'—'}</td></tr>`).join('')}</table>
 <p>Transport: ${S.zones.map(z=>esc(z.name)+' '+money(z.fee)).join(' · ')}</p>
 <p>Deposit ${S.policies.depositPct}% confirms a booking. Weekend +${S.policies.weekendPct}%, urgent +${S.policies.urgentPct}%.</p>
 <div class="foot">${esc(S.biz.name)} · ${esc(S.biz.phone)} · TikTok ${esc(S.biz.tiktok||'')}</div>`);}
const rr=(x,a,b,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);};
async function shareProof(id){
 const j=S.jobs.find(x=>x.id===id);
 if(S.policies.consentRequired&&!j.consent){toast('Tick client photo consent first','err');return;}
 const ph=S.photos.filter(p=>p.jobId===id),b=ph.filter(p=>p.kind==='before').pop(),a=ph.filter(p=>p.kind==='after').pop();
 if(!b||!a){toast('Need one BEFORE and one AFTER photo','err');return;}
 const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});
 const [bi,ai]=await Promise.all([load(b.dataUrl),load(a.dataUrl)]);
 const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#101c56');g.addColorStop(.5,'#16247e');g.addColorStop(1,'#0ea853');
 x.fillStyle=g;x.fillRect(0,0,W,H);
 const spark=(px,py,s,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(px,py-s);x.lineTo(px+s*.3,py-s*.3);x.lineTo(px+s,py);x.lineTo(px+s*.3,py+s*.3);x.lineTo(px,py+s);x.lineTo(px-s*.3,py+s*.3);x.lineTo(px-s,py);x.lineTo(px-s*.3,py-s*.3);x.closePath();x.fill();};
 spark(990,90,40,'#c8f542');spark(930,160,20,'#c8f542');
 x.fillStyle='#fff';x.font='800 62px "Bricolage Grotesque",Arial';x.fillText(S.biz.name,54,110);
 x.fillStyle='#c8f542';x.font='700 34px Arial';x.fillText('BEFORE & AFTER — proof, not promises',54,165);
 const draw=(img,y,label,col)=>{const ih=470,iw=W-108;x.save();rr(x,54,y,iw,ih,26);x.clip();
  const s=Math.max(iw/img.width,ih/img.height);x.drawImage(img,54+(iw-img.width*s)/2,y+(ih-img.height*s)/2,img.width*s,img.height*s);x.restore();
  x.fillStyle=col;rr(x,74,y+22,220,58,16);x.fill();x.fillStyle='#fff';x.font='800 34px Arial';x.fillText(label,98,y+62);};
 draw(bi,210,'BEFORE','#e5484d');draw(ai,710,'AFTER','#17c964');
 x.fillStyle='#c8f542';rr(x,54,1210,W-108,96,22);x.fill();
 x.fillStyle='#101c56';x.font='800 44px "Bricolage Grotesque",Arial';x.fillText('Book now: '+S.biz.phone,84,1272);
 const blob=await new Promise(r=>c.toBlob(r,'image/png')),file=new File([blob],'shinecity-before-after.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text:`Sparkled by ${S.biz.name} — ${S.biz.phone}`});toast('Shared','ok');return;}catch(e){}}
 const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=file.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),4000);
 toast('Proof image downloaded','ok');}
function dl(n,c,t){const b=new Blob([c],{type:t}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);}
const csv=(rows,h)=>h.join(',')+'\n'+rows.map(r=>h.map(k=>`"${String(r[k]??'').replace(/"/g,'""')}"`).join(',')).join('\n');
const exportPay=()=>{const m=$('#m-month')?.value||mKey();dl('payments-'+m+'.csv',csv(S.payments.filter(p=>mKey(p.date)===m).map(p=>{const j=S.jobs.find(x=>x.id===p.jobId);
 return{date:p.date,client:client(j?.clientId)?.name||'',service:j?.service||'',method:p.method,code:p.code,amount:p.amount};}),['date','client','service','method','code','amount']),'text/csv');};
const exportExp=()=>{const m=$('#m-month')?.value||mKey();dl('expenses-'+m+'.csv',csv(S.expenses.filter(e=>mKey(e.date)===m),['date','category','amount','note']),'text/csv');};
const exportClients=()=>dl('clients.csv',csv(S.clients,['name','phone','location','type','referral','notes']),'text/csv');
const exportAudit=()=>dl('activity-log.csv',csv(S.audit,['at','who','act','target','detail']),'text/csv');
const syncLabel=()=>({local:'Local device only',ok:'Cloud synced',busy:'Syncing…',err:'Sync error — local safe'}[syncState]);
function syncPill(){const p=$('#syncPill');p.innerHTML=icon(syncState==='ok'?'cloud':syncState==='err'?'cloud-off':'cloud',13)+' '+syncLabel();
 p.className='sync-pill '+(syncState==='ok'?'ok':syncState==='err'?'err':syncState==='busy'?'busy':'');}
function scheduleSync(){if(isStaff()||!S.sync.enabled||!S.sync.url)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>pushSync(false),2500);}
async function pushSync(manual){if(!S.sync.enabled||!S.sync.url||!S.sync.id){if(manual)toast('Configure cloud sync first','err');return;}
 syncState='busy';syncPill();
 try{const r=await fetch(S.sync.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:S.sync.id,pass:S.sync.pass,updated:S.meta.updatedAt,data:S})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Sync failed');
  syncState='ok';if(j.kept==='newer-cloud')await pullSync(false);else if(manual)toast('Pushed to cloud','ok');
 }catch(e){syncState='err';if(manual)toast('Sync failed — data safe locally','err');}
 syncPill();}
async function pullSync(manual){if(!S.sync.enabled||!S.sync.url||!S.sync.id){if(manual)toast('Configure cloud sync first','err');return;}
 syncState='busy';syncPill();
 try{const r=await fetch(S.sync.url+'?id='+encodeURIComponent(S.sync.id)+'&pass='+encodeURIComponent(S.sync.pass));
  if(!r.ok)throw new Error('Pull failed');const j=await r.json();
  if(j.data&&j.updated>S.meta.updatedAt){S=j.data;migrate();store.set(LS,JSON.stringify(S));applyTheme();render();toast('Pulled newer cloud data','ok');}
  else if(manual)toast('Already up to date','ok');
  syncState='ok';
 }catch(e){syncState='err';if(manual)toast('Could not reach cloud','err');}
 syncPill();}
async function fillGateUsers(){
 const ws=$('#g-ws').value.trim()||S.sync.id,sel2=$('#g-user');
 let users=S.users.filter(u=>u.active);
 sel2.innerHTML=users.map(u=>`<option value="${u.id}">${esc(u.name)} — ${u.role}</option>`).join('');
 if(S.sync.enabled&&S.sync.url&&ws){
  try{const r=await fetch(apiBase()+'/api/auth?w='+encodeURIComponent(ws));const j=await r.json();
   if(r.ok&&j.users?.length){sel2.innerHTML=j.users.map(u=>`<option value="${u.id}">${esc(u.name)} — ${u.role}</option>`).join('');$('#gateBiz').textContent=j.biz;}
  }catch(e){}
 }
}
async function doLogin(){
 const ws=$('#g-ws').value.trim()||S.sync.id,userId=$('#g-user').value,pin=$('#g-pin').value;
 if(!userId){toast('Choose who is signing in','err');return;}
 if(S.sync.enabled&&S.sync.url){
  try{const r=await fetch(apiBase()+'/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',w:ws,userId,pin})});
   const j=await r.json();if(!r.ok)throw new Error(j.error||'Login failed');
   SES={token:j.token,role:j.role,name:j.user.name,userId:j.user.id,offline:false};
   sess.set('sc.active',JSON.stringify({...SES,ws}));
   if(j.role==='owner'){S.sync.id=ws;const local=S.users.find(u=>u.id===userId);if(local)local.pinHash=pinH(pin);save();}
   else{STAFF=j.data;store.set('sc.staff',JSON.stringify(STAFF));}
   enter();return;
  }catch(e){const lu=S.users.find(x=>x.id===userId&&x.active);if(!(lu&&lu.role==='owner'&&lu.pinHash===pinH(pin))){toast(e.message,'err');return;}toast('Cloud login mismatch - using local sign-in','err');}
 }
 const u=S.users.find(x=>x.id===userId&&x.active);
 if(!u||u.pinHash!==pinH(pin)){toast('Wrong PIN','err');return;}
 SES={token:'',role:u.role,name:u.name,userId:u.id,offline:true};
 if(u.role!=='owner')STAFF=localSnapshot(u);
 enter();
}
function localSnapshot(u){
 const my=S.jobs.filter(j=>u.role==='supervisor'?true:(j.staffIds||[]).includes(u.id));
 const cids=new Set(my.map(j=>j.clientId));
 return{biz:S.biz,policies:S.policies,checklists:S.checklists,
  jobs:my.map(j=>({...j,photos:S.photos.filter(p=>p.jobId===j.id),money:u.role==='supervisor'?{total:jobTotal(j),paid:paidOf(j.id)}:null})),
  clients:S.clients.filter(c=>cids.has(c.id)),staff:S.staff,stock:u.role==='supervisor'?S.stock:[]};
}
function enter(){sess.set('sc.active',JSON.stringify(SES));$('#gate').classList.add('hidden');$('#shell').classList.remove('hidden');$('#tabs').classList.remove('hidden');
 $('#g-pin').value='';view='today';render();if(!isStaff()){runDue(false);render();reconcile();pullLeads(false);}toast('Karibu, '+(SES.name||'').split(' ')[0],'ok');}
function showGate(){$('#gate').classList.remove('hidden');$('#shell').classList.add('hidden');$('#tabs').classList.add('hidden');$('#fab').classList.add('hidden');fillGateUsers();setTimeout(()=>$('#g-pin').focus(),80);}
async function staffPatch(jobId,patch){
 if(SES.offline||!SES.token){const j=STAFF.jobs.find(x=>x.id===jobId);if(!j)return;
  if(patch.checks)j.checks=patch.checks;if(typeof patch.consent==='boolean')j.consent=patch.consent;
  if(patch.status){if(patch.status==='Done'&&STAFF.policies.requireDoneApproval){j.pendingDone=true;}else{j.status=patch.status;j.pendingDone=false;}
if(S.integrations.autoSms&&S.integrations.sms){const tplMap={Quote:'confirm','In Progress':'inprogress',Done:'ready',Cancelled:'review'};const tpl=tplMap[patch.status];if(tpl&&S.templates[tpl]){const client=S.clients.find(x=>x.id===j.clientId);if(client)sendSms(client.phone,fillTpl(S.templates[tpl],j)).then(()=>toast(patch.status+' SMS sent','ok')).catch(()=>{});}}}
  if(patch.photo){j.photos=j.photos||[];j.photos.push({id:uid(),kind:patch.photo.kind,dataUrl:patch.photo.dataUrl});}
  store.set('sc.staff',JSON.stringify(STAFF));renderDrawer();render();toast('Saved on device — will sync when online','ok');return;}
 try{const r=await fetch(apiBase()+'/api/auth',{method:'POST',headers:authH(),body:JSON.stringify({action:'updateJob',jobId,patch})});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Failed');
  STAFF=j.data;store.set('sc.staff',JSON.stringify(STAFF));renderDrawer();render();toast('Saved','ok');
 }catch(e){toast(e.message,'err');}}
async function staffRefresh(){if(SES.offline||!SES.token){toast('Offline — showing cached jobs','err');return;}
 try{const r=await fetch(apiBase()+'/api/auth',{method:'POST',headers:authH(),body:JSON.stringify({action:'refresh'})});
  const j=await r.json();if(!r.ok)throw new Error(j.error||'Failed');STAFF=j.data;store.set('sc.staff',JSON.stringify(STAFF));render();toast('Refreshed','ok');
 }catch(e){toast(e.message,'err');}}
function applyTheme(){document.documentElement.dataset.theme=S.theme;document.documentElement.dataset.accent=S.accent;$('#themeBtn').innerHTML=icon(S.theme==='dark'?'sun':'moon',18);}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;});
const doInstall=()=>{if(installEvt){installEvt.prompt();installEvt=null;}else toast('Android: menu → Install app · iPhone: Share → Add to Home Screen','ok');};
let dragId=null;
function bindDrag(){$$('#todayList .drag-row').forEach(row=>{
 row.addEventListener('dragstart',e=>{dragId=row.dataset.id;row.classList.add('dragging');e.dataTransfer.effectAllowed='move';});
 row.addEventListener('dragend',()=>{row.classList.remove('dragging');$$('.drag-over').forEach(r=>r.classList.remove('drag-over'));});
 row.addEventListener('dragover',e=>{e.preventDefault();row.classList.add('drag-over');});
 row.addEventListener('dragleave',()=>row.classList.remove('drag-over'));
 row.addEventListener('drop',e=>{e.preventDefault();row.classList.remove('drag-over');
  const t=dISO(),list=activeJobs().filter(j=>j.date===t).sort((a,b)=>(a.order??0)-(b.order??0));
  const from=list.findIndex(j=>j.id===dragId),to=list.findIndex(j=>j.id===row.dataset.id);
  if(from<0||to<0||from===to)return;const[m]=list.splice(from,1);list.splice(to,0,m);list.forEach((j,i)=>j.order=i);
  save();render();toast('Run sheet reordered','ok');});});}
function moveJob(id,dir){const t=dISO(),list=activeJobs().filter(j=>j.date===t).sort((a,b)=>(a.order??0)-(b.order??0));
 const i=list.findIndex(j=>j.id===id),n=i+dir;if(i<0||n<0||n>=list.length)return;
 [list[i],list[n]]=[list[n],list[i]];list.forEach((j,k)=>j.order=k);save();render();}
const closePanels=()=>{$('#searchPanel').classList.add('hidden');$('#alertsPanel').classList.add('hidden');};
function renderSearch(q){const p=$('#searchPanel');if(!q){p.classList.add('hidden');return;}q=q.toLowerCase();
 const cs=(isStaff()?STAFF.clients:S.clients).filter(c=>c.name.toLowerCase().includes(q)||c.phone.includes(q)).slice(0,4);
 const js=jobsAll().filter(j=>j.service.toLowerCase().includes(q)||(client(j.clientId)?.name||'').toLowerCase().includes(q)).slice(0,5);
 p.innerHTML=cs.map(c=>`<div class="p-row" data-action="${canEdit()?'edit-client':'open-client-jobs'}" data-id="${c.id}"><span class="avatar" style="width:32px;height:32px;font-size:.75rem;background:${hueFor(c.name)}">${initials(c.name)}</span><div class="grow"><b>${esc(c.name)}</b><small>${esc(c.phone)}</small></div></div>`).join('')
  +js.map(j=>`<div class="p-row" data-action="open-job" data-id="${j.id}"><span>${icon('calendar',16)}</span><div class="grow"><b>${esc(client(j.clientId)?.name||'')} — ${esc(j.service.split('(')[0])}</b><small>${esc(j.date)} · ${j.status}</small></div></div>`).join('')
  ||'<div class="p-row"><small class="muted">No matches.</small></div>';
 p.classList.remove('hidden');}
function renderAlerts(){const a=alerts(),p=$('#alertsPanel');
 p.innerHTML=`<div class="p-row" style="cursor:default"><b>${icon('bell',15)} Alerts (${a.length})</b></div>`+
  (a.map(x=>`<div class="p-row" data-action="alert-go" ${x.job?`data-job="${x.job}"`:''} ${x.go?`data-go="${x.go}"`:''} ${x.follow?'data-follow="1"':''}>
   <span>${icon(x.ic,17)}</span><div class="grow"><b>${esc(x.txt)}</b><small>${esc(x.sub)}</small></div></div>`).join('')||'<div class="p-row"><small class="muted">All clear</small></div>');
 p.classList.toggle('hidden');}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-nav]');if(nav){go(nav.dataset.nav);return;}
 const el=e.target.closest('[data-action]');
 if(!el){if(!e.target.closest('.search')&&!e.target.closest('.panel'))closePanels();return;}
 if(el.dataset.stop)e.stopPropagation();
 const a=el.dataset.action,id=el.dataset.id;
 const A={
 'login':doLogin,'lock':()=>{sess.set('sc.active','');showGate();},'more':()=>$('#moreSheet').classList.remove('hidden'),'close-more':()=>$('#moreSheet').classList.add('hidden'),
 'theme':()=>{S.theme=S.theme==='dark'?'light':'dark';save();applyTheme();render();},'accent':()=>{S.accent=el.dataset.accent;save();applyTheme();render();},
 'install':doInstall,'alerts':renderAlerts,
 'alert-go':()=>{closePanels();if(el.dataset.follow)followup(el.dataset.job);else if(el.dataset.job)openDrawer(el.dataset.job);else if(el.dataset.go)go(el.dataset.go);},
 'sync-pill':()=>{if(S.sync.enabled)pushSync(true);else go('settings');},
 'new-job':()=>jobModal(),'edit-job':()=>{closeDrawer();jobModal(id);},'open-job':()=>{if(e.target.closest('input,button[data-stop]'))return;closePanels();openDrawer(id);},
 'open-client-jobs':()=>{F.q=client(id)?.name||'';go('jobs');},
 'close-drawer':closeDrawer,'close-modal':closeModal,
 'set-status':()=>{const j=jobsAll().find(x=>x.id===id);
  if(isStaff()){staffPatch(id,{status:el.dataset.status});return;}
  j.status=el.dataset.status;j.pendingDone=false;audit('status → '+j.status,id);save();renderDrawer();render();
  if(j.status==='Done'&&isFum(j))toast('Bedbugs need a 2nd visit ~14 days later','ok',{label:'Book follow-up',fn:()=>followup(id)});},
 'approve-done':()=>{const j=S.jobs.find(x=>x.id===id);j.status='Done';j.pendingDone=false;audit('completion approved',id);save();renderDrawer();render();toast('Approved','ok');},
 'reject-done':()=>{const j=S.jobs.find(x=>x.id===id);j.pendingDone=false;j.status='In Progress';audit('completion rejected',id);save();renderDrawer();render();},
 'add-line':()=>{formLines.push({desc:'',qty:1,price:0});renderLines();},
 'del-line':()=>{formLines.splice(+el.dataset.i,1);renderLines();},
 'calc-add':()=>{const i=currentCalcInput(),l=computeLine(i,S.rates,S.addons);
  if(!l||l.qty<=0){toast('Enter a measurement first','err');return;}calcLines.push(i);renderCalc();toast(l.desc+' — '+money(l.total),'ok');},
 'calc-del':()=>{calcLines.splice(+el.dataset.i,1);renderCalc();},
 'save-job':saveJob,
 'add-payment':()=>{const amt=+$('#pay-amt').value;if(!amt||amt<=0){toast('Enter amount','err');return;}
  recordPayment(id,amt,$('#pay-method').value,$('#pay-code').value.trim().toUpperCase(),$('#pay-date').value||dISO());
  save();renderDrawer();render();toast('Payment recorded','ok');},
 'del-payment':()=>{const i=S.payments.findIndex(p=>p.id===id);if(i<0)return;const[p]=S.payments.splice(i,1);audit('payment deleted',p.jobId,money(p.amount));save();if(drawerId)renderDrawer();render();
  undo('Payment deleted',()=>{S.payments.push(p);save();if(drawerId)renderDrawer();render();});},
 'stk-send':()=>stkSend(id),'stk-check':()=>stkCheck(el.dataset.checkout,false),
 'sms-job':()=>smsJob(id,el.dataset.tpl),'sms-tomorrow':smsTomorrow,
 'photo':()=>{photoKind=el.dataset.kind;$('#filePhoto').dataset.job=id;$('#filePhoto').click();},
 'share-proof':()=>shareProof(id),'wa-job':()=>waJob(id,el.dataset.tpl),
 'wa-client':()=>{const c=client(id),d=normPhone(c.phone);if(!d){toast('No valid phone','err');return;}
  window.open('https://wa.me/'+d+'?text='+encodeURIComponent(`Hello ${c.name}, ${S.biz.name} here. `),'_blank');},
 'print-quote':()=>printQuote(id),'print-receipt':()=>printReceipt(id),'print-day':printDay,'print-rates':printRates,
 'followup':()=>followup(id),
 'del-job':()=>{const i=S.jobs.findIndex(j=>j.id===id),[j]=S.jobs.splice(i,1);
  const ps=S.payments.filter(p=>p.jobId===id),ph=S.photos.filter(p=>p.jobId===id);
  S.payments=S.payments.filter(p=>p.jobId!==id);S.photos=S.photos.filter(p=>p.jobId!==id);
  audit('booking deleted',id);save();closeDrawer();render();
  undo('Booking deleted',()=>{S.jobs.push(j);S.payments.push(...ps);S.photos.push(...ph);save();render();});},
 'move':()=>moveJob(id,+el.dataset.dir),
 'save-view':()=>{const n=prompt('Name this view:');if(!n)return;S.views.push({id:uid(),name:n,f:{...F}});save();render();toast('View saved','ok');},
 'apply-view':()=>{F={...S.views.find(x=>x.id===id).f};sel.clear();render();},
 'del-view':()=>{S.views=S.views.filter(x=>x.id!==id);save();render();},
 'clear-filters':()=>{F={q:'',status:'',service:'',sort:'date-desc',only:''};sel.clear();render();},
 'bulk-done':()=>{S.jobs.forEach(j=>{if(sel.has(j.id)){j.status='Done';j.pendingDone=false;}});audit('bulk done','',sel.size+' jobs');sel.clear();save();render();toast('Marked done','ok');},
 'bulk-cancel':()=>{S.jobs.forEach(j=>{if(sel.has(j.id))j.status='Cancelled';});sel.clear();save();render();},
 'bulk-delete':()=>{const js=S.jobs.filter(j=>sel.has(j.id)),ids=new Set(sel);
  const ps=S.payments.filter(p=>ids.has(p.jobId)),ph=S.photos.filter(p=>ids.has(p.jobId));
  S.jobs=S.jobs.filter(j=>!ids.has(j.id));S.payments=S.payments.filter(p=>!ids.has(p.jobId));S.photos=S.photos.filter(p=>!ids.has(p.jobId));
  sel.clear();save();render();undo(js.length+' bookings deleted',()=>{S.jobs.push(...js);S.payments.push(...ps);S.photos.push(...ph);save();render();});},
 'bulk-clear':()=>{sel.clear();render();},
 'new-client':()=>clientModal(),'edit-client':()=>{closePanels();clientModal(id);},
 'save-client':()=>{const name=$('#c-name').value.trim();if(!name){toast('Name required','err');return;}
  const b={name,phone:$('#c-phone').value.trim(),location:$('#c-location').value.trim(),type:$('#c-type2').value,referral:$('#c-ref').value.trim(),notes:$('#c-notes').value};
  const ex=client($('#c-id').value);if(ex)Object.assign(ex,b);else S.clients.push({id:uid(),createdAt:dISO(),...b});
  audit(ex?'client edited':'client created','',b.name);save();closeModal();render();toast('Client saved','ok');},
 'del-client':()=>{const i=S.clients.findIndex(c=>c.id===id),[c]=S.clients.splice(i,1);save();render();undo('Client deleted',()=>{S.clients.push(c);save();render();});},
 'client-jobs':()=>{F={q:client(id).name,status:'',service:'',sort:'date-desc',only:''};go('jobs');},
 'pull-leads':()=>pullLeads(true),'lead-accept':()=>acceptLead(id),'lead-decline':()=>{const l=S.leads.find(x=>x.id===id);l.status='declined';leadStatus(id,'declined');save();render();},
 'lead-wa':()=>{const l=S.leads.find(x=>x.id===id),d=normPhone(l.phone);if(!d){toast('No valid phone','err');return;}
  window.open('https://wa.me/'+d+'?text='+encodeURIComponent(`Hello ${l.name}, ${S.biz.name} here. Thank you for your online request (${money(l.estimate)}). Shall we confirm ${l.date||'a date'}? Deposit ${money(l.quote?.deposit||0)} secures the slot.`),'_blank');},
 'add-expense':()=>{const amt=+$('#ex-amt').value;if(!amt||amt<=0){toast('Enter amount','err');return;}
  S.expenses.push({id:uid(),date:$('#ex-date').value||dISO(),category:$('#ex-cat').value,amount:amt,note:$('#ex-note').value});
  audit('expense added','',money(amt));save();render();toast('Expense recorded','ok');},
 'del-expense':()=>{const i=S.expenses.findIndex(x=>x.id===id),[x]=S.expenses.splice(i,1);save();render();undo('Expense deleted',()=>{S.expenses.push(x);save();render();});},
 'export-pay':exportPay,'export-exp':exportExp,'export-clients':exportClients,'export-audit':exportAudit,
 'new-rate':()=>rateModal(),'edit-rate':()=>rateModal(id),
 'save-rate':()=>{const label=$('#r-label').value.trim();if(!label){toast('Label required','err');return;}
  const b={label,service:$('#r-service').value,method:$('#r-method').value,rate:+$('#r-rate').value||0,unit:$('#r-unit').value,min:+$('#r-min').value||0,public:$('#r-public').checked,active:true};
  const ex=S.rates.find(x=>x.id===$('#r-id').value);
  if(ex){audit('rate changed',ex.id,`${ex.label}: ${ex.rate} → ${b.rate}`);Object.assign(ex,b);}else S.rates.push({id:uid(),...b});
  save();closeModal();render();toast('Rate saved','ok');},
 'toggle-rate-public':()=>{const r=S.rates.find(x=>x.id===id);r.public=r.public===false;save();render();},
 'del-rate':()=>{const i=S.rates.findIndex(x=>x.id===id),[r]=S.rates.splice(i,1);save();render();undo('Rate deleted',()=>{S.rates.push(r);save();render();});},
 'new-addon':()=>simpleModal('New add-on',[{id:'ao-label',label:'Label',ph:'Stain treatment'},{id:'ao-value',label:'Amount (or % if label ends with %)',type:'number',value:300}],'save-addon'),
 'save-addon':()=>{const label=$('#ao-label').value.trim();if(!label){toast('Label required','err');return;}
  S.addons.push({id:uid(),label,type:/%/.test(label)?'pct':'flat',value:+$('#ao-value').value||0,perUnit:false});save();closeModal();render();toast('Add-on saved','ok');},
 'del-addon':()=>{S.addons=S.addons.filter(x=>x.id!==id);save();render();},
 'new-zone':()=>simpleModal('New transport zone',[{id:'z-name',label:'Zone / estate'},{id:'z-fee',label:'Fee',type:'number',value:200}],'save-zone'),
 'edit-zone':()=>{const z=S.zones.find(x=>x.id===id);simpleModal('Edit zone',[{id:'z-name',label:'Zone',value:z.name},{id:'z-fee',label:'Fee',type:'number',value:z.fee}],'save-zone',id);},
 'save-zone':()=>{const name=$('#z-name').value.trim();if(!name){toast('Name required','err');return;}
  const ex=S.zones.find(x=>x.id===$('#sm-id').value);const b={name,fee:+$('#z-fee').value||0};
  if(ex)Object.assign(ex,b);else S.zones.push({id:uid(),...b});save();closeModal();render();toast('Zone saved','ok');},
 'del-zone':()=>{S.zones=S.zones.filter(x=>x.id!==id);save();render();},
 'save-policies':()=>{S.policies={depositPct:+$('#p-dep').value||0,urgentPct:+$('#p-urg').value||0,weekendPct:+$('#p-wk').value||0,
  quoteExpiryDays:+$('#p-exp').value||14,cancelFeePct:+$('#p-cancel').value||0,vatPct:+$('#p-vat').value||0,vatOn:$('#p-vaton').checked,
  requireDoneApproval:$('#p-approve').checked,consentRequired:$('#p-consent').checked};audit('policies changed');save();render();toast('Policies saved','ok');},
 'edit-checklist':()=>checklistModal(el.dataset.key),
 'save-checklist':()=>{S.checklists[el.dataset.key]=$('#cl-steps').value.split('\n').map(s=>s.trim()).filter(Boolean);save();closeModal();render();toast('Checklist saved','ok');},
 'new-contract':()=>contractModal(),'edit-contract':()=>contractModal(id),
 'save-contract':()=>{const cid=$('#ct-client').value;if(!cid){toast('Choose client','err');return;}
  const b={clientId:cid,service:$('#ct-service').value,price:+$('#ct-price').value||0,freq:$('#ct-freq').value,next:$('#ct-next').value||dISO()};
  const ex=S.contracts.find(x=>x.id===$('#ct-id').value);if(ex)Object.assign(ex,b);else S.contracts.push({id:uid(),active:true,...b});
  save();closeModal();render();toast('Contract saved','ok');},
 'toggle-contract':()=>{const c=S.contracts.find(x=>x.id===id);c.active=!c.active;save();render();},
 'del-contract':()=>{const i=S.contracts.findIndex(x=>x.id===id),[c]=S.contracts.splice(i,1);save();render();undo('Contract deleted',()=>{S.contracts.push(c);save();render();});},
 'run-due':()=>{runDue(true);render();},
 'new-staff':()=>simpleModal('Add team member',[{id:'st-name',label:'Name'},{id:'st-phone',label:'Phone'},{id:'st-role',label:'Role',value:'Cleaner'}],'save-staff'),
 'edit-staff':()=>{const s=S.staff.find(x=>x.id===id);simpleModal('Edit member',[{id:'st-name',label:'Name',value:s.name},{id:'st-phone',label:'Phone',value:s.phone},{id:'st-role',label:'Role',value:s.role}],'save-staff',id);},
 'save-staff':()=>{const name=$('#st-name').value.trim();if(!name){toast('Name required','err');return;}
  const ex=S.staff.find(x=>x.id===$('#sm-id').value);const b={name,phone:$('#st-phone').value,role:$('#st-role').value||'Cleaner'};
  if(ex)Object.assign(ex,b);else S.staff.push({id:uid(),active:true,...b});save();closeModal();render();toast('Team updated','ok');},
 'del-staff':()=>{const i=S.staff.findIndex(x=>x.id===id),[s]=S.staff.splice(i,1);S.users=S.users.filter(u=>u.id!==id);save();render();undo('Member removed',()=>{S.staff.push(s);save();render();});},
 'edit-access':()=>accessModal(id),
 'save-access':()=>{const pin=$('#a-pin').value,ex=S.users.find(u=>u.id===id);
  if(!ex&&!/^\d{4,8}$/.test(pin)){toast('Set a 4–8 digit PIN','err');return;}
  if(pin&&!/^\d{4,8}$/.test(pin)){toast('PIN must be 4–8 digits','err');return;}
  const b={role:$('#a-role').value,active:$('#a-on').checked};
  if(ex){Object.assign(ex,b);if(pin)ex.pinHash=pinH(pin);}
  else S.users.push({id,name:S.staff.find(s=>s.id===id)?.name||'User',phone:S.staff.find(s=>s.id===id)?.phone||'',pinHash:pinH(pin),...b});
  audit('access changed',id,b.role);save();closeModal();render();toast('Access saved — they sign in with this PIN','ok');},
 'del-access':()=>{S.users=S.users.filter(u=>u.id!==id);save();closeModal();render();toast('Login removed','ok');},
 'new-item':()=>simpleModal('Add stock item',[{id:'it-name',label:'Item'},{id:'it-unit',label:'Unit',value:'L'},{id:'it-qty',label:'Quantity',type:'number',value:0},{id:'it-min',label:'Alert below',type:'number',value:5}],'save-item'),
 'edit-item':()=>{const i=S.stock.find(x=>x.id===id);simpleModal('Edit item',[{id:'it-name',label:'Item',value:i.name},{id:'it-unit',label:'Unit',value:i.unit},{id:'it-qty',label:'Quantity',type:'number',value:i.qty},{id:'it-min',label:'Alert below',type:'number',value:i.min}],'save-item',id);},
 'save-item':()=>{const name=$('#it-name').value.trim();if(!name){toast('Name required','err');return;}
  const ex=S.stock.find(x=>x.id===$('#sm-id').value);const b={name,unit:$('#it-unit').value||'pcs',qty:+$('#it-qty').value||0,min:+$('#it-min').value||0};
  if(ex)Object.assign(ex,b);else S.stock.push({id:uid(),...b});save();closeModal();render();toast('Stock saved','ok');},
 'stock-step':()=>{if(isStaff()){toast('Supervisor only','err');return;}
  const i=S.stock.find(x=>x.id===id);i.qty=Math.max(0,r2(i.qty+ +el.dataset.d));save();render();},
 'del-item':()=>{const i=S.stock.findIndex(x=>x.id===id),[x]=S.stock.splice(i,1);save();render();undo('Item deleted',()=>{S.stock.push(x);save();render();});},
 'save-biz':()=>{S.biz={...S.biz,name:$('#b-name').value.trim()||S.biz.name,phone:$('#b-phone').value,till:$('#b-till').value,currency:$('#b-currency').value||'KES',tiktok:$('#b-tiktok').value};save();render();toast('Profile saved','ok');},
 'save-tpl':()=>{S.templates={confirm:$('#t-confirm').value,balance:$('#t-balance').value,review:$('#t-review').value,inprogress:'',ready:'',paid:'',inprogress:$('#t-inprogress').value,ready:$('#t-ready').value,paid:$('#t-paid').value};save();toast('Templates saved','ok');},
 'save-integrations':()=>{S.integrations={sms:$('#i-sms').checked,mpesa:$('#i-mpesa').checked,autoSms:$('#i-autosms').checked};save();render();toast('Switches saved','ok');},
 'save-public':()=>{S.publicBooking={enabled:$('#pb-on').checked,headline:$('#pb-head').value,hours:$('#pb-hours').value,minNoticeDays:+$('#pb-notice').value||0};save();render();toast('Booking page saved','ok');},
 'copy-link':()=>{navigator.clipboard?.writeText(bookingLink()).then(()=>toast('Link copied','ok')).catch(()=>toast(bookingLink(),'ok'));},
 'open-book':()=>window.open(bookingLink(),'_blank'),
 'download-qr':()=>{const b=apiBase();if(!b){toast('Set API URL first','err');return;}window.open(b+'/api/qr?text='+encodeURIComponent(bookingLink()),'_blank');},
 'save-vault':saveVault,'test-mpesa':()=>testVault('mpesa'),'test-sms':()=>testVault('sms'),
 'save-pin':()=>{const u=S.users.find(x=>x.id===SES.userId);if(!u||u.pinHash!==pinH($('#p-old').value)){toast('Current PIN wrong','err');return;}
  const n=$('#p-new').value;if(!/^\d{4,8}$/.test(n)){toast('PIN must be 4–8 digits','err');return;}
  u.pinHash=pinH(n);save();$('#p-old').value=$('#p-new').value='';toast('PIN changed','ok');},
 'export-json':()=>{dl('shinecity-backup-'+dISO()+'.json',JSON.stringify(S,null,1),'application/json');toast('Backup downloaded','ok');},
 'import-json':()=>$('#fileImport').click(),
 'reset-demo':()=>{if(confirm('Replace ALL local data with fresh demo data?')){store.del(LS);seed();applyTheme();render();toast('Demo restored','ok');}},
 'save-sync':()=>{S.sync={enabled:$('#sy-on').checked,url:$('#sy-url').value.trim(),id:$('#sy-id').value.trim(),pass:$('#sy-pass').value};
  save();render();toast('Sync settings saved','ok');if(S.sync.enabled)pushSync(true);},
 'sync-now':()=>pushSync(true),'sync-pull':()=>pullSync(true),'staff-refresh':staffRefresh,
 'toast-act':()=>{const t=el.closest('.toast');t?._fn?.();t.remove();},'toast-x':()=>el.closest('.toast').remove()};
 A[a]?.();
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.input==='gq'){renderSearch(t.value.trim());return;}
 if(t.dataset.input==='f-q'){F.q=t.value;const p=t.selectionStart;render();const n=$('[data-input="f-q"]');if(n){n.focus();n.setSelectionRange(p,p);}return;}
 if(t.dataset.input==='c-q'){render();const n=$('#c-q');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length);}return;}
 if(t.dataset.line!==undefined){formLines[+t.dataset.line][t.dataset.k]=t.dataset.k==='desc'?t.value:+t.value;renderCalc();return;}
 if(/^(c-|calc-|j-zone|j-date)/.test(t.id||''))renderCalc();
});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.change==='f-status'){F.status=t.value;sel.clear();render();}
 if(t.dataset.change==='f-service'){F.service=t.value;sel.clear();render();}
 if(t.dataset.change==='f-sort'){F.sort=t.value;render();}
 if(t.dataset.change==='c-type'||t.dataset.change==='m-month')render();
 if(t.dataset.change==='sel-all'){const rows=filteredJobs();t.checked?rows.forEach(j=>sel.add(j.id)):sel.clear();render();}
 if(t.classList.contains('row-check')){t.checked?sel.add(t.dataset.id):sel.delete(t.dataset.id);render();}
 if(t.id==='calc-rate'||t.id==='c-mode'){renderCalcInputs();renderCalc();}
 if(/^(c-|calc-|j-zone|j-date)/.test(t.id||''))renderCalc();
 if(t.id==='g-ws')fillGateUsers();
 if(t.classList.contains('chk')){const id=t.dataset.id,i=+t.dataset.i,j=jobsAll().find(x=>x.id===id);
  const key=j.service,arr=[...(j.checks?.[key]||[])];arr[i]=t.checked;
  if(isStaff())staffPatch(id,{checks:{[key]:arr}});
  else{j.checks=j.checks||{};j.checks[key]=arr;save();renderDrawer();render();}}
 if(t.id==='consent'){const id=t.dataset.id;
  if(isStaff())staffPatch(id,{consent:t.checked});
  else{const j=S.jobs.find(x=>x.id===id);j.consent=t.checked;j.consentAt=new Date().toISOString();audit('photo consent '+(t.checked?'given':'removed'),id);save();toast('Consent saved','ok');}}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeModal();closeDrawer();closePanels();$('#moreSheet').classList.add('hidden');}
 if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#gq').focus();}
 if(e.key==='Enter'&&document.activeElement.id==='g-pin')doLogin();
});
$('#filePhoto').addEventListener('change',async e=>{
 const f=e.target.files[0],job=e.target.dataset.job;e.target.value='';if(!f||!job)return;
 const url=URL.createObjectURL(f),img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=url;});
 const max=720,s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');
 c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
 const dataUrl=c.toDataURL('image/jpeg',.72);
 if(isStaff()){staffPatch(job,{photo:{kind:photoKind,dataUrl}});return;}
 if(S.photos.filter(p=>p.jobId===job).length>=8){toast('Max 8 photos per job','err');return;}
 S.photos.push({id:uid(),jobId:job,kind:photoKind,dataUrl,at:dISO()});save();renderDrawer();toast(photoKind.toUpperCase()+' photo saved','ok');
});
$('#fileImport').addEventListener('change',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());if(!Array.isArray(j.clients)||!Array.isArray(j.jobs))throw 0;
  S=j;migrate();save();applyTheme();render();toast('Backup restored','ok');}catch(err){toast('Invalid backup file','err');}
});
function bootError(msg){const e=$('#bootErr');if(e){e.classList.remove('hidden');e.textContent='Startup issue: '+msg+' — the app is still usable; reload if needed.';}}
window.addEventListener('error',ev=>bootError(ev.message||'script error'));
(function boot(){
 try{
  $('#sideLogo').innerHTML=LOGO;$('#gateLogo').innerHTML=LOGO;
  if(!load())seed();
  $('#g-ws').value=S.sync.id||'shinecity-kisii-001';
  applyTheme();hydrate();fillGateUsers();
  if(matchMedia('(display-mode: standalone)').matches)$('#installBtn')?.classList.add('hidden');
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  const cached=sess.get('sc.active');
  if(cached){try{SES=JSON.parse(cached);const st=store.get('sc.staff');if(st)STAFF=JSON.parse(st);if(SES.role!=='owner'&&!STAFF)SES=null;}catch(e){SES=null;}}
  if(SES)enter();else showGate();
 }catch(err){bootError(err.message||String(err));showGateSafe();}
})();
function showGateSafe(){try{$('#gate').classList.remove('hidden');$('#shell').classList.add('hidden');}catch(e){}}


/* ONE-PASTE SETUP: auto-fill cloud, hide jargon, keep only Access key */
(function(){
  function tidy(){
    try{
      if(typeof S!=='undefined'&&S&&S.sync){
        if(typeof apiBase==='function')S.sync.url=apiBase()+'/api/sync';
        if(typeof SES!=='undefined'&&SES&&SES.ws)S.sync.id=SES.ws;
        S.sync.enabled=true;
        try{store.set(LS,JSON.stringify(S));}catch(e){}
        if(S.sync.pass&&typeof pullSync==='function')pullSync(false);
      }
    }catch(e){}
    // hide the technical bits, keep only the passphrase box
    ['#sy-url','#sy-id','[data-action=sync-now]','[data-action=sync-pull]','#sy-on'].forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){var p=el.closest('label')||el; p.style.display='none';});
    });
    var pass=document.getElementById('sy-pass');
    if(pass){var lab=pass.closest('label'); if(lab){var t=lab.querySelector('*'); lab.innerHTML='<span style="font-weight:600">Access key (George sends you this once)</span>'; lab.appendChild(pass);}}
  }
  tidy(); setInterval(tidy,3000);
  window.addEventListener('focus',tidy);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)tidy();});
})();


/* SELF-HEAL + ONE-LINK SETUP */
(function(){
  var DEF={inprogress:'Hi {name}, {biz} is on the way to {address} now. ETA {time}. See you soon!',ready:'Hi {name}, your {service} at {address} is done and ready. Total {total}. Thank you!',paid:'Hi {name}, payment of {total} received. Thank you for choosing {biz}!'};
  function heal(){
    try{
      // remove duplicate template fields (keep first)
      ['t-inprogress','t-ready','t-paid'].forEach(function(id){
        var els=document.querySelectorAll('[id="'+id+'"]');
        for(var i=1;i<els.length;i++){var l=els[i].closest('label');if(l)l.remove();}
      });
      // fill empty template boxes
      ['inprogress','ready','paid'].forEach(function(k){
        var el=document.getElementById('t-'+k);
        if(el&&!el.value.trim()&&DEF[k])el.value=DEF[k];
      });
    }catch(e){}
  }
  // one-link connect: ?connect=PASSPHRASE
  try{
    var q=new URLSearchParams(location.search);
    var pass=q.get('connect');
    if(pass&&typeof S!=='undefined'&&S){
      S.sync.pass=pass;S.sync.enabled=true;
      if(typeof apiBase==='function')S.sync.url=apiBase()+'/api/sync';
      if(typeof SES!=='undefined'&&SES&&SES.ws)S.sync.id=SES.ws;
      try{store.set(LS,JSON.stringify(S));}catch(e){}
      history.replaceState(null,'',location.pathname);
      setTimeout(function(){if(typeof pullSync==='function')pullSync(true);},400);
    }
  }catch(e){}
  heal();setInterval(heal,2500);
})();
