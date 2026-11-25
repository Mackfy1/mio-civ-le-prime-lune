#!/usr/bin/env python3
"""SAVE-01B: guasti sintetici minimi sul gestore reale, Chromium e storage nativo.
Non certifica progressione naturale né quota reale del salvataggio dell'utente.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

ROOT = Path(__file__).resolve().parents[1]
KEY = 'miociv-v162-unified-pilot-local'
_, HTML = compile_html()
checks = []


def check(name, condition):
    assert condition, name
    checks.append(name)


# Il solo backend autorizzato contiene le operazioni Storage della partita.
sources = '\n'.join(p.read_text(encoding='utf-8') for p in (ROOT/'src/gioco').rglob('*') if p.is_file())
check('censimento: nessun accesso diretto alla chiave nel Gioco', KEY not in sources)
check('nessuna sostituzione globale di Storage nel prodotto', 'Storage.prototype' not in sources)
shell = (ROOT/'src/05-script.htmlpart').read_text(encoding='utf-8')
outside = shell[:shell.index('window.MioCivSaveManager=')] + shell[shell.index('window.MioCivPortableV4='):]
check('shell: nessuna lettura/scrittura diretta della chiave partita',
      all(x not in outside for x in ['localStorage.getItem(GAME_SAVE_KEY)', 'localStorage.setItem(GAME_SAVE_KEY)',
                                   'localStorage.setItem(gameKey)', 'localStorage.getItem(gameKey)']))

FAULT = """() => {
 const manager=MioCivSaveManager;window.save01bBackend=manager.backend();
 manager.useBackend({read:k=>save01bBackend.read(k),remove:k=>save01bBackend.remove(k),
   write(){throw new DOMException('Quota sintetica SAVE-01B','QuotaExceededError');}});
}"""
RESTORE = 'MioCivSaveManager.useBackend(save01bBackend)'

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context(accept_downloads=True)
    context.route('**/*', lambda r: r.fulfill(body=HTML, content_type='text/html')
                  if r.request.url == 'http://127.0.0.1/save01b' else r.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())

    def ready(recovering=False):
        flag='gameRecovery' if recovering else 'gameReady'
        page.wait_for_function('window.MioCivShell?.status().'+flag+' && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        return page.frame(name='gameFrame')

    def reload(recovering=False):
        page.reload(wait_until='commit')
        return ready(recovering)

    def retry_save():
        game.get_by_role('button', name='Riprova salvataggio', exact=True).click()
        # Il clic avvia retryAsync: blocked viene azzerato prima della scrittura.
        # Il lease resta invece attivo fino a verifica, pubblicazione e ritorno.
        page.wait_for_function('!window.MioCivOperations.status().busy')
        assert not page.evaluate('MioCivSaveManager.status().blocked'), page.evaluate('MioCivSaveManager.status()')

    page.goto('http://127.0.0.1/save01b', wait_until='commit')
    game = ready()
    baseline = game.evaluate('MioCivUnifiedGame.snapshot()')
    check('avvio catalogo canonico invariato', len(baseline['unifiedCatalog']['events']) == 99)
    check('salvataggio ordinario', game.evaluate('S.morale=73;save(true)'))
    game = reload()
    check('caricamento ordinario', game.evaluate('S.morale===73 && !SaveManager.status().blocked'))

    # Effetto differito durante la prima alba: il blocco di sette si arresta subito.
    initial_day=game.evaluate('S.day')
    game.evaluate("""() => {
      S.pending=null;S.expeditionReports=[];S.eventLab.enabled=false;
      S.eventLab.deferred=[{status:'pending',dueDay:S.day+1,eventId:'save01b',choiceId:'test',action:{op:'morale.delta',value:1}}];
      ui.decisionChainActive=false;S.origin.seen=true;save(true);
    }""")
    page.evaluate(FAULT)
    game.evaluate('setSpeed(3);advance(7,true)')
    info = page.evaluate('MioCivSaveManager.status()')
    check('blocco immediato delle albe', game.evaluate('S.day===%d && S.speed===0 && ticker===null' % (initial_day+1)))
    game.evaluate('advance(7);setSpeed(3);tick()')
    check('nessun ulteriore avanzamento durante errore', game.evaluate('S.day===%d && S.speed===0' % (initial_day+1)))
    check('diagnostica originale e ultimo salvataggio', info['blocked'] and info['lastPersistedDay'] == initial_day and
          info['diagnostics'][-1]['name'] == 'QuotaExceededError' and
          info['diagnostics'][-1]['operation'] == 'deferred' and info['diagnostics'][-1]['payloadBytes'] > 0)
    check('avviso persistente visibile', game.locator('#saveRecovery').is_visible())
    with page.expect_download() as downloaded:
        game.get_by_role('button', name='Esporta partita di emergenza', exact=True).click()
    exported = json.loads(Path(downloaded.value.path()).read_text(encoding='utf-8'))
    check('esportazione di emergenza indipendente dallo storage', exported['day'] == initial_day+1 and
          exported['eventLab']['deferred'][0]['status'] == 'done')
    page.evaluate(RESTORE)
    retry_save()
    check('retry pubblica la copia senza rieseguire effetto', game.evaluate(
        'S.morale===JSON.parse(SaveManager.readRaw()).morale && S.eventLab.deferred[0].status==="done" && S.speed===0'))
    morale = game.evaluate('S.morale')
    game.evaluate('EventLab.processDeferred()')
    check('nessuna duplicazione differita', game.evaluate('S.morale') == morale)
    check('rilevazione alba recuperata senza perdita o duplicazioni', game.evaluate(
        'S.metrics.history.filter(x=>x.day===S.day).length===1 && JSON.parse(SaveManager.readRaw()).metrics.history.at(-1).day===S.day'))

    page.evaluate(FAULT)
    game.evaluate('S.regions.r1.wood=25;save(true)')
    check('modifiche dirette distinte dalle transazioni', page.evaluate('MioCivSaveManager.status().recoveryKind') == 'current')
    page.evaluate(RESTORE)
    retry_save()
    check('recupero dello stato RAM senza rollback parziale', game.evaluate('S.regions.r1.wood===25 && JSON.parse(SaveManager.readRaw()).regions.r1.wood===25'))

    game.evaluate('S.save01bCircular=S;save(true)')
    check('errore di serializzazione distinto', page.evaluate('MioCivSaveManager.status().diagnostics.at(-1).category') == 'serialization')
    game.evaluate('delete S.save01bCircular')
    retry_save()
    check('recupero dopo errore di serializzazione', not page.evaluate('MioCivSaveManager.status().blocked'))

    # Fixture dichiarativa minima: dispatcher, commit e risorse sono quelli reali.
    game.evaluate("""() => {
      const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
      e.id='save01b-test';e.title='Fixture persistenza';e.delivery='decision';
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'consumare',label:'Consumare una unità',description:'Solo fixture del test',
        actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];delete e.effects;
      S.unifiedCatalog.events=[e];S.eventLab.ledger={};S.eventLab.enabled=true;
      S.eventLab.lastActivationDay=0;S.pending=null;S.expeditionReports=[];S.regions.r1.wood=20;
      UnifiedCatalog44.clean(S.unifiedCatalog);save(true);
    }""")
    page.evaluate(FAULT)
    check('registrazione fallita distinta da evento assente', game.evaluate(
        "window.save01bTarget={id:'save01b-test'};!EventLab.evaluateNow(null,save01bTarget) && save01bTarget.persistenceError"))
    check('pending non pubblicato prima della scrittura', game.evaluate('!S.pending'))
    pending = page.evaluate('JSON.parse(MioCivSaveManager.emergency().raw).pending')
    check('evento recuperabile senza un secondo tiro', pending and pending['eventId'] == 'save01b-test')
    page.evaluate(RESTORE)
    retry_save()
    check('pending ripristinato dal payload', game.evaluate("S.pending?.eventId==='save01b-test'"))
    check('rinvio dell’intero evento persistito', game.evaluate('SuspendedTrials.suspend()'))
    check('backup accetta decisioni rinviate senza choiceId', game.evaluate(
        '!!window.parent.MioCivPortableV4.checkGame(MioCivUnifiedGame.snapshot()) && S.suspendedTrials[0].choiceId===undefined'))
    game = reload()
    check('caricamento conserva rinvio e ledger', game.evaluate('!SaveManager.status().blocked && S.suspendedTrials.length===1 && !S.pending'))
    game.locator('#menuContinue').click()
    resumed=game.evaluate('SuspendedTrials.resume(0)')
    check('ripresa del rinvio', resumed)
    page.evaluate(FAULT)
    game.locator('[data-choice="0"]').click()
    check('commit fallito preserva RAM e ledger originali', game.evaluate(
        'S.pending!==null && S.regions.r1.wood===20 && SaveManager.status().blocked'))
    with page.expect_download() as downloaded:
        game.get_by_role('button', name='Esporta partita di emergenza', exact=True).click()
    committed = json.loads(Path(downloaded.value.path()).read_text(encoding='utf-8'))
    check('copia transazionale esportabile con consumo unico', committed['regions']['r1']['wood'] == 19 and committed['pending'] is None)
    page.evaluate(RESTORE)
    retry_save()
    check('retry commit una sola volta', game.evaluate('!S.pending && S.regions.r1.wood===19 && S.speed===0'))
    game = reload()
    check('decisione risolta persistente dopo ricarica', game.evaluate('!S.pending && S.regions.r1.wood===19'))

    # Il ripristino usa la shell reale; la guardia viene provata anche prima del reload.
    baseline['day'] = 21
    baseline['morale'] = 66
    check('protezione iframe uscente', game.evaluate("""state => {
      MioCivUnifiedGame.prepareRestore();
      SaveManager.transact([[SaveManager.key,JSON.stringify(state)]]);
      const raw=SaveManager.readRaw();
      window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('beforeunload'));
      document.dispatchEvent(new Event('visibilitychange'));
      return !save(true)&&SaveManager.readRaw()===raw;
    }""", baseline))
    game = reload()
    check('ripristino dello snapshot con catalogo completo', game.evaluate('S.day===21 && S.morale===66 && S.unifiedCatalog.events.length===99'))
    baseline['day'] = 23
    baseline['morale'] = 64
    page.evaluate("""async state => {await MioCivShell.importPortableFile(
      new File([JSON.stringify(state)],'ripristino.json',{type:'application/json'}));} """, baseline)
    game = ready()
    page.wait_for_function("window.MioCivShell?.status().game?.day===23")
    check('ripristino completo dalla shell', game.evaluate('S.day===23 && S.morale===64'))

    # Nessuna nuova partita automatica sopra dati esistenti illeggibili.
    game.evaluate("MioCivUnifiedGame.prepareRestore();SaveManager.transact([[SaveManager.key,'{corrotto']]);")
    game = reload(True)
    check('caricamento non valido in recupero senza sovrascrittura', game.evaluate(
        "S===null && SaveManager.status().loadState==='invalid' && SaveManager.readRaw()==='{corrotto'"))
    with page.expect_download() as downloaded:
        game.get_by_role('button', name='Esporta partita di emergenza', exact=True).click()
    check('esportazione originale illeggibile intatta', Path(downloaded.value.path()).read_text(encoding='utf-8') == '{corrotto')

    # Ripristino da un caricamento in recupero: nessuna baseState intermedia.
    page.evaluate("""async state => {await MioCivShell.importPortableFile(
      new File([JSON.stringify(state)],'recupero.json',{type:'application/json'}));}""", baseline)
    ready()
    page.wait_for_function('window.MioCivShell?.status().game?.day===23')
    check('ripristino da salvataggio illeggibile', page.evaluate('!MioCivSaveManager.status().blocked'))

    check('ripristino fallito: rollback e diagnostica originali', page.evaluate("""() => {
      const manager=MioCivSaveManager,backend=manager.backend(),before=manager.readRaw();let calls=0;
      manager.useBackend({...backend,write(k,v){if(++calls===2)throw new DOMException('Ripristino negato','SecurityError');backend.write(k,v);}});
      try{MioCivPortableV4.transact([[manager.key,before.replace('"morale":64','"morale":63')],['miociv-save01b-test','test']]);}
      catch(error){if(error.name!=='SecurityError')throw error;}
      const info=manager.status(),rolledBack=manager.readRaw()===before;
      manager.useBackend(backend);
      return rolledBack&&info.blocked&&info.diagnostics.at(-1).operation==='restore'&&
        info.diagnostics.at(-1).name==='SecurityError'&&manager.retry();
    }"""))
    check('nessun errore JavaScript', not errors)

    denied_context = browser.new_context()
    denied_html = HTML.replace(b'window.MioCivPortableV4=Object.freeze', b"""
      window.save01bGood=MioCivSaveManager.backend();window.save01bWriteCount=0;
      MioCivSaveManager.useBackend({read(){throw new DOMException('Accesso sintetico negato','SecurityError');},
        write(){window.save01bWriteCount++;},remove(){}});
      window.MioCivPortableV4=Object.freeze""", 1)
    denied_context.route('**/*', lambda r: r.fulfill(body=denied_html, content_type='text/html')
                         if r.request.url == 'http://127.0.0.1/denied' else r.abort())
    denied = denied_context.new_page()
    denied.on('pageerror', lambda e: errors.append(str(e)))
    denied.goto('http://127.0.0.1/denied', wait_until='commit')
    denied.wait_for_function('window.MioCivShell?.status().gameRecovery && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    check('accesso negato al caricamento distinto e nessuna scrittura', denied.evaluate("""() => {
      const info=MioCivSaveManager.status();return info.blocked&&info.loadState==='inaccessible'&&
        info.diagnostics.at(-1).name==='SecurityError'&&save01bWriteCount===0&&
        document.getElementById('gameFrame').contentWindow.MioCivUnifiedGame.snapshot()===null;
    }"""))
    check('nessun errore JavaScript in recupero senza partita', not errors)
    browser.close()

print('PASS SAVE-01B:', len(checks), 'controlli mirati; nessuna simulazione lunga')
