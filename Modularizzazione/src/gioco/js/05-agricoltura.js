/* MIO CIV v0.35 — modAgricoltura.bas / RisolviColtivazioneRegione.
 * I dati delle colture provengono da Elementi A30:J31 (Excel 10-10-2026).
 * La mancata selezione di una coltura equivale a indiceColtura=0 nel VBA.
 * Il ciclo viene chiuso in OGNI giorno della stagione di raccolta, incluso
 * un raccolto pari a 0: così il potenziale non si trascina all'anno dopo.
 */
/* Botanica Fase 1 — catalogo di dati, non un nuovo motore agricolo.
 * Le specie non sono note automaticamente e non generano risorse.
 * Tassonomia e valori agronomici sono volutamente privi di bonus finché
 * non vengono verificati nel modello territoriale e nella prima semina. */
const BotanicalSpeciesCatalog=Object.freeze({
 'orzo-selvatico':Object.freeze({id:'orzo-selvatico',name:'Orzo selvatico',scientificName:'Hordeum spontaneum',uses:['food','seed'],foodCategory:'seedsGrains'}),
 'lenticchia-selvatica':Object.freeze({id:'lenticchia-selvatica',name:'Lenticchia selvatica',scientificName:'Lens orientalis',uses:['food','seed'],foodCategory:'seedsGrains'}),
 'frumento-monococco-selvatico':Object.freeze({id:'frumento-monococco-selvatico',name:'Frumento monococco selvatico',scientificName:'Triticum boeoticum',uses:['food','seed'],foodCategory:'seedsGrains'})
});
const BotanicalKnowledge={
 /* Solo conoscenze realmente apprese. Non deriva dal punteggio skills.piante. */
 ensure(c){if(!c.plantKnowledge||typeof c.plantKnowledge!=='object'||Array.isArray(c.plantKnowledge))c.plantKnowledge={};
  for(const id of Object.keys(c.plantKnowledge)){if(!BotanicalSpeciesCatalog[id]){delete c.plantKnowledge[id];continue;}
   const item=c.plantKnowledge[id];if(!item||typeof item!=='object'){delete c.plantKnowledge[id];continue;}
   for(const key of ['recognized','foodUse','seasonality','reproduction'])item[key]=item[key]===true;
  }return c.plantKnowledge;},
 knows(c,id,key='recognized'){return !!(BotanicalSpeciesCatalog[id]&&this.ensure(c)[id]?.[key]);},
 learn(c,id,key){if(!BotanicalSpeciesCatalog[id]||!['recognized','foodUse','seasonality','reproduction'].includes(key))return false;
  const k=this.ensure(c);if(!k[id])k[id]={recognized:false,foodUse:false,seasonality:false,reproduction:false};
  if(k[id][key])return false;k[id][key]=true;if(key!=='recognized')k[id].recognized=true;return true;}
};
/* Botanica Fase 3 — scoperta attraverso la raccolta ordinaria.
 * Le quote botaniche sono una PARTE della produzione alimentare già calcolata,
 * mai nuova produzione; la loro identità viene attribuita prima dei lotti.
 * Le soglie sono provvisorie e non comportano sblocco automatico della semina. */
const BotanicalForaging={
 regionSpecies(r,terrain){
  const climate=String(terrain?.clima||'');
  // Prima distribuzione ecologica sperimentale in base a parametri della
  // regione già esistenti: terreno, clima e precipitazioni.
  // Nessuna pianta viene aggiunta alle scorte per effetto di questo registro.
  if(!r.botanicalHabitat||typeof r.botanicalHabitat!=='object'||Array.isArray(r.botanicalHabitat)){
   const land=String(terrain?.terreno||''),rain=Number(terrain?.piovosita)||0;
   const openLand=['Prateria','Pianura','Collina'].includes(land);
   const climateOk=['Temperato','Arido'].includes(climate);
   r.botanicalHabitat={
    'orzo-selvatico':openLand&&climateOk&&rain>=15,
    'lenticchia-selvatica':openLand&&climateOk&&rain>=20,
    'frumento-monococco-selvatico':openLand&&climateOk&&rain>=15
   };
  }
  return r.botanicalHabitat;
 },
 gather(r,c,terrain,foodAmount,work){
  const amount=Math.max(0,Number(foodAmount)||0),result=[];
  if(amount<=0||!(Number(work)>0))return {ordinary:amount,identified:result};
  const available=this.regionSpecies(r,terrain),ids=Object.keys(BotanicalSpeciesCatalog).filter(id=>available[id]);
  if(!ids.length)return {ordinary:amount,identified:result};
  const p=BotanicalKnowledge.ensure(c);
  if(!c.botanicalObservation||typeof c.botanicalObservation!=='object')c.botanicalObservation={};
  let remaining=amount;
  for(const id of ids){
   const observed=Math.max(0,Number(c.botanicalObservation[id])||0)+Math.max(0,Number(work)||0);
   c.botanicalObservation[id]=observed;
   if(observed>=1&&BotanicalKnowledge.learn(c,id,'recognized'))note('cronaca','Pianta riconosciuta',`La comunità ha riconosciuto ${BotanicalSpeciesCatalog[id].name} durante la raccolta.`,r.id);
   if(observed>=5&&BotanicalKnowledge.learn(c,id,'foodUse'))note('cronaca','Utilizzo botanico',`La comunità ha imparato a utilizzare i semi di ${BotanicalSpeciesCatalog[id].name}.`,r.id);
   // Osservazione ripetuta in primavera, nel territorio della specie: non
   // conoscenza iniziale gratuita, ne' semina automaticamente autorizzata.
   if(observed>=12&&seasons[season()]==='Primavera'&&BotanicalKnowledge.knows(c,id,'foodUse')&&BotanicalKnowledge.learn(c,id,'reproduction'))
    note('cronaca','Germinazione osservata',`La comunità ha riconosciuto il legame fra semi e germogli di ${BotanicalSpeciesCatalog[id].name}. La semina non è ancora stata autorizzata.`,r.id);
   // Sono identificabili come sementi soltanto i semi di cui sia noto l'uso.
   if(!BotanicalKnowledge.knows(c,id,'foodUse'))continue;
   const portion=Math.min(remaining,amount*(id==='orzo-selvatico'?.06:id==='frumento-monococco-selvatico'?.035:.04));
   if(portion>1e-8){remaining-=portion;result.push({speciesId:id,amount:portion});}
  }
  return {ordinary:Math.max(0,remaining),identified:result};
 }
};

