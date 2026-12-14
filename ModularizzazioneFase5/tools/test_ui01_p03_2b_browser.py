#!/usr/bin/env python3
"""P03.2B differential against P03.2A: protection, stocks, cargo and native SAVE-01 retry."""
import json, hashlib, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_3_historical import HistoricalAlerts, contract_checks
from ui01_p05_2_fixture import project as memory_project, check_pair as memory_pair, replay_projection as memory_replay
from ui01_p03_2b_projection import project as project_b
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P03_2A_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='3aeaec9b6aac7dad170d5096a7b3a74756f59e7cd1bf2442c0de3a1151fa8acf'
manifest,HTML=compile_html()
assert hashlib.sha256(HTML).hexdigest()==manifest['release_sha256']
assert HTML==(ROOT/manifest['output']).read_bytes()
history=HistoricalAlerts(Path(__file__).name,BASE,HTML)
checks=[]; errors=[]
def check(label, condition):
    assert condition,label
    checks.append(label); print('PASS',label,flush=True)
def operational(s):
    return project_b(s)

READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
def inventory_transactions(browser):
    context=browser.new_context()
    context.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html') if r.request.url=='http://127.0.0.1/inventory' else r.abort())
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/inventory',wait_until='commit');page.wait_for_function(READY)
    game=page.frame(name='gameFrame')
    game.evaluate('''async()=>{
      pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
      S=normalizeSave(baseState('excel'));S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
      S.origin.seen=true;S.origin.activated=true;ui.selected='r1';mainMenuHide();closeModal();
      if(!await saveAsync(true))throw Error('virgin fixture save');renderAll();
    }''')
    check('native new state has complete zero inventory',game.evaluate("InfrastructureInventory.family(S.regions.r1.civ,'ripari').count===0"))
    game.evaluate('''async()=>await OrdinaryCommands.run('inventory-native-build',function*(){
      const r=S.regions.r1,c=r.civ;c.skills.manualita=50;r.wood=r.material=r.fibers=r.clay=r.stone=10000;
      S.workDirectives.infrastructure=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,k==='ripari'?1:0]));
      S.workDirectives.constructionGroups={ripari:1,abitazioni:1,depositi:1};
      EquipmentEngine.craft(r,c,{costruzione:1000},EquipmentEngine.prepare(c,{}),0,'construction',false);
      c.shelterDismantleTarget=7;EquipmentEngine.dismantleShelters(r,c,1000);
      return yield {state:S,operation:'save'};
    })''')
    check('native producers persist E8.25 count9 N33 and real recovery',game.evaluate("(()=>{const c=S.regions.r1.civ,v=InfrastructureInventory.family(c,'ripari');return c.infrastructureInventory.families.ripari.equivalents===8.25&&v.count===9&&v.nominal===33&&c.infrastructure.ripari===33&&JSON.stringify(JSON.parse(SaveManager.readRaw()).regions.r1.civ.infrastructureInventory)===JSON.stringify(c.infrastructureInventory)})()"))
    inventory=game.evaluate('JSON.stringify(S.regions.r1.civ.infrastructureInventory)')
    page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
    check('IndexedDB reload preserves exact fractional remainder',game.evaluate("x=>SaveManager.status().backend==='indexedDB'&&JSON.stringify(S.regions.r1.civ.infrastructureInventory)===x",inventory))
    game.evaluate('pause();closeModal()')
    live=game.evaluate('JSON.stringify(S)');raw=game.evaluate('SaveManager.readRaw()')
    page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('Q01 controlled failure','QuotaExceededError')}})}""")
    game.evaluate('''async()=>await OrdinaryCommands.run('inventory-native-cut',function*(){
      const r=S.regions.r1,c=r.civ;c.shelterDismantleTarget=1;EquipmentEngine.dismantleShelters(r,c,1000);
      ProtectionStockObservations.inventory(S,r);return yield {state:S,operation:'save'};
    })''')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('failed removal commit preserves entire live state and persisted raw',game.evaluate('JSON.stringify(S)')==live and game.evaluate('SaveManager.readRaw()')==raw)
    staged=game.evaluate('SaveManager.emergency().raw');staged_state=json.loads(staged)
    row=staged_state['regions']['r1']['civ']['infrastructureInventory']['families']['ripari']
    check('failed commit stages exactly one removal and expected physical residue',row['equivalents']==8 and row['nominal']==32 and staged_state['regions']['r1']['civ']['infrastructure']['ripari']==32)
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');game.locator('[data-save-retry]').click()
    page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('retry publishes and persists same inventory and history once',game.evaluate("x=>JSON.stringify(S.regions.r1.civ.infrastructureInventory)===JSON.stringify(x.regions.r1.civ.infrastructureInventory)&&JSON.stringify(S.observations)===JSON.stringify(x.observations)&&JSON.stringify(JSON.parse(SaveManager.readRaw()).regions.r1.civ.infrastructureInventory)===JSON.stringify(x.regions.r1.civ.infrastructureInventory)",staged_state))
    check('retry does not duplicate materials, labor or recovery',game.evaluate('x=>JSON.stringify(S.regions.r1)===JSON.stringify(x.regions.r1)',staged_state))
    page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
    check('reload after retry retains count8 nominal32 and history',game.evaluate("x=>InfrastructureInventory.family(S.regions.r1.civ,'ripari').count===8&&InfrastructureInventory.family(S.regions.r1.civ,'ripari').nominal===32&&JSON.stringify(S.observations)===JSON.stringify(x.observations)",staged_state))
    game.evaluate('''async()=>await OrdinaryCommands.run('inventory-new-lot',function*(){
      const r=S.regions.r1,c=r.civ;
      EquipmentEngine.craft(r,c,{costruzione:c.infrastructureConfig.ripari.workLot/.25},EquipmentEngine.prepare(c,{}),0,'construction',false);
      return yield {state:S,operation:'save'};
    })''')
    check('native new lot after reload increments existing stock once',game.evaluate("(()=>{const v=InfrastructureInventory.family(S.regions.r1.civ,'ripari');return v.count===9&&v.nominal===36})()"))
    context.close()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data,candidate,initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui024c' else r.abort())
        page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000);page.goto('http://127.0.0.1/ui024c',wait_until='commit');page.wait_for_function(READY)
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
          window.ui03Rng={seed:19,calls:0};Math.random=()=>{ui03Rng.seed=(Math.imul(ui03Rng.seed,1664525)+1013904223)>>>0;ui03Rng.calls++;return ui03Rng.seed/4294967296;};
          if(!await saveAsync(true))throw Error('fixture save');renderAll();
        }''',initial)
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        if True:check('legacy current stock, no fictitious regional dawn',game.evaluate("ObservationReader.stock(S,'r1').value.food===S.regions.r1.food && ObservationReader.fuel(S,'r1').status==='missing' && ObservationReader.protection(S,'r1').status==='missing' && !Object.hasOwn(S,'observations')"))
        measures=[]; snapshots=[]
        def dawn():
            old=game.evaluate('S.day');t=time.perf_counter();game.evaluate('async()=>await tickAsync()');elapsed=(time.perf_counter()-t)*1000
            check(('candidate' if candidate else 'checkpoint')+f' real dawn {old+1}',game.evaluate('S.day')==old+1 and not game.evaluate('SaveManager.status().blocked'))
            measures.append(game.evaluate('''()=>({day:S.day,rawBytes:new TextEncoder().encode(SaveManager.readRaw()).length,protectionStockBytes:S.observations?.protectionStock?new TextEncoder().encode(JSON.stringify(S.observations.protectionStock)).length:0})''') | {'tickWallMs':round(elapsed,2)})
            snapshots.append((json.loads(game.evaluate('JSON.stringify(S)')),json.loads(game.evaluate('SaveManager.readRaw()'))))
        dawn()
        if True:
            check('housing and clothing model coverage reconciled at actual exposure',game.evaluate('''()=>{const v=ObservationReader.protection(S,'r1').value,l=S.regions.r1.civ.last;return v&&Math.abs(Object.values(v.housing).reduce((n,x)=>n+x.modelCovered,0)+v.uncovered-v.population)<1e-8&&Math.abs(v.clothing.covered+v.clothing.uncovered-v.population)<1e-8&&v.thermal.rateApplied===l.coldExposure.rate&&v.thermal.debtAfterFuel===S.regions.r1.civ.coldExposureDebt}'''))
            check('domestic fuel and production wood balance reconcile',game.evaluate('''()=>{const v=ObservationReader.fuel(S,'r1').value,f=S.regions.r1.civ.last.fuel,w=v.woodBalance;return v.requested===f.requested&&v.consumed===f.consumed&&v.deficit===f.deficit&&Math.abs(v.requested-v.consumed-v.deficit)<1e-8&&Math.abs(w.opening+w.gathered+w.entries.reduce((n,e)=>n+e[2]-e[1],0)-w.closing)<1e-5&&Math.abs(v.reservation.initial+v.reservation.added-v.reservation.released)<1e-8}'''))
            check('stock, physical storage and food loss reconciled, phase distinct',game.evaluate('''()=>{const v=ObservationReader.stock(S,'r1',11).value,l=S.regions.r1.civ.lastStorage,f=v.food;return v.storage.capacity===l.capacity&&v.storage.foodCovered===l.foodProtected&&v.reserve.afterDecay===S.regions.r1.protectedFood&&v.storage.foodCovered+v.storage.forageCovered<=v.storage.capacity+1e-8&&Math.abs(f.beforeTreatment-f.afterTreatment-f.treatment.loss)<1e-7&&Math.abs(f.afterTreatment-f.decay.discarded-v.closing.food)<1e-7&&v.postWork.closing.food===S.regions.r1.food}'''))
            check('capacity and damage distinct, producer construction and territorial phase',game.evaluate('''()=>{const v=ObservationReader.infrastructure(S,'r1',11).value;return v.housingWear.ripari>0&&v.atWorkEnd.damage.ripari>0&&v.territorialWear.after.capacity.ripari===S.regions.r1.civ.infrastructure.ripari&&Object.values(v.newCapacity).every(x=>x>0)}'''))
            check('ordinary and DEV do not expose internal coefficients; tech independent',game.evaluate('''()=>{const old=S.settings.technical,dev=S.devMode;try{for(const d of [false,true]){S.devMode=d;S.settings.technical=false;if('thermal'in ObservationReader.protection(S,'r1').value||'woodBalance'in ObservationReader.fuel(S,'r1').value||'technique'in ObservationReader.infrastructure(S,'r1',11).value.atWorkEnd)return false;S.settings.technical=true;if(!('thermal'in ObservationReader.protection(S,'r1').value))return false;}return true;}finally{S.settings.technical=old;S.devMode=dev}}'''))
        # Ordinary producer in an authorized transaction, outside dawn.
        game.evaluate("async()=>await OrdinaryCommands.run('collaudo-riserva',function*(){StockEngine.releaseExact(S.regions.r1,5);return yield {state:S,operation:'save'};})")
        if True:check('actual reserve release outside dawn without increasing stock',game.evaluate("ObservationReader.stockMovements(S,'r1').value.some(x=>x.kind==='reserve-release-exact'&&x.detail.food===5)"))
        # Prepare a relocation; actual departure happens in the canonical tick after local work.
        if candidate:
            check('construction producer record and pure history reader',game.evaluate('''()=>{const before=JSON.stringify(S),v=ObservationReader.construction(S,'r1',11),h=ObservationHistory.daily(S,'construction','r1',11);return v.status==='measured'&&v.value.version===1&&v.value.coverage==='producer_only'&&h.status==='measured'&&Object.values(v.value.new).every(x=>Number.isSafeInteger(x.lots))&&before===JSON.stringify(S)}'''))
        game.evaluate("ui.selected='r1';showRelocateCamp()")
        game.locator('#relocateTo').select_option('r2')
        game.locator('#relocatePrepMode').select_option('essential')
        cargo_food=game.locator('[data-cargo="food"]')
        cargo_food.fill('160')
        assert cargo_food.input_value()=='160','requested food cargo must be entered'
        game.locator('#confirmRelocate').click();game.wait_for_function('!parent.MioCivOperations.status().busy')
        check(('candidate' if candidate else 'checkpoint')+' prepared order, no premature departure',game.evaluate('S.regions.r1.pop>0&&S.regions.r1.civ.shelterRelocation?.mode==="essential"&&S.regions.r1.civ.shelterRelocation.cargo.food===160&&S.migrations.length===0'))
        for _ in range(10):
            if game.evaluate('S.migrations.length>0'):break
            dawn()
        check(('candidate' if candidate else 'checkpoint')+' same-dawn actual abandonment',game.evaluate('S.regions.r1.pop===0&&S.migrations.length===1&&S.regions.r1.civ.last.lastAlba===S.day'))
        if True:
            check('abandoned regional consuntivo preserved and hidden; actual cargo recorded',game.evaluate('''()=>{const x=S.observations.protectionStock.days[S.day].regions.r1,m=ObservationReader.stockMovements(S).value;return x.fuel&&x.protection&&x.stock&&x.infrastructure.dismantled>0&&m.some(y=>y.kind==='relocation-departure'&&y.cargo.food===S.migrations[0].cargo.food)&&ObservationReader.stock(S,'r1',S.day).status==='hidden'&&ObservationReader.fuel(S,'r1').status==='hidden'&&ObservationReader.stock(S).value.inhabitedFood===0}'''))
        target=game.evaluate('S.migrations[0].end');assert target<=game.evaluate('S.day')+30
        while game.evaluate('S.day')<=target:dawn()
        check(('candidate' if candidate else 'checkpoint')+' arrival and destination working',game.evaluate('S.migrations.length===0&&S.regions.r2.pop>0&&S.regions.r2.civ.last.lastAlba===S.day'))
        end=json.loads(game.evaluate('JSON.stringify(S)'));raw=json.loads(game.evaluate('SaveManager.readRaw()'))
        if True:
            check('destination protection and stock observed; no fabricated origin while travelling',game.evaluate("ObservationReader.fuel(S,'r2').status==='measured'&&ObservationReader.stock(S,'r2',S.day).status==='measured'&&Object.keys(S.observations.protectionStock.days[S.day].regions?.r1||{}).every(k=>k==='maintenance')"))
            check('actual arrival cargo and origin not in inhabited stock',game.evaluate('''()=>{const rows=Object.values(S.observations.protectionStock.days).flatMap(d=>d.operations||[]),depart=rows.find(x=>x.kind==='relocation-departure'),arrive=rows.find(x=>x.kind==='relocation-arrival');const a=ObservationReader.stock(S).value;return depart&&arrive&&arrive.cargo.food<=depart.cargo.food&&a.inhabitedFood===S.regions.r2.food&&a.possessedFood>=a.inhabitedFood}'''))
            check('all prior registries survive',game.evaluate("!!S.observations.workLife&&!!S.observations.nutritionHealth&&!!S.observations.demography&&!!S.observations.samples"))
            check('pure repeated readers do not change state or raw',game.evaluate('''()=>{const before=JSON.stringify(S),raw=SaveManager.readRaw();for(let i=0;i<20;i++)for(const r of ['global','r1','r2','unknown']){ObservationReader.stock(S,r);ObservationReader.stock(S,r,11);ObservationReader.fuel(S,r);ObservationReader.protection(S,r);ObservationReader.infrastructure(S,r);ObservationReader.infrastructure(S,r,11);ObservationReader.stockMovements(S,r);}return before===JSON.stringify(S)&&raw===SaveManager.readRaw()}'''))
            rng=game.evaluate('ui03Rng')
            expected=game.evaluate('JSON.stringify(S.observations)');page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
            game.evaluate('rng=>{window.ui03Rng=rng;Math.random=()=>{ui03Rng.seed=(Math.imul(ui03Rng.seed,1664525)+1013904223)>>>0;ui03Rng.calls++;return ui03Rng.seed/4294967296;};}',rng)
            check('native IndexedDB reload preserves all observational registries',game.evaluate("e=>JSON.stringify(S.observations)===e&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===e&&SaveManager.status().backend==='indexedDB'",expected))
            game.evaluate('pause();closeModal()')
            live=game.evaluate('JSON.stringify(S)');day=game.evaluate('S.day')
            page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('P02.4C controlled write failure','QuotaExceededError')}})}""")
            game.evaluate('async()=>await tickAsync()');page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('failed dawn leaves live observations and day unchanged',game.evaluate('JSON.stringify(S)')==live and game.evaluate('S.day')==day)
            emergency=game.evaluate('JSON.stringify(JSON.parse(SaveManager.emergency().raw).observations)')
            page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');game.locator('[data-save-retry]').click();page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('retry publishes same dawn once',game.evaluate('JSON.stringify(S.observations)')==emergency and game.evaluate('S.day')==day+1 and game.evaluate("ObservationReader.fuel(S,'r2').status==='measured'"))
            check('retry persists exact observation registry',game.evaluate('JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)'))
        snapshots.append((json.loads(game.evaluate('JSON.stringify(S)')),json.loads(game.evaluate('SaveManager.readRaw()'))))
        measures.append({'rng':game.evaluate('ui03Rng')})
        if candidate:history.validate(game,start,[*snapshots,(end,raw)])
        context.close();return start,end,raw,measures,snapshots
    baseline=run(BASE,False);candidate=run(HTML,True,baseline[0]);
    for live,raw in candidate[4]:memory_pair(live,raw)
    memory_pair(candidate[1],candidate[2])
    check('identical initial fixture',baseline[0]==memory_project(history.project(candidate[0]),initial=True))
    def differences(a,b,path=''):
        if type(a)!=type(b):return [(path,a,b)]
        if isinstance(a,dict):
            return sum((differences(a.get(k),b.get(k),path+'/'+k) for k in sorted(a.keys()|b.keys())),[])
        if isinstance(a,list):
            if len(a)!=len(b):return [(path+'/length',len(a),len(b))]
            return sum((differences(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
        return [] if a==b else [(path,a,b)]
    for i,((a,b),(c,d)) in enumerate(zip(baseline[4],candidate[4])):
        delta=differences(operational(a),operational(memory_project(history.project(c))))+differences(operational(b),operational(memory_project(history.project(d))))
        if delta:print('B_DIFFERENTIAL_MISMATCH',i,json.dumps(delta[:10]),flush=True)
    check('all dawn snapshots identical excluding Q01 B inventory fields and independently validated memory archive',len(baseline[4])==len(candidate[4]) and all(operational(a)==operational(memory_project(history.project(c))) and operational(b)==operational(memory_project(history.project(d))) for (a,b),(c,d) in zip(baseline[4],candidate[4])))
    check('same operational state including all previous registries',operational(baseline[1])==operational(memory_project(history.project(candidate[1]))))
    check('same persisted state including all previous registries',operational(baseline[2])==operational(memory_project(history.project(candidate[2]))))
    check('same PRNG seed and draw count across reload/retry',baseline[3][-1]==candidate[3][-1])
    check('no uncaught browser errors',not errors)
    inventory_transactions(browser)
    check('no uncaught errors in inventory persistence paths',not errors)
    print('P03_2B_BROWSER_PAYLOAD',json.dumps({'baseline':baseline[3],'candidate':candidate[3]}),flush=True);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
