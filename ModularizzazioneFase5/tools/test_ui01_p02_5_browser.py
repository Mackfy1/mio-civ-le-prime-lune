#!/usr/bin/env python3
"""P02.5 full-state differential and pure history projections in native IndexedDB."""
import json, hashlib, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_3_historical import HistoricalAlerts, contract_checks
from ui01_p05_2_fixture import project as memory_project, check_pair as memory_pair, replay_projection as memory_replay
from ui01_p03_2a_projection import project
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P02_4C_PERF01_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='494bfe23c5aed3ae83a24567c8b17a0e1ed9d746bd7bc0de75a92ce782ccf944'
manifest,HTML=compile_html()
assert hashlib.sha256(HTML).hexdigest()==manifest['release_sha256']
assert HTML==(ROOT/manifest['output']).read_bytes()
history=HistoricalAlerts(Path(__file__).name,BASE,HTML)
checks=[]; errors=[]
def check(label, condition):
    assert condition,label
    checks.append(label); print('PASS',label,flush=True)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data,candidate,initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui025' else r.abort())
        page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000);page.goto('http://127.0.0.1/ui025',wait_until='commit');page.wait_for_function(READY)
        game=page.frame(name='gameFrame')
        game.evaluate('''async initial=>{
          pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
          S=baseState('excel');S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;S=normalizeSave(S);S.origin.seen=true;S.origin.activated=true;
          ui.selected='r1';ui.modal=null;ui.reportOpen=false;ui.previousSpeed=null;ui.resumeOnClose=false;
          mainMenuHide();closeModal();
          for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
          S.day=10;S.morale=20;S.regions.r1.civ.morale=20;S.eventLab={enabled:false,ledger:{}};
          S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');
          S.settings.technical=true;
          S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,['raccolta','costruzione'].includes(k)?1:0]));
          const r=S.regions.r1;r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);r.wood=50;r.material=50;r.fibers=10;
          r.civ.infrastructure.ripari=2;r.civ.shelterRecovery={wood:.4,material:.2};r.civ.clothing.rudimentary=12;r.protectedFood=20;S.policy='stagionale';
          r.civ.predatorInterruptions=[{activity:'raccolta',factor:.5,from:11,until:11,species:'Lupo'}];
          if(initial){S=initial;if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);}
          S.workDirectives.constructionPolicy={new:1,maintenance:0};S.workDirectives.repairBuildings=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,EXCEL_CIV_MODEL.infrastructure[k].priority]));
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          if(!await saveAsync(true))throw Error('fixture save');renderAll();
        }''',initial)
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        if candidate:check('legacy current stock, no fictitious regional dawn',game.evaluate("ObservationReader.stock(S,'r1').value.food===S.regions.r1.food && ObservationReader.fuel(S,'r1').status==='missing' && ObservationReader.protection(S,'r1').status==='missing' && !Object.hasOwn(S,'observations')"))
        measures=[]; snapshots=[]
        def dawn():
            old=game.evaluate('S.day');t=time.perf_counter();game.evaluate('async()=>await tickAsync()');elapsed=(time.perf_counter()-t)*1000
            check(('candidate' if candidate else 'checkpoint')+f' real dawn {old+1}',game.evaluate('S.day')==old+1 and not game.evaluate('SaveManager.status().blocked'))
            measures.append(game.evaluate('''()=>({day:S.day,rawBytes:new TextEncoder().encode(SaveManager.readRaw()).length,protectionStockBytes:S.observations?.protectionStock?new TextEncoder().encode(JSON.stringify(S.observations.protectionStock)).length:0})''') | {'tickWallMs':round(elapsed,2)})
            snapshots.append((json.loads(game.evaluate('JSON.stringify(S)')),json.loads(game.evaluate('SaveManager.readRaw()'))))
        dawn()
        if candidate:
            check('actual meal and global recorded subtotal reconcile',game.evaluate('''()=>{const r=ObservationHistory.daily(S,'food.humanWithdrawal','r1'),g=ObservationHistory.daily(S,'food.humanWithdrawal');return r.status==='measured'&&r.value===ObservationReader.meal(S,'r1').value.withdrawn&&g.value===r.value&&g.coverage.complete===null&&g.coverage.observedRegions===1}'''))
            check('legacy gap and exact native day, no synthetic backfill',game.evaluate('''()=>{const q=ObservationHistory.series(S,'food.humanWithdrawal','global',1,S.day+1);return q.coverage.measured===1&&q.coverage.missing===S.day-1&&q.points.at(-1).day===S.day&&q.points[0].value===null}'''))
            check('same work and post-work stock phases, canonical census',game.evaluate('''()=>{const a=ObservationReader.stock(S,'r1',S.day).value;return ObservationHistory.daily(S,'stock.closing.food').value===a.closing.food&&ObservationHistory.daily(S,'stock.postWork.food').value===a.postWork.closing.food&&ObservationHistory.daily(S,'work.used').value===ObservationReader.work(S,'r1',S.day).value.used&&ObservationHistory.daily(S,'population.total').value===ObservationReader.census(S,'global',S.day).value.total}'''))
            before=game.evaluate('JSON.stringify(S)');raw=game.evaluate('SaveManager.readRaw()')
            check('ordinary and DEV visibility independent, projected values detached',game.evaluate('''()=>{const x=structuredClone(S);x.settings.technical=false;x.devMode=true;const a=ObservationHistory.daily(x,'fuel','r1');if(a.status!=='measured'||'woodBalance'in a.value)return false;a.value.consumed=999;return ObservationHistory.daily(x,'fuel','r1').value.consumed!==999&&ObservationHistory.daily(x,'morale').status==='hidden'&&ObservationHistory.daily(x,'skills','r1').status==='hidden'}''') and before==game.evaluate('JSON.stringify(S)') and raw==game.evaluate('SaveManager.readRaw()'))
        # Same real relocation flow as the certified P02.4C test, no forced UI clicks.
        game.evaluate("ui.selected='r1';showRelocateCamp()")
        game.locator('#relocateTo').select_option('r2')
        game.locator('#relocatePrepMode').select_option('essential')
        cargo_food=game.locator('[data-cargo="food"]');cargo_food.fill('160');assert cargo_food.input_value()=='160'
        game.locator('#confirmRelocate').click();game.wait_for_function('!parent.MioCivOperations.status().busy')
        check(('candidate' if candidate else 'checkpoint')+' prepared order, no premature departure',game.evaluate('S.regions.r1.pop>0&&S.regions.r1.civ.shelterRelocation?.mode==="essential"&&S.regions.r1.civ.shelterRelocation.cargo.food===160&&S.migrations.length===0'))
        for _ in range(10):
            if game.evaluate('S.migrations.length>0'):break
            dawn()
        check(('candidate' if candidate else 'checkpoint')+' real same-dawn abandonment',game.evaluate('S.regions.r1.pop===0&&S.migrations.length===1&&S.regions.r1.civ.last.lastAlba===S.day'))
        if candidate:
            check('actual abandoned producer is included globally once, never shown locally',game.evaluate('''()=>{const g=ObservationHistory.daily(S,'food.humanWithdrawal'),v=S.observations.nutritionHealth.regions.r1[S.day].meal.withdrawn;return ObservationHistory.daily(S,'food.humanWithdrawal','r1').status==='hidden'&&g.status==='measured'&&g.value===v&&g.coverage.observedRegions===1}'''))
            check('historical departure has same identity in both territory projections',game.evaluate('''()=>{const a=HistoryFacts.fundamental(S).facts.find(f=>f.kind==='relocation-departure');return !!a&&a.identity==='recorded_group'&&a.episodeId===null&&['r1','r2'].every(id=>HistoryFacts.fundamental(S,{scope:id}).facts.some(x=>x.id===a.id))}'''))
        target=game.evaluate('S.migrations[0].end');assert target<=game.evaluate('S.day')+30
        while game.evaluate('S.day')<=target:dawn()
        check(('candidate' if candidate else 'checkpoint')+' real arrival and destination working',game.evaluate('S.migrations.length===0&&S.regions.r2.pop>0&&S.regions.r2.civ.last.lastAlba===S.day'))
        end=json.loads(game.evaluate('JSON.stringify(S)'));raw=json.loads(game.evaluate('SaveManager.readRaw()'))
        if candidate:
            check('historical departure and arrival distinct, no ordinary logistics promoted',game.evaluate('''()=>{const a=HistoryFacts.fundamental(S).facts,d=a.find(x=>x.kind==='relocation-departure'),r=a.find(x=>x.kind==='relocation-arrival');return !!d&&!!r&&r.day>=d.day&&r.id!==d.id&&!a.some(x=>/^carrier-|^expedition-/.test(x.kind))}'''))
            projection='''()=>JSON.stringify({meal:ObservationHistory.series(S,'food.humanWithdrawal','global',1,S.day+1),census:ObservationHistory.series(S,'census','global',1,S.day+1),facts:HistoryFacts.fundamental(S),occurrences:HistoryFacts.occurrences(S)})'''
            before=game.evaluate('JSON.stringify(S)');stored=game.evaluate('SaveManager.readRaw()');expected=game.evaluate(projection)
            for _ in range(10):assert game.evaluate(projection)==expected
            check('repeated projections do not mutate live or authoritative raw',before==game.evaluate('JSON.stringify(S)') and stored==game.evaluate('SaveManager.readRaw()'))
            page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
            check('native IndexedDB reload preserves exact history projections',game.evaluate("SaveManager.status().backend==='indexedDB'") and game.evaluate(projection)==expected)
            check('reload keeps exact observation registries',json.loads(game.evaluate('JSON.stringify(S.observations)'))==end['observations'] and json.loads(game.evaluate('SaveManager.readRaw()'))['observations']==end['observations'])
        if candidate:history.validate(game,start,[*snapshots,(end,raw)])
        context.close();return start,end,raw,measures,snapshots
    baseline=run(BASE,False);candidate=run(HTML,True,baseline[0]);
    for live,raw in candidate[4]:memory_pair(live,raw)
    memory_pair(candidate[1],candidate[2])
    check('identical initial fixture',baseline[0]==memory_project(history.project(candidate[0]),initial=True))
    check('all dawn snapshots identical excluding authorized P03.2A construction flows and independently validated memory archive',len(baseline[4])==len(candidate[4]) and all(project(a)==project(memory_project(history.project(c))) and project(b)==project(memory_project(history.project(d))) for (a,b),(c,d) in zip(baseline[4],candidate[4])))
    check('entire live and raw states identical',project(baseline[1])==project(memory_project(history.project(candidate[1]))) and project(baseline[2])==project(memory_project(history.project(candidate[2]))))
    check('no uncaught browser errors',not errors)
    print('P02_5_BROWSER_PAYLOAD',json.dumps({'baseline':baseline[3],'candidate':candidate[3]}),flush=True);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
