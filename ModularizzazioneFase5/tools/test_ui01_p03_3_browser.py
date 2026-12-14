#!/usr/bin/env python3
"""P03.3 native Chromium: actual dawn, inherited directives, and SAVE-01 retry."""
import hashlib,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_3_historical import HistoricalAlerts, contract_checks
from ui01_p05_2_fixture import project as memory_project, check_pair as memory_pair, replay_projection as memory_replay
from ui01_p03_3_projection import project
ROOT=Path(__file__).resolve().parents[1]
manifest,HTML=compile_html()
assert hashlib.sha256(HTML).hexdigest()==manifest['release_sha256'] and HTML==(ROOT/manifest['output']).read_bytes()
checks=[]; errors=[]
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
def check(label,v):
    assert v,label
    checks.append(label); print('PASS',label,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,**({'executable_path':os.environ['MIOCIV_LOCAL_CHROMIUM']} if os.environ.get('MIOCIV_LOCAL_CHROMIUM') else {}))
    ctx=browser.new_context()
    ctx.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html') if r.request.url=='http://127.0.0.1/p033' else r.abort())
    page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p033',wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
    game.evaluate('''async()=>{
      pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
      S=normalizeSave(baseState('excel'));S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
      S.origin.seen=true;S.origin.activated=true;ui.selected='r1';mainMenuHide();closeModal();
      for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);S.day=10;S.eventLab={enabled:false,ledger:{}};
      S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');
      S.settings.technical=true;S.morale=20;S.regions.r1.civ.morale=20;
      const r=S.regions.r1,c=r.civ;r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);r.wood=50;r.material=50;r.fibers=10;c.infrastructure.ripari=2;c.shelterRecovery={wood:.4,material:.2};
      if(!await saveAsync(true))throw Error('fixture save');renderAll();
    }''')
    check('M01 new normalized browser state profession zero and new defaults',game.evaluate("S.priorities.costruzione===0&&EquipmentEngine.constructionPolicy(S.regions.r1.civ).maintenance===1&&EquipmentEngine.infra.every(k=>EquipmentEngine.setting(S.regions.r1.civ,'repairBuildings',k)===1)"))
    game.evaluate('async()=>await tickAsync()')
    check('M02 zero profession actual dawn never repairs despite damage',game.evaluate("S.day===11&&S.regions.r1.civ.last.constructionDetails.maintenance.workUsed===0&&ObservationReader.maintenance(S,'r1').value.allocation.impediments.includes('profession_disabled')"))
    game.evaluate("showDirective('costruzione')")
    global_repair=game.locator('[data-unified-directive=costruzione] [data-internal-section=repairBuildings][data-internal-key=ripari]:not([data-internal-region])')
    check('M04 real UI presents new inherited default',global_repair.input_value()=='1')
    global_repair.select_option('3');game.wait_for_function('!parent.MioCivOperations.status().busy')
    game.locator('[data-unified-directive=costruzione] > details[data-directive-region=r1] > summary').click()
    local_repair=game.locator('[data-unified-directive=costruzione] > details[data-directive-region=r1] [data-internal-section=repairBuildings][data-internal-key=ripari][data-internal-region=r1]')
    check('M04 regional control inherits explicit general value',local_repair.input_value()=='inherit' and game.evaluate("EquipmentEngine.setting(S.regions.r1.civ,'repairBuildings','ripari')===3"))
    local_repair.select_option('0');game.wait_for_function('!parent.MioCivOperations.status().busy')
    check('M04 explicit zero visible and effective',game.evaluate("EquipmentEngine.setting(S.regions.r1.civ,'repairBuildings','ripari')===0"))
    local_repair.select_option('inherit');game.wait_for_function('!parent.MioCivOperations.status().busy')
    global_repair.select_option('default');game.wait_for_function('!parent.MioCivOperations.status().busy')
    check('M04 restoration uses canonical default, not local override',game.evaluate("EquipmentEngine.setting(S.regions.r1.civ,'repairBuildings','ripari')===1&&!Object.hasOwn(S.regions.r1.civ.directiveOverrides.repairBuildings||{},'ripari')"))
    game.evaluate('''async()=>await OrdinaryCommands.run('p033-enable',function*(){closeModal();S.priorities.costruzione=1;EquipmentEngine.setDirective(null,'constructionPolicy','new',0);EquipmentEngine.setDirective(S.regions.r1.civ,'repairBuildings','abitazioni',0);return yield {state:S,operation:'save'};})''')
    game.evaluate('async()=>await tickAsync()')
    check('M02 authorized actual dawn uses maintenance labor and real stock',game.evaluate("S.day===12&&S.regions.r1.civ.last.constructionDetails.maintenance.workUsed>0&&ObservationReader.maintenance(S,'r1').value.allocation.repairBudget>0&&Object.values(ObservationReader.construction(S,'r1').value.repair).some(x=>x.labor>0&&x.wood>0)"))
    before=json.loads(game.evaluate('JSON.stringify(S)'))
    check('M08 repeated current and history readers never write',game.evaluate("(()=>{const a=JSON.stringify(S),b=SaveManager.readRaw();for(let i=0;i<10;i++){ObservationReader.maintenance(S,'r1');ObservationReader.maintenance(S,'r1',null);ObservationHistory.daily(S,'maintenance','r1');constructionRepairStatus(S.regions.r1,'ripari');}return a===JSON.stringify(S)&&b===SaveManager.readRaw()})()"))
    page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
    check('M09 native IndexedDB reload preserves exact history and explicit zero',game.evaluate('''x=>SaveManager.status().backend==='indexedDB'&&JSON.stringify(S.observations)===JSON.stringify(x.observations)&&EquipmentEngine.setting(S.regions.r1.civ,'repairBuildings','abitazioni')===0&&EquipmentEngine.constructionPolicy(S.regions.r1.civ).new===0''',before))
    game.evaluate('pause();closeModal()');live=game.evaluate('JSON.stringify(S)');raw=game.evaluate('SaveManager.readRaw()')
    page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('Q02 controlled failure','QuotaExceededError')}})}""")
    game.evaluate('async()=>await tickAsync()');page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('M09 failed dawn preserves complete live state and raw',game.evaluate('JSON.stringify(S)')==live and game.evaluate('SaveManager.readRaw()')==raw)
    staged=json.loads(game.evaluate('SaveManager.emergency().raw'))
    check('M09 staged candidate includes measured maintenance at next dawn',staged['day']==before['day']+1 and 'maintenance' in staged['observations']['protectionStock']['days'][str(staged['day'])]['regions']['r1'])
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');game.locator('[data-save-retry]').click();page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('M09 retry publishes exact staged region and observations once',game.evaluate('x=>JSON.stringify(S.regions.r1)===JSON.stringify(x.regions.r1)&&JSON.stringify(S.observations)===JSON.stringify(x.observations)&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(x.observations)',staged))
    ctx.close()
    base=(ROOT/'dist/MioCiv_UI01_P03_2B_CANDIDATO.html').read_bytes()
    assert hashlib.sha256(base).hexdigest()=='2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5'
    # Compare real dawns and persisted raw at equal policy, deterministic RNG across reload.
    for policy in [0,1]:
        history=HistoricalAlerts(Path(__file__).name,base,HTML)
        results=[]; initial=None
        for data in [base,HTML]:
            c=browser.new_context()
            c.route('**/*',lambda route:route.fulfill(body=data,content_type='text/html') if route.request.url=='http://127.0.0.1/p033' else route.abort())
            p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
            p.goto('http://127.0.0.1/p033',wait_until='commit');p.wait_for_function(READY);g=p.frame(name='gameFrame')
            g.evaluate('''async ({policy,initial})=>{
              pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
              S=normalizeSave(baseState('excel'));S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
              S.origin.seen=true;S.origin.activated=true;ui.selected='r1';mainMenuHide();closeModal();
              for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);S.day=10;S.eventLab={enabled:false,ledger:{}};
              S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');S.settings.technical=true;
              S.morale=20;S.regions.r1.civ.morale=20;
              S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,['raccolta','costruzione'].includes(k)?1:0]));
              S.workDirectives.constructionPolicy={new:1,maintenance:policy};S.workDirectives.repairBuildings=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,1]));
              const r=S.regions.r1;r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);r.wood=50;r.material=50;r.fibers=10;r.civ.infrastructure.ripari=2;r.civ.shelterRecovery={wood:.4,material:.2};
              if(initial){S=initial;if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);}window.ui03Rng={seed:19,calls:0};Math.random=()=>{ui03Rng.seed=(Math.imul(ui03Rng.seed,1664525)+1013904223)>>>0;ui03Rng.calls++;return ui03Rng.seed/4294967296;};
              if(!await saveAsync(true))throw Error('fixture save');renderAll();
            }''',{'policy':policy,'initial':initial})
            if initial is None:initial=json.loads(g.evaluate('JSON.stringify(S)'))
            current_initial=json.loads(g.evaluate('JSON.stringify(S)'))
            rows=[]
            for i in range(5):
                g.evaluate('async()=>await tickAsync()')
                rows.append((json.loads(g.evaluate('JSON.stringify(S)')),json.loads(g.evaluate('SaveManager.readRaw()')),g.evaluate('ui03Rng')))
                if i==2:
                    rng=rows[-1][2];p.reload(wait_until='commit');p.wait_for_function(READY);g=p.frame(name='gameFrame')
                    g.evaluate('rng=>{window.ui03Rng=rng;Math.random=()=>{ui03Rng.seed=(Math.imul(ui03Rng.seed,1664525)+1013904223)>>>0;ui03Rng.calls++;return ui03Rng.seed/4294967296;};}',rng)
                    rows.append((json.loads(g.evaluate('JSON.stringify(S)')),json.loads(g.evaluate('SaveManager.readRaw()')),g.evaluate('ui03Rng')))
            if data==HTML:history.validate(g,current_initial,[(x[0],x[1]) for x in rows])
            results.append(rows);c.close()
        assert len(results[0])==len(results[1])
        for a,b in zip(*results):
            memory_pair(b[0],b[1])
            assert a[0]==project(memory_project(history.project(b[0]))) and a[1]==project(memory_project(history.project(b[1]))) and a[2]==b[2],f'M11 state/raw/RNG mismatch at day {a[0]["day"]} policy {policy}'
        check(f'M11 native full-state differential and raw/RNG across reload policy {policy}',True)
    browser.close()
check('no page errors',not errors)
print('P03_3_BROWSER_PASS',len(checks),flush=True)
