// RICERCA-03 P3: contratti della UI derivata e della navigazione, senza browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../src/gioco/runtime',name),'utf8');
const src=read('198-projectcenter.jsfrag');
const project=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/02-script.htmlpart'),'utf8').match(/id="canonicalInitialProject">(.*?)<\/script>/s)[1]);
let count=0;const check=(label,fn)=>{fn();console.log('PASS',++count,label);};
const known=new Set(),priorities={a:{costruzione:1,artigianato:1},b:{costruzione:1,artigianato:1}};
const g={S:{settings:{},day:23,regions:{},technologyProgress:{},workCustom:{access:{}},unifiedCatalog:project.catalog,technologyCatalog:project.technologies},
 TechnologyEngine:{known:id=>known.has(id),definitions:{},progressive:{configs:{'prime-abitazioni':{label:'Prime abitazioni'}},prerequisites:()=>true}},
 SaltEvaporationEngine:{known:()=>false,read:r=>r.saltResearch,source:r=>r.brine,methods:{sole:{wood:1,clay:1,work:2,days:2}},narrative:()=>''},
 ACTIVITIES:{costruzione:['Costruzione'],artigianato:['Artigianato']},EconomicVBA:{priority:v=>v},effectivePriorities:id=>priorities[id],
 CivEngine:{workers:c=>c.workers,createState:pop=>({workers:pop}),ration:()=>1},clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),WorkCohorts:{groups:(c,w)=>[{sex:'m',capacity:w/2},{sex:'f',capacity:w/2}]},
 PredatorIncidentEngine:{applyWork:()=>{}},structuredClone,season:()=>0,seasons:[{}],EXCEL_REGION_MODEL:{regions:{}},
 fmt:(v,n)=>Number(v).toFixed(n),esc:v=>String(v),officialRegionName:id=>'Campo '+id,window:{parent:{}},
 document:{addEventListener:()=>{}}};
