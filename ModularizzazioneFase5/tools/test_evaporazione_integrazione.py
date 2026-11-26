"""Un solo percorso motore sul catalogo completo. Fixture ambientale dichiarata;
non è un collaudo UI né una simulazione naturale. Nessuna probabilità modificata.
"""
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
    page.goto('http://127.0.0.1:8765/evaporazione.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=MioCivShell.status();return s.gameReady&&s.editorReady&&!MioCivOperations.status().busy;}catch(e){return false;}}')
    game = page.frame(name='gameFrame')
    result = game.evaluate("""async () => {
      const check=(v,m)=>{if(!v)throw Error(m);};
      const readPersisted=async()=>{if(SaveManager.status().backend!=='indexedDB')throw Error('IndexedDB non autorevole');const raw=await parent.MioCivSaveManager.exportPersistedAsync();if(!raw)throw Error('Salvataggio autorevole assente');return JSON.parse(raw);};
      const catalog=S.unifiedCatalog,technologies=S.technologyCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=technologies;S.origin.seen=true;
      check(catalog.events.length===99,'Catalogo incompleto');mainMenuHide();closeModal();
      let r=S.regions.r1;
      // Fixture controllata: fonte scoperta esaurita quantitativamente, materiali
      // e alimenti reali negli inventari; nessuna conferma o conoscenza preimpostata.
      r.ecology.deposits.sale={kind:'brine',stock:0,accessibilita:0,scoperto:true};r.wood=200;r.clay=10;r.salt=0;
      FoodLotEngine.add(r,'gathering','seedsGrains',5000);FoodLotEngine.sync(r);
      const climate=()=>{S.environment.byRegion.r1.current={day:S.day,regionId:'r1',temperatureC:25,relativeHumidityPct:40,precipitationMm:0,windKmh:3};};
      const runDay=()=>{climate();CivEngine.workRegion(r,r.id,seasons[season()]);
        const cohorts=r.civ.last.workPlan.cohorts;check(cohorts.every(g=>Object.values(g.jobs).reduce((n,v)=>n+v,0)<=g.capacity+1e-7),'Doppio lavoro');
        check(Math.abs(r.civ.lastWoodLedger.unattributed||0)<1e-7,'Legna non riconciliata');};
      const attempt=async id=>{const trace={id};const ok=await EventLab.evaluateNowAsync(null,trace);r=S.regions.r1;return {ok,reason:trace.reason};};
      const open=async id=>{const x=await attempt(id);check(x.ok,id+': '+x.reason);if(S.pending)modalEvent();};
      const event=catalog.events.find(e=>e.id==='sale-tracce-acqua');
      for(let d=1;d<=4;d++){S.day=d;runDay();check(!await await (await attempt(event.id)).ok,'Osservazione prima di cinque albe');}
      S.day=5;runDay();
      // Solo lo scheduler originale sceglie giornate favorevoli/sfavorevoli.
      let adverse=0;
      while(!EventSchedule59.assess(event,null,S.day,S.world.seed).eligible){check(!await await (await attempt(event.id)).ok,'Chance ignorata');adverse++;S.day++;runDay();check(S.day<60,'Nessuna finestra nel limite del test');}
      await open(event.id);check(S.pending?.eventId===event.id&&await acknowledgeDiscoveryAsync(),'Osservazione non informativa');r=S.regions.r1;S.day++;runDay();
      const timeline=[];
      for(let n=0;n<2;n++){
        const previous=timeline.at(-1);if(previous)while(S.day<previous.choiceDay+5){S.day++;runDay();}
        await open('sale-prove-acqua');const choiceDay=S.day;const ev=pendingEventData();
        const ch=ev.choices.findIndex(c=>c[2]==='fuoco');check(ch>=0,'Scelta fuoco assente');
        await resolveEventAsync(ch);r=S.regions.r1;check(!S.pending&&r.saltResearch.queued,'Prenotazione non registrata');
        S.day++;runDay();check(r.saltResearch.active,'Lavoro non impegnato');
        check(r.civ.lastWoodLedger.entries.find(x=>x.activity==='esperimento-sale').spent===1,'Addebito legna prova');
        const a=r.saltResearch.active;check(a.cost.paid&&a.cost.work===2&&a.cost.wood===1,'Costi prova errati');
        const before=JSON.stringify(a);await saveAsync();S=normalizeSave(await readPersisted());r=S.regions.r1;
        check(JSON.stringify(r.saltResearch.active)===before,'Prova persa al caricamento');
        while(S.day<a.finishDay){S.day++;runDay();}
        check(!r.saltResearch.active&&SaltEvaporationEngine.unreviewed(r)?.outcome==='useful','Prova non conclusa utile');
        check(!await await (await attempt('sale-procedimento')).ok,'Scoperta prima della revisione');
        await open('sale-residuo-prove');check(S.pending.saltTrialId===a.id,'Revisione prova errata');
        check(EventLab.event(S.pending).title==='Ciò che rimane','Titolo duplicato dal resoconto');
        check(await acknowledgeDiscoveryAsync(),'Revisione non applicata');r=S.regions.r1;check(!SaltEvaporationEngine.pendingReview(S),'Revisione persa');
        check(!await await (await attempt('sale-residuo-prove')).ok,'Doppio resoconto');
        timeline.push({choiceDay,started:a.startedDay,finished:a.finishDay,reviewed:S.day});
      }
      S.day++;runDay();const stock=r.salt;await open('sale-procedimento');check(TechnologyEngine.known('evaporazione-sale'),'Tecnologia assente');
      check(!TechnologyEngine.known('salatura'),'Salatura acquisita erroneamente');check(r.salt===stock,'Sale prodotto dalla scoperta');
      check(await acknowledgeDiscoveryAsync(),'Scoperta non confermata');r=S.regions.r1;
      check(!await await (await attempt('sale-procedimento')).ok,'Scoperta ripetuta');
      // Quota reale assegnata dall'economia: solo estrazione, nessun altro consumo di sale.
      for(const k of WORK_NAMES)S.priorities[k]=0;S.priorities.estrazione=0;S.priorities.produzione=1;
      r.local=r.local||{};r.local.priorities={...S.priorities};r.local.extraction={materiali:0,argilla:0,pietra:0,sale:0};
      r.saltProduction={method:'fuoco',priority:1};S.day++;runDay();
      check(r.saltResearch.production.active?.preparationWork===1,'Preparazione non finanziata');
      check(r.saltResearch.production.active.cost.wood===0,'Legna bruciata prima del riscaldamento');
      const batch=r.saltResearch.production.active;
      S.day++;runDay();
      check(Math.abs(batch.cost.work-3)<1e-8&&Math.abs(batch.cost.wood-.8)<1e-8,'Costi per fasi errati');
      check(batch.activeDays>=2,'Meno di due albe attive');r.saltProduction.priority=0;
      check(Math.abs(r.salt-stock-.6)<1e-8,'Sale non consegnato alle scorte '+JSON.stringify({stock,salt:r.salt,production:r.saltResearch.production,last:r.civ.last.saltEvaporation,meal:r.mealSaltExperience}));check(r.ecology.deposits.sale.stock===0,'Fonte consumata');
      const expected=JSON.stringify(r.saltResearch);await saveAsync();S=normalizeSave(await readPersisted());r=S.regions.r1;
      check(JSON.stringify(r.saltResearch)===expected&&TechnologyEngine.known('evaporazione-sale'),'Persistenza non coerente');
      S.day++;runDay();check(Math.abs(r.salt-stock-.6)<1e-8,'Consegna duplicata');
      const ledger=S.eventLab.ledger['sale-residuo-prove'];check(ledger?.count===2&&ledger.history.length===2,'Occorrenze resoconti errate '+JSON.stringify(ledger));
      const evaporationSalt=r.salt;r.local.priorities.estrazione=1;r.local.priorities.produzione=0;
      r.ecology.deposits.sale={kind:'surface',stock:10,accessibilita:1,scoperto:true};r.local.extraction={materiali:0,argilla:0,pietra:0,sale:1};
      S.day++;runDay();check(r.ecology.deposits.sale.stock<10&&r.salt>evaporationSalt,'Estrazione solida non conservata');
      check(Math.abs((10-r.ecology.deposits.sale.stock)-(r.salt-evaporationSalt))<1e-8,'Estrazione solida duplicata');
      check(!SaltEvaporationEngine.source(r),'Fonte solida scambiata per salamoia');
      return {timeline,adverse,day:S.day,evaporationSalt,solidExtracted:r.salt-evaporationSalt,technology:TechnologyEngine.known('evaporazione-sale')};
    }""")
    assert not errors, errors
    print('PASS integrazione controllata: osservazione → scelte → lavoro → due resoconti → scoperta → produzione → scorte, salvataggio e caricamento;', result)
    browser.close()
