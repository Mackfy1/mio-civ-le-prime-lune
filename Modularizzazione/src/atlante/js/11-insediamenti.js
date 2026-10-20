const UnifiedSettlementContract517={
 targets:[['global','Tutte le comunità (solo memoria aggregata)'],['main','Campo più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (anche disabitata)'])],
 peers:[['none','Nessuna seconda regione'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],
 metrics:[
  ['inhabitants','Abitanti del popolo presenti nella regione'],
  ['settled','Presenza di un campo abitato (0/1)'],
  ['land-known','Livello di conoscenza del territorio (0–3)'],
  ['name-known','Nome effettivamente conosciuto (0/1)'],
  ['migration-in','Migrazioni attive verso la regione'],
  ['migration-out','Migrazioni attive dalla regione'],
  ['transfer-in','Invii risorse attivi verso la regione'],
  ['transfer-out','Invii risorse attivi dalla regione'],
  ['arrival-reports','Arrivi conservati nella memoria storica'],
  ['arrival-recent','Albe dall’ultimo arrivo documentato'],
  ['migrations-completed','Migrazioni concluse nella memoria globale'],
  ['migrants-arrived','Persone arrivate da migrazioni registrate'],
  ['migrants-lost','Perdite da migrazioni registrate'],
  ['expedition-route','Rotte con ritorno documentato tra due regioni'],
  ['migration-route','Migrazioni attive tra due regioni'],
  ['transfer-route','Trasporti attivi tra due regioni']
 ],
 globalMetrics:['migrations-completed','migrants-arrived','migrants-lost'],
 routeMetrics:['expedition-route','migration-route','transfer-route'],
 exact(o,keys){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));},
 regionId(id){return /^r(?:[1-9]|10)$/.test(id);},
 valid(c){
  if(!this.exact(c,['op','target','peer','metric','compare','value'])||c.op!=='settlement.evidence'||
     !this.metrics.some(x=>x[0]===c.metric)||!['gte','lte'].includes(c.compare)||
     !Number.isInteger(c.value)||c.value<0||c.value>1000000)return false;
  const global=this.globalMetrics.includes(c.metric),route=this.routeMetrics.includes(c.metric);
  if(global?c.target!=='global'||c.peer!=='none':!((c.target==='main'||this.regionId(c.target))&&(route?this.regionId(c.peer):c.peer==='none')))return false;
  if(['settled','name-known'].includes(c.metric)&&c.value>1)return false;
  if(c.metric==='land-known'&&c.value>3)return false;
  if(c.metric==='arrival-recent'&&c.value>7200)return false;
  return true;
 },
 defaultCondition(){return {op:'settlement.evidence',target:'r2',peer:'none',metric:'settled',compare:'gte',value:1};},
 region(s,target){
  if(target==='main')return Object.values(s?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0)
   .sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)))[0]||null;
  return s?.regions?.[target]||null;
 },
 routeEndpoints(row,from,to){
  return !!row&&typeof row==='object'&&row.from===from&&row.to===to&&
   Array.isArray(row.route?.path)&&row.route.path.length>=2&&row.route.path.length<=20&&
   row.route.path[0]===from&&row.route.path[row.route.path.length-1]===to;
 },
 read(state,c){
  if(!this.valid(c)||!Number.isInteger(state?.day)||state.day<1)return null;
  if(this.globalMetrics.includes(c.metric)){
   const m=state.social?.experiences?.migrations;
   const key={'migrations-completed':'completed','migrants-arrived':'people','migrants-lost':'lost'}[c.metric];
   const n=m?.[key];return Number.isInteger(n)&&n>=0?n:null;
  }
  const r=this.region(state,c.target);if(!r||!this.regionId(r.id))return null;
  const id=r.id;
  if(c.metric==='inhabitants')return Number.isInteger(r.pop)&&r.pop>=0?r.pop:null;
  if(c.metric==='settled')return Number.isInteger(r.pop)&&r.pop>=0?Number(r.pop>0):null;
  if(c.metric==='land-known'){
   const k=r.knowledge?.territorio?.level;
   return Number.isInteger(k)&&k>=0&&k<=3?k:null;
  }
  if(c.metric==='name-known')return typeof r.nameKnown==='boolean'?Number(r.nameKnown):null;
  if(this.routeMetrics.includes(c.metric)){
   const to=c.peer,dest=state.regions?.[to];
   if(!dest||to===id)return null;
   if(c.metric==='expedition-route'){
    // Solo un gruppo rientrato può comunicare un itinerario.
    if(!(Number(r.knowledge?.territorio?.level)>=1&&Number(dest.knowledge?.territorio?.level)>=1))return null;
    const reports=Array.isArray(state.expeditionArchive)?state.expeditionArchive:[];
    const documented=reports.filter(x=>x?.region===to&&Number.isInteger(x.day)&&x.day>=1&&x.day<=state.day&&
      Number.isInteger(x.data?.crew)&&x.data.crew>0&&Number.isInteger(x.data?.survivors)&&
      x.data.survivors>0&&x.data.survivors<=x.data.crew&&
      Array.isArray(x.data.route?.path)&&x.data.route.path.length>=2&&
      x.data.route.path[0]===id&&x.data.route.path[x.data.route.path.length-1]===to);
    return documented.length||null; // archivio max 120: assenza non prova 0.
   }
   const list=c.metric==='migration-route'?state.migrations:state.transfers;
   if(!Array.isArray(list))return null;
   const n=list.filter(x=>this.routeEndpoints(x,id,to)&&Number.isInteger(x.started)&&x.started>=1&&x.started<=state.day&&
      Number.isInteger(x.end)&&x.end>=x.started&&x.end>=state.day).length;
   return n||null;
  }
  if(['migration-in','migration-out','transfer-in','transfer-out'].includes(c.metric)){
   const transfer=c.metric.startsWith('transfer-'),list=transfer?state.transfers:state.migrations;
   if(!Array.isArray(list))return null;
   const key=c.metric.endsWith('-in')?'to':'from';
   return list.filter(x=>x?.[key]===id&&Number.isInteger(x.started)&&x.started>=1&&x.started<=state.day&&
     Number.isInteger(x.end)&&x.end>=x.started&&(transfer?!x.returned:x.end>=state.day)).length;
  }
  if(c.metric==='arrival-reports'||c.metric==='arrival-recent'){
   // Registro delle cronache significative: massimo 36 annotazioni, non storico completo.
   const hist=state.social?.experiences?.significant;
   if(!Array.isArray(hist))return null;
   const hits=hist.filter(x=>x?.kind==='migrazione'&&x.regionId===id&&Number.isInteger(x.day)&&x.day>=1&&x.day<=state.day);
   if(!hits.length)return null;
   return c.metric==='arrival-reports'?hits.length:state.day-Math.max(...hits.map(x=>x.day));
  }
  return null;
 },
 observe(state,c){const actual=this.read(state,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&
  (c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};


/* v5.29 - Evento faunistico universale: tutti i vincoli appartengono alla stessa specie.
 * Contratto dichiarativo; nessuna simulazione di albe pregresse in Atlante. */
const EventSpeciesContract529={
 species:UnifiedFaunaContract515.species,
 targets:UnifiedFaunaContract515.targets,
 defaultCondition(){return {op:'species.match',target:'main',species:'any',minCoexistDays:30,minKnowledge:25,
  requirePresence:true,requireHunted:true,requireLocked:true,minAptitude:0.4};},
 valid(c){return !!c&&typeof c==='object'&&!Array.isArray(c)&&
  Object.keys(c).length===9&&['op','target','species','minCoexistDays','minKnowledge','requirePresence','requireHunted','requireLocked','minAptitude'].every(k=>Object.hasOwn(c,k))&&
  c.op==='species.match'&&UnifiedFaunaContract515.validTarget(c.target)&&
  (c.species==='any'||this.species.includes(c.species))&&
  Number.isInteger(c.minCoexistDays)&&c.minCoexistDays>=0&&c.minCoexistDays<=7200&&
  Number.isInteger(c.minKnowledge)&&c.minKnowledge>=0&&c.minKnowledge<=100&&
  ['requirePresence','requireHunted','requireLocked'].every(k=>typeof c[k]==='boolean')&&
  typeof c.minAptitude==='number'&&Number.isFinite(c.minAptitude)&&c.minAptitude>=0&&c.minAptitude<=1;},
 validAction(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===2&&a.op==='breeding.unlock'&&['preda','commensale','diretta'].includes(a.route);},

 // Classificazione qualitativa delle vie candidate; NON e' un nuovo parametro biologico.
 routes:{
  preda:['Bisonte','Cammello','Capra','Cavallo','Cervo','Cinghiale','Coniglio','Elefante','Gazzella','Lepre Artica','Mammut','Mucca','Renna'],
  commensale:['Cinghiale','Gatto selvatico','Lupo','Orso','Topo','Volpe'],
  diretta:['Bisonte','Cammello','Capra','Cavallo','Cervo','Cinghiale','Coniglio','Elefante','Gatto selvatico','Gazzella','Ghepardo','Leone','Leopardo','Lupo','Mammut','Mucca','Orso','Renna','Tigre','Tigre dai Denti a Sciabola','Volpe']
 },
 compatible(e,name){const routes=[...new Set((e?.choices||[]).flatMap(c=>c.actions||[]).filter(a=>a.op==='breeding.unlock').map(a=>a.route))];
  return routes.length<=1&&(routes.length===0||this.routes[routes[0]]?.includes(name)===true);},
 defaultAction(){return {op:'breeding.unlock',route:'preda'};}
};

/* Blocco 13A: apprendimento della specie selezionata. */
const SpeciesKnowledgeContract13={
 valid(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===2&&a.op==='species.knowledge.gain'&&Number.isInteger(a.value)&&a.value>=1&&a.value<=5;},
 defaultAction(){return {op:'species.knowledge.gain',value:1};}
};
