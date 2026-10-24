/* v5.13. Contratto sanitario dichiarativo identico in Gioco e Atlante. */
const UnifiedHealthContract513={
 bands:[['0-5','0–5 anni'],['6-11','6–11 anni'],['12-15','12–15 anni'],['16-49','16–49 anni'],['50-59','50–59 anni'],['60+','60 anni o più']],
 severities:[['lieve','Lieve · 7 albe'],['seria','Seria · 20 albe'],['grave','Grave · 42 albe']],
 targets:[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],
 targetOk(t){return t==='main'||/^r(?:[1-9]|10)$/.test(t);},
 fields(op){return ({
  'health.food.consume':['op','target','amount'],
  'health.medicinal.consume':['op','target','amount'],
  'health.wound.add':['op','target','severity','cause']
 })[op]||null;},
 supports(op){return !!this.fields(op);},
 exact(x,fields){return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));},
 validAction(x){
  const f=this.fields(x?.op);if(!f||!this.exact(x,f)||!this.targetOk(x.target))return false;
  if(x.op==='health.wound.add')return this.severities.some(v=>v[0]===x.severity)&&typeof x.cause==='string'&&!!x.cause.trim()&&x.cause.length<=160&&!x.cause.includes('{{')&&!x.cause.includes('}}');
  return Number.isInteger(x.amount)&&x.amount>=1&&x.amount<=1000;
 },
 defaultAction(op){return ({
  'health.food.consume':{op,target:'main',amount:5},
  'health.medicinal.consume':{op,target:'main',amount:1},
  'health.wound.add':{op,target:'main',severity:'lieve',cause:'Incidente durante una decisione'}
 })[op]||null;},
 validCondition(c){return this.exact(c,['op','target','band','compare','value'])&&c.op==='nutrition.debt'&&this.targetOk(c.target)&&this.bands.some(x=>x[0]===c.band)&&['gte','lte'].includes(c.compare)&&Number.isInteger(c.value)&&c.value>=0&&c.value<=80;},
 defaultCondition(){return {op:'nutrition.debt',target:'main',band:'16-49',compare:'gte',value:5};},
 settlement(s,t){const settled=Object.values(s?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0).sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)));return t==='main'?settled[0]||null:settled.find(x=>x.id===t)||null;},
 readDebt(s,c){
  if(!this.validCondition(c))return null;
  const r=this.settlement(s,c.target),i=this.bands.findIndex(x=>x[0]===c.band),v=r?.civ?.hungerDebt;
  if(i<0||!Array.isArray(v)||v.length!==6||v.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>80))return null;
  return v[i];
 },
 observe(s,c){const actual=this.readDebt(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};


/* v5.14: lavoro: nessun numero di persone viene creato o assegnato dal JSON.
 * Solo direttive reali + lettura della ultima alba effettivamente simulata. */
const UnifiedWorkContract514={
 activities:[['raccolta','Raccolta'],['coltivazione','Coltivazione'],['caccia','Caccia'],['pesca','Pesca'],['allevamento','Allevamento'],['artigianato','Artigianato'],['estrazione','Estrazione']],
 accesses:[['tutti','Tutti possono partecipare'],['maschi','Riservata ai maschi'],['femmine','Riservata alle femmine'],['nessuno','Attività vietata']],
 metrics:[['planned','Lavoro pianificato'],['performed','Lavoro effettivamente svolto'],['unused','Capacità di lavoro inutilizzata']],
 targets:[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],
 activityOk(k){return this.activities.some(x=>x[0]===k);},
 targetOk(k){return k==='main'||/^r(?:[1-9]|10)$/.test(k);},
 exact(o,keys){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));},
 supports(op){return op==='work.access.set'||op==='work.priority.set';},
 validAction(a){if(!this.supports(a?.op)||!this.activityOk(a.activity))return false;
  if(a.op==='work.access.set')return this.exact(a,['op','activity','access'])&&this.accesses.some(x=>x[0]===a.access);
  return this.exact(a,['op','activity','priority'])&&Number.isInteger(a.priority)&&a.priority>=0&&a.priority<=4;
 },
 defaultAction(op){return op==='work.access.set'?{op,activity:'raccolta',access:'nessuno'}:
   op==='work.priority.set'?{op,activity:'raccolta',priority:2}:null;},
 validCondition(c){return this.exact(c,['op','target','metric','activity','compare','value'])&&c.op==='work.observed'&&
  this.targetOk(c.target)&&this.metrics.some(x=>x[0]===c.metric)&&['gte','lte'].includes(c.compare)&&
  Number.isFinite(c.value)&&c.value>=0&&c.value<=100000&&
  (c.metric==='unused'?c.activity==='all':this.activityOk(c.activity));},
 defaultCondition(){return {op:'work.observed',target:'main',metric:'performed',activity:'raccolta',compare:'gte',value:1};},
 settlement(s,t){const entries=Object.values(s?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0).sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)));return t==='main'?entries[0]||null:entries.find(r=>r.id===t)||null;},
 read(s,c){
  if(!this.validCondition(c)||!Number.isInteger(s?.day))return null;
  const r=this.settlement(s,c.target),last=r?.civ?.last;
  if(!last||last.lastAlba!==s.day)return null;
  const value=c.metric==='unused'?last.unusedWork:
   c.metric==='planned'?last.workPlan?.planned?.[c.activity]:last.workByActivity?.[c.activity];
  return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:null;
 },
 observe(s,c){const actual=this.read(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};


