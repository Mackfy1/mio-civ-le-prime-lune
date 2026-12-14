#!/usr/bin/env python3
"""PERF-01 boundary differential on native SAVE-01."""
import json, hashlib, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_3_historical import HistoricalAlerts, contract_checks
from ui01_p05_2_fixture import project as memory_project, check_pair as memory_pair, replay_projection as memory_replay
from ui01_p03_2a_projection import project as project_construction
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P02_4C_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='91b91b95191ff58725eface3f8df30235936477db61b5e0b63c8c9ac833f289a'
manifest,HTML=compile_html()
assert hashlib.sha256(HTML).hexdigest()==manifest['release_sha256']
assert HTML==(ROOT/manifest['output']).read_bytes()
history=HistoricalAlerts(Path(__file__).name,BASE,HTML)
checks=[]; errors=[]
def check(label, condition):
    assert condition,label
    checks.append(label); print('PASS',label,flush=True)
def projected(s):
    # Independent reference, fixture with one permanent foundation passage.
    s=json.loads(json.dumps(s));o=s['observations'];first=s['day']-359
    o['samples']={k:v for k,v in o['samples'].items() if json.loads(k)[3]>=first}
    for key in ('workLife','protectionStock'):
        o[key]['days']={k:v for k,v in o[key]['days'].items() if int(k)>=first}
    for region,days in o['nutritionHealth']['regions'].items():
        o['nutritionHealth']['regions'][region]={k:v for k,v in days.items() if int(k)>=first}
    for k in list(o['demography']['days']):
        if int(k)>=first:continue
        row=o['demography']['days'][k];m={a:b for a,b in row.get('movements',{}).items() if json.loads(a)[0]=='founding-departure'}
        if m:o['demography']['days'][k]={'movements':m}
        else:del o['demography']['days'][k]
    return s
