let S,ui={tab:'cronaca',selected:null,modal:null,reportOpen:false,previousSpeed:null,lastManualSpeed:1,resumeOnClose:false,zoom:1,panX:0,panY:0,drag:null},ticker=null,toastTimer=null;
function baseState(mode='procedurale',seed=null,originChoice='auto',devPopulation=40){const world=mode==='excel'?JSON.parse(JSON.stringify(LEGACY_WORLD_V038)):WorldGen.generate(seed||WorldGen.defaultSeed());world.origin=OriginEngine.assign(world,originChoice);WorldGen.install(world);const start=REGION_DEFS.find(d=>d.id==='r1')||REGION_DEFS[0];for(const d of REGION_DEFS){d.pop=0;d.food=0;d.wood=0;d.material=0;d.medicinal=0;}start.pop=Number.isInteger(devPopulation)&&devPopulation>=1&&devPopulation<=2000?devPopulation:40;start.food=160;start.wood=18;start.material=12;start.medicinal=0;let regions={};for(const d of REGION_DEFS){const faunaKnowledge={};d.fauna.forEach((sp,i)=>faunaKnowledge[sp]=d.known>=2?(i<2?'avvistamento':'ignoto'):d.known===1?(i===0?'tracce':'ignoto'):'ignoto');regions[d.id]={id:d.id,known:d.known,nameKnown:d.pop>0,discoveredName:'',faunaKnowledge,faunaSightings:{reports:[],effort:[],last:{}},customName:'',pop:d.pop,food:d.food,foodLots:d.food>0?[{source:'gathering',category:'vegetal',method:'fresh',quantity:d.food,createdDay:1}]:[],foodBySource:{gathering:d.food,hunting:0,fishing:0,livestock:0,agriculture:0},foodByCategory:{vegetal:d.food,seedsGrains:0,meat:0,fish:0,milkDairy:0},protectedFood:0,wood:d.wood,material:d.material,clay:0,clayHistory:{extracted:0,used:0,usedBy:{construction:0,pottery:0,furnaces:0,metallurgy:0,hydraulics:0}},stone:0,stoneHistory:{extracted:0,used:0,usedBy:{housing:0,storage:0,containment:0,productive:0,hydraulics:0}},medicinal:d.medicinal,forage:14,fibers:0,fiberHistory:{obtained:0,used:0,decayed:0,usedBy:{clothing:0,equipment:0,infrastructure:0}},advancedStocks:{charcoal:0,ceramics:0,copperOre:0,copper:0,tinOre:0,tin:0,ironOre:0},thermalHistory:{requestedHeat:0,suppliedHeat:0,deficitHeat:0,byProcess:{},last:null},flora:d.flora,observedFlora:d.flora,lastObserved:d.known?1:-1,local:null,ecology:RegionEngine.createState(d.id),faunaState:FaunaEngine.createState(d.id),fishing:FishingEngine.createState(d.id),civ:CivEngine.createState(d.pop),knowledge:initialKnowledgeForRegion(d)};}for(const r of Object.values(regions)){if(r.pop>0){const d=REGION_DEFS.find(x=>x.id===r.id);/* Le sole conoscenze iniziali restano quelle dichiarate dal prologo: niente identificazione di tutte le specie realmente vive. */}r.known=derivedKnownLevel(r);}return {version:1,world,origin:world.origin,day:1,environment:EnvironmentEngine.step(EnvironmentEngine.initial(),world,1),regions,speciesExperience:SpeciesExperience.initial(regions),domestication:DomesticationProgressA.initial(),discoveries:{allevamento:false},morale:53,priorities:{raccolta:1,caccia:1,artigianato:3,estrazione:4},harvest:{commestibile:1,foraggio:0,legname:2,medicinali:0},extraction:{materiali:1,argilla:0,pietra:0,rame:0,stagno:0,ferro:0},hunt:(()=>{const h={Cervo:2,Cinghiale:2,Coniglio:2,Lupo:0,Volpe:0,Orso:0,Capra:2,Pesce:2,Anatra:2};if(!(start.fauna||[]).some(n=>huntPriority(h[n])>0)){const prey=(start.fauna||[]).find(n=>{const a=EXCEL_FAUNA_MODEL.species[n];return a&&Number(a.resaCibo)>0&& !['Lupo','Orso','Leopardo','Ghepardo','Leone','Volpe','Gatto selvatico'].includes(n);});if(prey)h[prey]=1;}return h;})(),policy:'libero',rationPolicy:'normale',carePolicy:'tutti',workCustom:WorkCustom.initial(),stockTradition:StockEngine.initial(),foodCustom:FoodDistributionEngine.initial(),unlocked:{raccolta:true,caccia:true,artigianato:true,estrazione:true,esplorazione:true},expeditions:[],expeditionReports:[],transfers:[],migrations:[],feed:initialFeed.map(x=>({...x})),eventDone:[],eventPack:{schema:"miociv-event-pack/2.0",name:"",events:[],ledger:{},skipped:[],importDay:null},nativeNarratives:NativeNarratives.forSave(null),nativeSlots:NativeSlots.forSave(null),unifiedCatalog:UnifiedCatalog44.default(),speciesCoexistDays:{},eventLab:{enabled:true,ledger:{},deferred:[]},institutionCatalog:InstitutionCatalog.empty(),social:SocialEngine.initial(),tutorials:{work:{seen:false,completed:false,lastDay:null},engine:{version:1,completed:false,skipped:false,activeModule:null,currentStep:0,modules:{interface:'available',stocks:'available',expeditions:'locked',breeding:'locked',agriculture:'locked',religion:'locked'}}},pending:null,settings:{technical:false,seedReserve:{percent:0,emergency:'protected'}},demographySeason:null,demographyReports:[],metrics:{history:[]},resourceMetrics:{byRegion:{}},faunaMetrics:{byRegion:{}},lastGlobalPop:40,iteration:0};}
// Compatibilità: la priorità Esplorazione della v0.4 non esiste più.
// Le spedizioni in corso sono conservate; i loro rapporti sono gestiti separatamente.
function huntPriority(value){if(value===true)return 2;if(value===false||value==null)return 0;const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(4,Math.floor(n))):0;}
function normalizeSave(o){if(!o.extraction)o.extraction={materiali:1,argilla:0,pietra:0,rame:0,stagno:0,ferro:0};if(!Number.isFinite(Number(o.extraction.argilla)))o.extraction.argilla=0;if(!Number.isFinite(Number(o.extraction.pietra)))o.extraction.pietra=0;
 if(!o||!o.regions||!o.priorities)return o;
 for(const r of Object.values(o.regions)){ClayEngine.ensure(r);StoneEngine.ensure(r);InfrastructureTechniqueEngine.ensure(CivEngine.ensure(r));if(!Number.isFinite(Number(r.fibers)))r.fibers=0;r.fibers=Math.max(0,Number(r.fibers)||0);if(!r.fiberHistory||typeof r.fiberHistory!=='object')r.fiberHistory={obtained:0,used:0,decayed:0,usedBy:{clothing:0,equipment:0,infrastructure:0}};for(const k of ['obtained','used','decayed'])r.fiberHistory[k]=Math.max(0,Number(r.fiberHistory[k])||0);if(!r.fiberHistory.usedBy||typeof r.fiberHistory.usedBy!=='object')r.fiberHistory.usedBy={};for(const k of ['clothing','equipment','infrastructure'])r.fiberHistory.usedBy[k]=Math.max(0,Number(r.fiberHistory.usedBy[k])||0);ensureKnowledge(r);if(r.known>=1&&r.knowledge.territorio.level===0)r.knowledge.territorio.level=1;if(r.known>=2){r.knowledge.territorio.level=Math.max(2,r.knowledge.territorio.level);r.knowledge.percorsi.level=Math.max(1,r.knowledge.percorsi.level);}}
 WorldGen.install(o.world?.defs?o.world:LEGACY_WORLD_V038);
 delete o.priorities.esplorazione;for(const k of ['coltivazione','pesca','allevamento','estrazione'])if(!(k in o.priorities))o.priorities[k]=0;
 for(const r of Object.values(o.regions)){if(typeof r.nameKnown!=='boolean'){const successfullyReturned=(o.expeditionArchive||[]).some(a=>a.region===r.id&&Number(a.data?.survivors)>0&&Number(a.data?.knowledgeSnapshot?.territorio?.level)>=1);r.nameKnown=Boolean(r.pop>0||r.customName||r.known>=2||successfullyReturned);}if(typeof r.discoveredName!=='string')r.discoveredName='';r.known=derivedKnownLevel(r);if(r.local){
    // I vecchi salvataggi congelavano tutte le priorità di attività: manteniamo
    // quelle impostazioni come eccezioni esplicite, senza perderle.
    if(!r.local.priorities)r.local={priorities:{...r.local},hunt:{},harvest:{},policy:null};
    delete r.local.priorities.esplorazione;
    r.local.hunt=(r.local.hunt&&typeof r.local.hunt==='object')?r.local.hunt:{};
    r.local.harvest=(r.local.harvest&&typeof r.local.harvest==='object')?r.local.harvest:{};
    r.local.extraction=(r.local.extraction&&typeof r.local.extraction==='object')?r.local.extraction:{};
    for(const k of ['rame','stagno','ferro'])delete r.local.extraction[k];
    if(!Object.hasOwn(r.local,'policy'))r.local.policy=null;
   }const d=def(r.id);if(d&&!r.ecology)r.ecology=RegionEngine.createState(r.id);if(d&&!r.faunaState)r.faunaState=FaunaEngine.createState(r.id);if(d&&r.faunaState)FaunaEngine.ensure(r,r.id);if(d&&!r.civ)r.civ=CivEngine.createState(r.pop);if(d&&r.civ){LivestockEngine.normalize(r.civ);}if(r.civ)BotanicalKnowledge.ensure(r.civ);TerritorialCrops.ensure(r);if(!r.faunaEvidence||typeof r.faunaEvidence!=='object')r.faunaEvidence={};if(d&&!r.faunaKnowledge){r.faunaKnowledge={};d.fauna.forEach((sp,i)=>r.faunaKnowledge[sp]=r.known>=2?(i<2?'avvistamento':'ignoto'):r.known===1?(i===0?'tracce':'ignoto'):'ignoto');}}
  if(!o.extraction||typeof o.extraction!=='object')o.extraction={};
 for(const k of ['materiali','rame','stagno','ferro']){
   o.extraction[k]=k==='materiali'?huntPriority(o.extraction[k]??1):0;
 }
 if(!Array.isArray(o.eventDone))o.eventDone=[];
 if(!o.speciesCoexistDays||typeof o.speciesCoexistDays!=='object'||Array.isArray(o.speciesCoexistDays))o.speciesCoexistDays={};
 for(const [id,row] of Object.entries(o.speciesCoexistDays)){if(id==='_lastDay')continue;if(!/^r(?:[1-9]|10)$/.test(id)||!row||typeof row!=='object'||Array.isArray(row)){delete o.speciesCoexistDays[id];continue;}for(const [name,days] of Object.entries(row)){if(!EXCEL_FAUNA_MODEL.species[name])delete row[name];else row[name]=Number.isInteger(days)&&days>=0?Math.min(days,7200):0;}}
 o.speciesCoexistDays._lastDay=Number.isInteger(o.speciesCoexistDays._lastDay)?o.speciesCoexistDays._lastDay:0;
 if(!o.eventLab||typeof o.eventLab!=='object')o.eventLab={enabled:false,ledger:{}};
 if(!o.eventLab.ledger||typeof o.eventLab.ledger!=='object'||Array.isArray(o.eventLab.ledger))o.eventLab.ledger={};
 o.eventLab.ledger=EventSchedule59.migrateLedger(o.eventLab.ledger);
 if(!Array.isArray(o.eventLab.deferred))o.eventLab.deferred=[];
 // Salvataggi v1.62 precedenti: nessuna coda esistente. Preservare le righe concluse per idempotenza.
 o.eventLab.deferred=o.eventLab.deferred.filter(x=>x&&typeof x.id==='string'&&Number.isInteger(x.dueDay)&&x.dueDay>=1&&x.dueDay<=100000&&['pending','done','failed'].includes(x.status)&&x.action&&typeof x.action==='object').slice(0,1000);
 try{o.unifiedCatalog=UnifiedCatalog44.clean(o.unifiedCatalog);}catch(_){o.unifiedCatalog=UnifiedCatalog44.default();o.eventLab.enabled=false;}
 // Un salvataggio del vecchio Studio può contenere i quattro eventi
 // dimostrativi preinstallati. Eliminali una sola volta, preservando gli
 // eventi dell'utente e lo stato di popolazione, motori e ledger.
 if(!o.studioEmptyCatalogMigration){
  const obsolete=new Set(['laboratorio-fuoco','avvistamento-fauna','governo-fondazione','governo-riconoscimento']);
  o.unifiedCatalog.events=o.unifiedCatalog.events.filter(e=>!obsolete.has(e.id));
  o.studioEmptyCatalogMigration=1;
 }
 delete o.eventLab.pack; // eliminate duplicate copy: catalog canonical on S
 o.eventLab.enabled=o.eventLab.enabled===true;
 if(o.pending?.kind==='registry-lab'){
  const record=o.eventLab.ledger[o.pending.ledgerId||o.pending.eventId];
  if(!record||record.status!=='pending'||record.key!==o.pending.occurrenceKey||!o.unifiedCatalog.events.some(d=>d.mode==='registry'&&d.id===o.pending.eventId))o.pending=null;
 }
 // Migra esclusivamente decisioni storiche senza alterare le coorti o il ledger
 // degli eventi programmabili.
 if(['social','predator-incident','expedition','abandoned-return','milestone'].includes(o.pending?.kind)){
  o.legacyPendingToResolve=o.pending;
  o.pending=null;
 }
 if(!o.eventPack||o.eventPack.schema!=="miociv-event-pack/2.0")o.eventPack={schema:"miociv-event-pack/2.0",name:"",events:[],ledger:{},skipped:[],importDay:null};

  o.nativeNarratives=NativeNarratives.forSave(o.nativeNarratives);
 o.nativeSlots=NativeSlots.forSave(o.nativeSlots);
 try{o.institutionCatalog=InstitutionCatalog.validate(o.institutionCatalog||InstitutionCatalog.empty());}catch{o.institutionCatalog=InstitutionCatalog.empty();}
 o.social=SocialEngine.normalize(o.social);
  if(!o.tutorials||typeof o.tutorials!=='object')o.tutorials={};
  if(!o.tutorials.work||typeof o.tutorials.work!=='object')o.tutorials.work={seen:Boolean(o.day>1||o.social.workTrial),completed:Boolean(o.social.workTrial),lastDay:null};
  if(['first-work-trial','first-work-compromise'].includes(o.pending?.eventId))o.pending=null;
  for(const q of (o.social.questions||[]))if(q.id==='first-work-priorities'&&['attesa','negoziazione','contestata'].includes(q.status)){
    q.status='archiviata';q.resolvedDay=Number(o.day)||1;
  }
 o.stockTradition=StockEngine.normalize(o.stockTradition,o.policy||'libero',o.regions);
 o.rationPolicy=RationPolicy.valid(o.rationPolicy)?o.rationPolicy:'normale';
 for(const r of Object.values(o.regions||{}))r.protectedFood=Math.min(Math.max(0,Number(r.protectedFood)||0),Math.max(0,Number(r.food)||0));
 for(const r of Object.values(o.regions||{}))HuntingWatch.normalize(r);
 o.foodCustom=FoodDistributionEngine.normalize(o.foodCustom);
 o.workCustom=WorkCustom.normalize(o.workCustom);
 o.carePolicy='tutti';
  if(o.pending?.kind==='community')o.pending=null;
 if(o.pending?.kind==='atlas'&&!o.eventPack.events?.some(e=>e.id===o.pending.eventId))o.pending=null;
 if(o.pending?.kind==='expedition'&&(!EXP_EVENTS[o.pending.eventId]||!(o.expeditions||[]).some(e=>e.id===o.pending.expeditionId)))o.pending=null;
 if(!Array.isArray(o.feed))o.feed=[];
 o.feed=o.feed.filter(x=>!['f1','f2','f3','m18','m44'].includes(x.id));
 if(!Array.isArray(o.expeditionReports))o.expeditionReports=[];if(!Array.isArray(o.expeditionArchive))o.expeditionArchive=[];
 if(!Array.isArray(o.migrations))o.migrations=[];
 if(!Array.isArray(o.transfers))o.transfers=[];
 if(!o.hunt||typeof o.hunt!=='object')o.hunt={};for(const name of Object.keys(o.hunt))o.hunt[name]=huntPriority(o.hunt[name]);
 if(!o.tutorials)o.tutorials={};
 if(!o.tutorials.engine)o.tutorials.engine={version:1,completed:false,skipped:false,activeModule:null,currentStep:0,modules:{interface:'available',stocks:'available',expeditions:'locked',breeding:'locked',agriculture:'locked',religion:'locked'}};
 const te=o.tutorials.engine;te.version=1;te.modules={interface:'available',stocks:'available',expeditions:'locked',breeding:'locked',agriculture:'locked',religion:'locked',...(te.modules||{})};
 if(!Number.isInteger(te.currentStep))te.currentStep=0;
 if(!o.settings)o.settings={technical:false};
 delete o.settings.autopause;
 // Aggiornamento da v1.21.3: un residuo di 0,8 persone NON è un superstite.
 // Tutti gli insediamenti vengono normalizzati a persone intere al caricamento.
 for(const r of Object.values(o.regions)){
   const p=Math.max(0,Math.floor(Number(r.pop)||0));
   if(!r.civ)r.civ=CivEngine.createState(p);
   if(!Array.isArray(r.civ.ageMonths)||r.civ.ageMonths.length!==DemographyV119.months)
     r.civ.ageMonths=DemographyV119.fromLegacy(r.civ,Number(r.pop)||0);
   r.civ.discretePeople=false;
   DemographyV119.reconcile(r.civ,p);
   r.pop=DemographyV119.total(r.civ);
   HealthEngine.normalize(r.civ,r.pop);
 }
 if(!Array.isArray(o.demographyReports))o.demographyReports=[];o.demographySeason=DemographySeasonEngine.normalize(o.demographySeason,o);
 MetricsEngine.normalize(o);
 ResourceMetricsEngine.normalize(o);
 FaunaMetricsEngine.normalize(o);
  for(const region of Object.values(o.regions))FaunaKnowledgeV138.normalize(region,Number(o.day)||1);
 SpeciesExperience.normalize(o);
 DomesticationProgressA.normalize(o);
 BreedingDiscovery.normalize(o);
 for(const e of (o.expeditions||[])){if(!Array.isArray(e.eventObservations))e.eventObservations=[];if(!Array.isArray(e.triggered))e.triggered=[];if(!Number.isFinite(Number(e.eventDecisionCount)))e.eventDecisionCount=0;if(!Number.isFinite(Number(e.eventDeaths)))e.eventDeaths=0;if(!Array.isArray(e.log))e.log=[];if(!Array.isArray(e.foragingSessions))e.foragingSessions=[];e.foragingDays=Math.max(0,Math.floor(Number(e.foragingDays)||0));if(!e.foragingSession||typeof e.foragingSession!=='object')e.foragingSession=null;if(Number(e.foragingBoost)>0&&!e.foragingSession&&Number(e.delay)>0){e.foragingDays=Math.min(2,Math.floor(e.delay));e.foragingSession={started:o.day,days:0,found:0,consumed:0,region:e.phase==='search'?e.region:e.from,planned:e.foragingDays};}e.foragingBoost=0;if(!e.phase){e.phase='outbound';e.phaseProgress=0;e.searchProgress=0;e.searchTarget=(EXP_MODES[e.mode]||EXP_MODES.ordinaria).searchDays;e.delay=0;e.injured=0;e.discoveries=[];e.log=[];e.hungerRisk=0;e.riskBonus=0;e.knowledgeBonus=0;e.samples=0;e.triggered=[];e.food=Number(e.food||0);}RiskPressureEngine.normalize(e);if(e.route&&(!Array.isArray(e.route.path)||!Array.isArray(e.route.outbound)||!Array.isArray(e.route.return)))delete e.route;if(!Number.isFinite(Number(e.departureSkill)))e.departureSkill=clamp(Number(o.regions?.[e.from]?.civ?.skills?.esplorazione)||0,0,100);if(!Number.isFinite(Number(e.departureEquipment)))e.departureEquipment=clamp((Number(o.regions?.[e.from]?.civ?.tools?.esplorazione)||0)/Math.max(1,Number(e.crew)||1),0,1);}
 return o;
}
function load(){
 // Il formato candidato e' isolato: recupero in sola lettura della partita v1.61,
 // senza cancellare o sovrascrivere mai la chiave storica del gioco ufficiale.
 for(const key of ['miociv-v162-unified-pilot-local','miociv-v110-social-local']){
  try{const raw=localStorage.getItem(key);if(!raw)continue;
   const o=JSON.parse(raw);if(o.version!==1||!o.regions?.r1||!o.priorities)continue;
   WorldGen.install(o.world?.defs?o.world:LEGACY_WORLD_V038);
   return normalizeSave(o);
  }catch(e){continue;}
 }
 return baseState();
}
function canSave(){return !S.pending&&!ui.decisionChainActive;}
function save(internal=false){if(!internal&&!canSave())return false;try{localStorage.setItem('miociv-v162-unified-pilot-local',JSON.stringify(S));return true;}catch(e){return false;}}
function def(id){return REGION_DEFS.find(r=>r.id===id)}
function reg(id){return S.regions[id]}
// Il nome entra nella memoria della comunità soltanto dopo un ritorno o una denominazione esplicita.
function officialRegionName(id){const d=def(id),r=reg(id);if(!d||!r)return 'Regione non identificata';return r.customName||r.discoveredName||String(d.name||'').replace(/\s+\d+$/,'');}
function displayName(id){const d=def(id),r=reg(id);if(!d||!r)return 'Regione non identificata';if(r.nameKnown)return officialRegionName(id);return r.known<=0?d.unknown:`Regione ${String(id).replace(/^r/,'')} senza nome`;}
function safeDiscoveredName(id){const d=def(id),r=reg(id),k=ensureKnowledge(r),theme=d?.namingTheme||'generic';if(!d)return '';const seen=faunaVisibile(d,r).length>0,tracks=tracceVisibili(d,r).length>0;
 let supported=theme==='water'?k.acqua.level>=1:theme==='forest'||theme==='grass'||theme==='sparse'?k.flora.level>=1:theme==='routes'?k.percorsi.level>=1:theme==='species'?seen:theme==='fauna'?seen||tracks:theme==='cold'||theme==='arid'||theme==='wet'?k.territorio.level>=2:true;
 if(supported)return String(d.name).replace(/\s+\d+$/,'');
 // Una denominazione non può rivelare un animale, una risorsa o un tratto ancora ignoto.
 const base=WorldGen.nameCatalog.bases[d.type]?.[0]||'Terre',generic=WorldGen.nameCatalog.generic[d.type]||['dell’Orizzonte'];const used=new Set(Object.values(S.regions).filter(x=>x.nameKnown).map(x=>officialRegionName(x.id)));
 for(let i=0;i<generic.length;i++){const name=`${base} ${generic[(Number(id.slice(1))+i)%generic.length]}`;if(!used.has(name))return name;}
 return `${base} del Cammino`;
}
function regionHasCommunicatedName(id){return Boolean(reg(id)?.nameKnown);}