vm.createContext(g);vm.runInContext(src.slice(0,src.indexOf('\n};')+3)+'\nthis.pc=ProjectCenter;',g);const pc=g.pc,S=g.S;
const navigationSource=read('174-livestockacquisitiond.jsfrag');
vm.runInContext(navigationSource.slice(navigationSource.indexOf('const NavigationRouter={'),navigationSource.indexOf('function openModal(')),g);
S.priorities={costruzione:1,artigianato:1};S.unlocked={costruzione:true,artigianato:true};
const region=id=>({id,known:2,pop:20,wood:4,material:2,animalMaterial:0,clay:3,brine:true});S.regions={a:region('a'),b:region('b')};
S.technologyProgress['prime-abitazioni']={experimentAvailable:true,experimentEnabled:true};
check('un campo idoneo evita allarme globale',()=>{S.regions.a.wood=0;assert.equal(pc.currentWarnings().length,0);});
check('un avviso, due territori e cause effettive',()=>{priorities.b.costruzione=0;const w=pc.currentWarnings();assert.equal(w.length,1);assert.equal(w[0].rows.length,2);assert.equal(w[0].rows[0].records[0].destination,'materials');assert.equal(w[0].rows[1].records[0].destination,'directive');assert.match(pc.warningMarkup(w[0]),/data-research-region="b"/);});
check('più cause nello stesso avviso',()=>{S.regions.a.material=0;assert.equal(pc.currentWarnings()[0].rows[0].records.length,2);});
check('rimozione immediata, senza alba',()=>{priorities.b.costruzione=1;assert.equal(pc.currentWarnings().length,0);assert.equal(S.day,23);});
check('sospensione volontaria esclusa',()=>{priorities.b.costruzione=0;S.technologyProgress['prime-abitazioni'].experimentEnabled=false;assert.equal(pc.currentWarnings().length,0);});
check('prove salina prenotata: cause e raggruppamento',()=>{for(const r of Object.values(S.regions)){r.saltResearch={queued:{status:'queued',method:'sole'},trials:[]};r.wood=0;r.clay=0;}const w=pc.currentWarnings();assert.equal(w.length,1);assert.equal(w[0].technology,'evaporazione-sale');assert.equal(w[0].rows.length,2);assert.equal(w[0].rows[0].records.length,2);});
check('lettura non muta lo stato o la cronaca',()=>{const before=JSON.stringify(S);pc.currentWarnings();assert.equal(JSON.stringify(S),before);});
check('normale osservazione non genera avvisi',()=>{for(const r of Object.values(S.regions)){r.saltResearch={active:{status:'active',method:'sole',cost:{paid:true}},trials:[]};}assert.equal(pc.currentWarnings().length,0);});
check('fonte assente ha collegamento al territorio',()=>{S.regions.a.brine=false;assert.equal(pc.currentWarnings()[0].rows[0].records[0].destination,'territory');});
check('materiale attivo: lavoro non assegnabile è un impedimento',()=>{delete S.regions.a.saltResearch;delete S.regions.b.saltResearch;S.regions.a.technologyAttempts={'salatura-alimenti':{active:{status:'active',workRequired:3,workDone:1}}};priorities.a.artigianato=0;assert.equal(pc.currentWarnings()[0].technology,'salatura-alimenti');});
check('materiale attivo: lavoro concluso non genera avvisi',()=>{S.regions.a.technologyAttempts['salatura-alimenti'].active.workDone=3;assert.equal(pc.currentWarnings().length,0);});
check('scoperta salatura: link trattamento, solo se acquisita',()=>{const p={eventId:'scoperta-salatura',regionId:'a'};assert.equal(pc.discoveryPresentation(p),null);known.add('salatura');const info=pc.discoveryPresentation(p);assert.equal(info.route.target,'salted');assert.equal(info.route.region,'a');assert.match(pc.discoveryMarkup(info),/Conoscenza acquisita/);});
check('risultato prova non presentato come acquisizione',()=>{assert.equal(pc.discoveryPresentation({eventId:'salatura-alimenti-esito'}),null);});
check('conoscenza senza comando diretto: nessun link artificiale',()=>{known.add('forni');const i=pc.discoveryPresentation({eventId:'scoperta-forni'});assert(i);assert.equal(i.route,null);});
check('un solo pulsante Continua e dispatcher distinti',()=>{const modal=read('176-tech_pie_colors.jsfrag');const line=modal.split('\n').find(l=>l.includes('ProjectCenter.discoveryMarkup(discovery)'));assert.equal((line.match(/data-ack-discovery=/g)||[]).length,1);assert.match(line,/data-discovery-navigate=/);assert.match(read('189-eventactivationinspectorfix4.jsfrag'),/\[data-discovery-navigate\]/);});
// Il contratto esercita il vero generatore di conferma: salvataggio prima della UI.
const modal=read('176-tech_pie_colors.jsfrag');
const ackSource=modal.slice(modal.indexOf('function* acknowledgeDiscoveryFlow'),modal.indexOf('function resolveEvent('));
const nodes={overlay:{},closeModal:{}},routes=[],speeds=[];
Object.assign(g,{ui:{previousSpeed:2},SaveManager:{status:()=>({blocked:false})},EventLab:{informationValid:()=>true,promoteInformation:state=>{state.pending=state.eventLab.informationQueue.shift()||null;}},EventSchedule59:{done:r=>({...r,status:'done'})},renderAll:()=>{},modalEvent:()=>{},setSpeed:v=>speeds.push(v),$:id=>nodes[id],announce:()=>{}});
const temporal=read('189-eventactivationinspectorfix4.jsfrag');g.Operations={status:()=>({stopRequested:false})};vm.runInContext(temporal.slice(temporal.indexOf('const PauseCoordinator={'),temporal.indexOf('function animateAuto(')),g);
vm.runInContext(navigationSource.slice(navigationSource.indexOf('function resumeAfterNarrativeModal('),navigationSource.indexOf('function closeModal(')),g);
vm.runInContext(ackSource+'\nthis.ack=acknowledgeDiscoveryFlow;',g);
const navigate=pc.navigate;pc.navigate=(route,highlight)=>{routes.push({route,highlight});g.ui.modal='test-destination';return true;};
const pending=id=>({kind:'registry-discovery',eventId:id,occurrenceKey:id,ledgerId:id});
g.S={...S,pending:pending('scoperta-salatura'),eventLab:{ledger:{'scoperta-salatura':{},'scoperta-forni':{}},informationQueue:[pending('scoperta-forni')]}};
const route={destination:'preservation',target:'salted',region:'a'};
const run=(routeArg,ok=true)=>{const it=g.ack(null,routeArg);assert(!it.next().done);return it.next(ok).value;};
check('conferma fallita non apre il collegamento né consuma il popup',()=>{const before=JSON.stringify(g.S);assert.equal(run(route,false),false);assert.equal(JSON.stringify(g.S),before);assert.equal(routes.length,0);});
check('collegamento in coda aspetta la prossima presa visione',()=>{assert.equal(run(route),true);assert.equal(g.S.pending.eventId,'scoperta-forni');assert.equal(routes.length,0);assert.equal(speeds.length,0);assert.equal(g.ui.discoveryNavigation.nextKey,'scoperta-forni');assert(!Object.hasOwn(g.S,'discoveryNavigation'));});
check('dopo ultima scoperta apre una volta, ripresa solo a chiusura',()=>{assert.equal(run(null),true);assert.equal(g.S.pending,null);assert.equal(routes.length,1);assert.equal(routes[0].route,route);assert.equal(routes[0].highlight,true);assert.equal(g.ui.resumeOnClose,true);assert.equal(g.ui.previousSpeed,2);assert.equal(g.ui.discoveryNavigation,null);assert.equal(speeds.length,0);});
pc.navigate=navigate;
console.log('PASS RICERCA-03 EFG P3',count,'contratti mirati');
// Correttivo EFG: esercitare i generatori reali, con commit esplicito o rifiutato.
const x={structuredClone,document:{getElementById:()=>({textContent:'{}'})},EventLabRules:{clean:v=>v,schema:2,preview:()=>({eligible:true})},
 UnifiedCatalogRules44:{asRegistry:c=>({schema:2,drafts:c.events})},NarrativeVariantContract:{valid:()=>true,choose:()=>null},NativeSlotRegistry:{},
 SocialEngine:{normalize:()=>({formative:{}})},UnifiedCatalogFacts55:{stocks:()=>({})},populations:()=>20,SacredSpeciesSelector:{find:()=>null},SacredContext20:{compose:(_,v)=>v},
 TechnologyEngine:{known:()=>false},UnifiedConditionBridge511:{observe:c=>({pass:c.value==='hearth'}),readGame:()=>{}},
 SaveManager:{status:()=>({blocked:false})},ui:{},$:()=>({}),renderAll:()=>{},modalEvent:()=>{},closeModal:()=>{},announce:()=>{}};
