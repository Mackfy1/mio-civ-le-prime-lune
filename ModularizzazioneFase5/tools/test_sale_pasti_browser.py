"""Integrazione controllata: pasti regionali reali, dispatcher e due prove canoniche.
Le scorte sono fixture; non certifica una partita naturale.
"""
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.route('**/*',lambda route:route.fulfill(status=200,content_type='text/html; charset=utf-8',body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/salt-meals.html',wait_until='commit')
    page.wait_for_function('() => {try{const s=MioCivShell.status();return s.gameReady&&s.editorReady&&!MioCivOperations.status().busy;}catch(e){return false;}}',polling=100)
    game=page.frame(name='gameFrame')
    assert game
    result=game.evaluate("""async () => {
      const waitIdle=async()=>{const deadline=Date.now()+15000;while(parent.MioCivOperations.status().busy){if(Date.now()>deadline)throw Error('Operazione non conclusa');await new Promise(r=>setTimeout(r,10));}};
      const readPersisted=async()=>{if(SaveManager.status().backend!=='indexedDB')throw Error('IndexedDB non autorevole');const raw=await parent.MioCivSaveManager.exportPersistedAsync();if(!raw)throw Error('Salvataggio autorevole assente');return JSON.parse(raw);};
      const catalog=S.unifiedCatalog,techs=S.technologyCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=techs;
      S.origin.seen=true;mainMenuHide();closeModal();
      let r=S.regions.r1;r.salt=20;r.foodLots=[];
      FoodLotEngine.add(r,'gathering','seedsGrains',5000);FoodLotEngine.sync(r);
      const attempt=async id=>{const trace={id};return {ok:await EventLab.evaluateNowAsync(null,trace),reason:trace.reason};};
      const open=async id=>{const x=await attempt(id);r=S.regions.r1;if(!x.ok)throw Error(id+': '+x.reason);if(S.pending)modalEvent();};
      showPolicies();if(document.getElementById('policySaltMeals'))throw Error('Politica anticipata');closeModal();
      const before=r.salt;await open('sale-sapore-nuovo');
      if(S.pending?.eventId!=='sale-sapore-nuovo'||r.salt!==before||!RationPolicy.saltUnlocked()||TechnologyEngine.known('salatura'))throw Error('Evento informativo non neutrale');
      if(!await acknowledgeDiscoveryAsync())throw Error('Presa visione sale');r=S.regions.r1;
      S.day++;if(await await (await attempt('sale-sapore-nuovo')).ok)throw Error('Informazione ripetuta');
      showPolicies();const control=document.getElementById('policySaltMeals');
      control.value='on';control.dispatchEvent(new Event('change',{bubbles:true}));
      await waitIdle();
      control.value='off';control.dispatchEvent(new Event('change',{bubbles:true}));
      await waitIdle();
      if(RationPolicy.saltEnabled())throw Error('Disattivazione fallita');
      control.value='on';control.dispatchEvent(new Event('change',{bubbles:true}));closeModal();
      await waitIdle();
      if(!RationPolicy.saltEnabled())throw Error('Politica non attivata');
      const stored=await readPersisted();
      if(stored.settings.saltMeals!==true)throw Error('Politica non salvata');
      S=normalizeSave(stored);r=S.regions.r1;if(!RationPolicy.saltEnabled())throw Error('Politica non caricata');
      const live=S,random=Math.random;
      const morale=[];
      try{
        for(const enabled of [false,true]){
          S=structuredClone(live);S.settings.saltMeals=enabled;
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);morale.push(S.regions.r1.civ.morale);
        }
      }finally{S=live;Math.random=random;r=S.regions.r1;}
      if(Math.abs(morale[1]-morale[0]-.00125)>1e-8)throw Error('Bonus morale non applicato all’equilibrio '+morale);
      let total=0;
      for(let n=0;n<30;n++){
        if(n)S.day++;
        EnvironmentEngine.step(S.environment,S.world,S.day);
        const saltBefore=r.salt;
        CivEngine.workRegion(r,r.id,seasons[season()]);
        const receipt=r.mealSaltExperience;
        if(Math.abs(saltBefore-r.salt-r.civ.last.foodConsumed*.005)>1e-8)throw Error('Rapporto pasti errato');
        if(receipt.usedDays!==n+1||SocialEngine.mealSaltEquilibrium(r)!==.25)throw Error('Esperienza o equilibrio errati');
        RationPolicy.seasonMeals(r,r.civ.last.foodConsumed,S);
        if(receipt.usedDays!==n+1)throw Error('Doppio conteggio');
        total+=receipt.lastSalt;
      }
      if(S.pending||S.eventLab.ledger['salatura-osservazione'])throw Error('Trentesimo utilizzo forza evento');
      const observation=S.unifiedCatalog.events.find(e=>e.id==='salatura-osservazione');
      const facts=()=>({day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()});
      if(!EventLabRules.preview(observation,facts()).eligible)throw Error('Requisiti non maturati '+JSON.stringify(EventLabRules.preview(observation,facts())));
      const uses=r.mealSaltExperience.usedDays;r.mealSaltExperience.usedDays=29;
      if(EventLabRules.preview(observation,facts()).eligible)throw Error('Esperienza insufficiente ignorata');r.mealSaltExperience.usedDays=uses;
      const deterioration=r.foodPreservationExperience.observedDays;r.foodPreservationExperience.observedDays=4;
      if(EventLabRules.preview(observation,facts()).eligible)throw Error('Deterioramento insufficiente ignorato');r.foodPreservationExperience.observedDays=deterioration;
      const stock=r.salt;r.salt=0;
      if(EventLabRules.preview(observation,facts()).eligible)throw Error('Sale mancante ignorato');r.salt=stock;
      S.settings.saltMeals=false;
      if(!EventLabRules.preview(observation,facts()).eligible)throw Error('Esperienza cancellata dalla disattivazione');
      while(EventSchedule59.assess(observation,null,S.day,S.world.seed).eligible)S.day++;
      if(await await (await attempt('salatura-osservazione')).ok)throw Error('Probabilità aggirata');
      while(!EventSchedule59.assess(observation,null,S.day,S.world.seed).eligible)S.day++;
      await open('salatura-osservazione');if(S.pending?.eventId!=='salatura-osservazione'||!await acknowledgeDiscoveryAsync())throw Error('Osservazione non informativa');r=S.regions.r1;
      // Nuovi lotti nella fixture per confrontare due alimenti nei resoconti.
      FoodLotEngine.add(r,'hunting','meat',20);FoodLotEngine.add(r,'fishing','fish',20);FoodLotEngine.sync(r);
      S.day++;let firstDay;
      for(const category of ['meat','fish']){
        if(firstDay!==undefined)S.day=Math.max(S.day,firstDay+15);
        await open('salatura-primo-tentativo');
        const selects=document.querySelectorAll('[data-sample-family],[data-sample-choice]');
        if(selects.length!==1||!selects[0].hasAttribute('data-sample-family'))throw Error('Selettori duplicati');
        selects[0].value='category:'+category;selects[0].dispatchEvent(new Event('change',{bubbles:true}));await waitIdle();
        if(category==='meat'){
          const saltBeforeDeferral=S.regions.r1.salt, occurrence=S.pending.occurrenceKey;
          const button=document.querySelector('[data-trial-defer]');
          if(!button||button.disabled)throw Error('Pulsante rinvio indisponibile');
          button.click();await waitIdle();
          const idx=S.suspendedTrials.findIndex(p=>p.occurrenceKey===occurrence);
          const saved=await readPersisted();
          if(S.pending||S.regions.r1.salt!==saltBeforeDeferral||idx<0||saved.pending||saved.regions.r1.salt!==saltBeforeDeferral||!saved.suspendedTrials.some(p=>p.occurrenceKey===occurrence))throw Error('Rinvio non neutrale '+JSON.stringify({pending:S.pending?.eventId,saltBeforeDeferral,salt:S.regions.r1.salt,idx,blocked:SaveManager.status().blocked,persistedPending:saved.pending?.eventId,queue:S.eventLab.informationQueue?.map(p=>p.eventId)}));
          if(!await SuspendedTrials.resumeAsync(idx)||document.querySelector('[data-sample-family]').value!=='category:meat')throw Error('Selettore perso alla ripresa');
        }
        const event=pendingEventData(),index=event.choices.findIndex(c=>c[2]==='salt-rub');
        if(category==='meat'){
          const baseline=S;
          try{
            for(let i=0;i<event.choices.length;i++){
              const ch=event.choices[i];if(!ch[2].startsWith('salt-'))continue;
              S=structuredClone(baseline);
              const committed=await EventLab.commitAsync(S.pending,i,[...ch,'category:meat']);
              const sample=S.regions.r1.technologyAttempts['salatura-alimenti']?.active;
              if(!committed.ok||sample?.sample.category!=='meat'||sample.method!==ch[2])throw Error('Selettore condiviso non applicato a '+ch[2]);
            }
          }finally{S=baseline;}
        }
        const saltBefore=S.regions.r1.salt;await resolveEventAsync(index);
        if(S.pending)throw Error('Prova rifiutata');
        const a=S.regions.r1.technologyAttempts['salatura-alimenti'].active;
        if(a.sample.category!==category||Math.abs(saltBefore-S.regions.r1.salt-a.cost.salt)>1e-8)throw Error('Campione condiviso o costo errato');
        firstDay=a.startedDay;
        if(category==='meat'){
          const frozen=JSON.stringify(a);await saveAsync(true);S=normalizeSave(await readPersisted());
          if(JSON.stringify(S.regions.r1.technologyAttempts['salatura-alimenti'].active)!==frozen)throw Error('Tentativo attivo modificato al caricamento');
        }
        S.day=a.earliestCompletionDay;
        TechnologyAttemptEngine.stepRegion(S.regions.r1,{artigianato:0});
        await open('salatura-alimenti-esito');
        if(document.querySelector('[data-choice]')||document.querySelector('[data-sample-choice]'))throw Error('Resoconto decisionale');
        const text=document.getElementById('overlay').textContent;
        if(!text.includes(ProjectCenter.foodLabel(category))||!text.includes('Strofinare con sale')||!text.includes('Risultato utile'))throw Error('Resoconto incoerente '+text);
        if(!await acknowledgeDiscoveryAsync())throw Error('Revisione fallita');
        if(!S.regions.r1.technologyAttempts['salatura-alimenti'].lastAttemptReviewed||TechnologyEngine.known('salatura'))throw Error('Revisione o acquisizione anticipata');
      }
      S.day++;await open('scoperta-salatura');
      if(!TechnologyEngine.known('salatura')||document.querySelector('[data-choice]'))throw Error('Scoperta assente o decisionale');
      const day=S.technologyProgress.salatura.discoveredDay;
      if(S.regions.r1.foodPreservation.meat!=='fresh'||S.settings.saltMeals!==false)throw Error('Direttive cambiate dalla scoperta');
      const ordinary=structuredClone(S.regions.r1),beforeSalt=ordinary.salt;
      const treatment=FoodLotEngine.transform(ordinary,{category:'meat',method:'salted',amount:1});
      if(!treatment.ok||Math.abs(ordinary.salt-(beforeSalt-.1))>1e-8)throw Error('Trattamento ordinario non collegato');
      if(!await acknowledgeDiscoveryAsync())throw Error('Presa visione fallita');
      S.day++;if(await await (await attempt('scoperta-salatura')).ok||await await (await attempt('salatura-primo-tentativo')).ok)throw Error('Eventi dopo scoperta');
      await saveAsync(true);const prior=S.regions.r1.mealSaltExperience.usedDays;
      S=normalizeSave(await readPersisted());
      if(!TechnologyEngine.known('salatura')||S.technologyProgress.salatura.discoveredDay!==day||S.regions.r1.mealSaltExperience.usedDays!==prior)throw Error('Persistenza incoerente');
      if(!S.technologyCatalog.technologies.some(t=>t.id==='salatura'))throw Error('Scheda tecnologica assente');
      return {events:S.unifiedCatalog.events.length,uses:prior,mealSalt:total,discoveryDay:day,
        informative:S.eventLab.ledger['sale-sapore-nuovo'].count,discovery:S.eventLab.ledger['scoperta-salatura'].count};
    }""")
    assert not errors,errors
    print('PASS pasti reali regionali, 30 usi, probabilità originale, selettore unico, resoconti, scoperta e persistenza',result)
    browser.close()
