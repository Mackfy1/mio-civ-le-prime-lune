#!/usr/bin/env python3
"""Test SOLO IndexedDB isolato, veri file:// e profilo Chromium persistente.
Nessun server, flag di aggiramento della sicurezza o salvataggio reale.
"""
import json
import os
import socket
import errno
import platform
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from build_save01c1 import compile_diagnostic

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT/'reports/save01c1_indexeddb_file.json'
report = {'scope': 'SAVE-01C.1 — backend isolato', 'platform': platform.system(),
          'transport': 'file:// exclusively; no HTTP', 'checks': [], 'errors': [],
          'not_executed': ['Saturazione reale della quota disco', 'Altri browser/profili utente',
                           'Integrazione del backend nella simulazione (SAVE-01C.2 fuori ambito)']}


def check(name, condition, details=None):
    report['checks'].append({'name': name, 'pass': bool(condition), **({'details': details} if details is not None else {})})
    assert condition, name


def offline_page(context, page):
    """Verifica l'isolamento effettivo, senza dipendere da navigator.onLine."""
    context.set_offline(True)
    parent_netns = os.environ.get('MIOCIV_PARENT_NETNS')
    online = page.evaluate('navigator.onLine')
    report.setdefault('offline_observations', []).append(online)
    if parent_netns:
        current = os.readlink('/proc/self/ns/net')
        interfaces = [name for _, name in socket.if_nameindex()]
        routes = Path('/proc/net/route').read_text().splitlines()[1:]
        check('namespace di rete separato, nessuna interfaccia esterna o rotta IPv4',
              current != parent_netns and interfaces == ['lo'] and not routes,
              {'namespace': current, 'parent': parent_netns, 'interfaces': interfaces, 'routes': routes})
        # TEST-NET-1: indirizzo documentale, non un servizio pubblico.
        # Nel namespace isolato il kernel deve rifiutare la connessione.
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
            probe.settimeout(2)
            result = probe.connect_ex(('192.0.2.1', 443))
        check('kernel: destinazione esterna irraggiungibile',
              result in (errno.ENETUNREACH, errno.EHOSTUNREACH), result)
        check('documento locale operativo in isolamento reale', page.evaluate("location.protocol==='file:'"))
    else:
        # Esecuzione locale: conservare il requisito originale di emulazione.
        page.wait_for_function('navigator.onLine===false', timeout=10000)
        check('pagina e backend operativi senza rete', page.evaluate('navigator.onLine===false'))


def open_file(page, file):
    page.goto(file.as_uri(), wait_until='load')
    page.wait_for_function('window.MioCivIndexedDBLab !== undefined')
    check('protocollo file effettivo: '+file.name, page.evaluate("location.protocol==='file:'"))


def read_exact(page, marker, revision):
    return page.evaluate("""async ({marker,revision}) => {
      const s=await MioCivIndexedDBLab.read();
      return s.revision===revision&&s.current.raw===MioCivIndexedDBLab.makeDocument(marker)&&
        s.metadata.revision===revision&&s.current.payloadBytes===new TextEncoder().encode(s.current.raw).length;
    }""", {'marker': marker, 'revision': revision})


