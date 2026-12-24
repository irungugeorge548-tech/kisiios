/* ShineCity OS - public self-booking page */
'use strict';
const CONDITIONS=window.PRICING.CONDITIONS,computeLine=window.PRICING.computeLine,priceQuote=window.PRICING.priceQuote;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const W=new URLSearchParams(location.search).get('w')||'';
let CFG=null,LINES=[],OPT={zoneId:'',urgent:false},SENT=null;
const money=n=>(CFG&&CFG.biz.currency||'KES')+' '+Number(n||0).toLocaleString('en-KE',{maximumFractionDigits:0});
const today=o=>{const d=new Date();d.setDate(d.getDate()+(o||0));return d.toLocaleDateString('sv-SE');};
function toast(m,k){const b=$('#toasts'),e=document.createElement('div');e.className='toast '+(k||'');e.textContent=m;b.appendChild(e);setTimeout(()=>{e.style.opacity='0';e.style.transition='.3s';setTimeout(()=>e.remove(),320);},3600);}
function selectedRate(){if(!CFG||!CFG.rates||!CFG.rates.length)return null;const sel=$('#b-rate');const id=sel?sel.value:CFG.rates[0].id;return CFG.rates.find(x=>x.id===id)||CFG.rates[0];}
function quote(){
  const lines=LINES.map(i=>computeLine(i,CFG.rates,CFG.addons));
  const z=(CFG.zones||[]).find(x=>x.id===OPT.zoneId);
  const dEl=$('#b-date'),day=(dEl&&dEl.value)||today(Math.max(1,CFG.minNoticeDays||1));
  const dow=new Date(day+'T12:00').getDay();
  const uEl=$('#b-urgent'),urgent=uEl?uEl.checked:OPT.urgent;
  return priceQuote(lines,{zoneFee:(z&&z.fee)||0,urgent:urgent,weekend:dow===0||dow===6,
    urgentPct:CFG.policies.urgentPct,weekendPct:CFG.policies.weekendPct,discountPct:0,
    vatOn:CFG.policies.vatOn,vatPct:CFG.policies.vatPct,depositPct:CFG.policies.depositPct});
}
function inputsHTML(){
  const r=selectedRate();
  if(!r)return '<p class="muted small">No services published yet.</p>';
  let f='';
  if(r.method==='area')f='<div class="grid tight"><label>Measure by<select id="c-mode"><option value="lw">Length x width</option><option value="manual">I know the area</option></select></label>'+
   '<label>Unit<select id="c-unit"><option value="ft"'+(r.unit==='ft'?' selected':'')+'>feet</option><option value="m"'+(r.unit==='m'?' selected':'')+'>metres</option></select></label>'+
   '<label>Length<input type="number" id="c-l" min="0" step="0.1" value="6"></label><label>Width<input type="number" id="c-w" min="0" step="0.1" value="9"></label>'+
   '<label>Known area<input type="number" id="c-area" min="0" step="0.1" value="0"></label><label>Pieces<input type="number" id="c-pieces" min="1" value="1"></label></div>';
  else if(r.method==='item')f='<div class="grid tight"><label>How many '+esc(r.unit||'items')+'?<input type="number" id="c-qty" min="1" value="1"></label></div>';
  else if(r.method==='room')f='<div class="grid tight"><label>Rooms<input type="number" id="c-rooms" min="1" value="2"></label></div>';
  else if(r.method==='hour')f='<div class="grid tight"><label>Hours<input type="number" id="c-hours" min="1" step="0.5" value="2"></label></div>';
  else f='<p class="muted small">Flat '+money(r.rate)+' per visit.</p>';
  const addons=(CFG.addons||[]).map(a=>'<label class="check"><input type="checkbox" class="c-addon" value="'+a.id+'"> '+esc(a.label)+'</label>').join('');
  return f+'<div class="grid tight"><label>Condition<select id="c-cond">'+Object.entries(CONDITIONS).map(([k,v])=>'<option value="'+k+'"'+(k==='standard'?' selected':'')+'>'+v.label+'</option>').join('')+'</select></label></div>'+
   (addons?'<div class="checks">'+addons+'</div>':'')+
   '<p class="muted small">'+money(r.rate)+(r.method==='area'?' per '+(r.unit==='m'?'m2':'sq ft'):r.method==='item'?' per '+esc(r.unit):r.method==='room'?' per room':'')+(r.min?' - minimum '+money(r.min):'')+'</p>'+
   '<button class="btn primary small" data-a="add">+ Add to quote</button>';
}
function currentInput(){
  const r=selectedRate();if(!r)return null;
  const val=id=>{const e=$(id);return e?e.value:'';};
  const i={rateId:r.id,mode:val('#c-mode')||'lw',unit:val('#c-unit')||r.unit||'ft',condition:val('#c-cond')||'standard',addons:$$('.c-addon:checked').map(c=>c.value)};
  if(r.method==='area'){i.l=+val('#c-l')||0;i.w=+val('#c-w')||0;i.area=+val('#c-area')||0;i.pieces=+val('#c-pieces')||1;}
  if(r.method==='item')i.qty=+val('#c-qty')||1;
  if(r.method==='room')i.rooms=+val('#c-rooms')||1;
  if(r.method==='hour')i.hours=+val('#c-hours')||1;
  return i;
}
function render(){
  if(SENT){
    const ph=String(SENT.bizPhone||'').replace(/\D/g,'').replace(/^0/,'254');
    $('#pubMain').innerHTML='<div class="card success-card"><div class="tick"><svg viewBox="0 0 48 48" fill="none" width="44" height="44"><path d="M24 6 7 20h4v18h26V20h4L24 6z" fill="#fff"/><path d="M37 8l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z" fill="#c8f542"/></svg></div>'+
     '<h2>Request received</h2><p class="muted">Reference <b>'+esc(SENT.ref)+'</b>. We will confirm on WhatsApp shortly.</p>'+
     '<div class="calc" style="text-align:left"><div class="brk"><span>Estimated total</span><b>'+money(SENT.estimate)+'</b></div>'+
     '<div class="brk"><span>Deposit to secure the slot</span><b>'+money(SENT.deposit)+'</b></div></div>'+
     '<p class="muted small">Estimate is confirmed on inspection; heavy soiling may adjust the final price.</p>'+
     '<a class="btn wa big" href="https://wa.me/'+ph+'?text='+encodeURIComponent('Hello, I just booked online. Ref '+SENT.ref)+'">Chat on WhatsApp</a>'+
     '<button class="btn ghost big" data-a="again" style="margin-top:8px">Make another request</button></div>';
    return;
  }
  const q=quote();
  const rateOpts=(CFG.rates||[]).map(r=>'<option value="'+r.id+'">'+esc(r.label)+' - '+esc(String(r.service).split('(')[0])+'</option>').join('');
  const zoneOpts=(CFG.zones||[]).map(z=>'<option value="'+z.id+'"'+(OPT.zoneId===z.id?' selected':'')+'>'+esc(z.name)+(z.fee?' - transport '+money(z.fee):'')+'</option>').join('');
  const lineHtml=LINES.map((i,ix)=>{const l=computeLine(i,CFG.rates,CFG.addons);if(!l)return '';
    return '<div class="calc-item"><div class="ci-head"><span>'+esc(l.desc)+'</span><span>'+money(l.total)+' <button class="btn tiny danger" data-a="del" data-i="'+ix+'">x</button></span></div>'+
     '<div class="muted small">'+l.qty+' '+esc(l.unit)+' x '+money(l.unitPrice)+' - '+esc(l.condition)+(l.minApplied?' - minimum applied':'')+'</div></div>';}).join('');
  const brk=q.items.map(l=>'<div class="brk"><span>'+esc(l.desc)+'</span><b>'+money(l.total)+'</b></div>').join('')+
    (q.zoneFee?'<div class="brk"><span>Transport</span><b>'+money(q.zoneFee)+'</b></div>':'')+
    (q.urgent?'<div class="brk"><span>Urgent</span><b>'+money(q.urgent)+'</b></div>':'')+
    (q.weekend?'<div class="brk"><span>Weekend</span><b>'+money(q.weekend)+'</b></div>':'')+
    (q.vat?'<div class="brk"><span>VAT</span><b>'+money(q.vat)+'</b></div>':'');
  $('#pubMain').innerHTML=
   '<div class="card"><h3>1 - What needs cleaning?</h3>'+
   '<label>Service item<select id="b-rate">'+rateOpts+'</select></label>'+
   '<div id="b-inputs" style="margin-top:10px">'+inputsHTML()+'</div>'+
   '<div id="b-lines">'+lineHtml+'</div></div>'+
   '<div class="card"><h3>2 - Where and when?</h3><div class="grid">'+
   '<label>Your name<input id="b-name" placeholder="Full name"></label>'+
   '<label>Safaricom number<input id="b-phone" inputmode="tel" placeholder="07XX XXX XXX"></label>'+
   '<label>Estate / area<select id="b-zone"><option value="">Choose area</option>'+zoneOpts+'</select></label>'+
   '<label>Street / building / house<input id="b-address" placeholder="e.g. Nyanchwa, near the stage"></label>'+
   '<label>Preferred date<input type="date" id="b-date" min="'+today(CFG.minNoticeDays)+'" value="'+today(Math.max(1,CFG.minNoticeDays))+'"></label>'+
   '<label>Preferred time<select id="b-time"><option value="09:00">Morning 9:00</option><option value="11:00">Late morning 11:00</option><option value="14:00">Afternoon 14:00</option><option value="16:00">Late afternoon 16:00</option></select></label></div>'+
   '<label>Anything we should know?<textarea id="b-notes" rows="2" placeholder="Stains, pets, bedbugs, stairs, water access"></textarea></label>'+
   '<div class="checks"><label class="check"><input type="checkbox" id="b-urgent"'+(OPT.urgent?' checked':'')+'> Urgent (same-day) +'+CFG.policies.urgentPct+'%</label>'+
   '<label class="check"><input type="checkbox" id="b-consent" checked> You may post before/after photos of my job</label></div>'+
   '<input id="b-company" style="position:absolute;left:-9999px" tabindex="-1" autocomplete="off"></div>'+
   '<div class="pub-total"><div class="row"><div><small class="muted">Estimated total</small><div class="amt">'+money(q.total)+'</div>'+
   '<small class="muted">Deposit '+CFG.policies.depositPct+'%: '+money(q.deposit)+' - balance '+money(q.balance)+'</small></div>'+
   '<button class="btn primary" data-a="send">Send request</button></div>'+
   (q.items.length?'<div class="calc" style="margin-bottom:0">'+brk+'</div>':'<p class="muted small" style="margin:8px 0 0">Add an item above to see your price.</p>')+'</div>';
}
async function send(){
  const g=id=>{const e=$(id);return e?e.value.trim():'';};
  const name=g('#b-name'),phone=g('#b-phone');
  if(!name){toast('Enter your name','err');return;}
  if(!/^(\+?254|0)?[71]\d{8}$/.test(phone.replace(/\s/g,''))){toast('Enter a valid Safaricom number','err');return;}
  if(!LINES.length){toast('Add at least one item','err');return;}
  const chk=id=>{const e=$(id);return e?e.checked:false;};
  const body={w:W,name:name,phone:phone,address:g('#b-address'),zoneId:g('#b-zone'),date:g('#b-date'),time:g('#b-time'),
    notes:g('#b-notes'),consent:chk('#b-consent'),urgent:chk('#b-urgent'),company:g('#b-company'),lines:LINES};
  const btn=$('[data-a="send"]');if(btn){btn.disabled=true;btn.textContent='Sending...';}
  try{
    const r=await fetch('api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json();if(!r.ok)throw new Error(j.error||'Could not send');
    SENT=j;render();scrollTo({top:0,behavior:'smooth'});
  }catch(e){toast(e.message,'err');if(btn){btn.disabled=false;btn.textContent='Send request';}}
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');if(!el)return;
  const a=el.dataset.a;
  if(a==='add'){const i=currentInput();if(!i){toast('Choose a service','err');return;}
    const l=computeLine(i,CFG.rates,CFG.addons);
    if(!l||l.qty<=0){toast('Enter a measurement','err');return;}
    LINES.push(i);render();toast(l.desc+' - '+money(l.total),'ok');}
  if(a==='del'){LINES.splice(+el.dataset.i,1);render();}
  if(a==='send')send();
  if(a==='again'){SENT=null;LINES=[];render();}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='b-rate'||t.id==='c-mode'){const box=$('#b-inputs');if(box)box.innerHTML=inputsHTML();return;}
  if(t.id==='b-zone'){OPT.zoneId=t.value;render();return;}
  if(t.id==='b-urgent'){OPT.urgent=t.checked;render();return;}
  if(/^(c-|b-date)/.test(t.id||''))render();
});
document.addEventListener('input',e=>{if(/^(c-|b-date)/.test(e.target.id||''))render();});
(async function boot(){
  if(!W){$('#pubMain').innerHTML='<div class="card"><h3>Booking link incomplete</h3><p class="muted">Ask ShineCity for the full booking link.</p></div>';return;}
  try{
    const r=await fetch('api/book?w='+encodeURIComponent(W));const j=await r.json();
    if(!r.ok)throw new Error(j.error||'Not available');
    CFG=j;CFG.rates=CFG.rates||[];CFG.addons=CFG.addons||[];CFG.zones=CFG.zones||[];
    $('#pubName').textContent=j.biz.name;$('#pubTag').textContent=j.biz.tagline||'';
    $('#pubHead').textContent=j.headline;$('#pubHours').textContent=j.hours;$('#pubPhone').textContent=j.biz.phone;
    $('#pubFoot').textContent=j.biz.name+' - '+j.biz.phone+' - '+(j.biz.tiktok||'');
    document.title='Book a clean - '+j.biz.name;
    OPT.zoneId=(CFG.zones[0]&&CFG.zones[0].id)||'';
    render();
  }catch(e){$('#pubMain').innerHTML='<div class="card"><h3>Booking unavailable</h3><p class="muted">'+esc(e.message)+'</p></div>';}
})();