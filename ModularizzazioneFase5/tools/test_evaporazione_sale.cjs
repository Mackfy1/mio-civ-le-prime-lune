'use strict';
// Sei gruppi deterministici sui motori reali; fixture controllate, nessuna partita naturale.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),a=require('node:assert/strict');
const root=path.resolve(__dirname,'../src/gioco/runtime');
const ctx=vm.createContext({console,Math,clamp:(v,min,max)=>Math.max(min,Math.min(max,v))});
function load(file,name){const s=fs.readFileSync(path.join(root,file),'utf8');return vm.runInContext(s.slice(0,s.indexOf('\n};')+3)+'\n'+name,ctx);}
const tech=ctx.TechnologyEngine=load('055-technologyengine.jsfrag','TechnologyEngine');
ctx.EnvironmentEngine={read:s=>s};ctx.EconomicVBA=load('028-economicvba.jsfrag','EconomicVBA');
const e=ctx.SaltEvaporationEngine=load('086-saltevaporationengine.jsfrag','SaltEvaporationEngine');
function fresh(){const r={id:'r1',pop:20,wood:100,clay:100,salt:0,ecology:{deposits:{sale:{kind:'brine',stock:0,scoperto:true}}}};ctx.S={day:1,regions:{r1:r},technologyProgress:{},environment:{temperatureC:25,relativeHumidityPct:40,precipitationMm:0}};return [ctx.S,r];}
function trial(s,r,m){a(e.start(s,m).ok);const wood=r.wood,clay=r.clay; a.equal(e.commitTrial(r,s.day,0,s),0);a.equal(r.wood,wood);a.equal(r.clay,clay);a.equal(e.commitTrial(r,s.day,e.methods[m].work,s),e.methods[m].work);a.equal(e.commitTrial(r,s.day,99,s),0);const finish=s.day+e.methods[m].days;for(let d=s.day;d<finish;d++){e.step(r,d,s);a(e.ensure(r).active);}s.day=finish;e.step(r,finish,s);a.equal(e.ensure(r).active,null);const t=e.unreviewed(r);a.equal(t.completedDay,finish);a.equal(wood-r.wood,e.methods[m].wood);a.equal(clay-r.clay,e.methods[m].clay);return t;}
// 1. Durate fisse, risorse una volta sola, risultati e presa visione per 3 climi.
for(const weather of [{temperatureC:25,relativeHumidityPct:40,precipitationMm:0},{temperatureC:2,relativeHumidityPct:90,precipitationMm:0},{temperatureC:15,relativeHumidityPct:99,precipitationMm:9}])for(const m of Object.keys(e.methods)){const [s,r]=fresh();s.environment=weather;const t=trial(s,r,m);a.equal(t.outcome,m==='terra'?'null':m==='ombra'?(weather.temperatureC<8||weather.precipitationMm>0?'null':'partial'):m==='sole'&&(weather.temperatureC<8||weather.precipitationMm>5)||m==='fuoco'&&weather.precipitationMm>5?'partial':'useful');a(!e.start(s,m).ok);a(e.review(s,r.id,t.id).ok);a(!e.review(s,r.id,t.id).ok);a.equal(r.ecology.deposits.sale.stock,0);a.equal(r.salt,0);}
console.log('PASS 1: quattro metodi, tre climi, tempi fissi e costi/revisione unici');
// 2. Errori atomici e familiarità per albe realmente distinte, non per giorno globale.
{const [s,r]=fresh();r.wood=0;r.clay=0;a(!e.start(s,'fuoco').ok);a(!e.start(s,'terra').ok);a(!e.ensure(r).queued);for(let d=100;d<105;d++){e.step(r,d,s);e.step(r,d,s);}a.equal(e.ensure(r).familiarityDays,5);a(e.familiar(s));r.ecology.deposits.sale.scoperto=false;a(!e.start(s,'sole').ok);a(!e.source(r));}
console.log('PASS 2: risorse/fonte insufficienti e familiarità persistente senza duplicazioni');
// 3. Conferme solo con stesso metodo, occasioni distinte ed entrambe esaminate.
for(const methods of [['sole','fuoco'],['sole','sole'],['fuoco','fuoco']]){let [s,r]=fresh();for(const m of methods){const t=trial(s,r,m);a(!e.discover(s).ok);a(e.review(s,r.id,t.id).ok);s.day++;}a.equal(e.repeated(s),methods[0]===methods[1]);if(methods[0]===methods[1]){a(e.discover(s).ok);a(tech.known('evaporazione-sale',s));a(!tech.known('salatura',s));a(!e.discover(s).ok);s=JSON.parse(JSON.stringify(s));a(tech.known('evaporazione-sale',s));a.equal(s.regions.r1.salt,0);}}
console.log('PASS 3: scoperta automatica unica, rami distinti, serializzazione');
// 4. Produzione ordinaria per fasi: 100 lotti per metodo, stessi costi complessivi.
for(const method of ['sole','fuoco']){const [s,r]=fresh();tech.discover('evaporazione-sale',s);r.saltProduction={method,priority:1};let work=0;const wood=r.wood;
 for(let i=0;i<100;i++){const start=s.day;work+=e.produce(r,start,.4,s).workUsed;a.equal(e.produce(r,start,100,s).workUsed,0);s.day++;work+=e.produce(r,s.day,.6,s).workUsed;
  if(method==='sole'){const finish=s.day+10;e.step(r,finish-1,s);a.equal(e.ensure(r).production.batches.length,i);s.day=finish;e.step(r,s.day,s);a.equal(e.produce(r,s.day,0,s).output,0);work+=e.produce(r,s.day,.2,s).workUsed;}
  else{s.day++;work+=e.produce(r,s.day,2,s).workUsed;}
  s.day++;
 }a(Math.abs(r.salt-60)<1e-8);a(Math.abs(work-(method==='sole'?120:300))<1e-8);a(Math.abs(wood-r.wood-(method==='sole'?0:80))<1e-8);a.equal(r.ecology.deposits.sale.stock,0);
}
{const [s,r]=fresh();tech.discover('evaporazione-sale',s);r.saltProduction={method:'fuoco',priority:1};r.wood=0;a.equal(e.produce(r,1,100,s).workUsed,0);a.equal(e.ensure(r).production.active,null);r.saltProduction.priority=0;a.equal(e.productionDemand(r,1,s),0);}
for(const [weather,solar,fire] of [[{temperatureC:25,relativeHumidityPct:40,precipitationMm:0},1,1],[{temperatureC:2,relativeHumidityPct:60,precipitationMm:0},.4,.9],[{temperatureC:15,relativeHumidityPct:99,precipitationMm:9},.15,.75]])for(const method of ['sole','fuoco']){const [s,r]=fresh();s.environment=weather;tech.discover('evaporazione-sale',s);r.saltProduction={method,priority:1};e.produce(r,1,1,s);const finish=method==='sole'?11:2;e.step(r,finish,s);e.produce(r,finish,method==='sole'?.2:2,s);a(Math.abs(r.salt-.6*(method==='sole'?solar:fire))<1e-8);}
console.log('PASS 4: 200 lotti per fasi, costi e rese climatiche invariati');
// 5. Coorti reali: nessuna duplicazione e rispetto del divieto culturale.
ctx.WORK_NAMES=['raccolta','caccia','artigianato','estrazione','allevamento','coltivazione','pesca'];
ctx.AGE_BANDS_V119=[{name:'adulti',from:0,to:1,work:1}];ctx.DemographyV119={months:1};ctx.DemographySex={ensure:()=>({m:[6],f:[4]})};ctx.HungerEngine={ensure:()=>[0],capacityForBand:()=>1};ctx.NutritionCohorts={active:()=>false};
ctx.WorkCohorts=load('041-workcohorts.jsfrag','WorkCohorts');ctx.WorkCustom={rule:()=> 'tutti',allows:(activity,sex)=>activity!=='artigianato'||sex==='m'};ctx.effectivePriorities=()=>({artigianato:1,estrazione:1});ctx.RegionEngine={ensure:r=>r.ecology};ctx.FaunaEngine={ensure:()=>({})};ctx.EXCEL_CIV_MODEL={terrain:{p:{pesca:0}}};ctx.EXCEL_REGION_MODEL={regions:{r1:{terreno:'p'}}};ctx.effectiveHarvest=()=>({});ctx.effectiveExtraction=()=>({materiali:1});ctx.LivestockEngine={active:()=>false};ctx.rPopHasFields=()=>false;
ctx.EquipmentEngine={constructionDemand:()=>false};const work=load('043-workengine.jsfrag','WorkEngine');
{const [s,r]=fresh();let p=work.plan(r,{},10,'Estate',{saltTrial:{work:2}});a.equal(p.saltReserved,2);a(Math.abs(p.cohorts.reduce((n,g)=>n+Object.values(g.jobs).reduce((x,y)=>x+y,0),0)-10)<1e-8);a(p.cohorts.every(g=>Object.values(g.jobs).reduce((x,y)=>x+y,0)<=g.capacity+1e-8));let shares={...p.assignments};const before=shares.estrazione;work.actualize(p,shares,'estrazione',1);a.equal(shares.estrazione,1);a.equal(p.cohorts.reduce((n,g)=>n+(g.jobs.estrazione||0),0),1);p=work.plan(r,{},1,'Estate',{saltTrial:{work:2}});a.equal(p.saltReserved,0);ctx.WorkCustom.allows=()=>false;p=work.plan(r,{},10,'Estate',{saltTrial:{work:1}});a.equal(p.saltReserved,0);}
console.log('PASS 5: WorkEngine/WorkCohorts reali, rollback insufficienza, divieti culturali');
// 6. Catalogo: le altre 90 schede restano byte-equivalenti come oggetti JSON.
const cp=require('node:child_process');const file='ModularizzazioneFase5/src/02-script.htmlpart';
const read=s=>JSON.parse(s.match(/>([\s\S]*)<\/script>/)[1]);const old=read(cp.execFileSync('git',['show','a6fc468:'+file],{encoding:'utf8',maxBuffer:10e6}));const now=read(fs.readFileSync(path.resolve(__dirname,'../src/02-script.htmlpart'),'utf8'));
const saltIDs=new Set(['sale-tracce-acqua','sale-prove-acqua','sale-residuo-prove','sale-procedimento','sale-nuova-pratica']);a.equal(now.catalog.events.length,99);a.deepEqual(now.catalog.events.filter(x=>!saltIDs.has(x.id)&&!x.id.startsWith('prime-abitazioni-')),old.catalog.events.filter(x=>!saltIDs.has(x.id)&&!x.id.startsWith('prime-abitazioni-')));a.equal(now.technologies.technologies.filter(t=>t.id==='evaporazione-sale').length,1);
console.log('PASS 6: 99 eventi; esclusi dal confronto i 4 inneschi e 4 informative RICERCA-03; altre catene invariate');

