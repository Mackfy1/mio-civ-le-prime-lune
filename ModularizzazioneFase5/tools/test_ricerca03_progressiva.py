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
 const fresh=()=>{S=baseState('excel',null,'auto',40);S.unifiedCatalog=cat;S.technologyCatalog=tc;S.origin.seen=true;mainMenuHide();closeModal();const r=S.regions.r1;r.wood=100;r.material=100;r.animalMaterial=30;CivEngine.ensure(r);return r;};
 const open=()=>{E.unlockExperiment(id);E.authorize(id,true);};
 // 1. Authorization, paid resources, proportional limitation, prerequisites, pause/reload.
 let r=fresh();let x=P.contribute(r,r.civ,{costruzione:10});check(x.workUsed===0,'Ricerca non autorizzata');await open();r.wood=.03;r.material=30.1;let shares={costruzione:10};x=P.contribute(r,r.civ,shares);near(x.workUsed,.1,'Limite legna');near(x.woodUsed,.03,'Legna');near(x.materialUsed,.02,'Materiali');near(r.animalMaterial,30,'Materiali animali consumati');near(shares.costruzione,9.9,'Lavoro residuo');check(!P.contribute(r,r.civ,{costruzione:10}).workUsed,'Pagamento doppio');P.finishDay();near(E.ensure(id).progress,1+P.increment(cfg,.1,r.civ.skills.manualita),'Delta');const progress=E.ensure(id).progress;E.authorize(id,false);S.day++;r.wood=100;check(!P.contribute(r,r.civ,{costruzione:10}).workUsed,'Sospensione');P.finishDay();near(E.ensure(id).progress,progress,'Progresso passivo');await saveAsync();S=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));near(E.ensure(id).progress,progress,'Reload');E.authorize(id,true);S.day++;r=S.regions.r1;check(P.contribute(r,r.civ,{costruzione:1}).workUsed>0,'Ripresa');S.technologyCatalog={basics:[],technologies:tc.technologies};check(!P.enabled(id),'Prerequisiti ignorati');S.technologyCatalog=tc;
 // 2. Aggregation independent of ordering and splitting. Original random only one call/day.
 const aggregate=async (split,reverse)=>{fresh();await open();let rows=split?[{id:'r1',work:5,skill:40},{id:'r2',work:5,skill:60}]:[{id:'r1',work:10,skill:50}];if(reverse)rows.reverse();for(const row of rows){const r=S.regions[row.id];r.pop=20;r.wood=100;r.material=100;r.animalMaterial=0;CivEngine.ensure(r).skills.manualita=row.skill;P.contribute(r,r.civ,{costruzione:row.work});}P.finishDay();return structuredClone(P.ensure(id));};const a=await aggregate(false),b=await aggregate(true),c=await aggregate(true,true);near(a.paidProgress,b.paidProgress,'Divisione regioni');near(b.paidProgress,c.paidProgress,'Ordine regioni');near(b.last.skill,50,'Manualità ponderata');check(P.increment(cfg,4,50)<4*P.increment(cfg,1,50),'Rendimento non decrescente');check(P.increment(cfg,1,100)>P.increment(cfg,1,0),'Manualità apprendimento');check(P.chance(cfg,10,1,100)>P.chance(cfg,10,1,0),'Manualità scoperta');
 // Controlled frontier fixture tests rolling and milestones; not natural acquisition.
 r=fresh();await open();const paid=P.ensure(id);paid.paidProgress=8;let calls=0,originalRandom=Math.random;Math.random=()=>{calls++;return .999999;};try{P.contribute(r,r.civ,{costruzione:10});P.finishDay();P.finishDay();check(calls===1,'Più di un tiro');S.day++;P.finishDay();check(calls===1,'Tiro senza lavoro');}finally{Math.random=originalRandom;}
 // 3. Informative milestones use only paid progress, suppress rather than queue, discovery wins.
 r=fresh();await open();check(!P.noticeReady(P.noticeIds[0]),'Osservazione conta come prova');let state=P.ensure(id);state.paidProgress=5.49;P.contribute(r,r.civ,{costruzione:10});Math.random=()=>.999999;try{P.finishDay();}finally{Math.random=originalRandom;}
 check(state.milestones[P.noticeIds[0]].status==='ready'&&state.milestones[P.noticeIds[1]].status==='suppressed'&&state.milestones[P.noticeIds[2]].status==='suppressed','Politica soppressione');
 let trace={id:P.noticeIds[0]};check(await EventLab.evaluateNowAsync(null,trace),'Cronaca canonica non presentata '+trace.reason);check(S.eventLab.ledger[P.noticeIds[0]].status==='done','Ledger cronaca');check(!await EventLab.evaluateNowAsync(null,{id:P.noticeIds[0]}),'Cronaca doppia');
 r=fresh();await open();state=P.ensure(id);state.paidProgress=8;P.contribute(r,r.civ,{costruzione:10});Math.random=()=>0;try{P.finishDay();}finally{Math.random=originalRandom;}check(E.known(id)&&!E.ensure(id).experimentEnabled&&E.ensure(id).discoveredDay===S.day,'Acquisizione');check(P.noticeIds.every(k=>state.milestones[k].status==='suppressed'),'Precedenza scoperta');trace={id:'scoperta-prime-abitazioni'};check(await EventLab.evaluateNowAsync(null,trace),'Annuncio '+trace.reason);check(S.pending?.eventId==='scoperta-prime-abitazioni','Popup scoperta');await acknowledgeDiscoveryAsync();const w=r.wood;S.day++;check(!P.contribute(r,r.civ,{costruzione:10}).workUsed&&r.wood===w,'Costi dopo scoperta');await saveAsync();S=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));check(E.known(id)&&S.unlocked.abitazioniRudimentali,'Persistenza conoscenza');showDirective('costruzione');check(document.querySelector('[data-internal-key=abitazioni]'),'Abitazioni non sbloccate');
 // All four informative chronicles through the dispatcher, with actual paid work; controlled unsuccessful random in this fixture only.
 r=fresh();await open();Math.random=()=>.999999;try{for(let day=1;day<=85;day++){S.day=day;P.contribute(S.regions.r1,S.regions.r1.civ,{costruzione:10});P.finishDay();for(const key of P.noticeIds)if(P.noticeReady(key))check(await EventLab.evaluateNowAsync(null,{id:key}),'Cronaca non raggiunta '+key);}}finally{Math.random=originalRandom;}
 check(P.noticeIds.every(key=>S.eventLab.ledger[key]?.status==='done'&&S.eventLab.ledger[key].count===1),'Quattro cronache canoniche');
 // 4. Real canonical popup, refusal cooldown shared across opening events, accept then authorize separately.
 r=fresh();r.civ.technologyExperience={shelterBuilt:50,shelterWork:10,shelterOccupiedDays:200};r.civ.infrastructure.ripari=10;
 const e=cat.events.find(e=>e.id===P.openingIds[0]);
 const findDay=()=>{while(!EventSchedule59.assess(e,S.eventLab.ledger[e.id],S.day,S.world.seed).eligible)S.day++;};
 findDay();trace={id:e.id};check(await EventLab.evaluateNowAsync(null,trace),'Popup iniziale '+trace.reason);check(S.pending.eventId===e.id,'Popup sbagliato');await resolveEventAsync(0);check(!E.available(id)&&!P.openingReady(id),'Rifiuto e intervallo');S.day+=30;findDay();trace={id:e.id};check(await EventLab.evaluateNowAsync(null,trace),'Nuova occasione '+trace.reason);await resolveEventAsync(1);check(E.available(id)&&!E.ensure(id).experimentEnabled&&!P.openingReady(id),'Apertura e autorizzazione confuse');E.progress(id,2);E.progress(id,2);near(E.ensure(id).progress,1,'Osservazioni illimitate');
 // 5. Actual workRegion, cohort budgets, wood ledger, no construction research in artisans.
 r=fresh();await open();S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='costruzione'?1:0]));r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',5000);FoodLotEngine.sync(r);CivEngine.workRegion(r,r.id,seasons[season()]);let last=r.civ.last,rec=last.constructionDetails.research;check(rec.workUsed>0,'Ricerca dai costruttori assente');near(last.lastWoodLedger?.unattributed||r.civ.lastWoodLedger.unattributed,0,'Legna');near(last.workByActivity.artigianato||0,0,'Artigiani duplicati');check(last.workByActivity.costruzione+1e-7>=last.constructionDetails.workUsed+last.constructionDetails.dismantling,'Lavoro ricerca duplicato');check(last.workPlan.cohorts.every(g=>Object.values(g.jobs).reduce((s,n)=>s+n,0)<=g.capacity+1e-7),'Coorti duplicate');check(last.skills.deltas.manualita.exposure>0,'Esposizione manualità');
 // 6. UI, canonical links and DEV diagnostics do not reveal formulas in ordinary mode.
 showDirective('costruzione');let panel=document.querySelector('[data-unified-directive]');check(panel.textContent.includes('Studio di strutture più resistenti')&&!panel.textContent.includes('Complessità'),'Nome anticipato o formule');check(panel.querySelector('[data-experiment-technology=prime-abitazioni]'),'Controllo assente');showDirective('artigianato');check(!document.querySelector('[data-unified-directive] [data-experiment-technology=prime-abitazioni]'),'Ricerca duplicata');check(cat.events.filter(e=>e.conditions.some(c=>c.param==='civ.ricerca_informazione')).length===4,'Eventi intermedi persi');
 for(const targetId of [P.openingIds[0],P.noticeIds[0],'scoperta-prime-abitazioni']){r=fresh();r.wood=200;r.material=200;r.animalMaterial=0;S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{schema:'miociv-dev-event-target/1.0',origin:'atlas',id:targetId,status:'pending',preparationMode:'prepared'}};const result=await MioCivEventTestV5.attemptNewScenarioAsync();check(['activated','not-eligible'].includes(result.status),'DEV non predisposto '+targetId+' '+result.reason);check(MioCivEventTestV5.chainStatus()?.family==='progressive','DEV famiglia errata');check(!E.known(id)&&P.ensure(id).paidProgress===0,'DEV falsifica conoscenza/prove');const target=S.devConfiguration.scenarioPreparation;check(target.validation.eligible,'DEV requisiti iniziali non predisposti');if(S.pending){check(S.pending.eventId===P.openingIds[0],'DEV anticipa informazione/scoperta');} }
 return {groups:6,math:[0,.1,.5,1,2,10,100].flatMap(w=>[0,38,100].flatMap(skill=>[0,7.99,8,12,1000].map(progress=>({w,skill,progress,delta:P.increment(cfg,w,skill),chance:P.chance(cfg,progress,w,skill)})))),catalog:cat.events.length};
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
