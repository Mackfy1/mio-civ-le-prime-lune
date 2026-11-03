const WorkEngine={
  plan(region,c,workers,seasonName,reservation=null){
    const raw=effectivePriorities(region.id)||{},p={},active={};
    const eco=RegionEngine.ensure(region,region.id),fauna=FaunaEngine.ensure(region,region.id);
    const terrain=EXCEL_CIV_MODEL.terrain[EXCEL_REGION_MODEL.regions[region.id].terreno];
    for(const k of WORK_NAMES){
      p[k]=EconomicVBA.priority(raw[k]);
      if(k==='raccolta')active[k]=Object.values(effectiveHarvest(region.id)).some(v=>EconomicVBA.priority(v)>0);
      else if(k==='estrazione'){const pref=effectiveExtraction(region.id),salt=RegionEngine.ensure(region,region.id).deposits?.sale;active[k]=EconomicVBA.priority(pref.materiali)>0||!!(salt?.scoperto&&salt.stock>0&&salt.accessibilita>0&&salt.kind!=='brine'&&EconomicVBA.priority(pref.sale)>0);}
      else if(k==='coltivazione')active[k]=(rPopHasFields(region)&&['Primavera','Estate','Autunno'].includes(seasonName)&&(!S.experimentalCarePolicy||S.experimentalCarePolicy.mode==='regular'||TechnologyEngine.known('coltivazione-semplice')));
      else if(k==='pesca')active[k]=(terrain?.pesca||0)>0;
      else active[k]=true;
    }
    // v1.18: un'attività indisponibile non trattiene una quota di lavoro.
    // Il surplus di cura delle mandrie è ripartito fra le attività abilitate,
    // senza favorire in automatico la produzione alimentare.
    if(!LivestockEngine.active(c))active.allevamento=false;
     // Le proibizioni culturali sono più forti delle priorità numeriche.
     for(const k of WORK_NAMES)if(WorkCustom.rule(k)==='nessuno')active[k]=false;
     const base=EconomicVBA.shares(p,active);
     const groups=WorkCohorts.groups(c,workers);
     // Capacità riservata PRIMA di qualsiasi ripartizione produttiva.
     // Usa le stesse coorti e le consuetudini dell'allevamento; nessun lavoratore duplicato.
     let directReserved=0;
     if(reservation?.species){
       for(const g of groups){
         if(!WorkCustom.allows('allevamento',g.sex))continue;
         const take=Math.min(g.capacity,Math.max(0,DirectBreedingAttempt557.workCost-directReserved));
         if(take>0){g.capacity-=take;g.jobs.avvicinamentoDiretto=take;directReserved+=take;}
         if(directReserved>=DirectBreedingAttempt557.workCost-1e-9)break;
       }
       // Nessuna riserva parziale: in tal caso il tentativo resta non eseguito.
       if(directReserved<DirectBreedingAttempt557.workCost-1e-9){
         for(const g of groups){g.capacity+=g.jobs.avvicinamentoDiretto||0;delete g.jobs.avvicinamentoDiretto;}
         directReserved=0;
       }
       workers=Math.max(0,workers-directReserved);
     }
     const restricted=directReserved>0||WORK_NAMES.some(k=>active[k]&&p[k]>0&&WorkCustom.rule(k)!=='tutti');
     if(restricted){
       WorkCohorts.assign(groups,active,p);
       let totals=WorkCohorts.totals(groups);
       if(totals.allevamento>0){
         const care=LivestockEngine.allocateCare(c,workers,totals.allevamento,1);
         WorkCohorts.rebalanceHerd(groups,active,p,Math.min(totals.allevamento,Math.max(0,care.used)));
         totals=WorkCohorts.totals(groups);
       }
       if(rPopHasFields(region)&&!S.unlocked?.coltivazione){
         TerritorialCropLabor.rebalanceGroups(groups,active,p,TerritorialCropLabor.demand(region,seasonName));
         totals=WorkCohorts.totals(groups);
       }
       const used=Object.values(totals).reduce((a,v)=>a+v,0);
       return {assignments:totals,first:Object.fromEntries(WORK_NAMES.map(k=>[k,workers*(base[k]||0)])),
         eligible:Object.fromEntries(WORK_NAMES.map(k=>[k,active[k]&&p[k]>0])),priorities:p,
         available:workers,unused:Math.max(0,workers-used),directReserved,cohorts:WorkCohorts.snapshot(groups)};
     }
    const qs={...base};
    if(qs.allevamento>0&&workers>0){
      const care=LivestockEngine.allocateCare(c,workers,workers*qs.allevamento,1);
      const realShare=Math.min(qs.allevamento,Math.max(0,care.used/workers));
      const excess=Math.max(0,qs.allevamento-realShare);
      qs.allevamento=realShare;
      if(excess>0){
        const recipients=WORK_NAMES.filter(k=>k!=='allevamento'&&active[k]&&p[k]>0);
        const totalWeight=recipients.reduce((sum,k)=>sum+EconomicVBA.weight(p[k]),0);
        if(totalWeight>0)for(const k of recipients)qs[k]+=excess*EconomicVBA.weight(p[k])/totalWeight;
      }
    }
    // Limita la Coltivazione al fabbisogno dei campi effettivamente seminati.
    // Redistribuisci prima della simulazione, evitando lavoro fantasma.
    if(rPopHasFields(region)&&!S.unlocked?.coltivazione&&workers>0){
      const demand=TerritorialCropLabor.demand(region,seasonName);
      const wanted=workers*(qs.coltivazione||0),excess=Math.max(0,wanted-demand);
      if(excess>1e-9){
        qs.coltivazione=Math.min(wanted,demand)/workers;
        const recipients=WORK_NAMES.filter(k=>k!=='coltivazione'&&active[k]&&p[k]>0);
        const totalWeight=recipients.reduce((n,k)=>n+EconomicVBA.weight(p[k]),0);
        if(totalWeight>0)for(const k of recipients)qs[k]+=(excess/workers)*EconomicVBA.weight(p[k])/totalWeight;
      }
    }
    const assignments=Object.fromEntries(WORK_NAMES.map(k=>[k,Math.max(0,workers*(qs[k]||0))]));
    const used=Object.values(assignments).reduce((a,b)=>a+b,0);
    const unused=Math.max(0,workers-used);
     // Nessuna limitazione: disaggregazione puramente informativa, senza
     // alterare le formule del lavoro già verificate dalla v1.59.
     if(workers>0)for(const g of groups)for(const k of WORK_NAMES)
       if(assignments[k]>0)g.jobs[k]=assignments[k]*g.capacity/workers;
     return {assignments,cohorts:WorkCohorts.snapshot(groups),first:Object.fromEntries(WORK_NAMES.map(k=>[k,workers*(base[k]||0)])),
      eligible:Object.fromEntries(WORK_NAMES.map(k=>[k,active[k]&&p[k]>0])),priorities:p,
      available:workers,unused,directReserved};
  }
};
const ClayEngine={
 terrainBase:{Palude:.48,Prateria:.36,Pianura:.46,Fondovalle:.52,Collina:.30,Foresta:.27,Savana:.24,Steppa:.25,Altopiano:.20,Costa:.32,Deserto:.14,Montagna:.07,Roccioso:.03},
 accessibilityBase:{Prateria:.95,Pianura:1,Fondovalle:.92,Costa:.82,Steppa:.85,Savana:.82,Deserto:.72,Collina:.67,Altopiano:.60,Foresta:.55,Palude:.55,Montagna:.32,Roccioso:.20},
 climateModifier:{Tropicale:.02,Umido:.02,Temperato:0,Freddo:0,Arido:-.015,Artico:-.04},
 potential(d){const terrain=this.terrainBase[d?.terreno]??.18,water=clamp(Number(d?.acqueInterne)||0,0,100),waterBonus=Math.pow(water/100,.85)*.20,rain=clamp(Number(d?.piovosita)||0,0,100),rainMod=(rain-50)*.0008,fert=clamp(Number(d?.fertilita)||0,0,100),fertMod=clamp((fert-30)/70,0,1)*.07,climate=this.climateModifier[d?.clima]??0,floor=d?.terreno==='Roccioso'?.01:.03;return clamp(terrain+waterBonus+rainMod+fertMod+climate,floor,.95);},
 accessibility(d){const base=this.accessibilityBase[d?.terreno]??.60,territorial=clamp(Number(d?.risorseTerritoriali?.accessibilita)||1,.2,1.5);return clamp(base*territorial,.20,1);},
 label(v){return v<.12?'Trascurabile':v<.28?'Scarso':v<.50?'Moderato':v<.72?'Abbondante':'Molto abbondante';},
 known(r,d){return Boolean(r&&d&&Number(r.knowledge?.territorio?.level||0)>=1&&this.potential(d)>=.12);},
 ensure(r){if(!Number.isFinite(Number(r.clay)))r.clay=0;r.clay=Math.max(0,Number(r.clay)||0);if(!r.clayHistory)r.clayHistory={extracted:0,used:0,usedBy:{construction:0,pottery:0,furnaces:0,metallurgy:0,hydraulics:0}};return r.clayHistory;},
 extract(r,d,work,toolFactor=1){const h=this.ensure(r),amount=Math.max(0,Number(work)||0)*Math.max(0,Number(toolFactor)||0)*this.potential(d)*this.accessibility(d)*.35;r.clay+=amount;h.extracted+=amount;return amount;}
};
const StoneEngine={
 terrainBase:{Roccioso:.90,Montagna:.82,Altopiano:.65,Collina:.55,Costa:.45,Deserto:.40,Steppa:.30,Savana:.25,Foresta:.25,Prateria:.20,Pianura:.15,Fondovalle:.12,Palude:.05},
 accessibilityBase:{Roccioso:.50,Montagna:.35,Altopiano:.60,Collina:.72,Costa:.70,Deserto:.75,Steppa:.85,Savana:.80,Foresta:.55,Prateria:.90,Pianura:1,Fondovalle:.90,Palude:.30},
 potential(d){const terrain=this.terrainBase[d?.terreno]??.20,materials=clamp(Number(d?.risorseTerritoriali?.materiali)||0,0,1);return clamp(terrain*.75+materials*.25,.02,.95);},
 accessibility(d){const terrain=this.accessibilityBase[d?.terreno]??.60,regional=clamp(Number(d?.risorseTerritoriali?.accessibilita)||1,.2,1.5);return clamp(terrain*regional,.15,1);},
 label(v){return v<.12?'Trascurabile':v<.30?'Scarso':v<.55?'Moderato':v<.78?'Abbondante':'Molto abbondante';},
 known(r,d){return Boolean(r&&d&&Number(r.knowledge?.territorio?.level||0)>=1&&this.potential(d)>=.12);},
 ensure(r){if(!Number.isFinite(Number(r.stone)))r.stone=0;r.stone=Math.max(0,Number(r.stone)||0);if(!r.stoneHistory)r.stoneHistory={extracted:0,used:0,usedBy:{housing:0,storage:0,containment:0,productive:0,hydraulics:0}};for(const k of ['housing','storage','containment','productive','hydraulics'])r.stoneHistory.usedBy[k]=Math.max(0,Number(r.stoneHistory.usedBy[k])||0);return r.stoneHistory;},
 extract(r,d,work,toolFactor=1){const h=this.ensure(r),amount=Math.max(0,Number(work)||0)*Math.max(0,Number(toolFactor)||0)*this.potential(d)*this.accessibility(d)*.18;r.stone+=amount;h.extracted+=amount;return amount;}
};
const InfrastructureTechniqueEngine={
 techniques:['elementary','rawEarth','standardizedEarthBrick','stone'],
 ensure(c){if(!c.infrastructureByTechnique)c.infrastructureByTechnique={housing:{elementary:Number(c.infrastructure?.abitazioni)||0,rawEarth:0,standardizedEarthBrick:0,stone:0},storage:{elementary:Number(c.infrastructure?.stoccaggio)||0,rawEarth:0,standardizedEarthBrick:0,stone:0},containment:{elementary:Number(c.infrastructure?.contenimento)||0,stone:0},productive:{elementary:0,rawEarth:0,standardizedEarthBrick:0,stone:0}};if(!c.storageSpecialization)c.storageSpecialization={grain:0};this.sync(c);return c.infrastructureByTechnique;},
 sum(row){return Object.values(row||{}).reduce((n,v)=>n+Math.max(0,Number(v)||0),0);},
 sync(c){const x=c.infrastructureByTechnique;if(!x)return;c.infrastructure.abitazioni=this.sum(x.housing);c.infrastructure.stoccaggio=this.sum(x.storage);c.infrastructure.contenimento=this.sum(x.containment);c.storageSpecialization.grain=clamp(Number(c.storageSpecialization.grain)||0,0,c.infrastructure.stoccaggio);},
 add(c,{type,technique,capacity}={}){this.ensure(c);if(!c.infrastructureByTechnique[type]||!Object.hasOwn(c.infrastructureByTechnique[type],technique))return false;capacity=Math.max(0,Number(capacity)||0);c.infrastructureByTechnique[type][technique]+=capacity;this.sync(c);return true;},
 convert(c,{type,from,to,capacity}={}){this.ensure(c);const row=c.infrastructureByTechnique[type];if(!row||!Object.hasOwn(row,from)||!Object.hasOwn(row,to))return 0;const moved=Math.min(Math.max(0,Number(capacity)||0),Math.max(0,Number(row[from])||0));row[from]-=moved;row[to]+=moved;this.sync(c);return moved;},
 setGrain(c,capacity){this.ensure(c);c.storageSpecialization.grain=clamp(Number(capacity)||0,0,c.infrastructure.stoccaggio);return c.storageSpecialization.grain;}
};
/* Depositi dedicati — capacità domestica minima, nessun doppio conteggio.
   La capacità costruita rimane contabilizzata per tecnica; solo la tecnologia
   Depositi dedicati la rende sistemicamente utilizzabile. */
