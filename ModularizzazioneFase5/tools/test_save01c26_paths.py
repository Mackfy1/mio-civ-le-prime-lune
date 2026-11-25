"""SAVE-01C.2.6a: percorsi UI residui, motori originali, nessuna campagna."""
from playwright.sync_api import sync_playwright
from build import compile_html

_, HTML=compile_html()
checks=[];errors=[]
def check(name,value):
    assert value,name
    checks.append(name)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    ctx=browser.new_context()
    ctx.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html'))
    page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/paths')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    game=page.frame(name='gameFrame')
    game.evaluate('mainMenuHide();closeModal()')
    page.evaluate('window.pathBackend=MioCivSaveManager.backend()')
    def hold():
        page.evaluate('''()=>{window.pathWrites=0;window.releasePath=null;MioCivSaveManager.useAsyncAdapter({read:k=>pathBackend.read(k),write:(k,v)=>new Promise(resolve=>{pathWrites++;releasePath=()=>{pathBackend.write(k,v).then(resolve);}})});}''')
    def release():
        page.wait_for_function('typeof releasePath==="function"');page.evaluate('()=>releasePath()');page.wait_for_function('!MioCivOperations.status().busy')
        page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    initial=game.evaluate('S.eventLab.enabled');hold()
    game.evaluate("()=>{const b=document.createElement('button');b.id='toggleEventLab';document.body.append(b);b.click();}")
    check('toggle UI non pubblicato durante scrittura',game.evaluate('S.eventLab.enabled')==initial)
    release();check('toggle UI persistito una volta',game.evaluate('S.eventLab.enabled')!=initial and page.evaluate('pathWrites===1'))
    for name,field in [('NativeNarratives','nativeNarratives'),('NativeSlots','nativeSlots')]:
        game.evaluate(f'async()=>{{S.{field}.fixture="conservata";await saveAsync(true);}}')
        hold();game.evaluate(f'()=>{{window.pathResult={name}.clearAsync();}}')
        check(name+' stato precedente durante await',game.evaluate(f'S.{field}.fixture==="conservata"'))
        release();check(name+' archivio azzerato dopo commit',game.evaluate(f'S.{field}.fixture===undefined') and page.evaluate('pathWrites===1'))
    game.evaluate("async()=>{S.eventPack.name='fixture da rimuovere';await saveAsync(true);}");hold()
    game.evaluate("()=>{const b=document.createElement('button');b.id='removeEventPack';document.body.append(b);b.click();}")
    check('reset storico non anticipato',game.evaluate('S.eventPack.name==="fixture da rimuovere"'))
    release();check('reset storico persistito',game.evaluate('S.eventPack.name===""') and page.evaluate('pathWrites===1'))
    hold();game.evaluate("()=>{const b=document.createElement('button');b.id='toggleTutorialPermanent';document.body.append(b);b.click();}")
    check('preferenza tutorial coordinata',page.evaluate('MioCivOperations.status().busy'))
    release();check('stato tutorial persistito',game.evaluate('S.tutorials.engine.skipped && JSON.parse(SaveManager.readRaw()).tutorials.engine.skipped'))
    # Rifiuto del commit: la candidata rimane recuperabile, senza altro toggle.
    initial=game.evaluate('S.eventLab.enabled')
    page.evaluate("MioCivSaveManager.useAsyncAdapter({read:k=>pathBackend.read(k),write(){throw new DOMException('Quota fixture percorsi','QuotaExceededError')}})")
    failed=game.evaluate('EventLab.enableAsync().then(()=>false,()=>true)')
    check('toggle fallito non pubblica stato',failed and game.evaluate('S.eventLab.enabled')==initial)
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');page.evaluate('MioCivSaveManager.retryAsync()')
    page.wait_for_function('!MioCivOperations.status().busy')
    check('retry pubblica candidata senza ripetere toggle',game.evaluate('S.eventLab.enabled')!=initial)
    check('catalogo e tecnologie invariati',game.evaluate('S.unifiedCatalog.events.length===99 && S.technologyCatalog.technologies.length===71'))
    check('nessun errore JavaScript',not errors)
    browser.close()
print('PASS SAVE-01C.2.6a:',len(checks),'controlli mirati dei percorsi residui')