try:
    with tempfile.TemporaryDirectory(prefix='miociv-save01c1-') as folder, sync_playwright() as pw:
        path = Path(folder)
        first, second = path/'prima.html', path/'seconda.html'
        for file in (first, second):
            file.write_bytes(compile_diagnostic())
        profile = path/'profilo-persistente'
        # Nessun --no-sandbox/allow-file-access/disable-web-security e neppure
        # i disable-features predefiniti di Playwright: Chromium con opzioni minime.
        launch = {'headless': True, 'ignore_default_args': True, 'executable_path': pw.chromium.executable_path,
                  'timeout': 30000,
                  'args': ['--headless=new', '--enable-automation', '--no-first-run', '--no-default-browser-check',
                           '--remote-debugging-pipe', '--user-data-dir='+str(profile)]}
        context = pw.chromium.launch_persistent_context(str(profile), **launch)
        context.set_offline(True)
        report['chromium'] = context.browser.version
        cdp = context.browser.new_browser_cdp_session()
        arguments = cdp.send('Browser.getBrowserCommandLine')['arguments']
        forbidden = ['--no-sandbox', '--disable-web-security', '--allow-file-access-from-files',
                     '--disable-site-isolation-trials', '--disable-features', '--disable-cookie-encryption']
        unsafe = [a for a in arguments if any(a.startswith(f) for f in forbidden)]
        report['browser_flags'] = [a for a in arguments if a.startswith('--') and not a.startswith('--user-data-dir')]
        check('nessun flag che disabilita le protezioni', not unsafe, unsafe)
        page = context.pages[0] if context.pages else context.new_page()
        page.on('pageerror', lambda e: report['errors'].append(str(e)))
        open_file(page, first)
        offline_page(context, page)
        report['first_environment'] = page.evaluate('MioCivIndexedDBLab.report().environment')
        check('database nuovo e vuoto', page.evaluate('(async()=> (await MioCivIndexedDBLab.read()).revision===0)()'))
        result = page.evaluate("""async() => {
          const raw=MioCivIndexedDBLab.makeDocument('A');
          const s=await MioCivIndexedDBLab.write(raw,{expectedRevision:0});
          return {revision:s.revision,bytes:s.current.payloadBytes,previous:s.previous};
        }""")
        check('scrittura JSON oltre 6 MiB', result['bytes'] >= 6*1024*1024 and result['revision'] == 1 and result['previous'] is None, result)
        check('rilettura esatta di tutti i byte JSON', read_exact(page, 'A', 1))
        page.evaluate("async()=>{await MioCivIndexedDBLab.write(MioCivIndexedDBLab.makeDocument('B'),{expectedRevision:1});return true;}")
        check('copia precedente e metadati atomici', page.evaluate("""async()=>{
          const s=await MioCivIndexedDBLab.read();return s.revision===2&&s.previous.revision===1&&
            s.previous.raw===MioCivIndexedDBLab.makeDocument('A')&&s.current.raw===MioCivIndexedDBLab.makeDocument('B');
        }"""))
        page.reload(wait_until='load')
        check('persistenza dopo ricaricamento', read_exact(page, 'B', 2))
        context.close()

        # Nuovo processo, identico profilo, nessuna copia dei dati via Python.
        context = pw.chromium.launch_persistent_context(str(profile), **launch)
        context.set_offline(True)
        page = context.pages[0] if context.pages else context.new_page()
        page.on('pageerror', lambda e: report['errors'].append(str(e)))
        open_file(page, first)
        offline_page(context, page)
        check('persistenza dopo chiusura e riapertura browser', read_exact(page, 'B', 2))
        other = context.new_page()
        other.on('pageerror', lambda e: report['errors'].append(str(e)))
        open_file(other, second)
        offline_page(context, other)
        report['second_environment'] = other.evaluate('MioCivIndexedDBLab.report().environment')
        check('secondo HTML nella stessa cartella accede allo stesso database', read_exact(other, 'B', 2))
        frame = other.locator('#probe').element_handle().content_frame()
        frame.get_by_role('button', name='Leggi tramite la shell').click()
        frame.wait_for_function('document.getElementById("result").textContent.startsWith("{")')
        iframe = json.loads(frame.locator('#result').text_content())
        check('iframe accede tramite gestore della shell senza backend proprio',
              iframe.get('ok') and iframe['revision'] == 2 and iframe['bytes'] >= 6*1024*1024 and not iframe['hasOwnBackend'], iframe)
        report['iframe_environment'] = {k: v for k, v in iframe.items() if 'Origin' in k}
        aborted = page.evaluate('MioCivIndexedDBLab.abortCheck()')
        check('abort reale: nessun successo anticipato e dato precedente integro',
              aborted['transactionStarted'] and aborted['stagedWriteObserved'] and not aborted['earlySuccess'] and aborted['aborted'] and aborted['unchanged'], aborted)
        conflict = page.evaluate('MioCivIndexedDBLab.conflictCheck()')
        check('due connessioni concorrenti: un solo commit', conflict['successes'] == 1 and
              conflict['rejected'] == 'StaleRevisionError' and conflict['revision'] == 3, conflict)
        stale = other.evaluate("""async()=>{try{
          await MioCivIndexedDBLab.write(MioCivIndexedDBLab.makeDocument('obsoleto'),{expectedRevision:2});return false;
        }catch(e){return e.name==='StaleRevisionError'&&(await MioCivIndexedDBLab.read()).revision===3;}}""")
        check('secondo HTML non sovrascrive una revisione più recente', stale)
        recovered = page.evaluate('MioCivIndexedDBLab.recover()')
        check('recupero precedente come nuova revisione monotona', recovered['revision'] == 4 and read_exact(page, 'B', 4))
        check('provenienza del recupero e precedente conservato', page.evaluate("""async()=>{
          const s=await MioCivIndexedDBLab.read();return s.metadata.recoveredFromRevision===2&&s.previous.revision===3;
        }"""))
        negative = page.evaluate("""async()=>{
          const before=await MioCivIndexedDBLab.read(),out={};
          for(const [label,raw,options] of [
            ['invalidJSON','{rotto',{expectedRevision:4}],
            ['missingRevision','{}',{}],
            ['preAborted','{}',{expectedRevision:4,signal:AbortSignal.abort()}]]){
            try{await MioCivIndexedDBLab.write(raw,options);out[label]=false;}
            catch(e){out[label]=e.name;}
          }
          const after=await MioCivIndexedDBLab.read();out.unchanged=JSON.stringify(before)===JSON.stringify(after);
          const empty=MioCivIndexedDBBackend.create({databaseName:MioCivIndexedDBBackend.labDatabase+'-Empty'});
          try{await empty.recover({expectedRevision:0});out.noPrevious=false;}catch(e){out.noPrevious=e.name;}
          finally{empty.close();}
          return out;
        }""")
        check('JSON non valido, revisione obbligatoria, abort preventivo e assenza di precedente',
              negative['invalidJSON'] == 'SyntaxError' and negative['missingRevision'] == 'TypeError' and
              negative['preAborted'] == 'AbortError' and negative['noPrevious'] == 'NotFoundError' and negative['unchanged'], negative)
        blocked = page.evaluate("""async()=>{
          const name=MioCivIndexedDBBackend.labDatabase+'-Blocked',owner=MioCivIndexedDBBackend.create({databaseName:name});
          await owner.open();
          const held=await new Promise((resolve,reject)=>{const q=indexedDB.open(name,1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
          held.onversionchange=()=>{}; // Solo fixture: simula un'altra pagina che non chiude.
          const upgrade=MioCivIndexedDBBackend.create({databaseName:name,version:2});let error;
          try{await upgrade.open();}catch(e){error=e.name;}
          const state=upgrade.status();held.close();
          // La richiesta tardiva rifiutata deve abortire anche l'upgrade di versione.
          const reopened=await new Promise((resolve,reject)=>{const q=indexedDB.open(name,1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
          const unchangedVersion=reopened.version===1;reopened.close();owner.close();upgrade.close();
          return {error,blocked:state.openState==='blocked',unchangedVersion,versionChangeClosedOwner:owner.status().openState==='closed'};
        }""")
        check('apertura bloccata e richiesta tardiva senza upgrade indesiderato', blocked['error'] == 'BlockedError' and
              blocked['blocked'] and blocked['unchangedVersion'] and blocked['versionChangeClosedOwner'], blocked)
        injected = page.evaluate("""async()=>{
          const out={};
          for(const name of ['QuotaExceededError','SecurityError','NotAllowedError']){
            const b=MioCivIndexedDBBackend.create({factory:{open(){throw new DOMException('Guasto sintetico '+name,name);}}});
            try{await b.write('{}',{expectedRevision:0});out[name]=false;}
            catch(e){const s=b.status(),d=s.diagnostics.at(-1);out[name]={name:e.name,category:d.category,operation:d.operation,lastWrite:s.lastWrite};}
            b.close();
          }
          const timeout=MioCivIndexedDBBackend.create({openTimeoutMs:25,factory:{open(){return {};}}});
          try{await timeout.open();out.timeout=false;}catch(e){out.timeout=e.name;}finally{timeout.close();}
          return out;
        }""")
        check('quota e accesso: eccezioni originali e scrittura fallita (iniezione)',
              all(injected[n]['name'] == n and injected[n]['lastWrite'] == 'failed' and injected[n]['operation'] == 'write'
                  for n in ['QuotaExceededError', 'SecurityError', 'NotAllowedError']) and
              injected['QuotaExceededError']['category'] == 'quota' and injected['SecurityError']['category'] == 'access', injected)
        check('apertura senza risposta termina con diagnosi (iniezione)', injected['timeout'] == 'TimeoutError')
        quota_write = page.evaluate("""async()=>{
          const b=MioCivIndexedDBBackend.create({databaseName:MioCivIndexedDBBackend.labDatabase+'-Quota'});
          await b.write('{"day":1,"marker":"originale"}',{expectedRevision:0});
          const before=await b.read(),connection=await b.open(),nativeTransaction=connection.transaction.bind(connection);
          // Solo questa connessione di fixture: guasto al terzo put, dopo aver
          // accodato current/previous. Nessuna modifica di prototipi globali.
          connection.transaction=(...args)=>{
            const tx=nativeTransaction(...args),nativeStore=tx.objectStore.bind(tx);
            tx.objectStore=name=>{
              const store=nativeStore(name),nativePut=store.put.bind(store);
              store.put=(value,key)=>{if(key==='metadata')throw new DOMException('Quota sintetica al put','QuotaExceededError');return nativePut(value,key);};
              return store;
            };return tx;
          };
          let error;try{await b.write('{"day":2,"marker":"non-committato"}',{expectedRevision:1});}
          catch(e){error=e.name;}finally{delete connection.transaction;}
          const after=await b.read(),d=b.status().diagnostics.at(-1);b.close();
          return {error,originalExceptionPreserved:d.name==='QuotaExceededError'&&d.message==='Quota sintetica al put',
            unchanged:JSON.stringify(before)===JSON.stringify(after)};
        }""")
        check('quota al put: rollback reale e causa conservata dopo errori di abort', quota_write['error'] == 'QuotaExceededError' and
              quota_write['originalExceptionPreserved'] and quota_write['unchanged'], quota_write)
        check('diagnostica limitata a 12 errori, solo RAM', page.evaluate("""async()=>{
          const b=MioCivIndexedDBBackend.create();for(let i=0;i<15;i++)try{await b.write('{',{expectedRevision:0});}catch(_){}
          const count=b.status().diagnostics.length;b.close();return count===12;
        }"""))
        check('assenza di modifiche al localStorage della partita', page.evaluate("localStorage.getItem('miociv-v162-unified-pilot-local')===null"))
        check('nessun errore JavaScript', not report['errors'])
        context.close()
except Exception as error:
    report['failure'] = str(error)
    raise
finally:
    REPORT.parent.mkdir(exist_ok=True)
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8', newline='\n')

print('PASS SAVE-01C.1 file://:', len(report['checks']), 'controlli; Chromium', report['chromium'])
