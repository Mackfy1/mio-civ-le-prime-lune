"""Preparatore DEV: cinque albe di familiarità nel motore, scheduler e passaggio alla scelta."""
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
    page.on('dialog',lambda dialog:dialog.accept())
    game.evaluate(PERSISTENCE_TEST_JS)
    result = game.evaluate("""async () => {
      const check=(v,m)=>{if(!v)throw Error(m);};
      const catalog=S.unifiedCatalog,techs=S.technologyCatalog,api=MioCivEventTestV5;
      const verifyPersisted=async label=>{
        const disk=await window.readMioCivPersisted();
        for(const key of ['devConfiguration','pending','eventLab','regions','day']){
          check(JSON.stringify(disk[key])===JSON.stringify(S[key]),label+': RAM/IDB divergenti: '+key);
        }
      };
      const setup=async (id,mode='prepared',world='excel',seed=null)=>{
        ui.decisionChainActive=false;closeModal();
        const suggestion=await api.prepareAsync(id,'prepare');
        check(!suggestion.unsupported.some(x=>x.includes('nativo')),'Evento non riconosciuto');
        const selector=document.getElementById('devScenarioMode');
        selector.value=mode;selector.dispatchEvent(new Event('change',{bubbles:true}));
        document.getElementById('devSetupConfirmAgain').click();
        document.getElementById('devStartNew').click();
        document.getElementById('worldMode').value=world;
        if(seed)document.getElementById('worldSeed').value=seed;
        document.getElementById('confirmNewWorld').click();
        await window.waitForMioCivOperation();
        check(S.devMode&&S.devConfiguration?.scenarioPreparation,'Nuovo mondo DEV non pubblicato');
        await verifyPersisted('Nuovo mondo '+id);
        return S.devConfiguration.eventTarget;
      };
      for(const id of ['sale-tracce-acqua','sale-prove-acqua','sale-residuo-prove','sale-procedimento']){
        const target=await setup(id);const report=S.devConfiguration.scenarioPreparation;
        check(target.status!=='unsupported','Evento escluso '+id);
        check(report.eventId==='sale-tracce-acqua','Ingresso catena errato '+id);
        check(report.applied.some(x=>x.id==='dev-saline-observation'),'Adattatore non applicato '+JSON.stringify(report));
        const r=SaltEvaporationEngine.main(S);check(r&&r.saltResearch.familiarityDays===5&&S.day===5,'Familiarità non elaborata');
        check(!r.saltResearch.trials.length&&!r.saltResearch.active&&!TechnologyEngine.known('evaporazione-sale'),'Storia falsificata');
        check(report.applied.find(x=>x.id==='dev-saline-observation').processedDays.join(',')==='1,2,3,4,5','Albe non distinte');
        check(report.applied.find(x=>x.id==='dev-saline-observation').missingTrialMaterials.some(x=>x.includes('argilla')),'Materiali mancanti non dichiarati');
      }
      let adverse=0,favorable=0;
      // Condizioni identiche, seed diversi: il preparatore non garantisce il tiro.
      for(let seed=1;seed<=20;seed++){
        const target=await setup('sale-tracce-acqua','prepared','procedurale','evap-dev-'+seed);
        const report=S.devConfiguration.scenarioPreparation;
        if(!report.validation.eligible)continue;
        if(target.status==='activated'){favorable++;check(S.eventLab.ledger['sale-tracce-acqua']?.status==='done','Osservazione assente');}
        else {adverse++;check(!S.eventLab.ledger['sale-tracce-acqua'],'Probabilità aggirata');check(target.reason.includes('Probabilità'),'Diagnosi tiro mancante '+target.reason);}
        if(adverse&&favorable)break;
      }
      check(adverse&&favorable,'Mancano esiti opposti del tiro');
      await setup('sale-tracce-acqua');
      if(S.pending?.information)check(await acknowledgeDiscoveryAsync(),'Presa visione salina fallita');
      let existing=SaltEvaporationEngine.main(S);existing.ecology.deposits.sale.stock=0;S.devConfiguration.eventTarget.status='pending';await api.attemptNewScenarioAsync();
      check(SaltEvaporationEngine.main(S).ecology.deposits.sale.stock===0,'Fonte inesauribile alterata');
      const event=catalog.events.find(e=>e.id==='sale-tracce-acqua');
      let steps=0;
      while(!S.eventLab.ledger[event.id]){
        const opened=await api.openChainDecisionAsync();
        if(opened.ok)break;
        check(opened.reason.includes('Probabilità'),'Diagnosi generica '+opened.reason);
        S.day++;EnvironmentEngine.step(S.environment,S.world,S.day);SaltEvaporationEngine.step(SaltEvaporationEngine.main(S),S.day,S);
        check(++steps<40,'Nessuna opportunità nel limite');
      }
      if(S.pending?.information)check(await acknowledgeDiscoveryAsync(),'Presa visione salina fallita');
      S.day++;EnvironmentEngine.step(S.environment,S.world,S.day);
      const next=await api.openChainDecisionAsync();check(next.ok&&S.pending?.eventId==='sale-prove-acqua','Passaggio alla scelta fallito '+JSON.stringify(next));
      modalEvent();check(EventLab.event(S.pending).choices.length===4,'Scelte perse');
      const r=SaltEvaporationEngine.main(S);check(!r.saltResearch.trials.length,'Prove create dalla ricerca');
      const live=structuredClone(S);await setup('sale-tracce-acqua','natural');
      check(!S.devConfiguration.scenarioPreparation.applied.length,'Adattatore nello scenario naturale');
      check(!Object.values(S.regions).some(r=>r.saltResearch?.familiarityDays>0),'Familiarità creata nel naturale');
      // Fonte assente: fallimento esplicito e nessuna modifica parziale.
      S=live;S.pending=null;S.iteration=0;
      for(const r of Object.values(S.regions))if(r.pop>0)r.ecology.deposits.sale=null;
      S.devConfiguration.eventTarget.status='pending';delete S.eventLab.ledger['sale-tracce-acqua'];
      await api.attemptNewScenarioAsync();check(S.devConfiguration.scenarioPreparation.skipped.some(x=>x.reason.includes('fonte salmastra')),'Diagnosi fonte assente');
      return {supported:4,familiarity:'cinque albe reali',favorable,adverse,next:next.eventId,natural:'invariato',missing:'fonte e argilla esplicite'};
    }""")
    print('PASS preparatore DEV evaporazione', result)
    browser.close()
