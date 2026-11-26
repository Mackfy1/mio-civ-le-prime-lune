"""Smoke UI mirato: fixture controllate, nessun avanzamento di gameplay."""
from pathlib import Path
import json
import tempfile
from playwright.sync_api import sync_playwright
from browser_operation_wait import PERSISTENCE_TEST_JS

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf8'))
from build import compile_html
_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(viewport={'width': 1440, 'height': 1000})
    context.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
                  if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://127.0.0.1:8765/candidate.html', wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy', polling=100)
    game = page.frame(name='gameFrame')
    assert game
    game.evaluate(PERSISTENCE_TEST_JS)
    game.evaluate("""(expectedEvents) => {
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.origin.seen=true;
      mainMenuHide();closeModal();renderAll();ui.policyGroupsOpen={};
      if(S.unifiedCatalog.events.length!==expectedEvents)throw Error('Catalogo incompleto');
      showPolicies();
      if(document.querySelector('#policyFoodPreservation'))throw Error('Conservazione anticipata');
      if(document.querySelector('#storagePriorityPanel'))throw Error('Depositi anticipati');
      if(document.querySelector('.policy-hub > .policy-group[open]'))throw Error('Gruppi aperti alla prima visita');
      if(document.querySelectorAll('.policy-hub > .policy-group').length!==5)throw Error('Gruppi ordinari mancanti');
    }""", manifest['candidate_event_count'])
    game.locator('#policyRationsSection > summary').click()
    game.evaluate('window.waitForMioCivOperation()')
    game.locator('[data-ration]').first.click()
    assert game.locator('#policyRationsSection').get_attribute('open') is not None
    game.locator('#policyWoodAllocation > summary').click()
    game.evaluate('window.waitForMioCivOperation()')
    game.locator('#woodGeneral').select_option('production')
    game.locator('#saveWoodAllocation').click()
    game.evaluate('window.waitForMioCivOperation()')
    assert game.evaluate("S.settings.woodAllocation.general==='production'")
    assert game.locator('#policyWoodAllocation').get_attribute('open') is not None
    assert game.locator('#policyRationsSection').get_attribute('open') is not None
    game.evaluate("closeModal();showPolicies()")
    assert game.locator('#policyWoodAllocation').get_attribute('open') is not None
    game.evaluate("""() => {
      TechnologyEngine.discover('affumicatura');showPolicies();
      const options=[...document.querySelector('#preserve-meat').options].map(o=>o.value);
      if(JSON.stringify(options)!==JSON.stringify(['fresh','firePreserved']))throw Error('Tecniche sconosciute visibili');
      TechnologyEngine.discover('essiccazione');TechnologyEngine.discover('fermentazione');
      TechnologyEngine.discover('depositi-dedicati');S.seedPolicyUnlocked=true;showPolicies();
      if(document.querySelectorAll('.policy-hub > .policy-group').length!==8)throw Error('Politiche perse o duplicate');
      if(document.querySelectorAll('#woodGeneral').length!==1)throw Error('Controllo duplicato');
      if(document.querySelector('#preserve-meat option[value="salted"]'))throw Error('Sale anticipato');
    }""")
    game.locator('#policyFoodPreservation > summary').click()
    game.evaluate('window.waitForMioCivOperation()')
    game.locator('#preserve-meat').select_option('firePreserved')
    game.locator('#saveFoodPreservation').click()
    game.evaluate('window.waitForMioCivOperation()')
    assert game.evaluate("S.regions.r1.foodPreservation.meat==='firePreserved'")
    game.locator('#storagePriorityPanel > summary').click()
    game.evaluate('window.waitForMioCivOperation()')
    game.locator('[data-storage-priority="0"][data-step="1"]').click()
    game.evaluate('window.waitForMioCivOperation()')
    assert game.locator('#storagePriorityPanel').get_attribute('open') is not None
    game.locator('#policySeedReserveSection > summary').click()
    game.evaluate('window.waitForMioCivOperation()')
    game.locator('#policySeedPercent').select_option('25')
    game.locator('#saveSeedPolicy').click()
    game.evaluate('window.waitForMioCivOperation()')
    assert game.evaluate('SeedReservePolicy.settings().percent===25')
    game.evaluate("showPolicies(true)")
    game.locator('#policyGuideOpen').click()
    game.evaluate('window.waitForMioCivOperation()')
    game.locator('#policyGuideClose').click()
    game.evaluate('window.waitForMioCivOperation()')
    assert game.locator('#policySeedReserveSection').get_attribute('open') is not None
    print('PASS Politiche, conoscenze, gruppi indipendenti e memoria sessione, controlli e guida', flush=True)

    for width in (1440, 900, 390):
        page.set_viewport_size({'width': width, 'height': 1000})
        game.evaluate("""() => {
          showPolicies();for(const g of document.querySelectorAll('.policy-group'))g.open=true;
        }""")
        assert game.locator('#woodGeneral').is_visible()
        assert game.locator('#policyFoodPreservation').is_visible()
        assert game.evaluate("""() => [...document.querySelectorAll('.policy-control-row select,.policy-control-row input')]
          .every(e=>{const b=e.getBoundingClientRect();return b.width>100&&b.left>=0&&b.right<=innerWidth+1;})"""), width
        if width == 900:
            page.screenshot(path=str(Path(tempfile.gettempdir()) / 'miociv-politiche-900.png'))
    print('PASS layout 1440, 900 e 390 px senza controlli microscopici o overflow', flush=True)

    result = game.evaluate(r"""async () => {
      closeModal();
      const catalog=S.unifiedCatalog;S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.origin.seen=true;
      const r=S.regions.r1;r.foodLots=[];r.wood=100;r.material=100;r.fibers=100;
      const add=(category,n,quality,reserved=0)=>{
       FoodLotEngine.add(r,'gathering',category,n,'fresh',null,{quality},true);
       r.foodLots.at(-1).reserved=reserved;
      };
      add('rootsTubers',2,90);add('rootsTubers',5,90,1);add('rootsTubers',20,60);
      add('rootsTubers',20,100,19.8);add('meat',3,70);add('fish',.4,100);
      FoodLotEngine.sync(r);
      const p={eventId:'conservazione-alimenti-primo-tentativo'};
      const e=S.unifiedCatalog.events.find(e=>e.id===p.eventId);
      const choice=e.choices.find(c=>c.actions?.some(a=>a.method==='sealed'));
      const markup=ProjectCenter.sampleControl(p,choice.id,0);
      const holder=document.createElement('div');holder.innerHTML=markup;
      const options=[...holder.querySelectorAll('option')].filter(o=>o.value);
      if(options.length!==2||new Set(options.map(o=>o.textContent)).size!==2||
         options.some(o=>/lotto|porzione|qualità|\d/i.test(o.textContent)))throw Error('Generi duplicati o tecnici');
      if(options.some(o=>o.value==='category:fish'))throw Error('Quantità insufficiente selezionabile');
      const cleared=document.createElement('div');cleared.innerHTML=ProjectCenter.sampleControl({...p,sampleChoices:{[choice.id]:''}},choice.id,0);
      if(cleared.querySelector('select').value!=='')throw Error('Scelta azzerata sostituita implicitamente');
      const tied=structuredClone(r);tied.foodLots=[structuredClone(r.foodLots[0]),structuredClone(r.foodLots[0])];
      if(TechnologyAttemptEngine.sampleCategories(tied,'sealed')[0].index!==0)throw Error('Ordine dei pari non deterministico');
      const before=structuredClone(r.foodLots),total=r.food;
      const started=TechnologyAttemptEngine.start(S,'conservazione-alimenti','sealed','category:rootsTubers');
      if(!started.ok||started.attempt.sample.quality!==90)throw Error('Qualità errata');
      const q=started.attempt.sample.quantity;
      if(Math.abs(r.food-(total-q))>1e-8)throw Error('Prelievo alimentare errato');
      if(r.foodLots[0].quantity!==2||r.foodLots[1].quantity!==5-q||r.foodLots[1].reserved!==1||
         r.foodLots[2].quantity!==20||r.foodLots[3].quantity!==20)throw Error('Lotto o riserva errata');
      const live=structuredClone(S);if(!await saveAsync(true))throw Error('Commit campione fallito');
      const restored=(await window.readMioCivPersisted());
      if(JSON.stringify(restored.regions.r1.foodLots)!==JSON.stringify(live.regions.r1.foodLots)||
         JSON.stringify(restored.regions.r1.technologyAttempts)!==JSON.stringify(live.regions.r1.technologyAttempts))throw Error('Campione non persistito');
      const copy=structuredClone(S);copy.regions.r1.technologyAttempts={};
      const insufficient=TechnologyAttemptEngine.start(copy,'conservazione-alimenti','sealed','category:fish');
      if(insufficient.ok||copy.regions.r1.food!==r.food)throw Error('Categoria non disponibile consumata');
      // UI della prova successiva: le stesse categorie, nessuna voce per lotto.
      const again=ProjectCenter.sampleControl(p,choice.id,0);
      if((again.match(/value="category:rootsTubers"/g)||[]).length!==1)throw Error('Duplicato nella prova successiva');
      return {sample:started.attempt.sample,options:options.map(o=>o.textContent)};
    }""")
    print('PASS campioni per genere, ordine qualità/quantità/riserve, prelievo reale e salvataggio', result, flush=True)
    game.evaluate("""() => {
      S.day=43;TechnologyEngine.discover('affumicatura');
      S.day=44;TechnologyEngine.discover('essiccazione');
      S.day=45;TechnologyEngine.discover('fermentazione');
      ProjectCenter.show('completed');
    }""")
    text = game.locator('#overlay').inner_text()
    for title in ('Il fumo conserva gli alimenti', 'Alba 43', 'Alba 44', 'Alba 45'):
        assert title in text, title
    for forbidden in ('Acquisizione attestata', 'Sperimentazione tecnologica', 'tecnologia certificata'):
        assert forbidden not in text, forbidden
    assert not errors, errors
    browser.close()
print('PASS Progetti: nomi canonici, albe reali e narrazione; nessun errore JavaScript')