const InfrastructureTerritorialWear={
 step(c,inhabited){
  if(!c?.infrastructure)return;
  InfrastructureTechniqueEngine.ensure(c);
  const rate=inhabited?.0005:.002;
  for(const [type,key] of [['storage','stoccaggio'],['containment','contenimento'],['productive',null]]){
   const row=c.infrastructureByTechnique?.[type];
   if(!row)continue;
   for(const technique of Object.keys(row))row[technique]=Math.max(0,(Number(row[technique])||0)*(1-rate));
  }
  InfrastructureTechniqueEngine.sync(c);
 }
};
const DedicatedStorageEngine={
 // Piccolo stoccaggio domestico, dimensionato sulla popolazione reale.
 // I depositi costruiti sostituiscono (non sommano) questa capacità.
 basicCapacity(c){const population=Array.isArray(c?.ageMonths)?c.ageMonths.reduce((n,v)=>n+Math.max(0,Number(v)||0),0):Math.max(0,(Number(c?.young)||0)+(Number(c?.adults)||0));return population>0?Math.max(2,population*.25):0;},
 unlocked(){return TechnologyEngine.known('depositi-dedicati');},
 capacity(c){const domestic=this.basicCapacity(c),built=Math.max(0,Number(c?.infrastructure?.stoccaggio)||0);return domestic<=0?0:(this.unlocked()?Math.max(domestic,built):domestic);},
 allocate(r,c){const cap=this.capacity(c),lots=FoodLotEngine.ensure(r),entries=[...lots].sort((a,b)=>{
   // Prima i semi effettivamente riservati: la capienza limitata
   // li protegge dal deperimento senza introdurre nuova capienza.
   const priority=x=>(x.category==='seedsGrains'&&x.speciesId&&(x.reserved||0)>1e-9)?0:(x.method==='fresh'?2:1);
   return priority(a)-priority(b)||a.createdDay-b.createdDay;
  });
  let free=cap;const allocation=new Map();
  for(const lot of entries){if(!(lot.category==='seedsGrains'&&lot.speciesId))continue;const taken=Math.min(Math.max(0,lot.reserved||0),free);allocation.set(lot,taken);free=Math.max(0,free-taken); }
  for(const lot of entries){const taken=Math.min(Math.max(0,lot.quantity-(allocation.get(lot)||0)),free);allocation.set(lot,(allocation.get(lot)||0)+taken);free=Math.max(0,free-taken);}
  const forage=Math.min(Math.max(0,Number(r.forage)||0),free);
  return {capacity:cap,food:cap-free,forage,protectedTotal:cap-free+forage,unprotectedFood:Math.max(0,lots.reduce((n,l)=>n+l.quantity,0)-(cap-free)),unprotectedForage:Math.max(0,(Number(r.forage)||0)-forage),lots:allocation};
 }
};
const RaccoltaEngine={
  collect(region,c,working,toolFactor,seasonName){
    const eco=RegionEngine.ensure(region,region.id);
    const avail={commestibile:eco.resources.commestibile.stock,foraggio:eco.resources.foraggio.stock,
      legname:eco.resources.legname.stock,medicinali:eco.resources.medicinale.stock};
    const seasonal=WORK_V033.seasonGather[seasonName]??1;
    const skill=clamp(c.skills?.raccolta||0,0,100);
    const capacity=Math.max(0,working)*WORK_V033.baseGatherEfficiency*(.5+skill/100)*seasonal*Math.max(0,toolFactor);
    const result=EconomicVBA.harvest(capacity,effectiveHarvest(region.id),avail);
    for(const [key,value] of Object.entries(result.production))if(value>0){
      const stockKey=key==='medicinali'?'medicinale':key;
      result.production[key]=RegionEngine.consume(region,stockKey,value);
    }
    return result;
  }
};

/* v0.36 — porting di modEconomia: PreparaAttrezzaturaGiorno,
   ProduciArtigianatoRegione e CalcolaLavoroNecessarioInfrastruttura.
   I valori iniziali corrispondono a modConfig e Civ Attrezzatura; i dati
   per-regione sono modificabili nel laboratorio tecnico. */
