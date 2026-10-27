
/* Semina pre-agricola: prove regionali reali, senza attivare Coltivazione.
   La scelta dell'Atlante offre una prova; solo il giocatore sceglie il luogo.
   Quantità fissa per bilanciamento, mai un premio narrativo. */
const ExperimentalSowing={
 seedCost:8,
 workCost:1,
 ensure(state=S){
  if(!Array.isArray(state.sowingTrials))state.sowingTrials=[];
  if(!state.sowingOffer||typeof state.sowingOffer!=='object')state.sowingOffer=null;
  return state.sowingTrials;
 },
 offer(state=S){
  this.ensure(state);
  if(state.sowingOffer)return false;
  state.sowingOffer={amount:this.seedCost,day:state.day};
  return true;
 },
 eligible(state=S){
  return Object.values(state.regions||{}).filter(r=>r&&r.pop>0&&r.known>0);
 },
 begin(state,regionId){
  this.ensure(state);
  const amount=state.sowingOffer?.amount;
  const r=state.regions?.[regionId];
  if(!r||!this.eligible(state).some(x=>x.id===regionId))return {ok:false,message:'Serve un territorio conosciuto e abitato.'};
  if(amount!==this.seedCost)return {ok:false,message:'Offerta di semina non valida.'};
  // Le scorte aggregate non distinguono ancora semi e cibo: il costo
  // e' esplicitamente detratto dalle provviste, senza creare sementi.
  const free=Math.max(0,Number(r.food)||0)-Math.max(0,Number(r.protectedFood)||0);
  if(free<amount)return {ok:false,message:'Provviste non sufficienti per la prova.'};
  r.food-=amount;
  const trial={id:'semina-'+state.day+'-'+(state.sowingTrials.length+1),regionId,
   startedDay:state.day,seedCost:amount,workNeeded:this.workCost,workDone:0,
   status:'preparazione',sownDay:null,observations:[]};
  state.sowingTrials.push(trial);
  state.sowingOffer=null;
  return {ok:true,trial};
 },
 step(state,r,shares){
  this.ensure(state);
  const trials=state.sowingTrials.filter(t=>t.regionId===r.id&&t.status==='preparazione');
  let workUsed=0;
  for(const t of trials){
   const available=Math.max(0,Number(shares.raccolta)||0);
   const work=Math.min(available,Math.max(0,t.workNeeded-t.workDone));
   t.workDone+=work;workUsed+=work;shares.raccolta=available-work;
   if(t.workDone+1e-9>=t.workNeeded){t.status='seminato';t.sownDay=state.day;}
  }
  return {workUsed};
 },
 cancelOffer(state=S){this.ensure(state);state.sowingOffer=null;}
};

const AgricultureEngine={
 crops:{Grano:EXCEL_CIV_MODEL.grano},
 state(name=''){return {name,days:0,progress:0,potential:0,maturation:0,last:null};},
 normalize(c){
   if(!c.crop||typeof c.crop!=='object'){c.crop=this.state();return;}
   const s=c.crop;
   // La v0.34 aveva progress=giornate-lavoro e potential=resa/ciclo:
   // non sono confrontabili con le nuove unità VBA. Azzeramento esplicito.
   if(!Object.hasOwn(s,'days')){c.crop=this.state('');return;}
   if(!this.crops[s.name])s.name='';
   for(const k of ['days','progress','potential','maturation'])s[k]=Math.max(0,Number(s[k])||0);
   if(!s.last||typeof s.last!=='object')s.last=null;
 },
 select(c,name){
   this.normalize(c);const chosen=this.crops[name]?name:'';
   if(c.crop.name!==chosen)c.crop=this.state(chosen);
   return c.crop.name;
 },
 isActive(c,seasonName){return Boolean(this.crops[c.crop?.name]?.activeSeasons.includes(seasonName));},
 step(c,regionModel,seasonName,workers,toolFactor,climateFactor){
   this.normalize(c);
   const s=c.crop,k=this.crops[s.name];
   if(!k){return {workers:0,harvest:0,increment:0,active:false,maturation:0};}
   const ability=.2+clamp(c.skills?.coltivazione||0,0,100)/100;
   const active=this.isActive(c,seasonName);
   const effective=active?Math.max(0,workers):0;
   const soil=k.fertility>0?Math.min(1,Math.max(0,regionModel.fertilita)/k.fertility):0;
   const water=(regionModel.piovosita>0&&k.water>0)?Math.min(1,Math.min(regionModel.piovosita/k.water,k.water/regionModel.piovosita)):0;
   const climate=Math.max(0,1+(Math.max(0,climateFactor)-1)*(1-k.tolerance));
   const difficulty=Math.max(.5,1-k.difficulty*.5);
   let increment=0;
   if(active&&k.work>0&&effective>0){
     increment=(effective/k.work)*k.yield*ability*soil*water*climate*difficulty*Math.max(0,toolFactor);
     s.potential=Math.max(0,s.potential+increment);
     s.days=Math.max(0,s.days+1);
   }
   s.maturation=k.growthDays>0?Math.min(1,Math.max(0,s.days)/k.growthDays):0;
   const maturation=s.maturation,potentialBeforeHarvest=s.potential;
   let harvest=0;
   if(seasonName.trim().toLowerCase()===k.harvestSeason.trim().toLowerCase()){
     harvest=Math.max(0,s.potential*maturation);
     s.potential=0;s.days=0;
   }
   s.progress=s.days;
   s.last={workers:effective,active,ability,soil,water,climate,difficulty,
     toolFactor,increment,maturation,potentialBeforeHarvest,harvest};
   return {...s.last};
 }
};

/* v1.60 — Consuetudini modificabili e coorti di lavoro temporanee.
 * I sessi e le età vivono nel registro mensile preesistente. Ogni giorno
 * il lavoro viene distribuito per gruppi (fascia × sesso), senza creare
 * abitanti individuali o professioni persistenti. */
