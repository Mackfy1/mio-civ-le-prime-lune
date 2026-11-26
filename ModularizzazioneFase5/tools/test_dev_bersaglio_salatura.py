"""Selezione DEV mirata; nessuna progressione di tentativi o alba economica."""
from playwright.sync_api import sync_playwright
from browser_operation_wait import PERSISTENCE_TEST_JS
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/dev-salt.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady&&!window.MioCivOperations.status().busy;}catch(e){return false;}}', polling=100)
    game = page.frame(name='gameFrame')
    assert game
    game.evaluate(PERSISTENCE_TEST_JS)
    page.on('console', lambda msg: print(msg.text, flush=True) if msg.text.startswith('SAVE02-DIAG ') else None)
    result = game.evaluate("""async () => {
      const catalog=S.unifiedCatalog,techs=S.technologyCatalog;
      const setup=async (id,salt,food,mode='prepared')=>{
        S=baseState('excel',null,'auto',40);S.unifiedCatalog=structuredClone(catalog);S.technologyCatalog=structuredClone(techs);S.devMode=true;S.origin.seen=true;
        S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{schema:'miociv-dev-event-target/1.0',
          origin:'atlas',id,status:'pending',preparationMode:mode}};
        const r=S.regions.r1;r.salt=salt;r.foodLots=[];
        if(food)FoodLotEngine.add(r,'hunting','meat',food);
        FoodLotEngine.sync(r);S.eventLab.enabled=true;S.speed=0;S=normalizeSave(S);MetricsEngine.capture();ui.decisionChainActive=false;mainMenuHide();closeModal();renderAll();if(!await saveAsync(true))throw Error('Fixture DEV non persistita');
      };
      const api=MioCivEventTestV5;
      const diff=(a,b,path='',out=[])=>{
        if(a===b)return out;
        if(a!==null&&b!==null&&typeof a==='object'&&typeof b==='object'){
          for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],path+'/'+k,out);
        }else out.push({path,disk:a===undefined?'[undefined]':a,ram:b===undefined?'[undefined]':b});
        return out;
      };
      const verifyPersisted=async label=>{
        const disk=await window.readMioCivPersisted(),rows=[];
        for(const key of ['devConfiguration','pending','eventLab','regions','day'])diff(disk[key],S[key],'/'+key,rows);
        console.log('SAVE02-DIAG '+JSON.stringify({label,count:rows.length,differences:rows.slice(0,100)}));
        if(rows.length)throw Error(label+': RAM/IDB divergenti '+JSON.stringify(rows.slice(0,30)));
      };
      await setup('salatura-primo-tentativo',2,10);
      await verifyPersisted('Fixture salatura inizializzata');
      await api.attemptNewScenarioAsync();
      await verifyPersisted('Attivazione salatura');
      if(S.pending?.eventId!=='sale-sapore-nuovo'||!S.pending.information||S.eventLab.ledger['sale-sapore-nuovo']?.status!=='done')throw Error('Informazione iniziale assente '+JSON.stringify(S.devConfiguration));
      console.log('SAVE02-DIAG '+JSON.stringify({stage:'before-ack',pending:S.pending,revision:window.parent.MioCivSaveManager.status().authority.session.revision}));
      if(!await acknowledgeDiscoveryAsync())throw Error('Presa visione preambolo fallita');
      await verifyPersisted('Presa visione salatura');
      if(S.pending)throw Error('Informazione non chiusa');
      if(api.chainStatus().chain!=='salatura'||api.chainStatus().entry!=='salatura-osservazione')throw Error('Stato catena sbagliato');
      if(S.regions.r1.salt!==2||S.regions.r1.food!==10)throw Error('Informazione non neutrale');
      S.day++;
      const next=await api.openChainDecisionAsync();
      if(next.ok||S.pending||S.regions.r1.mealSaltExperience?.usedDays>0)throw Error('Esperienza creata dal preparatore');
      for(const [salt,food,word] of [[0,10,'sale solido'],[2,0,'alimento fresco']]){
        await setup('salatura-primo-tentativo',salt,food);
        const blocked=await api.attemptNewScenarioAsync();
        if(S.pending||!blocked.reason.includes(word)||S.regions.r1.salt!==salt||S.regions.r1.food!==food)
          throw Error('Requisito creato o diagnosi assente '+JSON.stringify(blocked));
      }
      await setup('salatura-primo-tentativo',2,10,'natural');
      await api.attemptNewScenarioAsync();
      if(S.pending||api.chainStatus())throw Error('Preparazione nella modalità naturale');
      await setup('conservazione-alimenti-primo-tentativo',0,10);
      const ordinary=await api.attemptNewScenarioAsync();
      if(S.devConfiguration.scenarioPreparation.eventId!=='conservazione-alimenti-primo-tentativo'||
         (S.pending&&S.pending.eventId!=='conservazione-alimenti-primo-tentativo'))throw Error('Bersaglio precedente perso '+JSON.stringify(ordinary));
      if(api.chainStatus().entry!=='conservazione-alimenti-primo-tentativo')throw Error('Stato precedente alterato');
      await setup('salatura-primo-tentativo',2,20);
      const r=S.regions.r1;r.wood=10;r.material=10;r.fibers=10;
      const e=TechnologyAttemptEngine;
      if(Object.keys(e.recipes['conservazione-alimenti']).length!==8||Object.keys(e.recipes['salatura-alimenti']).length!==6)
        throw Error('Ricette mescolate');
      const original=e.start(S,'conservazione-alimenti','sun','category:meat');
      const salted=e.start(S,'salatura-alimenti','salt-rub','category:meat');
      if(!original.ok||!salted.ok)throw Error('Avvii indipendenti bloccati');
      const a=r.technologyAttempts['conservazione-alimenti'],b=r.technologyAttempts['salatura-alimenti'];
      if(a===b||a.active===b.active||a.active.method!=='sun'||b.active.method!=='salt-rub'||
         a.attempts===b.attempts||a.usefulResults===b.usefulResults)throw Error('Registri condivisi');
      if('salatura' in a.usefulResults||'essiccazione' in b.usefulResults)throw Error('Progressioni mescolate');
      for(const [id,family] of [['conservazione-alimenti-esito','conservazione-alimenti'],['salatura-alimenti-esito','salatura-alimenti']]){
        const event=S.unifiedCatalog.events.find(e=>e.id===id);
        const starts=event.choices.flatMap(c=>c.actions).filter(a=>a.op==='technology.attempt.start');
        if((family==='conservazione-alimenti'&&!starts.length)||starts.some(a=>a.technology!==family||!e.recipe(family,a.method)))throw Error('Scelte mescolate '+id);
      }
      if(S.unifiedCatalog.events.length!==99)throw Error('Conteggio catalogo');
      if(api.chainStatus().family!=='salatura-alimenti')throw Error('Famiglia DEV errata');
      return {separation:'registri, ricette e scelte separati',salatura:'osservazione → salatura-primo-tentativo',missing:'sale e campione non creati',other:'conservazione precedente conservata',natural:'nessun adattamento'};
    }""")
    print('PASS selezione mirata DEV', result)
    browser.close()