const ConstructionPlanningEngine={
 modifiers:{work:.90,material:.95,wood:.95,fibers:.95,clay:.92,stone:.95},
 active(){return Boolean(TechnologyEngine.known('progettazione-edilizia'));},
 apply(recipe){const r={...recipe};if(!this.active()||r.__planned)return r;const m=this.modifiers;r.workFactor=m.work;r.material=(r.material||0)*m.material;r.wood=(r.wood||0)*m.wood;r.fibers=(r.fibers||0)*m.fibers;r.clay=(r.clay||0)*m.clay;r.stone=(r.stone||0)*m.stone;r.__planned=true;return r;},
 savings(base,planned,capacity=1){const f=Math.max(0,Number(capacity)||0);return {work:Math.max(0,(base.work||0)-(planned.work||0))*f,material:Math.max(0,(base.material||0)-(planned.material||0))*f,wood:Math.max(0,(base.wood||0)-(planned.wood||0))*f,fibers:Math.max(0,(base.fibers||0)-(planned.fibers||0))*f,clay:Math.max(0,(base.clay||0)-(planned.clay||0))*f,stone:Math.max(0,(base.stone||0)-(planned.stone||0))*f};}
};
const ConstructionTechniqueEngine={
 recipes:{elementary:{},rawEarth:{housing:{workLot:12,capacityLot:10,clay:8,wood:2,fibers:1,material:1},storage:{workLot:12,capacityLot:20,clay:8,wood:2,fibers:1,material:1}},standardizedEarthBrick:{housing:{workLot:10,capacityLot:10,clay:7,wood:1.8,fibers:.9,material:.8},storage:{workLot:10,capacityLot:20,clay:7,wood:1.8,fibers:.9,material:.8}},stone:{housing:{workLot:14,capacityLot:10,stone:10,clay:1,wood:2,fibers:.5,material:0},storage:{workLot:12,capacityLot:20,stone:8,clay:.8,wood:1.5,fibers:.4,material:0},containment:{workLot:8,capacityLot:10,stone:6,clay:0,wood:0,fibers:0,material:1}}},
 typeForKey(k){return k==='abitazioni'?'housing':k==='stoccaggio'?'storage':k==='contenimento'?'containment':null;},
 cost(technique,type,cfg){const base=this.recipes[technique]?.[type]||{workLot:cfg.workLot,capacityLot:cfg.capacityLot,material:cfg.materialCost,wood:cfg.woodCost,fibers:0,clay:0,stone:0},r=ConstructionPlanningEngine.apply(base),wf=r.workFactor||1,realWorkLot=r.workLot*wf;return {technique,workLot:r.workLot,realWorkLot,workFactor:wf,capacityLot:r.capacityLot,costM:(r.material||0)/realWorkLot,costW:(r.wood||0)/realWorkLot,costF:(r.fibers||0)/realWorkLot,costC:(r.clay||0)/realWorkLot,costS:(r.stone||0)/realWorkLot,planned:Boolean(r.__planned),baseRecipe:base,plannedRecipe:r};},
 choose(r,key,cfg){const type=this.typeForKey(key),d=EXCEL_REGION_MODEL.regions[r.id],can=x=>(r.clay||0)>=x.costC*x.workLot&&(r.stone||0)>=x.costS*x.workLot&&(r.fibers||0)>=x.costF*x.workLot&&(r.wood||0)>=x.costW*x.workLot&&(r.material||0)>=x.costM*x.workLot,candidates=[];
    if(type&&TechnologyEngine.known('muratura-pietra')&&StoneEngine.known(r,d)){const x=this.cost('stone',type,cfg);if(can(x)){const local=StoneEngine.potential(d)*StoneEngine.accessibility(d),work=.8/(x.workLot/x.capacityLot);candidates.push({x,score:local*1.4+Math.min(1,(r.stone||0)/(x.costS*x.workLot))*1.2+work*.35});}}
    if(type&&['housing','storage'].includes(type)&&ClayEngine.known(r,d)&&TechnologyEngine.known('mattoni-crudi-standardizzati')){const x=this.cost('standardizedEarthBrick',type,cfg);if(can(x)){const local=ClayEngine.potential(d)*ClayEngine.accessibility(d),work=.8/(x.workLot/x.capacityLot);candidates.push({x,score:local*1.25+Math.min(1,(r.clay||0)/(x.costC*x.workLot))*1.1+work*.45});}}
    if(type&&['housing','storage'].includes(type)&&ClayEngine.known(r,d)&&TechnologyEngine.known('costruzione-terra-cruda')){const x=this.cost('rawEarth',type,cfg);if(can(x)){const local=ClayEngine.potential(d)*ClayEngine.accessibility(d),work=.8/(x.workLot/x.capacityLot);candidates.push({x,score:local+Math.min(1,(r.clay||0)/(x.costC*x.workLot))*.9+work*.3});}}
    if(candidates.length)return candidates.sort((a,b)=>b.score-a.score)[0].x;return this.cost('elementary',type,cfg);},
 baseConversion(type,from,to,capacity){capacity=Math.max(0,Number(capacity)||0);if(!['housing','storage'].includes(type))return null;const f=capacity/10;if(from==='elementary'&&to==='rawEarth')return {clay:6*f,wood:.8*f,fibers:.7*f,material:0,work:8*f};if(from==='rawEarth'&&to==='standardizedEarthBrick')return {clay:3*f,wood:0,fibers:.3*f,material:0,work:4*f};if(from==='elementary'&&to==='standardizedEarthBrick')return {clay:6.5*f,wood:.7*f,fibers:.8*f,material:.6*f,stone:0,work:7.5*f};if(to==='stone'&&from==='elementary')return {stone:8*f,wood:1*f,clay:.8*f,fibers:.3*f,material:0,work:11*f};if(to==='stone'&&from==='rawEarth')return {stone:7*f,wood:0,clay:.5*f,fibers:.2*f,material:0,work:10*f};if(to==='stone'&&from==='standardizedEarthBrick')return {stone:7*f,wood:0,clay:.3*f,fibers:.2*f,material:0,work:9*f};if(type==='containment'&&from==='elementary'&&to==='stone')return {stone:5*f,wood:0,clay:0,fibers:0,material:.5*f,work:6*f};return null;},
 conversion(type,from,to,capacity){const base=this.baseConversion(type,from,to,capacity);if(!base)return null;const planned=ConstructionPlanningEngine.apply({workLot:base.work,capacityLot:capacity,material:base.material||0,wood:base.wood||0,fibers:base.fibers||0,clay:base.clay||0,stone:base.stone||0});return {...base,work:planned.workLot*(planned.workFactor||1),material:planned.material,wood:planned.wood,fibers:planned.fibers,clay:planned.clay,stone:planned.stone,planned:Boolean(planned.__planned),baseCost:base};}
};
const EquipmentEngine={
  keys:['raccolta','coltivazione','caccia','pesca','allevamento','artigianato','esplorazione','estrazione'],
  infra:['ripari','abitazioni','consolidate','specializzate','stoccaggio','contenimento'],
  ensure(c){
    if(!c.tools)c.tools={};
    for(const k of this.keys)c.tools[k]=Math.max(0,Number(c.tools[k])||0);
    if(!c.craftGroupPriorities)c.craftGroupPriorities={equipment:1,clothing:0};
    for(const k of ['equipment','clothing'])c.craftGroupPriorities[k]=clamp(Math.round(Number(c.craftGroupPriorities[k])||0),0,4);
    // Le nuove macrocategorie ereditano la priorità storica delle
    // attrezzature nei salvataggi precedenti, evitando migrazioni distruttive.
    for(const k of ['ripari','abitazioni'])
      c.craftGroupPriorities[k]=clamp(Math.round(Number(c.craftGroupPriorities[k]??c.craftGroupPriorities.equipment)||0),0,4);
    if(!c.equipmentConfig)c.equipmentConfig={};
    for(const k of this.keys){
      const x=c.equipmentConfig[k]||{};
      c.equipmentConfig[k]={priority:Math.max(0,Number(x.priority??1)||0),wear:Math.max(0,Number(x.wear??.001)||0),
        materialCost:Math.max(0,Number(x.materialCost??1)||0),woodCost:Math.max(0,Number(x.woodCost??1)||0),bonus:Math.max(0,Number(x.bonus??.1)||0)};
    }
    if(!c.infrastructure)c.infrastructure={};if(!c.buildProgress)c.buildProgress={};
    if(!c.shelterRecovery||typeof c.shelterRecovery!=='object')c.shelterRecovery={wood:0,material:0};
    for(const key of ['wood','material'])c.shelterRecovery[key]=Math.max(0,Number(c.shelterRecovery[key])||0);
    c.shelterDismantleTarget=Math.max(0,Number(c.shelterDismantleTarget)||0);
    c.shelterConstructionSuspended=c.shelterConstructionSuspended===true;
    if(!c.infrastructureConfig)c.infrastructureConfig={};
    for(const [i,k] of this.infra.entries()){
      c.infrastructure[k]=Math.max(0,Number(c.infrastructure[k])||0);
      const d=EXCEL_CIV_MODEL.infrastructure[k],x=c.infrastructureConfig[k]||{};
      c.infrastructureConfig[k]={priority:Math.max(0,Number(x.priority??d.priority)||0),
        materialCost:Math.max(0,Number(x.materialCost??d.costMaterial)||0),woodCost:Math.max(0,Number(x.woodCost??d.costWood)||0),
        workLot:Math.max(.000001,Number(x.workLot??d.workLot)||d.workLot),capacityLot:Math.max(.000001,Number(x.capacityLot??d.capacityLot)||d.capacityLot)};
      const progress=Math.max(0,Number(c.buildProgress[k])||0);
      c.buildProgress[k]=progress%c.infrastructureConfig[k].workLot;
    }
    return c;
  },
  prepare(c,shares){
    this.ensure(c);const manual=clamp(Number(c.skills?.manualita)||0,0,100);
    const target={},coverage={},mult={},afterWear={},wearLoss={};
    for(const k of this.keys){
      const work=Math.max(0,Number(shares[k])||0); // esplorazione non è una priorità lavorativa
      const stock=Math.max(0,c.tools[k]),d=c.equipmentConfig[k];
      target[k]=work;coverage[k]=work<=0?1:clamp(stock/work,0,1);
      mult[k]=1+d.bonus*coverage[k];
      wearLoss[k]=Math.min(stock,work)*d.wear*(1-.5*manual/100);
      afterWear[k]=Math.max(0,stock-wearLoss[k]);
    }
    return {target,coverage,mult,afterWear,wearLoss};
  },
  wearHousing(c,abandoned=false){
    if(!c.infrastructure)return;
    // Usura della capacita abitativa: ripari economici ma poco durevoli.
    const wear={ripari:TechnologyEngine.known('ripari-durevoli')?.002:.004,abitazioni:.001,consolidate:.0005,specializzate:.0003};
    for(const [kind,baseRate] of Object.entries(wear)){
      const rate=abandoned?baseRate*3:baseRate;
      c.infrastructure[kind]=Math.max(0,(Number(c.infrastructure[kind])||0)*(1-rate));if(kind==='abitazioni'&&c.infrastructureByTechnique?.housing){for(const t of Object.keys(c.infrastructureByTechnique.housing))c.infrastructureByTechnique.housing[t]=Math.max(0,(Number(c.infrastructureByTechnique.housing[t])||0)*(1-rate));InfrastructureTechniqueEngine.sync(c);}
      if(kind==='ripari'&&c.shelterRecovery){c.shelterRecovery.wood*=1-rate;c.shelterRecovery.material*=1-rate;}
    }
  },
  dismantleShelters(r,c,commonWork){
    this.ensure(c);
    let result={removed:0,workUsed:0,wood:0,material:0};
    // Smontaggio differito: il lavoro viene realmente sottratto alla produzione.
    // Non restituisce costi storici non registrati, evitando risorse dal nulla.
    const target=Math.min(c.shelterDismantleTarget,c.infrastructure.ripari||0);
    
    if(target>0&&commonWork>0){
      const efficient=TechnologyEngine.known('ripari-durevoli');
      const capacityWork=efficient?.14:.28;
      const removed=Math.min(target,commonWork/capacityWork);
      const fraction=(c.infrastructure.ripari||0)>0?removed/c.infrastructure.ripari:0;
      const rate=efficient?.65:.30;
      const backWood=Math.min(c.shelterRecovery.wood,c.shelterRecovery.wood*fraction)*rate;
      const backMaterial=Math.min(c.shelterRecovery.material,c.shelterRecovery.material*fraction)*rate;
      c.shelterRecovery.wood=Math.max(0,c.shelterRecovery.wood*(1-fraction));
      c.shelterRecovery.material=Math.max(0,c.shelterRecovery.material*(1-fraction));
      c.infrastructure.ripari=Math.max(0,c.infrastructure.ripari-removed);
      c.shelterDismantleTarget=Math.max(0,c.shelterDismantleTarget-removed);
      r.wood+=backWood;r.material+=backMaterial;
      const used=removed*capacityWork;
      result={removed,workUsed:used,wood:backWood,material:backMaterial};
      if(!efficient)TechnologyEngine.progress('ripari-durevoli',Math.min(.5,removed*.08));
    }
    if(c.shelterDismantleTarget>c.infrastructure.ripari)c.shelterDismantleTarget=c.infrastructure.ripari;
    return result;
  },
  infrastructureWork(cap,need,lotCapacity,lotWork,progress){
    const deficit=Math.max(0,need-cap);
    if(deficit<=0||lotCapacity<=0||lotWork<=0)return 0;
    const lots=Math.ceil(Math.max(0,deficit-1e-7)/lotCapacity);
    return Math.max(0,lots*lotWork-progress);
  },
  craft(r,c,shares,prepared,forageNeed=0){
    this.ensure(c);
    const priorityTasks=[],result={equipmentProduction:{},infrastructureWork:{},equipmentStock:{},infrastructureCapacity:{},
      materialUsed:0,woodUsed:0,clayUsed:0,stoneUsed:0,planningSavings:{work:0,material:0,wood:0,fibers:0,clay:0,stone:0},production:0,construction:0,constructionWork:0,artisansUsed:0,
      artisanCapacity:0,conversions:{},conversionWork:0,needInfrastructure:{},workNeededInfrastructure:{},wearLoss:{...prepared.wearLoss}};
    const manual=clamp(Number(c.skills?.manualita)||0,0,100);
    const artisans=prepared.target.artigianato||0;
    const perWorker=.25*(.5+manual/100)*(prepared.mult.artigianato||1);
    let availableWork=artisans*perWorker;result.artisanCapacity=availableWork;
    const dismantlingRequested=c.shelterConstructionSuspended===true||Boolean(c.shelterDismantleTarget>0)||Boolean(c.shelterRelocation);
    let maxP=0;
    for(const k of this.keys){
      result.equipmentProduction[k]=0;
      result.equipmentStock[k]=prepared.afterWear[k];
      const need=Math.max(0,prepared.target[k]-prepared.afterWear[k]);
      const cfg=c.equipmentConfig[k];maxP=Math.max(maxP,Math.round(cfg.priority));
      if(S.unlocked?.[k])priorityTasks.push({kind:'equipment',key:k,need,priority:c.craftGroupPriorities.equipment,secondary:Math.round(cfg.priority),costM:cfg.materialCost,costW:cfg.woodCost});
    }
    const higher=Math.max(0,c.infrastructure.specializzate||0)+Math.max(0,c.infrastructure.consolidate||0);
    const ordinary=Math.max(0,c.infrastructure.abitazioni||0);
    const needs={
      ripari:Math.max(0,r.pop-higher-ordinary),
      abitazioni:Math.max(0,r.pop-higher),
      consolidate:Math.max(0,r.pop-(c.infrastructure.specializzate||0)),
      specializzate:Math.max(0,r.pop),
      stoccaggio:Math.max(0,r.food)+Math.max(0,r.forage),
      contenimento:Math.max(0,forageNeed)
    };
    for(const k of this.infra){
      // Il riparo elementare è conoscenza iniziale; gli edifici successivi
      // richiedono gli sblocchi del sistema tecnologico.
      const permitted=k==='ripari'||(k==='abitazioni'?TechnologyEngine.known('prime-abitazioni'):
       k==='consolidate'?S.unlocked?.abitazioniConsolidate:
       k==='specializzate'?S.unlocked?.abitazioniSpecializzate:k==='stoccaggio'?DedicatedStorageEngine.unlocked():Boolean(S.unlocked?.infrastrutture));
      if(!permitted){result.infrastructureWork[k]=0;result.infrastructureCapacity[k]=c.infrastructure[k];result.needInfrastructure[k]=0;result.workNeededInfrastructure[k]=0;continue;}
      const cfg=c.infrastructureConfig[k];maxP=Math.max(maxP,Math.round(cfg.priority));
      const need=k==='ripari'&&dismantlingRequested?0:this.infrastructureWork(c.infrastructure[k],needs[k],cfg.capacityLot,cfg.workLot,c.buildProgress[k]);
      const mainGroup=k==='ripari'?'ripari':['abitazioni','consolidate','specializzate'].includes(k)?'abitazioni':'equipment';
      const tec=ConstructionTechniqueEngine.choose(r,k,cfg);priorityTasks.push({kind:'infra',key:k,need:need*(tec.workFactor||1),priority:c.craftGroupPriorities[mainGroup],secondary:Math.round(cfg.priority),costM:tec.costM,costW:tec.costW,costF:tec.costF,costC:tec.costC,costS:tec.costS,technique:tec.technique,workLot:tec.workLot,realWorkLot:tec.realWorkLot,workFactor:tec.workFactor,planned:tec.planned,baseRecipe:tec.baseRecipe,plannedRecipe:tec.plannedRecipe,capacityLot:tec.capacityLot});
      result.infrastructureWork[k]=0;result.infrastructureCapacity[k]=c.infrastructure[k];
      result.needInfrastructure[k]=needs[k];result.workNeededInfrastructure[k]=need;
    }
    // Gli indumenti concorrono alla stessa graduatoria di attrezzature e infrastrutture.
    ClothingEngine.ensure(r,c);
    const known=ClothingEngine.sewingKnown();
    const kind=known?'sewn':'rudimentary',cost=known?1.4:1;
    const clothingRecipe=FiberEngine.recipes.clothing[kind];
    const seasonalNeed=ClothingEngine.seasonalNeed(typeof EXCEL_REGION_MODEL!=='undefined'?EXCEL_REGION_MODEL.regions[r.id]?.clima:'Temperato',typeof seasons!=='undefined'&&typeof season==='function'?seasons[season()]:'Primavera');
    const desiredClothes=Math.max(0,r.pop*seasonalNeed-c.clothing.rudimentary-c.clothing.sewn*1.6);
    if(c.craftGroupPriorities.clothing>0)priorityTasks.push({kind:'clothing',key:kind,need:desiredClothes,
      priority:c.craftGroupPriorities.clothing,secondary:1,costM:cost,costW:0,costF:clothingRecipe.fibers});
    maxP=Math.max(maxP,...Object.values(c.craftGroupPriorities));
    result.clothing={kind,produced:0,usedMaterials:0,usedFibers:0,stocks:null};
    let material=Math.max(0,r.material),wood=Math.max(0,r.wood),animal=Math.min(material,r.animalMaterial),fibers=Math.max(0,Number(r.fibers)||0),clay=Math.max(0,Number(r.clay)||0),stone=Math.max(0,Number(r.stone)||0);
    for(let p=1;p<=Math.min(maxP,4)&&availableWork>0;p++)for(let secondary=1;secondary<=4&&availableWork>0;secondary++){
      const group=priorityTasks.filter(x=>x.priority===p&&x.secondary===secondary&&x.need>0);
      const totalNeed=group.reduce((v,x)=>v+x.need,0);
      if(totalNeed<=0)continue;
      const groupCapacity=Math.min(availableWork,totalNeed);
      const desired=group.map(x=>groupCapacity*x.need/totalNeed);
      const reqM=group.reduce((v,x,i)=>v+desired[i]*x.costM,0),reqW=group.reduce((v,x,i)=>v+desired[i]*x.costW,0),reqF=group.reduce((v,x,i)=>v+desired[i]*(x.costF||0),0),reqC=group.reduce((v,x,i)=>v+desired[i]*(x.costC||0),0),reqS=group.reduce((v,x,i)=>v+desired[i]*(x.costS||0),0);
      // I materiali animali sono parte del totale: riservare la quota necessaria
      // ai capi, mentre gli altri lavori utilizzano prima il materiale ordinario.
      const clothingM=group.reduce((v,x,i)=>v+(x.kind==='clothing'?desired[i]*x.costM:0),0);
      const commonM=reqM-clothingM,ordinary=Math.max(0,material-animal);
      const animalDemand=clothingM+Math.max(0,commonM-ordinary);
      const scale=clamp(Math.min(1,reqM>0?material/reqM:1,reqW>0?wood/reqW:1,
        animalDemand>0?animal/animalDemand:1,reqF>0?fibers/reqF:1,reqC>0?clay/reqC:1,reqS>0?stone/reqS:1),0,1);
      let groupWork=0,groupMat=0,groupWood=0,groupFibers=0,groupClay=0,groupStone=0;
      for(let i=0;i<group.length;i++){
        const x=group[i],real=desired[i]*scale;groupWork+=real;groupMat+=real*x.costM;groupWood+=real*x.costW;groupFibers+=real*(x.costF||0);groupClay+=real*(x.costC||0);groupStone+=real*(x.costS||0);if(x.kind==='infra'&&x.planned){const eff=real/Math.max(.000001,x.workFactor||1),b=x.baseRecipe||{},pr=x.plannedRecipe||{};result.planningSavings.work+=Math.max(0,eff-real);result.planningSavings.material+=Math.max(0,eff*((b.material||0)-(pr.material||0))/Math.max(.000001,b.workLot||1));result.planningSavings.wood+=Math.max(0,eff*((b.wood||0)-(pr.wood||0))/Math.max(.000001,b.workLot||1));result.planningSavings.fibers+=Math.max(0,eff*((b.fibers||0)-(pr.fibers||0))/Math.max(.000001,b.workLot||1));result.planningSavings.clay+=Math.max(0,eff*((b.clay||0)-(pr.clay||0))/Math.max(.000001,b.workLot||1));result.planningSavings.stone+=Math.max(0,eff*((b.stone||0)-(pr.stone||0))/Math.max(.000001,b.workLot||1));}
        if(x.kind==='clothing'){
          c.clothing[x.key]+=real;
          result.clothing.produced+=real;
          result.clothing.usedMaterials+=real*x.costM;
          result.clothing.usedFibers+=real*(x.costF||0);
        }else if(x.kind==='equipment'){          result.equipmentProduction[x.key]+=real;result.equipmentStock[x.key]+=real;
          result.production+=real;
        }else{
          const cfg=c.infrastructureConfig[x.key],workLot=x.workLot||cfg.workLot,capacityLot=x.capacityLot||cfg.capacityLot,technique=x.technique||'elementary',progressRow=c.constructionTechniqueProgress?.[x.key],effectiveReal=real/Math.max(.000001,x.workFactor||1);result.infrastructureWork[x.key]+=real;result.constructionWork+=real;
          const previous=progressRow?Math.max(0,Number(progressRow[technique])||0):Math.max(0,Number(c.buildProgress[x.key])||0),sum=previous+effectiveReal,lots=Math.floor(sum/workLot+1e-12);
          const increase=lots*capacityLot;
          if(lots>0){c.infrastructure[x.key]+=increase;result.construction+=increase;const type=ConstructionTechniqueEngine.typeForKey(x.key);if(type)InfrastructureTechniqueEngine.add(c,{type,technique:x.technique||'elementary',capacity:increase});}
          if(x.key==='ripari'){c.shelterRecovery.wood+=real*x.costW;c.shelterRecovery.material+=real*x.costM;if(lots>0&&!TechnologyEngine.known('ripari-durevoli'))TechnologyEngine.progress('ripari-durevoli',Math.min(.25,increase*.025));}
          const remainingProgress=Math.max(0,sum-lots*workLot);if(progressRow){progressRow[technique]=remainingProgress;c.buildProgress[x.key]=Object.values(progressRow).reduce((n,v)=>n+Math.max(0,Number(v)||0),0);}else c.buildProgress[x.key]=remainingProgress;
          result.infrastructureCapacity[x.key]=c.infrastructure[x.key];
        }
      }
      result.materialUsed+=groupMat;result.woodUsed+=groupWood;result.clayUsed+=groupClay;if(groupClay>0){clay=Math.max(0,clay-groupClay);const h=ClayEngine.ensure(r);h.used+=groupClay;h.usedBy.construction=(Number(h.usedBy.construction)||0)+groupClay;}result.stoneUsed+=groupStone;if(groupStone>0){stone=Math.max(0,stone-groupStone);const sh=StoneEngine.ensure(r);sh.used+=groupStone;for(let i=0;i<group.length;i++){const x=group[i],used=desired[i]*scale*(x.costS||0),type=ConstructionTechniqueEngine.typeForKey(x.key);if(used>0&&type)sh.usedBy[type]=(Number(sh.usedBy[type])||0)+used;}}
      if(groupFibers>0){fibers=Math.max(0,fibers-groupFibers);const history=FiberEngine.ensure(r);history.used+=groupFibers;const infrastructureFibers=group.reduce((v,x,i)=>v+(x.kind==='infra'?desired[i]*scale*(x.costF||0):0),0),clothingFibers=Math.max(0,groupFibers-infrastructureFibers);history.usedBy.clothing=(Number(history.usedBy.clothing)||0)+clothingFibers;history.usedBy.infrastructure=(Number(history.usedBy.infrastructure)||0)+infrastructureFibers;}
      const groupClothes=group.reduce((v,x,i)=>v+(x.kind==='clothing'?desired[i]*scale*x.costM:0),0);
      const groupOrdinary=Math.max(0,groupMat-groupClothes);
      animal=Math.max(0,animal-groupClothes-Math.max(0,groupOrdinary-Math.max(0,material-animal)));
      material=Math.max(0,material-groupMat);wood=Math.max(0,wood-groupWood);
      animal=Math.min(animal,material);
      availableWork=Math.max(0,availableWork-groupWork);
    }
    // Conversioni aggregate: nuova capacità prima; poi mattoni e infine terra cruda.
    if(availableWork>1e-9){
      InfrastructureTechniqueEngine.ensure(c);
      const techStone=TechnologyEngine.known('muratura-pietra'),techBrick=TechnologyEngine.known('mattoni-crudi-standardizzati'),techEarth=TechnologyEngine.known('costruzione-terra-cruda');
      const plans=[];
      for(const [key,type,group] of [['abitazioni','housing','abitazioni'],['stoccaggio','storage','equipment']]){
        if(key==='stoccaggio'&&!DedicatedStorageEngine.unlocked())continue;
        const current=Math.max(0,Number(c.infrastructure[key])||0),required=Math.max(0,Number(needs[key])||0),secondary=Math.round(Number(c.infrastructureConfig?.[key]?.priority)||0),primary=Math.round(Number(c.craftGroupPriorities?.[group])||0);if(current+1e-8<required||secondary<=0||primary<=0)continue;
        const weight=EconomicVBA.weight(primary)*EconomicVBA.weight(secondary);if(weight<=0)continue;
        const row=c.infrastructureByTechnique[type]||{};
        if(techStone&&StoneEngine.known(r,EXCEL_REGION_MODEL.regions[r.id])){for(const from of ['standardizedEarthBrick','rawEarth','elementary']){const cap=Math.max(0,Number(row[from])||0),unit=ConstructionTechniqueEngine.conversion(type,from,'stone',1);if(cap>1e-9&&unit)plans.push({type,from,to:'stone',capacity:cap,unit,weight,rank:from==='standardizedEarthBrick'?1:from==='rawEarth'?2:3});}}else if(techBrick){const raw=Math.max(0,Number(row.rawEarth)||0),elementary=Math.max(0,Number(row.elementary)||0);if(raw>1e-9)plans.push({type,from:'rawEarth',to:'standardizedEarthBrick',capacity:raw,unit:ConstructionTechniqueEngine.conversion(type,'rawEarth','standardizedEarthBrick',1),weight,rank:1});if(elementary>1e-9)plans.push({type,from:'elementary',to:'standardizedEarthBrick',capacity:elementary,unit:ConstructionTechniqueEngine.conversion(type,'elementary','standardizedEarthBrick',1),weight,rank:2});}
        else if(techEarth){const elementary=Math.max(0,Number(row.elementary)||0);if(elementary>1e-9)plans.push({type,from:'elementary',to:'rawEarth',capacity:elementary,unit:ConstructionTechniqueEngine.conversion(type,'elementary','rawEarth',1),weight,rank:3});}
      }
      for(const rank of [1,2,3]){
        const batch=plans.filter(x=>x.rank===rank&&x.unit),tw=batch.reduce((n,x)=>n+x.weight,0);if(!batch.length||availableWork<=1e-9)continue;
        const budget=availableWork,desired=batch.map(x=>({...x,desired:Math.min(x.capacity,(budget*x.weight/tw)/x.unit.work)}));
        const totals={work:desired.reduce((n,x)=>n+x.desired*x.unit.work,0),clay:desired.reduce((n,x)=>n+x.desired*x.unit.clay,0),wood:desired.reduce((n,x)=>n+x.desired*(x.unit.wood||0),0),fibers:desired.reduce((n,x)=>n+x.desired*x.unit.fibers,0),material:desired.reduce((n,x)=>n+x.desired*(x.unit.material||0),0),stone:desired.reduce((n,x)=>n+x.desired*(x.unit.stone||0),0)};
        const scale=clamp(Math.min(1,totals.work?availableWork/totals.work:1,totals.clay?clay/totals.clay:1,totals.wood?wood/totals.wood:1,totals.fibers?fibers/totals.fibers:1,totals.material?material/totals.material:1,totals.stone?stone/totals.stone:1),0,1);
        for(const x of desired){const converted=x.desired*scale;if(converted<=1e-9)continue;const u=x.unit,usedWork=converted*u.work,usedClay=converted*u.clay,usedWood=converted*(u.wood||0),usedFibers=converted*u.fibers,usedMaterial=converted*(u.material||0),usedStone=converted*(u.stone||0);if(u.planned&&u.baseCost){const b=u.baseCost;result.planningSavings.work+=Math.max(0,(b.work-u.work)*converted);result.planningSavings.material+=Math.max(0,((b.material||0)-(u.material||0))*converted);result.planningSavings.wood+=Math.max(0,((b.wood||0)-(u.wood||0))*converted);result.planningSavings.fibers+=Math.max(0,((b.fibers||0)-(u.fibers||0))*converted);result.planningSavings.clay+=Math.max(0,((b.clay||0)-(u.clay||0))*converted);result.planningSavings.stone+=Math.max(0,((b.stone||0)-(u.stone||0))*converted);}clay-=usedClay;wood-=usedWood;fibers-=usedFibers;material-=usedMaterial;stone-=usedStone;availableWork-=usedWork;InfrastructureTechniqueEngine.convert(c,{type:x.type,from:x.from,to:x.to,capacity:converted});const ch=ClayEngine.ensure(r);ch.used+=usedClay;ch.usedBy.construction=(Number(ch.usedBy.construction)||0)+usedClay;const fh=FiberEngine.ensure(r);fh.used+=usedFibers;fh.usedBy.infrastructure=(Number(fh.usedBy.infrastructure)||0)+usedFibers;if(usedStone>0){const sh=StoneEngine.ensure(r);sh.used+=usedStone;sh.usedBy[x.type]=(Number(sh.usedBy[x.type])||0)+usedStone;}const key=`${x.type}:${x.from}->${x.to}`;result.conversions[key]=(result.conversions[key]||0)+converted;result.conversionWork+=usedWork;result.clayUsed+=usedClay;result.woodUsed+=usedWood;result.materialUsed+=usedMaterial;result.stoneUsed+=usedStone;result.constructionWork+=usedWork;}
      }
    }
    r.material=material;r.animalMaterial=animal;r.wood=wood;r.fibers=fibers;r.clay=clay;r.stone=stone;
    result.clothing.stocks={...c.clothing};
    for(const k of this.keys)c.tools[k]=Math.max(0,result.equipmentStock[k]);
    result.artisansUsed=perWorker>0?Math.min(artisans,(result.production+result.constructionWork+result.clothing.produced)/perWorker):0;
    return result;
  }
};

