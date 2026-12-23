/* ShineCity pricing engine — browser copy. Keep in sync with shared/pricing.js (server). */
(function(){
'use strict';
const CONDITIONS={light:{label:'Light',mult:1},standard:{label:'Standard',mult:1.25},heavy:{label:'Heavy soil',mult:1.5}};
const METHODS={area:'Per area (sq ft / m²)',item:'Per item / seat',room:'Per room',flat:'Flat per job',hour:'Per hour',tier:'Tiered by size'};
const r2=n=>Math.round((+n||0)*100)/100;
const cash=n=>Math.round(+n||0);
function areaOf(i){const raw=i.mode==='manual'?(+i.area||0):(+i.l||0)*(+i.w||0);return r2(raw*(+i.pieces||1));}
function convertArea(a,f,t){if(f===t)return r2(a);return r2(f==='ft'?a*0.092903:a*10.76391);}
function tierRate(tiers,qty){const l=[...(tiers||[])].sort((x,y)=>(+x.upTo||0)-(+y.upTo||0));for(const t of l){if(!t.upTo||qty<=+t.upTo)return +t.rate||0;}return l.length?+l[l.length-1].rate||0:0;}
function computeLine(i,rates,addons){
  const r=rates.find(x=>x.id===i.rateId);if(!r)return null;
  let qty=1,unit='',measured=null;
  if(r.method==='area'){const a=areaOf(i);measured=a;qty=convertArea(a,i.unit||r.unit,r.unit);unit=r.unit==='m'?'m²':'sq ft';}
  else if(r.method==='item'){qty=Math.max(1,+i.qty||1);unit=r.unit||'pc';}
  else if(r.method==='room'){qty=Math.max(1,+i.rooms||1);unit='room';}
  else if(r.method==='hour'){qty=Math.max(0.5,+i.hours||1);unit='hr';}
  else{qty=1;unit='job';}
  const unitPrice=r.method==='tier'?tierRate(r.tiers,qty):(+r.rate||0);
  const cond=CONDITIONS[i.condition||'standard']||CONDITIONS.standard;
  const raw=r2(qty*unitPrice),base=r2(raw*cond.mult);
  const extras=(i.addons||[]).map(id=>addons.find(a=>a.id===id)).filter(Boolean)
    .map(a=>({desc:a.label,amount:cash(a.type==='pct'?base*(+a.value||0)/100:(+a.value||0)*(a.perUnit?qty:1))}));
  let sub=cash(base+extras.reduce((s,e)=>s+e.amount,0));
  const minApplied=(+r.min||0)>0&&sub<+r.min;if(minApplied)sub=cash(r.min);
  const sizeNote=r.method==='area'&&i.mode!=='manual'?` (${i.l}×${i.w}${i.unit==='m'?'m':'ft'}${(+i.pieces||1)>1?' ×'+i.pieces+' pcs':''})`:'';
  return{rateId:r.id,desc:r.label+sizeNote,detail:r.service,qty:r2(qty),unit,unitPrice:cash(unitPrice),condition:cond.label,mult:cond.mult,raw,base:cash(base),extras,minApplied,min:+r.min||0,total:sub,measured};
}
function priceQuote(lines,o={}){
  const items=lines.filter(Boolean),goods=items.reduce((s,l)=>s+l.total,0),zoneFee=cash(o.zoneFee||0),pre=goods+zoneFee;
  const urgent=o.urgent?cash(pre*(+o.urgentPct||0)/100):0,weekend=o.weekend?cash(pre*(+o.weekendPct||0)/100):0;
  const discount=cash((pre+urgent+weekend)*(+o.discountPct||0)/100),net=pre+urgent+weekend-discount;
  const vat=o.vatOn?cash(net*(+o.vatPct||0)/100):0,total=cash(net+vat),deposit=cash(total*(+o.depositPct||0)/100);
  return{items,goods,zoneFee,urgent,weekend,discount,net,vat,total,deposit,balance:total-deposit};
}
function quoteToItems(q,zoneName){
  const items=q.items.map(l=>({desc:l.desc,qty:1,price:l.total}));
  if(q.zoneFee)items.push({desc:'Transport'+(zoneName?' — '+zoneName:''),qty:1,price:q.zoneFee});
  if(q.urgent)items.push({desc:'Urgent service surcharge',qty:1,price:q.urgent});
  if(q.weekend)items.push({desc:'Weekend surcharge',qty:1,price:q.weekend});
  if(q.discount)items.push({desc:'Discount applied',qty:1,price:-q.discount});
  if(q.vat)items.push({desc:'VAT',qty:1,price:q.vat});
  return items;
}
const DEFAULT_RATES=[
 {id:'r_mat',service:'Carpet Cleaning',label:'Mat / carpet — per sq ft',method:'area',rate:45,unit:'ft',min:300,active:true},
 {id:'r_carpet',service:'Carpet Cleaning',label:'Fitted carpet — per sq ft',method:'area',rate:40,unit:'ft',min:500,active:true},
 {id:'r_sofa',service:'Upholstery & Sofa Cleaning',label:'Sofa — per seat',method:'item',rate:500,unit:'seat',min:1500,active:true},
 {id:'r_chair',service:'Upholstery & Sofa Cleaning',label:'Dining / accent chair',method:'item',rate:250,unit:'chair',min:0,active:true},
 {id:'r_matt56',service:'Upholstery & Sofa Cleaning',label:'Mattress 5×6 — each',method:'item',rate:1500,unit:'mattress',min:0,active:true},
 {id:'r_matt66',service:'Upholstery & Sofa Cleaning',label:'Mattress 6×6 — each',method:'item',rate:1800,unit:'mattress',min:0,active:true},
 {id:'r_fum',service:'Fumigation (Cockroaches, Bedbugs, Insects)',label:'Fumigation — per room',method:'room',rate:1200,unit:'room',min:2500,active:true},
 {id:'r_deep',service:'Deep & General Cleaning',label:'Deep clean — per room',method:'room',rate:1500,unit:'room',min:4000,active:true},
 {id:'r_post',service:'Post-Construction Cleaning',label:'Builders clean — per sq ft',method:'area',rate:25,unit:'ft',min:8000,active:true},
 {id:'r_office',service:'Commercial & Office Cleaning',label:'Office visit — flat',method:'flat',rate:7000,unit:'job',min:0,active:true},
 {id:'r_hour',service:'Deep & General Cleaning',label:'Extra labour — per hour',method:'hour',rate:400,unit:'hr',min:0,active:true}];
const DEFAULT_ADDONS=[
 {id:'a_stain',label:'Stain treatment',type:'flat',value:300,perUnit:false},
 {id:'a_protect',label:'Fabric protectant (+15%)',type:'pct',value:15,perUnit:false},
 {id:'a_deo',label:'Deodorising',type:'flat',value:250,perUnit:false},
 {id:'a_express',label:'Express dry',type:'flat',value:400,perUnit:false}];
const DEFAULT_ZONES=[
 {id:'z1',name:'Kisii CBD',fee:150},{id:'z2',name:'Nyanchwa',fee:200},{id:'z3',name:'Daraja Mbili',fee:200},
 {id:'z4',name:'Suneka',fee:400},{id:'z5',name:'Nyamira',fee:800},{id:'z6',name:'Other / outside town',fee:500}];
const DEFAULT_POLICIES={depositPct:50,quoteExpiryDays:14,cancelFeePct:20,vatOn:false,vatPct:16,urgentPct:15,weekendPct:10,requireDoneApproval:true,consentRequired:true};
const DEFAULT_CHECKLISTS={
 'Carpet Cleaning':['Measure & photograph BEFORE','Vacuum loose soil','Pre-treat stains','Extract / shampoo','Rinse & groom pile','Air-dry check','AFTER photo + client sign-off'],
 'Upholstery & Sofa Cleaning':['Inspect fabric & test colour-fast','Vacuum seats & crevices','Pre-treat stains','Extract shampoo','Wipe frames & legs','Dry check','AFTER photo + client sign-off'],
 'Fumigation (Cockroaches, Bedbugs, Insects)':['Confirm pest & rooms','Move food / cover utensils','PPE on','Treat seams, cracks, bed frames','Ventilate & advise re-entry time','Book 14-day follow-up','AFTER photo + safety notes to client'],
 'Deep & General Cleaning':['Walk-through with client','Dust high surfaces','Kitchen degrease','Bathrooms descale & disinfect','Floors mop','Windows & glass','AFTER photo + client sign-off'],
 'Post-Construction Cleaning':['Remove debris & dust sheets','Scrape paint / cement spots','Vacuum all surfaces','Wipe walls, doors, frames','Glass & tracks','Floor scrub & polish','AFTER photo + handover'],
 'Commercial & Office Cleaning':['Desks & touch points disinfect','Empty bins','Washrooms restock & clean','Floors vacuum / mop','Glass & reception','Kitchenette','AFTER photo + supervisor check']};
window.PRICING={CONDITIONS,METHODS,computeLine,priceQuote,quoteToItems,r2,cash,DEFAULT_RATES,DEFAULT_ADDONS,DEFAULT_ZONES,DEFAULT_POLICIES,DEFAULT_CHECKLISTS};
})();