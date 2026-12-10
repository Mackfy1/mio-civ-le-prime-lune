"""MIGRAZIONE-01: ordini UI, smontaggio reale, IndexedDB e retry. Fixture dichiarate."""
import json
import tempfile
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
checks = []
errors = []
def check(name, value):
    assert value, name
    checks.append(name)
    print('PASS', name, flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    def boot(context):
        context.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8'))
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('dialog', lambda d: d.accept())
        page.goto('http://127.0.0.1/migrazione01', wait_until='commit')
        page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        return page, page.frame(name='gameFrame')

    def fixture(game):
        game.evaluate('''async()=>{
          pause();const cat=S.unifiedCatalog,tc=S.technologyCatalog;
          S=baseState('excel');S.unifiedCatalog=cat;S.technologyCatalog=tc;S=normalizeSave(S);
          S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;S.speed=0;
          S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='costruzione'?1:0]));
          const r=S.regions.r1,c=CivEngine.ensure(r);EquipmentEngine.ensure(c);
          // Campo e costi storici sintetici; lo smontaggio usa lavoro, usura e recupero originali.
          c.infrastructure.ripari=160;c.shelterRecovery={wood:32,material:16};
          r.wood=50;r.material=50;r.fibers=10;r.foodLots=[];
          FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);
          for(const k of EquipmentEngine.keys)c.tools[k]=2;
          ui.decisionChainActive=false;ui.previousSpeed=null;ui.resumeOnClose=false;
          mainMenuHide();closeModal();await saveAsync(true);renderAll();
        }''')

    def order(game, mode):
        game.evaluate("ui.selected='r1';showRelocateCamp()")
        game.locator('#relocateTo').select_option('r2')
        game.locator('#relocatePrepMode').select_option(mode)
        game.locator('[data-cargo="food"]').select_option('40')
        game.locator('[data-cargo="wood"]').select_option('20')
        game.locator('[data-cargo="material"]').select_option('10')
        game.locator('[data-cargo="fibers"]').select_option('2')
        game.locator('#confirmRelocate').click()
        game.wait_for_function('!parent.MioCivOperations.status().busy')

    def instrument(game):
        game.evaluate('''()=>{
          window.departures=[];const original=departRelocationOrder;
          departRelocationOrder=function(order){
            const r=reg(order.from),before=r?structuredClone(r):null;
            const plan=r&&reg(order.to)?structuredClone(relocationPlan(order.from,order.to,order.cargo)):null;
            const result=original(order);
            departures.push({result,before,after:r?structuredClone(r):null,plan});return result;
          };
        }''')

    def tick_until(game, expression, limit=16):
        for _ in range(limit):
            if game.evaluate(expression): return
            assert game.evaluate('!S.pending'), 'Decisione inattesa nella fixture breve'
            game.evaluate('tickAsync()')
        assert game.evaluate(expression), 'Preparazione non conclusa nel limite mirato'

    def verify_departure(page, game, label):
        data=game.evaluate('({s:S,attempts:departures})')
        migrations=data['s']['migrations']
        check(label+' una sola migrazione', len(migrations)==1)
        m=migrations[0]
        successful=[a for a in data['attempts'] if a['result']['ok']]
        check(label+' una sola partenza', len(successful)==1)
        a=successful[0];plan=a['plan'];src=data['s']['regions']['r1']
        check(label+' piano ricalcolato',m['people']==plan['people'] and m['cargo']==plan['carried'] and m['tools']==plan['carriedTools'] and m['route']==plan['route'] and m['travelDays']==plan['travelDays'])
        check(label+' origine svuotata e ordine consumato',src['pop']==0 and src['civ']['shelterRelocation'] is None)
        check(label+' risorse e attrezzature senza duplicazioni',all(abs(src[k]+m['cargo'][k]-a['before'].get(k,0))<1e-6 for k in m['cargo']) and all(abs(src['civ']['tools'][k]+m['tools'][k]-a['before']['civ']['tools'][k])<1e-6 for k in m['tools']))
        check(label+' cronaca unica',sum(x.get('title')=='La comunità abbandona il campo' for x in data['s']['feed'])==1)
        stored=page.evaluate('MioCivSaveManager.exportPersistedAsync().then(JSON.parse)')
        check(label+' documento IndexedDB confermato',stored['migrations']==migrations and stored['regions']['r1']['pop']==0 and stored['regions']['r1']['civ']['shelterRelocation'] is None)
        return m

    # Immediata: stesso piano e stessi effetti; nessuna preparazione.
    context=browser.new_context();page,game=boot(context);fixture(game);instrument(game)
    order(game,'rapid');verify_departure(page,game,'immediata');context.close()

    # Recupero essenziale: chiusura reale del browser durante la preparazione.
    with tempfile.TemporaryDirectory(prefix='miociv-migrazione01-') as profile:
        context=pw.chromium.launch_persistent_context(profile)
        page,game=boot(context);fixture(game);order(game,'essential')
        recorded=game.evaluate('S.regions.r1.civ.shelterRelocation')
        check('ordine completo registrato',recorded['from']=='r1' and recorded['to']=='r2' and recorded['cargo']['wood']==20 and recorded['mode']=='essential')
        game.evaluate("ui.selected='r1';showRelocateCamp()")
        check('stato preparazione senza seconda conferma',game.locator('[data-relocation-order]').is_visible() and game.locator('#confirmRelocate').count()==0 and game.locator('#cancelRelocatePreparation').is_visible())
        context.close()
        context=pw.chromium.launch_persistent_context(profile)
        page,game=boot(context)
        check('ordine dopo chiusura e riapertura',game.evaluate('S.regions.r1.civ.shelterRelocation')==recorded)
        # Variazioni controllate durante la preparazione, nessun cambiamento delle formule.
        game.evaluate("async()=>{CivEngine.takePeople(S.regions.r1,3,'adult');DemographySeasonEngine.recordDeparture(3,'r1',{reason:'fixture popolazione'});DemographySeasonEngine.recordDay();S.regions.r1.wood=1;S.regions.r1.material=2;await saveAsync(true);mainMenuHide();closeModal();}")
        instrument(game);tick_until(game,'S.migrations.length===1')
        m=verify_departure(page,game,'essenziale')
        check('popolazione e scorte aggiornate alla partenza',m['people']==37 and m['cargo']['wood']<recorded['cargo']['wood'])
        check('smontaggio effettivo prima della partenza',game.evaluate('departures[0].before.civ.shelterDismantleTarget<=1e-6 && departures[0].before.civ.technologyExperience.shelterDismantled>0'))
        context.close()

    context=browser.new_context();page,game=boot(context);fixture(game);instrument(game)
    order(game,'thorough');tick_until(game,'S.migrations.length===1');verify_departure(page,game,'accurato')
    check('smontaggio accurato completato',game.evaluate('departures[0].before.civ.infrastructure.ripari<=1e-6'))
    migrations=game.evaluate('S.migrations');page.reload(wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    game=page.frame(name='gameFrame')
    check('partenza automatica dopo ricarica senza duplicazioni',game.evaluate('S.migrations')==migrations and game.evaluate('!S.regions.r1.civ.shelterRelocation'))
    game.evaluate('tickAsync()')
    check('alba successiva non ripete la partenza',game.evaluate('S.feed.filter(x=>x.title==="La comunità abbandona il campo").length===1 && S.regions.r1.pop===0'))
    context.close()

    context=browser.new_context();page,game=boot(context);fixture(game);order(game,'thorough')
    game.evaluate("ui.selected='r1';showRelocateCamp()")
    game.locator('#cancelRelocatePreparation').click();game.wait_for_function('!parent.MioCivOperations.status().busy')
    game.evaluate('closeModal()')
    for _ in range(3):game.evaluate('tickAsync()')
    check('annullamento senza partenza',game.evaluate('!S.regions.r1.civ.shelterRelocation && S.migrations.length===0 && S.regions.r1.pop>0'));context.close()

    # Impedimento temporaneo di percorso: seam solo test, ordine e risorse restano integri.
    context=browser.new_context();page,game=boot(context);fixture(game);order(game,'essential');instrument(game)
    game.evaluate('window.originalRoute=RouteEngine.plan;RouteEngine.plan=()=>null')
    tick_until(game,'!!S.regions.r1.civ.shelterRelocation.blockedReason')
    game.evaluate('tickAsync()')
    check('impedimento conserva ordine senza prelievi',game.evaluate('S.migrations.length===0 && S.regions.r1.civ.shelterRelocation.to==="r2" && departures.every(a=>!a.result.ok && JSON.stringify(a.before)===JSON.stringify(a.after))'))
    check('motivo visibile senza avvisi duplicati',game.evaluate('S.feed.filter(x=>x.title==="Partenza in attesa").length===1'))
    game.evaluate('RouteEngine.plan=originalRoute');game.evaluate('tickAsync()');verify_departure(page,game,'ripresa percorso');context.close()

    # Il commit fallisce esattamente quando la candidata contiene la partenza.
    context=browser.new_context();page,game=boot(context);fixture(game);order(game,'essential');instrument(game)
    page.evaluate('''()=>{window.nativeBackend=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:k=>nativeBackend.read(k),write:(k,v)=>{if(JSON.parse(v).migrations.length)throw new DOMException('Quota test partenza','QuotaExceededError');return nativeBackend.write(k,v);}});}''')
    for _ in range(16):
        if page.evaluate('MioCivSaveManager.status().blocked'):break
        game.evaluate('tickAsync().catch(()=>false)')
    check('commit fallito non pubblica partenza',game.evaluate('S.migrations.length===0 && S.regions.r1.pop>0 && !!S.regions.r1.civ.shelterRelocation') and page.evaluate('MioCivSaveManager.status().blocked'))
    check('persistito conserva ordine prima del fallimento',page.evaluate('MioCivSaveManager.exportPersistedAsync().then(raw=>{const s=JSON.parse(raw);return s.migrations.length===0&&!!s.regions.r1.civ.shelterRelocation;})'))
    calls=game.evaluate('departures.length')
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)');assert page.evaluate('MioCivSaveManager.retryAsync()')
    check('retry non riesegue la partenza',game.evaluate('departures.length')==calls)
    verify_departure(page,game,'retry')
    check('nessuna scrittura partita localStorage',page.evaluate('localStorage.getItem(MioCivSaveManager.key)===null'))
    check('nessun errore JavaScript',not errors)
    context.close();browser.close()

report=(Path(os.environ['MIOCIV_TEST_REPORT_DIR']) if os.environ.get('MIOCIV_TEST_REPORT_DIR') else Path(__file__).resolve().parents[1]/'reports')/'migrazione01_trasferimenti.json'
report.parent.mkdir(parents=True,exist_ok=True)
report.write_text(json.dumps({'checks':checks,'errors':errors,'fixture':'Campo sintetico, smontaggio e albe originali; nessuna campagna naturale'},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('PASS MIGRAZIONE-01:',len(checks),'controlli')
