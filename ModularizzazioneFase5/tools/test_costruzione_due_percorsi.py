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
 const check=(v,m)=>{if(!v)throw Error(m);},near=(a,b,m)=>check(Math.abs(a-b)<1e-7,m+': '+a+' / '+b),E=EquipmentEngine;
 const catalog=S.unifiedCatalog,techs=S.technologyCatalog;
 const fresh=()=>{S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=techs;S.origin.seen=true;mainMenuHide();closeModal();const r=S.regions.r1;CivEngine.ensure(r);r.wood=100;r.material=100;r.animalMaterial=0;r.fibers=10;r.clay=100;r.stone=100;return r;};
 const set=(r,s,k,v)=>E.setDirective(r.civ,s,k,v);
 const onlyShelter=r=>{for(const k of E.infra){set(r,'infrastructure',k,k==='ripari'?1:0);set(r,'repairBuildings',k,k==='ripari'?1:0);}r.civ.infrastructure.ripari=10;E.wearHousing(r.civ);};
 const run=(r,b=5)=>E.construct(r,r.civ,{costruzione:b},E.prepare(r.civ,{}),0);
 // 1: quattro politiche; priorità incrociate e gruppo 0.
 for(const [n,m] of [[1,0],[0,1],[1,1],[0,0]]){const r=fresh();onlyShelter(r);set(r,'constructionPolicy','new',n);set(r,'constructionPolicy','maintenance',m);const wood=r.wood,mat=r.material,result=await run(r);check((result.maintenance.workUsed>0)===!!m,'Politica manutenzione '+n+m);check((result.constructionWork>0)===!!n,'Politica nuove '+n+m);check(result.buildersUsed<=5+1e-7,'Budget duplicato');near(wood-r.wood,result.woodUsed,'Legna');near(mat-r.material,result.materialUsed,'Materiali');}
 for(const [n,m,g] of [[0,1,1],[1,0,1],[1,1,0]]){const r=fresh();onlyShelter(r);set(r,'constructionPolicy','new',1);set(r,'constructionPolicy','maintenance',1);set(r,'infrastructure','ripari',n);set(r,'repairBuildings','ripari',m);set(r,'constructionGroups','ripari',g);const x=await run(r);check((x.maintenance.workUsed>0)===!!m,'Percorsi dipendenti');check((x.constructionWork>0)===!!(n&&g),'Gruppo/edificio non rispettato');}
 // 2: danni da usura vera, preview, limite risorse e costo originale.
 let r=fresh();onlyShelter(r);let c=r.civ;const damage=c.infrastructureDamage.ripari.elementary,recipe=ConstructionTechniqueEngine.cost('elementary',null,c.infrastructureConfig.ripari);check(damage>0,'Danno reale assente');
 const preview=E.repair(structuredClone(r),structuredClone(c),.001,true);const before=structuredClone(r);let x=E.repair(r,c,.001);near(x.workUsed,preview.workUsed,'Preview differente');check(x.capacity>0&&x.capacity<damage,'Riparazione non parziale');near(before.wood-r.wood,x.capacity*recipe.realWorkLot/recipe.capacityLot*recipe.costW,'Formula legna');check(x.workUsed<=.001+1e-7,'Lavoro inventato');
 r=fresh();onlyShelter(r);r.wood=0;r.material=0;const snapshot=JSON.stringify(r.civ.infrastructureDamage);check(E.repair(r,r.civ,10).workUsed===0,'Riparazione gratis');check(JSON.stringify(r.civ.infrastructureDamage)===snapshot,'Danno cancellato senza materiali');
 r=fresh();onlyShelter(r);r.wood=1e-5;x=E.repair(r,r.civ,10);check(x.capacity>0&&r.civ.infrastructureDamage.ripari.elementary>0,'Risorse limitate');near(r.wood,0,'Legna oltre disponibile');
 for(const first of ['ripari','abitazioni']){r=fresh();TechnologyEngine.discover('prime-abitazioni');InfrastructureTechniqueEngine.add(r.civ,{type:'housing',technique:'elementary',capacity:10});r.civ.infrastructure.ripari=10;E.wearHousing(r.civ);for(const k of E.infra)set(r,'repairBuildings',k,k===first?1:4);const q=E.repair(r,r.civ,.00001);check(q.capacityByKey[first]>0&&Object.keys(q.capacityByKey).length===1,'Ordine riparazioni 1–4');}
 // 3: ereditarietà, due regioni, zero, ripristino singolo e roundtrip reale.
 r=fresh();const b=S.regions.r2;b.pop=10;CivEngine.ensure(b);E.setDirective(null,'repairBuildings','ripari',3);check(E.setting(r.civ,'repairBuildings','ripari')===3&&E.setting(b.civ,'repairBuildings','ripari')===3,'Non eredita');set(r,'repairBuildings','ripari',0);set(r,'infrastructure','ripari',4);E.setDirective(null,'repairBuildings','ripari',2);check(E.setting(r.civ,'repairBuildings','ripari')===0&&E.setting(b.civ,'repairBuildings','ripari')===2,'Override zero');set(r,'repairBuildings','ripari','inherit');check(E.setting(r.civ,'repairBuildings','ripari')===2&&E.setting(r.civ,'infrastructure','ripari')===4,'Reset incrociato');set(r,'repairBuildings','ripari',0);if(!await saveAsync())throw Error('Commit fixture fallito');S=normalizeSave((await window.readMioCivPersisted()));check(E.setting(S.regions.r1.civ,'repairBuildings','ripari')===0&&E.setting(S.regions.r2.civ,'repairBuildings','ripari')===2,'Roundtrip');
 // 4: Q02.8: fallback delle vecchie partite sostituito; stato fisico e direttive esplicite restano intatti.
 r=fresh();onlyShelter(r);set(r,'infrastructure','ripari',0);set(r,'infrastructure','abitazioni',2);delete r.civ.directiveOverrides.repairBuildings;delete S.constructionRepairVersion;S.workDirectives={infrastructure:{ripari:3,abitazioni:0}};r.civ.buildProgress.ripari=.001;
 const physical=q=>JSON.stringify([q.wood,q.material,q.civ.infrastructure,q.civ.infrastructureDamage,q.civ.buildProgress,q.civ.infrastructureByTechnique,q.civ.shelterRecovery]);const original=physical(r);S=normalizeSave(structuredClone(S));r=S.regions.r1;check(physical(r)===original,'Migrazione cambia stato fisico');check(S.constructionRepairVersion===1,'Marker assente');check(E.setting(r.civ,'repairBuildings','ripari')===1&&E.setting(r.civ,'repairBuildings','abitazioni')===1&&E.setting(r.civ,'infrastructure','ripari')===0&&E.setting(r.civ,'infrastructure','abitazioni')===2,'Default riparazioni non indipendenti o priorità locali nuove opere perse');check(E.globalSetting('repairBuildings','ripari')===1&&E.globalSetting('repairBuildings','abitazioni')===1&&E.globalSetting('infrastructure','ripari')===3&&E.globalSetting('infrastructure','abitazioni')===0,'Default riparazioni non indipendenti o generali nuove opere perse');set(r,'infrastructure','ripari',4);set(r,'repairBuildings','ripari',1);E.setDirective(null,'repairBuildings','abitazioni',4);S=normalizeSave(structuredClone(S));check(E.setting(S.regions.r1.civ,'repairBuildings','ripari')===1&&E.globalSetting('repairBuildings','abitazioni')===4,'Migrazione ripetuta');
 // 5: conversioni governate soltanto dalle nuove opere.
 r=fresh();TechnologyEngine.discover('prime-abitazioni');TechnologyEngine.discover('costruzione-terra-cruda');r.pop=10;r.clay=1000;InfrastructureTechniqueEngine.add(r.civ,{type:'housing',technique:'elementary',capacity:20});
 for(const k of E.infra){set(r,'infrastructure',k,0);set(r,'repairBuildings',k,1);}set(r,'constructionPolicy','new',1);set(r,'constructionPolicy','maintenance',1);check(await await (await run(r)).conversionWork===0,'Riparazione avvia conversione');set(r,'infrastructure','abitazioni',1);set(r,'repairBuildings','abitazioni',0);x=await run(r);check(x.conversionWork>0,'Conversione bloccata dalla manutenzione');check(x.buildersUsed<=5+1e-7,'Conversione supera lavoro');
 // 6: tre sezioni, tipi noti, annidamento, danni regionali e regioni chiuse.
 r=fresh();onlyShelter(r);showDirective('costruzione');let panel=document.querySelector('[data-unified-directive]');check(!panel.querySelector('select[data-internal-key=abitazioni]'),'Edificio sconosciuto visibile');TechnologyEngine.discover('prime-abitazioni');showDirective('costruzione');panel=document.querySelector('[data-unified-directive]');
 for(const scope of [panel.querySelector('section'),...panel.querySelectorAll('details[data-directive-region]')]){check([...scope.querySelectorAll('.mc-directive-section>h4')].map(e=>e.textContent).join('|')==='Come utilizzare il lavoro|Nuove costruzioni|Manutenzione degli edifici','Tre sezioni');const keys=[...scope.querySelectorAll('[data-internal-section]')].map(e=>e.dataset.internalSection+'|'+e.dataset.internalKey);check(keys.length===new Set(keys).size,'Controlli duplicati');check(scope.querySelector('.mc-construction-group .mc-construction-buildings [data-internal-section=infrastructure]'),'Edifici non annidati');}
 check([...panel.querySelectorAll('details[data-directive-region]')].every(d=>!d.open),'Regioni inizialmente aperte');check(!panel.querySelector('section').querySelector('[data-repair-status]'),'Danno globale inventato');check(panel.querySelector('[data-repair-status=ripari]').textContent.includes('Danni registrati'),'Danni reali assenti');
 return {groups:6,policies:4,crossPriorities:3,migration:'Q02.8: nuovi fallback e override espliciti conservati',resources:'usura reale, parziale e insufficiente',conversion:'nuove opere soltanto',ui:'tre sezioni e gruppi annidati'};
}""")
    assert not errors,errors
    print("PASS Costruzione due percorsi",result)
    browser.close()