/* v0.37: modCivilta.AggiornaAbilitaCivilta + modMorale.ApplicaFattoreMoraleAIncrementoAbilita.
 * Base dei rapporti di uso calcolata dalle grandezze già esposte dal porting v0.36.
 * L'esplorazione nel browser è una spedizione separata: gli adulti NON sono
 * nuovamente aggiunti alla forza lavoro del campo. */
const SkillsEngine={
 keys:['raccolta','coltivazione','caccia','pesca','materiali','animali','piante','manualita','esplorazione'],
 config:{learning:.01,loss:.002,maintenance:.05,plantsGather:.5,plantsFarm:.5,animalsHunt:.5,animalsHerd:.5,manualRoutine:.1,manualFirst:.15,artisanEpsilon:1e-6},
 moraleFactor(morale){return clamp(.9+clamp(Number(morale)||0,0,100)/500,.9,1.1);},
 ensure(c){if(!c.skills)c.skills={};for(const k of this.keys){let v=Number(c.skills[k]);c.skills[k]=clamp(Number.isFinite(v)?v:Number(EXCEL_CIV_MODEL.initialSkills[k])||0,0,100);}if(!c.lastSkills||typeof c.lastSkills!=='object')c.lastSkills={};},
 // Formula VBA: decrescita da esposizione insufficiente; Manualità fa eccezione.
 evolve(value,exposure,use,{manual=false,firstProjects=0,moraleFactor=1}={}){
   const a=this.config,x=clamp(Number(value)||0,0,100),e=clamp(Number(exposure)||0,0,1),u=clamp(Number(use)||0,0,1);
   const neglect=manual?(e>a.artisanEpsilon?0:1):Math.max(0,1-e/a.maintenance);
   const positive=manual?(a.learning*a.manualRoutine*u+a.manualFirst*Math.max(0,firstProjects))*(1-x/100):a.learning*u*(1-x/100);
   const negative=a.loss*neglect*(x/100);
   // modMorale: solo l'incremento positivo NETTO viene moltiplicato per il morale.
   const base=clamp(x+positive-negative,0,100),delta=base-x;
   const after=delta>0?clamp(x+delta*moraleFactor,0,100):base;
   return {after,change:after-x,exposure:e,use:u,neglect,positive,negative};
 },
 update(c,inputs){
   this.ensure(c);
   const work=Math.max(0,Number(inputs.work)||0),share=k=>work>0?clamp((Number(inputs.workers?.[k])||0)/work,0,1):0;
   const g=this.config,source=c.skills;
   const gather=share('raccolta'),farm=share('coltivazione'),hunt=share('caccia'),fish=share('pesca');
   const grow=clamp(Number(inputs.growthActive)||0,0,1);
   const gatherEfficiency=(Number(inputs.gatherPotential)||0)>0?clamp((Number(inputs.gatherActual)||0)/inputs.gatherPotential,0,1):0;
   const preyAvailable=(Number(inputs.huntPotential)||0)>0?clamp((Number(inputs.huntTheoretical)||0)/inputs.huntPotential,0,1):0;
   const extract=share('estrazione'),extractEfficiency=(Number(inputs.extractPotential)||0)>0?clamp((Number(inputs.extractActual)||0)/inputs.extractPotential,0,1):0;
   const artisan=share('artigianato'),careTotal=Number(inputs.herdCaretakers)||0;
   const herd=work>0?clamp(careTotal/work,0,1):0;
   const herdPractice=work>0?clamp((Number(inputs.herdPracticed)||0)/work,0,1):0;
   // Gli esploratori sono già assenti dal campo: non rientrano in `work`.
   // Le quote delle altre abilità restano basate soltanto sui lavoratori presenti.
   // Per Esplorazione, invece, normalizziamo sul lavoro complessivo
   // (campo + spedizioni), senza aggiungere gli esploratori al lavoro economico.
   const explorers=Math.max(0,Number(inputs.explorers)||0);
   const researching=Math.min(explorers,Math.max(0,Number(inputs.explorationResearchWorkers)||0));
   const expeditionWork=work+explorers;
   const exploration=expeditionWork>0?clamp(explorers/expeditionWork,0,1):0;
   const explorationPractice=expeditionWork>0?clamp(researching/expeditionWork,0,1):0;
   const practices={
    raccolta:[gather,gather],
    coltivazione:[farm,farm*grow],
    caccia:[hunt,hunt*preyAvailable],
    pesca:[fish,(Number(inputs.fishActual)||0)>0?fish:0],
    materiali:[extract,extract*extractEfficiency],
    piante:[clamp(gather+farm*grow,0,1),clamp(gather*gatherEfficiency*g.plantsGather+farm*grow*g.plantsFarm,0,1)],
    animali:[clamp(hunt+herd,0,1),clamp(g.animalsHunt*hunt*preyAvailable+g.animalsHerd*herdPractice,0,1)],
    manualita:[artisan,artisan],
    esplorazione:[exploration,explorationPractice]
   };
   const morale=this.moraleFactor(inputs.morale);
   const leadershipLearningFactor=SocialEngine.leadershipLearningMultiplier();
   const deltas={};for(const k of this.keys){const [exposure,use]=practices[k];const res=this.evolve(source[k],exposure,use,{manual:k==='manualita',firstProjects:k==='manualita'?(Number(inputs.firstProjects)||0):0,moraleFactor:morale*leadershipLearningFactor});source[k]=res.after;deltas[k]=res;}
   c.lastSkills={deltas,moraleFactor:morale,leadershipLearningFactor,firstProjects:Math.max(0,Number(inputs.firstProjects)||0),day:inputs.day??0};
   return c.lastSkills;
 }
};

