"""Selezione DEV mirata; nessuna progressione di tentativi o alba economica."""
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/dev-salt.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady;}catch(e){return false;}}', polling=100)
    game = page.frame(name='gameFrame')
    assert game
    result = game.evaluate("""() => {
      const catalog=S.unifiedCatalog;
      const setup=(id,salt,food,mode='prepared')=>{
        S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.devMode=true;S.origin.seen=true;
        S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{schema:'miociv-dev-event-target/1.0',
          origin:'atlas',id,status:'pending',preparationMode:mode}};
        const r=S.regions.r1;r.salt=salt;r.foodLots=[];
        if(food)FoodLotEngine.add(r,'hunting','meat',food);
        FoodLotEngine.sync(r);S.eventLab.enabled=true;mainMenuHide();closeModal();
      };
      const api=MioCivEventTestV5;
      setup('salatura-primo-tentativo',2,10);
      api.attemptNewScenario();
      if(S.pending?.eventId!=='salatura-osservazione')throw Error('Ingresso nella catena sbagliata');
      if(api.chainStatus().chain!=='salatura'||api.chainStatus().entry!=='salatura-osservazione')throw Error('Stato catena sbagliato');
      modalEvent();resolveEvent(0);
      if(S.pending||S.regions.r1.salt!==2||S.regions.r1.food!==10)throw Error('Osservazione non neutrale');
      S.day++; // Solo calendario controllato per consentire la successiva decisione.
      if(api.chainStatus().entry!=='salatura-primo-tentativo')throw Error('Ingresso non aggiornato');
      const next=api.openChainDecision();
      if(!next.ok||S.pending?.eventId!=='salatura-primo-tentativo')throw Error('Ritorno alla conservazione generica '+JSON.stringify(next));
      for(const [salt,food,word] of [[0,10,'sale solido'],[2,0,'alimento fresco']]){
        setup('salatura-primo-tentativo',salt,food);
        const blocked=api.attemptNewScenario();
        if(S.pending||!blocked.reason.includes(word)||S.regions.r1.salt!==salt||S.regions.r1.food!==food)
          throw Error('Requisito creato o diagnosi assente '+JSON.stringify(blocked));
      }
      setup('salatura-primo-tentativo',2,10,'natural');
      api.attemptNewScenario();
      if(S.pending||api.chainStatus())throw Error('Preparazione nella modalità naturale');
      setup('conservazione-alimenti-primo-tentativo',0,10);
      const ordinary=api.attemptNewScenario();
      if(S.devConfiguration.scenarioPreparation.eventId!=='conservazione-alimenti-primo-tentativo'||
         (S.pending&&S.pending.eventId!=='conservazione-alimenti-primo-tentativo'))throw Error('Bersaglio precedente perso '+JSON.stringify(ordinary));
      if(api.chainStatus().entry!=='conservazione-alimenti-primo-tentativo')throw Error('Stato precedente alterato');
      return {salatura:'osservazione → salatura-primo-tentativo',missing:'sale e campione non creati',other:'conservazione precedente conservata',natural:'nessun adattamento'};
    }""")
    print('PASS selezione mirata DEV', result)
    browser.close()
