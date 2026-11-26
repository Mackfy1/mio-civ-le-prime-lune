"""Sei gruppi mirati per direttive generali/regionali: ereditarietà e motori reali."""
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
      const check=(v,m)=>{if(!v)throw Error(m);},eq=(x,y,m)=>check(JSON.stringify(x)===JSON.stringify(y),m);
      const catalog=S.unifiedCatalog,techs=S.technologyCatalog,E=EquipmentEngine;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=techs;S.origin.seen=true;mainMenuHide();closeModal();
      const a=S.regions.r1,b=S.regions.r2;b.pop=20;b.civ=CivEngine.createState(20);
      for(const r of [a,b]){r.wood=100;r.material=100;r.animalMaterial=0;r.fibers=10;r.clay=10;r.stone=10;r.salt=0;CivEngine.ensure(r);}
      check(Object.keys(a.civ.directiveOverrides).length===0&&Object.keys(b.civ.directiveOverrides).length===0,'Nuova partita non in eredità');
      for(const section of Object.keys(E.directiveDefaults()))for(const key of Object.keys(E.directiveDefaults()[section])){
        E.setDirective(null,section,key,2);eq(E.setting(a.civ,section,key),2,'Prima eredità');eq(E.setting(b.civ,section,key),2,'Seconda eredità');
        E.setDirective(a.civ,section,key,0);E.setDirective(null,section,key,4);eq(E.setting(a.civ,section,key),0,'Zero sovrascritto');eq(E.setting(b.civ,section,key),4,'Generale non propagato');
        E.setDirective(a.civ,section,key,'inherit');eq(E.setting(a.civ,section,key),4,'Reset eredità');check(!Object.hasOwn(a.civ.directiveOverrides[section],key),'Copia invece di eredità');
      }
      // Riutilizzo delle mappe native, con primo override anche se local è null.
      for(const [kind,key,get] of [['harvest','legname',effectiveHarvest],['hunt','Cervo',effectiveHunt],['extraction','materiali',effectiveExtraction],['priorities','produzione',effectivePriorities]]){
        S[kind][key]=1;check(get(a.id)[key]===1&&get(b.id)[key]===1,'Eredità nativa');setLocalDirective(a.id,kind,key,'0');S[kind][key]=3;check(get(a.id)[key]===0&&get(b.id)[key]===3,'Override nativo perso');setLocalDirective(a.id,kind,key,'inherit');check(get(a.id)[key]===3,'Ripristino nativo');
      }
      S.workDirectives={production:{method:'fuoco',priority:1}};TechnologyEngine.discover('evaporazione-sale');
      for(const r of [a,b]){r.ecology.deposits.sale={kind:'brine',scoperto:true,stock:0};delete r.saltProduction;S.environment.byRegion[r.id].current={temperatureC:25,relativeHumidityPct:40,precipitationMm:0};}
      eq(SaltEvaporationEngine.settings(a),SaltEvaporationEngine.settings(b),'Produzione non ereditata');
      SaltEvaporationEngine.produce(a,1,.5,S);const batch=SaltEvaporationEngine.ensure(a).production.active,progress=batch.preparationWork;
      S.workDirectives.production.method='sole';check(SaltEvaporationEngine.settings(a).method==='sole'&&batch.method==='fuoco'&&batch.preparationWork===progress,'Lotto alterato dalla direttiva');
      b.saltProduction={priority:0};S.workDirectives.production.priority=4;check(SaltEvaporationEngine.productionDemand(b,2,S)===0,'Zero produzione ignorato');delete b.saltProduction.priority;check(SaltEvaporationEngine.settings(b).priority===4,'Ripristino produzione fallito');
      // Manufatti e manutenzione consumano le nuove impostazioni, non i campi legacy densi.
      S.workDirectives={craftGroups:{equipment:1,clothing:0},equipment:{artigianato:1},constructionPolicy:{new:0,maintenance:1}};
      E.setDirective(a.civ,'equipment','artigianato',0);
      for(const r of [a,b])for(const key of E.keys)r.civ.tools[key]=0;
      let resultA=E.craft(a,a.civ,{artigianato:10},E.prepare(a.civ,{artigianato:10})),resultB=E.craft(b,b.civ,{artigianato:10},E.prepare(b.civ,{artigianato:10}));
      check(resultA.production===0&&resultB.production>0,'Artigianato non usa impostazione effettiva');
      for(const r of [a,b]){r.civ.infrastructure.ripari=10;E.wearHousing(r.civ);}
      E.setDirective(a.civ,'constructionPolicy','maintenance',0);
      check(!E.constructionDemand(a,a.civ)&&E.constructionDemand(b,b.civ),'Domanda manutenzione non effettiva');
      resultA=E.construct(a,a.civ,{costruzione:5},E.prepare(a.civ,{}));resultB=E.construct(b,b.civ,{costruzione:5},E.prepare(b.civ,{}));
      check(resultA.buildersUsed===0&&resultB.maintenance.workUsed>0,'Manutenzione non rispetta override');
      const physical=JSON.stringify([a.saltResearch,a.civ.buildProgress,a.civ.infrastructureDamage,b.civ.infrastructure]);
      E.setDirective(null,'constructionPolicy','new',1);E.setDirective(a.civ,'constructionGroups','ripari',0);E.setDirective(null,'constructionGroups','ripari',2);
      check(E.setting(a.civ,'constructionGroups','ripari')===0&&E.setting(b.civ,'constructionGroups','ripari')===2,'Gruppi edilizi non ereditati');
      eq(physical,JSON.stringify([a.saltResearch,a.civ.buildProgress,a.civ.infrastructureDamage,b.civ.infrastructure]),'Parametri alterano stato fisico');
      resultA=E.construct(a,a.civ,{costruzione:5},E.prepare(a.civ,{}));resultB=E.construct(b,b.civ,{costruzione:5},E.prepare(b.civ,{}));
      check(resultA.buildersUsed===0&&resultB.constructionWork>0,'Nuove opere non rispettano gruppi regionali');
      b.saltProduction.priority=0;if(!await saveAsync())throw Error('Commit fixture fallito');S=normalizeSave((await window.readMioCivPersisted()));
      check(E.setting(S.regions.r1.civ,'equipment','artigianato')===0&&E.setting(S.regions.r2.civ,'equipment','artigianato')===1,'Persistenza override');
      check(S.regions.r1.saltResearch.production.active.method==='fuoco','Persistenza metodo lotto');S.workDirectives.production={method:'sole',priority:4};check(SaltEvaporationEngine.settings(S.regions.r2).priority===0,'Zero produttivo perso al caricamento');
      // Migrazione conservativa di una candidata precedente: priorità regionali mantenute.
      const legacy=structuredClone(S.regions.r1.civ);delete legacy.directiveInheritance;delete legacy.directiveOverrides;legacy.equipmentConfig.artigianato.priority=3;E.ensure(legacy);check(E.setting(legacy,'equipment','artigianato')===3,'Impostazioni pregresse perse');check(!Object.hasOwn(legacy.directiveOverrides.equipment||{},'raccolta'),'Default pregresso copiato come override');
      S.unlocked.pesca=true;S.unlocked.allevamento=true;S.unlocked.coltivazione=true;
      for(const kind of WORK_NAMES){showDirective(kind);const panel=document.querySelector('[data-unified-directive]');check(panel&&panel.dataset.unifiedDirective===kind,'Finestra non uniforme '+kind);const regions=panel.querySelectorAll('details[data-directive-region]');check(regions.length===2&&[...regions].every(x=>!x.open),'Regioni non chiuse '+kind);}
      showDirective('artigianato');let el=document.querySelector('[data-internal-section="craftGroups"][data-internal-key="equipment"]:not([data-internal-region])');el.value='3';el.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(E.globalSetting('craftGroups','equipment')===3,'Controllo generale non collegato');
      let row=document.querySelector('[data-directive-region="r1"]');row.open=true;el=row.querySelector('[data-internal-section="craftGroups"][data-internal-key="equipment"]');el.value='0';el.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(E.setting(S.regions.r1.civ,'craftGroups','equipment')===0&&E.setting(S.regions.r2.civ,'craftGroups','equipment')===3,'Controllo regionale non collegato');
      row=document.querySelector('[data-directive-region="r1"]');check(row.open,'Apertura persa al refresh');el=row.querySelector('[data-internal-section="craftGroups"][data-internal-key="equipment"]');el.value='inherit';el.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(E.setting(S.regions.r1.civ,'craftGroups','equipment')===3,'Controllo reset non collegato');
      showDirective('raccolta');let native=document.querySelector('[data-harvest=legname]');native.value='2';native.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();
      check(effectiveHarvest('r1').legname===2&&effectiveHarvest('r2').legname===2,'UI raccolta generale scollegata');
      native=document.querySelector('[data-directive-region=r1] [data-local-kind=harvest][data-local-key=legname]');native.value='0';native.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(effectiveHarvest('r1').legname===0&&effectiveHarvest('r2').legname===2,'UI raccolta regionale scollegata');
      showDirective('produzione');native=document.querySelector('[data-production-setting=method]:not([data-production-region])');native.value='fuoco';native.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(SaltEvaporationEngine.settings(S.regions.r2).method==='fuoco','Metodo generale UI scollegato');
      const r=S.regions.r1;r.saltProduction={priority:1};S.priorities.produzione=0;check(saltProductionStatus(r).status.includes('Professione inattiva'),'Stato professione confuso');S.priorities.produzione=1;r.local.priorities.produzione=1;check(!saltProductionStatus(r).status.includes('Professione inattiva'),'Attesa confusa con inattività');
      return {groups:6,inheritance:'generale, override 0, reset singolo',engines:'produzione, artigianato, manutenzione',physical:'lotti e progressi preservati',persistence:'nuove partite e candidata precedente',ui:'nove direttive e sezioni regionali chiuse'};
    }""")
    assert not errors,errors
    print('PASS direttive generali/regionali',result)
    browser.close()