const EXCEL_FISHING_MODEL={"params":{"inlandGrowth":0.8,"kgPerFisher":7.0,"kgPerFood":17.5,"initialFraction":0.8,"coastFactor":1.0,"coastBandKm":1.0,"coastBiomassKgHa":60.0,"coastGrowth":0.8},"regions":{"r1":{"waterLevel":2,"factorInland":0.5,"inlandMax":2571.4285714285716,"inland":2133.5827341215318,"coastKm":0.0,"marineHabitat":0.0,"marineMax":0.0,"marine":0.0,"marineGrowth":0},"r2":{"waterLevel":3,"factorInland":1.0,"inlandMax":6428.571428571428,"inland":5333.956835303831,"coastKm":0.0,"marineHabitat":0.0,"marineMax":0.0,"marine":0.0,"marineGrowth":0},"r3":{"waterLevel":2,"factorInland":0.5,"inlandMax":2185.714285714286,"inland":1813.5453240033016,"coastKm":0.0,"marineHabitat":0.0,"marineMax":0.0,"marine":0.0,"marineGrowth":0},"r4":{"waterLevel":1,"factorInland":0.15,"inlandMax":171.42857142857142,"inland":142.23884894143532,"coastKm":0.0,"marineHabitat":0.0,"marineMax":0.0,"marine":0.0,"marineGrowth":0},"r5":{"waterLevel":2,"factorInland":0.8,"inlandMax":3857.1428571428573,"inland":3200.3741011822995,"coastKm":5.0,"marineHabitat":5.0,"marineMax":1714.2857142857142,"marine":1422.3884894143544,"marineGrowth":0.8},"r6":{"waterLevel":3,"factorInland":1.0,"inlandMax":21857.14285714286,"inland":17774.930668080353,"coastKm":10.0,"marineHabitat":10.0,"marineMax":3428.5714285714284,"marine":2518.7040202245435,"marineGrowth":0.8},"r7":{"waterLevel":0,"factorInland":0.0,"inlandMax":0.0,"inland":0.0,"coastKm":0.0,"marineHabitat":0.0,"marineMax":0.0,"marine":0.0,"marineGrowth":0},"r8":{"waterLevel":0,"factorInland":0.0,"inlandMax":0.0,"inland":0.0,"coastKm":0.0,"marineHabitat":0.0,"marineMax":0.0,"marine":0.0,"marineGrowth":0},"r9":{"waterLevel":0,"factorInland":0.0,"inlandMax":0.0,"inland":0.0,"coastKm":10.0,"marineHabitat":10.0,"marineMax":3428.5714285714284,"marine":2844.7769788287087,"marineGrowth":0.8},"r10":{"waterLevel":0,"factorInland":0.0,"inlandMax":0.0,"inland":0.0,"coastKm":10.0,"marineHabitat":10.0,"marineMax":3428.5714285714284,"marine":2844.7769788287087,"marineGrowth":0.8}}};


