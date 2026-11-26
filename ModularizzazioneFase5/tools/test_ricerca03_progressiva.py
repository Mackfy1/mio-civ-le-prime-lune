"""Sei gruppi deterministici su professioni, fasi, coorti, edilizia e persistenza."""
from playwright.sync_api import sync_playwright
from build import compile_html
import json,subprocess
from pathlib import Path

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/dev-salt.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady;}catch(e){return false;}}', polling=100)
    game = page.frame(name='gameFrame')
    assert game
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    result=game.evaluate("""async () => {
 const check=(x,m)=>{if(!x)throw Error(m);},near=(a,b,m)=>check(Math.abs(a-b)<1e-9,m+': '+a+' / '+b),E=TechnologyEngine,P=E.progressive,id='prime-abitazioni',cfg=P.configs[id];
 const cat=S.unifiedCatalog,tc=S.technologyCatalog;check(cat.events.length===99,'Catalogo');
 const pauseText='Il tempo rimane sospeso fino alla tua decisione.';
 const modalContent=()=>document.getElementById('modalContent');
 check(P.openingIds.length===4&&P.openingIds.every(k=>{const e=cat.events.find(v=>v.id===k);return e&&!/artigian[oi]/i.test([e.text,...e.choices.flatMap(c=>[c.label,c.description])].join(' '));}),'RIF-A: terminologia dei costruttori');
 const fresh=()=>{S=baseState('excel',null,'auto',40);S.unifiedCatalog=cat;S.technologyCatalog=tc;S.origin.seen=true;mainMenuHide();closeModal();const r=S.regions.r1;r.wood=100;r.material=100;r.animalMaterial=30;CivEngine.ensure(r);return r;};
 const open=()=>{E.unlockExperiment(id);E.authorize(id,true);};
 // 1. Authorization, paid resources, proportional limitation, prerequisites, pause/reload.
 let r=fresh();let x=P.contribute(r,r.civ,{costruzione:10});check(x.workUsed===0,'Ricerca non autorizzata');await open();r.wood=.03;r.material=30.1;let shares={costruzione:10};x=P.contribute(r,r.civ,shares);near(x.workUsed,.1,'Limite legna');near(x.woodUsed,.03,'Legna');near(x.materialUsed,.02,'Materiali');near(r.animalMaterial,30,'Materiali animali consumati');near(shares.costruzione,9.9,'Lavoro residuo');check(!P.contribute(r,r.civ,{costruzione:10}).workUsed,'Pagamento doppio');P.finishDay();near(E.ensure(id).progress,1+P.increment(cfg,.1,r.civ.skills.manualita),'Delta');const progress=E.ensure(id).progress;E.authorize(id,false);S.day++;r.wood=100;check(!P.contribute(r,r.civ,{costruzione:10}).workUsed,'Sospensione');P.finishDay();near(E.ensure(id).progress,progress,'Progresso passivo');await saveAsync();S=normalizeSave(JSON.parse(await SaveManager.readRawAsync()));near(E.ensure(id).progress,progress,'Reload');E.authorize(id,true);S.day++;r=S.regions.r1;check(P.contribute(r,r.civ,{costruzione:1}).workUsed>0,'Ripresa');S.technologyCatalog={basics:[],technologies:tc.technologies};check(!P.enabled(id),'Prerequisiti ignorati');S.technologyCatalog=tc;
 // 2. Aggregation independent of ordering and splitting. Original random only one call/day.
 const aggregate=async (split,reverse)=>{fresh();await open();let rows=split?[{id:'r1',work:5,skill:40},{id:'r2',work:5,skill:60}]:[{id:'r1',work:10,skill:50}];if(reverse)rows.reverse();for(const row of rows){const r=S.regions[row.id];r.pop=20;r.wood=100;r.material=100;r.animalMaterial=0;CivEngine.ensure(r).skills.manualita=row.skill;P.contribute(r,r.civ,{costruzione:row.work});}P.finishDay();return structuredClone(P.ensure(id));};const a=await aggregate(false),b=await aggregate(true),c=await aggregate(true,true);near(a.paidProgress,b.paidProgress,'Divisione regioni');near(b.paidProgress,c.paidProgress,'Ordine regioni');near(b.last.skill,50,'Manualità ponderata');check(P.increment(cfg,4,50)<4*P.increment(cfg,1,50),'Rendimento non decrescente');check(P.increment(cfg,1,100)>P.increment(cfg,1,0),'Manualità apprendimento');check(P.chance(cfg,10,1,100)>P.chance(cfg,10,1,0),'Manualità scoperta');
 // Controlled frontier fixture tests rolling and milestones; not natural acquisition.
 r=fresh();await open();const paid=P.ensure(id);paid.paidProgress=8;let calls=0,originalRandom=Math.random;Math.random=()=>{calls++;return .999999;};try{P.contribute(r,r.civ,{costruzione:10});P.finishDay();P.finishDay();check(calls===1,'Più di un tiro');S.day++;P.finishDay();check(calls===1,'Tiro senza lavoro');}finally{Math.random=originalRandom;}
 // 3. Informative milestones use only paid progress, suppress rather than queue, discovery wins.
 r=fresh();await open();check(!P.noticeReady(P.noticeIds[0]),'Osservazione conta come prova');let state=P.ensure(id);state.paidProgress=5.49;P.contribute(r,r.civ,{costruzione:10});Math.random=()=>.999999;try{P.finishDay();}finally{Math.random=originalRandom;}
 check(state.milestones[P.noticeIds[0]].status==='ready'&&state.milestones[P.noticeIds[1]].status==='suppressed'&&state.milestones[P.noticeIds[2]].status==='suppressed','Politica soppressione');
 let trace={id:P.noticeIds[0]};check(await EventLab.evaluateNowAsync(null,trace),'Cronaca canonica non presentata '+trace.reason);check(S.eventLab.ledger[P.noticeIds[0]].status==='done'&&S.pending?.eventId===P.noticeIds[0],'Ledger e popup cronaca');modalEvent();check(modalContent().querySelector('[data-ack-discovery]')&&!modalContent().querySelector('[data-choice]'),'Popup informativo');check(await acknowledgeDiscoveryAsync(),'Presa visione');check(!await EventLab.evaluateNowAsync(null,{id:P.noticeIds[0]}),'Cronaca doppia');
 r=fresh();await open();state=P.ensure(id);state.paidProgress=8;P.contribute(r,r.civ,{costruzione:10});Math.random=()=>0;try{P.finishDay();}finally{Math.random=originalRandom;}check(E.known(id)&&!E.ensure(id).experimentEnabled&&E.ensure(id).discoveredDay===S.day,'Acquisizione');check(P.noticeIds.every(k=>state.milestones[k].status==='suppressed'),'Precedenza scoperta');trace={id:'scoperta-prime-abitazioni'};check(await EventLab.evaluateNowAsync(null,trace),'Annuncio '+trace.reason);check(S.pending?.eventId==='scoperta-prime-abitazioni','Popup scoperta');modalEvent();check(modalContent().querySelector('[data-ack-discovery]')&&!modalContent().querySelector('[data-choice]')&&!modalContent().textContent.includes(pauseText),'RIF-D: annuncio non decisionale');await acknowledgeDiscoveryAsync();const w=r.wood;S.day++;check(!P.contribute(r,r.civ,{costruzione:10}).workUsed&&r.wood===w,'Costi dopo scoperta');await saveAsync();S=normalizeSave(JSON.parse(await SaveManager.readRawAsync()));check(E.known(id)&&S.unlocked.abitazioniRudimentali,'Persistenza conoscenza');showDirective('costruzione');check(document.querySelector('[data-internal-key=abitazioni]'),'Abitazioni non sbloccate');
 // All four informative chronicles through the dispatcher, with actual paid work; controlled unsuccessful random in this fixture only.
 r=fresh();await open();Math.random=()=>.999999;try{for(let day=1;day<=85;day++){S.day=day;P.contribute(S.regions.r1,S.regions.r1.civ,{costruzione:10});P.finishDay();for(const key of P.noticeIds)if(P.noticeReady(key)){check(await EventLab.evaluateNowAsync(null,{id:key}),'Cronaca non raggiunta '+key);check(S.pending?.eventId===key&&await acknowledgeDiscoveryAsync(),'Presa visione '+key);}}}finally{Math.random=originalRandom;}
 check(P.noticeIds.every(key=>S.eventLab.ledger[key]?.status==='done'&&S.eventLab.ledger[key].count===1),'Quattro cronache canoniche');
 // 4. Real canonical popup, refusal cooldown shared across opening events, accept then authorize separately.
 r=fresh();r.civ.technologyExperience={shelterBuilt:50,shelterWork:10,shelterOccupiedDays:200};r.civ.infrastructure.ripari=10;
 const e=cat.events.find(e=>e.id===P.openingIds[0]);
 const findDay=()=>{while(!EventSchedule59.assess(e,S.eventLab.ledger[e.id],S.day,S.world.seed).eligible)S.day++;};
 findDay();trace={id:e.id};check(await EventLab.evaluateNowAsync(null,trace),'Popup iniziale '+trace.reason);check(S.pending.eventId===e.id,'Popup sbagliato');modalEvent();const decisionText=modalContent().textContent;check(decisionText.split(pauseText).length===2&&!decisionText.includes('Le opzioni rischiose restano disponibili.')&&decisionText.includes('costruttori'),'RIF-D: messaggio decisionale');check([...modalContent().querySelectorAll('[data-choice] strong')].map(x=>x.textContent).join('|')==='Consolidare le pratiche conosciute|Approfondire le osservazioni','RIF-A: scelte canoniche nel popup');await resolveEventAsync(0);check(!E.available(id)&&!P.openingReady(id),'Rifiuto e intervallo');S.day+=30;findDay();trace={id:e.id};check(await EventLab.evaluateNowAsync(null,trace),'Nuova occasione '+trace.reason);await resolveEventAsync(1);check(E.available(id)&&!E.ensure(id).experimentEnabled&&!P.openingReady(id),'Apertura e autorizzazione confuse');E.progress(id,2);E.progress(id,2);near(E.ensure(id).progress,1,'Osservazioni illimitate');
 // 5. Actual workRegion, cohort budgets, wood ledger, no construction research in artisans.
 r=fresh();await open();S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='costruzione'?1:0]));r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',5000);FoodLotEngine.sync(r);CivEngine.workRegion(r,r.id,seasons[season()]);let last=r.civ.last,rec=last.constructionDetails.research;check(rec.workUsed>0,'Ricerca dai costruttori assente');near(last.lastWoodLedger?.unattributed||r.civ.lastWoodLedger.unattributed,0,'Legna');near(last.workByActivity.artigianato||0,0,'Artigiani duplicati');check(last.workByActivity.costruzione+1e-7>=last.constructionDetails.workUsed+last.constructionDetails.dismantling,'Lavoro ricerca duplicato');check(last.workPlan.cohorts.every(g=>Object.values(g.jobs).reduce((s,n)=>s+n,0)<=g.capacity+1e-7),'Coorti duplicate');check(last.skills.deltas.manualita.exposure>0,'Esposizione manualità');
 // 6. UI, canonical links and DEV diagnostics do not reveal formulas in ordinary mode.
 showDirective('costruzione');let panel=document.querySelector('[data-unified-directive]');check(!panel.textContent.includes('Studio di strutture più resistenti')&&!panel.textContent.includes('Ricerca edilizia nell’ultima alba'),'Ricerca o contatori duplicati in Costruzione');check(!panel.querySelector('[data-experiment-technology=prime-abitazioni]'),'Controllo duplicato in Costruzione');showDirective('artigianato');check(!document.querySelector('[data-unified-directive] [data-experiment-technology=prime-abitazioni]'),'Ricerca duplicata');check(cat.events.filter(e=>e.conditions.some(c=>c.param==='civ.ricerca_informazione')).length===4,'Eventi intermedi persi');
 check(rec.inputs[id]?.authorized&&rec.inputs[id].workAvailable>0,'RIF-C: input effettivi non registrati');ProjectCenter.show('active');const card=()=>document.querySelector('[data-progressive-project=prime-abitazioni]');check(card()&&card().textContent.includes('Studio di strutture più resistenti')&&!card().textContent.includes('Costruzione delle prime abitazioni'),'Nome anticipato o progetto assente');check(ProjectCenter.researchHistory(r,id).worked,'Lavoro reale non registrato');S.settings.technical=false;ProjectCenter.show('active');check(!card().textContent.includes('Progresso da prove')&&!card().textContent.includes('Ultima alba: lavoro'),'Numeri tecnici nella vista ordinaria');S.settings.technical=true;ProjectCenter.show('active');check(card().textContent.includes('Progresso da prove')&&card().textContent.includes('hanno svolto nuove prove'),'Diagnostica tecnica o lavoro storico assente');S.settings.technical=false;
 r=fresh();ProjectCenter.show('active');check(!ProjectCenter.snapshot().progressive.length&&!card(),'Progetto visibile prima di apertura');E.unlockExperiment(id);ProjectCenter.show('suspended');check(card()&&card().querySelector('[data-project-research-enable="1"]'),'Progetto non autorizzabile in attesa');check(ProjectCenter.snapshot().progressive.length===1&&!ProjectCenter.snapshot().progressive[0].authorized,'Conteggio ricerca in attesa');
 check(await OrdinaryCommands.run('test-autorizza-ricerca',()=>ProjectCenter.researchAuthorizationFlow(id,true)),'Autorizzazione asincrona');check(E.ensure(id).experimentEnabled&&ProjectCenter.snapshot().progressive[0].authorized,'Autorizzazione non pubblicata');ProjectCenter.show('active');check(card().querySelector('[data-project-research-enable="0"]'),'Sospensione non disponibile');
 r=S.regions.r1;r.wood=100;r.material=100;r.animalMaterial=30;P.contribute(r,r.civ,{costruzione:2});P.finishDay();const preserved=E.ensure(id).progress;check(await OrdinaryCommands.run('test-sospendi-ricerca',()=>ProjectCenter.researchAuthorizationFlow(id,false)),'Sospensione asincrona');near(E.ensure(id).progress,preserved,'Sospensione perde progresso');ProjectCenter.show('suspended');check(card().textContent.includes('sono conservati'),'Sospensione non narrativa');S=normalizeSave(JSON.parse(await SaveManager.readRawAsync()));check(!E.ensure(id).experimentEnabled,'Sospensione non persistita');near(E.ensure(id).progress,preserved,'Progresso non persistito');check(await OrdinaryCommands.run('test-riprendi-ricerca',()=>ProjectCenter.researchAuthorizationFlow(id,true)),'Ripresa asincrona');near(E.ensure(id).progress,preserved,'Ripresa perde progresso');
 // Cause osservate sul vero confine di workRegion, non ipotesi derivate dagli stock finali.
 for(const cause of ['legname','materiali','lavoro']){
  r=fresh();await open();S.settings.technical=false;S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k===(cause==='lavoro'?'raccolta':'costruzione')?1:0]));
  if(cause==='legname')r.wood=0;if(cause==='materiali')r.material=r.animalMaterial;
  CivEngine.workRegion(r,r.id,seasons[season()]);const actual=r.civ.last.constructionDetails.research;check(!actual.workUsed&&actual.inputs[id]?.authorized,'Fixture causa '+cause);
  if(cause==='legname')check(actual.inputs[id].woodAvailable<=1e-9,'Confine legname');
  if(cause==='materiali')check(actual.inputs[id].materialAvailable<=1e-9,'Confine materiali');
  if(cause==='lavoro')check(actual.inputs[id].workAvailable<=1e-9&&actual.inputs[id].woodAvailable>0&&actual.inputs[id].materialAvailable>0,'Confine lavoro');
  const history=ProjectCenter.researchHistory(r,id);check(!history.worked&&history.text.includes(cause==='lavoro'?'nessun costruttore':cause),'Motivo effettivo '+cause+': '+history.text);ProjectCenter.show('active');check(!card().textContent.includes(history.text),'Storico nella vista ordinaria '+cause);S.settings.technical=true;ProjectCenter.show('active');check(card().textContent.includes(history.text),'Motivo storico non visualizzato '+cause);
 }
 // EFG P1: cause indipendenti, territorio idoneo e ricalcolo nella stessa alba.
 r=fresh();await open();
 S.priorities.costruzione=2;S.settings.technical=false;
 const second=S.regions.r2;
 second.pop=20;second.wood=0;second.material=0;second.local={priorities:{costruzione:0}};
 CivEngine.ensure(second);
 const before=JSON.stringify(S),day=S.day;
 const conditions=ProjectCenter.researchCurrentConditions(second,id);
 check(conditions.length===3&&conditions.some(x=>x.includes('Costruzione')),'Impedimenti multipli');
 check(JSON.stringify(S)===before,'Consultazione impedimenti mutante');
 ProjectCenter.show('active');check(card().textContent.includes('1 territori idonei')&&card().querySelectorAll('.region-block').length===2&&!card().querySelector('details').open,'Riepilogo territoriale');
 r.wood=0;ProjectCenter.show('active');check(card().textContent.includes('Autorizzata · Ostacolata'),'Blocco globale');
 second.wood=100;second.material=100;second.local.priorities.costruzione=2;
 ProjectCenter.show('active');check(card().textContent.includes('Autorizzata · Disponibile')&&S.day===day,'Ricalcolo senza alba');
 E.discover(id);ProjectCenter.show('completed');check(!ProjectCenter.snapshot().progressive.length&&!card()&&ProjectCenter.snapshot().acquired.some(x=>x.technology===id),'Ricerca conclusa non trasferita');

 // EFG P1: i costi della prova avviata non sono nuovi requisiti.
 r=fresh();S.priorities.artigianato=0;r.wood=.5;r.clay=0;
 r.ecology.deposits.sale={kind:'brine',scoperto:true};
 r.saltResearch={trials:[],queued:{method:'fuoco',status:'queued',requestedDay:S.day}};
 const salt=()=>ProjectCenter.snapshot().attempts.find(x=>x.technology==='evaporazione-sale');
 let stateNow=ProjectCenter.attemptCurrentConditions(salt());
 check(stateNow.status==='Ostacolata'&&stateNow.reasons.some(x=>x.includes('mancano'))&&stateNow.reasons.some(x=>x.includes('Artigianato')),'Prenotazione salina: costi e lavoro');
 r.wood=50;S.priorities.artigianato=2;
 check(ProjectCenter.attemptCurrentConditions(salt()).status==='Disponibile','Prenotazione salina sbloccabile');
 SaltEvaporationEngine.commitTrial(r,S.day,2);r.wood=0;S.priorities.artigianato=0;
 check(ProjectCenter.attemptCurrentConditions(salt()).status==='In osservazione','Prova salina già pagata');
 r.ecology.deposits.sale.scoperto=false;
 check(ProjectCenter.attemptCurrentConditions(salt()).reasons.some(x=>x.includes('fonte salmastra')),'Prova salina senza fonte');
 const material={region:r,technology:'cucitura-pelli',attempt:{status:'active',workRequired:1,workDone:0,cost:{wood:100}}};
 check(ProjectCenter.attemptCurrentConditions(material).reasons.length===1,'Prova pagata: solo lavoro residuo');
 material.attempt.workDone=1;
 check(ProjectCenter.attemptCurrentConditions(material).status==='In osservazione','Attesa della prova dopo il lavoro');
 for(const targetId of [P.openingIds[0],P.noticeIds[0],'scoperta-prime-abitazioni']){r=fresh();r.wood=200;r.material=200;r.animalMaterial=0;S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{schema:'miociv-dev-event-target/1.0',origin:'atlas',id:targetId,status:'pending',preparationMode:'prepared'}};const result=await MioCivEventTestV5.attemptNewScenarioAsync();check(['activated','not-eligible'].includes(result.status),'DEV non predisposto '+targetId+' '+result.reason);check(MioCivEventTestV5.chainStatus()?.family==='progressive','DEV famiglia errata');check(!E.known(id)&&P.ensure(id).paidProgress===0,'DEV falsifica conoscenza/prove');const target=S.devConfiguration.scenarioPreparation;check(target.validation.eligible,'DEV requisiti iniziali non predisposti');if(S.pending){check(S.pending.eventId===P.openingIds[0],'DEV anticipa informazione/scoperta');} }
 r=fresh();await open();S.devMode=false;S.settings.technical=false;
 showSettings();const sameDay=S.day,wood=r.wood;
 for(const [key,dev,technical] of [['technical',false,true],['devMode',true,true],['technical',true,false],['devMode',false,false]]){
  document.querySelector('[data-setting="'+key+'"]').click();
  while(Operations.status().busy)await new Promise(resolve=>setTimeout(resolve,10));
  check(S.devMode===dev&&S.settings.technical===technical&&S.day===sameDay&&S.regions.r1.wood===wood,'Modalità indipendenti '+key);
  check(document.getElementById('devBanner').hidden===!dev,'Visibilità strumenti DEV');
  ProjectCenter.show('active');check(card().textContent.includes('Diagnostica tecnica')===technical,'Visibilità diagnostica');
  showSettings();
 }
 const settingsSave=JSON.parse(await SaveManager.readRawAsync());
 check(!settingsSave.devMode&&!settingsSave.settings.technical&&settingsSave.day===sameDay,'Preferenze salvate');
 return {groups:9,math:[0,.1,.5,1,2,10,100].flatMap(w=>[0,38,100].flatMap(skill=>[0,7.99,8,12,1000].map(progress=>({w,skill,progress,delta:P.increment(cfg,w,skill),chance:P.chance(cfg,progress,w,skill)})))),catalog:cat.events.length};
}""")
    model_script="""import {ResearchLab as R} from './Strumenti/LaboratorioRicerca/research-model.mjs';
import fs from 'node:fs';const rows=JSON.parse(fs.readFileSync(0,'utf8'));const base=JSON.parse(fs.readFileSync('Strumenti/LaboratorioRicerca/prime-abitazioni-lab08.json','utf8'));
console.log(JSON.stringify(rows.map(row=>{const c=R.config({...base,skill:row.skill});return {delta:R.increment(c,row.w),chance:R.chance(c,row.progress,row.w)};})));"""
    lab=json.loads(subprocess.check_output(['node','--input-type=module','-e',model_script],input=json.dumps(result['math']).encode(),cwd=Path(__file__).resolve().parents[2]))
    for actual,expected in zip(result['math'],lab):
        assert abs(actual['delta']-expected['delta'])<1e-12 and abs(actual['chance']-expected['chance'])<1e-12,(actual,expected)
    print('PASS parità LAB-08:',len(lab),'casi inclusi soglia e cap')
    assert not errors,errors
    print("PASS RICERCA-03",{k:v for k,v in result.items() if k!="math"})
    browser.close()
