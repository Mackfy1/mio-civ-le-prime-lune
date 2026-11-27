"""RICERCA-03 C: popup tecnologici, coda, IndexedDB e vista giocatore; fixture mirate."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_, html=compile_html()
checks=[];errors=[]
def check(name, result):
    assert result,name
    checks.append(name);print('PASS',name,flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':1440,'height':1000});page.set_default_timeout(15000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.url.startswith('http://127.0.0.1/') else r.abort())
    def ready():
        page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        return page.frame(name='gameFrame')
    page.goto('http://127.0.0.1/ricerca-c',wait_until='commit');g=ready()
    def idle():g.wait_for_function('!Operations.status().busy')
    def persisted():return page.evaluate('MioCivSaveManager.exportPersistedAsync().then(JSON.parse)')
    g.evaluate('''async()=>{window.canonicalEvents=structuredClone(S.unifiedCatalog);window.canonicalTech=structuredClone(S.technologyCatalog);window.freshC=async()=>{pause();S=baseState('excel');S.speed=0;S.unifiedCatalog=structuredClone(canonicalEvents);S.technologyCatalog=structuredClone(canonicalTech);S=normalizeSave(S);S.origin.seen=true;S.origin.activated=true;ui.decisionChainActive=false;ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;ui.modal=null;mainMenuHide();closeModal();S.day=5;await saveAsync(true);renderAll();};await freshC();}''')
    check('catalogo invariato e IndexedDB autorevole',g.evaluate('S.unifiedCatalog.events.length===99&&S.technologyCatalog.technologies.length===71&&SaveManager.status().backend==="indexedDB"'))
    check('sette cronache tecnologiche, nessun avviso gestionale',g.evaluate('''()=>{const ids=S.unifiedCatalog.events.filter(e=>EventLab.technologyNotice(e)).map(e=>e.id).sort();return JSON.stringify(ids)===JSON.stringify(['sale-tracce-acqua','sale-sapore-nuovo','salatura-osservazione',...TechnologyEngine.progressive.noticeIds].sort())&&!EventLab.technologyNotice({delivery:'chronicle',conditions:[{op:'state.check',param:'civ.popolazione'}]});}'''))
    g.evaluate('''async()=>{const P=TechnologyEngine.progressive,id='prime-abitazioni';TechnologyEngine.unlockExperiment(id);P.ensure(id).milestones[P.noticeIds[0]]={status:'ready',day:S.day};TechnologyEngine.discover('forni');TechnologyEngine.discover('ceramica');await saveAsync(true);const result=await EventLab.evaluateNowAsync();if(!result)throw Error('Nessun evento');modalEvent();}''')
    check('tre annunci attivati nella stessa alba',g.evaluate('''()=>{const a=[S.pending,...S.eventLab.informationQueue].map(p=>p.eventId);return ['prime-abitazioni-rami','scoperta-forni','scoperta-ceramica'].every(id=>a.includes(id))&&new Set(a).size===a.length;}'''))
    initial=g.evaluate('''()=>({day:S.day,ids:[S.pending,...S.eventLab.informationQueue].map(p=>p.eventId),keys:[S.pending,...S.eventLab.informationQueue].map(p=>p.occurrenceKey)})''')
    check('popup informativo, tempo sospeso, nessuna scelta',g.locator('[data-ack-discovery]').is_visible() and g.locator('[data-choice]').count()==0 and g.evaluate('S.speed===0') and 'presa visione' in g.locator('#modalContent').inner_text())
    before=persisted();check('coda e cronaca persistite atomicamente',before['pending']['occurrenceKey']==initial['keys'][0] and [x['occurrenceKey'] for x in before['eventLab']['informationQueue']]==initial['keys'][1:] and all(sum(f.get('occurrenceKey')==k for f in before['feed'])==1 for k in initial['keys']))
    check('il tempo non avanza durante la notifica',g.evaluate('''async()=>{const day=S.day;await advanceAsync(1);return S.day===day;}'''))
    g.locator('[data-ack-discovery]').click();idle()
    check('secondo popup senza nuova alba',g.evaluate('S.pending?.eventId')==initial['ids'][1] and g.evaluate('S.day')==initial['day'] and g.locator('[data-ack-discovery]').is_visible())
    page.reload(wait_until='commit');g=ready()
    check('ricarica IndexedDB conserva esattamente la coda residua',g.evaluate('''()=>[S.pending,...S.eventLab.informationQueue].map(p=>p.occurrenceKey)''')==initial['keys'][1:])
    # A riapertura il menu principale può precedere il popup; l'azione normale di avanzamento lo mostra.
    g.evaluate('mainMenuHide();ui.modal=null;modalEvent()')
    for expected in initial['ids'][1:]:
        assert g.evaluate('S.pending.eventId')==expected
        g.locator('[data-ack-discovery]').click();idle()
    check('tutte le notifiche viste, senza duplicati né nuove albe',g.evaluate('!S.pending&&!S.eventLab.informationQueue.length') and g.evaluate('S.day')==initial['day'] and all(sum(f.get('occurrenceKey')==k for f in persisted()['feed'])==1 for k in initial['keys']))
    check('registro osservazione e scoperte conclusi',g.evaluate('''()=>{const L=S.eventLab.ledger;return L['prime-abitazioni-rami'].informationSeenDay===S.day&&['scoperta-forni','scoperta-ceramica'].every(id=>L[id].status==='done'&&L[id].count===1&&L[id].history.length===1);}'''))
    check('nessuna riscrittura delle conoscenze dopo la presa visione',g.evaluate('TechnologyEngine.known("forni")&&TechnologyEngine.known("ceramica")&&TechnologyEngine.progressive.ensure("prime-abitazioni").milestones["prime-abitazioni-rami"].status==="shown"'))
    # Fresh fixture with real salt/food availability; no effects at acknowledgement.
    g.evaluate('''async()=>{window.canonicalEvents=structuredClone(S.unifiedCatalog);window.canonicalTech=structuredClone(S.technologyCatalog);pause();S=baseState('excel');S.unifiedCatalog=canonicalEvents;S.technologyCatalog=canonicalTech;S=normalizeSave(S);S.origin.seen=true;S.speed=0;ui.modal=null;ui.previousSpeed=null;mainMenuHide();closeModal();S.regions.r1.salt=20;FoodLotEngine.add(S.regions.r1,'hunting','meat',20);FoodLotEngine.sync(S.regions.r1);await saveAsync(true);if(!await EventLab.evaluateNowAsync(null,{id:'sale-sapore-nuovo'}))throw Error('Evento sale non ammissibile');modalEvent();}''')
    check('evento del sale visibile e sblocco originale invariato',g.evaluate('S.pending?.eventId==="sale-sapore-nuovo"&&RationPolicy.saltUnlocked()&&!TechnologyEngine.known("salatura")') and 'OSSERVAZIONE' in g.locator('#modalContent').inner_text())
    salt=g.evaluate('S.regions.r1.salt');g.locator('[data-ack-discovery]').click();idle()
    check('presa visione sale non consuma risorse',g.evaluate('!S.pending&&RationPolicy.saltUnlocked()') and g.evaluate('S.regions.r1.salt')==salt)
    check('dettagli del lavoro soltanto in vista tecnica',g.evaluate('''()=>{const attempt={cost:{work:2,wood:1},environmentSnapshot:{relativeHumidityPct:55},workDone:1,workRequired:2};S.devMode=false;S.settings.technical=false;const plain=ProjectCenter.costDetails(attempt)+ProjectCenter.diaryDetails(attempt);S.settings.technical=true;const technical=ProjectCenter.costDetails(attempt)+ProjectCenter.diaryDetails(attempt);S.settings.technical=false;return !/Lavoro previsto dalla ricetta|Lavoro progressivo svolto|% umidità/.test(plain)&&/Lavoro previsto dalla ricetta/.test(technical)&&/Lavoro progressivo svolto/.test(technical)&&/% umidità/.test(technical);}'''))
    check('nessun errore JavaScript',not errors)
    browser.close()
print('PASS BLOCCO C',len(checks),'controlli mirati')