/* Indumenti: produzione fisica tramite lavoro residuo dell'Artigianato.
   animalMaterial è una sottocomponente di r.material, MAI una seconda riserva aggiuntiva. */
/* La scoperta emerge dalla pratica effettiva: caccia/macellazione produce
   esperienza sulle pelli, lavoro artigiano con indumenti produce prove.
   Nessuna voce del catalogo Atlante modifica direttamente la conoscenza. */
/* Motore condiviso: un contatore e tre stati per tecnologia.
   L'Atlante rende disponibile un esperimento; il giocatore lo autorizza;
   solo il Gioco applica lavoro, costi e scoperta. */
const TechnologyEngine={
 definitions:{
  'essiccazione':{name:'Essiccazione alimentare',workShare:.10,materialAnimal:0,wood:0,material:0},
  'affumicatura':{name:'Conservazione mediante fumo',workShare:.10,materialAnimal:0,wood:.10,material:0},
  'salatura':{name:'Conservazione mediante sale',workShare:.10,materialAnimal:0,wood:0,material:0},
  'fermentazione':{name:'Fermentazione alimentare',workShare:.10,materialAnimal:0,wood:0,material:0},
  'semina-intenzionale':{name:'Semina intenzionale',workShare:0,materialAnimal:0,wood:0,material:0,botanical:true},
  'coltivazione-semplice':{name:'Coltivazione semplice',workShare:0,materialAnimal:0,wood:0,material:0,botanical:true},
  'cucitura-pelli':{name:'Cucitura delle pelli',workShare:.10,materialAnimal:.35,wood:0,material:0},
  'prime-abitazioni':{name:'Costruzione delle prime abitazioni',workShare:.10,materialAnimal:0,wood:.30,material:.20},
  'ripari-durevoli':{name:'Ripari durevoli',workShare:.10,materialAnimal:0,wood:.20,material:.15},
  'costruzione-terra-cruda':{name:'Costruzione in terra cruda',workShare:.12,materialAnimal:0,wood:.20,material:.15},
  'mattoni-crudi-standardizzati':{name:'Mattoni crudi standardizzati',workShare:.12,materialAnimal:0,wood:.18,material:.12},
  'muratura-pietra':{name:'Muratura in pietra',workShare:.14,materialAnimal:0,wood:.20,material:.10},
  'progettazione-edilizia':{name:'Progettazione edilizia',workShare:.12,materialAnimal:0,wood:.15,material:.12},
  'depositi-dedicati':{name:'Depositi dedicati',workShare:.10,materialAnimal:0,wood:.20,material:.15},
  'forni':{name:'Forni',workShare:.10,materialAnimal:0,wood:.20,material:.20},
  'carbone-vegetale':{name:'Carbone vegetale',workShare:.10,materialAnimal:0,wood:.35,material:0},
  'ceramica':{name:'Ceramica',workShare:.10,materialAnimal:0,wood:.10,material:.25},
  'metallurgia-rame':{name:'Metallurgia del rame',workShare:.12,materialAnimal:0,wood:.10,material:.30}
 },
 ensure(id,state=S){
  if(!this.definitions[id])return null;
  if(!state.technologyProgress||typeof state.technologyProgress!=='object')state.technologyProgress={};
  let t=state.technologyProgress[id];
  if(!t||typeof t!=='object')t=state.technologyProgress[id]={};
  if(!Number.isFinite(Number(t.progress))){
   // Compatibilita' con l'esperienza gia' raccolta nella Cucitura.
   t.progress=Math.max(0,(Number(t.evidence)||0)+(Number(t.craftPractice)||0));
  }
  t.progress=Math.max(0,Number(t.progress)||0);
  t.discovered=t.discovered===true||t.knowledge==='known';
  t.experimentAvailable=t.experimentAvailable===true;
  t.experimentEnabled=t.experimentAvailable&&!t.discovered&&t.experimentEnabled===true;
  t.knowledge=t.discovered?'known':'unknown';
  return t;
 },
 available(id,state=S){return this.ensure(id,state)?.experimentAvailable===true;},
 known(id,state=S){return this.ensure(id,state)?.discovered===true;},
 unlockExperiment(id,state=S){const t=this.ensure(id,state);if(!t||t.discovered)return false;t.experimentAvailable=true;return true;},
 authorize(id,enabled,state=S){const t=this.ensure(id,state);if(!t||!t.experimentAvailable||t.discovered)return false;t.experimentEnabled=enabled===true;return true;},
 progress(id,delta,state=S){const t=this.ensure(id,state);if(!t||t.discovered||!Number.isFinite(delta)||delta<=0)return false;t.progress+=delta;return true;},
 discover(id,state=S){
  const t=this.ensure(id,state);if(!t||t.discovered)return false;
  t.discovered=true;t.knowledge='known';t.experimentEnabled=false;t.discoveredDay=state.day;
  if(id==='prime-abitazioni'){if(!state.unlocked)state.unlocked={};state.unlocked.abitazioniRudimentali=true;}
   if(id==='coltivazione-semplice'){if(!state.unlocked)state.unlocked={};state.unlocked.coltivazione=true;}
  return true;
 },
 // Prenota un budget unico pari al 10% degli artigiani assegnati;
 // se piu' sperimentazioni sono accese, lo divide in parti uguali.
 experiment(r,c,shares){
  const enabled=Object.keys(this.definitions).filter(id=>{const t=this.ensure(id);return !this.definitions[id].botanical&&t.experimentAvailable&&t.experimentEnabled&&!t.discovered;});
  const capacity=Math.max(0,Number(shares.artigianato)||0)*.10;
  if(!enabled.length||capacity<=0)return {workUsed:0,materialUsed:0,woodUsed:0,animalUsed:0,results:[]};
  const result={workUsed:0,materialUsed:0,woodUsed:0,animalUsed:0,results:[]},slot=capacity/enabled.length;
  for(const id of enabled){
   const d=this.definitions[id],t=this.ensure(id);
   const requiredAnimal=d.materialAnimal*slot,requiredMat=d.material*slot,requiredWood=d.wood*slot;
   const affordable=Math.min(1,
    requiredAnimal>0?Math.max(0,r.animalMaterial||0)/requiredAnimal:1,
    requiredMat>0?Math.max(0,(r.material||0)-(r.animalMaterial||0))/requiredMat:1,
    requiredWood>0?Math.max(0,r.wood||0)/requiredWood:1);
   const work=Math.max(0,slot)*affordable;
   if(work<=1e-9)continue;
   const animal=d.materialAnimal*work,material=d.material*work,wood=d.wood*work;
   r.material=Math.max(0,r.material-animal-material);
   r.animalMaterial=Math.max(0,(r.animalMaterial||0)-animal);
   r.wood=Math.max(0,r.wood-wood);
   result.workUsed+=work;result.animalUsed+=animal;result.materialUsed+=animal+material;result.woodUsed+=wood;
   t.progress+=Math.min(.6,work*.75);
   // Accumula solo le prove pagate: il sorteggio avviene dopo TUTTI gli insediamenti.
   if(t.trialDay!==S.day){t.trialDay=S.day;t.trialWork=0;}
   t.trialWork+=work;
   result.results.push({id,success:false,work,material:animal+material,wood});
  }
  shares.artigianato=Math.max(0,(shares.artigianato||0)-result.workUsed);
  return result;
 },
 // Chiamata una sola volta da tick dopo il lavoro di tutte le regioni.
 finishDay(){
  const discovered=[];
  for(const id of Object.keys(this.definitions)){
   const t=this.ensure(id);
   if(this.definitions[id].botanical||t.discovered||t.trialDay!==S.day||!(t.trialWork>1e-9)||t.lastTrialDay===S.day)continue;
   t.lastTrialDay=S.day;
   const chance=t.progress>=8?clamp(.01+(t.progress-8)*.005,.01,.35)*Math.min(1,t.trialWork/.5):0;
   if(chance>0&&Math.random()<chance&&this.discover(id))discovered.push(id);
  }
  return discovered;
 }
};
const ClothingDiscovery={
 ensure(){return TechnologyEngine.ensure('cucitura-pelli');},
 step({animalGained=0,roughProduced=0,sewnProduced=0}={}){
  const t=this.ensure();if(t.discovered)return false;
  if(animalGained>0)TechnologyEngine.progress('cucitura-pelli',Math.min(1,animalGained)*.12);
  if(roughProduced>0)TechnologyEngine.progress('cucitura-pelli',Math.min(.6,roughProduced*.20));
  return false; // Nessuna scoperta senza un tentativo reale del motore tecnologico.
 }
};
const ClothingEngine={
 ensure(r,c){
  r.animalMaterial=clamp(Number(r.animalMaterial)||0,0,Math.max(0,Number(r.material)||0));
  if(!c.clothing)c.clothing={rudimentary:0,sewn:0};
  if(!c.clothingConfig)c.clothingConfig={priority:0};
  c.clothingConfig.priority=clamp(Math.round(Number(c.clothingConfig.priority)||0),0,4);
  for(const k of ['rudimentary','sewn'])c.clothing[k]=Math.max(0,Number(c.clothing[k])||0);
 },
 /* Prima dei costi comuni preserva la quota animale quando esistono materiali ordinari;
    l'eventuale consumo residuo riduce invece anche la quota animale. */
 commonSpend(r,amount,before){
  const nonAnimal=Math.max(0,before-r.animalMaterial);
  r.animalMaterial=Math.max(0,r.animalMaterial-Math.max(0,amount-nonAnimal));
  r.animalMaterial=Math.min(r.animalMaterial,Math.max(0,r.material));
 },
 sewingKnown(){
  // Il catalogo Atlante non è conoscenza acquisita. Nessun pulsante di adozione.
  return TechnologyEngine.known('cucitura-pelli');
 },
 wear(c){
  this.ensureClothingOnly(c);
  c.clothing.rudimentary*=.995;
  c.clothing.sewn*=.998;
 },
 ensureClothingOnly(c){
  if(!c.clothing)c.clothing={rudimentary:0,sewn:0};
  for(const k of ['rudimentary','sewn'])c.clothing[k]=Math.max(0,Number(c.clothing[k])||0);
 },
 seasonalNeed(climate,seasonName){
  const requirements={
   Tropicale:[0,0,0,0],Arido:[0,0,0,0],
   Temperato:[1,0,1,2],Freddo:[2,1,2,3],Artico:[3,2,3,4]
  };
  const names=['Primavera','Estate','Autunno','Inverno'];
  return (requirements[climate]||requirements.Temperato)[Math.max(0,names.indexOf(seasonName))];
 },
 distribution(c,baseRate){
  this.ensureClothingOnly(c);
  const sexes=DemographySex.ensure(c),rates={m:[],f:[]},allocations={m:[],f:[]};
  const people=[];
  for(const sex of ['m','f'])for(let month=0;month<sexes[sex].length;month++){
   const count=Math.max(0,Number(sexes[sex][month])||0);
   people.push({sex,month,count,vulnerability:DemographyV119.vulnerability(month),sewn:0,rudimentary:0});
  }
  people.sort((a,b)=>b.vulnerability-a.vulnerability||a.month-b.month||a.sex.localeCompare(b.sex));
  // Distribuzione per strati: prima un capo ai vulnerabili, poi i successivi.
  // Stock anche frazionario, non crea o distrugge indumenti.
  let sewn=c.clothing.sewn,rough=c.clothing.rudimentary;
  const maxLayers=4;
  for(let layer=0;layer<maxLayers;layer++)for(const p of people){
   const capacity=p.count;
   const high=Math.min(capacity,sewn);sewn-=high;p.sewn+=high;
   const low=Math.min(Math.max(0,capacity-high),rough);rough-=low;p.rudimentary+=low;
  }
  let covered=0,protectionWeighted=0;
  for(const p of people){
   const n=Math.max(1,p.count);
   // Media prudente della protezione di ciascuna coorte; percentuali 15% e 25%.
   const sewnLayers=p.sewn/n,roughLayers=p.rudimentary/n;
   const protection=1-Math.pow(.75,sewnLayers)*Math.pow(.85,roughLayers);
   covered+=Math.min(p.count,p.sewn+p.rudimentary);
   protectionWeighted+=p.count*protection;
   allocations[p.sex][p.month]={sewn:p.sewn,rudimentary:p.rudimentary,uncovered:Math.max(0,p.count-Math.min(p.count,p.sewn+p.rudimentary))};
   rates[p.sex][p.month]=clamp(baseRate*(1-protection),0,1);
  }
  return {rates,allocations,covered,uncovered:Math.max(0,people.reduce((n,p)=>n+p.count,0)-covered),protection:protectionWeighted/Math.max(1,people.reduce((n,p)=>n+p.count,0))};
 },
 exposureRates(c,baseRate){return this.distribution(c,baseRate).rates;}

};
