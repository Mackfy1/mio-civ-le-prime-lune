"""Sei gruppi deterministici su professioni, fasi, coorti, edilizia e persistenza."""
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
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    result=game.evaluate("""async () => {
      const check=(v,m)=>{if(!v)throw Error(m);},near=(a,b,m)=>check(Math.abs(a-b)<1e-7,m+': '+a+' / '+b);
      const catalog=S.unifiedCatalog,techs=S.technologyCatalog,e=SaltEvaporationEngine;
      const fresh=()=>{S=baseState('excel',null,'auto',40,true);S.unifiedCatalog=catalog;S.technologyCatalog=techs;S.origin.seen=true;mainMenuHide();closeModal();
        const r=Object.values(S.regions).find(r=>r.pop>0);r.ecology.deposits.sale.scoperto=true;r.wood=100;r.material=100;r.animalMaterial=0;r.fibers=10;r.salt=0;
        r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',5000);FoodLotEngine.sync(r);
        S.environment.byRegion[r.id].current={day:S.day,temperatureC:25,relativeHumidityPct:40,precipitationMm:0};
        return r;};
      const known=r=>{TechnologyEngine.discover('evaporazione-sale');r.saltProduction={method:'fuoco',priority:1};};
      const only=(r,k)=>{S.priorities=Object.fromEntries(WORK_NAMES.map(x=>[x,x===k?1:0]));r.local={priorities:{...S.priorities},extraction:{materiali:1,sale:0},harvest:{},hunt:{},policy:null};};
      const work=r=>{CivEngine.workRegion(r,r.id,seasons[season()]);const last=r.civ.last;
        const total=Object.values(last.workByActivity).reduce((n,v)=>n+v,0);check(total<=last.work+1e-7,'Lavoro oltre capacità');
        check(last.workPlan.cohorts.every(g=>Object.values(g.jobs).reduce((n,v)=>n+v,0)<=g.capacity+1e-7),'Coorti duplicate');
        near(r.civ.lastWoodLedger.unattributed,0,'Legna non riconciliata');return last;};
      let r=fresh();check(WORK_NAMES.length===9,'Non nove professioni');check(!allowedActions().includes('produzione')&&allowedActions().includes('costruzione'),'Sblocco prematuro');
      for(const value of [1,4]){const shares=EconomicVBA.shares(Object.fromEntries(WORK_NAMES.map(k=>[k,value])),Object.fromEntries(WORK_NAMES.map(k=>[k,true])));for(const v of Object.values(shares))near(v,1/9,'Quote uguali');}
      near(EconomicVBA.weight(1)/EconomicVBA.weight(4),4,'Pesi cambiati');check(EconomicVBA.weight(0)===0,'Priorità zero');known(r);check(S.priorities.produzione===0,'Priorità attivata automaticamente');
      // Fuoco: progresso parziale, due fasi, stop senza combustibile e niente maturazione da calendario.
      let wood=r.wood,used=0;for(let day=1;day<=4;day++){S.day=day;used+=e.produce(r,day,.25,S).workUsed;}check(e.ensure(r).production.active.phase==='heating','Preparazione parziale');near(r.wood,wood,'Combustibile in preparazione');
      S.day=5;used+=e.produce(r,5,.5,S).workUsed;const active=e.ensure(r).production.active;
      const snapshot=JSON.stringify(active);e.produce(r,5,99,S);check(JSON.stringify(active)===snapshot,'Doppio tick');
      S=normalizeSave(structuredClone(S));r=S.regions[r.id];check(e.ensure(r).production.active.heatingWork===.5,'Progresso perso al caricamento');
      const stored=r.wood;r.wood=0;S.day=20;e.step(r,20,S);e.produce(r,20,10,S);check(r.salt===0&&e.ensure(r).production.active.heatingWork===.5,'Avanzamento senza fuoco');r.wood=stored;
      r.saltProduction.priority=0;S.day=21;e.produce(r,21,10,S);check(r.salt===0,'Priorità zero produce');r.saltProduction={method:'sole',priority:1};
      for(let day=22;day<=27&&e.ensure(r).production.active;day++){S.day=day;used+=e.produce(r,day,.25,S).workUsed;}
      near(r.salt,.6,'Resa fuoco');near(used,3,'Lavoro fuoco');near(wood-r.wood,.8,'Legna fuoco');check(e.ensure(r).production.batches[0].method==='fuoco','Metodo lotto trasformato');
      // Sole: dieci albe dalla preparazione completa, senza quota in attesa; raccolta parziale.
      r=fresh();known(r);r.saltProduction.method='sole';used=0;for(let day=1;day<=2;day++){S.day=day;used+=e.produce(r,day,.5,S).workUsed;}
      const finish=e.ensure(r).production.active.finishDay;check(finish===12,'Attesa sole errata');only(r,'produzione');
      for(let day=3;day<finish;day++){S.day=day;e.step(r,day,S);check(e.productionDemand(r,day,S)===0,'Lavoro in attesa');const p=WorkEngine.plan(r,CivEngine.ensure(r),10,'Estate');check(p.assignments.produzione===0,'Quota improduttiva');}
      for(let day=finish;day<=finish+1;day++){S.day=day;e.step(r,day,S);used+=e.produce(r,day,.1,S).workUsed;}near(r.salt,.6,'Resa sole');near(used,1.2,'Lavoro sole');
      // Separazione reale in CivEngine e restrizioni coorti.
      r=fresh();known(r);only(r,'produzione');let last=work(r);check(last.workByActivity.produzione>0&&!last.workByActivity.estrazione,'Produzione dipende da estrazione');S.day++;last=work(r);near(r.salt,.6,'Produzione tramite CivEngine');
      r=fresh();known(r);only(r,'estrazione');last=work(r);check(!r.saltResearch.production.active&&last.workByActivity.estrazione>0,'Estrazione avvia produzione');
      only(r,'produzione');S.workCustom.access.produzione='nessuno';let plan=WorkEngine.plan(r,r.civ,10,'Estate');check(plan.assignments.produzione===0,'Divieto ignorato');
      S.workCustom.access.produzione='femmine';plan=WorkEngine.plan(r,r.civ,10,'Estate');check(plan.cohorts.every(g=>g.sex==='f'||!(g.jobs.produzione>0)),'Restrizione sesso ignorata');
      r=fresh();only(r,'costruzione');last=work(r);check(last.equipment.constructionWork>0&&last.toolProduction===0,'Costruzione richiede artigiani');WorkMetricsEngine.capture();near(S.metrics.workHistory.at(-1).assigned,Object.values(last.workByActivity).reduce((a,v)=>a+v,0),'Statistiche duplicate');check(S.metrics.workHistory.at(-1).act_costruzione>0,'Storico costruttori assente');
      r=fresh();only(r,'artigianato');for(const k of EquipmentEngine.keys)r.civ.tools[k]=0;last=work(r);check(last.toolProduction>0&&last.construction===0&&last.workByActivity.costruzione===0,'Artigiani costruiscono strutture');
      // Usura passiva intatta, riparazioni pagate e limitate al danno.
      r=fresh();const c=CivEngine.ensure(r);c.infrastructure.ripari=10;EquipmentEngine.wearHousing(c);check(c.infrastructure.ripari<10,'Usura rimossa');
      EquipmentEngine.setDirective(c,'constructionPolicy','new',0);EquipmentEngine.setDirective(c,'constructionPolicy','maintenance',0);check(!EquipmentEngine.constructionDemand(r,c),'Manutenzione occulta');EquipmentEngine.setDirective(c,'constructionPolicy','maintenance',1);
      const beforeWood=r.wood,repair=EquipmentEngine.repair(r,c,10);check(repair.workUsed>0&&r.wood<beforeWood,'Riparazione gratuita');near(c.infrastructure.ripari,10,'Capacità superiore alla struttura originale');check(EquipmentEngine.repair(r,c,10).workUsed===0,'Doppia riparazione');
      c.infrastructure.ripari=10;EquipmentEngine.wearHousing(c);EquipmentEngine.setDirective(c,'constructionPolicy','new',0);EquipmentEngine.setDirective(c,'constructionPolicy','maintenance',1);only(r,'costruzione');last=work(r);check(last.constructionDetails.maintenance.workUsed>0,'Manutenzione fuori budget');
      r=fresh();r.civ.infrastructure.ripari=10;r.civ.shelterRecovery={wood:10,material:10};r.civ.shelterDismantleTarget=2;EquipmentEngine.setDirective(r.civ,'constructionPolicy','new',0);EquipmentEngine.setDirective(r.civ,'constructionPolicy','maintenance',0);only(r,'artigianato');
      last=work(r);check(last.constructionDetails.dismantling===0&&r.civ.shelterDismantleTarget===2,'Smontaggio senza costruttori');
      only(r,'costruzione');S.day++;last=work(r);check(last.constructionDetails.dismantling>0&&last.workByActivity.costruzione>=last.constructionDetails.dismantling,'Smontaggio non finanziato');
      // Due regioni indipendenti e ricaricamento dei nuovi controlli.
      r=fresh();known(r);const other=S.regions.r1;other.pop=10;other.wood=10;other.salt=0;other.ecology.deposits.sale={kind:'brine',scoperto:true,stock:0};other.saltProduction={method:'sole',priority:1};
      S.day=1;e.produce(r,1,.5,S);e.produce(other,1,.25,S);near(e.ensure(r).production.active.preparationWork,.5,'Prima regione');near(e.ensure(other).production.active.preparationWork,.25,'Seconda regione');
      S.priorities.produzione=2;S.priorities.costruzione=3;EquipmentEngine.setDirective(r.civ,'constructionPolicy','new',2);EquipmentEngine.setDirective(r.civ,'constructionPolicy','maintenance',1);S=normalizeSave(structuredClone(S));check(S.priorities.produzione===2&&S.priorities.costruzione===3,'Priorità perse');check(EquipmentEngine.setting(S.regions[r.id].civ,'constructionPolicy','maintenance')===1,'Politica persa');
      check(UnifiedWorkContract514.activities.length===9,'Contratto non esteso');check(WorkMetricsEngine.keys.includes('produzione')&&WorkMetricsEngine.keys.includes('costruzione'),'Metriche non estese');
      showDirective('produzione');check(document.querySelectorAll('#overlay .mc-salt-production').length===2,'Direttiva Produzione mancante');
      showDirective('costruzione');let policy=document.querySelector('[data-internal-section=constructionPolicy][data-internal-key=maintenance]');policy.value='1';policy.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(EquipmentEngine.globalSetting('constructionPolicy','maintenance')===1,'Controllo manutenzione non applicato');
      showDirective('estrazione');check(!document.querySelector('#overlay .mc-salt-production'),'Produzione rimasta in Estrazione');
      return {groups:6,professions:9,fire:'3 lavoro / .8 legna, fasi e pause',sun:'1 + .2 lavoro, 10 albe',construction:'budget separati e manutenzione pagata',cohorts:'consuetudini e bilanci',persistence:'due regioni e stato parziale'};
    }""")
    assert not errors,errors
    print('PASS professioni Produzione/Costruzione',result)
    browser.close()
