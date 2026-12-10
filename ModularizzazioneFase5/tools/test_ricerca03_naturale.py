"""Sei gruppi deterministici su professioni, fasi, coorti, edilizia e persistenza."""
from playwright.sync_api import sync_playwright
from build import compile_html
import json,subprocess
import os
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
 const cat=S.unifiedCatalog,tc=S.technologyCatalog,seed='RICERCA03-NATURALE-01',originalRandom=Math.random;
 Math.random=WorldGen.rng(seed+'-simulation');
 try{
 S=baseState('procedurale',seed,'auto',40);S.unifiedCatalog=cat;S.technologyCatalog=tc;S.origin.seen=true;mainMenuHide();closeModal();
 // Normal player directives only: food first, wood gathering and construction enabled.
 S.priorities={...S.priorities,raccolta:1,caccia:2,artigianato:4,estrazione:3,costruzione:3,produzione:0};S.harvest={...S.harvest,commestibile:1,legname:2};
 const log=[],pop=[],P=TechnologyEngine.progressive,id='prime-abitazioni';let opened=null,authorized=null,firstObservation=null,discovered=null,paidBefore=0;
 const decide=async ()=>{for(let i=0;i<30&&S.pending;i++){
  const p=S.pending;if(String(p.kind).endsWith('discovery')||p.delivery==='discovery'){if(p.eventId==='scoperta-prime-abitazioni')discovered=S.day;await acknowledgeDiscoveryAsync();continue;}
  if(p.kind==='registry-lab'){
   const e=S.unifiedCatalog.events.find(e=>e.id===p.eventId),choices=EventLab.availableChoices(e);
   let selected=0;if(P.openingIds.includes(e.id)){firstObservation??=S.day;selected=e.choices.findIndex(c=>c.actions.some(a=>a.op==='technology.experiment.unlock'&&a.technology===id));}
   else selected=e.choices.findIndex(c=>choices.some(v=>v.id===c.id)&&!EventLab.blockedConsolidation?.(e));
   if(selected<0)selected=0;const was=p.eventId;await resolveEventAsync(selected);if(S.pending&&S.pending.eventId===was){const indices=e.choices.map((_,i)=>i);for(const i of indices){await resolveEventAsync(i);if(!S.pending)break;}}
   log.push({day:S.day,event:was,choice:selected,resolved:!S.pending});
  }else {const before=JSON.stringify(S.pending);await resolveEventAsync(0);if(before===JSON.stringify(S.pending))return false;}
 }
 return !S.pending;};
 for(let i=0;i<1200;i++){
  if(!await decide())return {seed,stop:'decision-not-resolved',day:S.day,pending:S.pending,log};
  if(TechnologyEngine.available(id)&&!opened){opened=S.day;if(!await OrdinaryCommands.run('progetto-ricerca',()=>ProjectCenter.researchAuthorizationFlow(id,true)))throw Error('Autorizzazione ricerca non riuscita');authorized=S.day;log.push({day:S.day,action:'Autorizza studio in Progetti'});}
  const food=Object.values(S.regions).reduce((a,r)=>a+r.food,0),total=populations();
  // React through the ordinary priority controls as stocks decline.
  if(food<total*3){S.priorities.raccolta=1;S.priorities.caccia=1;S.priorities.artigianato=4;S.priorities.estrazione=4;S.priorities.costruzione=4;}
  else {S.priorities.caccia=2;S.priorities.estrazione=3;S.priorities.costruzione=2;}
  if(total<=0)break;
  const beforeStocks=Object.values(S.regions).filter(r=>r.pop>0).map(r=>({region:r.id,wood:r.wood,common:r.material-(r.animalMaterial||0)}));const beforeDay=S.day;await tickAsync();if(S.day===beforeDay&&!S.pending)break;
  const x=P.ensure(id);if(x.totalWork!==paidBefore){log.push({day:S.day,work:x.last?.work,totalWork:x.totalWork,paidProgress:x.paidProgress,wood:x.totalWood,material:x.totalMaterial});paidBefore=x.totalWork;}else if(TechnologyEngine.ensure(id).experimentEnabled){log.push({day:S.day,interruption:true,beforeStocks,work:Object.values(S.regions).filter(r=>r.pop>0).map(r=>({region:r.id,planned:r.civ.last?.workPlan?.assignments?.costruzione,actual:r.civ.last?.workByActivity?.costruzione}))});}
  if(S.day%30===0)pop.push({day:S.day,pop:populations(),food:Object.values(S.regions).reduce((a,r)=>a+r.food,0)});
  if(TechnologyEngine.known(id)){await decide();discovered=TechnologyEngine.ensure(id).discoveredDay;break;}
 }
 const x=P.ensure(id);let r=Object.values(S.regions).find(r=>r.pop>0);
 if(discovered&&r){showDirective('costruzione');log.push({day:S.day,availableHousing:!!document.querySelector('[data-internal-key=abitazioni]')});EquipmentEngine.setDirective(null,'infrastructure','abitazioni',1);EquipmentEngine.setDirective(null,'constructionGroups','abitazioni',1);for(let next=0;next<30&&S.regions[r.id].civ.infrastructure.abitazioni<=0;next++){await tickAsync();await decide();}log.push({day:S.day,housingCapacity:S.regions[r.id].civ.infrastructure.abitazioni});await saveAsync();S=normalizeSave(JSON.parse(await SaveManager.readRawAsync()));r=S.regions[r.id];log.push({day:S.day,reloadedKnown:TechnologyEngine.known(id)});}
 return {seed,horizon:1200,endDay:S.day,firstObservation,opened,authorized,discovered,population:populations(),research:structuredClone(x),log,pop,discoveryLedger:structuredClone(S.eventLab.ledger['scoperta-prime-abitazioni']||null),notices:P.noticeIds.map(id=>({id,ledger:S.eventLab.ledger[id]||null})),experience:r?.civ?.technologyExperience,stock:r?{wood:r.wood,material:r.material,animal:r.animalMaterial}:null};
 }finally{Math.random=originalRandom;}
}""")
    assert not errors,errors
    assert not result.get('stop'),result
    if result.get('discovered'):
        assert result['discoveryLedger']['status']=='done' and result['discoveryLedger']['count']==1,result['discoveryLedger']
    report=(Path(os.environ['MIOCIV_TEST_REPORT_DIR']) if os.environ.get('MIOCIV_TEST_REPORT_DIR') else Path(__file__).resolve().parents[1]/'reports')/'ricerca03_naturale.json'
    report.parent.mkdir(parents=True,exist_ok=True)
    report.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("NATURALE",{k:result.get(k) for k in ["seed","endDay","firstObservation","opened","authorized","discovered","population","stop"]})
    browser.close()
