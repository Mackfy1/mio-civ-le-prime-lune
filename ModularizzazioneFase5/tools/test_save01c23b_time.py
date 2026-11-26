"""SAVE-01C.2.3b: ciclo e controllori reali; fixture brevi, nessuna campagna."""
import json
from playwright.sync_api import sync_playwright
from build import compile_html
from browser_operation_wait import OPERATION_WAIT_JS
_, HTML=compile_html()
checks=[];errors=[]
def check(name,value):
    assert value,name
    checks.append(name)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context()
    context.add_init_script(OPERATION_WAIT_JS)
    context.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html') if r.request.url=='http://127.0.0.1/time' else r.abort())
    page=context.new_page();page.set_default_timeout(10000)
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/time',wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady')
    game=page.frame(name='gameFrame')
    game.evaluate('window.timeCatalog=structuredClone(S.unifiedCatalog);window.timeTech=structuredClone(S.technologyCatalog);window.trueRandom=Math.random')
    page.evaluate('window.localTimeBackend=MioCivSaveManager.backend()')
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
        page.evaluate("""(async()=>{MioCivSaveManager.useAsyncAdapter(null);return MioCivSaveManager.useAsyncAdapter(localTimeBackend)
})()""")
        game.evaluate("""async () => {pause();Math.random=trueRandom;S=baseState('excel');S.speed=0;S.origin.seen=true;
          S.unifiedCatalog=structuredClone(timeCatalog);S.technologyCatalog=structuredClone(timeTech);S.eventLab.enabled=false;
          ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;ui.decisionChainActive=false;
          mainMenuHide();closeModal();MetricsEngine.capture();await saveAsync(true);renderAll();
          window.rngCount=0;let seed=13579;Math.random=()=>{rngCount++;seed=(seed*16807)%2147483647;return seed/2147483647;};
        }""")
    def track(fail_at=0, delayed=False):
        page.evaluate("""({failAt,delayed}) => {
          window.writes=[];window.releases=[];
          const b=localTimeBackend;
          const write=async (k,v)=>{const n=writes.length+1;writes.push(v);if(n===failAt)throw new DOMException('Guasto temporale controllato','QuotaExceededError');await b.write(k,v);};
          MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async (k,v)=>delayed?new Promise((yes,no)=>releases.push(async ()=>{try{await write(k,v);yes();}catch(e){no(e);}})):await write(k,v)});
        }""",{'failAt':fail_at,'delayed':delayed})
    def release_one():page.evaluate('releases.shift()()')
    def settled():page.wait_for_function('!MioCivOperations.status().busy')
    def retry():
        page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        game.locator('[data-save-retry]').click()
        page.wait_for_function('!MioCivOperations.status().busy && !MioCivSaveManager.status().blocked')
    fresh()
    check('catalogo canonico integro',game.evaluate('S.unifiedCatalog.events.length===99'))
    game.locator('#dayBtn').click();settled()
    check('clic singola alba effettiva con salvataggio finale',game.evaluate('S.day===2 && JSON.parse(SaveManager.readRaw()).day===2'))
    fresh()
    # Stessi motori, stessi valori casuali, cadenza e payload delle scritture.
    parity=game.evaluate("""async()=>{
      const base=structuredClone(S),backend=SaveManager.backend(),random=Math.random;
      let seed=241;const seeded=()=>{rngCount++;seed=seed*16807%2147483647;return seed/2147483647;};Math.random=seeded;rngCount=0;
      const ram=SaveManager.isolate();let sync,syncRolls,syncWrites;
      try{S=structuredClone(base);advance(3);sync=JSON.stringify(S);syncRolls=rngCount;syncWrites=ram.writes();}finally{ram.close();S=structuredClone(base);}
      seed=241;rngCount=0;const revision=backend.status().session.revision;let asyncWrites=[];
      SaveManager.useAsyncAdapter({read:k=>backend.read(k),async write(k,v){asyncWrites.push(v);await backend.write(k,v);}});
      await advanceAsync(3);
      const result={same:JSON.stringify(S)===sync,rolls:rngCount===syncRolls,writes:asyncWrites.at(-1)===sync,count:asyncWrites.length,revisionDelta:backend.status().session.revision-revision,syncWrites,day:S.day};
      SaveManager.useAsyncAdapter(null);Math.random=random;return result;
    }""")
    check('parita integrale RAM sync/IDB async su tre albe',parity['same'] and parity['rolls'] and parity['writes'])
    check('tre commit per alba, nessun salvataggio finale duplicato',parity['count']==3 and parity['revisionDelta']==3 and parity['syncWrites']==1 and parity['day']==4)
    fresh();track(delayed=True)
    game.locator('#weekBtn').click()
    page.wait_for_function('releases.length===1')
    check('alba candidata non pubblicata prima del commit',game.evaluate('S.day===1 && Operations.status().busy'))
    before=game.evaluate('S.day')
    game.locator('#weekBtn').click()
    check('doppio clic respinto senza altre albe',game.evaluate('S.day')==before and page.evaluate('releases.length===1'))
    priority=game.locator('[data-p="caccia"]');original=game.evaluate('S.priorities.caccia')
    priority.select_option('4')
    check('direttiva concorrente rifiutata e controllo riconciliato',game.evaluate('S.priorities.caccia')==original and priority.input_value()==str(original))
    game.evaluate('ui.previousSpeed=5;ui.resumeOnClose=true')
    game.locator('#pauseBtn').click()
    check('pausa disponibile con lease ancora attivo',game.evaluate('S.speed===0 && Operations.status().busy && Operations.status().stopRequested && ui.previousSpeed===null && !ui.resumeOnClose'))
    release_one();settled()
    check('completamento del solo blocco gia elaborato',game.evaluate('S.day===2 && S.speed===0 && ticker===null') and page.evaluate('writes.length===1'))
    fresh();track(delayed=True)
    game.evaluate('setSpeed(5)')
    page.wait_for_function('releases.length===1')
    day=game.evaluate('S.day');page.wait_for_timeout(520)
    check('due intervalli reali durante save senza sovrapposizione',game.evaluate('S.day')==day and page.evaluate('releases.length===1'))
    release_one();settled();day=game.evaluate('S.day');page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    page.wait_for_timeout(60)
    check('nessun recupero degli intervalli perduti',game.evaluate('S.day')==day)
    game.evaluate('pause()');page.wait_for_timeout(280)
    check('nessun callback obsoleto dopo pausa',game.evaluate('S.day')==day and game.evaluate('ticker===null'))
    # Il tempo reale del primo tick non è un limite di 270 ms: il runner può
    # essere lento, oppure eseguire un secondo timer prima del comando di pausa.
    # Bloccare il primo commit rende osservabili entrambi i timer senza race.
    fresh();track(delayed=True)
    generation=game.evaluate("""()=>{
      setSpeed(1);const slow={generation:autoGeneration,timer:ticker};
      setSpeed(5);return {slow,fast:{generation:autoGeneration,timer:ticker}};
    }""")
    check('cambio velocita invalida la generazione precedente',
          generation['fast']['generation']==generation['slow']['generation']+1 and generation['slow']['timer']!=generation['fast']['timer'])
    page.wait_for_function('releases.length===1')
    # Attendere oltre la scadenza del vecchio timer x1 mentre il primo commit
    # x5 è bloccato: nessuna seconda alba può essere avviata.
    page.wait_for_timeout(1200)
    check('timer sostituito non produce albe concorrenti',
          game.evaluate('S.day===1 && Operations.status().busy') and page.evaluate('writes.length===0 && releases.length===1'))
    game.locator('#pauseBtn').click()
    check('pausa ferma il timer e richiede arresto del lease',
          game.evaluate('S.speed===0 && ticker===null && Operations.status().stopRequested'))
    release_one()
    page.wait_for_function('!MioCivOperations.status().busy || releases.length>0')
    check('pausa durante commit richiede seconda scrittura della stessa alba',
          page.evaluate('writes.length===1 && releases.length===1 && MioCivOperations.status().busy') and game.evaluate('S.day===2 && S.speed===0'))
    release_one();settled()
    page.wait_for_timeout(1150)
    result={'day':game.evaluate('S.day'),'writes':page.evaluate('writes.length'),
            'pending':page.evaluate('releases.length'),'timer':game.evaluate('ticker'),
            'speed':game.evaluate('S.speed')}
    payloads=page.evaluate('writes.map(x=>JSON.parse(x))')
    first,second=payloads
    check('secondo commit modifica esclusivamente la velocita',
          first['day']==second['day']==2 and first['speed']==5 and second['speed']==0 and dict(first,speed=0)==second)
    disk=page.evaluate('async()=>JSON.parse(await MioCivSaveManager.exportPersistedAsync())')
    check('pausa persistita integralmente e coordinatore libero',
          disk==second and disk==game.evaluate('JSON.parse(JSON.stringify(S))') and not page.evaluate('MioCivOperations.status().busy'))
    print('SAVE02D speed-switch '+json.dumps(dict(result,payload_delta={'speed':[5,0]})),flush=True)
    check('cambio velocita senza timer duplicati',
          result=={'day':2,'writes':2,'pending':0,'timer':None,'speed':0})
    fresh()
    game.evaluate('''() => {
      const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
      e.id='time-fixture';e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:2,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'wait',label:'Attendere',description:'Fixture',actions:[]}];
      S.unifiedCatalog.events[0]=e;S.eventLab.enabled=true;
    }''')
    track(delayed=True)
    game.evaluate('() => {window.eventAdvance=advanceAsync(7);}')
    page.wait_for_function('releases.length===1')
    check('commit evento mantiene alba e decisione sulla candidata',game.evaluate('S.day===1 && !S.pending && Operations.status().busy'))
    game.evaluate('pause()');release_one();settled()
    check('arresto su evento senza alba successiva',game.evaluate("S.day===2 && S.pending?.eventId==='time-fixture' && S.speed===0"))
    check('ledger unico e singolo commit atomico dell’alba',game.evaluate("S.eventLab.ledger['time-fixture'].count===1 && S.pending.eventId==='time-fixture'") and page.evaluate('writes.length===1'))
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    game.locator('[data-choice="0"]').click();settled()
    check('risoluzione narrativa dopo pausa non riavvia il tempo',game.evaluate('!S.pending && S.speed===0 && ticker===null'))
    fresh()
    game.evaluate('''() => {
      const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
      e.id='time-fixture';e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:2,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'wait',label:'Attendere',description:'Fixture',actions:[]}];
      S.unifiedCatalog.events[0]=e;S.eventLab.enabled=true;
    }''')
    track()
    game.evaluate('setSpeed(5)')
    game.wait_for_selector('[data-choice="0"]')
    check('pausa narrativa interna conserva la velocita precedente',game.evaluate('S.speed===0 && ui.previousSpeed===5 && !Operations.status().busy'))
    game.locator('[data-choice="0"]').click();settled()
    check('decisione riprende un solo timer alla velocita precedente',game.evaluate('!S.pending && S.speed===5 && ticker!==null'))
    game.evaluate('pause()')
    fresh()
    game.evaluate("S.expeditionReports=[{region:'r1',title:'Resoconto fixture',data:{survivors:1,crew:1,duration:1}}]")
    day=game.evaluate('S.day');game.evaluate('advanceAsync(7)')
    check('resoconto pendente impedisce nuove albe',game.evaluate('S.day')==day)
    fresh()
    game.evaluate("S.eventLab.deferred=[{id:'time-deferred',eventId:'fixture',choiceId:'a',dueDay:2,status:'pending',action:{op:'morale.delta',value:1}}]")
    track(fail_at=1)
    game.evaluate('() => {window.failedAdvance=advanceAsync(7);}')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    failed=game.evaluate('({day:S.day,rolls:rngCount,food:JSON.parse(SaveManager.emergency().raw).regions.r1.food})')
    check('errore intermedio ferma il blocco senza save finale',failed['day']==1 and page.evaluate('writes.length===1'))
    check('emergenza conserva la conseguenza elaborata',game.evaluate("JSON.parse(SaveManager.emergency().raw).eventLab.deferred[0].status==='done'"))
    retry()
    check('retry intermedio senza nuova alba o nuovi tiri',game.evaluate('S.day===2 && rngCount')==failed['rolls'] and game.evaluate("S.eventLab.deferred[0].status==='done' && S.regions.r1.food") == failed['food'])
    fresh();track(fail_at=1)
    game.locator('#weekBtn').click();page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    final=game.evaluate('({day:S.day,rolls:rngCount,food:JSON.parse(SaveManager.emergency().raw).regions.r1.food})')
    check('errore sulla prima alba ferma il blocco senza pubblicazione',final['day']==1 and page.evaluate('writes.length===1'))
    retry()
    check('retry finale non riesegue motori',game.evaluate('S.day===2 && rngCount')==final['rolls'] and game.evaluate('S.regions.r1.food')==final['food'])
    fresh()
    game.evaluate("S.eventLab.deferred=[{id:'prior',eventId:'fixture',choiceId:'a',dueDay:2,status:'pending',action:{op:'morale.delta',value:1}}]")
    track(fail_at=2);game.evaluate('() => {window.afterPrior=advanceAsync(2);}')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    snapshot=game.evaluate('JSON.stringify(S)');rolls=game.evaluate('rngCount')
    check('commit precedente confermato non annullato',game.evaluate("S.day===2 && S.eventLab.deferred[0].status==='done' && JSON.parse(SaveManager.readRaw()).eventLab.deferred[0].status==='done'"))
    physical_checkpoint('primo commit conservato dopo errore')
    retry()
    check('recupero dopo commit precedente senza effetti doppi',game.evaluate('rngCount')==rolls and game.evaluate("S.eventLab.deferred.filter(x=>x.status==='done').length===1 && S.day===3"))
    physical_checkpoint('retry dopo secondo commit')
    fresh();track(delayed=True)
    old=game.evaluate('S.priorities.caccia');game.locator('[data-p="caccia"]').select_option('4')
    check('direttiva reale prepara copia non pubblicata',game.evaluate('S.priorities.caccia')==old and game.evaluate('Operations.status().busy'))
    release_one();settled()
    check('direttiva reale pubblicata dopo conferma',game.evaluate('S.priorities.caccia===4 && JSON.parse(SaveManager.readRaw()).priorities.caccia===4'))
    fresh();track(fail_at=1);old=game.evaluate('S.priorities.caccia');game.locator('[data-p="caccia"]').select_option('4')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('direttiva fallita conserva stato precedente e controllo coerente',game.evaluate('S.priorities.caccia')==old and game.locator('[data-p="caccia"]').input_value()==str(old))
    retry()
    check('retry direttiva recupera la sola candidata',game.evaluate('S.priorities.caccia===4 && S.day===1'))
    fresh()
    game.evaluate("showUnifiedDirective('costruzione')")
    fields=game.locator('[data-internal-section]')
    check('controlli reali di costruzione presenti',fields.count()>0)
    control=fields.first
    for d in control.locator('xpath=ancestor::details').all():
        if d.get_attribute('open') is None:d.locator('summary').first.click()
    chosen='2' if control.input_value()!='2' else '1'
    game.evaluate('window.beforeDirective=JSON.stringify(S)')
    page.evaluate("""() => {window.syncWrites=0;window.asyncWrites=0;const b=localTimeBackend;
      MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),async write(k,v){syncWrites++;await b.write(k,v);}});
      MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),async write(k,v){asyncWrites++;await b.write(k,v);}});
    }""")
    control.select_option(chosen);settled()
    check('costruzione usa soltanto il backend asincrono senza scritture indirette',page.evaluate('syncWrites===0 && asyncWrites===1') and game.evaluate('JSON.stringify(S)!==beforeDirective'))
    local=game.locator('[data-internal-section][data-internal-region]').first
    check('controllo edilizio regionale presente',local.count()>0)
    for d in local.locator('xpath=ancestor::details').all():
        if d.get_attribute('open') is None:d.locator('summary').first.click()
    local.select_option('2' if local.input_value()!='2' else '1');settled()
    check('direttiva regionale asincrona senza save sincroni nascosti',page.evaluate('syncWrites===0 && asyncWrites===2'))
    fresh();track(delayed=True)
    game.evaluate('WorkTutorial.show(6)')
    game.locator('[data-work-tutorial="observe"]').click()
    page.wait_for_function('releases.length===1')
    check('alba della guida usa il percorso temporale asincrono reale senza pubblicazione anticipata',game.evaluate('S.day===1 && Operations.status().busy') and page.evaluate('releases.length===1'))
    release_one();settled()
    check('resoconto della guida appare soltanto dopo il salvataggio',game.evaluate('ui.workTutorialStep===7 && JSON.parse(SaveManager.readRaw()).day===2'))
    fresh()
    report=game.evaluate("""async()=>{const original=SocialEngine.tick;let calls=0;
      SocialEngine.tick=function(...args){calls++;const result=original.apply(this,args);S.expeditionReports.push({region:'r1',title:'Segnale fixture',data:{survivors:1,crew:1,duration:1}});return result;};
      try{await advanceAsync(7);return {day:S.day,calls,reports:S.expeditionReports.length};}finally{SocialEngine.tick=original;}
    }""")
    check('resoconto apparso durante alba interrompe il blocco',report=={'day':2,'calls':1,'reports':1})
    fresh()
    check('facciate sincrone residue DEV e save restano sincrone',game.evaluate("()=>{const live=S,ram=SaveManager.isolate();try{S=structuredClone(live);return typeof tick()==='boolean' && typeof save(true)==='boolean' && !Operations.status().busy;}finally{S=live;ram.close();}}"))
    check('nessun errore JavaScript',not errors)
    browser.close()
print('PASS SAVE-01C.2.3b:',len(checks),'controlli browser; motori reali, fixture controllate, nessuna campagna')
