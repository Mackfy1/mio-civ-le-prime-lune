/* v5.15. Il catalogo delle specie NON e' un censimento dei territori.
 * Ogni condizione richiede testimonianze o azioni registrate dal Gioco. */
const UnifiedFaunaContract515={
 species:["Bisonte","Cammello","Capra","Cavallo","Cervo","Cinghiale","Coniglio","Elefante","Gatto selvatico","Gazzella","Ghepardo","Leone","Leopardo","Lepre Artica","Lupo","Mammut","Mucca","Orso","Tigre","Tigre dai Denti a Sciabola","Topo","Renna","Volpe"],
 targets:[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],
 metrics:[['identified','Specie identificata nella regione'],['recent','Albe dall’ultimo avvistamento'],['hunted','Cattura stimata dell’ultima alba (esemplari equivalenti)'],['missed','Battute infruttuose consecutive documentate'],['predator-encounters','Incontri con predatori registrati'],['predator-injured','Feriti da predatori registrati'],['predator-dead','Morti da predatori registrati']],
 validSpecies(s){return s==='dynamic'||this.species.includes(s);},
 validTarget(t){return t==='main'||t==='sacred'||/^r(?:[1-9]|10)$/.test(t);},
 exact(obj,keys){return !!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));},
 supports(op){return op==='fauna.hunt.priority';},
 validAction(a){return this.exact(a,['op','target','species','priority'])&&this.supports(a.op)&&this.validTarget(a.target)&&this.validSpecies(a.species)&&Number.isInteger(a.priority)&&a.priority>=0&&a.priority<=4;},
 defaultAction(){return {op:'fauna.hunt.priority',target:'main',species:'Cervo',priority:2};},
 validCondition(c){return this.exact(c,['op','target','species','metric','compare','value'])&&c.op==='fauna.evidence'&&this.validTarget(c.target)&&
  this.metrics.some(x=>x[0]===c.metric)&&(c.metric.startsWith('predator-')?c.species==='all':this.validSpecies(c.species))&&
  ['gte','lte'].includes(c.compare)&&Number.isFinite(c.value)&&c.value>=0&&c.value<=10000&&
  (c.metric==='hunted'||Number.isInteger(c.value));},
 defaultCondition(){return {op:'fauna.evidence',target:'main',species:'Cervo',metric:'identified',compare:'gte',value:1};},
 region(state,target){const inhabited=Object.values(state?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0).sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));return target==='main'?inhabited[0]||null:inhabited.find(r=>r.id===target)||null;},
 identified(r,species){return !!r&&Number(r.known)>0&&['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[species]);},
 read(state,c){
  if(!this.validCondition(c)||!Number.isInteger(state?.day))return null;
  const r=this.region(state,c.target);if(!r||Number(r.known)<=0)return null;
  if(c.metric.startsWith('predator-')){
   const metric={'predator-encounters':'encounters','predator-injured':'injured','predator-dead':'dead'}[c.metric];
   const summary=state.social?.experiences?.predatorIncidents?.regions?.[r.id],value=summary?.[metric];
   return Number.isInteger(value)&&value>=0?value:null;
  }
  if(!this.identified(r,c.species))return null; // Non rivelare specie note solo dalle tracce.
  if(c.metric==='identified')return 1;
  if(c.metric==='recent'){
   const row=r.faunaSightings?.last?.[c.species];
   return row?.kind==='avvistamento'&&Number.isInteger(row.day)&&row.day>=1&&row.day<=state.day?state.day-row.day:null;
  }
  if(c.metric==='hunted'){
   const last=r.civ?.last;
   if(!last||last.lastAlba!==state.day||!(Number(last.workByActivity?.caccia)>0.01))return null;
   const count=last.huntBySpecies?.[c.species]??0;
   return typeof count==='number'&&Number.isFinite(count)&&count>=0?count:null;
  }
  if(c.metric==='missed'){
   const row=r.huntWatch?.[c.species];
   if(!row||row.lastAttempt!==state.day||!Number.isInteger(row.missed)||row.missed<0||!row.notified)return null;
   return row.missed;
  }
  return null;
 },
 observe(state,c){const actual=this.read(state,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

