"""Banco mirato, stato materiale controllato e tempo della sola prova.
Non simula albe della comunità né certifica una partita naturale.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/salt.html', wait_until='commit')
    try:
        page.wait_for_function('() => {try {const s=window.MioCivShell?.status();return s?.gameReady && s?.editorReady;}catch(e){return false;}}', polling=100, timeout=5000)
    except Exception:
        print('ERRORI AVVIO', errors, flush=True)
        raise
    game = page.frame(name='gameFrame')
    assert game
    game.evaluate("""() => {
      const catalog=S.unifiedCatalog;
      if(catalog.events.length!==94)throw Error('Catalogo non installato');
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.origin.seen=true;
      S.eventLab.enabled=true;mainMenuHide();closeModal();
      const r=S.regions.r1;r.salt=2;r.foodLots=[];r.material=10;r.wood=10;r.fibers=10;
      FoodLotEngine.add(r,'hunting','meat',20,'fresh',null,{quality:90});FoodLotEngine.sync(r);
      window.saltOpen=id=>{
        const target={id};if(!EventLab.evaluateNow(null,target))throw Error(id+': '+target.reason);
        modalEvent();if(S.pending?.eventId!==id)throw Error('Evento diverso');
      };
      window.saltChoose=id=>{
        const event=pendingEventData(),index=event.choices.findIndex(c=>c[2]===id);
        if(index<0)throw Error('Scelta assente '+id);
        const selects=[...document.querySelectorAll('[data-sample-family]')];
        if(['salatura-primo-tentativo','salatura-alimenti-esito'].includes(S.pending.eventId)) {
          if(selects.length!==1)throw Error('Il menu del genere alimentare deve essere unico');
          if(document.querySelector('[data-sample-choice]'))throw Error('Selettore alimentare duplicato');
          if(![...selects[0].options].some(o=>o.value==='category:meat'))throw Error('Carne assente dalla scelta alimentare');
        }
        const select=selects[0]||document.querySelector('[data-sample-choice="'+index+'"]');
        if(select)select.value='category:meat';
        resolveEvent(index);
        if(S.pending)throw Error('Decisione non risolta '+document.getElementById('toast').textContent);
      };
      saltOpen('salatura-osservazione');saltChoose('osservare');
      S.day=2;saltOpen('salatura-primo-tentativo');saltChoose('salt-rub');
      if(S.regions.r1.technologyAttempts['salatura-alimenti'].active.sample.category!=='meat')throw Error('La scelta condivisa non raggiunge il motore');
      if(Math.abs(S.regions.r1.salt-1.9)>1e-9)throw Error('Sale iniziale errato');
      const saved=JSON.stringify(S);S=normalizeSave(JSON.parse(saved));
      if(S.regions.r1.technologyAttempts['salatura-alimenti'].active.cost.salt!==.1)throw Error('Costo perso al caricamento');
      S.day=9;TechnologyAttemptEngine.stepRegion(S.regions.r1,{artigianato:0});
      saltOpen('salatura-alimenti-esito');
      if(!document.getElementById('overlay').textContent.includes('sale'))throw Error('Indizio assente');
      saltChoose('rinviare');
      if(TechnologyEngine.known('salatura'))throw Error('Scoperta anticipata');
      S.day=18;saltOpen('salatura-primo-tentativo');saltChoose('salt-rub');
      S.day=25;TechnologyAttemptEngine.stepRegion(S.regions.r1,{artigianato:0});
      saltOpen('salatura-alimenti-esito');saltChoose('rinviare');
      const track=S.regions.r1.technologyAttempts['salatura-alimenti'];
      if(track.usefulResults.salatura!==2||!track.lastAttemptReviewed)throw Error('Prove incoerenti');
      S.day=26;saltOpen('scoperta-salatura');
      if(!TechnologyEngine.known('salatura')||S.technologyProgress.salatura.discoveredDay!==26)throw Error('Acquisizione assente');
      if(document.querySelector('[data-choice]'))throw Error('Scelta di consolidamento presente');
      const salt=S.regions.r1.salt;
      if(!acknowledgeDiscovery())throw Error('Presa visione fallita');
      if(S.regions.r1.salt!==salt||S.eventLab.ledger['scoperta-salatura'].count!==1)throw Error('Effetto duplicato');
      const prior=JSON.stringify(S.regions.r1.technologyAttempts);
      save(true);S=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
      if(!TechnologyEngine.known('salatura')||S.technologyProgress.salatura.discoveredDay!==26||
         JSON.stringify(S.regions.r1.technologyAttempts)!==prior)throw Error('Persistenza incoerente');
      if(S.regions.r1.saltResearch?.known)throw Error('Evaporazione acquisita artificialmente');
      if(!FoodLotEngine.methodKnown('salted'))throw Error('Politica non disponibile');
      const ordinary=structuredClone(S.regions.r1),beforeSalt=ordinary.salt;
      const treatment=FoodLotEngine.transform(ordinary,{category:'meat',method:'salted',amount:1});
      if(!treatment.ok||Math.abs(ordinary.salt-(beforeSalt-.1))>1e-9||!ordinary.foodLots.some(l=>l.method==='salted'))throw Error('Trattamento ordinario incoerente');
      if(FoodLotEngine.methodAllowed.freshPlants.includes('salted'))throw Error('Categorie ordinarie ampliate');
      ProjectCenter.show('completed');
      if(!document.getElementById('overlay').textContent.includes('Il sale sulle provviste'))throw Error('Titolo della scoperta assente');
      const choices=EventLab.availableChoices(S.unifiedCatalog.events.find(e=>e.id==='conservazione-alimenti-esito'));
      if(!choices.some(c=>c.id==='sole')||!choices.some(c=>c.id==='focolare')||!choices.some(c=>c.id==='contenitore'))throw Error('Altre tecniche bloccate');
    }""")
    assert not errors, errors
    browser.close()
print('PASS banco mirato: osservazione, due prove, esami canonici, scoperta, presa visione, Progetti e persistenza; catalogo completo 94 installato, nessuna alba economica simulata')