/* Contratto Atlante: interventi agronomici non automatici. Un ordine usa
   la manodopera realmente assegnata alla Raccolta e colpisce un solo campo.
   Pressioni e danni restano responsabilità di TerritorialCrops. */
const HarvestEventPriority={
 apply(state,mode){
  if(!['temporary','unchanged'].includes(mode))return {ok:false,message:'Priorita non valida'};
  if(mode==='unchanged')return {ok:true};
  if(!state.priorities)return {ok:false,message:'Priorita del lavoro assenti'};
  if(!state.harvestEventPriority||!state.harvestEventPriority.active){
   state.harvestEventPriority={active:true,previous:Number(state.priorities.coltivazione)||0,
    applied:1,startedDay:state.day,untilDay:state.day+5};
  }
  state.priorities.coltivazione=1;
  return {ok:true};
 },
 tick(state){
  const p=state.harvestEventPriority;
  if(!p?.active)return;
  const mature=Object.values(state.regions||{}).some(r=>r.pop>0&&Object.values(r.fieldCrops||{}).some(f=>f&&f.harvestRemaining>0));
  if(state.day>=p.untilDay||!mature){
   if(state.priorities?.coltivazione===p.applied)state.priorities.coltivazione=p.previous;
   p.active=false;p.finishedDay=state.day;
  }
 }
};
const AgriculturalSeedChoice={
 apply(state,mode){
  if(!['reserve','free'].includes(mode))return {ok:false,message:'Politica sementi non valida'};
  if(!state.settings)state.settings={};
  state.settings.seedReserve=mode==='reserve'?{percent:25,emergency:'protected'}:{percent:0,emergency:'free'};
  // Only the Atlante event decision exposes the editable seed policy.
  state.seedPolicyUnlocked=true;
  // La riserva viene applicata dal motore esistente ai lotti, non crea semi.
  return {ok:true};
 }
};
const ExperimentalCarePolicy={
 modes:Object.freeze(['regular','paused','declined']),
 apply(state,mode){
  if(!this.modes.includes(mode))return {ok:false,message:'Politica agricola non valida.'};
  if(!state.priorities)state.priorities={};
  if(!state.experimentalCarePolicy||typeof state.experimentalCarePolicy!=='object')
   state.experimentalCarePolicy={mode:'paused',previousPriority:0};
  const policy=state.experimentalCarePolicy;
  if(!Number.isFinite(policy.previousPriority))policy.previousPriority=0;
  if(mode==='regular'){
   const t=TechnologyEngine.ensure('coltivazione-semplice',state);
   if(!t||!t.discovered){TechnologyEngine.unlockExperiment('coltivazione-semplice',state);TechnologyEngine.authorize('coltivazione-semplice',true,state);}
   // L'assegnazione usa WorkCohorts e la priorita' preesistente;
   // non viene generata alcuna capacita' produttiva aggiuntiva.
   if(policy.mode!=='regular')policy.previousPriority=Number(state.priorities.coltivazione)||0;
   if(!(Number(state.priorities.coltivazione)>0))state.priorities.coltivazione=3;
  }else{
   if(policy.mode==='regular'){
    state.priorities.coltivazione=policy.previousPriority;
   }
   const t=TechnologyEngine.ensure('coltivazione-semplice',state);
   if(t&&!t.discovered)TechnologyEngine.authorize('coltivazione-semplice',false,state);
  }
  policy.mode=mode;
  policy.changedDay=state.day;
  return {ok:true};
 }
};
const AgriculturalIntervention={
 modes:Object.freeze(['weeding','watering','mulching','loosening','observe']),
 // L'evento fissa il campo quando nasce; non sono previste scelte successive.
 targets(state){
  return Object.values(state.regions||{}).filter(r=>r.pop>0).flatMap(r=>
   Object.entries(r.fieldCrops||{}).filter(([id,c])=>TerritorialCrops.species[id]&&c&&
     c.age<TerritorialCrops.species[id].growthDays&&c.pressures&&
     Number.isFinite(c.startedDay))
    .map(([id,c])=>({r,id,c,pressure:Math.max(...Object.values(c.pressures).map(v=>Number(v)||0))})));
 },
 selectTarget(state,observedOnly=false){
  const options=this.targets(state).filter(t=>!observedOnly||(t.r.agricultureExperience?.waterSoilObservations||[]).some(o=>o.speciesId===t.id&&o.startedDay===t.c.startedDay)).sort((a,b)=>b.pressure-a.pressure||
   String(a.r.id).localeCompare(String(b.r.id))||String(a.id).localeCompare(String(b.id)));
  const t=options[0];return t?{regionId:t.r.id,speciesId:t.id,startedDay:t.c.startedDay}:null;
 },
 plan(state,mode,target){
  if(!this.modes.includes(mode))return {ok:false,message:'Intervento agricolo non supportato.'};
  if(!target||typeof target.regionId!=='string'||typeof target.speciesId!=='string')
   return {ok:false,message:'Il campo dell’evento non è identificato.'};
  const r=state.regions?.[target.regionId];const c=r?.fieldCrops?.[target.speciesId];
  if(!r||r.pop<=0||!c||c.startedDay!==target.startedDay||
     !TerritorialCrops.species[target.speciesId]||c.age>=TerritorialCrops.species[target.speciesId].growthDays)
   return {ok:false,message:'Il campo osservato non è più disponibile.'};
  if(mode==='observe')return {ok:true,scheduled:false};
  if(!Array.isArray(state.agriculturalInterventions))state.agriculturalInterventions=[];
  if(state.agriculturalInterventions.some(x=>x.status==='pending'&&x.regionId===target.regionId&&
     x.speciesId===target.speciesId))return {ok:false,message:'Un intervento è già programmato sul campo.'};
  state.agriculturalInterventions.push({regionId:target.regionId,speciesId:target.speciesId,
   startedDay:target.startedDay,mode,plannedDay:state.day,status:'pending',workRequired:1,workDone:0});
  return {ok:true,scheduled:true};
 },
 step(state,r,shares){
  const jobs=state.agriculturalInterventions||[];
  for(const job of jobs){
   if(job.status!=='pending'||job.regionId!==r.id)continue;
   const c=TerritorialCrops.ensure(r)[job.speciesId];
   if(!c||c.startedDay!==job.startedDay||c.age>=TerritorialCrops.species[job.speciesId].growthDays){job.status='expired';continue;}
   const available=Math.max(0,Number(shares.raccolta)||0);
   const work=Math.min(available,Math.max(0,job.workRequired-job.workDone));
   shares.raccolta=available-work;job.workDone+=work;
   if(job.workDone+1e-9<job.workRequired)continue;
   job.status='done';job.completedDay=state.day;
   const p=c.pressures;
   const water=clamp((Number(REGION_DEFS.find(x=>x.id===r.id)?.piovosita)||0)/60,0,1);
   const soil=clamp((Number(REGION_DEFS.find(x=>x.id===r.id)?.fertilita)||0)/60,0,1);
   const before={...p,condition:c.condition};
   if(job.mode==='weeding'){p.weeds=clamp(p.weeds-.18,0,1);if(p.weeds<.04)c.condition=clamp(c.condition-.035,0,1);}
   if(job.mode==='watering'){if(water<.5){c.condition=clamp(c.condition+.015,0,1);p.disease=clamp(p.disease+.025,0,1);}else{p.disease=clamp(p.disease+.11,0,1);c.condition=clamp(c.condition-.02,0,1);}}
   if(job.mode==='mulching'){p.weeds=clamp(p.weeds-.09,0,1);p.pests=clamp(p.pests+.04,0,1);if(soil<.4)c.condition=clamp(c.condition-.015,0,1);}
   if(job.mode==='loosening'){p.weeds=clamp(p.weeds-.05,0,1);c.condition=clamp(c.condition-(soil>.55?.055:.025),0,1);}
   job.effect={pressureBefore:before,pressureAfter:{...p},conditionAfter:c.condition};
   if(!r.agricultureExperience||typeof r.agricultureExperience!=='object')r.agricultureExperience={};
   const history=r.agricultureExperience;
   if(!Array.isArray(history.interventions))history.interventions=[];
   history.interventions.push({day:state.day,speciesId:job.speciesId,startedDay:job.startedDay,mode:job.mode,effect:job.effect,workDone:job.workDone});
   history.interventions=history.interventions.slice(-50);
  }
 }
};

