"""SAVE-01C.2.5b: real shell, iframe, native journal and local game storage.
Faults are injected only via the existing storage seam or the derived library.
"""
import json
from playwright.sync_api import sync_playwright
from build import compile_html

_, HTML = compile_html()
checks = []
errors = []
KEY = 'miociv-v162-unified-pilot-local'
LIBRARY = 'miociv.atlas-project.library/1.0'

def check(label, condition):
    assert condition, label
    checks.append(label)
    print('PASS', label, flush=True)

def idle(page):
    page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')

def listen(page):
    page.on('dialog', lambda d: d.accept())
    page.on('pageerror', lambda e: errors.append(str(e)))

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context(accept_downloads=True)
    context.route('**/*', lambda route: route.fulfill(body=HTML, content_type='text/html'))
    page = context.new_page()
    listen(page)
    page.set_default_timeout(20000)
    page.goto('http://127.0.0.1/restore-sync', wait_until='commit')
    idle(page)
    game = page.frame(name='gameFrame')
    check('journal checked before real boot; game is authoritative IndexedDB', page.evaluate(
        "MioCivShell.status().restore.phase==='idle' && MioCivSaveManager.status().backend==='indexedDB' && localStorage.getItem(MioCivSaveManager.key)===null && !MioCivSaveManager.status().restoreFenced"))

    page.evaluate("""()=>{
      window.sync25bBase=MioCivSaveManager.backend();window.sync25bWrites=[];window.sync25bMode='delay';
      MioCivSaveManager.useAsyncAdapter({read:async k=>await sync25bBase.read(k),async write(k,v){
       sync25bWrites.push(v);
       if(sync25bMode==='delay'){sync25bMode='normal';await new Promise(r=>window.sync25bRelease=r);}
       if(sync25bMode==='fail')throw new DOMException('Quota controlled','QuotaExceededError');
       await sync25bBase.write(k,v);
      }});
    }""")
    game.evaluate("""()=>{
      window.import25bOriginal=JSON.stringify(S);
      const candidate=structuredClone(S);candidate.day=11;candidate.morale=63;
      window.import25bPromise=document.getElementById('importFile').onchange({
       target:{files:[new File([JSON.stringify(candidate)],'candidate.json')],value:'fixture'}});
    }""")
    page.wait_for_function('typeof window.sync25bRelease==="function"')
    check('direct import holds lease and does not publish candidate during delayed write', game.evaluate(
        'JSON.stringify(S)===import25bOriginal && Operations.status().busy && GameInitialization.status().state==="persisting"'))
    page.evaluate('sync25bRelease()')
    idle(page)
    game.evaluate('import25bPromise')
    check('direct import publishes only after verified async commit', game.evaluate('S.day===11 && S.morale===63') and page.evaluate(
        """(async()=>{return (sync25bWrites.length===1 && JSON.parse(await sync25bBase.read(MioCivSaveManager.key)).day===11);})()"""))

    page.evaluate("sync25bMode='fail'")
    game.evaluate("""()=>{
      const next=structuredClone(S);next.day=12;next.morale=62;
      window.import25bPromise=document.getElementById('importFile').onchange({target:{files:[new File([JSON.stringify(next)],'retry.json')],value:'fixture'}});
    }""")
    game.evaluate('import25bPromise')
    check('failed import retains old live world and exact recovery candidate', game.evaluate(
        'S.day===11 && GameInitialization.status().state==="recovery" && JSON.parse(SaveManager.emergency().raw).day===12'))
    page.evaluate("sync25bMode='normal'")
    check('retry publishes prepared import without another import', page.evaluate('MioCivSaveManager.retryAsync()'))
    idle(page)
    check('retry result persisted and ready', game.evaluate('S.day===12 && S.morale===62'))

    # Real asynchronous application through the editor bridge; derived library
    # may fail without misreporting the already persisted game commit.
    game.evaluate("""()=>{
      window.library25bSave=AtlasPersistentLibrary.save;
      AtlasPersistentLibrary.save=()=>{throw Error('Controlled derived library failure');};
    }""")
    result = page.evaluate("""async()=>{
      const pack=MioCivShell.exportProject();pack.events.events[0].title+=' · sync25b';
      window.expected25bTitle=pack.events.events[0].title;
      window.count25bBefore=sync25bWrites.length;
      return MioCivShell.ingestAsync(pack);
    }""")
    check('async editorial application succeeds even when derived library fails', result and game.evaluate(
        'S.unifiedCatalog.events[0].title===parent.expected25bTitle && !!MioCivUnifiedGame.status().libraryError'))
    check('catalog commit exactly once before derived repair', page.evaluate('sync25bWrites.length===count25bBefore+1'))
    game.evaluate('()=>{AtlasPersistentLibrary.save=library25bSave;}')
    idle(page)
    check('same catalog reconciliation repairs derived library', page.evaluate('MioCivShell.syncAsync()'))
    check('derived repair does not rewrite game', page.evaluate('sync25bWrites.length===count25bBefore+1') and game.evaluate(
        '!MioCivUnifiedGame.status().libraryError'))
    idle(page)
    count = page.evaluate('sync25bWrites.length')
    game.evaluate("""()=>{
      window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('beforeunload'));
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    check('no storage write on lifecycle events', page.evaluate('sync25bWrites.length') == count)
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')

    # Open a cooperating second session before the first starts a restore.
    other = context.new_page()
    listen(other)
    other.goto('http://127.0.0.1/restore-sync', wait_until='commit')
    idle(other)
    idle(page)
    restored = page.evaluate("""()=>{
      const archive=MioCivShell.portablePreview();archive.game.day=23;archive.game.morale=57;
      archive.project.events.events[0].title+=' · restored';
      archive.game.unifiedCatalog.events[0].title=archive.project.events.events[0].title;
      return archive;
    }""")
    page.evaluate("""()=>{window.editorialSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='miociv.atlas-project.library/1.0')throw new DOMException('Interrupt after game and canonical','QuotaExceededError');return editorialSet.call(this,k,v);};}""")
    outcome = page.evaluate("""archive=>MioCivShell.importPortableFile(new File([JSON.stringify(archive)],'complete.json',{type:'application/json'}))""", restored)
    check('real portable restore interruption leaves journal and outgoing fence', outcome is False and page.evaluate(
        "async()=>MioCivShell.status().restore.phase==='recovery' && MioCivSaveManager.status().restoreFenced && JSON.parse(await MioCivSaveManager.exportPersistedAsync()).day===23"))
    check('pending native journal export contains original and incoming game', page.evaluate("""async()=>{
      const raw=await MioCivOperations.async('export-test',owner=>MioCivRestoreRuntime.exportJournal(
       JSON.parse(document.getElementById('canonicalInitialProject').textContent).id,owner));
      const j=JSON.parse(raw);return j.phase==='pending'&&j.game.mode===undefined&&Number.isSafeInteger(j.game.before.revision)&&JSON.parse(j.game.before.raw).day===12&&JSON.parse(j.game.after).day===23;
    }"""))
    other.wait_for_function('MioCivSaveManager.status().restoreFenced')
    check('other session cannot write after restore epoch changed', other.evaluate("""async()=>{
      const g=document.getElementById('gameFrame').contentWindow;
      return (await MioCivSaveManager.commitAsync(g.MioCivUnifiedGame.snapshot()))===false;
    }"""))
    # No test fault is installed after reload. Recovery must precede iframe boot.
    page.reload(wait_until='commit')
    idle(page)
    game = page.frame(name='gameFrame')
    check('native journal resumed before normal game ready', game.evaluate('S.day===23 && S.morale===57') and page.evaluate(
        "MioCivShell.status().restore.phase==='idle' && !MioCivSaveManager.status().restoreFenced"))
    check('restored library and authoritative editor agree', page.evaluate("""title=>{
      const library=JSON.parse(localStorage.getItem('miociv.atlas-project.library/1.0'));
      return library.events.events[0].title===title&&MioCivShell.exportProject().events.events[0].title===title;
    }""", restored['project']['events']['events'][0]['title']))
    check('no JavaScript errors', not errors)
    browser.close()

print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False,indent=2))
