"""SAVE-01C.2.6: Chromium/IndexedDB nativi, fixture e barriere dichiarate."""
import json
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_,HTML=compile_html();checks=[];errors=[]
def check(name,value):
    assert value,name
    checks.append(name);print('PASS',name)
INIT="""window.gameKeyWrites=[];const originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='miociv-v162-unified-pilot-local'){gameKeyWrites.push(v);if(window.forbidGameKeyWrite)throw Error('Doppia persistenza vietata');}return originalSet.call(this,k,v);};"""
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    def context(seed=None):
        c=browser.new_context(accept_downloads=True);c.add_init_script(INIT)
        if seed is not None:c.add_init_script('if(!localStorage.getItem("fixture-seeded")){localStorage.setItem("miociv-v162-unified-pilot-local",'+json.dumps(seed)+');localStorage.setItem("fixture-seeded","1");}')
        c.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html'))
        return c
    def page(c):
        p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept());p.goto('http://127.0.0.1/idb',wait_until='commit');return p
    def ready(p):
        p.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        return p.frame(name='gameFrame')
    def persisted(p):return p.evaluate('MioCivSaveManager.exportPersistedAsync().then(JSON.parse)')
    c=context();p=page(c);g=ready(p)
    check('HTTP: IndexedDB autorevole attivo',p.evaluate('MioCivSaveManager.status().backend==="indexedDB" && MioCivSaveManager.status().authority.session.revision>=1'))
    check('nuova partita senza copia localStorage',p.evaluate('gameKeyWrites.length===0 && localStorage.getItem(MioCivSaveManager.key)===null'))
    check('catalogo canonico completo',g.evaluate('S.unifiedCatalog.events.length===99 && S.technologyCatalog.technologies.length===71'))
    baseline=g.evaluate('JSON.stringify(S)');revision=p.evaluate('MioCivSaveManager.status().authority.session.revision')
    p.reload(wait_until='commit');g=ready(p)
    check('ricarica da IndexedDB senza doppia migrazione',p.evaluate('MioCivSaveManager.status().authority.session.revision')==revision)
    # La copia legacy rimane intatta dopo la migrazione e non viene risalvata.
    legacy=json.loads(baseline);legacy['day']=12;legacy['morale']=67
    raw=json.dumps(legacy,separators=(',',':'));cm=context(raw);pm=page(cm);gm=ready(pm)
    check('migrazione conserva byte legacy originali',pm.evaluate('(raw)=>localStorage.getItem(MioCivSaveManager.key)===raw',raw) and gm.evaluate('S.day===12 && S.morale===67'))
    check('ricevuta registrata e nessuna doppia scrittura',pm.evaluate('MioCivSaveManager.status().authority.migrated && gameKeyWrites.length===1'))
    rev=pm.evaluate('MioCivSaveManager.status().authority.session.revision');pm.reload(wait_until='commit');gm=ready(pm)
    check('migrazione idempotente',pm.evaluate('MioCivSaveManager.status().authority.session.revision')==rev)
    # Una copia legacy successivamente alterata non prende autorità.
    pm.evaluate('localStorage.setItem(MioCivSaveManager.key,JSON.stringify({...JSON.parse(localStorage.getItem(MioCivSaveManager.key)),day:999}))')
    pm.reload(wait_until='commit');gm=ready(pm)
    check('divergenza legacy diagnosticata senza fallback',gm.evaluate('S.day===12') and pm.evaluate('MioCivSaveManager.status().authority.legacyDivergence'))
    # Sessioni reali sullo stesso database; fixture senza eventi automatici,
    # per misurare esclusivamente il conflitto di revisione del tick.
    g.evaluate("async()=>OrdinaryCommands.run('fixture-concorrenza',()=> (function*(){S.eventLab.enabled=false;return yield* ordinarySaveFlow(true);})())")
    p2=page(c);g2=ready(p2)
    g.evaluate('mainMenuHide();closeModal()');g2.evaluate('mainMenuHide();closeModal()')
    g.evaluate('advanceAsync(1)');d=persisted(p)['day']
    g2.evaluate('advanceAsync(1)')
    check('sessione obsoleta rifiutata da CAS',p2.evaluate('MioCivSaveManager.status().blocked') and g2.evaluate('S.day')<d)
    check('retry obsoleto non sovrascrive altra sessione',not p2.evaluate('MioCivSaveManager.retryAsync()') and persisted(p)['day']==d)
    p2.close()
    # Decisione dichiarativa di fixture, dispatcher e consumo reali.
    g.evaluate("""async()=>{await OrdinaryCommands.run('fixture-decisione',()=> (function*(){
      const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
      e.id='idb-decision';e.delivery='decision';e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'consume',label:'Consumare',description:'Fixture persistenza',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
      S.unifiedCatalog.events[0]=e;S.regions.r1.wood=20;S.eventLab.enabled=true;S.eventLab.lastActivationDay=0;yield* ordinarySaveFlow(true);return true;})());
      await EventLab.evaluateNowAsync(null,{id:'idb-decision'});modalEvent();}""")
    p.evaluate('()=>{window.realAuthority=MioCivSaveManager.backend();window.retryWriteCount=0;MioCivSaveManager.useAsyncAdapter({read:k=>realAuthority.read(k),write(k,v){retryWriteCount++;throw new DOMException("Quota fixture IDB","QuotaExceededError")}});}')
    g.locator('[data-choice="0"]').click();p.wait_for_function('!MioCivOperations.status().busy && MioCivSaveManager.status().blocked')
    check('commit fallito conserva RAM e persistito',g.evaluate('S.pending && S.regions.r1.wood===20') and persisted(p)['regions']['r1']['wood']==20)
    p.evaluate('()=>{MioCivSaveManager.useAsyncAdapter({read:k=>realAuthority.read(k),write:(k,v)=>new Promise((yes,no)=>{window.releaseWrite=()=>realAuthority.write(k,v).then(yes,no);})});}')
    g.get_by_role('button',name='Riprova salvataggio',exact=True).click();p.wait_for_function('typeof window.releaseWrite==="function"')
    check('retry ritardato non pubblica candidata',g.evaluate('S.pending && S.regions.r1.wood===20') and p.evaluate('MioCivOperations.status().busy'))
    p.evaluate('()=>releaseWrite()');p.wait_for_function('!MioCivOperations.status().busy');p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    saved=persisted(p)
    check('retry: consumo reale unico e ledger persistente',g.evaluate('!S.pending && S.regions.r1.wood===19 && S.speed===0') and saved['regions']['r1']['wood']==19 and len(saved['eventLab']['ledger']['idb-decision']['history'])==1)
    check('nessuna scrittura della partita in localStorage',p.evaluate('gameKeyWrites.length===0'))
    # Ripristino completo usa lo stesso journal revisionato sul DB autorevole.
    restored=json.loads(baseline);restored['day']=33;restored['morale']=68
    p.evaluate("async state=>{await MioCivShell.importPortableFile(new File([JSON.stringify(state)],'backup.json',{type:'application/json'}));}",restored)
    g=ready(p)
    check('ripristino completo revisionato e riapertura',g.evaluate('S.day===33 && S.morale===68') and persisted(p)['day']==33)
    check('journal completato senza doppia scrittura legacy',p.evaluate('MioCivRestoreRuntime.status().phase==="idle" && gameKeyWrites.length===0'))
    # Corruzione controllata nel DB nativo, senza toccare localStorage.
    p.evaluate("""async()=>{await new Promise((yes,no)=>{const request=indexedDB.open('MioCiv-Game-State');request.onerror=()=>no(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('snapshots','readwrite'),store=tx.objectStore('snapshots');const r=store.get('current');r.onsuccess=()=>store.put({...r.result,raw:'{corrotto-autorevole'},'current');tx.oncomplete=()=>{db.close();yes()};tx.onabort=()=>no(tx.error);};});}""")
    p.reload(wait_until='commit');p.wait_for_function('window.MioCivShell?.status().gameRecovery && !MioCivOperations.status().busy');g=p.frame(name='gameFrame')
    check('corrente corrotto: nessuna nuova partita o fallback',g.evaluate('S===null && SaveManager.emergency().raw==="{corrotto-autorevole"'))
    check('export esplicito del dato autorevole corrotto',p.evaluate('MioCivSaveManager.exportPersistedAsync()')=='{corrotto-autorevole')
    g.get_by_role('button',name='Recupera copia precedente',exact=True).click();g=ready(p)
    check('recupero precedente solo dopo conferma esplicita',g.evaluate('!!S && S.day>=1') and p.evaluate('!MioCivSaveManager.status().blocked'))
    # Dopo recupero, revisione monotona e precedente sempre verificabile.
    check('revisione cresce dopo recupero',p.evaluate('MioCivSaveManager.status().authority.session.revision>3'))
    # Nuovo mondo reale, persistenza nativa e precedente conservato.
    previous_world=g.evaluate('S.world.seed')
    g.evaluate('mainMenuHide();closeModal();showNewWorldDialog()');g.locator('#worldMode').select_option('procedurale');g.locator('#worldSeed').fill('SAVE26-NEW-WORLD');g.locator('#confirmNewWorld').click();g=ready(p)
    check('nuovo mondo da UI confermato su IndexedDB',g.evaluate('S.day===1 && S.world.seed==="SAVE26-NEW-WORLD"') and persisted(p)['world']['seed']=='SAVE26-NEW-WORLD')
    check('nuovo mondo conserva il documento precedente',p.evaluate('async seed=>JSON.parse((await MioCivSaveManager.backend().restoreBackend().read()).previous.raw).world.seed===seed',previous_world))
    g.evaluate("""async()=>{mainMenuHide();closeModal();await MioCivEventTestV5.prepareAsync('prime-abitazioni-osservazione-ripari','prepare');devDraft.resources.wood=200;devDraft.resources.material=200;}""")
    g.locator('#devSetupConfirmAgain').click();g.locator('#devStartNew').click();g.locator('#worldMode').select_option('excel')
    before_dev=p.evaluate('MioCivSaveManager.status().authority.session.revision')
    g.locator('#confirmNewWorld').click();g=ready(p)
    check('nuova partita DEV con replay reale e sola scrittura finale IDB',g.evaluate('S.devMode && S.day>=120 && S.devConfiguration.scenarioPreparation.applied.length>0') and p.evaluate('MioCivSaveManager.status().authority.session.revision')==before_dev+1)
    # Scomparsa del DB dopo transizione: la ricevuta impedisce una nuova partita.
    cd=context();pd=page(cd);gd=ready(pd)
    pd.evaluate("""async()=>{const db=MioCivSaveManager.backend();db.close();await new Promise((yes,no)=>{const r=indexedDB.deleteDatabase('MioCiv-Game-State');r.onsuccess=yes;r.onerror=()=>no(r.error);});}""")
    pd.reload(wait_until='commit');pd.wait_for_function('!!document.getElementById("restoreRecoveryControls")')
    check('database scomparso non interpretato come prima installazione',pd.locator('#syncInfo').inner_text().find('assente dopo la transizione')>=0)
    assert not errors,errors
    check('nessun errore JavaScript',not errors)
    browser.close()
    # File reale e profilo persistente, nessun flag di sicurezza disabilitato.
    with tempfile.TemporaryDirectory(prefix='miociv-save26-native-') as tmp:
        root=Path(tmp);file=root/'MioCiv_SAVE26.html';file.write_bytes(HTML)
        profile=root/'profile'
        for iteration in range(2):
            pc=pw.chromium.launch_persistent_context(str(profile),headless=True)
            fp=pc.new_page();fp.goto(file.as_uri(),wait_until='load');fg=ready(fp)
            check('file:// backend, Web Locks e riapertura '+str(iteration),fp.evaluate('location.protocol==="file:" && !!navigator.locks && MioCivSaveManager.status().backend==="indexedDB"'))
            if iteration==0:
                fg.evaluate("async()=>{await OrdinaryCommands.run('fixture-file',()=> (function*(){S.morale=71;yield* ordinarySaveFlow(true);return true;})());}")
            else:check('file:// dato persistente dopo chiusura browser',fg.evaluate('S.morale===71'))
            pc.close()
print('PASS SAVE-01C.2.6:',len(checks),'controlli HTTP/file:// nativi')