vm.createContext(x);
vm.runInContext(temporal.slice(temporal.indexOf('const PauseCoordinator={'),temporal.indexOf('function animateAuto(')),x);
const obj=(file,name)=>{const s=read(file),i=s.indexOf('const '+name+'=');return s.slice(i,s.indexOf('\n};',i)+3);};
vm.runInContext(obj('134-eventschedule59.jsfrag','EventSchedule59')+'\n'+obj('058-technologyattemptengine.jsfrag','TechnologyAttemptEngine')+'\n'+obj('163-eventlab.jsfrag','EventLab')+'\n'+obj('197-suspendedtrials.jsfrag','SuspendedTrials')+'\nthis.lab=EventLab;this.engine=TechnologyAttemptEngine;this.suspend=SuspendedTrials;',x);
x.lab.institutionPilotReady=()=>false;
const cases={'conservazione-alimenti-esito':['conservazione-alimenti','hearth','rinviare','affumicatura'],'cucitura-pelli-esito':['cucitura-pelli','bind-edges','fermare','cucitura-pelli'],'depositi-dedicati-secondo-tentativo':['depositi-dedicati','cover-scattered','fermarsi','depositi-dedicati']};
const setup=(id,confirmed=false)=>{
 const [family,method,stop,branch]=cases[id],event=structuredClone(project.catalog.events.find(e=>e.id===id));
 // The fixture removes only schedule randomness; catalog choices, ledger, dispatcher and review are real.
 event.activation={mode:'repeat',chance:100,cooldownDays:0,maxOccurrences:null,cooldownFrom:'resolved'};
 const attempt={id:'a1',status:'done',reviewed:false,resultReady:true,method,branch,technology:family,outcome:'partial',sample:{category:'meat',quality:90},observations:['smoke-change-observed']};
 const track={attempts:[attempt],lastAttemptReviewed:false,lastMethod:method,active:null,observations:{},failures:{},usefulResults:{[branch]:confirmed?2:0},confirmed:{[branch]:confirmed}};
 x.S={day:20,morale:50,iteration:0,feed:[],regions:{r1:{id:'r1',pop:20,wood:18.589,technologyAttempts:{[family]:track}}},eventLab:{enabled:true,ledger:{}},unifiedCatalog:{events:[event]},suspendedTrials:[]};
 x.engine.ensure(x.S.regions.r1,family);
 return {event,family,stop,track,attempt};
};
for(const id of Object.keys(cases))check('risultato atomico, rinvio e ripresa: '+id,()=>{
 const {event,family,stop}=setup(id),before=JSON.stringify(x.S),failed=x.lab.evaluateNowFlow(null,{id});
 const staged=failed.next().value.state;assert(staged.pending.reviewedResult);assert.equal(staged.regions.r1.technologyAttempts[family].attempts[0].reviewed,true);assert.equal(failed.next(false).value,false);assert.equal(JSON.stringify(x.S),before);
 const registration=x.lab.evaluateNowFlow(null,{id});assert.equal(registration.next().value.operation,'event-registration');assert.equal(registration.next(true).value,true);
 const p=x.S.pending,record=x.lab.reviewedResult(p,event);assert(record);assert.equal(record.attemptId,'a1');assert.equal(x.lab.resultInformationOnly(event,p),false);
 const suspend=x.suspend.suspendFlow();const saved=suspend.next().value.state;assert.equal(saved.pending,null);assert.equal(saved.suspendedTrials[0].pending.reviewedResult.attemptId,'a1');assert.equal(saved.regions.r1.wood,18.589);assert.equal(suspend.next(true).value,true);
 // Rehydrate serialized state as IndexedDB would; no claim that browser persistence ran.
 x.S=JSON.parse(JSON.stringify(x.S));const resume=x.suspend.resumeFlow(0),reopened=resume.next().value.state;x.S=reopened;assert.equal(resume.next(true).value,true);
 const choice=x.lab.event(x.S.pending).choices.find(c=>c[2]===stop),commit=x.lab.commitFlow(x.S.pending,0,choice);const q=commit.next().value;assert.equal(q.state.regions.r1.technologyAttempts[family].attempts[0].reviewedDay,20);assert.equal(q.state.regions.r1.wood,18.589);assert.equal(q.state.suspendedTrials.length,0);assert.equal(q.state.projectResults[0].regionId,'r1');assert.equal(q.state.eventLab.ledger[id].history.length,1);assert.equal(commit.next(true).value.ok,true);
 assert.equal(x.lab.commitFlow(p,0,choice).next().value.ok,false);assert.equal(x.S.feed.length,1);
});
check('resoconto confermato: sola presa visione e nessun rinvio',()=>{const {event}=setup('conservazione-alimenti-esito',true);const it=x.lab.evaluateNowFlow(null,{id:event.id});it.next();assert.equal(it.next(true).value,true);assert(x.lab.resultInformationOnly(event));assert(!x.suspend.enabled(x.S.pending));assert.equal(x.lab.event(x.S.pending).choices.length,1);assert.equal(x.lab.event(x.S.pending).choices[0][0],'Continua');});
check('osservazioni generiche ridondanti, non indizi autentici',()=>{assert.equal(pc.distinctObservations({outcome:'partial',observations:['essiccazione-partial','method-incompatible','method-incompatible']}).length,1);assert.equal(pc.distinctObservations({outcome:'useful',observations:['depositi-dedicati-useful','dedicated-space-useful']}).length,1);});
check('diagnostica distingue ricetta e osservazione senza lavoro',()=>{g.S.settings.technical=true;const a={cost:{work:2,consumedAtStart:true},workRequired:0,workDone:0};assert.match(pc.costDetails(a),/Lavoro di preparazione previsto/);assert(pc.diaryFields(a).some(([k,v])=>k==='Lavoro durante l’osservazione'&&v==='Non richiesto'));g.S.settings.technical=false;assert(!pc.costDetails(a).includes('Lavoro'));});
const dev=read('188-metricsengine.jsfrag');vm.runInContext(dev.slice(dev.indexOf('const devStockLabels='),dev.indexOf('function devResourcePanel('))+'\n'+dev.slice(dev.indexOf('function* applyDevResourceFlow()'),dev.indexOf('\n}',dev.indexOf('function* applyDevResourceFlow()'))+2)+'\nthis.dev=applyDevResourceFlow;',x);
check('DEV svuotamento visualizzato arrotondato e rifiuto eccedenza reale',()=>{x.S={devMode:true,day:1,regions:{r1:{id:'r1',pop:20,wood:18.589}}};const inputs={devResourceRegion:{value:'r1'},devResourceOperation:{value:'remove'},devResourceAmount:{value:'18.60'},devResourceQuality:{disabled:true},devResourceStock:{value:'wood'},devResources:{}};Object.assign(x,{$:id=>inputs[id],fmt:(n,d)=>Number(n).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d}),canSave:()=>true,displayName:()=>'',confirm:()=>true,devControls:()=>{}});assert.match(x.dev().next().value,/fuori limite/);inputs.devResourceAmount.value='18.59';const it=x.dev(),q=it.next().value;assert.equal(q.state.regions.r1.wood,0);assert.equal(x.S.regions.r1.wood,18.589);assert.match(it.next(false).value,/non riuscito/);});
// FINAL-POLISH-01: use actual ProjectCenter presentation functions, no synthetic renderer.
check('POLISH: contesto territoriale storico e sospeso, nessuna attribuzione globale',()=>{
 const before=JSON.stringify(g.S);assert.equal(pc.contextRegionPrefix({regionId:'a'}),'Campo a · ');
 assert.equal(pc.contextRegionPrefix({pending:{reviewedResult:{regionId:'b'}}}),'Campo b · ');
 assert.equal(pc.contextRegionPrefix({pending:{regionId:'a'}}),'Campo a · ');
 assert.equal(pc.contextRegionPrefix({}),'');assert.equal(pc.contextRegionPrefix({regionId:'missing'}),'');assert.equal(JSON.stringify(g.S),before);
});
check('POLISH: resoconto utile senza esito ripetuto e conferma unica, indizio preservato',()=>{
 const attempt={technology:'conservazione-alimenti',method:'hearth-distant',outcome:'useful',sample:{category:'meat'},observations:['affumicatura-useful','affumicatura-confirmed','smoke-change-observed']};
 g.S.settings.technical=false;const html=pc.attemptDetails({attempt,technology:attempt.technology});
 assert(!html.includes('La prova ha dato un risultato utile'));assert.equal((html.match(/prove utili ripetute/g)||[]).length,1);assert(!html.includes('Le prove ripetute hanno confermato'));assert.match(html,/cambiamenti dovuti al fumo/);assert(!html.includes('Dati tecnici integrali'));
 assert(pc.distinctObservations(attempt).some(v=>v.includes('confermato')));
});
check('POLISH: lavoro previsto esplicito, JSON separato e chiuso, assenza in vista giocatore',()=>{
 const attempt={technology:'conservazione-alimenti',method:'hearth',outcome:'useful',cost:{work:3,consumedAtStart:true},workRequired:0,workCompleted:0};
 const before=JSON.stringify(attempt);g.S.settings.technical=true;
 assert(pc.diaryFields(attempt).some(([k,v])=>k==='Lavoro di preparazione previsto (ricetta)'&&v==='3.00'));
 const html=pc.attemptDiagnostics(attempt);assert.match(html,/<details><summary>Dati tecnici integrali<\/summary><pre>/);assert(!html.includes('<details open'));assert.match(html,/Non richiesto/);assert.equal(JSON.stringify(attempt),before);
 g.S.settings.technical=false;assert.equal(pc.attemptDiagnostics(attempt),'');
});
console.log('PASS EFG finale',count,'contratti mirati complessivi');
