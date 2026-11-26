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
const region=id=>({id,pop:20,wood:4,material:2,animalMaterial:0,clay:3,brine:true});S.regions={a:region('a'),b:region('b')};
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
