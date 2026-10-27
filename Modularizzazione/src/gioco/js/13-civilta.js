/* Ripari improvvisati: conoscenza iniziale, non nuova infrastruttura
   artigiana. Il costo in lavoro viene riservato prima delle attivita ordinarie;
   il prelievo di legname locale utilizza RegionEngine.consume. */
const EmergencyShelterEngine={
 capacity:4,protection:.15,workCost:2,localWoodCost:1,days:4,
 ensure(c){if(!Array.isArray(c.emergencyShelters))c.emergencyShelters=[];
  c.emergencyShelters=c.emergencyShelters.filter(x=>Number.isFinite(x?.capacity)&&x.capacity>0&&Number.isFinite(x?.expires)&&x.expires>S.day);
  return c.emergencyShelters;
 },
 step(r,c,terrain,seasonName,work){
  const lots=this.ensure(c),pop=Math.max(0,r.pop);
  const existing=['ripari','abitazioni','consolidate','specializzate'].reduce((n,k)=>n+Math.max(0,Number(c.infrastructure[k])||0),0);
  let provisional=lots.reduce((n,x)=>n+x.capacity,0);
  // Nessuna emergenza se il rischio termico senza vestiti e' trascurabile.
  const risk=ColdExposureEngine.dailyRisk(terrain,seasonName);
  const uncovered=Math.max(0,pop-existing-provisional);
  const urgency=risk>=.00010?.15:risk>=.00002?.05:0;
  const budget=Math.max(0,work)*urgency;
  const eco=RegionEngine.ensure(r,r.id);
  const natural=eco?.resources?.legname?.stock||0;
  let availableLocal=Math.max(0,natural),availableStored=Math.max(0,Number(r.wood)||0)*.20;
  let workUsed=0,localUsed=0,storedUsed=0,built=0,remaining=uncovered;
  // I lotti frazionari permettono di spendere solo lavoro effettivo
  // e coprire una parte della popolazione senza creare lavoro extra.
  while(remaining>1e-9&&budget-workUsed>1e-9){
   const naturalShare=Math.min(1,availableLocal/this.localWoodCost);
   const useLocal=naturalShare>1e-9;
   const costWork=useLocal?this.workCost:1.5,unitWood=useLocal?this.localWoodCost:2;
   const stockLimit=useLocal?availableLocal/unitWood:availableStored/unitWood;
   const portion=Math.min(1,remaining/this.capacity,(budget-workUsed)/costWork,stockLimit);
   if(portion<=1e-9)break;
   const consumed=useLocal?RegionEngine.consume(r,'legname',portion*unitWood):portion*unitWood;
   const actual=consumed/unitWood;
   if(!useLocal){r.wood=Math.max(0,r.wood-consumed);availableStored-=consumed;storedUsed+=consumed;}
   else{availableLocal-=consumed;localUsed+=consumed;}
   const served=this.capacity*actual;
   lots.push({capacity:served,expires:S.day+(useLocal?this.days:6)});
   workUsed+=actual*costWork;remaining-=served;built+=served;
  }
  provisional=lots.reduce((n,x)=>n+x.capacity,0);
  return {built,capacity:Math.min(provisional,Math.max(0,pop-existing)),workUsed,localUsed,storedUsed,uncovered:Math.max(0,pop-existing-provisional),urgency};
 }
};
/* Esposizione termica: indipendente dalla pericolosita ambientale; unica
   applicazione dei decessi tramite DemographyV119.applyVitalCycle. */