const TerritorialCrops={
 /* Tutte le colture, compreso il frumento monococco selvatico, seguono i campi territoriali. */
 species:Object.freeze({
  'orzo-selvatico':{growthDays:90,waterIdeal:58,fertilityIdeal:55,baseYield:1.65,harvestSeason:'Estate',susceptibility:{weeds:1.05,pests:.95,animals:1.20,disease:.75}},
  'lenticchia-selvatica':{growthDays:105,waterIdeal:49,fertilityIdeal:52,baseYield:1.40,harvestSeason:'Estate',susceptibility:{weeds:1.20,pests:.90,animals:.85,disease:1.25}},
  'frumento-monococco-selvatico':{growthDays:105,waterIdeal:58,fertilityIdeal:55,baseYield:1.25,harvestSeason:'Estate',susceptibility:{weeds:1.05,pests:1.05,animals:1.15,disease:.85}}
 }),
 ensure(r){
  if(!r.fieldCrops||typeof r.fieldCrops!=='object'||Array.isArray(r.fieldCrops))r.fieldCrops={};
  for(const [id,c] of Object.entries(r.fieldCrops)){
   if(!this.species[id]||!c||typeof c!=='object'){delete r.fieldCrops[id];continue;}
   c.seeds=Math.max(0,Number(c.seeds)||0);c.age=Math.max(0,Math.trunc(Number(c.age)||0));
   c.startedDay=Math.max(1,Math.trunc(Number(c.startedDay)||S.day));
   c.lastAdvanced=Math.max(c.startedDay,Math.trunc(Number(c.lastAdvanced)||c.startedDay));
   c.condition=clamp(Number(c.condition)||0,0,1);
   c.careDays=Math.max(0,Math.trunc(Number(c.careDays)||0));c.careWork=Math.max(0,Number(c.careWork)||0);
   if(c.harvestRemaining!==undefined)c.harvestRemaining=Math.max(0,Number(c.harvestRemaining)||0);
   c.harvestWork=Math.max(0,Number(c.harvestWork)||0);
   if(!c.pressures||typeof c.pressures!=='object')c.pressures={};
   for(const t of ['weeds','pests','animals','disease'])c.pressures[t]=clamp(Number(c.pressures[t])||0,0,1);
   c.biologicalDamage=clamp(Number(c.biologicalDamage)||0,0,1);
  }return r.fieldCrops;
 },
  careEfficiency(c,id){
   // Le competenze sono soltanto lette: l'apprendimento appartiene a SkillsEngine.
   const farming=clamp((Number(c?.skills?.coltivazione)||0)/100,0,1);
   const plants=clamp((Number(c?.skills?.piante)||0)/100,0,1);
   const species=BotanicalKnowledge.ensure(c||{} )[id]||{};
   // Conoscenza specifica come evidenza discreta; non inventare un livello 0-100.
   const familiarity=(Number(!!species.recognized)+Number(!!species.foodUse)+
      Number(!!species.seasonality)+Number(!!species.reproduction))/4;
   // A abilita' zero la cura mantiene efficacia limitata, non magica.
   return clamp(.20+.45*farming+.20*plants+.15*familiarity,.20,1);
  },
 // Oscillazioni riproducibili per campo/alba: non alterano il generatore RNG
 // condiviso del Gioco e non dipendono dall'ordine di visita dei territori.
 fluctuation(regionId,speciesId,type,day){
  const key=`${regionId}|${speciesId}|${type}|${day}`;
  let h=2166136261;
  for(let i=0;i<key.length;i++){h=Math.imul(h^key.charCodeAt(i),16777619);}
  return ((h>>>0)+.5)/4294967296;
 },
 pressureStep(r,c,id,k,seasonName,water,soil,protection){
  const p=c.pressures;
  const humidity=clamp((Number(water)||0),0,1);
  const vigor=clamp(c.condition,0,1);
  const extent=clamp(Math.log1p(Math.max(0,c.seeds))/Math.log1p(500),0,1.5);
  const maturity=clamp(c.age/k.growthDays,0,1);
  const climateStress=1-Math.min(water,soil);
  const traits=k.susceptibility;
  const contexts={
   weeds:{base:.010, risk:.050, growth:.022, recovery:.007, env:(.4+.6*soil)*(1+.3*extent)},
   pests:{base:.002, risk:.022, growth:.040, recovery:.0035, env:(.45+.6*humidity)*(1+.45*extent)*(1+.2*(1-vigor))},
   animals:{base:.001, risk:.025, growth:.023, recovery:.003, env:(.3+1.1*maturity)*(1+.3*extent)},
   disease:{base:.001, risk:.017, growth:.033, recovery:.003, env:(.3+humidity*humidity)*(1+.65*extent)*(1+.25*climateStress)}
  };
  let totalImpact=0,irreversible=0;
  for(const type of ['weeds','pests','animals','disease']){
   const cfg=contexts[type];
   const vulnerability=clamp((traits[type]||1)*cfg.env,.1,3);
   const roll=this.fluctuation(r.id||'',id,type,S.day);
   const outbreak=roll<cfg.risk*vulnerability?cfg.base*(1+this.fluctuation(r.id||'',id,type+'-strength',S.day)*2):0;
   // Crescita naturale e' graduata; il lavoro efficace contiene la crescita
   // e puo' far regredire la pressione, senza riparare danni gia' subiti.
   const next=clamp(p[type]+cfg.base*.4*vulnerability+cfg.growth*p[type]*vulnerability+
    outbreak-cfg.recovery*protection,0,1);
   p[type]=next;
   const damageWeight={weeds:.0040,pests:.0045,animals:.0035,disease:.0050}[type];
   const residual=next*damageWeight*(1-.35*protection);
   totalImpact+=residual;
   // Danno persistente: non aumenta la resa quando successivamente si cura.
   irreversible+=residual*(type==='animals'||type==='disease'?1:.45);
  }
  c.biologicalDamage=clamp(c.biologicalDamage+irreversible,0,.95);
  return {loss:totalImpact,irreversible};
 },
 // La previsione e' disponibile soltanto dalle conoscenze realmente apprese.
 // Il calendario determina il limite fisico, non una conoscenza gratuita del giocatore.
 sowWindow(r,id,requestedSeeds){
  const sp=this.species[id];if(!sp)return {risk:true,daysLeft:0,detail:'Specie non prevista.'};
  const dayOfYear=(S.day-1)%360;
  const harvestLimit=sp.harvestSeason==='Autunno'?270:180;
  const daysLeft=dayOfYear<harvestLimit?harvestLimit-dayOfYear:0;
  const margin=daysLeft-sp.growthDays;
  const civ=r?.civ, known=BotanicalKnowledge.ensure(civ||{})[id]||{};
  const farming=clamp(Number(civ?.skills?.coltivazione)||0,0,100);
  const plants=clamp(Number(civ?.skills?.piante)||0,0,100);
  const knowsCycle=Boolean(known.seasonality);
  const skilled=knowsCycle&&farming>=35&&plants>=35;
  const seeds=Math.max(0,Number(requestedSeeds)||0);
  // Solo lavoro realmente registrato: non assumere che una priorita' equivalga
  // a manodopera effettiva, ne' che i lavoratori restino assegnati per sempre.
  const observedLabor=civ?.last?.lastAlba===S.day
   ? Math.max(0,Number(civ.last.workByActivity?.coltivazione)||0):null;
  const fieldCare=Object.entries(r?.fieldCrops||{}).reduce((n,[sid,field])=>{
   const definition=this.species[sid];
   return n+(definition&&field.age<definition.growthDays?Math.max(0,Number(field.seeds)||0)*TerritorialCropLabor.carePerSeed:0);
  },0);
  const expectedHarvest=seeds*sp.baseYield;
  const harvestDays=observedLabor!==null&&observedLabor>0&&seeds>0
   ? Math.ceil(expectedHarvest/observedLabor):null;
  const noHarvestCapacity=observedLabor!==null&&observedLabor<=0;
  const harvestingWindow=Math.max(0,margin);
  const harvestRisk=harvestDays!==null&&harvestDays>harvestingWindow;
  let detail;
  if(!known.reproduction){
   detail='La comunità non conosce ancora abbastanza la riproduzione di questa specie per valutare la semina.';
  }else if(!knowsCycle){
   detail=daysLeft===0?'La stagione utile è già terminata.':
    'La durata del ciclo di questa specie non è ancora nota: non è possibile stimare il tempo necessario alla crescita e alla mietitura.';
  }else if(!skilled){
   detail=daysLeft===0?'La stagione utile è già terminata.':
    margin<0?'La semina appare tardiva: la pianta potrebbe non maturare in tempo.':
    margin<20?'La finestra utile sembra stretta: il raccolto potrebbe non essere completato.':
    'Il periodo sembra favorevole, ma la quantità seminata e la capacità di mietitura possono limitare il raccolto.';
   if(noHarvestCapacity)detail+=' Nell’ultima alba non risulta lavoro effettivo di Coltivazione: la mietitura è a rischio.';
  }else{
   detail=daysLeft===0?'La stagione utile è già terminata.':
    margin<0?'Le osservazioni indicano che la crescita non terminerà entro l’estate.':
    margin===0?'La maturazione è prevista al termine della stagione: manca il tempo per mietere.':
    'La maturazione potrebbe avvenire entro l’estate.';
   detail+=` Tempo utile: ${daysLeft} albe; crescita osservata: circa ${sp.growthDays} albe.`;
   if(seeds>0){
    detail+=` Semina considerata: ${fmt(seeds,2)} unità.`;
    if(observedLabor===null)detail+=' Non esiste un dato di lavoro agricolo dell’alba corrente: durata della mietitura non stimabile.';
    else if(noHarvestCapacity)detail+=' Nessun lavoro agricolo effettuato nell’alba corrente: con questa disponibilità il raccolto non potrà essere mietuto.';
    else{
     detail+=` Con il lavoro agricolo registrato nell’alba corrente (${fmt(observedLabor,2)}), la mietitura richiederebbe indicativamente ${harvestDays} albe, contro ${harvestingWindow} albe residue dopo la maturazione.`;
     if(harvestRisk)detail+=' La mietitura rischia di restare incompleta.';
     else detail+=' La finestra teorica è sufficiente, purché il lavoro rimanga disponibile.';
     if(fieldCare>0)detail+=' Esistono altre colture che potrebbero richiedere parte di questo lavoro.';
    }
    detail+=' È una stima prudenziale basata sulla resa nominale, non una previsione esatta della produzione.';
   }
  }
  return {risk:daysLeft===0||margin<=0||(knowsCycle&&harvestRisk)||noHarvestCapacity,daysLeft,margin,harvestDays,detail};
 },
 availableSeeds(r,id){return FoodLotEngine.ensure(r).filter(x=>x.speciesId===id&&x.category==='seedsGrains'&&x.method==='fresh').reduce((n,x)=>n+x.quantity,0);},
 sow(r,id,amount){
  if(!this.species[id])return {ok:false,reason:'Specie non prevista.'};
  if(!r||r.pop<=0||!r.civ||!BotanicalKnowledge.knows(r.civ,id,'reproduction'))return {ok:false,reason:'La comunità non conosce ancora la riproduzione di questa specie.'};
  // L'evento dell'Atlante autorizza l'esperimento prima della tecnologia;
  // la vecchia coltivazione generica NON e' un prerequisito.
  const research=TechnologyEngine.ensure('semina-intenzionale');
  if(!research?.experimentAvailable&&!research?.discovered)return {ok:false,reason:'La comunità non ha ancora scelto di sperimentare la semina.'};
  const fields=this.ensure(r);if(fields[id])return {ok:false,reason:'Esiste già una coltura di questa specie nel territorio.'};
  amount=Number(amount);if(!Number.isFinite(amount)||amount<=0)return {ok:false,reason:'Quantità non valida.'};
  if(this.availableSeeds(r,id)+1e-8<amount)return {ok:false,reason:'Non ci sono abbastanza semi identificati e freschi.'};
  const lots=FoodLotEngine.reservable(r,id).sort((a,b)=>(b.reserved||0)-(a.reserved||0)||a.createdDay-b.createdDay);
  let left=amount,viable=0;for(const lot of lots){const taken=Math.min(left,lot.quantity);viable+=taken*clamp(Number(lot.viability??100)/100,0,1);lot.quantity-=taken;lot.reserved=Math.max(0,(lot.reserved||0)-taken);left-=taken;if(left<1e-9)break;}
  FoodLotEngine.sync(r);
  fields[id]={speciesId:id,seeds:amount,viableSeeds:viable,age:0,condition:1,pressures:{weeds:0,pests:0,animals:0,disease:0},biologicalDamage:0,startedDay:S.day,lastAdvanced:S.day,careDays:0,careWork:0,experimental:!TechnologyEngine.known('semina-intenzionale')};
  const knowledge=TechnologyEngine.ensure('semina-intenzionale');
  if(knowledge&&!knowledge.discovered)knowledge.progress+=1;
  return {ok:true,seeds:amount,speciesId:id};
 },
 step(r,regionModel,seasonName){
  const fields=this.ensure(r),harvests=[];
  // Solo la quota di Coltivazione realmente svolta nell'alba corrente e'
  // utilizzabile. Non usare incarichi pianificati o lavoro dell'alba precedente.
  let labor=r.pop>0&&r.civ?.last?.lastAlba===S.day
   ? Math.max(0,Number(r.civ.last.workByActivity?.coltivazione)||0):0;
  for(const [id,c] of Object.entries(fields)){
   if(c.lastAdvanced>=S.day)continue;
   const k=this.species[id];
   // La coltura cresce senza abitanti; il lavoro di cura non viene inventato.
   // Modello sperimentale aggregato: clima, umidità e fertilità limitano le rese.
   const water=clamp((Number(regionModel?.piovosita)||0)/k.waterIdeal,0,1);
   const soil=clamp((Number(regionModel?.fertilita)||0)/k.fertilityIdeal,0,1);
   const active=seasonName==='Primavera'||seasonName==='Estate';
   // Osservazioni sul campo: non presumono che l'acqua sia la causa delle variazioni.
   // Si registrano solo dove ci sono abitanti, dopo la germinazione e durante la crescita.
   if(active && r.pop>0 && c.germinationObservedDay && c.age<k.growthDays){
    if(!r.agricultureExperience||typeof r.agricultureExperience!=='object')r.agricultureExperience={};
    const h=r.agricultureExperience;
    if(!Array.isArray(h.waterSoilObservations))h.waterSoilObservations=[];
    if(!h.waterSoilObservations.some(o=>o.speciesId===id&&o.startedDay===c.startedDay&&o.day===S.day)){
     h.waterSoilObservations.push({day:S.day,regionId:r.id,speciesId:id,
      startedDay:c.startedDay,water,soil,condition:c.condition,age:c.age});
     h.waterSoilObservations=h.waterSoilObservations.slice(-80);
    }
   }
   if(active){
    c.age++;
    // Prima germinazione effettiva: dipende da semi realmente interrati,
    // giorni di crescita, umidità, terreno e vigore. L'esito è deterministico
    // per prova e alba; l'evento narrativo si limita a leggere questo fatto.
    if(r.pop>0 && !c.germinationObservedDay && c.age>=5 && c.seeds>0 && c.condition>.15
       && water>=.15 && soil>=.15){
      const viability=clamp(.2+.45*water+.25*soil,0,.95)*clamp(Number(c.viableSeeds??c.seeds)/Math.max(1e-9,c.seeds),0,1);
      if(this.fluctuation(r.id||'',id,'germination',S.day)<viability){
        c.germinationObservedDay=S.day;
        if(!r.agricultureExperience||typeof r.agricultureExperience!=='object')r.agricultureExperience={};
        const experience=r.agricultureExperience;
        if(!Array.isArray(experience.germinations))experience.germinations=[];
        if(!experience.germinations.some(x=>x.startedDay===c.startedDay&&x.speciesId===id)){
          experience.germinations.push({speciesId:id,startedDay:c.startedDay,observedDay:S.day,
            seeds:c.seeds,regionId:r.id,experimental:c.experimental===true});
        }
      }
    }
    // La cura proviene dalla quota Coltivazione gia' assegnata alle coorti;
    // il modello non crea lavoratori e non genera raccolti alternativi.
    // Prima si riserva lavoro per la mietitura delle colture gia' mature;
    // soltanto il budget residuo puo' essere impiegato nella cura.
    const fieldCount=Math.max(1,Object.keys(fields).length);
    const harvestWaiting=Object.entries(fields).some(([fid,fc])=>fc.age>=this.species[fid].growthDays&&seasonName===this.species[fid].harvestSeason);
    const work=harvestWaiting||c.age>=k.growthDays?0:Math.min(labor,Math.max(0,c.seeds)*TerritorialCropLabor.carePerSeed);
    labor=Math.max(0,labor-work);
    if(work>1e-9){c.careDays++;c.careWork+=work;}
    // La condizione non cresce per magia: la cura limita i danni futuri.
    // Una coltura piu' vasta richiede piu' lavoro, e le competenze determinano
    // quanta parte della pressione ordinaria viene prevenuta, una sola volta.
    const required=Math.max(0,c.seeds*TerritorialCropLabor.carePerSeed);
    const coverage=required>1e-9?clamp(work/required,0,1):0;
    const efficiency=this.careEfficiency(r.civ,id);
    const protection=clamp(coverage*efficiency,0,1);
    const environment=Math.min(water,soil);
    const environmentalLoss=.0015*(1-environment);
    // Una sola fonte dei danni biologici: niente pressione ordinaria
    // precedente sommata alle quattro nuove pressioni.
    const biology=this.pressureStep(r,c,id,k,seasonName,water,soil,protection);
    const loss=environmentalLoss+biology.loss;
    c.condition=clamp(c.condition*(1-loss),0,1);
    c.lastCare={work,required,coverage,efficiency,protection,loss,biologicalLoss:biology.loss,day:S.day};
   }
   c.lastAdvanced=S.day;
   const mature=c.age>=k.growthDays;
   // Un raccolto arrivato alla maturazione durante l'estate non puo'
   // sopravvivere immutato fino alla stagione successiva.
   if(seasonName===k.harvestSeason)c.harvestSeasonReached=true;
   if(c.harvestSeasonReached&&seasonName!==k.harvestSeason){
    const lost=Math.max(0,Number(c.harvestRemaining)||0);
    // Se nessun abitante ha potuto avviare la mietitura, anche la resa
    // potenziale non ancora congelata e' perduta.
    const potential=lost>0?lost:(mature&&c.harvestRemaining===undefined?Math.max(0,c.seeds*k.baseYield*water*soil*c.condition):0);
    if(!r.agricultureExperience||typeof r.agricultureExperience!=='object')r.agricultureExperience={};
    const hx=r.agricultureExperience;
    hx.incompleteCycles=(Number(hx.incompleteCycles)||0)+1;
    hx.harvestLost=(Number(hx.harvestLost)||0)+potential;
    hx.immatureCycles=(Number(hx.immatureCycles)||0)+(mature?0:1);
    if(!Array.isArray(hx.cycleHistory))hx.cycleHistory=[];
    hx.cycleHistory.push({speciesId:id,startedDay:c.startedDay,endedDay:S.day,outcome:mature?'mietitura-incompleta':'non-maturata',seeds:c.seeds,careDays:c.careDays,careWork:c.careWork,harvested:c.harvestWork||0,lost:potential,condition:c.condition});
    hx.cycleHistory=hx.cycleHistory.slice(-40);
    hx.harvestedTotal=(Number(hx.harvestedTotal)||0)+(Number(c.harvestWork)||0);

    hx.lastIncompleteDay=S.day;
    // Un ciclo seguito fino al limite stagionale fornisce osservazioni,
    // anche se non ha prodotto un raccolto. Nessun bonus di resa.
    if(r.civ&&BotanicalKnowledge.knows(r.civ,id,'reproduction'))BotanicalKnowledge.learn(r.civ,id,'seasonality');
    if(r.pop>0)note('cronaca','Mietitura incompleta',`${BotanicalSpeciesCatalog[id]?.name||id}: ${mature?`${fmt(potential,2)} unità rimaste nel campo sono andate perdute`:'coltura non maturata'} alla fine della stagione.`,r.id);
    delete fields[id];
    continue;
   }
   // La maturazione non genera cibo. Ogni unita' mietuta impiega lavoro
   // realmente svolto nella direttiva Coltivazione (1 lavoro = 1 raccolto).
   // Un raccolto lasciato sul campo puo' essere completato in piu' albe.
   if(mature&&seasonName===k.harvestSeason&&r.pop>0){
    if(c.harvestRemaining===undefined)c.harvestRemaining=Math.max(0,c.seeds*k.baseYield*water*soil*c.condition);
    const harvestWork=Math.min(labor,c.harvestRemaining);
    labor=Math.max(0,labor-harvestWork);
    const amount=harvestWork;
    c.harvestRemaining=Math.max(0,c.harvestRemaining-amount);
    c.harvestWork+=harvestWork;
    if(amount>1e-9){FoodLotEngine.add(r,'agriculture','seedsGrains',amount,'fresh',id);FoodLotEngine.sync(r);
     harvests.push({speciesId:id,amount,seeded:c.seeds,careDays:c.careDays,careWork:c.careWork,harvestWork});}
    // Nessun avanzamento scientifico da un raccolto maturo ma non lavorato.
    // Chiudere il ciclo solo quando la mietitura e' stata realmente completata.
    if(c.harvestRemaining>1e-9)continue;
    // Registro territoriale dei cicli completi: distinguere esperimenti,
    // raccolti positivi e assistenza effettiva, senza stimare esiti mancanti.
    if(!r.agricultureExperience||typeof r.agricultureExperience!=='object')r.agricultureExperience={};
    const hx=r.agricultureExperience;
    hx.cycles=(Number(hx.cycles)||0)+1;
    if(c.harvestWork>1e-9)hx.successful=(Number(hx.successful)||0)+1;
    hx.caredCycles=(Number(hx.caredCycles)||0)+(c.careDays>=12?1:0);
    hx.careDays=(Number(hx.careDays)||0)+c.careDays;
    hx.careWork=(Number(hx.careWork)||0)+c.careWork;
    hx.lastCycleDay=S.day;
    hx.harvestedTotal=(Number(hx.harvestedTotal)||0)+c.harvestWork;
    if(!Array.isArray(hx.cycleHistory))hx.cycleHistory=[];
    hx.cycleHistory.push({speciesId:id,startedDay:c.startedDay,endedDay:S.day,outcome:'completata',seeds:c.seeds,careDays:c.careDays,careWork:c.careWork,harvested:c.harvestWork,lost:0,condition:c.condition});
    hx.cycleHistory=hx.cycleHistory.slice(-40);

    if(r.civ&&BotanicalKnowledge.knows(r.civ,id,'reproduction'))BotanicalKnowledge.learn(r.civ,id,'seasonality');
    // Una pratica agricola richiede semina conosciuta, risultati ripetuti e cura.
    if(TechnologyEngine.known('semina-intenzionale')&&hx.cycles>=3&&hx.successful>=2&&hx.caredCycles>=2&&hx.careDays>=36)
      TechnologyEngine.unlockExperiment('coltivazione-semplice');
    const cultivation=TechnologyEngine.ensure('coltivazione-semplice');
    if(cultivation?.experimentEnabled&&!cultivation.discovered&&c.careDays>=12){
      cultivation.progress+=(c.harvestWork>1e-9?2:0.4);
      cultivation.cultivationTrials=(Number(cultivation.cultivationTrials)||0)+1;
      if(c.harvestWork>1e-9)cultivation.successfulTrials=(Number(cultivation.successfulTrials)||0)+1;
      // Esito del motore, non un effetto JSON: due raccolti riusciti in
      // prove autorizzate, lavoro continuativo e almeno 6 punti di progresso.
      if(cultivation.successfulTrials>=2&&cultivation.progress>=6){
        TechnologyEngine.discover('coltivazione-semplice');
        note('successo','Coltivazione semplice','La comunità ha imparato a curare e ripetere colture reali.',r.id);
      }
    }
    // Due cicli COMPLETI osservati in campo danno una competenza
    // ripetibile; un raccolto a zero e' comunque esperienza pratica.
    if(c.experimental){const tech=TechnologyEngine.ensure('semina-intenzionale');
     if(tech&&!tech.discovered){tech.progress+=c.harvestWork>1e-9?2:0.4;tech.successfulHarvests=(Number(tech.successfulHarvests)||0)+(c.harvestWork>1e-9?1:0);if(tech.progress>=6&&tech.successfulHarvests>=2){TechnologyEngine.discover('semina-intenzionale');
      note('cronaca','Semina intenzionale', 'La comunità ha consolidato la conoscenza della semina attraverso prove reali.',r.id);}}}
    delete fields[id];
   }
  }
  return harvests;
 }
};
/* v1.60 — Consuetudini modificabili e coorti di lavoro temporanee.
 * I sessi e le età vivono nel registro mensile preesistente. Ogni giorno
 * il lavoro viene distribuito per gruppi (fascia × sesso), senza creare
 * abitanti individuali o professioni persistenti. */
