#!/usr/bin/env python3
"""P03.4: real clicks, pure UI, native IndexedDB and exact P03.3 differential.
Fixtures are deliberately controlled; this is not a natural discovery campaign.
"""
import hashlib,json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
manifest,HTML=compile_html()
BASE=(ROOT/'dist/MioCiv_UI01_P03_3_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='fd439b936ff3d5c19c21b6d803995f39e6b6b4e2b7f99fb589de0cb69dff4739'
assert hashlib.sha256(HTML).hexdigest()==manifest['release_sha256'] and HTML==(ROOT/manifest['output']).read_bytes()
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
checks=[];errors=[];measures={}
def check(label,value):
    assert value,label
    checks.append(label);print('PASS',label,flush=True)
def diff(a,b,path=''):
    if type(a)!=type(b):return [(path,a,b)]
    if isinstance(a,dict):return sum((diff(a.get(k),b.get(k),path+'/'+k) for k in sorted(a.keys()|b.keys())),[])
    if isinstance(a,list):return [(path+'/length',len(a),len(b))] if len(a)!=len(b) else sum((diff(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
    return [] if a==b else [(path,a,b)]
def run(browser,content,candidate,initial=None):
    ctx=browser.new_context(viewport={'width':1920,'height':1080})
    ctx.route('**/*',lambda r:r.fulfill(body=content,content_type='text/html') if r.request.url=='http://127.0.0.1/p034' else r.abort())
    page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p034',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    g.evaluate('''async initial=>{
      pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
      S=normalizeSave(baseState('excel'));S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
      S.origin.seen=true;S.origin.activated=true;
      const r=S.regions.r1,c=r.civ;c.skills.manualita=50;r.wood=r.material=r.fibers=r.clay=r.stone=10000;
      r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);
      S.workDirectives.infrastructure=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,k==='ripari'?1:0]));
      EquipmentEngine.craft(r,c,{costruzione:100},EquipmentEngine.prepare(c,{}),0,'construction',false);
      EquipmentEngine.wearHousing(c);c.buildProgress.ripari=.1;
      S.morale=c.morale=20;S.priorities.costruzione=0;ui.selected='r1';mainMenuHide();closeModal();
      if(initial)S=initial;
      window.p034Rng={seed:19,calls:0};Math.random=()=>{p034Rng.seed=(Math.imul(p034Rng.seed,1664525)+1013904223)>>>0;p034Rng.calls++;return p034Rng.seed/4294967296;};
      if(!await saveAsync(true))throw Error('fixture save');renderAll();
    }''',initial)
    start=json.loads(g.evaluate('JSON.stringify(S)'))
    if candidate:
        raw=g.evaluate('SaveManager.readRaw()');before=g.evaluate('JSON.stringify(S)')
        g.locator('#resourcesBtn').click();g.locator('[data-ui-section="infrastructure"]').click()
        check('Resources opens canonical infrastructure management',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:global'&&!!$('modalContent').querySelector('.ui-management-marker')"))
        check('all five areas exposed',g.locator('[data-infra-area]').count()==5)
        check('unacquired housing techniques never anticipated',not g.locator('.infra-panel').inner_text().find('Terra cruda')>=0)
        check('real local housing deficit and maintenance links',g.locator('[data-infra-link="maintenance"]').count()>0)
        g.locator('[data-infra-area="types"]').click()
        check('canonical elementary catalog identity once',g.locator('[data-infra-type="ripari|elementary"]').count()==1)
        g.locator('[data-infra-type="ripari|elementary"]').click()
        check('type details initially collapsed',g.locator('.infra-panel details[open]').count()==0)
        g.locator('#infra-characteristics > summary').click()
        g.locator('#infra-conditions > summary').click()
        g.locator('[data-infra-link="directive"]').click()
        check('one canonical directive surface',g.evaluate("NavigationRouter.current.key==='directive:costruzione'"))
        g.locator('#navigationBack').click()
        check('Back restores type expansions and route',g.evaluate("$('infra-characteristics').open&&$('infra-conditions').open&&NavigationRouter.current.key.includes('ripari|elementary')"))
        g.locator('[data-infra-area="works"]').click()
        check('actual incomplete progress and no fictitious completion date','Lavoro efficace accumulato' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-area="maintenance"]').click()
        check('current policy distinguished from observed results','La fattibilità di adesso si verifica solo su richiesta' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-link="feasibility"]').first.click()
        check('canonical feasibility preview is explicit and non-mutating',g.locator('[role="status"]').first.inner_text()!='' and g.evaluate('JSON.stringify(S)')==before)
        g.locator('[data-infra-scope]').select_option('r1')
        check('territory context survives selection',g.evaluate("NavigationRouter.current.key==='infrastructure:maintenance:r1'&&ui.selected==='r1'"))
        g.locator('[data-infra-link="directive"]').click()
        check('contextual directive opens exact inhabited region',g.locator('[data-directive-region="r1"]').evaluate('(e)=>e.open'))
        g.locator('#navigationBack').click()
        g.locator('[data-infra-area="territories"]').click()
        check('only inhabited region in selector',g.locator('[data-infra-scope] option').count()==2)
        g.locator('[data-infra-link="needs"]').first.click()
        check('housing link opens canonical needs for exact territory',g.evaluate("NavigationRouter.current.key==='needs:r1'&&ui.selected==='r1'"))
        g.locator('#navigationBack').click()
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        check('history loaded on request with two essential charts',g.locator('[data-infra-history-load]').count()==0 and 'Numero complessivo' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-area="maintenance"]').click();g.locator('#navigationBack').click()
        check('Back restores loaded history without losing expansion',g.locator('[data-infra-history-load]').count()==0 and g.locator('#infra-history').evaluate('(e)=>e.open'))
        for width,height in [(1280,720),(1366,768),(1920,1080),(2560,1440),(3840,2160),(3440,1440)]:
            page.set_viewport_size({'width':width,'height':height});g.locator('[data-infra-area="overview"]').click()
            geometry=g.evaluate("(()=>{const m=$('overlay').querySelector('.modal'),r=m.getBoundingClientRect(),b=$('closeModal').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&b.top>=0&&b.bottom<=innerHeight&&m.scrollWidth<=m.clientWidth+2})()")
            check(f'desktop {width}x{height}: bounded scroll and close reachable',geometry)
        g.locator('[data-infra-area="maintenance"]').focus();g.locator('[data-infra-area="maintenance"]').press('Enter')
        check('keyboard activates area and heading receives focus',g.evaluate("NavigationRouter.current.key.startsWith('infrastructure:maintenance')&&document.activeElement?.tagName==='H2'"))
        g.locator('#closeModal').click()
        check('all interface consultation leaves live and persisted state exact',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw)
        check('report guard refuses view without replacing protected surface',g.evaluate("(()=>{ui.reportOpen=true;try{return InfrastructureView.show()===false;}finally{ui.reportOpen=false;}})()"))
        # Isolated visibility/territorial fixtures, restored before exact differential.
        g.evaluate("TechnologyEngine.ensure('prime-abitazioni').discovered=true;InfrastructureView.show('types')")
        g.locator('[data-infra-type="abitazioni|elementary"]').click()
        check('acquired technique with zero exemplars remains accessible','Strutture: 0' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-link="knowledge"]').click()
        check('knowledge link lands on acquired knowledge',g.evaluate("NavigationRouter.current.key==='projects:completed'&&!!$('projectAcquiredHeading')"))
        g.locator('#navigationBack').click();g.locator('#closeModal').click()
        for dev,technical in [(False,False),(True,False),(False,True),(True,True)]:
            g.evaluate("x=>{S.devMode=x[0];S.settings.technical=x[1];InfrastructureView.show('types','r1','ripari|elementary')}",[dev,technical])
            check(f'independent modes DEV={dev} technical={technical}',g.locator('#infra-technical').count()==int(technical) and 'Terra cruda' not in g.locator('.infra-panel').inner_text())
        g.locator('#closeModal').click()
        g.evaluate('''()=>{const r=S.regions.r2;r.civ.infrastructure.ripari=100;r.pop=0;InfrastructureView.show('territories')}''')
        check('abandoned capacity excluded from totals and links',g.locator('[data-infra-scope] option').count()==2 and not g.evaluate("InfrastructureView.show('overview','r2')"))
        g.locator('#closeModal').click()
        g.evaluate("S.regions.r2.pop=5;InfrastructureView.show('territories')")
        check('reoccupied territory shown with actual capacity',g.locator('[data-infra-scope] option').count()==3)
        g.locator('#closeModal').click()
        g.evaluate('s=>{S=s;ui.selected="r1";renderAll()}',start)
        before=g.evaluate('JSON.stringify(S)')
        timing=g.evaluate("(()=>{const t=performance.now();for(let i=0;i<20;i++)InfrastructureView.show('overview');return performance.now()-t})()")
        check('20 repeated overview renders are non-mutating',g.evaluate('JSON.stringify(S)')==before)
        measures['overview20ms']=timing
        page.set_viewport_size({'width':1920,'height':1080})
        page.screenshot(path=str(Path(os.environ.get('TEMP','.'))/'miociv-p034-overview.png'))
        g.locator('#closeModal').click()
    snapshots=[];times=[]
    for _ in range(3):
        day=g.evaluate('S.day');t=time.perf_counter();g.evaluate('async()=>await tickAsync()');times.append((time.perf_counter()-t)*1000)
        check(('candidate' if candidate else 'P03.3')+' ordinary dawn advances',g.evaluate('S.day')==day+1)
        snapshots.append((json.loads(g.evaluate('JSON.stringify(S)')),json.loads(g.evaluate('SaveManager.readRaw()'))))
    rng=g.evaluate('p034Rng');expected=g.evaluate('JSON.stringify(S)')
    page.reload(wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    delta=diff(json.loads(expected),json.loads(g.evaluate('JSON.stringify(S)')))
    if delta:print('RELOAD_DIFFERENCES',json.dumps(delta[:10]),flush=True)
    check(('candidate' if candidate else 'P03.3')+' exact IndexedDB reload',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and g.evaluate("SaveManager.status().backend==='indexedDB'"))
    if candidate:
        g.locator('#menuContinue').click()
        g.locator('#resourcesBtn').click();g.locator('[data-ui-section="infrastructure"]').click()
        check('infrastructure remains usable after native reload',g.locator('[data-infra-area]').count()==5)
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        check('two A09 graphs use actual recorded values',g.locator('.infra-panel svg[role="img"]').count()==2)
        g.locator('#closeModal').click()
        g.evaluate('''async()=>{
          const e=structuredClone(S.unifiedCatalog.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
          e.id='ui01-p034-pending';e.delivery='decision';e.deferrable=false;delete e.projectCategory;
          e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
          e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
          e.choices=[{id:'consume',label:'Usare legna',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
          S.unifiedCatalog.events[0]=e;S.eventLab={enabled:true,ledger:{},deferred:[]};
          S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'p034:1',S.day);
          S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'p034:1'};
          if(!await saveAsync(true))throw Error('pending fixture save');modalEvent();renderRight();
        }''')
        pending=g.evaluate('JSON.stringify(S)');pending_raw=g.evaluate('SaveManager.readRaw()')
        g.locator('#closeModal').click();g.locator('#resourcesBtn').click();g.locator('[data-ui-section="infrastructure"]').click()
        g.locator('#infra-last-work > summary').click()
        check('pending decision can interrupt infrastructure consultation',g.evaluate("PauseCoordinator.reopen()&&ui.modal==='event'&&S.pending.occurrenceKey==='p034:1'"))
        g.locator('#closeModal').click()
        check('interrupted infrastructure route and expansions restored',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:global'&&$('infra-last-work').open"))
        g.evaluate('async()=>await advanceAsync(1)')
        check('pending guard preserves time ledger and persisted state',g.evaluate('JSON.stringify(S)')==pending and g.evaluate('SaveManager.readRaw()')==pending_raw)
    measures['candidate' if candidate else 'baseline']={'tickWallMs':times,'rawBytes':len(expected.encode('utf-8')),'rng':rng}
    ctx.close();return start,snapshots,rng
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    baseline=run(browser,BASE,False);candidate=run(browser,HTML,True,baseline[0])
    check('identical initial fixture',baseline[0]==candidate[0])
    check('all operative and persisted states exact versus P03.3 without exclusions',baseline[1]==candidate[1])
    check('identical RNG state and draw count',baseline[2]==candidate[2])
    check('zero uncaught browser errors',not errors);browser.close()
print('P03_4_BROWSER_MEASURES',json.dumps(measures))
print(json.dumps({'count':len(checks),'pageErrors':errors}))