def equal_with_path(a,b,path='$'):
    if type(a)!=type(b) and not (type(a) in (int,float) and type(b) in (int,float)):
        raise AssertionError(f'{path}: types {type(a).__name__} != {type(b).__name__}')
    if isinstance(a,dict):
        assert a.keys()==b.keys(),f'{path}: keys differ {sorted(a.keys()^b.keys())[:20]}'
        for k in a:equal_with_path(a[k],b[k],f'{path}.{k}')
    elif isinstance(a,list):
        assert len(a)==len(b),f'{path}: length {len(a)} != {len(b)}'
        for i,(x,y) in enumerate(zip(a,b)):equal_with_path(x,y,f'{path}[{i}]')
    else:assert a==b,f'{path}: {str(a)[:200]} != {str(b)[:200]}'
    return True
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data,candidate,initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui024cperf01' else r.abort())
        page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000);page.goto('http://127.0.0.1/ui024cperf01',wait_until='commit');page.wait_for_function(READY)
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
        if initial is None:
            # Produce one actual dawn, then seed a synthetic legacy window at 1/2/360.
            # No claim that these are three historical days of the real scenario.
            game.evaluate('async()=>await tickAsync()')
            check('fixture producer at dawn 11',game.evaluate('S.day===11&&!SaveManager.status().blocked'))
            game.evaluate('''async()=>{
              const o=S.observations;
              for(const k of ['workLife','protectionStock','demography']){const row=o[k].days[11];if(!row)throw Error('missing fixture '+k);o[k].days=Object.fromEntries([1,2,360].map(d=>[d,structuredClone(row)]));}
              const row=o.nutritionHealth.regions.r1[11];o.nutritionHealth.regions.r1=Object.fromEntries([1,2,360].map(d=>[d,structuredClone(row)]));
              o.demography.days[1].movements={ [JSON.stringify(['founding-departure','r1','r2'])]:[5,1],[JSON.stringify(['carrier-return','r2','r1'])]:[2,1] };
              for(const d of [1,2,360])o.samples[JSON.stringify(['population.total',1,'global',d,'final'])]=40;
              // Advance only the environmental fixture consecutively; no invented game albe.
              for(let d=S.day+1;d<=360;d++)EnvironmentEngine.step(S.environment,S.world,d);
              S.day=360;
              if(!S.world.defs.every(d=>S.environment.byRegion[d.id]?.lastDay===S.day))throw Error('legacy fixture environment incomplete');
              if(!await saveAsync(true))throw Error('legacy fixture save');
            }''')
        # Both replay the exact same initial state with the same deterministic RNG.
        game.evaluate('''()=>{let seed=42;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}''')
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        check(('limited' if candidate else 'unlimited')+' fixture at 360',start['day']==360)
        if candidate:check('retention constant and legacy untouched before dawn',game.evaluate('OBSERVATION_RETENTION_DAYS===360&&!!S.observations.workLife.days[1]'))
        snapshots=[];measures=[]
        def dawn():
            before=game.evaluate('S.day');t=time.perf_counter();game.evaluate('async()=>await tickAsync()');elapsed=(time.perf_counter()-t)*1000
            check(('limited' if candidate else 'unlimited')+f' real committed dawn {before+1}',game.evaluate('S.day')==before+1 and not game.evaluate('SaveManager.status().blocked'))
            raw=game.evaluate('SaveManager.readRaw()');live=game.evaluate('JSON.stringify(S)')
            snapshots.append((json.loads(live),json.loads(raw)));measures.append({'day':before+1,'rawBytes':len(raw.encode()),'tickWallMs':elapsed})
        dawn()
        if candidate:
            check('day 1 daily data expired, 2 retained; permanent passage still present',game.evaluate('''()=>{const o=S.observations;return [o.workLife.days,o.protectionStock.days,o.nutritionHealth.regions.r1].every(d=>!d[1]&&!!d[2])&&!o.demography.days[1].final&&o.demography.days[2].final&&Object.keys(o.demography.days[1].movements).length===1&&ObservationReader.movements(S,'global',1).value[0].kind==='founding-departure'&&ObservationReader.sample('population.total',S,'global',1,'final').status==='missing'&&ObservationReader.sample('population.total',S,'global',2,'final').status==='measured'}'''))
            live=game.evaluate('JSON.stringify(S)');raw=game.evaluate('SaveManager.readRaw()')
            check('expired daily read missing without mutation',game.evaluate("ObservationReader.meal(S,'r1',1).status==='missing'&&ObservationReader.work(S,'r1',1).status==='missing'&&ObservationReader.fuel(S,'r1',1).status==='missing'&&ObservationReader.census(S,'global',1).status==='missing'") and live==game.evaluate('JSON.stringify(S)') and raw==game.evaluate('SaveManager.readRaw()'))
            expected=game.evaluate('JSON.stringify(S.observations)');page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
            check('native IndexedDB reload keeps exact trimmed observations',game.evaluate("e=>JSON.stringify(S.observations)===e&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===e&&SaveManager.status().backend==='indexedDB'",expected))
            game.evaluate('pause();closeModal()')
            live=game.evaluate('JSON.stringify(S)');raw=game.evaluate('SaveManager.readRaw()');day=game.evaluate('S.day')
            page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('PERF01 controlled failure','QuotaExceededError')}})}""")
            game.evaluate('async()=>await tickAsync()');page.wait_for_function('MioCivSaveManager.status().blocked&&!MioCivOperations.status().busy')
            check('failed commit leaves live window, authoritative raw and day unchanged',game.evaluate('JSON.stringify(S)')==live and game.evaluate('SaveManager.readRaw()')==raw and game.evaluate('S.day')==day)
            emergency=game.evaluate('JSON.stringify(JSON.parse(SaveManager.emergency().raw).observations)')
            check('failed candidate has intended new window; still unpublished',json.loads(emergency)['workLife']['days'].get('2') is None and json.loads(live)['observations']['workLife']['days'].get('2') is not None)
            page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');game.locator('[data-save-retry]').click();page.wait_for_function('!MioCivSaveManager.status().blocked&&!MioCivOperations.status().busy')
            check('retry publishes exactly the staged pruned window once',game.evaluate('JSON.stringify(S.observations)')==emergency and game.evaluate('S.day')==day+1 and game.evaluate('JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)')==emergency)
        if candidate:history.validate(game,start,snapshots)
        context.close();return start,snapshots,measures
    baseline=run(BASE,False);candidate=run(HTML,True,baseline[0]);
    check('identical initial saved fixture',baseline[0]==memory_project(history.project(candidate[0]),initial=True))
    for live,raw in candidate[1]:memory_pair(live,raw)
    check('entire live and raw equal after independently projecting retention and validating memory archive',len(baseline[1])==len(candidate[1])==1 and all(equal_with_path(project_construction(projected(a)),project_construction(memory_project(history.project(c)))) and equal_with_path(project_construction(projected(b)),project_construction(memory_project(history.project(d)))) for (a,b),(c,d) in zip(baseline[1],candidate[1])))
    check('no uncaught browser errors',not errors)
    print('PERF01_BROWSER_BOUNDARY',json.dumps({'baseline':baseline[2],'candidate':candidate[2]}),flush=True);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
