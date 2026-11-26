"""Controlli DOM mirati UI-01–UI-13, fixture sintetiche; nessun collaudo visivo."""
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
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    game = page.frame(name='gameFrame')
    assert game
    game.evaluate(PERSISTENCE_TEST_JS)
    result=game.evaluate("""async () => {
      const check=(v,m)=>{if(!v)throw Error(m);};
      const catalog=S.unifiedCatalog,techs=S.technologyCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=techs;S.origin.seen=true;mainMenuHide();closeModal();
      let r=S.regions.r1;const d=def('r1');
      r.ecology.deposits.sale={kind:'brine',scoperto:false,stock:750,accessibilita:0};
      let h=regionKnowledgeParameterHtml(d,r,'acqua');check(!h.includes('Acque salmastre')&&h.includes('Acqua dolce disponibile'),'Fonte sconosciuta rivelata');
      r.ecology.deposits.sale.scoperto=true;h=regionKnowledgeParameterHtml(d,r,'acqua');check(h.includes('Fonte riconosciuta')&&!h.includes('tracce chiare'),'Conoscenza anticipata');
      const lab=RegionalLabResourceCards.render(r,EXCEL_REGION_MODEL.regions.r1);check(lab.includes('inesauribile')&&!lab.includes('giacimento 750'),'Fonte DEV finita');
      r.ecology.deposits.sale.kind='surface';check(RegionalLabResourceCards.render(r,EXCEL_REGION_MODEL.regions.r1).includes('giacimento 750'),'Deposito solido senza quantità');r.ecology.deposits.sale.kind='brine';
      check(r.ecology.deposits.sale.stock===750,'Deposito modificato');
      // Prova realmente registrata dal motore in ambiente controllato.
      r.wood=20;S.environment.byRegion.r1.current={temperatureC:25,relativeHumidityPct:40,precipitationMm:0};
      check(SaltEvaporationEngine.start(S,'fuoco').ok,'Avvio fixture');SaltEvaporationEngine.commitTrial(r,S.day,2,S);S.day+=2;SaltEvaporationEngine.step(r,S.day,S);
      const t=SaltEvaporationEngine.unreviewed(r),n=SaltEvaporationEngine.narrative(r,t.id);
      check(!n.includes('alba')&&!n.includes('ripetendo')&&n.includes('granelli'),'Prosa anticipatrice');
      const entry=ProjectCenter.snapshot().completed.find(x=>x.technology==='evaporazione-sale'),fields=Object.fromEntries(ProjectCenter.diaryFields(entry.attempt));
      check(fields.Durata==='2 albe'&&fields['Condizioni osservate'].includes('25,0')&&fields.Inizio==='Alba 1','Diario incompleto '+JSON.stringify(fields));
      const recorded=JSON.stringify(entry.attempt.environmentSnapshot);S.devMode=false;
      const plain=ProjectCenter.diaryDetails(entry.attempt);check(!/°C|% umidità|mm di pioggia|Lavoro svolto/.test(plain)&&plain.includes('Acqua salmastra'),'Diario giocatore troppo tecnico');
      S.devMode=true;check(ProjectCenter.diaryDetails(entry.attempt).includes('Diagnostica DEV')&&ProjectCenter.diaryDetails(entry.attempt).includes('°C'),'Diagnostica DEV persa');
      check(JSON.stringify(entry.attempt.environmentSnapshot)===recorded,'Snapshot alterato dalla narrativa');
      // Le conoscenze di fixture servono esclusivamente a collaudare la visibilità.
      for(const dev of [false,true]){S.devMode=dev;const h=extractionPriorityHtml();for(const key of ['rame','stagno','ferro'])check(!h.includes('data-extract-material="'+key+'"'),'Metallo anticipato '+key);check(!h.includes('Sale naturale'),'Sale solido anticipato');}
      check(lab.includes('Rame')&&lab.includes('Stagno')&&lab.includes('Ferro'),'Laboratorio incompleto');
      TechnologyEngine.discover('metallurgia-rame');let html=extractionPriorityHtml();check(html.includes('data-extract-material="rame"')&&!html.includes('data-extract-material="ferro"'),'Conoscenza metalli confusa');
      check(!html.includes('mc-salt-production'),'Produzione anticipata');TechnologyEngine.discover('evaporazione-sale');
      S.priorities.produzione=0;r.saltProduction={method:'fuoco',priority:1};
      check(saltProductionStatus(r).reason.includes('professione Produzione è inattiva'),'Motivo priorità assente');
      S.priorities.produzione=1;r.civ.last.workPlan={planned:{produzione:2},eligible:{produzione:true}};S.extraction={materiali:0,argilla:0,pietra:0,sale:0};
      check(saltProductionStatus(r).reason.includes('parzialmente'),'Quota <3 non spiegata');r.wood=0;check(saltProductionStatus(r).reason.includes('Manca legna'),'Deficit legna assente');r.wood=20;
      r.saltProduction.priority=0;check(saltProductionStatus(r).status==='Lavorazione inattiva','Stato inattivo errato');r.saltProduction.priority=1;
      r.saltResearch.production.active={method:'fuoco',status:'active',phase:'heating',preparedDay:S.day-1,heatingWork:0,finishDay:S.day+2};check(saltProductionStatus(r).status==='Riscaldamento','Stato lotto errato');r.saltResearch.production.active=null;
      r.civ.last.saltEvaporation={produced:.6,consumed:.02};check(saltProductionPanel().includes('Prodotte 0,600'),'Produzione registrata non visibile');
      const solid=S.regions.r2;solid.pop=1;solid.ecology.deposits.sale={kind:'surface',scoperto:true,stock:10,accessibilita:1};
      html=extractionPriorityHtml();check(!html.includes('mc-salt-production')&&html.includes("Incrostazioni e cristalli lasciati dall'acqua o affiorati nel terreno."),'Ordine o descrizione gruppo sale');solid.pop=0;
      showDirective('produzione');let panel=document.querySelector('details[data-directive-region=r1]');check(panel&&!panel.open,'Produzione non richiudibile');
      panel.open=true;const select=panel.querySelector('[data-production-setting=priority]');select.value='2';select.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();panel=document.querySelector('details[data-directive-region=r1]');panel.open=false;panel.open=true;
      r=S.regions.r1;check(r.saltProduction.priority===2&&document.querySelector('[data-production-region=r1][data-production-setting=priority]').value==='2','Preferenze perse');check((await window.readMioCivPersisted()).regions.r1.saltProduction.priority===2,'Preferenze non salvate');
      const second=S.regions.r2;second.wood=7;second.material=0;second.animalMaterial=0;second.pop=0;r.material=10;r.animalMaterial=3;r.wood=20;r.salt=.6;
      const stock=JSON.stringify(Object.values(S.regions).map(x=>[x.id,x.wood,x.material,x.animalMaterial,x.salt]));
      showInfo('materials');const modal=document.getElementById('overlay');
      check(modal.textContent.includes('Materiali di base')&&!modal.textContent.includes('Materiali complessivi'),'Gerarchia ambigua');
      const overview=modal.querySelector('.mc-stock-overview');check(overview.textContent.includes('27,00')&&overview.textContent.includes('10,00')&&overview.textContent.includes('7,00')&&overview.textContent.includes('3,00'),'Totali stock errati '+overview.textContent);
      let details=[...modal.querySelectorAll('details.mc-region-details')];check(details.length>=2&&details.every(x=>!x.open),'Regioni non inizialmente chiuse');
      details[0].open=true;check(!details[1].open,'Apertura non indipendente');
      check(details.some(x=>x.querySelector('summary').textContent===displayName('r2')&&x.textContent.includes('7,00')),'Scorta isolata di legname persa');
      check(stock===JSON.stringify(Object.values(S.regions).map(x=>[x.id,x.wood,x.material,x.animalMaterial,x.salt])),'Scorte mutate dal rendering');
      showInfo('population');check(document.querySelectorAll('#overlay .mc-metrics .mc-metric').length===6,'KPI comunità alterati');
      details=[...document.querySelectorAll('#overlay details.mc-region-details')];check(details.length===1&&!details[0].open&&details[0].querySelector('summary').textContent.includes('40 abitanti'),'Comunità non richiudibile');
      showInfo('food');details=[...document.querySelectorAll('#overlay details.mc-region-details')];check(details.length>=2&&details.every(x=>!x.open),'Riquadri risorse non chiusi');check(document.getElementById('overlay').textContent.includes('Legname · tutti i territori'),'Aggregato combustibile assente');
      return {groups:4,knowledge:'progressiva',diary:'durata e clima reali',extraction:'filtri, priorità e stato conservati',stocks:'totali e dettagli indipendenti',community:'6 KPI conservati'};
    }""")
    summary=game.locator('#overlay details.mc-region-details > summary').first
    summary.focus()
    summary.press('Enter')
    assert summary.evaluate('(s) => s.parentElement.open')
    summary.press('Space')
    assert not summary.evaluate('(s) => s.parentElement.open')
    assert not errors, errors
    print('PASS UI RICERCA-02',result)
    browser.close()