// Le viste di ricerca e i comandi DEV hanno test dedicati: confrontare qui le funzioni preesistenti non coinvolte.
// developerChainPanel è ora coperto dai test del clic e delle guardie UI; le altre funzioni restano confrontate integralmente.
const withoutResearchView=s=>s.replace(/function developerChainPanel\(\)\{[\s\S]*?\n\}\n(?=const devStockLabels)/,'').replace("'research-active':'Ricerca progressiva autorizzata','research-paused':'Ricerca disponibile, non autorizzata o sospesa',",'').replace(/<details><summary>Ricerca progressiva · diagnostica DEV<\/summary>[\s\S]*?<\/details>/,'');
// SAVE-02B: solo le otto sostituzioni autorizzate della migrazione SAVE-01C.
const lab='ModularizzazioneFase5/src/gioco/runtime/188-metricsengine.jsfrag';
let expected=withoutResearchView(cp.execFileSync('git',['show','a6fc468:'+lab],{encoding:'utf8',maxBuffer:10e6})).split('function expeditionPhaseText')[1];
const persistenceChanges=[
  [
    "function applyDevResource(){",
    "function applyDevResource(...args){return PersistenceFlow.sync(applyDevResourceFlow(...args));}\nfunction applyDevResourceAsync(...args){return OrdinaryCommands.run('applyDevResource',()=>applyDevResourceFlow(...args));}\nfunction* applyDevResourceFlow(){"
  ],
  [
    " if(!ProjectCenter.persist(next))return 'Salvataggio non riuscito. Nessuna scorta modificata.';",
    " if(!(yield {state:next,operation:'dev-resource'}))return 'Salvataggio non riuscito. Nessuna scorta modificata.';"
  ],
  [
    "function devCommit(){save(true);renderAll();devControls();}",
    "function devCommit(...args){return PersistenceFlow.sync(devCommitFlow(...args));}\nfunction devCommitAsync(...args){return OrdinaryCommands.run('devCommit',()=>devCommitFlow(...args));}\nfunction* devCommitFlow(){if(!(yield* ordinarySaveFlow(true)))return false;renderAll();devControls();}"
  ],
  [
    "function applyDeveloperSetup(initializing=false){",
    "function applyDeveloperSetup(...args){return PersistenceFlow.sync(applyDeveloperSetupFlow(...args));}\nfunction applyDeveloperSetupAsync(...args){return OrdinaryCommands.run('applyDeveloperSetup',()=>applyDeveloperSetupFlow(...args));}\nfunction* applyDeveloperSetupFlow(initializing=false){"
  ],
  [
    " if(!initializing){renderAll();save(true);}return true;",
    " if(!initializing){if(!(yield* ordinarySaveFlow(true)))return false;renderAll();}return true;"
  ],
  [
    "document.getElementById('devSetupScreen').addEventListener('click',e=>{",
    "document.getElementById('devSetupScreen').addEventListener('click',async e=>{"
  ],
  [
    "||!applyDeveloperSetup())return;closeDeveloperSetup();",
    "||!(await applyDeveloperSetupAsync(false)))return;closeDeveloperSetup();"
  ],
  [
    "   const p=JSON.parse(await file.text());",
    "   const p=JSON.parse(Operations.requireIdle(await file.text()));"
  ]
];
// A10: esclusivamente due letture del pannello DEV, senza modifiche operative.
persistenceChanges.push(['const t=TechnologyEngine.ensure(id);','const t=TechnologyEngine.read(id);'],['!!TechnologyEngine.ensure(k)?.discovered','TechnologyEngine.known(k)']);
for(const [before,after] of persistenceChanges){a.equal(expected.split(before).length,2,'Sostituzione storica non univoca');expected=expected.replace(before,after);}
// EFG P1: il rapporto del bersaglio è in Impostazioni (Vista tecnica); la condizione interna è osservabile solo con quella vista.
const presentationChanges=[
  ['${developerTargetReport()}${developerChainPanel()}','${developerChainPanel()}'],
  [' · condizione ${Math.round(f.condition*100)}% · semi',"${S.settings.technical?' · condizione '+Math.round(f.condition*100)+'%':''} · semi"]
];
for(const [before,after] of presentationChanges){a.equal(expected.split(before).length,2,'Presentazione storica non univoca');expected=expected.replace(before,after);}
// FINAL-POLISH-01: comportamento DEV già approvato (svuotamento al valore mostrato).
{
 const before="  after=operation==='add'?before+amount:operation==='remove'?before-amount:amount;";
 const after="  // L'operatore può svuotare la scorta usando esattamente il valore mostrato.\n  const displayed=Number(fmt(before,2).replaceAll('.','').replace(',','.'));\n  after=operation==='add'?before+amount:operation==='remove'?(amount>0&&amount===displayed?0:before-amount):amount;";
 a.equal(expected.split(before).length,2,'Correzione FINAL-POLISH-01 non univoca');expected=expected.replace(before,after);
}
// UI-01 P01.2: due sole proiezioni DEV distaccate, nei rispettivi lettori.
for(const prefix of ['function devControls(resourceRegion){\n if(!S.devMode)return;\n ', 'function devDraftFromState(){\n ']){
 const before=prefix+'const r=devRegion(),c=r?CivEngine.ensure(r):null;',after=prefix+'const r=structuredClone(devRegion()),c=r?CivEngine.ensure(r):null;';
 a.equal(expected.split(before).length,2,'Lettura DEV storica non univoca');expected=expected.replace(before,after);
}
// UI-01 P01.3: raccordi di consultazione, transizioni e guardia DEV, confrontati puntualmente.
for(const [before,after,count] of [
 ["if(S.pending?.kind==='expedition'){modalEvent();return;}","if(S.pending?.kind==='expedition'&&!ui.pendingConsultation){modalEvent();return;}",2],
 ["function mainMenuShow(){pause();document.getElementById('mainMenu').hidden=false;}","function mainMenuShow(){document.getElementById('mainMenu').hidden=false;pauseForInterface();}",1],
 ["else if(S.day===1&&!S.origin?.seen){} };","else if(S.day===1&&!S.origin?.seen){}else resumeAfterNarrativeModal(); };",1],
 [" pause();closeModal();devSetupFromMenu=fromMenu;"," document.getElementById('devSetupScreen').hidden=false;pauseForInterface();closeModal();devSetupFromMenu=fromMenu;",1],
 ["function* applyDeveloperSetupFlow(initializing=false){\n","function* applyDeveloperSetupFlow(initializing=false){\n if(!initializing&&!canSave())return false;\n",1],
 ["closeDeveloperSetup();mainMenuHide();return;}","closeDeveloperSetup();mainMenuHide();PauseCoordinator.resume();return;}",1]
]){a.equal(expected.split(before).length,count+1,'Sostituzione P01.3 non univoca');expected=expected.replaceAll(before,after);}
// P01.4: tre soli metadati di rotta, confronto storico integrale conservato.
for(const [before,after] of [
 [" openModal(modalShell('CRONACA DELLA SPEDIZIONE',displayName(e.region),body));"," openModal(modalShell('CRONACA DELLA SPEDIZIONE',displayName(e.region),body),'action',NavigationRouter.route('exp-log:'+id,()=>showExpeditionLog(id),()=>S.expeditions.some(x=>x.id===id)));"],
 [" openModal(modalShell('SPEDIZIONE IN CORSO',groups.length===1?displayName(regionId):`${groups.length} gruppi verso ${displayName(regionId)}`,groups.map(expeditionCard).join('')));"," openModal(modalShell('SPEDIZIONE IN CORSO',groups.length===1?displayName(regionId):`${groups.length} gruppi verso ${displayName(regionId)}`,groups.map(expeditionCard).join('')),'action',NavigationRouter.route('exp-region:'+regionId,()=>showExpeditionDetails(regionId),()=>S.expeditions.some(x=>x.region===regionId)));"],
 [" openModal(modalShell('SPEDIZIONI IN CORSO',S.expeditions.length===1?'1 gruppo fuori dalla comunità':S.expeditions.length?`${S.expeditions.length} gruppi fuori dalla comunità`:'Nessun gruppo in viaggio',cards||'<p>Nessuna spedizione è attualmente in corso.</p><div class=\"modal-actions\"><button class=\"btn-main\" data-close=\"1\">Chiudi</button></div>'));"," openModal(modalShell('SPEDIZIONI IN CORSO',S.expeditions.length===1?'1 gruppo fuori dalla comunità':S.expeditions.length?`${S.expeditions.length} gruppi fuori dalla comunità`:'Nessun gruppo in viaggio',cards||'<p>Nessuna spedizione è attualmente in corso.</p><div class=\"modal-actions\"><button class=\"btn-main\" data-close=\"1\">Chiudi</button></div>'),'action',NavigationRouter.route('expeditions',()=>showExpeditions()));"]
]){a.equal(expected.split(before).length,2,'Rotta P01.4 non univoca');expected=expected.replace(before,after);}
// FIX-03: sole modifiche di presentazione DEV approvate, confronto storico integrale conservato.
for(const [before,after] of [
  [
    " `<p>Regione abitata: <b>${esc(displayName(r.id))}</b>. Le modifiche usano i registri reali della partita e vengono salvate.</p>\n ${developerChainPanel()}${devResourcePanel(resourceRegion)}<h3>Botanica · conoscenze</h3>${botanical}\n",
    " `<span class=\"ui-management-marker ui-dev-marker\" hidden></span><p class=\"ui-dev-context\">Regione abitata: <b>${esc(displayName(r.id))}</b>. Le modifiche usano i registri reali della partita e vengono salvate.</p>\n <div class=\"ui-dev-layout\"><nav class=\"ui-dev-nav\" aria-label=\"Sezioni strumenti sviluppatore\">${[['chain','Catena tecnologica'],['resources','Risorse'],['botany','Botanica e semina'],['skills','Abilità'],['tech','Tecnologie']].map(([key,label])=>`<button type=\"button\" class=\"btn-outline\" data-dev-section=\"${key}\" aria-controls=\"devSection-${key}\">${label}</button>`).join('')}</nav><div class=\"ui-dev-content\">\n <section class=\"ui-dev-section\" id=\"devSection-chain\" tabindex=\"-1\" aria-label=\"Catena tecnologica\">${developerChainPanel()||'<h3>Catena tecnologica DEV</h3><p>Nessuna catena tecnologica di collaudo attiva.</p>'}</section>\n <section class=\"ui-dev-section\" id=\"devSection-resources\" tabindex=\"-1\" aria-label=\"Risorse\"><h3>Risorse</h3>${devResourcePanel(resourceRegion)}</section>\n <section class=\"ui-dev-section\" id=\"devSection-botany\" tabindex=\"-1\" aria-label=\"Botanica e semina\"><h3>Botanica · conoscenze</h3>${botanical}\n"
  ],
  [
    " <div class=\"modal-rule\"></div><h3>Abilità della comunità</h3>${abilities}<button class=\"btn-main\" id=\"devSaveSkills\">Applica abilità</button>\n <div class=\"modal-rule\"></div><h3>Tecnologie</h3>${technologyRows}\n <p class=\"option-desc\">Sblocco forzato per test: i prerequisiti non vengono inventati. Le tecnologie non implementate non acquistano effetti nuovi.</p><button class=\"btn-outline\" id=\"devResetMenu\">Torna al menu principale</button>`));\n",
    " </section><section class=\"ui-dev-section\" id=\"devSection-skills\" tabindex=\"-1\" aria-label=\"Abilità\"><h3>Abilità della comunità</h3><div class=\"ui-dev-skill-grid\">${abilities}</div><button class=\"btn-main\" id=\"devSaveSkills\">Applica abilità</button></section>\n <section class=\"ui-dev-section\" id=\"devSection-tech\" tabindex=\"-1\" aria-label=\"Tecnologie\"><h3>Tecnologie</h3>${technologyRows}\n <p class=\"option-desc\">Sblocco forzato per test: i prerequisiti non vengono inventati. Le tecnologie non implementate non acquistano effetti nuovi.</p></section><div class=\"ui-dev-footer\"><button class=\"btn-outline\" id=\"devResetMenu\">Torna al menu principale</button></div></div></div>`));\n // In-page navigation only: existing controls remain mounted and canonical handlers unchanged.\n $('modalContent').querySelectorAll('[data-dev-section]').forEach(button=>button.addEventListener('click',()=>{\n  const section=$('devSection-'+button.dataset.devSection);if(!section)return;\n  section.focus({preventScroll:true});section.scrollIntoView({block:'start'});\n }));\n"
  ]
]){a.equal(expected.split(before).length,2,'Presentazione FIX-03 non univoca');expected=expected.replace(before,after);}
a.equal(withoutResearchView(fs.readFileSync(path.resolve(__dirname,'../../',lab),'utf8')).split('function expeditionPhaseText')[1],expected);
console.log('PASS confronto storico: otto sostituzioni SAVE-01C e due letture A10 e due modifiche di presentazione EFG e FINAL-POLISH-01 e due letture distaccate UI-01 e sette raccordi P01.3 e tre rotte P01.4 e presentazione DEV FIX-03; resto del codice invariato');
