#!/usr/bin/env python3
"""SAVE-01C.2.3a: fixture controllate sui controllori REALI, nessuna campagna.
Il seam async ritarda/fallisce soltanto le scritture SaveManager, mai Storage globale.
"""
from playwright.sync_api import sync_playwright
from build import compile_html
from browser_operation_wait import OPERATION_WAIT_JS

_, HTML = compile_html()
checks, errors = [], []
def check(name, result):
    assert result, name
    checks.append(name)
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page()
    page.set_default_timeout(10000)
    page.context.add_init_script(OPERATION_WAIT_JS)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.route('**/*', lambda r: r.fulfill(body=HTML, content_type='text/html') if r.request.url=='http://127.0.0.1/async' else r.abort())
    page.goto('http://127.0.0.1/async', wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady')
    game = page.frame(name='gameFrame')
    game.evaluate('window.catalogBefore=structuredClone(S.unifiedCatalog);window.techBefore=structuredClone(S.technologyCatalog)')
    def physical_checkpoint(label):
        import os,json
        if os.environ.get('MIOCIV_SAVE02_FULL')!='1':return
        disk=page.evaluate('async()=>JSON.parse(await MioCivSaveManager.exportPersistedAsync())')
        live=game.evaluate('JSON.parse(JSON.stringify(S))')
        def diff(a,b,p=''):
            if isinstance(a,dict) and isinstance(b,dict):return [q for k in sorted(a.keys()|b.keys()) for q in (diff(a[k],b[k],p+'/'+k) if k in a and k in b else [p+'/'+k])]
            return [] if a==b else [p or '/']
        delta=diff(disk,live)
        print('SAVE02C checkpoint '+json.dumps({'label':label,'differences':delta[:100]}),flush=True)
        assert not delta,label+': '+str(delta[:30])
    def fresh():
        page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        game.evaluate("""async () => {
          pause();S=baseState('excel');S.speed=0;S.origin.seen=true;S.unifiedCatalog=structuredClone(catalogBefore);
          S.technologyCatalog=structuredClone(techBefore);S.activeProjects=[];S.suspendedTrials=[];
          ui.previousSpeed=null;ui.resumeOnClose=false;ui.decisionChainActive=false;ui.reportOpen=false;
          mainMenuHide();closeModal();MetricsEngine.capture();await saveAsync(true);renderAll();
        }""")
    def delay():
        page.evaluate("""() => {
          window.writes=0;window.releases=[];const b=MioCivSaveManager.backend();
          MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:(k,v)=>new Promise((yes,no)=>{
            writes++;releases.push(async ()=>{try{await b.write(k,v);yes();}catch(e){no(e);}});
          })});
        }""")
    def fail():
        page.evaluate("""MioCivSaveManager.useAsyncAdapter({read:async k=>await MioCivSaveManager.backend().read(k),write(){throw new DOMException('Guasto controllato','QuotaExceededError');}})""")
    def release():
        page.wait_for_function('releases.length>0')
        page.evaluate("releases.shift()()")
        page.wait_for_function('!MioCivOperations.status().busy')
    def blocked():
        page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    def retry():
        page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        game.locator('[data-save-retry]').click()
        page.wait_for_function('!MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    def fixture(whole=True):
        game.evaluate("""async whole => {
          const e=structuredClone(catalogBefore.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
          e.id='async-fixture';e.title='Fixture transazione';e.delivery='decision';e.deferrable=true;
          if(!whole)delete e.projectCategory;
          e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
          e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
          e.choices=[{id:'consume',label:'Usare legna',description:'Decisione controllata',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
          S.unifiedCatalog.events=S.unifiedCatalog.events.filter(x=>x.id!==e.id);S.unifiedCatalog.events[0]=e;
          S.regions.r1.wood=20;S.eventLab={enabled:true,ledger:{},deferred:[]};
          S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'async:1',S.day);
          S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'async:1'};
          await saveAsync(true);modalEvent();window.rawDecision=S.pending;
        }""", whole)
    fresh()
    check('catalogo originale 99 eventi', game.evaluate('S.unifiedCatalog.events.length===99'))
    # Commit diretto su copia, nessuna pubblicazione anticipata.
    delay()
    game.evaluate("() => {window.copy=structuredClone(S);copy.morale=71;window.completed=false;window.result=SaveManager.commitAsync(copy).then(v=>{completed=v;return v;});}")
    check('scrittura ritardata senza successo anticipato', game.evaluate('!completed && S.morale!==71 && JSON.parse(SaveManager.readRaw()).morale!==71 && Operations.status().busy'))
    release()
    check('commit attende verifica ma non pubblica autonomamente', game.evaluate('completed && S.morale!==71 && JSON.parse(SaveManager.readRaw()).morale===71'))
    fresh()
    page.evaluate("""() => {
      const b=MioCivSaveManager.backend();window.verifyRelease=null;
      MioCivSaveManager.useAsyncAdapter({write:async (k,v)=>await b.write(k,v),read:k=>new Promise(yes=>{verifyRelease=async ()=>yes(await b.read(k));})});
    }""")
    game.evaluate("() => {window.verifyDone=false;window.verifyCommit=SaveManager.commitAsync(structuredClone(S)).then(v=>verifyDone=v);}")
    check('verifica ritardata mantiene operazione pendente', game.evaluate('!verifyDone && Operations.status().busy'))
    page.wait_for_function('typeof window.verifyRelease==="function"')
    page.evaluate('verifyRelease()');page.wait_for_function('!MioCivOperations.status().busy')
    check('successo soltanto dopo rilettura verificata', game.evaluate('verifyDone'))
    fresh()
    # Registrazione reale EventLab, con l'intero catalogo (requisiti fixture deterministici).
    game.evaluate("""async () => {
      window.e=structuredClone(S.unifiedCatalog.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
      e.id='registration-fixture';e.delivery='decision';e.conditions=[];e.choices=[{id:'a',label:'a',description:'a',actions:[{op:'morale.delta',value:1}]}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      S.unifiedCatalog.events[0]=e;S.eventLab.lastActivationDay=0;await saveAsync(true);window.registerTrace={id:e.id};
    }""")
    delay()
    game.evaluate('() => {window.registration=EventLab.evaluateNowAsync(null,registerTrace);}')
    check('evento non pubblicato prima della scrittura', game.evaluate('!S.pending && !S.eventLab.ledger[e.id]'))
    release()
    check('registrazione effettiva unica e persistita', game.evaluate("registration.then(v=>v && S.pending.eventId===e.id && S.eventLab.ledger[e.id].count===1 && JSON.parse(SaveManager.readRaw()).pending.eventId===e.id)"))
    check('seconda registrazione non duplicata', game.evaluate('EventLab.evaluateNowAsync(null,registerTrace).then(v=>!v && S.eventLab.ledger[e.id].count===1)'))
    fresh()
    game.evaluate("""(async()=>{S.eventLab.deferred=[{id:'d1',eventId:'fixture',choiceId:'x',dueDay:S.day,status:'pending',action:{op:'morale.delta',value:2}}];window.oldMorale=S.morale;return await saveAsync(true)
})()""")
    fail()
    game.evaluate('() => {window.deferredResult=EventLab.processDeferredAsync();}')
    blocked()
    check('differito fallito non pubblicato, candidato recuperabile', game.evaluate("S.morale===oldMorale && S.eventLab.deferred[0].status==='pending' && JSON.parse(SaveManager.emergency().raw).morale===oldMorale+2"))
    retry()
    check('retry differito senza doppio effetto', game.evaluate("""(async()=>{return (S.morale===oldMorale+2 && S.eventLab.deferred[0].status==='done' && (await EventLab.processDeferredAsync()).done===0);})()"""))
    fresh();fixture();game.evaluate('ui.previousSpeed=5');delay()
    game.locator('[data-choice="0"]').click()
    check('decisione con costo: copia non pubblicata e claim attivo', game.evaluate("S.pending===rawDecision && S.regions.r1.wood===20 && UnifiedEventDispatcher.claims.get(rawDecision)==='running' && Operations.status().busy"))
    game.locator('[data-choice="0"]').click()
    check('doppio clic e concorrenti non accodati', page.evaluate('writes===1') and game.evaluate("""(async()=>{return (await advanceAsync(1)===false);})()"""))
    game.evaluate('pause()')
    check('pausa durante attesa mantiene il lease', game.evaluate('Operations.status().busy && Operations.status().stopRequested && S.speed===0'))
    release()
    check('costo e ledger esattamente una volta; niente ripresa', game.evaluate("!S.pending && S.regions.r1.wood===19 && S.eventLab.ledger['async-fixture'].history.length===1 && UnifiedEventDispatcher.claims.get(rawDecision)==='done' && S.speed===0 && ticker===null"))
    fresh();fixture();fail()
    game.locator('[data-choice="0"]').click();blocked()
    check('decisione fallita mantiene popup, stato e claim protettivo', game.evaluate("S.pending===rawDecision && S.regions.r1.wood===20 && UnifiedEventDispatcher.claims.get(rawDecision)==='uncertain' && !document.getElementById('overlay').hidden"))
    check('emergenza contiene costo unico e ledger concluso', game.evaluate("JSON.parse(SaveManager.emergency().raw).regions.r1.wood===19 && JSON.parse(SaveManager.emergency().raw).eventLab.ledger['async-fixture'].status==='done'"))
    delay();game.locator('[data-save-retry]').click()
    check('candidata resta esportabile durante un retry ritardato', page.evaluate("MioCivSaveManager.status().recoverable && JSON.parse(MioCivSaveManager.emergency().raw).regions.r1.wood===19"))
    release()
    check('retry della decisione senza rieseguire il motore', game.evaluate("!S.pending && S.regions.r1.wood===19 && S.eventLab.ledger['async-fixture'].history.length===1 && S.speed===0"))
    fresh()
    game.evaluate("""(async()=>{S.eventLab.ledger['scoperta-prime-abitazioni']=EventSchedule59.pending(null,'ack1',S.day);S.pending={kind:'registry-discovery',eventId:'scoperta-prime-abitazioni',ledgerId:'scoperta-prime-abitazioni',occurrenceKey:'ack1'};await saveAsync(true);return modalEvent()
})()""")
    delay();game.locator('[data-ack-discovery]').click()
    check('conferma scoperta non chiusa prematuramente', game.evaluate('!!S.pending && !document.getElementById("overlay").hidden'))
    release()
    check('conferma scoperta persistita', game.evaluate("!S.pending && JSON.parse(SaveManager.readRaw()).eventLab.ledger['scoperta-prime-abitazioni'].status==='done'"))
    fresh();fixture();delay()
    game.locator('[data-trial-defer]').click()
    check('rinvio non pubblicato durante attesa', game.evaluate('!!S.pending && S.suspendedTrials.length===0'))
    release()
    check('rinvio completo senza costo né scelta', game.evaluate("!S.pending && S.suspendedTrials.length===1 && !Object.hasOwn(S.suspendedTrials[0],'choiceId') && S.regions.r1.wood===20"))
    game.evaluate("ProjectCenter.show('suspended')");delay()
    game.locator('[data-project-resume]').click()
    check('ripresa mantiene promemoria fino al commit', game.evaluate('!S.pending && S.suspendedTrials.length===1'))
    release()
    check('ripresa riapre tutte le opzioni', game.evaluate('S.pending.resumingSuspended && S.suspendedTrials.length===1 && EventLab.event(S.pending).choices.length===1'))
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    game.evaluate('SuspendedTrials.suspendAsync()')
    game.evaluate("ProjectCenter.show('suspended')");delay()
    game.locator('[data-project-abandon]').click()
    check('abbandono non rimuove prima della scrittura', game.evaluate('S.suspendedTrials.length===1'))
    release()
    check('abbandono senza scoperta o consumo', game.evaluate("!S.pending && S.suspendedTrials.length===0 && S.regions.r1.wood===20 && S.projectResults.at(-1).status==='abandoned' && S.eventLab.ledger['async-fixture'].status==='done' && S.eventLab.ledger['async-fixture'].delivery==='abandoned'"))
    fresh();fixture(False)
    game.evaluate("""(async()=>{return (await SuspendedTrials.suspendAsync(0));})()""");fail()
    game.evaluate('() => {window.singleResume=SuspendedTrials.resumeAsync(0);}')
    blocked()
    check('ripresa singola fallita conserva stato e promemoria', game.evaluate('!S.pending && S.suspendedTrials.length===1 && S.regions.r1.wood===20'))
    retry()
    check('retry singola ripresa recupera costo e rimozione insieme', game.evaluate("!S.pending && S.suspendedTrials.length===0 && S.regions.r1.wood===19 && S.eventLab.ledger['async-fixture'].history.length===1"))
    fresh();fixture()
    game.evaluate("""(async()=>{S.activeProjects=[structuredClone(S.pending)];S.pending=null;await saveAsync(true);return ProjectCenter.show()
})()""");delay()
    game.locator('[data-project-open]').click()
    check('apertura progetto attende scrittura', game.evaluate('!S.pending && S.activeProjects.length===1'))
    release()
    check('progetto aperto e persistito', game.evaluate('S.pending.projectActive && JSON.parse(SaveManager.readRaw()).pending.projectActive'))
    # Risolutore sociale reale e seconda decisione, senza avanzamento temporale.
    fresh()
    game.evaluate("""(async()=>{S.pending={kind:'social',eventId:'first-voice'};await saveAsync(true);modalEvent();return window.nativeBefore=JSON.stringify(S.social)
})()""")
    delay();game.locator('[data-choice="0"]').click()
    check('risolutore nativo lavora sulla copia durante attesa', game.evaluate("S.pending.eventId==='first-voice' && JSON.stringify(S.social)===nativeBefore"))
    release()
    check('decisione consecutiva senza avanzamento alba', game.evaluate("S.day===1 && S.pending?.eventId==='institution-selection' && JSON.parse(SaveManager.readRaw()).pending.eventId==='institution-selection'"))
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    game.locator('[data-choice="0"]').click()
    page.wait_for_function('!MioCivOperations.status().busy')
    check('riconoscimento nativo completato', game.evaluate('!S.pending && !!S.social.formative.institutionSelection'))
    fresh()
    game.evaluate("""(async()=>{S.pending={kind:'social',eventId:'first-voice'};await saveAsync(true);modalEvent();return window.nativeSocial=JSON.stringify(S.social)
})()""")
    fail();game.locator('[data-choice="0"]').click();blocked()
    check('fallimento nativo non pubblica istituzione o seconda decisione', game.evaluate("S.pending.eventId==='first-voice' && JSON.stringify(S.social)===nativeSocial"))
    retry()
    check('recupero nativo pubblica direttamente la decisione consecutiva', game.evaluate("S.pending.eventId==='institution-selection' && !!S.social.institution && S.day===1"))
    fresh();fixture()
    game.evaluate("""(async()=>{S.unifiedCatalog.events.find(e=>e.id==='async-fixture').id='semi-dimenticati';S.unifiedCatalog.events.find(e=>e.id==='semi-dimenticati').choices[0].id='sperimentare';S.eventLab.ledger['semi-dimenticati']=S.eventLab.ledger['async-fixture'];delete S.eventLab.ledger['async-fixture'];S.pending.eventId='semi-dimenticati';S.pending.ledgerId='semi-dimenticati';await saveAsync(true);return modalEvent()
})()""")
    # Il primo commit riesce e il secondo fallisce: il recupero non ripete il costo.
    page.evaluate("""() => {const b=MioCivSaveManager.backend();window.multiWrites=0;
      MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),async write(k,v){if(++multiWrites===2)throw new Error('Seconda scrittura interrotta');await b.write(k,v);}});
    }""")
    game.locator('[data-choice="0"]').click();blocked()
    check('seconda fase fallita conserva il primo commit riuscito', game.evaluate("!S.pending && S.regions.r1.wood===19 && S.eventLab.ledger['semi-dimenticati'].history.length===1"))
    physical_checkpoint('primo commit conservato dopo errore')
    retry()
    check('retry seconda fase non ripete scelta o costo e conserva prompt semina', game.evaluate("!S.pending && S.regions.r1.wood===19 && S.sowingEventPrompt.amount===2 && S.eventLab.ledger['semi-dimenticati'].history.length===1"))
    physical_checkpoint('retry seconda fase evento')
    fresh()
    game.evaluate("""(async()=>{S.pending={kind:'social',eventId:'stock-first-memory'};await saveAsync(true);return modalEvent()
})()""")
    game.locator('[data-choice="0"]').click();page.wait_for_function('!MioCivOperations.status().busy')
    check('tutorial scorte apre Politiche dopo il commit', game.evaluate("!S.pending && ui.policiesGuided && JSON.parse(SaveManager.readRaw()).stockTradition.originDone"))
    fresh();fixture()
    check('callback JS attende il commit del click prima delle asserzioni storiche', game.evaluate("""async()=>{document.querySelector('[data-choice]').click();await waitForMioCivOperation();return !S.pending && S.regions.r1.wood===19 && await saveAsync(true);}"""))
    fresh()
    check('tick e save residui restano sincroni esclusivamente in RAM isolata', game.evaluate("()=>{const live=S,ram=SaveManager.isolate();try{S=structuredClone(live);return typeof tick().then==='undefined' && typeof save(true)==='boolean' && S.day===2;}finally{S=live;ram.close();}}"))
    check('nessun errore JavaScript', not errors)
    browser.close()
print('PASS SAVE-01C.2.3a browser:', len(checks), 'controlli; fixture controllate, storage locale reale; nessuna campagna naturale')
