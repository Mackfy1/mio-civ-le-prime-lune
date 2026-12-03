#!/usr/bin/env python3
"""P01.5B: compiled UI, real navigation and viewport geometry; synthetic state, no forced clicks."""
import json
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
checks, errors = [], []
def check(label, result):
    assert result is True, (label, result)
    checks.append(label)
    print('PASS', label, flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    for width,height in [(1280,720),(1366,768),(1920,1080),(3440,1440)]:
        ctx = browser.new_context(viewport={'width':width,'height':height})
        ctx.route('**/*',lambda route: route.fulfill(body=html,content_type='text/html') if route.request.url=='http://127.0.0.1/p015b' else route.abort())
        page=ctx.new_page();page.on('pageerror',lambda e: errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.goto('http://127.0.0.1/p015b',wait_until='commit')
        def idle():
            page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        idle();g=page.frame(name='gameFrame')
        g.evaluate('''async()=>{
            const events=structuredClone(S.unifiedCatalog),technologies=structuredClone(S.technologyCatalog);
            pause();S=normalizeSave(baseState('excel'));S.speed=0;S.origin.seen=true;S.unifiedCatalog=events;S.technologyCatalog=technologies;
            const a=S.regions.r1,b=S.regions.r2;a.foodLots=[];FoodLotEngine.add(a,'gathering','seedsGrains',50);FoodLotEngine.sync(a);a.protectedFood=20;a.wood=7;a.material=12;a.animalMaterial=3;b.foodLots=[];FoodLotEngine.add(b,'gathering','meat',9000);FoodLotEngine.sync(b);b.wood=9001;b.material=9002;b.animalMaterial=1;
            mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;ui.selected='r1';
            PauseCoordinator.cancelResume();closeModal();renderAll();
            if(!await saveAsync(true))throw Error('fixture save');renderAll();
            window.p015Before=JSON.stringify(S);window.p015Raw=SaveManager.readRaw();
        }''')
        label=f'{width}x{height}'
        def route(key):
            return g.evaluate('(key)=>NavigationRouter.current?.key===key&&S.speed===0',key)
        def geometry():
            return g.evaluate('''()=>{const header=$('gameTopbar').getBoundingClientRect(),overlay=$('overlay').getBoundingClientRect(),modal=$('overlay').querySelector('.modal').getBoundingClientRect();return {headerBottom:header.bottom,overlayTop:overlay.top,modalWidth:modal.width,viewport:innerWidth,modalBottom:modal.bottom,height:innerHeight,extended:!!document.querySelector('.ui-management-marker')};}''')
        g.locator('#communityBtn').click();check(label+' Community canonical overview',route('overview:community'))
        bounds=geometry();check(label+' management extends below visible header',bounds['extended'] and bounds['overlayTop']>=bounds['headerBottom']-2 and bounds['modalWidth']>min(900,bounds['viewport']*.65) and bounds['modalBottom']<=bounds['height']+1)
        g.locator('[data-ui-section="population"]').click();check(label+' population detail and one route frame',route('info:population') and g.evaluate('NavigationRouter.history.length===1'))
        g.locator('#navigationBack').click();check(label+' Back to Community',route('overview:community'))
        g.locator('#resourcesBtn').click();check(label+' Resources button accessible during management',route('overview:resources'))
        for section,key in [('food','info:food'),('materials','info:materials'),('work','work'),('production','resources:production:global'),('infra','infrastructure:overview:global'),('logistics','expeditions')]:
            selector='[data-p045-area="infra"]' if section=='infra' else '.p04-tabs [data-p045-area="'+section+'"]'
            g.locator(selector).click();check(label+' canonical '+section,route(key))
            if section=='food':
                values=g.locator('.p045-resources > .mc-metrics .mc-metric strong').all_text_contents()
                check(label+' reserve and outside-reserve retained in food detail',values==['50','20','30'] and g.locator('[data-stock-open="r1"]').count()==1)
            if section in ['food','materials']:
                hidden=g.evaluate("['food','wood','material'].map(k=>PresentationNumbers.fraction(S.regions.r2[k]))")
                text=g.locator('#modalContent').inner_text()
                check(label+' abandoned stocks excluded from '+section,all(x not in text for x in hidden) and g.locator('#p045-territory option[value="r2"]').count()==0)
            g.locator('#navigationBack').click();check(label+' Back from '+section,route('overview:resources'))
        g.locator('#communityBtn').click();g.locator('[data-p04-target="needs"]').first.click();check(label+' canonical needs from Community',route('needs'));g.locator('#navigationBack').click();check(label+' Back from needs to Community',route('overview:community'));g.locator('#resourcesBtn').click()
        g.locator('#toggleGameInfo').click();bounds=geometry();check(label+' compressed header remains usable',bounds['overlayTop']>=bounds['headerBottom']-2 and bounds['overlayTop']<70)
        g.locator('#closeModal').click();check(label+' X clears route and leaves state/storage unchanged',g.evaluate("!NavigationRouter.current&&NavigationRouter.history.length===0&&$('overlay').hidden&&JSON.stringify(S)===p015Before&&SaveManager.readRaw()===p015Raw"))
        g.locator('#toggleGameInfo').click();g.locator('#foodBtn').click();check(label+' indicator opens exact food detail',route('info:food'));g.locator('#closeModal').click()
        g.locator('#settingsBtn').click();check(label+' settings stays central',not geometry()['extended']);g.locator('#closeModal').click()
        ctx.close()
    check('no uncaught browser errors',not errors);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