function populationInt(value){return Math.max(0,Math.floor(Number(value)||0))}
function populationCensus(state=S){
 const st=state||{},camps=Object.values(st.regions||{}).reduce((a,r)=>a+populationInt(r.pop),0);
 const expeditions=(st.expeditions||[]).reduce((a,e)=>a+populationInt(e.survivors??e.crew),0);
 // FIX38: i decessi previsti nel piano di ricollocazione non sono ancora avvenuti.
 // Fino alla consegna si contano tutti i partiti; deliverMigration registra le perdite effettive una sola volta.
 const migrations=(st.migrations||[]).reduce((a,m)=>a+(m.delivered?0:populationInt(m.people)),0);
 const carriers=(st.transfers||[]).reduce((a,t)=>a+(t.returned?0:populationInt(t.carriers)),0);
 const travellers=expeditions+migrations+carriers;
 return {total:camps+travellers,camps,travellers,expeditions,migrations,carriers};
}
function populations(){return populationCensus(S).total}
function foodTotal(){return Object.values(S.regions).reduce((a,r)=>a+r.food,0)}
/* v1.40: totale posseduto != cibo utilizzabile. Le riserve protette restano
   contabilizzate, ma non fanno crescere l'autonomia. Le scorte in territori
   disabitati non vengono distribuite automaticamente ai campi. */
