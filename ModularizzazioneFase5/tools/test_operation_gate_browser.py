#!/usr/bin/env python3
"""SAVE-01C.2.2: integrazione effettiva del coordinatore nella build canonica.
Fixture minime e operazioni controllate; nessuna campagna naturale o backend IDB.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

ROOT = Path(__file__).resolve().parents[1]
_, HTML = compile_html()
checks, errors = [], []


def check(name, value):
    assert value, name
    checks.append(name)


check('una sola implementazione del coordinatore incorporata', HTML.count(b'function createOperationGate()') == 1)
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context(accept_downloads=True)
    context.route('**/*', lambda r: r.fulfill(body=HTML, content_type='text/html')
                  if r.request.url == 'http://127.0.0.1/gate' else r.abort())
    page = context.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.goto('http://127.0.0.1/gate', wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady')
    game = page.frame(name='gameFrame')
    game.evaluate("window.gateCatalog={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)}")

    def fresh():
        game.evaluate("""async () => {
          pause();S=baseState('excel');S.speed=0;S.unifiedCatalog=structuredClone(gateCatalog.events);
          S.technologyCatalog=structuredClone(gateCatalog.technologies);S.origin.seen=true;
          ui.decisionChainActive=false;ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;
          mainMenuHide();closeModal();MetricsEngine.capture();await saveAsync(true);renderAll();
        }""")

    def hold():
        page.evaluate("""() => {
          window.gateHeld=MioCivOperations.runAsync('transazione-controllata',lease=>{
            window.gateLease=lease;return new Promise(resolve=>{window.gateRelease=resolve;});
          });
        }""")

    def release():
        page.evaluate('gateRelease(true)')
        page.evaluate('gateHeld')
        check('rilascio della barriera', page.evaluate('!MioCivOperations.status().busy'))

    fresh()
    check('istanza unica condivisa dalla shell e dal Gioco', game.evaluate('Operations===parent.MioCivOperations && !window.MioCivOperations'))
    game.locator('#dayBtn').click()
    page.wait_for_function('!MioCivOperations.status().busy')
    check('avanzamento manuale effettivo e commit autorevole asincrono', game.evaluate('S.day===2 && JSON.parse(SaveManager.readRaw()).day===2 && !Operations.status().busy'))
    fresh()
    game.evaluate('setSpeed(5)')
    hold()
    before = game.evaluate('S.day')
    page.wait_for_timeout(520)  # Supera due intervalli reali del timer ×5.
    check('timer senza sovrapposizioni durante operazione pendente', game.evaluate('S.day') == before)
    game.locator('#dayBtn').click()
    check('clic manuale bloccato durante transazione', game.evaluate('S.day') == before)
    check('ingressi API manuale e alba bloccati', game.evaluate("""(async()=>{return (await advanceAsync(7)===false && await tickAsync()===false);})()"""))
    check('ripresa non accodata durante transazione', game.evaluate('setSpeed(3)===false && S.speed===5'))
    game.locator('#pauseBtn').click()
    check('pausa effettiva senza rilascio anticipato', game.evaluate('S.speed===0 && ticker===null && Operations.status().busy && Operations.status().stopRequested'))
    check('il lease autorizzato rispetta la richiesta di stop', game.evaluate("""(async()=>{return (setSpeed(3,parent.gateLease)===false && await tickAsync(parent.gateLease)===false);})()"""))
    release()
    page.wait_for_timeout(260)
    check('nessun comando respinto accodato né ripresa automatica', game.evaluate('S.day') == before and game.evaluate('S.speed===0'))
    check('ripresa esplicita dopo rilascio', game.evaluate('setSpeed(5);const active=!!ticker&&S.speed===5;pause();active'))
    check('stop non ereditato dalla nuova operazione', page.evaluate("MioCivOperations.runSync('nuova',lease=>!MioCivOperations.shouldStop(lease)).value"))

    fresh()
    game.evaluate("""() => {
      window.gateImportBefore=JSON.stringify(S);window.gateImportRaw=SaveManager.readRaw();
      window.gateLegacyImport=document.getElementById('importFile').onchange({target:{value:'',files:[{
        text:()=>new Promise(resolve=>{window.gateFileReadRelease=resolve;})
      }]}});
    }""")
    hold()
    game.evaluate('gateFileReadRelease(gateImportBefore)')
    game.evaluate('gateLegacyImport')
    check('importazione Gioco ricontrolla la barriera dopo la lettura asincrona', game.evaluate('JSON.stringify(S)===gateImportBefore && SaveManager.readRaw()===gateImportRaw'))
    release()
    check('sandbox DEV legittimo resta isolato nel percorso asincrono', game.evaluate("""async () => {
      const live=S,raw=SaveManager.readRaw(),result=await MioCivEventTestV5.runAsync('governo-fondazione','natural');
      return result.schema==='miociv-event-test/1.0'&&S===live&&SaveManager.readRaw()===raw&&
        !Operations.status().busy&&!SaveManager.status().blocked;
    }"""))


    fresh()
    owned = page.evaluate("""() => MioCivOperations.runAsync('chiamata-interna',async lease=>{
      const g=document.getElementById('gameFrame').contentWindow;
      const before=g.MioCivUnifiedGame.status().day;
      const external=g.MioCivUnifiedGame.tick();
      await g.MioCivUnifiedGame.tickAsync(lease);
      return {external,delta:g.MioCivUnifiedGame.status().day-before,save:await g.MioCivUnifiedGame.flushSnapshotAsync(lease)};
    })""")
    check('lease interno autorizzato e ingresso esterno rifiutato', owned['accepted'] and owned['value']['external'] is False and owned['value']['delta'] == 1 and owned['value']['save'] is True)
    check('lease contraffatto e scaduto respinti', game.evaluate("""async () => {
      const before=S.day;let fake=false,old=false;
      try{await tickAsync({});}catch(e){fake=true;}
      try{await tickAsync(parent.gateLease);}catch(e){old=true;}
      return fake&&old&&S.day===before;
    }"""))

    fresh()
    game.evaluate('showPolicies(false)')
    ration = game.evaluate("[...document.querySelectorAll('[data-ration]')].find(b=>b.dataset.ration!==S.rationPolicy)?.dataset.ration")
    check('direttiva ordinaria presente nel popup', bool(ration))
    for section in game.locator('[data-ration="'+ration+'"]').locator('xpath=ancestor::details').all():
        if section.get_attribute('open') is None:
            section.locator('summary').first.click()
    old_ration = game.evaluate('S.rationPolicy')
    hold()
    game.locator('[data-ration="'+ration+'"]').click()
    check('direttiva non modificata durante transazione', game.evaluate('S.rationPolicy') == old_ration)
    check('parametri e risorse DEV bloccati prima degli effetti', game.evaluate("""(async()=>{return (await applyDeveloperSetupAsync()===false && await applyDevResourceAsync()===false);})()"""))
    check('configurazione, tentativi e albe DEV concorrenti respinti', game.evaluate("""(async()=>{return (await MioCivEventTestV5.advanceAgricultureAsync()===false && (await MioCivEventTestV5.advanceChainAsync()).busy && (await MioCivEventTestV5.openChainDecisionAsync()).busy);})()"""))
    check('sandbox DEV non attivato durante transazione', game.evaluate("""(async()=>{return ((await MioCivEventTestV5.runAsync('governo-fondazione','natural')).busy && !SaveManager.status().blocked);})()"""))
    check('storage e cambio backend concorrenti respinti', game.evaluate("""async () => {
      const raw=SaveManager.readRaw();let isolate=false,restore=false;
      try{SaveManager.isolate();}catch(e){isolate=true;}
      try{await SaveManager.transactAsync([[SaveManager.key,raw]]);}catch(e){restore=true;}
      return isolate&&restore&&!await saveAsync(true)&&SaveManager.readRaw()===raw;
    }"""))
    check('bridge e applicazione catalogo respinti', page.evaluate("""() => {
      const g=document.getElementById('gameFrame').contentWindow,pack=MioCivShell.exportProject();let blocked=false;
      try{g.MioCivUnifiedGame.apply(pack);}catch(e){blocked=true;}
      return blocked&&MioCivShell.sync()===false;
    }"""))
    check('ripristino concorrente respinto prima della lettura', page.evaluate("""async()=>{
      let reads=0;const result=await MioCivShell.importPortableFile({size:2,text(){reads++;return '{}';}});
      return result===false&&reads===0;
    }"""))
    release()

    # Commit canonico reale sotto risolutore asincrono controllato: un solo consumo.
    fresh()
    game.evaluate("""async () => {
      const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
      e.id='gate-test-event';e.title='Fixture coordinatore';e.delivery='decision';
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'consumare',label:'Consumare una unità',description:'Fixture sintetica',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
      S.unifiedCatalog.events=[e];UnifiedCatalog44.clean(S.unifiedCatalog);
      S.eventLab.enabled=true;S.eventLab.lastActivationDay=0;S.eventLab.ledger={};S.regions.r1.wood=20;
      if(!await EventLab.evaluateNowAsync())throw Error('Fixture decisione non attivata');
      modalEvent();window.gateRaw=S.pending;window.gateCommitOriginal=EventLab.commitAsync;
      window.gateDecision=Operations.runAsync('decisione-controllata',lease=>{
        EventLab.commitAsync=(p,i,c)=>new Promise(resolve=>{window.gateFinishDecision=async()=>{
          window.gateMissingLeaseRejected=(await gateCommitOriginal.call(EventLab,p,i,c)).busy===true;
          resolve(gateCommitOriginal.call(EventLab,p,i,c,lease));
        };});
        const ev=EventLab.event(S.pending);
        return UnifiedEventDispatcher.resolveAsync(S.pending,ev,0,ev.choices[0],lease)
          .finally(()=>{EventLab.commitAsync=gateCommitOriginal;});
      });
    }""")
    game.locator('[data-choice="0"]').click()
    check('doppio clic non applica effetti mentre la decisione è pendente', game.evaluate("S.regions.r1.wood===20 && UnifiedEventDispatcher.claims.get(gateRaw)==='running' && Operations.status().busy"))
    check('seconda risoluzione asincrona rifiutata', game.evaluate("UnifiedEventDispatcher.resolveAsync(S.pending,EventLab.event(S.pending),0,EventLab.event(S.pending).choices[0]).then(r=>r.busy)"))
    game.evaluate('gateFinishDecision()')
    outcome = game.evaluate('gateDecision')
    check('nessun possesso implicito ereditato dopo await', game.evaluate('gateMissingLeaseRejected===true'))
    check('commit reale concluso una sola volta', outcome['accepted'] and outcome['value']['committed'] and game.evaluate("!S.pending && S.regions.r1.wood===19 && JSON.parse(SaveManager.readRaw()).regions.r1.wood===19 && S.eventLab.ledger['gate-test-event'].history.length===1"))
    check('claim concluso e barriera rilasciata', game.evaluate("UnifiedEventDispatcher.claims.get(gateRaw)==='done' && !Operations.status().busy"))

    fresh()
    game.evaluate("""async () => {
      const id='scoperta-prime-abitazioni',key='gate-discovery';
      S.eventLab.ledger[id]=EventSchedule59.pending(null,key,S.day);
      S.pending={kind:'registry-discovery',eventId:id,ledgerId:id,occurrenceKey:key};await saveAsync(true);
    }""")
    hold()
    check('conferma scoperta bloccata durante transazione', game.evaluate("""(async()=>{return (await acknowledgeDiscoveryAsync()===false && !!S.pending);})()"""))
    release()
    check('conferma scoperta sincrona e ledger persistente', game.evaluate("""(async()=>{return (await acknowledgeDiscoveryAsync()===true && !S.pending && JSON.parse(SaveManager.readRaw()).eventLab.ledger['scoperta-prime-abitazioni'].status==='done');})()"""))

    fresh()
    game.evaluate("""() => {
      S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{id:TechnologyEngine.progressive.openingIds[0],origin:'atlas',preparationMode:'prepared'}};
    }""")
    before = game.evaluate('S.day')
    check('avanzamento ordinario DEV usa albe reali con lease interno', game.evaluate("""(async()=>{return (await MioCivEventTestV5.advanceAgricultureAsync()===true);})()""") and 1 <= game.evaluate('S.day')-before <= 7)

    fresh()
    experimental = game.evaluate("""async () => {
      S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{id:'conservazione-alimenti-primo-tentativo',origin:'atlas',preparationMode:'prepared'}};
      const e=S.unifiedCatalog.events.find(e=>e.id==='conservazione-alimenti-primo-tentativo');
      const action=e.choices.flatMap(c=>c.actions).find(a=>a.op==='technology.attempt.start');
      const r=TechnologyAttemptEngine.main(S);r.material=100;r.wood=100;S.priorities.artigianato=3;
      const start=TechnologyAttemptEngine.start(S,action.technology,action.method);
      if(!start.ok)return {start};
      const day=S.day,result=await MioCivEventTestV5.advanceChainAsync();return {start,result,delta:S.day-day,persisted:JSON.parse(SaveManager.readRaw()).day===S.day};
    }""")
    check('avanzamento sperimentale DEV con motore e salvataggio originali', experimental['start']['ok'] and experimental['result']['ok'] and experimental['delta'] == 1 and experimental['persisted'])

    fresh()
    bridge = page.evaluate("""() => MioCivOperations.runAsync('bridge-interno',async lease=>{
      const pack=MioCivShell.exportProject();pack.events.events[0].title+=' · fixture gate';
      const applied=await MioCivShell.ingestAsync(pack,lease);
      return {applied,title:document.getElementById('gameFrame').contentWindow.MioCivUnifiedGame.currentProject().events.events[0].title};
    })""")
    check('bridge con lease applica realmente il catalogo', bridge['accepted'] and bridge['value']['applied'] and bridge['value']['title'].endswith('fixture gate'))
    page.evaluate("""() => {window.gateRestore=MioCivShell.importPortableFile({size:2,text:()=>new Promise(resolve=>{window.gateReadRelease=resolve;})});}""")
    check('ripristino mantiene la barriera durante la lettura asincrona', page.evaluate("MioCivOperations.status().busy && MioCivOperations.status().operation==='ripristino-completo'"))
    check('albe bloccate durante preparazione del ripristino', game.evaluate("""(async()=>{return (await tickAsync()===false);})()"""))
    page.evaluate("gateReadRelease('JSON non valido')")
    check('rilascio dopo errore di validazione del ripristino', page.evaluate('gateRestore') is False and page.evaluate('!MioCivOperations.status().busy'))
    check('catalogo ancora di 99 eventi', game.evaluate('S.unifiedCatalog.events.length===99'))
    check('nessun errore JavaScript', not errors)
    browser.close()

print('PASS coordinatore integrato:', len(checks), 'controlli browser; fixture sintetiche minime')
