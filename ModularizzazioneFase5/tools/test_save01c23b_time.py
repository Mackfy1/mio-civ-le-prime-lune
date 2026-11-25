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
    def fresh():
        page.evaluate('MioCivSaveManager.useAsyncAdapter(null);MioCivSaveManager.useBackend(localTimeBackend)')
        game.evaluate('''() => {pause();Math.random=trueRandom;S=baseState('excel');S.speed=0;S.origin.seen=true;
          S.unifiedCatalog=structuredClone(timeCatalog);S.technologyCatalog=structuredClone(timeTech);S.eventLab.enabled=false;
          ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;ui.decisionChainActive=false;
          mainMenuHide();closeModal();MetricsEngine.capture();save(true);renderAll();
          window.rngCount=0;let seed=13579;Math.random=()=>{rngCount++;seed=(seed*16807)%2147483647;return seed/2147483647;};
        }''')
    def track(fail_at=0, delayed=False):
        page.evaluate('''({failAt,delayed}) => {
          window.writes=[];window.releases=[];
          const b=localTimeBackend;
          const write=(k,v)=>{const n=writes.length+1;writes.push(v);if(n===failAt)throw new DOMException('Guasto temporale controllato','QuotaExceededError');b.write(k,v);};
          MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:(k,v)=>delayed?new Promise((yes,no)=>releases.push(()=>{try{write(k,v);yes();}catch(e){no(e);}})):write(k,v)});
        }''',{'failAt':fail_at,'delayed':delayed})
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
    parity=game.evaluate('''async()=>{
      const base=structuredClone(S),backend=SaveManager.backend();let syncWrites=[],seed=241;
      const random=()=>{rngCount++;seed=seed*16807%2147483647;return seed/2147483647;};Math.random=random;rngCount=0;
      SaveManager.useBackend({read:k=>backend.read(k),write(k,v){syncWrites.push(v);backend.write(k,v);}});
      advance(3);const sync=JSON.stringify(S),syncRolls=rngCount;
      S=structuredClone(base);seed=241;rngCount=0;let asyncWrites=[];
      SaveManager.useBackend(backend);SaveManager.useAsyncAdapter({read:k=>backend.read(k),write(k,v){asyncWrites.push(v);backend.write(k,v);}});
      await advanceAsync(3);
      const result={same:JSON.stringify(S)===sync,rolls:rngCount===syncRolls,writes:JSON.stringify(syncWrites)===JSON.stringify(asyncWrites),count:asyncWrites.length,day:S.day};
      SaveManager.useAsyncAdapter(null);return result;
    }''')
    check('parita integrale sync/async su tre albe',parity['same'] and parity['rolls'] and parity['writes'])
    check('cadenza originale: un solo salvataggio finale senza eventi',parity['count']==1 and parity['day']==4)
    fresh();track(delayed=True)
    game.locator('#weekBtn').click()
    check('blocco multialba realmente elaborato prima del save finale',game.evaluate('S.day===8 && Operations.status().busy'))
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
    check('completamento del solo blocco gia elaborato',game.evaluate('S.day===8 && S.speed===0 && ticker===null') and page.evaluate('writes.length===1'))
    fresh();track(delayed=True)
    game.evaluate('setSpeed(5)')
    page.wait_for_function('releases.length===1')
    day=game.evaluate('S.day');page.wait_for_timeout(520)
    check('due intervalli reali durante save senza sovrapposizione',game.evaluate('S.day')==day and page.evaluate('releases.length===1'))
    release_one();settled();page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    page.wait_for_timeout(60)
    check('nessun recupero degli intervalli perduti',game.evaluate('S.day')==day)
    game.evaluate('pause()');page.wait_for_timeout(280)
    check('nessun callback obsoleto dopo pausa',game.evaluate('S.day')==day and game.evaluate('ticker===null'))
    fresh();track()
    game.evaluate('setSpeed(1);setSpeed(5)');page.wait_for_timeout(270);game.evaluate('pause()');settled()
    check('cambio velocita senza timer duplicati',game.evaluate('S.day===2') and page.evaluate('writes.length===1'))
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
    check('commit evento intermedio mantiene il lease',game.evaluate('S.day===2 && !S.pending && Operations.status().busy'))
    game.evaluate('pause()');release_one();page.wait_for_function('releases.length===1')
    check('arresto su evento senza alba successiva',game.evaluate("S.day===2 && S.pending?.eventId==='time-fixture' && S.speed===0"))
    release_one();settled()
    check('ledger unico e cadenza intermedia piu finale',game.evaluate("S.eventLab.ledger['time-fixture'].count===1 && S.pending.eventId==='time-fixture'") and page.evaluate('writes.length===2'))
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
    failed=game.evaluate('({day:S.day,rolls:rngCount,food:S.regions.r1.food})')
    check('errore intermedio ferma il blocco senza save finale',failed['day']==2 and page.evaluate('writes.length===1'))
    check('emergenza conserva la conseguenza elaborata',game.evaluate("JSON.parse(SaveManager.emergency().raw).eventLab.deferred[0].status==='done'"))
    retry()
    check('retry intermedio senza nuova alba o nuovi tiri',game.evaluate('S.day===2 && rngCount')==failed['rolls'] and game.evaluate("S.eventLab.deferred[0].status==='done' && S.regions.r1.food") == failed['food'])
    fresh();track(fail_at=1)
    game.locator('#weekBtn').click();page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    final=game.evaluate('({day:S.day,rolls:rngCount,food:S.regions.r1.food})')
    check('errore finale conserva le sette albe gia elaborate',final['day']==8 and page.evaluate('writes.length===1'))
    retry()
    check('retry finale non riesegue motori',game.evaluate('S.day===8 && rngCount')==final['rolls'] and game.evaluate('S.regions.r1.food')==final['food'])
    fresh()
    game.evaluate("S.eventLab.deferred=[{id:'prior',eventId:'fixture',choiceId:'a',dueDay:2,status:'pending',action:{op:'morale.delta',value:1}}]")
    track(fail_at=2);game.evaluate('() => {window.afterPrior=advanceAsync(1);}')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    snapshot=game.evaluate('JSON.stringify(S)');rolls=game.evaluate('rngCount')
    check('commit precedente confermato non annullato',game.evaluate("S.day===2 && S.eventLab.deferred[0].status==='done' && JSON.parse(SaveManager.readRaw()).eventLab.deferred[0].status==='done'"))
    retry()
    check('recupero dopo commit precedente senza effetti doppi',game.evaluate('rngCount')==rolls and game.evaluate("S.eventLab.deferred.filter(x=>x.status==='done').length===1 && S.day===2"))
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
      MioCivSaveManager.useBackend({read:k=>b.read(k),write(k,v){syncWrites++;b.write(k,v);}});
      MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write(k,v){asyncWrites++;b.write(k,v);}});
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
    check('alba della guida usa il percorso temporale asincrono reale',game.evaluate('S.day===2 && Operations.status().busy') and page.evaluate('releases.length===1'))
    release_one();settled()
    check('resoconto della guida appare soltanto dopo il salvataggio',game.evaluate('ui.workTutorialStep===7 && JSON.parse(SaveManager.readRaw()).day===2'))
    fresh()
    report=game.evaluate("""async()=>{const original=SocialEngine.tick;let calls=0;
      SocialEngine.tick=function(...args){calls++;const result=original.apply(this,args);S.expeditionReports.push({region:'r1',title:'Segnale fixture',data:{survivors:1,crew:1,duration:1}});return result;};
      try{await advanceAsync(7);return {day:S.day,calls,reports:S.expeditionReports.length};}finally{SocialEngine.tick=original;}
    }""")
    check('resoconto apparso durante alba interrompe il blocco',report=={'day':2,'calls':1,'reports':1})
    fresh()
    check('facciate sincrone residue DEV e save restano sincrone',game.evaluate("typeof tick()==='boolean' && typeof save(true)==='boolean' && !Operations.status().busy"))
    check('nessun errore JavaScript',not errors)
    browser.close()
print('PASS SAVE-01C.2.3b:',len(checks),'controlli browser; motori reali, fixture controllate, nessuna campagna')
