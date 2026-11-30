#!/usr/bin/env python3
"""P02.3: real shell differential and authoritative IndexedDB retry; controlled fixture."""
import json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P02_2_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='e044df5c3fe296d6d6f12d6dd84d7c975707cd04ff00732c5727ef5062411c8f'
HTML=(ROOT/'dist/MioCiv_UI01_P02_3_CANDIDATO.html').read_bytes()
assert hashlib.sha256(HTML).hexdigest()=='a50f0aac87e18ecc8c017d8a779563e5cffe5ea8015465b4cbf3c95120f08d9a'
checks=[]; errors=[]
def check(label, condition):
    assert condition,label
    checks.append(label); print('PASS',label,flush=True)
def operational(state):
    # Only the newly authorized root, absent in the P02.2 checkpoint fixture.
    state=dict(state);state.pop('observations',None);return state
WOUND_COMMAND='''async ()=>await OrdinaryCommands.run('collaudo-ferite-P02.3',function*(){
  const r=S.regions.r1;
  if(!HealthEngine.add(r,'lieve','collaudo')||!HealthEngine.add(r,'lieve','collaudo'))throw Error('fixture ferite rifiutate');
  r.civ.wounds[0].remaining=.5;r.medicinal=.02;
  return yield {state:S,operation:'save'};
})'''
RETRY_COMMAND='''async ()=>await OrdinaryCommands.run('collaudo-retry-ferita-P02.3',function*(){
  if(!HealthEngine.add(S.regions.r1,'lieve','collaudo-retry'))throw Error('fixture retry rifiutata');
  return yield {state:S,operation:'save'};
})'''
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data,candidate,initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui023' else r.abort())
        page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000)
        page.goto('http://127.0.0.1/ui023',wait_until='commit')
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        game=page.frame(name='gameFrame')
        game.evaluate('''async initial=>{
          pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
          S=baseState('excel');S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;S.origin.seen=true;
          ui.selected='r1';ui.modal=null;ui.reportOpen=false;ui.previousSpeed=null;ui.resumeOnClose=false;
          mainMenuHide();closeModal();
          for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
          S.day=10;S.morale=20;S.regions.r1.civ.morale=20;S.eventLab={enabled:false,ledger:{}};
          S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');
          if(initial)S=initial;
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          if(!await saveAsync(true))throw Error('fixture save');
        }''',initial)
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        if candidate:check('legacy save not backfilled',game.evaluate("!Object.hasOwn(S,'observations')&&ObservationReader.meal(S,'r1').status==='missing'"))
        check(('candidate' if candidate else 'checkpoint')+' actual ordinary command persists two accepted wounds',game.evaluate(WOUND_COMMAND))
        if candidate:
            check('same-day identical wounds retain multiplicity',game.evaluate("ObservationReader.injuries(S,'r1').value.some(x=>x.origin==='collaudo'&&x.count===2)"))
            check('operation registry is already persisted',game.evaluate("JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)"))
        measures=[]
        for _ in range(3):
            if game.evaluate('!!S.pending||S.expeditionReports.length>0'):break
            old=game.evaluate('S.day');game.evaluate('async()=>await advanceAsync(1)')
            check(('candidate' if candidate else 'checkpoint')+f' real dawn {old+1}',game.evaluate('S.day')==old+1 and not game.evaluate('SaveManager.status().blocked'))
            if candidate:
                check(f'actual meal/care reconciliation {old+1}',game.evaluate('''()=>{
                   const meal=ObservationReader.meal(S,'r1'),care=ObservationReader.care(S,'r1'),r=S.regions.r1;
                   if(meal.status!=='measured'||care.status!=='measured')return false;
                   const m=meal.value,c=care.value,near=(a,b)=>Math.abs(a-b)<1e-7;
                   return near(Object.values(m.categories).reduce((a,b)=>a+b,0),m.withdrawn)&&near(m.required,r.civ.last.foodRequired)&&near(m.target,r.civ.last.rationTarget)&&near(m.planned,r.civ.last.foodConsumed)&&near(m.allocated,r.civ.last.foodDistribution.received.reduce((a,b)=>a+b,0))&&near(c.treatment,r.civ.lastHealth.treatment)&&near(c.routine,r.civ.lastHealth.routine)&&c.healed===r.civ.lastHealth.healed&&c.fatalities===r.civ.lastHealth.fatalities&&near(ObservationReader.read('food.humanWithdrawal',S,'r1').value,m.withdrawn);
                }'''))
                check(f'pure readers and persistence {old+1}',game.evaluate('''()=>{const before=JSON.stringify(S),raw=SaveManager.readRaw();for(let i=0;i<20;i++){ObservationReader.meal(S,'r1');ObservationReader.care(S,'r1');ObservationReader.injuries(S,'r1');ObservationReader.read('food.humanWithdrawal',S,'r1');}return before===JSON.stringify(S)&&raw===SaveManager.readRaw()&&JSON.stringify(JSON.parse(raw).observations)===JSON.stringify(S.observations)}'''))
            measures.append(game.evaluate('''()=>{const raw=SaveManager.readRaw();return {day:S.day,rawBytes:new TextEncoder().encode(raw).length,observationsBytes:Object.hasOwn(S,'observations')?new TextEncoder().encode(JSON.stringify(S.observations)).length:0}}'''))
        end=json.loads(game.evaluate('JSON.stringify(S)'));raw=json.loads(game.evaluate('SaveManager.readRaw()'))
        if candidate:
            check('real care observed recovery of fixture wound',game.evaluate("ObservationReader.care(S,'r1',11).value.healed>=1"))
            registry=game.evaluate('JSON.stringify(S.observations)')
            page.reload(wait_until='commit')
            page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
            game=page.frame(name='gameFrame')
            check('real observation registry survives native IndexedDB reload',game.evaluate("expected=>JSON.stringify(S.observations)===expected&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===expected&&SaveManager.status().backend==='indexedDB'",registry))
            # Inject a failure into the existing authoritative adapter, not into the simulation.
            # The command is prepared exactly once; retry uses the emergency candidate.
            game.evaluate('pause();closeModal()')
            before=game.evaluate('JSON.stringify(S.observations)')
            before_wounds=game.evaluate('S.regions.r1.civ.wounds.length')
            page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('P02.3 controlled write failure','QuotaExceededError')}})}""")
            game.evaluate(RETRY_COMMAND)
            page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('failed commit leaves live record and wounds untouched',game.evaluate('JSON.stringify(S.observations)')==before and game.evaluate('S.regions.r1.civ.wounds.length')==before_wounds)
            emergency=game.evaluate('JSON.stringify(JSON.parse(SaveManager.emergency().raw).observations)')
            page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
            game.locator('[data-save-retry]').click()
            page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('retry publishes same observation once',game.evaluate('JSON.stringify(S.observations)')==emergency and game.evaluate('S.regions.r1.civ.wounds.length')==before_wounds+1)
            check('retry raw persists exact registry',game.evaluate("JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)"))
        context.close();return start,end,raw,measures
    baseline=run(BASE,False)
    candidate=run(HTML,True,baseline[0])
    check('identical initial fixture',baseline[0]==candidate[0])
    check('three dawns executed in both builds',baseline[1]['day']==candidate[1]['day']==13)
    check('operational state identical excluding only observations',baseline[1]==operational(candidate[1]))
    check('persisted state identical excluding only observations',baseline[2]==operational(candidate[2]))
    check('no uncaught browser errors',not errors)
    print('P02_3_PAYLOAD',json.dumps({'baseline':baseline[3],'candidate':candidate[3]},ensure_ascii=False),flush=True)
    browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
