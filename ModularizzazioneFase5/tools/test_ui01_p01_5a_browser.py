#!/usr/bin/env python3
"""P01.5A: compiled UI, real Playwright controls; no forced clicks or synthetic DOM."""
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
    for width,height in [(1280,720),(1366,768),(1600,900),(1920,1080),(2560,1440),(2560,1080),(3440,1440),(3840,2160)]:
        ctx = browser.new_context(viewport={'width':width,'height':height})
        ctx.route('**/*',lambda route: route.fulfill(body=html,content_type='text/html') if route.request.url=='http://127.0.0.1/p015a' else route.abort())
        page=ctx.new_page();page.on('pageerror',lambda e: errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.goto('http://127.0.0.1/p015a',wait_until='commit')
        def idle():
            page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        idle();g=page.frame(name='gameFrame')
        g.evaluate('''async()=>{
            const events=structuredClone(S.unifiedCatalog),technologies=structuredClone(S.technologyCatalog);
            pause();S=baseState('excel');S.speed=0;S.origin.seen=true;S.unifiedCatalog=events;S.technologyCatalog=technologies;
            mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;ui.selected='r1';
            PauseCoordinator.cancelResume();closeModal();renderAll();
            if(!await saveAsync(true))throw Error('fixture save');renderAll();
            window.p015Before=JSON.stringify(S);window.p015Raw=SaveManager.readRaw();
        }''')
        def layout():
            return g.evaluate('''()=>{const rect=id=>document.getElementById(id).getBoundingClientRect();return {left:rect('leftPanel').width,right:rect('rightPanel').width,map:rect('mapArea').width,info:!$('gameInfoRow').hidden,gameWidth:innerWidth,toolbar:rect('gameTopbar').height,gameHeight:innerHeight,unchanged:JSON.stringify(S)===p015Before&&SaveManager.readRaw()===p015Raw}}''')
        label=f'{width}x{height}'
        base=layout();check(label+' expanded map and independent panels',base['left']>0 and base['right']>0 and base['map']>0)
        g.locator('#toggleLeft').click();left=layout();check(label+' left only',left['left']==0 and left['right']==base['right'] and left['map']>base['map'])
        g.locator('#toggleRight').click();both=layout();check(label+' both collapsed',both['left']==0 and both['right']==0 and both['map']>left['map'])
        g.locator('#toggleLeft').click();right=layout();check(label+' right only',right['left']==base['left'] and right['right']==0)
        g.locator('#toggleGameInfo').click();hidden=layout();check(label+' info only hidden, game controls reachable',not hidden['info'] and hidden['toolbar']<base['toolbar'] and g.locator('#settingsBtn').is_visible() and g.locator('#toggleRight').is_visible())
        check(label+' pure state and persisted game',hidden['unchanged'])
        g.locator('#policiesBtn').click();check(label+' canonical policies route',g.evaluate("NavigationRouter.current.key==='policies'&&S.speed===0"));g.locator('#closeModal').click()
        g.locator('#toggleGameInfo').click();g.locator('#populationBtn').click();check(label+' existing population route',g.evaluate("NavigationRouter.current.key==='info:population'"));g.locator('#closeModal').click()
        g.locator('#toggleGameInfo').click();page.reload(wait_until='commit');idle();g=page.frame(name='gameFrame')
        g.evaluate('mainMenuHide()');check(label+' layout restored after reload',g.evaluate("$('gameInfoRow').hidden&&$('rightPanel').inert&&!$('leftPanel').inert"))
        ctx.close()
    check('no uncaught browser errors',not errors);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
