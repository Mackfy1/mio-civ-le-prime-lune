const UnifiedExpeditionContract516={
 metrics:['knowledge','reports','returns','casualties','injured','advances','recent','active'],chapters:['territorio','percorsi','acqua','flora','materiali','pericoli'],
 targets:[['main','Campo principale'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],
 valid(c){return !!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===6&&['op','target','metric','chapter','compare','value'].every(k=>Object.hasOwn(c,k))&&c.op==='expedition.evidence'&&(c.target==='main'||/^r(?:[1-9]|10)$/.test(c.target))&&this.metrics.includes(c.metric)&&(c.metric==='knowledge'?this.chapters.includes(c.chapter):c.chapter==='all')&&['gte','lte'].includes(c.compare)&&Number.isInteger(c.value)&&c.value>=(c.metric==='knowledge'?1:0)&&c.value<=(c.metric==='knowledge'?3:10000);},
 defaultCondition(){return {op:'expedition.evidence',target:'r2',metric:'knowledge',chapter:'percorsi',compare:'gte',value:2};},
 region(s,t){return t==='main'?Object.values(s.regions||{}).filter(r=>Number.isInteger(r.pop)&&r.pop>0).sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)))[0]:s.regions?.[t];},
 read(s,c){if(!this.valid(c)||!Number.isInteger(s?.day)||s.day<1)return null;const r=this.region(s,c.target);if(!r)return null;
 if(c.metric==='knowledge'){const t=r.knowledge?.territorio?.level,v=r.knowledge?.[c.chapter]?.level;return Number.isInteger(t)&&t>=1&&t<=3&&Number.isInteger(v)&&v>=1&&v<=3?v:null;}
 if(c.metric==='active'){const n=(Array.isArray(s.expeditions)?s.expeditions:[]).filter(e=>e?.region===r.id&&typeof e.id==='string'&&Number.isInteger(e.started)&&e.started>=1&&e.started<=s.day).length;return n||null;}
 const rows=(Array.isArray(s.expeditionArchive)?s.expeditionArchive:[]).filter(x=>x?.region===r.id&&Number.isInteger(x.day)&&x.day>=1&&x.day<=s.day&&Number.isInteger(x.data?.crew)&&x.data.crew>0&&Number.isInteger(x.data?.survivors)&&x.data.survivors>=0&&x.data.survivors<=x.data.crew);if(!rows.length)return null;
 if(c.metric==='reports')return rows.length;if(c.metric==='returns')return rows.filter(x=>x.data.survivors>0).length;if(c.metric==='casualties')return rows.reduce((n,x)=>n+x.data.crew-x.data.survivors,0);
 if(c.metric==='injured')return rows.reduce((n,x)=>n+(Number.isInteger(x.data.injured)&&x.data.injured>=0?Math.min(x.data.injured,x.data.survivors):0),0);
 if(c.metric==='advances')return rows.reduce((n,x)=>n+(x.data.survivors>0&&Array.isArray(x.data.knowledgeChanges)?x.data.knowledgeChanges.filter(y=>this.chapters.includes(y?.key)&&Number.isInteger(y.from)&&Number.isInteger(y.to)&&y.from>=0&&y.to<=3&&y.to>y.from).length:0),0);
 if(c.metric==='recent')return s.day-Math.max(...rows.map(x=>x.day));return null;},
 observe(s,c){const actual=this.read(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* Atlante v5.17 — condizioni storiche di insediamento, trasferimento e viaggio:
 * lettura del salvataggio, mai di world.model, dati geologici o meccaniche nascoste. */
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


