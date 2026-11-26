"""SAVE-01C.2.6c: errori e interruzioni su IndexedDB nativo, non mock."""
import json
from playwright.sync_api import sync_playwright
from build import compile_html
_,HTML=compile_html();checks=[];errors=[]
def check(name,value):
    assert value,name
    checks.append(name);print('PASS',name)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    def context(init='',interrupted=False):
        c=browser.new_context(accept_downloads=True)
        if init:c.add_init_script(init)
        text=HTML
        if interrupted:
            text=text.replace(b'const adapters=manager.restoreAdapters(lease);',b'''const adapters=manager.restoreAdapters(lease);
             const originalWrite=adapters.game.write;adapters.game.write=async(...args)=>{const result=await originalWrite(...args);if(window.interruptAfterGame){window.interruptAfterGame=false;throw new DOMException('Interruzione dopo commit partita','AbortError');}return result;};''')
        c.route('**/*',lambda r:r.fulfill(body=text,content_type='text/html'))
        return c
    def page(c):
        p=c.new_page();p.on('dialog',lambda d:d.accept());p.on('pageerror',lambda e:errors.append(str(e)));p.goto('http://127.0.0.1/recovery',wait_until='commit');return p
    def ready(p):
        p.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy');return p.frame(name='gameFrame')
    c=context();p=page(c);g=ready(p);baseline=g.evaluate('JSON.stringify(S)')
    denied=context("Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('Accesso IDB negato','SecurityError')}})")
    pd=page(denied);pd.wait_for_function('!!document.getElementById("restoreRecoveryControls")')
    check('IDB inaccessibile: avvio fermato prima delle iframe',pd.evaluate('!document.getElementById("gameFrame").contentWindow.MioCivUnifiedGame'))
    check('nessuna nuova partita localStorage su accesso negato',pd.evaluate('localStorage.getItem("miociv-v162-unified-pilot-local")===null'))
    unavailable=context("Object.defineProperty(window,'indexedDB',{value:undefined})")
    pu=page(unavailable);pu.wait_for_function('!!document.getElementById("restoreRecoveryControls")')
    check('API IndexedDB assente distinta da prima installazione',pu.locator('#syncInfo').inner_text().find('non disponibile')>=0)
    # Fallimento della ricevuta DOPO il commit di migrazione; al reload il DB
    # nativo esistente prevale, il vecchio documento non viene migrato di nuovo.
    init='''if(!sessionStorage.getItem('seeded')){localStorage.setItem('miociv-v162-unified-pilot-local',RAW);sessionStorage.setItem('seeded','1');}
    const originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='miociv.authoritative.indexeddb/1.0'&&!sessionStorage.getItem('failed-receipt')){originalSet.call(sessionStorage,'failed-receipt','1');throw new DOMException('Quota ricevuta fixture','QuotaExceededError');}return originalSet.call(this,k,v);};'''.replace('RAW',json.dumps(baseline))
    cm=context(init);pm=page(cm);pm.wait_for_function('window.MioCivShell?.status().gameRecovery && !MioCivOperations.status().busy')
    check('migrazione interrotta: originale intatto',pm.evaluate('(raw)=>localStorage.getItem(MioCivSaveManager.key)===raw',baseline))
    raw=pm.evaluate('MioCivSaveManager.exportPersistedAsync()')
    check('commit migrazione già durevole esportabile',raw==baseline)
    pm.reload(wait_until='commit');gm=ready(pm)
    check('migrazione ripresa senza secondo trasferimento',pm.evaluate('MioCivSaveManager.status().authority.session.revision===1 && MioCivSaveManager.status().authority.migrated'))
    # Revisione malformata: conserva il payload, non applica un reset implicito.
    pm.evaluate("""async()=>{await new Promise((yes,no)=>{const req=indexedDB.open('MioCiv-Game-State');req.onsuccess=()=>{const db=req.result,tx=db.transaction('snapshots','readwrite'),st=tx.objectStore('snapshots'),r=st.get('metadata');r.onsuccess=()=>st.put({...r.result,revision:-1},'metadata');tx.oncomplete=()=>{db.close();yes()};tx.onabort=()=>no(tx.error);};});}""")
    pm.reload(wait_until='commit');pm.wait_for_function('window.MioCivShell?.status().gameRecovery && !MioCivOperations.status().busy')
    check('revisione non valida: recovery senza nuova partita',pm.frame(name='gameFrame').evaluate('S===null && SaveManager.status().blocked'))
    check('payload esportabile anche con metadati non validi',pm.evaluate('MioCivSaveManager.exportPersistedAsync()')==baseline)
    # Native abort dopo put(current), prima del commit; transazione intera annullata.
    aborted=p.evaluate("""async()=>{
      const b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE26-Abort'});await b.write('{"day":1}',{expectedRevision:0});
      const controller=new AbortController(),put=IDBObjectStore.prototype.put;let reached=false,error;
      IDBObjectStore.prototype.put=function(v,k){const r=put.call(this,v,k);if(this.transaction.db.name==='MioCiv-SAVE26-Abort'&&k==='current'){r.addEventListener('success',()=>{reached=true;controller.abort();});}return r;};
      try{await b.write('{"day":2}',{expectedRevision:1,signal:controller.signal});}catch(e){error=e.name;}finally{IDBObjectStore.prototype.put=put;}
      const s=await b.read();b.close();return {reached,error,revision:s.revision,raw:s.current.raw};
    }""")
    check('abort nativo dopo put conserva revisione e JSON precedenti',aborted=={'reached':True,'error':'AbortError','revision':1,'raw':'{"day":1}'})
    # CAS nativo ripetuto: due writer con la stessa revisione, nessun mock.
    races=p.evaluate("""async()=>{const a=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE26-CAS'}),b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE26-CAS'});let valid=0;
      for(let i=0;i<20;i++){const before=await a.read(),r=await Promise.allSettled([a.write(JSON.stringify({day:i+1,writer:'a'}),{expectedRevision:before.revision}),b.write(JSON.stringify({day:i+1,writer:'b'}),{expectedRevision:before.revision})]);const after=await a.read();if(r.filter(x=>x.status==='fulfilled').length===1&&r.filter(x=>x.status==='rejected'&&x.reason.name==='StaleRevisionError').length===1&&after.revision===before.revision+1)valid++;}a.close();b.close();return valid;}
    """)
    check('20 contese CAS native: un solo vincitore ciascuna',races==20)
    # Interruzione reale del journal dopo il commit IDB, prima del completamento.
    cr=context(interrupted=True);pr=page(cr);gr=ready(pr)
    target=json.loads(baseline);target['morale']=69
    pr.evaluate('window.interruptAfterGame=true')
    result=pr.evaluate("async state=>MioCivShell.importPortableFile(new File([JSON.stringify(state)],'restore.json',{type:'application/json'}))",target)
    check('ripristino interrotto conserva fence e piano pendente',result is False and pr.evaluate('MioCivSaveManager.status().restoreFenced && MioCivRestoreRuntime.status().phase==="recovery"'))
    persisted=pr.evaluate('MioCivSaveManager.exportPersistedAsync().then(JSON.parse)')
    check('partita dopo commit interrotto è esportabile',persisted['morale']==69)
    pr.reload(wait_until='commit');gr=ready(pr)
    check('journal ripreso idempotentemente al boot',gr.evaluate('S.morale===69') and pr.evaluate('MioCivRestoreRuntime.status().phase==="idle"'))
    # Commit nativo durevole ma verifica del gestore fallita: retry idempotente.
    cu=context();qu=page(cu);gu=ready(qu);old_morale=gu.evaluate('S.morale')
    qu.evaluate("""()=>{window.verifiedBase=MioCivSaveManager.backend();window.failVerification=false;MioCivSaveManager.useAsyncAdapter({async write(k,v){await verifiedBase.write(k,v);failVerification=true;},async read(k){if(failVerification)throw new DOMException('Verifica interrotta dopo commit','UnknownError');return verifiedBase.read(k);}});}""")
    gu.evaluate("""()=>OrdinaryCommands.run('verifica-fallita',()=> (function*(){S.morale=70;return yield* ordinarySaveFlow(true);})())""")
    check('verifica fallita conserva RAM precedente e dato IDB durevole',gu.evaluate('S.morale')==old_morale and qu.evaluate('MioCivSaveManager.status().blocked') and json.loads(qu.evaluate('MioCivSaveManager.exportPersistedAsync()'))['morale']==70)
    revision=qu.evaluate('MioCivSaveManager.status().authority.session.revision')
    qu.evaluate('MioCivSaveManager.useAsyncAdapter(null)');qu.evaluate('MioCivSaveManager.retryAsync()');qu.wait_for_function('!MioCivOperations.status().busy')
    check('retry dopo verifica fallita non ripete il commit durevole',gu.evaluate('S.morale===70') and qu.evaluate('MioCivSaveManager.status().authority.session.revision')==revision)
    # Lettura fallita distinta da assenza: nessuna mutazione o nuova partita.
    before=gu.evaluate('JSON.stringify(S)')
    qu.evaluate("MioCivSaveManager.useAsyncAdapter({read(){throw new DOMException('Lettura interrotta','UnknownError')},write(){throw Error('Scrittura non prevista')}})")
    read_result=qu.evaluate('MioCivSaveManager.readAsync(MioCivPortableV4.checkGame)')
    check('lettura fallita non equivale a salvataggio assente',read_result['kind']=='inaccessible' and gu.evaluate('JSON.stringify(S)')==before)
    qu.evaluate('MioCivSaveManager.useAsyncAdapter(null)');qu.evaluate('MioCivSaveManager.retryAsync()');qu.wait_for_function('!MioCivOperations.status().busy')
    check('retry della lettura recupera la stessa partita',gu.evaluate('S.morale===70 && !SaveManager.status().blocked'))
    # Chiusura effettiva della pagina mentre una transazione nativa è attiva.
    cc=context();qc=page(cc);gc=ready(qc)
    old_revision=qc.evaluate('MioCivSaveManager.status().authority.session.revision')
    qc.evaluate("""()=>{window.keepWriteAlive=true;window.closeWriteStarted=false;const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(v,k){const req=put.call(this,v,k);if(this.transaction.db.name==='MioCiv-Game-State'&&k==='current'){const store=this;req.addEventListener('success',()=>{closeWriteStarted=true;const ping=()=>{const r=store.get('metadata');r.onsuccess=()=>{if(keepWriteAlive)ping();};};ping();});}return req;};
      const game=document.getElementById('gameFrame').contentWindow;game.eval("window.closeCandidate=OrdinaryCommands.run('chiusura-test',()=> (function*(){S.morale=72;return yield* ordinarySaveFlow(true);})()).catch(()=>false)");
    }""")
    qc.wait_for_function('window.closeWriteStarted && MioCivOperations.status().busy')
    qc.close();qc2=page(cc);gc2=ready(qc2)
    state=json.loads(qc2.evaluate('MioCivSaveManager.exportPersistedAsync()'))
    revision=qc2.evaluate('MioCivSaveManager.status().authority.session.revision')
    check('chiusura durante scrittura: solo documento precedente o candidato intero',state['morale'] in [old_morale,72] and revision in [old_revision,old_revision+1])
    check('riapertura dopo chiusura operativa senza errore',gc2.evaluate('!SaveManager.status().blocked && S.speed===0'))
    check('nessun errore JavaScript nei percorsi di errore',not errors)
    browser.close()
print('PASS SAVE-01C.2.6c:',len(checks),'controlli; 20 contese native')