function foodAvailabilitySummary(){
 const inhabited=Object.values(S.regions).filter(r=>r.pop>0);
 let need=0,available=0,protectedFood=0,inhabitedFood=0,atRisk=0;
 for(const r of inhabited){
  const currentNeed=Math.max(0,CivEngine.ration(CivEngine.ensure(r)));
  const food=Math.max(0,Number(r.food)||0);
  const protectedHere=StockEngine.held(r);
  const canUse=Math.max(0,food-protectedHere);
  need+=currentNeed;available+=canUse;protectedFood+=protectedHere;inhabitedFood+=food;
  if(currentNeed>0&&canUse/currentNeed<3)atRisk++;
 }
 return {total:foodTotal(),inhabitedFood,protectedFood,available,need,autonomy:need>0?available/need:null,atRisk,camps:inhabited.length};
}
const SeasonalNoticeEmitter={
 event(source){return S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource===source);},
 render(event,context){return String(event?.text||context.fallback||'').replaceAll('{{giornate}}',String(context.days??'')).replaceAll('{{dettaglio}}',context.detail||'');},
 changed(){if(S.day<=1||daySeason()!==1)return false;const event=this.event('season.notice.changed'),idx=season(),details=['I primi segni di crescita tornano nei territori conosciuti.','Le giornate si fanno lunghe e il calore accompagna il lavoro della comunità.','Il paesaggio assume colori più maturi e il popolo osserva ciò che può ancora essere raccolto.','Il freddo entra nella vita quotidiana e modifica attività, viaggi e disponibilità delle risorse.'];note('cronaca',event?.title||seasonNames[idx],this.render(event,{detail:details[idx],fallback:'Il tempo cambia: è cominciata una nuova stagione.'}),'r1');return true;},
 winterWarning(){if(seasons[season()]!=='Autunno')return false;const event=this.event('season.warning.winter-approaching');if(!event)return false;const threshold=Number.isInteger(event.winterWarningDays)?event.winterWarningDays:12,days=91-daySeason(),critical=days===3;if(days!==threshold&&!critical)return false;const camps=Object.values(S.regions).filter(r=>r.pop>0),food=camps.reduce((n,r)=>n+Math.max(0,(r.food||0)-StockEngine.held(r)),0),need=camps.reduce((n,r)=>n+CivEngine.ration(r.civ),0),autonomy=need>0?food/need:99,wood=camps.reduce((n,r)=>n+(r.wood||0),0),wounds=camps.reduce((n,r)=>n+HealthEngine.totals(r.civ).count,0),details=[];if(autonomy<10)details.push('Le provviste accessibili offrono poco margine');if(wood<populations()*0.5)details.push('Il legname raccolto appare limitato');if(wounds>0)details.push('Alcune persone affrontano ancora la convalescenza');if(S.expeditions.length||S.migrations.length||S.transfers.some(t=>!t.returned))details.push('Alcuni gruppi sono ancora lontani dai campi');const detail=details.slice(0,2).join('. ')+(details.length?'.':'La comunità dispone ancora di tempo per preparare ripari, legna e provviste.');note('avvisi',event.title,this.render(event,{days,detail}),null);return true;}
};
function season(){return Math.floor(((S.day-1)%360)/90)}
function year(){return Math.floor((S.day-1)/360)+1}
function daySeason(){return ((S.day-1)%90)+1}
/* v1.42 — PIANIFICAZIONE STAGIONALE.
 * Sono osservazioni delle scorte REALMENTE registrate nel diario statistico
 * delle ultime 361 albe, non stime della produzione futura né informazioni
 * ecologiche nascoste. Nessun cambiamento a produzione, priorità o politiche.
 * Salvataggi vecchi senza osservazioni: nessuna storia viene ricostruita. */
