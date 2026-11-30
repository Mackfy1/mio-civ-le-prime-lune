#!/usr/bin/env python3
"""P02.4B real differential: ordinary work, prepared relocation in same dawn, native SAVE-01 retry."""
import json, hashlib, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P02_4A_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='8935aacde4205c69b47f2aa2c346b28616e32fa71f12faf1aade62ffef4dbe2a'
HTML=(ROOT/'dist/MioCiv_UI01_P02_4B_CANDIDATO.html').read_bytes()
assert hashlib.sha256(HTML).hexdigest()=='ab3b014d59d5b2b4edd83780b41e2aa1d6769c0f789091960d463ea2174103c1'
checks=[]; errors=[]
def check(label, condition):
    assert condition,label
    checks.append(label); print('PASS',label,flush=True)
def operational(s):
    s=json.loads(json.dumps(s));o=s.get('observations')
    if o is not None:
        o.pop('workLife',None)
        if o=={'version':1,'samples':{}}:s.pop('observations')
    return s
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data,candidate,initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui024b' else r.abort())
        page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000);page.goto('http://127.0.0.1/ui024b',wait_until='commit');page.wait_for_function(READY)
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
          r.civ.infrastructure.ripari=2;r.civ.shelterRecovery={wood:.4,material:.2};
          r.civ.predatorInterruptions=[{activity:'raccolta',factor:.5,from:11,until:11,species:'Lupo'}];
          if(initial)S=initial;
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          if(!await saveAsync(true))throw Error('fixture save');renderAll();
        }''',initial)
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        if candidate:check('legacy current skill/morale without fictitious dawn',game.evaluate("ObservationReader.skills(S,'r1').status==='measured' && ObservationReader.morale(S).status==='measured' && ObservationReader.work(S,'r1').status==='missing' && !Object.hasOwn(S,'observations')"))
        measures=[]; snapshots=[]
        def dawn():
            old=game.evaluate('S.day');t=time.perf_counter();game.evaluate('async()=>await tickAsync()');elapsed=(time.perf_counter()-t)*1000
            check(('candidate' if candidate else 'checkpoint')+f' real dawn {old+1}',game.evaluate('S.day')==old+1 and not game.evaluate('SaveManager.status().blocked'))
            measures.append(game.evaluate('''()=>({day:S.day,rawBytes:new TextEncoder().encode(SaveManager.readRaw()).length,workLifeBytes:S.observations?.workLife?new TextEncoder().encode(JSON.stringify(S.observations.workLife)).length:0})''') | {'tickWallMs':round(elapsed,2)})
            snapshots.append((json.loads(game.evaluate('JSON.stringify(S)')),json.loads(game.evaluate('SaveManager.readRaw()'))))
        dawn()
        if candidate:
            check('actual work reconciles with producer, predator loss and capacity',game.evaluate('''()=>{const r=S.regions.r1,l=r.civ.last,x=ObservationReader.work(S,'r1');if(x.status!=='measured')throw Error('work missing '+JSON.stringify(S.observations.workLife));const w=x.value,near=(a,b)=>Math.abs(a-b)<1e-7,sum=o=>Object.values(o).reduce((a,b)=>a+b,0);return near(w.capacity,l.work)&&near(w.theoretical,l.theoreticalWork)&&near(w.used,sum(w.done))&&near(w.unused,l.unusedWork)&&near(w.lost,l.predatorWorkLost)&&w.lost>0&&near(w.capacity,w.physical.physicalCapacity*w.moraleFactor)&&near(w.unassigned,l.workPlan.unassigned)&&near(sum(w.planned),sum(l.workPlan.planned))&&w.plannedCohorts.length>0&&near(w.lost,sum(l.workPlan.planned)-sum(w.afterPredator))}'''))
            check('morale equilibrium and change reconcile with canonical result',game.evaluate('''()=>{const v=ObservationReader.morale(S,'r1',11).value,c=S.regions.r1.civ;return Math.abs(v.equilibrium-clamp(50+v.foodImpact+v.stockImpact+v.housingImpact+v.idleImpact+v.saltImpact,0,100))<1e-8&&v.after===clamp(v.before+(v.equilibrium-v.before)*.005+v.deathImpact,0,100)&&v.after===c.morale&&ObservationReader.morale(S,'global',11).value===S.morale}'''))
            check('actual canonical skill increments and decrements',game.evaluate('''()=>{const v=ObservationReader.skills(S,'r1',11).value,c=S.regions.r1.civ;return Object.keys(v.values).length===SkillsEngine.keys.length&&Object.entries(v.values).every(([k,x])=>x[0]===c.skills[k]&&x[1]===c.lastSkills.deltas[k].change)&&Object.values(v.values).some(x=>x[1]>0)&&Object.values(v.values).some(x=>x[1]<0)}'''))
            check('ordinary and DEV do not expose internal values; tech independent',game.evaluate('''()=>{const old=S.settings.technical,dev=S.devMode;try{for(const d of [false,true]){S.devMode=d;S.settings.technical=false;const w=ObservationReader.work(S,'r1').value,m=ObservationReader.morale(S,'r1',11).value;if('moraleFactor'in w||'plannedCohorts'in w||'equilibrium'in m||ObservationReader.skills(S,'r1').status!=='hidden'||ObservationReader.morale(S).status!=='hidden')return false;S.settings.technical=true;if(ObservationReader.skills(S,'r1').status!=='measured')return false;}return true;}finally{S.settings.technical=old;S.devMode=dev}}'''))
        # Real ordinary command, outside dawn, executed on both versions identically.
        game.evaluate("async()=>await OrdinaryCommands.run('collaudo-morale',function*(){SocialEngine.adjustMorale(2,'Collaudo');return yield {state:S,operation:'save'};})")
        if candidate:check('social effect recorded outside dawn at producer',game.evaluate("ObservationReader.workLifeEffects(S,'r1').value.some(x=>x.source==='social'&&x.detail.cause==='Collaudo'&&Math.abs(x.change-2)<1e-8)"))
        # Prepare a relocation; actual departure happens in the canonical tick after local work.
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
        if candidate:
            check('abandoned region keeps producer record internally; hidden in readers',game.evaluate('''()=>{const w=S.observations.workLife.days[S.day].regions.r1;return w.work.used>0&&w.work.parts.dismantling>0&&w.skills&&w.morale&&ObservationReader.work(S,'r1').status==='hidden'&&ObservationReader.skills(S,'r1',S.day).status==='hidden'&&ObservationReader.morale(S,'r1',S.day).status==='hidden'}'''))
        target=game.evaluate('S.migrations[0].end');assert target<=game.evaluate('S.day')+30
        while game.evaluate('S.day')<=target:dawn()
        check(('candidate' if candidate else 'checkpoint')+' arrival and destination working',game.evaluate('S.migrations.length===0&&S.regions.r2.pop>0&&S.regions.r2.civ.last.lastAlba===S.day'))
        end=json.loads(game.evaluate('JSON.stringify(S)'));raw=json.loads(game.evaluate('SaveManager.readRaw()'))
        if candidate:
            check('destination work observed, origin historic not fabricated in travel',game.evaluate("ObservationReader.work(S,'r2').status==='measured'&&!S.observations.workLife.days[S.day].regions?.r1"))
            check('prior nutrition, demographics and samples survive',game.evaluate("!!S.observations.nutritionHealth&&!!S.observations.demography&&!!S.observations.samples"))
            check('pure repeated readers do not change state or raw',game.evaluate('''()=>{const before=JSON.stringify(S),raw=SaveManager.readRaw();for(let i=0;i<20;i++)for(const r of ['global','r1','r2','unknown']){ObservationReader.work(S,r);ObservationReader.skills(S,r);ObservationReader.skills(S,r,11);ObservationReader.morale(S,r);ObservationReader.morale(S,r,11);ObservationReader.workLifeEffects(S,r);}return before===JSON.stringify(S)&&raw===SaveManager.readRaw()}'''))
            expected=game.evaluate('JSON.stringify(S.observations)');page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
            check('native IndexedDB reload preserves all observational registries',game.evaluate("e=>JSON.stringify(S.observations)===e&&JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===e&&SaveManager.status().backend==='indexedDB'",expected))
            game.evaluate('pause();closeModal()')
            live=game.evaluate('JSON.stringify(S)');day=game.evaluate('S.day')
            page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('P02.4B controlled write failure','QuotaExceededError')}})}""")
            game.evaluate('async()=>await tickAsync()');page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('failed dawn leaves live observations and day unchanged',game.evaluate('JSON.stringify(S)')==live and game.evaluate('S.day')==day)
            emergency=game.evaluate('JSON.stringify(JSON.parse(SaveManager.emergency().raw).observations)')
            page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');game.locator('[data-save-retry]').click();page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
            check('retry publishes same dawn once',game.evaluate('JSON.stringify(S.observations)')==emergency and game.evaluate('S.day')==day+1 and game.evaluate("ObservationReader.work(S,'r2').status==='measured'"))
            check('retry persists exact observation registry',game.evaluate('JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===JSON.stringify(S.observations)'))
        context.close();return start,end,raw,measures,snapshots
    baseline=run(BASE,False);candidate=run(HTML,True,baseline[0]);
    check('identical initial fixture',baseline[0]==candidate[0])
    check('all dawn snapshots identical excluding only workLife',len(baseline[4])==len(candidate[4]) and all(a==operational(c) and b==operational(d) for (a,b),(c,d) in zip(baseline[4],candidate[4])))
    check('same operational state including all previous registries',baseline[1]==operational(candidate[1]))
    check('same persisted state including all previous registries',baseline[2]==operational(candidate[2]))
    check('no uncaught browser errors',not errors)
    print('P02_4B_PAYLOAD',json.dumps({'baseline':baseline[3],'candidate':candidate[3]}),flush=True);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