const ColdExposureEngine={
 perThousand:{Tropicale:[0,0,0,0],Arido:[.005,0,.010,.025],
  Temperato:[.010,.002,.025,.080],Freddo:[.070,.015,.120,.260],
  Artico:[.220,.070,.320,.550]},
 terrainFactor:{Pianura:1,Prateria:1,Collina:1.10,Montagna:1.25,Tundra:1.15,Costa:1.05,Palude:1.10,Deserto:1},
 seasonNames:['Primavera','Estate','Autunno','Inverno'],
 dailyRisk(region,seasonName){
  const series=this.perThousand[region.clima]||this.perThousand.Temperato;
  return series[Math.max(0,this.seasonNames.indexOf(seasonName))]/1000*(this.terrainFactor[region.terreno]||1);
 },
 step(c,region,seasonName,pop){
  const risk=this.dailyRisk(region,seasonName);
  // Gli edifici esistenti danno protezione media, ma non immunita totale.
  const capacities=[
   ['specializzate',.75],['consolidate',.60],
   ['abitazioni',.45],['ripari',.30],['emergencyShelters',.15]
  ];
  let remaining=Math.max(0,pop),weighted=0;
  for(const [kind,quality] of capacities){
   const quantity=kind==='emergencyShelters'?EmergencyShelterEngine.ensure(c).reduce((n,x)=>n+x.capacity,0):Number(c.infrastructure[kind])||0;
   const served=Math.min(remaining,Math.max(0,quantity));
   weighted+=served*quality;remaining-=served;
  }
  const housingProtection=pop>0?weighted/pop:0;
  const clothing=ClothingEngine.distribution(c,0);
  const protection=clothing.protection;
  const residual=(1-housingProtection)*(1-protection);
  // Debito termico distinto dal debito nutrizionale, con recupero graduale.
  const old=clamp(Number(c.coldExposureDebt)||0,0,30);
  const severity=clamp(risk/.00055,0,2);
  c.coldExposureDebt=clamp(old+severity*residual*.12-(1-severity*residual)*.045,0,30);
  const multiplier=1+Math.min(8,c.coldExposureDebt*.45);
  return {baseRate:risk,residual,rate:clamp(risk*multiplier*(1-housingProtection),0,1),
   debt:c.coldExposureDebt,housingProtection,clothingProtection:clothing.protection,multiplier};
 }
};
const CivEngine={
  createState(pop){const starting=pop===40;const tools=Object.fromEntries([...WORK_NAMES,'esplorazione'].map(k=>[k,0]));if(starting)Object.assign(tools,{raccolta:8,caccia:6,artigianato:4,estrazione:4,esplorazione:4});return {young:starting?16:Math.max(0,pop*.40),adults:starting?24:Math.max(0,pop*.60),ageMonths:null,sexMonths:null,ageShiftedDay:S?.day??1,morale:50,
    skills:{...EXCEL_CIV_MODEL.initialSkills},infrastructure:{ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0},
    buildProgress:{ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0},
    tools,
    herds:{},crop:AgricultureEngine.state(),
    last:{work:0,availableAdults:0,availableYoung:0,foodRequired:0,foodConsumed:0,foodFactor:1,
      youngBirths:0,naturalDeaths:0,hungerDeaths:0,exposureDeaths:0,foodDecay:0,forageDecay:0,
      hunted:0,harvested:0,workByActivity:{},unusedWork:0,fish:0,extracted:0,toolProduction:0,construction:0}};
  },
  ensure(r){if(!r.civ)r.civ=this.createState(r.pop);
    const c=r.civ;const p=Math.max(0,Number(r.pop)||0);
    // Migrazione dei vecchi salvataggi: ricostruzione conservativa con le
    // proporzioni del foglio Excel, preservando la popolazione effettiva.
    if(!Array.isArray(c.ageMonths)||c.ageMonths.length!==DemographyV119.months){
      c.ageMonths=DemographyV119.fromLegacy(c,p);c.ageShiftedDay=S?.day??1;
    }
    DemographyV119.reconcile(c,p);
    HungerEngine.ensure(c); // migrazione dei salvataggi: nessuna carestia passata inventata
    if(!c.last)c.last={};if(!c.tools)c.tools={};LivestockEngine.normalize(c);AgricultureEngine.normalize(c);
    if(!c.infrastructure)c.infrastructure={ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0};
    if(!c.buildProgress)c.buildProgress={ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0};
    if(!c.skills)c.skills={...EXCEL_CIV_MODEL.initialSkills};SkillsEngine.ensure(c);EquipmentEngine.ensure(c);ClothingEngine.ensure(r,c);HealthEngine.normalize(c,p);return c;
  },
  theoreticalWorkers(c){return DemographyV119.summary(c).reduce((n,b)=>n+b.workers,0);},
  workers(c){const base=NutritionCohorts.active()?NutritionCohorts.workerCapacity(c):HungerEngine.workerCapacity(c);const healthyBase=this.theoreticalWorkers(c);const fatigue=healthyBase>0?clamp(base/healthyBase,0,1):1;return Math.max(0,base-HealthEngine.workersLost(c)*fatigue);},
  ration(c){return DemographyV119.summary(c).reduce((n,b)=>n+b.food,0);},
  takePeople(r,count,mode='adult'){const c=this.ensure(r);const removed=DemographyV119.extract(c,count,mode);r.pop=DemographyV119.total(c);return removed;},
  receivePeople(r,count,manifest=null,days=0){const c=this.ensure(r);DemographyV119.add(c,count,manifest,null,days);r.pop=DemographyV119.total(c);return c;},
  normalizedWork(r,workers,seasonName=seasons[season()]){
    return WorkEngine.plan(r,this.ensure(r),workers,seasonName).assignments;
  },
  toolFactor(c,kind,working){EquipmentEngine.ensure(c);if(working<=0)return 1;const stock=Number(c.tools[kind]||0);const coverage=clamp(stock/working,0,1);return 1+c.equipmentConfig[kind].bonus*coverage;},
  workRegion(r,id,seasonName){
    const c=this.ensure(r),x=EXCEL_CIV_MODEL,terrain=EXCEL_REGION_MODEL.regions[id],tt=x.terrain[terrain.terreno];
    if(r.pop<=0)return;
    DemographyV119.advance(c,S.day);
    if(NutritionCohorts.active())NutritionCohorts.advance(c,S.day);
    const popStart=r.pop,foodStart=r.food,moraleBeforeDay=c.morale;
    const stockPlan=StockEngine.plan(id,this.ration(c),foodStart,seasonName);
    // V20.6: gli esploratori sono assenti come PERSONE. Il prototipo li ha già
    // rimossi da r.pop al momento della partenza; non vanno sottratti due volte.
    const moraleWork=clamp(.9+c.morale/500,.9,1.1);
    // Il numero di persone resta immutato, ma la loro capacità di
    // lavorare diminuisce durante la denutrizione prolungata.
    const theoreticalWork=this.theoreticalWorkers(c)*moraleWork;
    const work=this.workers(c)*moraleWork;
    const queuedDirect=S.directBreedingPlans?.[id]||null;
    const directReservation=queuedDirect&&DirectBreedingAttempt557.eligible(S,r,queuedDirect)?{species:queuedDirect}:null;
    // Prenotazione effettiva PRIMA del piano lavorativo: nessuna doppia
     // assegnazione ai ripari e alle normali mansioni.
     const emergency=EmergencyShelterEngine.step(r,c,terrain,seasonName,work);
     // La preparazione e lo smontaggio impegnano gli abitanti idonei prima della distribuzione dei mestieri.
     EquipmentEngine.ensure(c);
     const dismantleTarget=Math.min(c.shelterDismantleTarget||0,c.infrastructure.ripari||0);
     const dismantlePerPlace=TechnologyEngine.known('ripari-durevoli')?.14:.28;
     const eligibleCommonWork=Math.max(0,work-emergency.workUsed);
     const commonWork=Math.min(eligibleCommonWork,dismantleTarget*dismantlePerPlace);
     const plan=WorkEngine.plan(r,c,Math.max(0,eligibleCommonWork-commonWork),seasonName,directReservation),shares={...plan.assignments};
    if(queuedDirect){
      if(!S.directBreedingPlans||typeof S.directBreedingPlans!=='object')S.directBreedingPlans={};
      delete S.directBreedingPlans[id];
      if(plan.directReserved>=DirectBreedingAttempt557.workCost-1e-9){
        const outcome=DirectBreedingAttempt557.attempt(S,r,queuedDirect);
        if(!outcome.invalid)note(outcome.ok?'successo':'avviso',outcome.ok?'Avvicinamento diretto riuscito':'Avvicinamento diretto fallito',outcome.text,id);
      }else note('avviso','Avvicinamento rinviato','Lavoro disponibile nelle coorti autorizzate insufficiente: nessun materiale consumato.',id);
    }
    // I materiali vengono recuperati con lavoro collettivo riservato, non con la quota Artigianato.
    const dismantling=EquipmentEngine.dismantleShelters(r,c,commonWork);
    const predatorWork=PredatorIncidentEngine.applyWork(c,shares);
    const used=Object.values(shares).reduce((a,b)=>a+b,0)+(plan.directReserved||0)+emergency.workUsed+dismantling.workUsed;
    const equipment=EquipmentEngine.prepare(c,shares);
    const tool=k=>equipment.mult[k]??1;
    const hunt=FaunaEngine.hunt(r,effectiveHunt(id),(shares.caccia||0)*tool('caccia'));
    for(const [species,captures] of Object.entries(hunt.bySpecies||{}))if(captures>0){
      SpeciesExperience.hunt(species,captures);
      const lastSeen=r.faunaSightings?.last?.[species]?.day||0;
      if(!['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[species])||S.day-lastSeen>=18)
        FaunaKnowledgeV138.record(r,id,species,'avvistamento','caccia');
    }
    const herdPlan=LivestockEngine.prepare(r,c,shares.allevamento||0,tool('allevamento'));
    const fish=FishingEngine.harvest(r,id,(shares.pesca||0),tool('pesca'),c.skills?.pesca,seasonName==='Inverno'?.5:1);
    const gathering=RaccoltaEngine.collect(r,c,shares.raccolta||0,tool('raccolta'),seasonName);
    const foodGather=gathering.production.commestibile;
    const forageGather=gathering.production.foraggio;
    const woodGather=gathering.production.legname;
    const medicineGather=gathering.production.medicinali;
    const extracted=EconomicVBA.priority(effectiveExtraction(id).materiali)>0?(shares.estrazione||0)*tool('estrazione')*tt.materiali*tt.accessibilita*.18:0;
    // VBA modAgricoltura v18.2: accumulo giornaliero, maturazione e
    // chiusura del ciclo nella stagione di raccolto anche a resa nulla.
    const farming=AgricultureEngine.step(c,terrain,seasonName,
      S.unlocked.coltivazione?(shares.coltivazione||0):0,tool('coltivazione'),
      EXCEL_REGION_MODEL.climateMultiplier[terrain.clima]??1);
    const harvest=farming.harvest;
    // modAllevamento: pascolo → foraggio stock → ciclo erbivori → macellazioni.
    r.forage+=forageGather;
    const livestockEarly=LivestockEngine.beforeHumans(r,c,herdPlan,forageGather,
      Math.max(0,stockPlan.accessibleStart+foodGather+hunt.food+fish+harvest));
    let newMaterials=extracted+hunt.materials+livestockEarly.materials;
    r.material=Math.max(0,r.material+newMaterials);
     r.animalMaterial=Math.min(r.material,Math.max(0,r.animalMaterial||0)+Math.max(0,hunt.materials)+Math.max(0,livestockEarly.materials));
    r.wood+=woodGather;r.medicinal+=medicineGather;
    const health=HealthEngine.step(r);
    // modEconomia: usura/bonus attrezzature e produzione simultanea di 8 categorie
    // e 3 infrastrutture, rispettando priorità, lotti e disponibilità materiali.
    const infrastructureBefore=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,Number(c.infrastructure[k])||0]));
    ClothingEngine.wear(c);
    EquipmentEngine.wearHousing(c);
    const shelterAfterWear=Math.max(0,Number(c.infrastructure?.ripari)||0);
    const shelterWearToday=Math.max(0,(Number(infrastructureBefore.ripari)||0)-shelterAfterWear);
    const rudimentaryBeforeCraft=Math.max(0,Number(c.clothing?.rudimentary)||0);
    const experiments=TechnologyEngine.experiment(r,c,shares);
    equipment.target.artigianato=Math.max(0,(equipment.target.artigianato||0)-experiments.workUsed);
    const craft=EquipmentEngine.craft(r,c,shares,equipment,herdPlan.containmentLoad);
    craft.dismantling=dismantling;
    const clothing={...craft.clothing,distribution:null};
    const discovery=ClothingDiscovery.step({animalGained:Math.max(0,hunt.materials)+Math.max(0,livestockEarly.materials),
      roughProduced:craft.clothing.kind==='rudimentary'?craft.clothing.produced:0,
      sewnProduced:craft.clothing.kind==='sewn'?craft.clothing.produced:0});
    // La scoperta e' applicata una sola volta da TechnologyEngine.experiment.
    if(craft.infrastructureWork?.ripari>0)TechnologyEngine.progress('prime-abitazioni',Math.min(.5,craft.infrastructureWork.ripari*.04));
    // Storico delle attivita' realmente eseguite, non stime a partire dalle scorte.
    // Idempotenza per alba e insediamento; stato persistente nel salvataggio della comunita'.
    if(!c.technologyExperience||typeof c.technologyExperience!=='object')c.technologyExperience={};
    const hx=c.technologyExperience;
    if(hx.lastDayRecorded!==S.day){
      const add=(key,value)=>{hx[key]=Math.max(0,Number(hx[key])||0)+Math.max(0,Number(value)||0);};
      const rough=Math.max(0,(Number(c.clothing?.rudimentary)||0)-rudimentaryBeforeCraft);
      const built=Math.max(0,(Number(c.infrastructure?.ripari)||0)-shelterAfterWear);
      const dismantled=Math.max(0,Number(dismantling.removed)||0);
      const recovered=Math.max(0,Number(dismantling.wood)||0)+Math.max(0,Number(dismantling.material)||0);
      add('animalRecovered',Math.max(0,Number(hunt.materials)||0)+Math.max(0,Number(livestockEarly.materials)||0));
      add('roughProduced',rough);
      add('roughDays',rough>1e-9?1:0);
      add('shelterBuilt',built);
      add('shelterWork',Math.max(0,Number(craft.infrastructureWork?.ripari)||0));
      add('shelterWear',shelterWearToday);
      add('shelterDismantled',dismantled);
      add('dismantleDays',dismantled>1e-9?1:0);
      add('recoveredMaterials',recovered);
      add('recoveryDays',recovered>1e-9?1:0);
      // La misura cumulativa dell'usura richiede uno snapshot immediatamente prima di wearHousing.
      // Non dedurre usura da costruzioni o smontaggi effettuati nello stesso giorno.
      add('shelterOccupiedDays',r.pop>0&&(Number(c.infrastructure?.ripari)||0)>0?1:0);
      hx.lastDayRecorded=S.day;
    }
    const madeTools=craft.production,construction=craft.construction;
    const foodAvailable=Math.max(0,foodStart+foodGather+hunt.food+fish+harvest+livestockEarly.food);
    const need=this.ration(c);
    const freshlyProduced=Math.max(0,foodAvailable-foodStart);
    const desired=need*RationPolicy.factor();
    // Consuma prima il cibo ordinario; solo le politiche già autorizzate
    // consentono di intaccare la riserva se la razione scelta non è coperta.
    const ordinaryAvailable=Math.max(0,foodAvailable-stockPlan.protectedStart);
    const edibleNow=Math.min(foodAvailable,ordinaryAvailable+(stockPlan.canSpend?stockPlan.protectedStart:0));
    const consumed=Math.min(edibleNow,desired),distribution=FoodDistributionEngine.plan(c,consumed,plan.cohorts?{cohorts:plan.cohorts.map(g=>({...g,jobs:{...g.jobs,caccia:(g.jobs.caccia||0)*(plan.assignments.caccia>0?clamp((shares.caccia||0)/plan.assignments.caccia,0,1):0)}}))}:plan),
      foodFactor=need?clamp(distribution.consumed/need,0,1):1;
    const reserveUsed=Math.max(0,consumed-ordinaryAvailable);
    const protectedAfterMeals=Math.max(0,stockPlan.protectedStart-reserveUsed);
    const reserveBlocked=desired>consumed+1e-6&&protectedAfterMeals>1e-6;
    const shortageBecauseReserve=reserveBlocked?Math.min(desired-consumed,protectedAfterMeals):0;
    const rationShortfall=consumed+1e-6<desired;
    // Demografia a sei fasce: nascite nella prima coorte, sopravvivenza e
    // passaggio d'età senza convertire gli anziani in adulti generici.
    // Le nascite dipendono dalle donne in età fertile effettivamente presenti
    // e dalla presenza di uomini in età riproduttiva nel campo.
    // Il morale e la disponibilità alimentare agiscono come nella v1.19;
    // non inseriamo moltiplicatori occulti per la singola istituzione.
    const births=FoodDistributionEngine.fedBirths(c,distribution)/x.yearDays
      *(NutritionCohorts.active()?NutritionCohorts.fertilityFactor(c):HungerEngine.fertilityFactor(c))*clamp(.95+c.morale/1000,.95,1.05);
    const housingCoverage=popStart?clamp(c.infrastructure.abitazioni/popStart,0,1):1;
    const cold=ColdExposureEngine.step(c,terrain,seasonName,popStart);
    // Il deficit della singola alba aggiorna uno stato persistente:
    // pochi giorni senza cibo non producono più stragi istantanee.
    const hungerState=NutritionCohorts.active()?NutritionCohorts.step(c,distribution):HungerEngine.step(c,distribution.ratios);
    const cycle=DemographyV119.applyVitalCycle(c,{births,hungerRatesByBand:hungerState.risks,
      hungerRate:0,hungerRatesBySexMonth:hungerState.risksBySexMonth||null,exposureRate:cold.rate,exposureRatesBySexMonth:ClothingEngine.distribution(c,cold.rate).rates,regionId:id});
    // FIX31: ledger causale atomico rispetto al ciclo vitale.
    // Il motore delle coorti determina gli esiti; civ.last serve solo alla UI.
    if(cycle.births>0)DemographySeasonEngine.recordBirth(cycle.births,r.id);
    if(cycle.natural>0)DemographySeasonEngine.recordDeath('natural',cycle.natural,r.id);
    if(cycle.hunger>0)DemographySeasonEngine.recordDeath('hunger',cycle.hunger,r.id);
    if(cycle.exposure>0)DemographySeasonEngine.recordDeath('exposure',cycle.exposure,r.id);
    const hunger=cycle.hunger,exposure=cycle.exposure;
    r.pop=DemographyV119.total(c);
    // Stoccaggio combinato del VBA, quota non protetta deperisce 3x.
    // Carnivori/onnivori allevati mangiano dalle scorte DOPO gli umani.
    const livestockLate=LivestockEngine.afterHumans(r,c,herdPlan,Math.max(0,foodAvailable-consumed-protectedAfterMeals));
    const foodBeforeDecay=Math.max(0,foodAvailable-consumed-livestockLate.animalConsumed+livestockLate.food);
    // Solo il surplus effettivo di questa alba può alimentare la riserva.
    // Il cibo iniziale non viene mai congelato per una nuova scelta di politica.
    const surplusProduced=Math.max(0,freshlyProduced+Math.max(0,livestockLate.food||0)-consumed-Math.max(0,livestockLate.animalConsumed||0));
    const reserveAdded=stockPlan.canAccumulate?Math.min(Math.max(0,stockPlan.target-protectedAfterMeals),
      Math.max(0,foodBeforeDecay-protectedAfterMeals),surplusProduced):0;
    const reserveBeforeDecay=Math.min(foodBeforeDecay,protectedAfterMeals+reserveAdded);
    const protectedRatio=(foodBeforeDecay+r.forage)>0?clamp(c.infrastructure.stoccaggio/(foodBeforeDecay+r.forage),0,1):1;
    const foodDecay=foodBeforeDecay*x.foodDecay*(protectedRatio+(1-protectedRatio)*x.uncoveredDecayFactor);
    const forageDecay=r.forage*x.forageDecay*(protectedRatio+(1-protectedRatio)*x.uncoveredDecayFactor);
    r.food=Math.max(0,foodBeforeDecay-foodDecay);r.forage=Math.max(0,r.forage-forageDecay);
    r.protectedFood=Math.min(r.food,foodBeforeDecay>0?reserveBeforeDecay*(r.food/foodBeforeDecay):0);
    // Equilibrio del Morale v20.2/v20.5 dal foglio Calcoli, con progresso/eventi gestiti altrove.
    const stockDays=need>0?stockPlan.accessibleStart/need:9999;
    const critical=housingCoverage<.5||stockDays<3;
    const foodImpact=foodFactor>=.999999?8:foodFactor>=.9?3:foodFactor>=.75?-5:-15;
    const stockImpact=stockDays>=30?3:stockDays>=7?0:stockDays>=3?-2:-5;
    const housingImpact=clamp((clamp(housingCoverage,0,1.25)-1)*8,-8,2);
    const idleRatio=work?Math.max(0,work-used)/work:0;
    const idleImpact=critical&&idleRatio>=.15?-2:critical&&idleRatio>=.05?-1:0;
    const deathImpact=clamp(-(hunger*.5+exposure*.25),-3,0);
    const equilibrium=clamp(50+foodImpact+stockImpact+housingImpact+idleImpact,0,100);
    c.morale=clamp(c.morale+(equilibrium-c.morale)*.005+deathImpact,0,100);
    const firstProjects=EquipmentEngine.infra.reduce((n,k)=>n+(infrastructureBefore[k]<=0&&(Number(c.infrastructure[k])||0)>0?1:0),0);
    const herdCaretakers=Math.max(0,Number(herdPlan.care?.used)||0);
    const herdPracticed=Object.entries(herdPlan.species||{}).reduce((n,[name,v])=>{
      const h=c.herds[name],assigned=Math.max(0,Number(herdPlan.care?.details?.[name]?.assigned)||0);
      const practiced=h?.count>0?clamp(Number(herdPlan.care?.details?.[name]?.care)||0,0,1):0;
      return n+assigned*practiced;
    },0);
    // Missioni dell'insediamento ancora attive all'inizio del giorno.
    // Viaggio/ritorno = esposizione che mantiene la competenza;
    // ricerca senza ritardi = pratica produttiva che la fa crescere.
    // I 3 esploratori restano 3 adulti fuori dal campo (non 2,7 persone).
    const expeditionDuty=explorationDutyForRegion(id);
    const skillsResult=SkillsEngine.update(c,{day:S.day,morale:moraleBeforeDay,work,workers:shares,
      // L'esperienza produttiva resta sulla spedizione fino al ritorno.
      explorers:expeditionDuty.travellingWorkers,explorationResearchWorkers:0,
      growthActive:farming.active?1:0,gatherPotential:gathering.capacity,
      gatherActual:foodGather+forageGather+woodGather+medicineGather,
      huntPotential:hunt.potential,huntTheoretical:hunt.theoretical,fishActual:fish,
      extractPotential:(shares.estrazione||0)*tool('estrazione')*tt.materiali*tt.accessibilita*.18,
      extractActual:extracted,herdCaretakers,herdPracticed,firstProjects});
    c.last={work,theoreticalWork,hungerWorkFactor:theoreticalWork>0?clamp(work/theoreticalWork,0,1):1,
      availableAdults:c.adults,availableYoung:c.young,foodRequired:need,foodConsumed:consumed,foodFactor,
      rationPolicy:RationPolicy.current(),rationTarget:desired,rationShortfall,rationVoluntary:RationPolicy.factor()<1,
      foodDistribution:{rule:distribution.rule,sharedFloor:distribution.sharedFloor,needs:distribution.needs,received:distribution.received,ratios:distribution.ratios,ratiosBySex:distribution.ratiosBySex||null,hunterNeed:distribution.hunterNeed||0,hunterReceived:distribution.hunterReceived||0,hunterPeople:distribution.hunterPeople||0},
      hungerDebt:[...hungerState.debt],hungerRisks:[...hungerState.risks],hungerStages:[...hungerState.stages],
      fertilityFromHunger:NutritionCohorts.active()?NutritionCohorts.fertilityFactor(c):HungerEngine.fertilityFactor(c),
      stockPolicy:stockPlan.policy,stockTarget:stockPlan.target,stockProtectedStart:stockPlan.protectedStart,
      stockAccessibleStart:stockPlan.accessibleStart,stockFresh:freshlyProduced,stockRestricted:reserveBlocked,
      stockReserveUsed:reserveUsed,stockReserveAdded:reserveAdded,stockReserveDecay:reserveBeforeDecay-r.protectedFood,
      stockShortageBecauseReserve:shortageBecauseReserve,stockProtectedEnd:r.protectedFood,
      stockHumanWithdrawal:Math.max(0,consumed-freshlyProduced),
      youngBirths:cycle.births,naturalDeaths:cycle.natural,hungerDeaths:hunger,exposureDeaths:exposure,ageBands:DemographyV119.summary(c),
      foodDecay,forageDecay,clothing,health,injured:HealthEngine.totals(c),medicalStock:r.medicinal,hunted:hunt.kills,harvested:foodGather,huntFood:hunt.food,workByActivity:{...shares,smontaggio:dismantling.workUsed,sperimentazione:experiments.workUsed,avvicinamentoDiretto:plan.directReserved||0},predatorWorkLost:predatorWork.loss,unusedWork:Math.max(0,work-used),
      coldExposure:{...cold},emergencyShelters:emergency,experimentation:experiments,fish,extracted,extractionByType:{materiali:extracted},huntBySpecies:hunt.bySpecies||{},lastAlba:S.day,toolProduction:madeTools,construction,housingCoverage,skills:skillsResult,equipment:{...craft,coverage:equipment.coverage,multiplier:equipment.mult},
      farming:{...farming,name:c.crop.name,days:c.crop.days,potential:c.crop.potential},
      workPlan:{initial:plan.first,planned:{...plan.assignments},priorities:{...plan.priorities},eligible:{...plan.eligible},unassigned:plan.unused,cohorts:plan.cohorts||[]},
      harvestByType:{...gathering.production},gatheringCapacity:gathering.capacity,
      gatheringUnused:gathering.unused,harvestAllocation:gathering.allocation,
      livestock:{contained:Object.values(c.herds).reduce((s,h)=>s+h.count,0),
        shepherds:herdPlan.care.used,forageNeed:herdPlan.forageNeed,
        forageTarget:herdPlan.target,pasture:herdPlan.pasture,fromStock:livestockEarly.consumedForage,
        foodProduced:livestockEarly.vegetal+livestockLate.food,
        meatProduced:livestockEarly.food-livestockEarly.vegetal,
        managedSlaughter:livestockEarly.managed,emergencySlaughter:livestockEarly.emergency,
        escaped:livestockLate.escaped,births:livestockLate.births,
        naturalDeaths:livestockLate.naturalDeaths,hungerDeaths:livestockLate.hungerDeaths,
        containmentCoverage:livestockLate.coverage}};
    return c.last;
  },
  syncGlobalMorale(){
    const local=this.worldMorale(),external=Number(S.morale);
    if(!Number.isFinite(external)||Math.abs(local-external)<.00001)return;
    const delta=external-local;
    for(const r of Object.values(S.regions))if(r.pop>0){const c=this.ensure(r);c.morale=clamp(c.morale+delta,0,100);}
  },
  worldMorale(){let weighted=0,total=0;for(const r of Object.values(S.regions))if(r.pop>0){const c=this.ensure(r);weighted+=r.pop*c.morale;total+=r.pop;}return total?clamp(weighted/total,0,100):S.morale;}
};

const ACTIVE=[['raccolta','Raccolta','❧'],['caccia','Caccia','⌁'],['artigianato','Artigianato','⚒']];
const ACTIVITIES={raccolta:['Raccolta','❧'],caccia:['Caccia','⌁'],artigianato:['Artigianato','⚒'],coltivazione:['Coltivazione','♧'],pesca:['Pesca','≋'],allevamento:['Allevamento','♞'],estrazione:['Estrazione','⛏']};
const GOODS={commestibile:'Commestibile',foraggio:'Foraggio',legname:'Legname',medicinali:'Medicinali'};
const POLICY=[['libero','Consumare liberamente'],['stagionale','Mantenere una riserva stagionale'],['inverno','Conservare per l’inverno'],['emergenza','Proteggere una riserva d’emergenza']];
/* v1.20 — le scorte protette SONO le scorte esistenti, non inventari duplicati.
 * Solo il giocatore modifica/sblocca le direttive. Il deterioramento resta invariato. */
/* v1.51 — La scelta narrativa determina l'obiettivo di razione; la fame reale
 * continua a usare le sei fasce e il debito fisiologico già esistente. */
