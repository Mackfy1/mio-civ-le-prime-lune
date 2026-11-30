#!/usr/bin/env python3
"""P02.4A real differential: ordinary dawn, relocation and arrival, native SAVE-01."""
import json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P02_3_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='a50f0aac87e18ecc8c017d8a779563e5cffe5ea8015465b4cbf3c95120f08d9a'
HTML=(ROOT/'dist/MioCiv_UI01_P02_4A_CANDIDATO.html').read_bytes()
assert hashlib.sha256(HTML).hexdigest()=='8935aacde4205c69b47f2aa2c346b28616e32fa71f12faf1aade62ffef4dbe2a'
checks=[]; errors=[]
def check(label, condition):
    assert condition,label
    checks.append(label); print('PASS',label,flush=True)
def operational(s):
    # Preserve the already certified nutritionHealth and samples, not merely all observations.
    s=json.loads(json.dumps(s));o=s.get('observations')
    if o is not None:
        o.pop('demography',None)
        if o=={'version':1,'samples':{}}:s.pop('observations')
    return s
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data,candidate,initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui024a' else r.abort())
        page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000);page.goto('http://127.0.0.1/ui024a',wait_until='commit')
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        game=page.frame(name='gameFrame')
        game.evaluate('''async initial=>{
          pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
          S=baseState('excel');S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;S=normalizeSave(S);S.origin.seen=true;S.origin.activated=true;
          ui.selected='r1';ui.modal=null;ui.reportOpen=false;ui.previousSpeed=null;ui.resumeOnClose=false;
          mainMenuHide();closeModal();
          for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
          S.day=10;S.morale=20;S.regions.r1.civ.morale=20;S.eventLab={enabled:false,ledger:{}};
          S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');
          S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='raccolta'?1:0]));
          const r=S.regions.r1;r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);r.wood=50;r.material=50;r.fibers=10;
          if(initial)S=initial;
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          if(!await saveAsync(true))throw Error('fixture save');renderAll();
        }''',initial)
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        if candidate:check('legacy census available without fictitious historical dawn',game.evaluate("ObservationReader.census(S).status==='measured' && ObservationReader.census(S,'global',S.day).status==='missing' && !Object.hasOwn(S,'observations')"))
        game.evaluate('async()=>await tickAsync()')
        check(('candidate' if candidate else 'checkpoint')+' real dawn 11',game.evaluate('S.day===11&&!SaveManager.status().blocked&&!S.pending'))
        if candidate:
            check('final census reconciles with canonical census, coverage',game.evaluate("""()=>{const r=ObservationReader.census(S,'global',S.day);return r.status==='measured'&&r.value.total===populationCensus(S).total&&r.value.ageCoveredResidents===r.value.camps&&r.value.sexCoveredResidents===r.value.camps&&r.value.ageUncoveredPeople===r.value.travellers;}"""))
        # Real ordinary UI relocation: same established rapid procedure as MIGRAZIONE-01.
        game.evaluate("ui.selected='r1';showRelocateCamp()")
        game.locator('#relocateTo').select_option('r2')
        game.locator('#relocatePrepMode').select_option('rapid')
        game.locator('[data-cargo="food"]').select_option('160')
        game.locator('#confirmRelocate').click()
        game.wait_for_function('!parent.MioCivOperations.status().busy')
        check(('candidate' if candidate else 'checkpoint')+' actual relocation departs',game.evaluate('S.regions.r1.pop===0&&S.migrations.length===1&&!SaveManager.status().blocked'))
        depart=json.loads(game.evaluate('JSON.stringify(S)'))
        target=game.evaluate('S.migrations[0].end');assert 11<target<=371,'unexpected route duration in controlled fixture'
        if candidate:
            check('departure persisted outside dawn, predicted losses not yet counted',game.evaluate("""()=>{const m=S.migrations[0],r=ObservationReader.census(S).value,f=ObservationReader.movements(S).value.find(x=>x.kind==='relocation-departure');return f&&f.people===m.people&&f.occurrences===1&&r.migrations===m.people&&r.total===populationCensus(S).total&&r.camps===0&&r.ageUncoveredPeople===r.total&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)}"""))
            check('current census not confused with final dawn before departure',game.evaluate("ObservationReader.census(S,'global',11).value.camps>0&&ObservationReader.census(S).value.camps===0&&ObservationReader.census(S,'r1',11).status==='hidden'"))
        measures=[]
        while game.evaluate('S.day')<target:
            old=game.evaluate('S.day');game.evaluate('async()=>await tickAsync()')
            check(('candidate' if candidate else 'checkpoint')+f' real dawn {old+1}',game.evaluate('S.day')==old+1 and not game.evaluate('SaveManager.status().blocked'))
            if candidate:
                check(f'final census and persisted registry {old+1}',game.evaluate("""()=>{const x=ObservationReader.census(S,'global',S.day);return x.status==='measured'&&x.value.total===populationCensus(S).total&&x.value.camps+x.value.travellers===x.value.total&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)}"""))
            measures.append(game.evaluate("""()=>({day:S.day,rawBytes:new TextEncoder().encode(SaveManager.readRaw()).length,demographyBytes:S.observations?.demography?new TextEncoder().encode(JSON.stringify(S.observations.demography)).length:0})"""))
        end=json.loads(game.evaluate('JSON.stringify(S)'));raw=json.loads(game.evaluate('SaveManager.readRaw()'))
        check(('candidate' if candidate else 'checkpoint')+' migration completed',game.evaluate('S.migrations.length===0'))
        if candidate:
            check('actual survivors in arrival, deaths from same canonical ledger',game.evaluate("""()=>{const x=ObservationReader.movements(S).value.find(x=>x.kind==='relocation-arrival');const ledger=S.demographySeason.events.filter(e=>e.day===S.day&&e.type==='migration').reduce((n,e)=>n+e.count,0);const c=ObservationReader.demographicCauses(S);return x&&x.people===S.regions.r2.pop&&x.occurrences===1&&(!ledger||(c.status==='measured'&&c.value.deaths.migration===ledger))&&x.people+ledger===ObservationReader.movements(S,'global',11).value.find(x=>x.kind==='relocation-departure').people;}"""))
            check('pure repeated readers do not change state or raw',game.evaluate("""()=>{const before=JSON.stringify(S),raw=SaveManager.readRaw();for(let i=0;i<20;i++)for(const r of ['global','r1','r2','unknown']){ObservationReader.census(S,r);ObservationReader.census(S,r,11);ObservationReader.movements(S,r);ObservationReader.demographicCauses(S,r);}return before===JSON.stringify(S)&&raw===SaveManager.readRaw()}"""))
            expected=game.evaluate('JSON.stringify(S.observations)');page.reload(wait_until='commit');page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy');game=page.frame(name='gameFrame')
            check('native IndexedDB reload preserves P02.3 and P02.4A',game.evaluate("""e=>JSON.stringify(S.observations)===e&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===e&&SaveManager.status().backend==='indexedDB'""",expected))
            # Independent retry probe after the differential snapshot, not another simulation comparison.
            game.evaluate('pause();closeModal()')
            live=game.evaluate('JSON.stringify(S.observations)');pop=game.evaluate('S.regions.r2.pop')
            assert pop>0,'controlled relocation requires surviving residents for retry probe'
            page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('P02.4A controlled write failure','QuotaExceededError')}})}""")
            game.evaluate("""async()=>await OrdinaryCommands.run('collaudo-movimento-P02.4A',function*(){const r=departRelocationOrder({from:'r2',to:'r1',cargo:Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,0]))});if(!r.ok)throw Error(r.reason);return yield {state:S,operation:'save'};})""")
            page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('failed movement commit leaves live census and observations unchanged',game.evaluate('JSON.stringify(S.observations)')==live and game.evaluate('S.regions.r2.pop')==pop and game.evaluate('S.migrations.length')==0)
            emergency=game.evaluate('JSON.stringify(JSON.parse(SaveManager.emergency().raw).observations)')
            page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');game.locator('[data-save-retry]').click()
            page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('retry publishes same movement exactly once',game.evaluate('JSON.stringify(S.observations)')==emergency and game.evaluate("S.migrations.length===1&&S.regions.r2.pop===0&&ObservationReader.movements(S).value.some(x=>x.kind==='relocation-departure'&&x.from==='r2'&&x.to==='r1'&&x.occurrences===1)"))
            check('retry raw persists exact observation registry',game.evaluate("JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)"))
        context.close();return start,depart,end,raw,measures
    baseline=run(BASE,False);candidate=run(HTML,True,baseline[0]);
    check('identical initial fixture',baseline[0]==candidate[0])
    check('same actual departure excluding only demography',baseline[1]==operational(candidate[1]))
    check('same operational state including nutritionHealth and demography ledger',baseline[2]==operational(candidate[2]))
    check('same persisted state including nutritionHealth and demography ledger',baseline[3]==operational(candidate[3]))
    check('no uncaught browser errors',not errors)
    print('P02_4A_PAYLOAD',json.dumps({'baseline':baseline[4],'candidate':candidate[4]}),flush=True);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
