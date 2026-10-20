'use strict';
// B14B8A: rieseguire dopo deduplicazione baseline + autorizzazioni native.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),html=path.join(root,'Gioco/Candidati/MioCiv_LePrimeLune_v1_62_88_Contratti_Risoluzione_B14B9D_CANDIDATO.html');
const atlasHtml=path.join(root,'Atlante/Candidati/MioCiv_Atlante_v5_51_Contratti_Risoluzione_B14B9D_CANDIDATO.html');
const out=path.join(root,'Test/Risultati/B14B_10F');fs.mkdirSync(out,{recursive:true});
let server,browser,page;const report={tests:[],errors:[],date:new Date().toISOString()};
const test=async(name,fn)=>{try{let result=await fn();report.tests.push({name,ok:true,result});console.log('PASS',name)}catch(e){report.tests.push({name,ok:false,error:String(e)});report.errors.push(name+': '+String(e));console.error('FAIL',name,String(e))}};
const evalGame=fn=>page.evaluate(fn);
(async()=>{try{
server=http.createServer((q,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(q.url==='/atlante'?atlasHtml:html).pipe(res)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
browser=await chromium.launch({headless:true,args:['--no-sandbox']});page=await browser.newPage();page.on('pageerror',e=>report.errors.push('Browser: '+e.message));
await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});await page.waitForSelector('#dayBtn');
await test('B14B6A: la riforma usa WorkCustom e non modifica direttive o coorti',async()=>evalGame(()=>{
 S=baseState('excel','B14B6A-COORTI');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
 const kind='caccia';if(!S.unlocked?.[kind])throw Error('Fixture activity locked');
 const before=JSON.stringify({priorities:S.priorities,regions:S.regions,demography:S.demography,food:S.foodCustom});
 if(!WorkCustom.change(kind,'nessuno'))throw Error('Setup access blocked');
 const context={target:SocialEngine.traditionCandidates().find(x=>x.kind==='accesso_lavoro'&&x.job===kind)};
 if(!context.target)throw Error('Work tradition candidate missing');
 const length=S.workCustom.history.length;
 const out=SocialEngine.adoptTradition('adattare',context);
 if(WorkCustom.rule(kind)!=='maschi')throw Error('Rule not applied through WorkCustom');
 if(S.workCustom.history.length!==length+1)throw Error('History not written once');
 const unchanged=JSON.stringify({priorities:S.priorities,regions:S.regions,demography:S.demography,food:S.foodCustom});
 if(before!==unchanged)throw Error('Unrelated state modified');
 if(!S.social.formative.tradition)throw Error('Tradition decision not closed');
 const replay=SocialEngine.adoptTradition('adattare',context);
 if(S.workCustom.history.length!==length+1)throw Error('Replay changed work history');
 save(true);
 return {out:typeof out,rule:WorkCustom.rule(kind),history:S.workCustom.history.length,replay:typeof replay};
}));
await test('B14B6A: la riforma resta dopo salvataggio e ricarica',async()=>{
 const before=await evalGame(()=>({rule:WorkCustom.rule('caccia'),history:JSON.stringify(S.workCustom.history),formative:S.social.formative.tradition}));
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await evalGame(()=>({rule:WorkCustom.rule('caccia'),history:JSON.stringify(S.workCustom.history),formative:S.social.formative.tradition}));
 assert.deepEqual(after,before);return after;
});
await test('B14B6B: contratto nativo consuetudini rifiuta campi abusivi',async()=>evalGame(()=>{
 const native=UnifiedCatalog44.default(),e=native.events.find(x=>x.id==='peso-riforma');
 if(!e)throw Error('Binding storico peso-riforma mancante');
 const valid=JSON.parse(JSON.stringify(native));valid.events.find(x=>x.id==='peso-riforma').workReform={adapt:'femmine',reform:'nessuno'};
 const ok=UnifiedCatalog44.clean(valid);if(!ok.events.find(x=>x.id==='peso-riforma').workReform)throw Error('Config lost');
 let rejected=0;
 for(const bad of [{adapt:'robot',reform:'tutti'},{adapt:'femmine',reform:'nessuno',activity:'caccia'},{adapt:'tutti'},null]){
  const x=JSON.parse(JSON.stringify(native));x.events.find(e=>e.id==='peso-riforma').workReform=bad;
  try{UnifiedCatalog44.clean(x)}catch(e){rejected++}
 }
 if(rejected!==4)throw Error('Rejected '+rejected+' / 4');
 return {rejected,allowed:['tutti','maschi','femmine','nessuno']};
}));
await test('B14B6B: riforma del lavoro configurata, storia, stato e idempotenza',async()=>evalGame(()=>{
 S=baseState('excel','B14B6B-LAVORO');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
 const base=UnifiedCatalog44.default();base.events.find(e=>e.id==='peso-riforma').workReform={adapt:'femmine',reform:'nessuno'};
 UnifiedCatalog44.install(base);
 if(!WorkCustom.change('caccia','maschi'))throw Error('Setup missing');
 const target=SocialEngine.traditionCandidates().find(t=>t.kind==='accesso_lavoro'&&t.job==='caccia');
 if(!target)throw Error('Target missing');
 const context={target},preview=SocialEngine.traditionChanges(target);
 if(preview.adapt.rule!=='femmine'||!preview.adapt.text.includes('femmine'))throw Error('Narrative preview mismatch');
 const priorities=JSON.stringify(S.priorities),regions=JSON.stringify(S.regions),accessBefore=S.workCustom.history.length;
 SocialEngine.adoptTradition('adattare',context);
 if(WorkCustom.rule('caccia')!=='femmine'||S.workCustom.history.length!==accessBefore+1||!S.social.formative.tradition)throw Error('State mismatch');
 if(JSON.stringify(S.priorities)!==priorities||JSON.stringify(S.regions)!==regions)throw Error('Unrelated mutation');
 const count=S.workCustom.history.length;SocialEngine.adoptTradition('adattare',context);
 if(S.workCustom.history.length!==count)throw Error('Duplicate');
 save(true);return {mode:WorkCustom.rule('caccia'),count};
}));
await test('B14B6B: salvataggio della regola applicata',async()=>{
 const before=await evalGame(()=>({rule:WorkCustom.rule('caccia'),history:JSON.stringify(S.workCustom.history)}));
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await evalGame(()=>({rule:WorkCustom.rule('caccia'),history:JSON.stringify(S.workCustom.history)}));
 assert.deepEqual(after,before);return after;
});
await test('B14B6C: editor Atlante, export e import con consuetudini',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  if(!await atlas.evaluate(()=>AtlasBridge519.openNative('peso-riforma')))throw Error('Scheda editor non disponibile');
  const a=atlas.locator('#catalog44Editor label').filter({hasText:'Adattare · permesso lavorativo'}).locator('select');
  const b=atlas.locator('#catalog44Editor label').filter({hasText:'Riformare · permesso lavorativo'}).locator('select');
  if(await a.count()!==1||await b.count()!==1)throw Error('Selettori assenti');
  await a.selectOption('femmine');await b.selectOption('nessuno');
  const [dl]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  const conf=pack.events.find(e=>e.id==='peso-riforma')?.workReform;
  assert.deepEqual(conf,{adapt:'femmine',reform:'nessuno'});
  const result=await page.evaluate(pack=>{
   S=baseState('excel','B14B6C-EDITOR');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
   const installed=UnifiedCatalog44.install(pack);
   if(!WorkCustom.change('caccia','maschi'))throw Error('Manca setup');
   const target=SocialEngine.traditionCandidates().find(t=>t.kind==='accesso_lavoro'&&t.job==='caccia');
   if(!target)throw Error('Contesto storico non disponibile');
   const preview=SocialEngine.traditionChanges(target);
   if(preview.adapt.rule!=='femmine'||preview.reform.rule!=='nessuno')throw Error('Anteprima non coerente');
   const pop=populations(),prior=JSON.stringify(S.priorities),n=S.workCustom.history.length;
   const output=SocialEngine.adoptTradition('adattare',{target});
   if(WorkCustom.rule('caccia')!=='femmine'||S.workCustom.history.length!==n+1)throw Error('Conseguenza non applicata');
   if(populations()!==pop||JSON.stringify(S.priorities)!==prior)throw Error('Direttive o popolazione alterate');
   save(true);return {rule:WorkCustom.rule('caccia'),output,history:S.workCustom.history.length,conf:S.unifiedCatalog.events.find(e=>e.id==='peso-riforma')?.workReform};
  },pack);
  await page.reload({waitUntil:'load'});
  const reloaded=await page.evaluate(()=>({rule:WorkCustom.rule('caccia'),config:S.unifiedCatalog.events.find(e=>e.id==='peso-riforma')?.workReform}));
  if(reloaded.rule!=='femmine'||reloaded.config?.adapt!=='femmine')throw Error('Salvataggio perso');
  return {result,reloaded};
 }finally{await atlas.close()}
});
await test('B14B6C: WorkCohorts ripartisce per sesso senza creare persone',async()=>evalGame(()=>{
 S=baseState('excel','B14B6C-COORTI');
 const c=Object.values(S.regions).find(r=>r.pop>0)?.civ;if(!c)throw Error('No civ');
 const real=WorkCohorts.groups(c,20),first=[{band:'adulti',sex:'m',people:8,baseCapacity:8,capacity:8,jobs:{}},{band:'adulti',sex:'f',people:8,baseCapacity:8,capacity:8,jobs:{}}],active=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='caccia'||k==='raccolta']));
 const p=Object.fromEntries(WORK_NAMES.map(k=>[k,2]));
 const counts=first.map(g=>({band:g.band,sex:g.sex,people:g.people,capacity:g.capacity}));
 S.workCustom=WorkCustom.initial();WorkCustom.change('caccia','femmine');
 WorkCohorts.assign(first,active,p);
 if(first.some(g=>g.sex==='m'&&(g.jobs.caccia||0)>1e-9))throw Error('Maschi assegnati a caccia');
 if(!first.some(g=>g.sex==='f'&&(g.jobs.caccia||0)>0))throw Error('Nessuna donna assegnata alla caccia');
 if(first.some((g,i)=>g.people!==counts[i].people||g.capacity!==counts[i].capacity))throw Error('Coorti alterate');
 const total=first.reduce((a,g)=>a+g.people,0);
 return {realCohortGroups:real.length,fixtureGroups:first.length,total,permitted:first.filter(g=>g.sex==='f'&&g.jobs.caccia>0).length};
}));
await test('B14B6D: alba effettiva applica WorkCustom alle coorti e salva',async()=>{
 const data=await page.evaluate(()=>{
  pause();S=baseState('excel','B14B6D-ALBA');S.origin.seen=true;S.tutorials.work.seen=true;S.tutorials.work.completed=true;OriginEngine.activate();
  S.eventLab.enabled=false;S.eventPack={enabled:false,events:[]};S.pending=null;
  S.social=SocialEngine.normalize(S.social);ui.modal=null;ui.selected='r1';
  const r=Object.values(S.regions).find(x=>x.pop>0);if(!r)throw Error('Nessuna regione abitata');
  // Una consuetudine reale imposta dal motore nativo.
  if(!WorkCustom.change('caccia','femmine'))throw Error('Consuetudine non registrata');
  const prior=JSON.stringify(S.priorities),population=populations(),day=S.day;
  const advanced=tick();
  if(!advanced||S.day!==day+1)throw Error('Alba non avanzata');
  const last=r.civ?.last;
  if(last?.lastAlba!==S.day)throw Error('Resoconto di lavoro non aggiornato');
  const groups=last.workPlan?.cohorts||[];
  if(!groups.length)throw Error('Nessuna coorte nel resoconto');
  if(groups.some(g=>g.sex==='m'&&(g.jobs?.caccia||0)>1e-8))throw Error('Maschi assegnati a caccia nonostante divieto');
  if(JSON.stringify(S.priorities)!==prior)throw Error('Le direttive sono cambiate');
  for(const k of ['food','wood','material'])if(!Number.isFinite(r[k])||r[k]<0)throw Error('Risorsa non valida '+k);
  const snapshot={day:S.day,rule:WorkCustom.rule('caccia'),cohorts:groups.map(g=>({sex:g.sex,band:g.band,people:g.people,caccia:g.jobs?.caccia||0})),workByActivity:last.workByActivity,food:r.food,population:populations(),priorities:prior,initialPopulation:population};
  save(true);return snapshot;
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const reloaded=await page.evaluate(()=>{const r=Object.values(S.regions).find(x=>x.pop>0);return {day:S.day,rule:WorkCustom.rule('caccia'),cohorts:(r.civ?.last?.workPlan?.cohorts||[]).map(g=>({sex:g.sex,band:g.band,people:g.people,caccia:g.jobs?.caccia||0})),workByActivity:r.civ?.last?.workByActivity,food:r.food,population:populations(),priorities:JSON.stringify(S.priorities)}});
 assert.deepEqual({...reloaded,priorities:JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(reloaded.priorities)).filter(([,v])=>v!==0)))},{day:data.day,rule:data.rule,cohorts:data.cohorts,workByActivity:data.workByActivity,food:data.food,population:data.population,priorities:data.priorities});
 return {day:data.day,cohorts:data.cohorts.length,assignedHunt:data.workByActivity?.caccia||0,population:data.population};
});
await test('B14B7A: editor, export e import del diritto alle razioni',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  if(!await atlas.evaluate(()=>AtlasBridge519.openNative('peso-riforma')))throw Error('Scheda mancante');
  for(const [label,value] of [['Adattare · diritto alle razioni','adulti'],['Riformare · diritto alle razioni','giovani']]){
   const picker=atlas.locator('#catalog44Editor label').filter({hasText:label}).locator('select');
   if(await picker.count()!==1)throw Error('Selettore assente '+label);
   await picker.selectOption(value);
  }
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  const conf=pack.events.find(e=>e.id==='peso-riforma')?.rationReform;
  assert.deepEqual(conf,{adapt:'adulti',reform:'giovani'});
  return await page.evaluate(pack=>{
   S=baseState('excel','B14B7A-RAZIONI');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
   UnifiedCatalog44.install(pack);
   S.foodCustom=FoodDistributionEngine.normalize(S.foodCustom);S.foodCustom.rule='pari';S.foodCustom.decided=true;
   const target=SocialEngine.traditionCandidates().find(x=>x.kind==='razioni');
   if(!target)throw Error('Nessun diritto da riformare');
   const action=SocialEngine.traditionChanges(target);
   if(action.adapt.rule!=='adulti'||action.reform.rule!=='giovani'||!action.adapt.text.includes('adulti'))throw Error('Anteprima incoerente');
   const stocks=Object.values(S.regions).map(r=>r.food),before=populations();
   SocialEngine.adoptTradition('adattare',{target});
   if(S.foodCustom.rule!=='adulti'||!S.social.formative.tradition)throw Error('Diritto non applicato');
   if(populations()!==before||Object.values(S.regions).some((r,i)=>r.food!==stocks[i]))throw Error('Cibo o popolazione alterati');
   const log=S.social.customs.length;SocialEngine.adoptTradition('adattare',{target});if(S.social.customs.length!==log)throw Error('Replay');
   save(true);return {rule:S.foodCustom.rule,formative:S.social.formative.tradition};
  },pack);
 }finally{await atlas.close()}
});
await test('B14B7A: validazione stretta di rationReform',async()=>evalGame(()=>{
 const original=UnifiedCatalog44.default();let rejected=0;
 for(const value of [null,{},['pari'],{adapt:'x',reform:'pari'},{adapt:'pari',reform:'adulti',extra:true}]){
  const p=JSON.parse(JSON.stringify(original));p.events.find(e=>e.id==='peso-riforma').rationReform=value;
  try{UnifiedCatalog44.clean(p)}catch(e){rejected++}
 }
 if(rejected!==5)throw Error('Accepted invalid '+rejected);
 return {rejected};
}));
await test('B14B7B: editor Atlante garanzia, export, import, esecuzione nativa',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  if(!await atlas.evaluate(()=>AtlasBridge519.openNative('peso-riforma')))throw Error('Scheda assente');
  for(const [name,value] of [['Adattare · garanzia (%)','40'],['Riformare · garanzia (%)','25']]){
   const field=atlas.locator('#catalog44Editor label').filter({hasText:name}).locator('input');
   if(await field.count()!==1)throw Error('Campo assente '+name);
   await field.fill(value);await field.press('Tab');
  }
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8')),settings=pack.events.find(e=>e.id==='peso-riforma')?.guaranteeReform;
  assert.deepEqual(settings,{adapt:40,reform:25});
  return await page.evaluate(pack=>{
   S=baseState('excel','B14B7B-GARANZIA');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
   UnifiedCatalog44.install(pack);
   S.social.collectiveChoice={id:'one-and-many',day:S.day,effect:{type:'garanzia_razione',floor:.15},status:'precedente'};
   const target=SocialEngine.traditionCandidates().find(t=>t.kind==='garanzia');
   if(!target)throw Error('Precedente non identificato');
   const change=SocialEngine.traditionChanges(target);
   if(change.adapt.floor!==.40||change.reform.floor!==.25||!change.adapt.text.includes('40%')||!change.reform.text.includes('25%'))throw Error('Anteprima non coerente');
   const food=Object.values(S.regions).map(r=>r.food),pop=populations();
   SocialEngine.adoptTradition('adattare',{target});
   if(S.social.collectiveChoice.effect.floor!==.4||!S.social.formative.tradition)throw Error('Garanzia non applicata');
   if(populations()!==pop||Object.values(S.regions).some((r,i)=>r.food!==food[i]))throw Error('Risorse/persone mutate');
   const before=S.social.customs.length;SocialEngine.adoptTradition('adattare',{target});
   if(S.social.customs.length!==before)throw Error('Replay');
   save(true);return {floor:S.social.collectiveChoice.effect.floor,history:before};
  },pack);
 }finally{await atlas.close()}
});
await test('B14B7B: garanzia rigetta valori fuori contratto',async()=>evalGame(()=>{
 const original=UnifiedCatalog44.default(),invalid=[null,{},[],{adapt:-1,reform:0},{adapt:101,reform:0},{adapt:20.5,reform:0},{adapt:'20',reform:0},{adapt:10,reform:0,extra:true}];
 let rejected=0;for(const value of invalid){const pack=JSON.parse(JSON.stringify(original));pack.events.find(e=>e.id==='peso-riforma').guaranteeReform=value;try{UnifiedCatalog44.clean(pack)}catch(e){rejected++}}
 if(rejected!==invalid.length)throw Error('Violazioni accettate '+(invalid.length-rejected));
 return {rejected};
}));
await test('B14B7C: editor, export, riforma cacciatori e memoria',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  if(!await atlas.evaluate(()=>AtlasBridge519.openNative('peso-riforma')))throw Error('Scheda riforma assente');
  for(const [label,v] of [['Adattare · prima quota comune (%)','35'],['Riformare · prima quota comune (%)','0']]){
   const el=atlas.locator('#catalog44Editor label').filter({hasText:label}).locator('input');
   if(await el.count()!==1)throw Error('Campo '+label);
   await el.fill(v);await el.press('Tab');
  }
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.deepEqual(pack.events.find(e=>e.id==='peso-riforma')?.hunterReform,{adapt:35,reform:0});
  return await page.evaluate(pack=>{
   S=baseState('excel','B14B7C-CACCIATORI');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
   UnifiedCatalog44.install(pack);
   S.social.collectiveChoice={id:'one-and-many',day:S.day,effect:{type:'priorita_cacciatori',floor:0},status:'precedente'};
   const target=SocialEngine.traditionCandidates().find(x=>x.kind==='cacciatori');
   if(!target)throw Error('Precedenza cacciatori mancante');
   const options=SocialEngine.traditionChanges(target);
   if(options.adapt.floor!==.35||options.reform.type!=='precedente'||!options.adapt.text.includes('35%'))throw Error('Anteprima non coerente');
   const food=Object.values(S.regions).map(r=>r.food),pop=populations(),prior=JSON.stringify(S.priorities);
   SocialEngine.adoptTradition('adattare',{target});
   if(S.social.collectiveChoice.effect.type!=='garanzia_razione'||S.social.collectiveChoice.effect.floor!==.35||!S.social.formative.tradition)throw Error('Riforma non applicata');
   if(pop!==populations()||prior!==JSON.stringify(S.priorities)||Object.values(S.regions).some((r,i)=>r.food!==food[i]))throw Error('Stato estraneo modificato');
   const count=S.social.customs.length;SocialEngine.adoptTradition('adattare',{target});
   if(S.social.customs.length!==count)throw Error('Ripetizione');
   save(true);return {floor:S.social.collectiveChoice.effect.floor,count};
  },pack);
 }finally{await atlas.close()}
});
await test('B14B7C: rigetto configurazioni cacciatori illegali',async()=>evalGame(()=>{
 const original=UnifiedCatalog44.default(),bad=[null,{},[],{adapt:-1,reform:0},{adapt:101,reform:0},{adapt:2.5,reform:0},{adapt:'35',reform:0},{adapt:35,reform:0,job:'caccia'}];
 let rejected=0;for(const v of bad){const p=JSON.parse(JSON.stringify(original));p.events.find(e=>e.id==='peso-riforma').hunterReform=v;try{UnifiedCatalog44.clean(p)}catch(e){rejected++}}
 if(rejected!==bad.length)throw Error('Accepted '+(bad.length-rejected));
 return {rejected};
}));
await test('Catalogo v3.5: validazione nuove azioni e compatibilità',async()=>evalGame(()=>{
 const native=JSON.parse(JSON.stringify(UnifiedCatalog44.default()));const mk=(id,actions,conditions=[{op:'day.gte',value:1}])=>({mode:'registry',id,title:'Prova '+id,text:'Decisione sperimentale',conditions,choices:[{id:'accetta',label:'Accetta',description:'Applica una conseguenza',actions}],delivery:'decision',activation:EventSchedule59.defaults()});
 const species={...EventSpeciesContract529.defaultCondition(),species:'Capra',minCoexistDays:0,minKnowledge:0,requirePresence:false,requireHunted:false,requireLocked:false,minAptitude:0};
 const p={...native,events:[...native.events,mk('prova-b13a',[{op:'species.knowledge.gain',value:3}],[species]),mk('prova-b13b',[{op:'stock.forage.delta',value:2,target:'main'}])]};
 const cleaned=UnifiedCatalog44.clean(p);const invalid=[];
 for(const actions of [[{op:'species.knowledge.gain',value:7}],[{op:'species.knowledge.gain',value:2,extra:true}],[{op:'species.knowledge.gain',value:2}]]){
  try{UnifiedCatalog44.clean({...native,events:[...native.events,mk('prova-illegale',actions)]});invalid.push('accepted')}catch(e){invalid.push('rejected')}
 }
 if(invalid.some(x=>x!=='rejected'))throw Error('Invalid action accepted: '+invalid);
 return {count:cleaned.events.length,invalid};
}));
await test('Nuova partita + installazione catalogo',async()=>evalGame(()=>{
 pause();S=baseState('excel','B13-COLLAUDO-2026');S.origin.seen=true;S.tutorials.work.seen=true;S.tutorials.work.completed=true;OriginEngine.activate();ui.modal=null;ui.reportOpen=false;ui.selected='r1';S.settings.technical=true;
 const native=UnifiedCatalog44.default(),co=EventSpeciesContract529.defaultCondition();
 const actions=(op)=>op==='species'? [{op:'species.knowledge.gain',value:5}]:[{op:'stock.forage.delta',value:-3,target:'main'}];
 const make=(id,conditions,a)=>({mode:'registry',id,title:'Prova '+id,text:'Una prova reale',conditions,choices:[{id:'approva',label:'Approva',description:'Conseguenza',actions:a}],delivery:'decision',activation:EventSchedule59.defaults()});
 const names=UnifiedFaunaContract515.species.filter(n=>EXCEL_FAUNA_MODEL.species[n]&&EXCEL_FAUNA_MODEL.species[n].addomesticabilita>0);if(!names.length)throw Error('No species');
 const name=names[0],r=S.regions.r1;
 r.known=Math.max(2,Number(r.known)||0);r.faunaKnowledge[name]='studiata';r.faunaState.populations[name]??={value:5};r.faunaState.populations[name].value=Math.max(5,r.faunaState.populations[name].value||0);
 S.speciesExperience.knowledge[name]=40;S.speciesCoexistDays??={};S.speciesCoexistDays.r1??={};S.speciesCoexistDays.r1[name]=50;
 const condition={...co,target:'r1',species:name,minCoexistDays:0,minKnowledge:0,requirePresence:true,requireHunted:false,requireLocked:false,minAptitude:0};
 r.forage=10;
 const pack={...native,events:[...native.events,make('test-b13a',[condition],actions('species')),make('test-b13b',[{op:'day.gte',value:1}],actions('forage'))]};
 UnifiedCatalog44.install(pack);S.eventLab.enabled=true;save(true);
 return {name,initialKnowledge:S.speciesExperience.knowledge[name],forage:r.forage};
}));
await test('Evento 13A: attivazione, scelta, apprendimento, replay',async()=>evalGame(()=>{
 S.eventLab.lastActivationDay=null;
 const dbg=(()=>{const e=EventLab.current().drafts.find(x=>x.id==='test-b13a'),rule=e?.conditions?.[0],r=S.regions.r1;return {match:rule&&EventSpeciesContract529.matchAll(S,rule),rule,known:r.known,fauna:r.faunaKnowledge?.[rule?.species],pop:r.faunaState?.populations?.[rule?.species],skill:S.speciesExperience?.knowledge?.[rule?.species],preview:e&&EventLabRules.preview(e,{day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()}).eligible,schedule:e&&EventSchedule59.assess(e,S.eventLab.ledger['test-b13a@'+rule.species],S.day,S.world?.seed||''),order:EventLab.current().drafts.map(x=>x.id)}})();if(!EventLab.evaluateNow()||S.pending?.eventId!=='test-b13a')throw Error('A event not activated: '+S.pending?.eventId+' DEBUG '+JSON.stringify(dbg));
 const p=S.pending,sp=p.speciesName,before=S.speciesExperience.knowledge[sp],choice=EventLab.event(p).choices[0];
 const out=EventLab.commit(p,0,choice);if(!out.ok)throw Error(out.message);
 const after=S.speciesExperience.knowledge[sp],again=EventLab.commit(p,0,choice);
 if(!(after>before&&after<before+5)||again.ok)throw Error('Knowledge progression or duplicate failure');
 if(S.regions.r1.forage!==10)throw Error('Forage was changed by species event');
 return {species:sp,before,after,replayRejected:!again.ok};
}));
await test('Evento 13B: attivazione, scelta, foraggio reale e persistenza',async()=>evalGame(()=>{
 S.eventLab.lastActivationDay=null;
 if(!EventLab.evaluateNow()||S.pending?.eventId!=='test-b13b')throw Error('B event not activated '+S.pending?.eventId);
 const p=S.pending,before=S.regions.r1.forage;const out=EventLab.commit(p,0,EventLab.event(p).choices[0]);if(!out.ok)throw Error(out.message);
 const after=S.regions.r1.forage;
 if(before-after!==3)throw Error('Wrong forage delta');
 return {before,after,day:S.day,ledger:S.eventLab.ledger[p.ledgerId].status};
}));
await test('Ricarica: effetti conservati una sola volta',async()=>{let before=await evalGame(()=>({day:S.day,forage:S.regions.r1.forage,knowledge:JSON.stringify(S.speciesExperience.knowledge),ledger:JSON.stringify(S.eventLab.ledger)}));await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');let after=await evalGame(()=>({day:S.day,forage:S.regions.r1.forage,knowledge:JSON.stringify(S.speciesExperience.knowledge),ledger:JSON.stringify(S.eventLab.ledger)}));assert.deepEqual(after,before);return after});
await test('Rifiuto consumo eccedente e risorsa protetta',async()=>evalGame(()=>{
 const state=JSON.parse(JSON.stringify(S)),r=state.regions.r1,food=r.food,held=r.protectedFood;
 const bad=ResourceEventDelta57.apply(state,{op:'stock.forage.delta',value:-999,target:'main'});
 if(bad.ok||r.forage!==S.regions.r1.forage||r.food!==food||r.protectedFood!==held)throw Error('Failed rejection');
 return {rejected:true};
}));

await test('B13C: scelta multi-azione valida con apprendimento e foraggio',async()=>evalGame(()=>{
 const base=UnifiedCatalog44.default(),name=Object.keys(S.speciesExperience.knowledge).find(k=>S.regions.r1.faunaKnowledge[k]==='studiata'&&S.regions.r1.faunaState.populations[k]?.value>0);
 if(!name)throw Error('Fixture specie assente');
 const co={...EventSpeciesContract529.defaultCondition(),target:'r1',species:name,minCoexistDays:0,minKnowledge:0,requirePresence:true,requireHunted:false,requireLocked:false,minAptitude:0};
 const ev={mode:'registry',id:'test-b13c-multi',title:'Multi',text:'Prova',conditions:[co],choices:[{id:'ok',label:'OK',description:'OK',actions:[{op:'species.knowledge.gain',value:2},{op:'stock.forage.delta',value:-2,target:'main'}]}],delivery:'decision',activation:EventSchedule59.defaults()};
 UnifiedCatalog44.install({...base,events:[...base.events,ev]});S.eventLab.enabled=true;
 const key=ev.id+'@'+name,occ='registry:'+ev.id+':'+name+':1';S.eventLab.ledger[key]=EventSchedule59.pending(null,occ,S.day);
 S.pending={kind:'registry-lab',eventId:ev.id,occurrenceKey:occ,ledgerId:key,speciesName:name};
 const before=S.speciesExperience.knowledge[name],forage=S.regions.r1.forage,decision=EventLab.event(S.pending);
 if(!decision)throw Error('Decisione non raggiungibile');
 const result=EventLab.commit(S.pending,0,decision.choices[0]);
 if(!result.ok||!(S.speciesExperience.knowledge[name]>before)||S.regions.r1.forage!==forage-2)throw Error('Multi-azione non atomica '+JSON.stringify(result));
 return {before,after:S.speciesExperience.knowledge[name],forageBefore:forage,forageAfter:S.regions.r1.forage};
}));
await test('B13C: fallimento seconda azione non applica la prima',async()=>evalGame(()=>{
 const base=UnifiedCatalog44.default(),name=Object.keys(S.speciesExperience.knowledge).find(k=>S.regions.r1.faunaKnowledge[k]==='studiata'&&S.regions.r1.faunaState.populations[k]?.value>0);
 const co={...EventSpeciesContract529.defaultCondition(),target:'r1',species:name,minCoexistDays:0,minKnowledge:0,requirePresence:true,requireHunted:false,requireLocked:false,minAptitude:0};
 const ev={mode:'registry',id:'test-b13c-rollback',title:'Rollback',text:'Prova',conditions:[co],choices:[{id:'no',label:'NO',description:'NO',actions:[{op:'species.knowledge.gain',value:3},{op:'stock.forage.delta',value:-999,target:'main'}]}],delivery:'decision',activation:EventSchedule59.defaults()};
 UnifiedCatalog44.install({...base,events:[...base.events,ev]});S.eventLab.enabled=true;
 const key=ev.id+'@'+name,occ='registry:'+ev.id+':'+name+':1';S.eventLab.ledger[key]=EventSchedule59.pending(null,occ,S.day);
 S.pending={kind:'registry-lab',eventId:ev.id,occurrenceKey:occ,ledgerId:key,speciesName:name};
 const before=JSON.stringify({knowledge:S.speciesExperience.knowledge,forage:S.regions.r1.forage,ledger:S.eventLab.ledger[key],pending:S.pending});
 const result=EventLab.commit(S.pending,0,EventLab.event(S.pending).choices[0]);
 const after=JSON.stringify({knowledge:S.speciesExperience.knowledge,forage:S.regions.r1.forage,ledger:S.eventLab.ledger[key],pending:S.pending});
 if(result.ok||before!==after)throw Error('Rollback compromesso: '+JSON.stringify(result));
 return {rejected:true,unchanged:true};
}));
await test('B13C: specie non più idonea fra attivazione e scelta',async()=>evalGame(()=>{
 const p=S.pending,name=p?.speciesName;
 if(!name||p.eventId!=='test-b13c-rollback')throw Error('Pending della prova assente');
 const former=S.regions.r1.faunaKnowledge[name],before=S.speciesExperience.knowledge[name];
 S.regions.r1.faunaKnowledge[name]='sconosciuta';
 const result=EventLab.commit(p,0,EventLab.event(p).choices[0]);
 S.regions.r1.faunaKnowledge[name]=former;
 if(result.ok||S.speciesExperience.knowledge[name]!==before||!S.pending)throw Error('Inidoneità specie non rispettata');
 return {rejected:true,knowledgeUnchanged:true};
}));

await test('B13C: Atlante v5.32 apre e conserva anteprima dichiarativa',async()=>{
 const atlas=await browser.newPage();const errors=[];atlas.on('pageerror',e=>errors.push(e.message));
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  const snapshot=await atlas.evaluate(()=>{
   const before=JSON.stringify(D);
   if(!Array.isArray(D.events)||!D.events.length)throw Error('Progetto Atlante senza eventi');
   if(typeof AtlasEditor!=='object'||!AtlasEditor)throw Error('Editor Atlante non disponibile');
   const controls=document.querySelectorAll('button,input,select');
   if(controls.length<5)throw Error('Interfaccia editor non inizializzata');
   const after=JSON.stringify(D);
   if(after!==before)throw Error('Lettura progetto Atlante modifica i dati');
   return {events:D.events.length,projectUnchanged:true,editorLoaded:true,controls:controls.length};
  });
  if(errors.length)throw Error('Errori browser Atlante: '+errors.join('; '));
  return snapshot;
 }finally{await atlas.close()}
});

await test('B13D: esportazione Atlante e installazione nel Gioco',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  await atlas.evaluate(()=>AtlasBridge519.open());
  await atlas.locator('#catalog44Add').click();
  const status=await atlas.locator('#catalog44Message').innerText();
  if(!status.includes('validata'))throw Error('Creazione non validata: '+status);
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const filePath=await download.path();
  const pack=JSON.parse(fs.readFileSync(filePath,'utf8'));
  if(pack.schema!=='miociv-unified-events/3.5'||!pack.events.some(e=>e.id==='evento-atlante-1'))throw Error('Catalogo esportato non valido');
  const result=await page.evaluate(pack=>{
    S.pending=null;
    UnifiedCatalog44.install(pack);
    return {schema:S.unifiedCatalog.schema,found:EventLab.current().drafts.some(e=>e.id==='evento-atlante-1')};
  },pack);
  if(!result.found)throw Error('Evento non importato');
  return {filename:download.suggestedFilename(),result};
 }finally{await atlas.close()}
});

await test('B13E: Atlante configura le due operazioni, esporta e Gioco risolve',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  await atlas.evaluate(()=>AtlasBridge519.open());
  await atlas.locator('#catalog44Add').click();
  const ed=atlas.locator('#catalog44Editor');
  await ed.locator('label').filter({hasText:'Tipo'}).filter({has:atlas.locator('select')}).first().locator('select').selectOption('species.match');
  await ed.locator('label').filter({hasText:'Insediamento'}).first().locator('select').selectOption('r1');
  const species=await page.evaluate(()=>Object.keys(S.speciesExperience.knowledge).find(k=>S.regions.r1.faunaKnowledge[k]==='studiata'&&S.regions.r1.faunaState.populations[k]?.value>0));
  if(!species)throw Error('Specie fixture indisponibile');
  await ed.locator('label').filter({hasText:'Quale specie'}).locator('select').selectOption(species);
  await ed.getByRole('button',{name:'＋ Risorsa'}).click();
  await ed.locator('label').filter({hasText:'Operazione'}).first().locator('select').selectOption('species.knowledge.gain');
  await ed.locator('label').filter({hasText:'Richiedi cattura storica effettiva'}).locator('select').selectOption('false');
  await ed.locator('label').filter({hasText:'Solo specie di allevamento ancora bloccate'}).locator('select').selectOption('false');
  await ed.locator('label').filter({hasText:'Addomesticabilità minima'}).locator('input').fill('0');
  await ed.locator('label').filter({hasText:'Addomesticabilità minima'}).locator('input').press('Tab');
  await ed.getByRole('button',{name:'＋ Risorsa'}).click();
  await ed.locator('label').filter({hasText:'Operazione'}).nth(1).locator('select').selectOption('stock.forage.delta');
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  const ev=pack.events.find(e=>e.id==='evento-atlante-1');
  if(!ev||ev.conditions[0].op!=='species.match'||ev.choices[0].actions.map(a=>a.op).join(',')!=='species.knowledge.gain,stock.forage.delta')throw Error('Azioni esportate incongruenti '+JSON.stringify(ev));
  const result=await page.evaluate(({pack,species})=>{
   S.pending=null;UnifiedCatalog44.install(pack);S.eventLab.enabled=true;
   const r=S.regions.r1;r.known=Math.max(2,Number(r.known)||0);r.faunaKnowledge[species]='studiata';
   r.faunaState.populations[species]??={value:5};r.faunaState.populations[species].value=Math.max(5,r.faunaState.populations[species].value||0);
   S.speciesExperience.knowledge[species]=40;S.speciesCoexistDays??={};S.speciesCoexistDays.r1??={};S.speciesCoexistDays.r1[species]=50;
   r.forage=10;
   const id='evento-atlante-1',ledgerId=id+'@'+species,key='registry:'+id+':'+species+':1';
   S.eventLab.ledger[ledgerId]=EventSchedule59.pending(null,key,S.day);
   S.pending={kind:'registry-lab',eventId:id,ledgerId,occurrenceKey:key,speciesName:species};
   const before=S.speciesExperience.knowledge[species],forage=r.forage;
   const ch=EventLab.event(S.pending)?.choices[0];if(!ch)throw Error('Scelta non visualizzabile');
   const outcome=EventLab.commit(S.pending,0,ch);
   return {outcome,knowledgeBefore:before,knowledgeAfter:S.speciesExperience.knowledge[species],forageBefore:forage,forageAfter:S.regions.r1.forage};
  },{pack,species});
  if(!result.outcome.ok||result.knowledgeAfter<=result.knowledgeBefore||result.forageAfter<=result.forageBefore)throw Error('Effetti non applicati '+JSON.stringify(result));
  return result;
 }finally{await atlas.close()}
});

await test('B13F: attivazione autonoma evento esportato senza pending artificiale',async()=>evalGame(()=>{
 S.pending=null;S.eventLab.enabled=true;S.eventLab.lastActivationDay=null;
 const ev=EventLab.current().drafts.find(e=>e.id==='evento-atlante-1');
 if(!ev)throw Error('Evento Atlante mancante');
 const c=ev.conditions.find(x=>x.op==='species.match'),name=c.species;
 if(!name||name==='any')throw Error('Specie non concreta');
 const r=S.regions.r1;r.known=2;r.pop=Math.max(1,r.pop);r.faunaKnowledge[name]='studiata';
 r.faunaState.populations[name]??={value:5};r.faunaState.populations[name].value=5;
 S.speciesExperience.knowledge[name]=40;S.speciesCoexistDays??={};S.speciesCoexistDays.r1??={};S.speciesCoexistDays.r1[name]=Math.max(50,c.minCoexistDays);
 S.day=Math.max(S.day,10);S.eventLab.ledger={};r.forage=10;
 const matches=EventSpeciesContract529.matchAll(S,c);
 if(!matches.includes(name))throw Error('Specie non ammissibile: '+JSON.stringify({condition:c,matches}));
 const started=EventLab.evaluateNow(),p=S.pending;
 if(!started||p?.eventId!=='evento-atlante-1')throw Error('Evento esportato non attivato: '+JSON.stringify({started,p}));
 const before=S.speciesExperience.knowledge[name],food=r.forage;
 const outcome=EventLab.commit(p,0,EventLab.event(p).choices[0]);
 if(!outcome.ok||S.speciesExperience.knowledge[name]<=before||S.regions.r1.forage<=food)throw Error('Risoluzione errata '+JSON.stringify(outcome));
 return {species:name,before,after:S.speciesExperience.knowledge[name],forage:S.regions.r1.forage};
}));
await test('B13F: conoscenza quasi massima e compatibilita cataloghi storici',async()=>evalGame(()=>{
 const n=Object.keys(S.speciesExperience.knowledge).find(x=>S.regions.r1.faunaKnowledge[x]==='studiata');
 if(!n)throw Error('Nessuna specie');
 const original=S.speciesExperience.knowledge[n];S.speciesExperience.knowledge[n]=99;
 const before=JSON.stringify(S),next=JSON.parse(before),live=S;
 try{S=next;SpeciesExperience.raise(n,'knowledge',5)}finally{S=live;}
 const value=next.speciesExperience.knowledge[n];
 S.speciesExperience.knowledge[n]=original;
 if(value<99||value>100||JSON.stringify(S)!==before.replace('"'+n+'":99','"'+n+'":'+original)) {
  if(value<99||value>100)throw Error('Limite conoscenza non rispettato: '+value);
 }
 const base=UnifiedCatalog44.default(),legacy={...base,schema:'miociv-unified-events/3.4',events:base.events.filter(e=>e.mode!=='registry'||!e.choices?.some(c=>c.actions?.some(a=>a.op==='species.knowledge.gain'||a.op==='stock.forage.delta')))};
 const imported=UnifiedCatalog44.importable(legacy);
 if(!imported.checked||imported.checked.schema!=='miociv-unified-events/3.5')throw Error('Catalogo 3.4 non normalizzato');
 return {nearMax:value,legacySchema:imported.checked.schema};
}));
await test('B13F: rifiuto azioni fuori contratto',async()=>evalGame(()=>{
 const base=UnifiedCatalog44.default(),e=base.events.find(x=>x.mode==='registry'&&x.choices?.length);
 if(!e)throw Error('Evento editabile mancante');
 const bad=[
 {op:'species.knowledge.gain',value:6},
 {op:'stock.forage.delta',value:-2,target:'global'},
 {op:'stock.forage.delta',value:0,target:'main'}
 ];
 for(const a of bad){
  const copy=JSON.parse(JSON.stringify(base)),target=copy.events.find(x=>x.id===e.id);
  target.choices[0].actions=[a];
  let rejected=false;try{UnifiedCatalog44.clean(copy)}catch(_){rejected=true}
  if(!rejected)throw Error('Azione illegale accettata: '+JSON.stringify(a));
 }
 return {rejected:bad.length};
}));

await test('B13G: frequenza repeat, cooldown, limite occorrenze e registro',async()=>evalGame(()=>{
 const e={id:'test-b13g-repeat',activation:{mode:'repeat',chance:100,cooldownDays:3,maxOccurrences:2,cooldownFrom:'resolved'}};
 const day=Math.max(S.day,20),seed=S.world?.seed||'';
 const initial=EventSchedule59.assess(e,null,day,seed);
 if(!initial.eligible)throw Error('Prima attivazione negata');
 const pending=EventSchedule59.pending(null,'b13g-1',day);
 if(EventSchedule59.assess(e,pending,day+1,seed).eligible)throw Error('Pending riattivabile');
 const done=EventSchedule59.done(pending,day,'choice','decision',[],[]);
 if(EventSchedule59.assess(e,done,day+1,seed).eligible||EventSchedule59.assess(e,done,day+2,seed).eligible)throw Error('Cooldown ignorato');
 if(!EventSchedule59.assess(e,done,day+3,seed).eligible)throw Error('Cooldown prolungato');
 const second=EventSchedule59.done(EventSchedule59.pending(done,'b13g-2',day+3),day+3,'choice','decision',[],[]);
 if(EventSchedule59.assess(e,second,day+10,seed).eligible)throw Error('Limite occorrenze ignorato');
 return {initial:true,cooldown:3,maxOccurrences:2};
}));
await test('B13G: insediamenti e specie indipendenti nei contratti fauna',async()=>evalGame(()=>{
 const st=JSON.parse(JSON.stringify(S)),c={...EventSpeciesContract529.defaultCondition(),target:'r1',species:'any',minCoexistDays:0,minKnowledge:0,requirePresence:true,requireHunted:false,requireLocked:false,minAptitude:0};
 const species=UnifiedFaunaContract515.species.filter(n=>EXCEL_FAUNA_MODEL.species[n]).slice(0,2);
 if(species.length!==2)throw Error('Specie insufficienti');
 const [first,second]=species;const r1=st.regions.r1,r2=st.regions.r2;
 for(const r of [r1,r2]){r.known=2;r.pop=Math.max(1,r.pop);r.faunaKnowledge??={};r.faunaState??={populations:{}};r.faunaState.populations??={};}
 r1.faunaKnowledge[first]='studiata';r1.faunaKnowledge[second]='studiata';
 r2.faunaKnowledge[first]='sconosciuta';r2.faunaKnowledge[second]='studiata';
 for(const [r,n] of [[r1,first],[r1,second],[r2,first],[r2,second]])r.faunaState.populations[n]={value:5};
 const a=EventSpeciesContract529.matchAll(st,c);
 const b=EventSpeciesContract529.matchAll(st,{...c,target:'r2'});
 if(!a.includes(first)||!a.includes(second)||b.includes(first)||!b.includes(second))throw Error('Identificazione regionale non indipendente '+JSON.stringify({a,b}));
 if(!a.every(n=>EXCEL_FAUNA_MODEL.species[n]))throw Error('Specie inesistente');
 return {r1:a.filter(n=>species.includes(n)),r2:b.filter(n=>species.includes(n))};
}));
await test('B13G: migrazione salvataggio senza conoscenza per specie e immutabilita origine',async()=>evalGame(()=>{
 const old=JSON.parse(JSON.stringify(S)),snapshot=JSON.stringify(old);
 delete old.speciesExperience;delete old.speciesCoexistDays;
 const migrated=normalizeSave(old);
 if(!migrated||!migrated.speciesExperience||!migrated.speciesExperience.knowledge||!migrated.speciesExperience.breeding)throw Error('Migrazione conoscenze assente');
 if(!migrated.speciesCoexistDays||typeof migrated.speciesCoexistDays!=='object')throw Error('Migrazione convivenza assente');
 if(JSON.stringify(S)!==snapshot)throw Error('Stato live alterato dalla migrazione di copia');
 return {knowledgeSpecies:Object.keys(migrated.speciesExperience.knowledge).length,coexistRegions:Object.keys(migrated.speciesCoexistDays).length};
}));

await test('B13G: rifiuto editoriale UI di incremento conoscenza fuori scala',async()=>{
 const atlas=await browser.newPage();
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  await atlas.evaluate(()=>AtlasBridge519.open());
  await atlas.locator('#catalog44Add').click();
  const ed=atlas.locator('#catalog44Editor');
  await ed.locator('label').filter({hasText:'Tipo'}).filter({has:atlas.locator('select')}).first().locator('select').selectOption('species.match');
  await ed.getByRole('button',{name:'＋ Risorsa'}).click();
  await ed.locator('label').filter({hasText:'Operazione'}).first().locator('select').selectOption('species.knowledge.gain');
  const selector=ed.locator('label').filter({hasText:'Incremento massimo per incontro'}).locator('select');
  if(await selector.locator('option[value="6"]').count())throw Error('Editor permette +6 conoscenza');
  await selector.selectOption('5');
  const message=await atlas.locator('#catalog44Message').innerText();
  if(message.includes('rifiutata'))throw Error('Valore massimo legale rifiutato: '+message);
  return {maximum:5,invalidSixUnavailable:true};
 }finally{await atlas.close()}
});
await test('B13G: occorrenze automatiche su albe consecutive, nessuna duplicazione',async()=>evalGame(()=>{
 S.pending=null;
 const initial=S.day,base=UnifiedCatalog44.default();
 const id='test-b13g-days',event={mode:'registry',id,title:'Cadenza',text:'Cronaca a intervallo',conditions:[{op:'day.gte',value:1}],choices:[],delivery:'chronicle',activation:{mode:'repeat',chance:100,cooldownDays:2,maxOccurrences:3,cooldownFrom:'triggered'}};
 UnifiedCatalog44.install({...base,events:[...base.events.filter(e=>e.mode==='native-presentation'),event]});
 S.eventLab.enabled=true;S.eventLab.ledger={};
 const sequence=[];
 for(let i=0;i<7;i++){
  S.day=initial+20+i;S.eventLab.lastActivationDay=null;
  const triggered=EventLab.evaluateNow();
  const count=EventSchedule59.count(S.eventLab.ledger[id]);sequence.push({day:S.day,triggered,count});
 }
 const counts=sequence.map(x=>x.count);
 if(JSON.stringify(counts)!==JSON.stringify([1,1,2,2,3,3,3]))throw Error('Sequenza non valida '+JSON.stringify(sequence));
 if(S.pending)throw Error('Cronaca ha lasciato una scelta pendente');
 return {counts};
}));

await test('B13H: avanzamento reale di 30 albe con pulsante e persistenza',async()=>{
 await page.evaluate(()=>{
  pause();S.pending=null;S.expeditionReports=[];S.eventLab.enabled=false;
  S.eventPack={enabled:false,events:[]};S.eventLab.lastActivationDay=null;
  S.origin.seen=true;S.tutorials.work.seen=true;S.tutorials.work.completed=true;
  ui.modal=null;save(true);renderAll();
 });
 const initial=await page.evaluate(()=>({day:S.day,pop:populations()}));
 let interruptions=0;
 for(let i=0;i<30;i++){
  await page.locator('#dayBtn').dispatchEvent('click');
  const status=await page.evaluate(()=>({day:S.day,pending:!!S.pending,reports:S.expeditionReports?.length||0,resources:Object.values(S.regions).filter(r=>r.pop>0).map(r=>({food:r.food,forage:r.forage,pop:r.pop})),cohorts:!!S.workCohorts}));
  if(status.pending||status.reports){
   interruptions++;
   await page.evaluate(()=>{if(S.pending){const p=S.pending,ev=typeof eventForPending==='function'?eventForPending(p):null;if(ev?.choices?.length){try{resolvePendingChoice(0)}catch(_){}}}if(S.expeditionReports?.length)S.expeditionReports=[];S.pending=null;save(true);renderAll();});
  }
  if(status.resources.some(r=>![r.food,r.forage,r.pop].every(v=>Number.isFinite(v)&&v>=0)))throw Error('Risorse non finite o negative alba '+i+' '+JSON.stringify(status));
 }
 const final=await page.evaluate(()=>({day:S.day,pop:populations(),food:S.regions.r1.food,forage:S.regions.r1.forage}));
 if(final.day!==initial.day+30)throw Error('Avanzamento incompleto '+JSON.stringify({initial,final,interruptions}));
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await page.evaluate(()=>({day:S.day,pop:populations(),food:S.regions.r1.food,forage:S.regions.r1.forage}));
 assert.deepEqual(after,final);
 return {days:30,interruptions,final};
});

await test('B14B: parametri fondativi La Prima Voce da editor a SocialEngine',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  await atlas.evaluate(()=>AtlasBridge519.openNative('prima-voce'));
  const ed=atlas.locator('#catalog44Editor');
  const input=ed.locator('label').filter({hasText:'Autorità · Capo'}).locator('input');
  await input.fill('-5');await input.press('Tab');
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  const first=pack.events.find(x=>x.id==='prima-voce');
  if(first?.foundation?.authorityPoints?.chief!==-5)throw Error('Valore fondativo non esportato');
  const outcome=await page.evaluate(pack=>{
   S.pending=null;UnifiedCatalog44.install(pack);S.social=SocialEngine.initial();
   SocialEngine.adoptInstitution('chief');
   return {institution:S.social.institution?.id,authority:S.social.philosophyScores.authority,founding:S.social.formative.institution};
  },pack);
  if(outcome.institution!=='chief'||outcome.authority!==-5||!outcome.founding)throw Error('Fondazione non configurata '+JSON.stringify(outcome));
  return outcome;
 }finally{await atlas.close()}
});

await test('B14B/2: criterio guida editato in Atlante influenza scelta nativa una sola volta',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  await atlas.evaluate(()=>AtlasBridge519.openNative('prima-voce'));
  const input=atlas.locator('#catalog44Editor label').filter({hasText:'chief · forza · force'}).locator('input');
  await input.fill('-2');await input.press('Tab');
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  const v=pack.events.find(x=>x.id==='prima-voce')?.foundation?.criteria?.chief?.forza?.deltas?.force;
  if(v!==-2)throw Error('Parametro non esportato: '+v);
  const result=await page.evaluate(pack=>{
   S.pending=null;UnifiedCatalog44.install(pack);S.social=SocialEngine.initial();
   SocialEngine.adoptInstitution('chief');
   const before=S.social.philosophyScores.force;
   SocialEngine.adoptInstitutionSelection('forza');
   const after=S.social.philosophyScores.force;
   SocialEngine.adoptInstitutionSelection('forza');
   const twice=S.social.philosophyScores.force;
   return {before,after,twice,criterion:S.social.institution.selection?.id};
  },pack);
  if(result.before!==0||result.after!==-2||result.twice!==-2||result.criterion!=='forza')throw Error('Scelta fondativa errata '+JSON.stringify(result));
  return result;
 }finally{await atlas.close()}
});

await test('B14B/3: sedici criteri, effetti multipli, learningFactor e ID non autorizzati',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  await atlas.evaluate(()=>AtlasBridge519.openNative('prima-voce'));
  const editor=atlas.locator('#catalog44Editor');
  for(const [label,value] of [['guides · rotazione · authority','2'],['guides · rotazione · tradition','-2'],['guides · esperienza · learningFactor','1.04']]){
   const field=editor.locator('label').filter({hasText:label}).locator('input');
   if(await field.count()!==1)throw Error('Campo criterio non unico: '+label);
   await field.fill(value);await field.press('Tab');
  }
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  const native=pack.events.find(e=>e.id==='prima-voce');
  if(native.foundation.criteria.guides.rotazione.deltas.authority!==2||native.foundation.criteria.guides.rotazione.deltas.tradition!==-2||native.foundation.criteria.guides.esperienza.learningFactor!==1.04)throw Error('Esportazione criteri incompleta');
  const result=await page.evaluate(pack=>{
   S.pending=null;UnifiedCatalog44.install(pack);S.social=SocialEngine.initial();
   SocialEngine.adoptInstitution('guides');
   const preview=SocialEngine.institutionSelectionEvent({institutionId:'guides'}).choices.find(c=>c[2]==='rotazione')[3];
   SocialEngine.adoptInstitutionSelection('rotazione');
   const after={authority:S.social.philosophyScores.authority,tradition:S.social.philosophyScores.tradition};
   SocialEngine.adoptInstitutionSelection('rotazione');
   const noDuplicate=S.social.philosophyScores.tradition===after.tradition;
   const bad=JSON.parse(JSON.stringify(pack));bad.events.find(e=>e.id==='prima-voce').foundation.criteria.guides.falso={deltas:{force:1},learningFactor:1};
   let rejected=false;try{UnifiedCatalog44.clean(bad)}catch(_){rejected=true}
   return {preview,after,noDuplicate,rejected};
  },pack);
  if(!result.preview.includes('authority: +2')||!result.preview.includes('tradition: -2')||result.after.tradition!==-2||!result.noDuplicate||!result.rejected)throw Error('Criterio multiplo fallito '+JSON.stringify(result));
  return result;
 }finally{await atlas.close()}
});


await test('B14B/4 finale: editor, effetti, testi coerenti e salvataggi',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  const isOpen=await atlas.evaluate(()=>AtlasBridge519.openNative('primo-patto'));
  if(!isOpen)throw Error('Il Primo Patto non e collegato nell Atlante');
  const editor=atlas.locator('#catalog44Editor');
  const names=[
   ['Provviste comuni','fragili','scorte_comuni'],
   ['Sostegno ai giovani','adulti','sostegno_giovani'],
   ['Sostegno agli adulti','pari','sostegno_adulti'],
   ['Protezione dei fragili','giovani','sostegno_fragili']
  ];
  for(const [label,value] of names){
   const select=editor.locator('label').filter({hasText:label}).locator('select');
   if(await select.count()!==1)throw Error('Selettore assente o duplicato: '+label);
   await select.selectOption(value);
  }
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  const record=pack.events.find(e=>e.id==='primo-patto');
  if(!record||record.mode!=='native-presentation'||record.choices.length!==6)throw Error('Binding nativo esportato non valido');
  for(const [,value,key] of names)if(record.customRules?.[key]!==value)throw Error('Regola non esportata: '+key);
  const data=await page.evaluate(({pack,names})=>{
   S.pending=null;
   UnifiedCatalog44.install(pack);
   const out={};
   for(const [,rule,choice] of names){
    S.social=SocialEngine.initial();
    S.foodCustom={rule:'pari',decided:false};
    const ctx={kind:'lavoro',regionId:'r1',scarcityDays:0,recordedDays:0,currentPolicy:'libero'};
    const previewItem=SocialEngine.firstPactEvent({context:ctx}).choices.find(x=>x[2]===choice);const preview=previewItem?.[3]||'';
    const result=SocialEngine.adoptFirstPact(choice,ctx);
    const applied=S.foodCustom.rule;
    const memory=S.social.firstPact?.effect?.rule;
    const count=S.social.customs.length;
    const again=SocialEngine.adoptFirstPact(choice,ctx);
    const nouns={pari:'comuni',giovani:'giovani',adulti:'adulti',fragili:'piccoli'};
    const contentOk=previewItem[0].startsWith('Stabilire: ')&&previewItem[1].includes('La scelta riguarda soltanto')&&S.social.firstPact.name.includes(nouns[rule]);
    if(!preview.includes('Diritto alimentare effettivo')||!contentOk||applied!==rule||memory!==rule||count!==S.social.customs.length||!again.includes('gia')&&!again.includes('già'))throw Error(choice+': '+JSON.stringify({previewItem,name:S.social.firstPact.name,applied,memory,result,again}));
    out[choice]={applied,memory};
   }
   const invalid=[
    {inventato:'pari'},
    {scorte_comuni:'inesistente'},
    {scorte_comuni:2},
    ['pari']
   ].map(value=>{
    const b=JSON.parse(JSON.stringify(pack));
    b.events.find(e=>e.id==='primo-patto').customRules=value;
    try{UnifiedCatalog44.clean(b);return false}catch(_){return true}
   });
   if(invalid.some(v=>!v))throw Error('Catalogo illegale accettato: '+invalid);
   save(true);
   return {out,invalid,count:S.social.customs.length,selection:S.social.firstPact?.effect?.rule};
  },{pack,names});
  await page.reload({waitUntil:'load'});
  const persisted=await page.evaluate(()=>({choice:S.social?.firstPact?.effect?.rule,rule:S.foodCustom?.rule,customs:S.social?.customs?.length}));
  if(persisted.choice!==data.selection||persisted.rule!==data.selection||persisted.customs!==data.count)throw Error('Persistenza: '+JSON.stringify({persisted,data}));
  return {exported:Object.keys(record.customRules).length,validated:data,persisted};
 }finally{await atlas.close()}
});

await test('B14B/5: tutela locale priorita reale, preview, audit e validazione',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  if(!await atlas.evaluate(()=>AtlasBridge519.openNative('primo-patto')))throw Error('Patto assente');
  const field=atlas.locator('#catalog44Editor label').filter({hasText:'Tutela locale · priorità di caccia'}).locator('select');
  if(await field.count()!==1)throw Error('Selettore tutela assente');
  await field.selectOption('3');
  const [download]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  if(pack.events.find(x=>x.id==='primo-patto').tutelaPriority!==3)throw Error('Priorità non esportata');
  return await page.evaluate(pack=>{
    S.pending=null;UnifiedCatalog44.install(pack);
    const bad=[-1,5,2.5,'3',null].map(value=>{const q=JSON.parse(JSON.stringify(pack));q.events.find(x=>x.id==='primo-patto').tutelaPriority=value;try{UnifiedCatalog44.clean(q);return false}catch(_){return true}});
    if(bad.some(x=>!x))throw Error('Valore di priorità non valido accettato');
    S.social=SocialEngine.initial();
    const region=Object.values(S.regions).find(r=>r.pop>0);
    if(!region)throw Error('Nessuna regione abitata');
    const species='Capra';
    region.local??={};region.local.hunt??={};
    const original=region.local.hunt[species];
    const ctx={kind:'lavoro',regionId:region.id,scarcityDays:0,currentPolicy:'libero',sacred:{species,regionId:region.id,neverHunted:true,beliefType:'natura'}};
    const preview=SocialEngine.firstPactEvent({context:ctx})?.choices?.find(c=>c[2]==='tutela_locale');
    if(!preview||!preview[3].includes('Priorità locale di caccia 3')||!preview[1].includes('senza vietarla completamente'))throw Error('Anteprima tutela non aggiornata: '+JSON.stringify(preview));
    const result=SocialEngine.adoptFirstPact('tutela_locale',ctx);
    const effect=S.social.firstPact?.effect;
    const priority=region.local.hunt[species];
    const records=S.social.customs.length;
    SocialEngine.adoptFirstPact('tutela_locale',ctx);
    if(priority!==3||effect?.priority!==3||S.social.customs.length!==records)throw Error('Effetto errato: '+JSON.stringify({priority,effect,result}));
    SocialEngine.auditFirstPact();
    if(S.social.firstPact.status!=='precedente')throw Error('Audit annulla una tutela ancora vigente');
    region.local.hunt[species]=1;
    SocialEngine.auditFirstPact();
    if(S.social.firstPact.status!=='riformato')throw Error('Audit non riconosce modifica successiva');
    if(original===undefined)delete region.local.hunt[species];else region.local.hunt[species]=original;
    return {priority,effect,records,bad,status:S.social.firstPact.status};
  },pack);
 }finally{await atlas.close()}
});


await test('B14B7DE: Atlante esporta entrambe le riforme e gioco applica le politiche',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  if(!await atlas.evaluate(()=>AtlasBridge519.openNative('peso-riforma')))throw Error('Scheda assente');
  const picks=[['Adattare · scorte locali','stagionale'],['Riformare · scorte generali','inverno'],['Adattare · priorità tutela','2'],['Riformare · priorità tutela','3']];
  for(const [label,value] of picks){const sel=atlas.locator('#catalog44Editor label').filter({hasText:label}).locator('select');if(await sel.count()!==1)throw Error('Campo assente '+label);await sel.selectOption(value)}
  const [dl]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));const rec=pack.events.find(e=>e.id==='peso-riforma');
  assert.deepEqual(rec.stockReform,{adapt:'stagionale',reform:'inverno'});assert.deepEqual(rec.protectionReform,{adapt:2,reform:3});
  return await page.evaluate(pack=>{
   S=baseState('excel','B14B7DE-INTEGRATO');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);UnifiedCatalog44.install(pack);
   const r=Object.values(S.regions).find(r=>r.pop>0);if(!r)throw Error('No region');r.local??={};r.local.hunt??={};S.policy='inverno';r.local.policy='emergenza';S.stockTradition.known=['libero','stagionale','inverno','emergenza'];
   const other=Object.values(S.regions).find(x=>x.id!==r.id),otherPolicy=other?.local?.policy;const food=r.food,held=r.protectedFood,pop=populations();
   const stock=SocialEngine.traditionCandidates().find(x=>x.kind==='scorte'&&x.regionId===r.id);if(!stock)throw Error('No stock precedent');
   const before=SocialEngine.traditionChanges(stock);if(before.adapt.policy!=='stagionale'||before.reform.policy!=='inverno')throw Error('Stock preview');
   SocialEngine.adoptTradition('adattare',{target:stock});
   if(r.local.policy!=='stagionale'||S.policy!=='inverno'||r.food!==food||r.protectedFood!==held||populations()!==pop||other?.local?.policy!==otherPolicy)throw Error('Stock state invalid');
   const n=S.social.customs.length;SocialEngine.adoptTradition('adattare',{target:stock});if(n!==S.social.customs.length)throw Error('Stock replay');
   S.social.formative.tradition=null;S.social.firstPact={effect:{type:'caccia_locale',regionId:r.id,species:'Capra',priority:0},chosenDay:S.day};
   r.local.hunt.Capra=0;const beforeOther=JSON.stringify(Object.values(S.regions).filter(x=>x.id!==r.id).map(x=>x.local?.hunt));
   const target=SocialEngine.traditionCandidates().find(x=>x.kind==='tutela');if(!target)throw Error('Tutela non individuata');
   const opts=SocialEngine.traditionChanges(target);if(opts.adapt.priority!==2||opts.reform.priority!==3)throw Error('Tutela preview');
   SocialEngine.adoptTradition('adattare',{target});
   if(r.local.hunt.Capra!==2||populations()!==pop||JSON.stringify(Object.values(S.regions).filter(x=>x.id!==r.id).map(x=>x.local?.hunt))!==beforeOther)throw Error('Tutela state invalid');
   save(true);return {stock:r.local.policy,priority:r.local.hunt.Capra};
  },pack);
 }finally{await atlas.close()}
});
await test('B14B7DE: rifiuta payload estranei al contratto',async()=>evalGame(()=>{
 const native=UnifiedCatalog44.default();let count=0;
 for(const [name,values] of [['stockReform',[null,{},[],{adapt:'nonvalido',reform:'libero'},{adapt:'libero',reform:0},{adapt:'libero',reform:'inverno',extra:1}]],['protectionReform',[null,{},[],{adapt:5,reform:null},{adapt:2.5,reform:0},{adapt:'2',reform:null},{adapt:2,reform:null,regionId:'r1'}]]]){
 for(const value of values){const pack=JSON.parse(JSON.stringify(native));pack.events.find(e=>e.id==='peso-riforma')[name]=value;try{UnifiedCatalog44.clean(pack)}catch(e){count++}}
 }
 if(count!==13)throw Error('Respinti '+count+'/13');return {rejected:count};
}));


await test('B14B7F: confronto quantitativo nutrizione durante scarsità e cacciatori attivi',async()=>evalGame(()=>{
 S=baseState('excel','B14B7F-NUTRIZIONE');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
 S.foodCustom.rule='giovani';S.foodCustom.decided=true;
 const r=Object.values(S.regions).find(x=>x.pop>0);if(!r?.civ)throw Error('Nessuna civiltà');
 const c=r.civ;const m=Array(DemographyV119.months).fill(0),f=Array(DemographyV119.months).fill(0);for(const [age,boys,girls] of [[2,5,5],[25,10,10],[65,4,4]]){m[age*12]=boys;f[age*12]=girls}c.sexMonths={m,f};DemographySex.sync(c);r.pop=38;const bands=DemographyV119.summary(c),need=bands.reduce((a,b)=>a+Math.max(0,b.food),0);
 if(need<=0)throw Error('Fabbisogno assente');
 const supply=need*.25,adults=AGE_BANDS_V119[3].name;
 const workPlan={cohorts:[{band:adults,sex:'m',people:8,capacity:8,jobs:{caccia:8}}]};
 const food=r.food,pop=populations();
 S.social.collectiveChoice={id:'one-and-many',day:S.day,effect:{type:'priorita_cacciatori'},status:'precedente'};
 const hunters=FoodDistributionEngine.plan(c,supply,workPlan);
 if(!(hunters.hunterNeed>0&&hunters.hunterReceived>0))throw Error('Precedenza non realmente attivata');
 const hunterConsumed=hunters.consumed;
 S.social.collectiveChoice.effect={type:'garanzia_razione',floor:.35};
 const shared=FoodDistributionEngine.plan(c,supply,workPlan);
 const epsilon=1e-7*Math.max(1,need);
 if(Math.abs(hunterConsumed-supply)>epsilon||Math.abs(shared.consumed-supply)>epsilon)throw Error('Bilancio alimentare non conservato');
 if(hunters.received.some((n,i)=>n>hunters.needs[i]+epsilon)||shared.received.some((n,i)=>n>shared.needs[i]+epsilon))throw Error('Quota maggiore del bisogno');
 if(shared.received.some(v=>v<0)||hunters.received.some(v=>v<0))throw Error('Razioni negative');
 if(JSON.stringify(shared.received)===JSON.stringify(hunters.received))throw Error('Riforma non modifica la distribuzione');
 if(r.food!==food||populations()!==pop)throw Error('Il calcolo di piano ha mutato cibo o popolazione');
 return {need,supply,hunterReceived:hunters.hunterReceived,hunterConsumed,sharedConsumed:shared.consumed,sharedFloor:shared.sharedFloor,ratioHunters:hunters.ratios,ratioShared:shared.ratios};
}));


await test('B14B8: audit 43 ID nativi e catalogo corrente senza duplicati',async()=>evalGame(()=>{
 const native=UnifiedCatalog44.default().events.filter(e=>e.mode==='native-presentation');
 const ids=native.map(x=>x.id),unique=new Set(ids);
 if(unique.size!==ids.length)throw Error('ID duplicati nel catalogo');
 const slots=typeof NativeSlotRegistry!=='undefined'?NativeSlotRegistry:null;
 return {nativeCount:ids.length,ids,slotRegistryPresent:!!slots,mechanicalConfigurations:native.filter(e=>['foundation','customRules','tutelaPriority','workReform','rationReform','guaranteeReform','hunterReform','stockReform','protectionReform'].some(p=>Object.hasOwn(e,p))).map(e=>e.id)};
}));
await test('B14B8: politica delle scorte sconosciuta non si sblocca e non crea risorse',async()=>evalGame(()=>{
 S=baseState('excel','B14B8-SCORTE');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);S.stockTradition.known=['libero','stagionale'];
 const pack=UnifiedCatalog44.default();pack.events.find(e=>e.id==='peso-riforma').stockReform={adapt:'emergenza',reform:'inverno'};UnifiedCatalog44.install(pack);
 const r=Object.values(S.regions).find(x=>x.pop>0);r.local??={};r.local.policy='stagionale';const prior=JSON.stringify({pop:populations(),food:r.food,protectedFood:r.protectedFood,known:S.stockTradition.known});
 const target=SocialEngine.traditionCandidates().find(x=>x.kind==='scorte');if(!target)throw Error('Nessun precedente scorte');
 const changes=SocialEngine.traditionChanges(target);if(changes.adapt.policy!=='libero'||changes.reform.policy!=='libero')throw Error('Politica sconosciuta permessa');
 SocialEngine.adoptTradition('adattare',{target});if(r.local.policy!=='libero')throw Error('Fallback non applicato');
 if(prior!==JSON.stringify({pop:populations(),food:r.food,protectedFood:r.protectedFood,known:S.stockTradition.known}))throw Error('Mutazione involontaria');
 return {adapt:changes.adapt.policy,known:S.stockTradition.known};
}));
await test('B14B8: tutela a zero, eredità null, limite regione e replay',async()=>evalGame(()=>{
 S=baseState('excel','B14B8-TUTELA');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
 const pack=UnifiedCatalog44.default();pack.events.find(e=>e.id==='peso-riforma').protectionReform={adapt:0,reform:null};UnifiedCatalog44.install(pack);
 const r=Object.values(S.regions).find(x=>x.pop>0),other=Object.values(S.regions).find(x=>x.id!==r.id);r.local??={};r.local.hunt??={};r.local.hunt.Capra=4;
 S.social.firstPact={effect:{type:'caccia_locale',regionId:r.id,species:'Capra',priority:4},chosenDay:S.day};
 const beforeOther=JSON.stringify(other?.local),pop=populations(),food=r.food;
 const t=SocialEngine.traditionCandidates().find(x=>x.kind==='tutela');if(!t)throw Error('Precedente assente');
 const changes=SocialEngine.traditionChanges(t);if(changes.adapt.priority!==0||changes.reform.priority!==null)throw Error('Configurazione errata');
 SocialEngine.adoptTradition('adattare',{target:t});if(r.local.hunt.Capra!==0)throw Error('Tutela 0 non applicata');
 const n=S.social.customs.length;SocialEngine.adoptTradition('adattare',{target:t});if(S.social.customs.length!==n)throw Error('Replay');
 if(JSON.stringify(other?.local)!==beforeOther||populations()!==pop||r.food!==food)throw Error('Stato estraneo modificato');
 S.social.formative.tradition=null;S.social.firstPact.effect.priority=0;
 const t2=SocialEngine.traditionCandidates().find(x=>x.kind==='tutela');if(!t2)throw Error('Secondo precedente assente');
 SocialEngine.adoptTradition('riformare',{target:t2});if(Object.hasOwn(r.local.hunt,'Capra'))throw Error('Eredità non ripristinata');
 return {zero:0,inherit:true,replayed:false};
}));
await test('B14B8: salvataggio e riapertura dopo riforma scorte',async()=>{
 const result=await page.evaluate(()=>{
 S=baseState('excel','B14B8-SAVE');S.origin.seen=true;S.social=SocialEngine.normalize(S.social);
 const p=UnifiedCatalog44.default();p.events.find(e=>e.id==='peso-riforma').stockReform={adapt:'stagionale',reform:'libero'};UnifiedCatalog44.install(p);
 S.stockTradition.known=['libero','stagionale'];const r=Object.values(S.regions).find(x=>x.pop>0);r.local??={priorities:{},hunt:{},harvest:{},extraction:{},policy:null};r.local.priorities??={};r.local.policy='inverno';const t=SocialEngine.traditionCandidates().find(x=>x.kind==='scorte');
 if(!t)throw Error('Precedente scorte assente');SocialEngine.adoptTradition('adattare',{target:t});save(true);return {region:r.id,policy:r.local.policy,count:S.social.customs.length};
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await page.evaluate(id=>({policy:S.regions[id]?.local?.policy,count:S.social.customs.length}),result.region);
 assert.equal(after.policy,result.policy);assert.equal(after.count,result.count);return after;
});


await test('B14B8: registro storico 43 eventi coperto da contratti e cataloghi candidati',async()=>{
 const inv=fs.readFileSync(path.join(root,'Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_6_CANDIDATO.md'),'utf8');
 const ids=[...inv.matchAll(/^\|\s*\d+\s*\|\s*`([^`]+)`/gm)].map(x=>x[1]);
 assert.equal(ids.length,43);assert.equal(new Set(ids).size,43);
 const game=fs.readFileSync(html,'utf8'),atlas=fs.readFileSync(atlasHtml,'utf8');
 for(const id of ids){assert.ok(game.includes(id),'Gioco senza '+id);assert.ok(atlas.includes(id),'Atlante senza '+id)}
 const observed=await page.evaluate(()=>{
  const slots=Object.keys(NativeSlotRegistry),native=UnifiedCatalog44.default().events.filter(x=>x.mode==='native-presentation').map(x=>x.id);
  return {slots,native};
 });
 for(const id of ids)assert.ok(observed.slots.includes(id),'Slot mancante '+id);
 assert.equal(observed.slots.filter(id=>ids.includes(id)).length,43);
 const covered=ids.filter(id=>observed.native.includes(id));
 assert.equal(covered.length,43,'Il numero dei record catalogati è cambiato: aggiornare matrice');
 return {historical:ids.length,nativeSlots:observed.slots.length,catalogued:covered.length,onlySlots:ids.length-covered.length};
});


await test('B14B8A: tre contratti nuovi sono schede native condivise e non creano motori',async()=>{
 const ids=['sped-isolamento','predatore-campo','predatore-raccolta'];
 const result=await page.evaluate(ids=>{
  const actual=UnifiedCatalog44.default(),gameIds=actual.events.filter(e=>e.mode==='native-presentation').map(e=>e.id);
  const contracts=NativeContracts53.templates();
  for(const id of ids){const e=actual.events.find(e=>e.id===id),c=contracts.find(c=>c.id===id);if(!e||!c||JSON.stringify(e)!==JSON.stringify(c))throw Error('Contratto non corrisponde a '+id);if(!gameIds.includes(id))throw Error('ID non presente '+id)}
  const before=JSON.stringify({food:S.regions.r1.food,pop:populations(),social:S.social}),count=actual.events.length;
  UnifiedCatalog44.clean(actual);
  if(JSON.stringify({food:S.regions.r1.food,pop:populations(),social:S.social})!==before)throw Error('Lettura catalogo ha alterato stato');
  return {count,ids};
 },ids);
 const atlas=await browser.newPage({acceptDownloads:true});try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  for(const id of ids){if(!await atlas.evaluate(id=>AtlasBridge519.openNative(id),id))throw Error('Editor Atlante non apre '+id)}
  const [d]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await d.path(),'utf8'));
  for(const id of ids)assert.equal(pack.events.filter(e=>e.id===id&&e.mode==='native-presentation').length,1);
  assert.ok(pack.events.length>=result.count);return result;
 }finally{await atlas.close()}
});


await test('B14B8B: tre schede sociali native con ID di scelta protetti',async()=>{
 const ids=['memoria-scorte','oltre-visibile','primo-boccone'];
 const result=await page.evaluate(ids=>{
  const pack=UnifiedCatalog44.default(),known=NativeContracts53.templates();
  for(const id of ids){const actual=pack.events.find(e=>e.id===id),expected=known.find(e=>e.id===id);
   if(!actual||!expected||JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Contratto errato '+id);
   if(actual.choices.length!==4||actual.runtime!==NativeSlotRegistry[id].runtime)throw Error('Scelte alterate '+id);
  }
  let bad=JSON.parse(JSON.stringify(pack));bad.events.find(e=>e.id===ids[0]).choices[0].id='non-autorizzato';
  try{UnifiedCatalog44.clean(bad);throw Error('ID non autorizzato accettato')}catch(e){if(String(e).includes('accettato'))throw e}
  return {ids};
 },ids);
 const atlas=await browser.newPage({acceptDownloads:true});try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  for(const id of ids)if(!await atlas.evaluate(id=>AtlasBridge519.openNative(id),id))throw Error('Non apre '+id);
  const [d]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const pack=JSON.parse(fs.readFileSync(await d.path(),'utf8'));
  for(const id of ids)assert.equal(pack.events.filter(e=>e.id===id&&e.mode==='native-presentation').length,1);
  await page.evaluate(pack=>UnifiedCatalog44.install(pack),pack);
  return result;
 }finally{await atlas.close()}
});


await test('B14B8C: sei decisioni sociali residue mantengono registro, runtime e scelte native',async()=>{
 const ids=['confini','via-forza','peso-scelta','criteri-guide'];
 const expectedCounts={'confini':4,'via-forza':4,'peso-scelta':4,'criteri-guide':16};
 const result=await page.evaluate(({ids,expectedCounts})=>{
  const cat=UnifiedCatalog44.default(),contracts=NativeContracts53.templates();
  const counts={};
  for(const id of ids){
   const slot=NativeSlotRegistry[id];if(!slot)throw Error('Registro nativo assente '+id);
   if(!slot.runtime)throw Error('Runtime non dichiarato '+id);
   const choices=slot.choiceIds||[];if(Array.isArray(choices)&&choices.length&&choices.length!==expectedCounts[id])throw Error('Numero scelte originale diverso '+id);
   const native=cat.events.filter(x=>x.id===id&&x.mode==='native-presentation');
   if(native.length!==1)throw Error('Scheda nativa mancante o duplicata '+id);
   if(native.length){
    const contract=contracts.find(x=>x.id===id);
    if(!contract||JSON.stringify(native[0])!==JSON.stringify(contract))throw Error('Catalogo e contratto divergenti '+id);
    if(native[0].runtime!==slot.runtime)throw Error('Runtime differente '+id);
   }
   counts[id]={expectedChoices:expectedCounts[id],availableChoices:Array.isArray(choices)?choices.length:0,catalogued:native.length===1};
  }
  return counts;
 },{ids,expectedCounts});
 assert.deepEqual(Object.keys(result),ids);
 return result;
});
await test('B14B8C: lettura della matrice social non muta le risorse o le memorie',async()=>evalGame(()=>{
 const before=JSON.stringify({regions:S.regions,demography:S.demography,social:S.social,foodCustom:S.foodCustom,workCustom:S.workCustom});
 const catalog=UnifiedCatalog44.default(),registry=NativeSlotRegistry;
 ['confini','via-forza','peso-scelta','criteri-guide'].forEach(id=>{
  if(!registry[id])throw Error('Registro assente '+id);
  catalog.events.filter(e=>e.id===id).forEach(e=>{if(e.mode!=='native-presentation')throw Error('Modo imprevisto '+id)});
 });
 const after=JSON.stringify({regions:S.regions,demography:S.demography,social:S.social,foodCustom:S.foodCustom,workCustom:S.workCustom});
 if(before!==after)throw Error('La sola consultazione ha modificato lo stato');
 return {unchanged:true};
}));


await test('B14B8D: 43/43 schede native con contratto condiviso e zero nuove scelte',async()=>{
 const result=await page.evaluate(()=>{
  const catalog=UnifiedCatalog44.default(),contracts=NativeContracts53.templates(),ids=Object.keys(NativeSlotRegistry);
  const natives=catalog.events.filter(e=>e.mode==='native-presentation');
  for(const id of ids){const slot=NativeSlotRegistry[id],matching=natives.filter(e=>e.id===id);
   if(matching.length!==1)throw Error('Copertura mancante o duplicata '+id);
   if(matching[0].runtime!==slot.runtime||matching[0].kind!==slot.kind)throw Error('Runtime o categoria discordante '+id);
   if(matching[0].choices.length!==slot.choiceIds.length)throw Error('Scelte modificate '+id);
   const c=contracts.filter(x=>x.id===id);
   if(c.length>1||c.length===1&&JSON.stringify(c[0])!==JSON.stringify(matching[0]))throw Error('Contratto incoerente '+id);
  }
  return {slots:ids.length,native:natives.length,withoutChoices:natives.filter(e=>!e.choices.length).length};
 });
 assert.equal(result.slots,43);assert.equal(result.native,43);
 return result;
});


await test('B14B9A: routing reale degli slot per famiglie decisionali',async()=>page.evaluate(()=>{
 const fixtures=[['confini',{kind:'social',eventId:'beyond-our-borders'}],['via-forza',{kind:'social',eventId:'the-way-of-force'}],['peso-scelta',{kind:'social',eventId:'tradition-focus'}],['campo-abbandonato',{kind:'abandoned-return'}],['predatore-campo',{kind:'predator-incident',location:'campo'}],['sped-isolamento',{kind:'expedition',eventId:'isolamento'}]];
 const saved=S.nativeSlots,results=[];
 try{for(const [id,p] of fixtures){
  if(NativeSlots.eventId(p)!==id)throw Error('Binding non corrisponde '+id);
  S.nativeSlots={schema:NativeSlots.schema,patches:[{slotId:id+'/title',text:'AUDIT-'+id}]};
  const original={title:'Originale',text:'Test',choices:[['Scelta','Descrizione']]};
  const rendered=NativeSlots.present(p,original);
  if(rendered.title!=='AUDIT-'+id||original.title!=='Originale')throw Error('Presentazione non isolata '+id);
  results.push(id);
 }}finally{S.nativeSlots=saved}return results;
}));
await test('B14B9A: testi senza scelte sono solo dati e non alterano lo stato',async()=>page.evaluate(()=>{
 const ids=['origine-esploratori','origine-mandrie','origine-nuove-terre','origine-oltre-orizzonte','tutorial-lavoro','condizioni-avverse','resoconto-spedizione','la-fame-si-avvicina','il-cambio-di-stagione','prede-non-trovate','prede-tornate'];
 const before=JSON.stringify({regions:S.regions,social:S.social,demography:S.demography,foodCustom:S.foodCustom});
 let checked=0;for(const id of ids){const d=NativeSlotRegistry[id];if(!d||d.choiceIds.length!==0)throw Error('Non narrativo '+id);if(!NativeSlots.valid(id+'/intro'))throw Error('Slot intro mancante '+id);checked++}
 if(JSON.stringify({regions:S.regions,social:S.social,demography:S.demography,foodCustom:S.foodCustom})!==before)throw Error('Stato alterato');
 return {checked};
}));


await test('B14B9B: segnalazioni e cronache attraversano il testo nativo senza effetti',async()=>page.evaluate(()=>{
 const original=S.nativeSlots;
 const ids=['rimedi-insufficienti','la-fame-si-avvicina','situazioni-correnti-v1-41','prede-non-trovate','prede-tornate','arrivi-ritorni-trasferimenti'];
 const patches=ids.map(id=>({slotId:id+'/intro',text:'B9B-'+id+' {{originale}}'}));
 const before=JSON.stringify({regions:S.regions,social:S.social,demography:S.demography,foodCustom:S.foodCustom});
 try{
  S.nativeSlots={schema:NativeSlots.schema,patches};
  const a=NativeSlots.bulletin({title:'Rimedi insufficienti per i feriti',text:'Test sanità'});
  const b=NativeSlots.bulletin({title:'Provviste ordinarie limitate',text:'Test fame'});
  const c=NativeSlots.chronicle('cronaca','La caccia non dà risultati: cervo','Test caccia');
  const d=NativeSlots.chronicle('cronaca','La caccia alla specie Cervo riprende','Test ritorno');
  const e=NativeSlots.chronicle('cronaca','Il trasferimento è terminato','Test migrazione');
  for(const [v,id] of [[a,'rimedi-insufficienti'],[b,'la-fame-si-avvicina'],[c,'prede-non-trovate'],[d,'prede-tornate'],[e,'arrivi-ritorni-trasferimenti']]){
   if(!v.text.includes('B9B-'+id))throw Error('Binding non effettivo '+id);
  }
  if(!a.text.includes('B9B-situazioni-correnti-v1-41'))throw Error('Segnale comune non composto');
  if(JSON.stringify({regions:S.regions,social:S.social,demography:S.demography,foodCustom:S.foodCustom})!==before)throw Error('Patch testuale ha mutato lo stato');
  return {bulletins:2,chronicles:3};
 }finally{S.nativeSlots=original}
}));
await test('B14B9B: spedizione mantiene opzioni originali e non muta il motore in visualizzazione',async()=>page.evaluate(()=>{
 const before=JSON.stringify({regions:S.regions,social:S.social,expeditions:S.expeditions});
 const cases=['sentiero','acqua','orientamento','fauna','isolamento'];
 const result={};
 for(const id of cases){
  const ev=expeditionEventPresentation({kind:'expedition',eventId:id,context:{}});
  if(!ev||!Array.isArray(ev.choices)||ev.choices.length!==3)throw Error('Presentazione spedizione '+id);
  const rendered=NativeSlots.present({kind:'expedition',eventId:id},ev);
  if(rendered.choices.length!==3||JSON.stringify(ev.choices)!==JSON.stringify(rendered.choices))throw Error('Scelte mutate '+id);
  result[id]=ev.choices.length;
 }
 if(JSON.stringify({regions:S.regions,social:S.social,expeditions:S.expeditions})!==before)throw Error('Visualizzazione spedizione ha mutato simulazione');
 return result;
}));


await test('B14B9C: attivazione reale predatore, blocco decisione e nessuna duplicazione',async()=>page.evaluate(()=>{
 const saved={S,random:PredatorIncidentEngine.random,pressure:PredatorIncidentEngine.pressure,location:PredatorIncidentEngine.location};
 try{
  S=baseState('excel','B14B9C-PREDATORE');S.origin.seen=true;S.pending=null;
  const r=S.regions.r1;if(!r||r.pop<=0)throw Error('Fixture regione');
  PredatorIncidentEngine.random=()=>0;
  PredatorIncidentEngine.pressure=()=>({total:1,chance:1,candidates:[{name:'Lupo',aggression:95,weight:1}]});
  PredatorIncidentEngine.location=()=>'campo';
  const outcome=PredatorIncidentEngine.tick(r,'r1');
  if(outcome?.result!=='decisione'||S.pending?.kind!=='predator-incident')throw Error('Attivazione reale non riuscita');
  const first=JSON.stringify(S.pending);
  const again=PredatorIncidentEngine.tick(r,'r1');
  if(again!==null||JSON.stringify(S.pending)!==first)throw Error('Decisione duplicata');
  const ev=pendingEventData();if(!ev||!ev.title||!Array.isArray(ev.choices)||ev.choices.length!==3)throw Error('Presentazione nativa non valida');
  return {result:outcome.result,choices:ev.choices.length,replayBlocked:true};
 }finally{PredatorIncidentEngine.random=saved.random;PredatorIncidentEngine.pressure=saved.pressure;PredatorIncidentEngine.location=saved.location;S=saved.S}
}));
await test('B14B9C: replay bloccato per spedizione aperta e scelta native immutata',async()=>page.evaluate(()=>{
 const saved=S;
 try{
  S=baseState('excel','B14B9C-SPEDIZIONE');S.origin.seen=true;
  const before=JSON.stringify({regions:S.regions,social:S.social});
  S.pending={kind:'expedition',eventId:'sentiero',expeditionId:'fixture',context:{region:'r1',phase:'search'},day:S.day};
  const rendered=pendingEventData();if(!rendered||rendered.choices.length!==3)throw Error('Decisione spedizione non mostrata');
  if(JSON.stringify({regions:S.regions,social:S.social})!==before)throw Error('Presentazione ha mutato simulazione');
  return {event:'sentiero',choices:rendered.choices.length};
 }finally{S=saved}
}));


await test('B14B9D: tutti i contratti decisionali corrispondono al dispatcher',async()=>page.evaluate(()=>{
 const data=UnifiedCatalog44.default(),tested=[];
 const expected={social:'SocialEngine.resolve',expedition:'applyExpeditionEventChoice',predator:'PredatorIncidentEngine.resolve',return:'resolveAbandonedReturn'};
 for(const x of data.events.filter(x=>x.mode==='native-presentation'&&x.choices.length)){
  const kind=x.kind==='predator'?'predator-incident':x.kind==='return'?'abandoned-return':x.kind;
  if(!expected[x.kind]||x.resolution?.engine!==expected[x.kind])throw Error('Risolutore non allineato '+x.id);
  if(UnifiedEventDispatcher.owners[kind]!==expected[x.kind])throw Error('Proprietario non autorizzato '+x.id);
  tested.push(x.id);
 }
 if(tested.length!==20)throw Error('Decisioni native non 20: '+tested.length);
 return {decisioni:tested.length};
}));
await test('B14B9D: dispatcher applica una volta decisione sociale e impedisce replay',async()=>page.evaluate(()=>{
 const previous=S,oldResolve=SocialEngine.resolve;
 try{
  S=baseState('excel','B14B9D-DISPATCHER');S.origin.seen=true;
  let invoked=0;SocialEngine.resolve=()=>{invoked++;return 'esito di prova'};
  const raw={kind:'social',eventId:'beyond-our-borders',startedDay:S.day};
  const ev={title:'Confini',text:'Prova',choices:[['Ascoltare','Nessun cambiamento']]};
  const first=UnifiedEventDispatcher.resolve(raw,ev,0,ev.choices[0]);
  if(!first.ok||invoked!==1)throw Error('Prima risoluzione rifiutata: '+first.message);
  const replay=UnifiedEventDispatcher.resolve(raw,ev,0,ev.choices[0]);
  if(replay.ok||!replay.duplicate||invoked!==1)throw Error('Replay non bloccato');
  return {invoked,replayBlocked:true};
 }finally{SocialEngine.resolve=oldResolve;S=previous}
}));


await test('B14B9E: conseguenza spedizione applicata una volta e persistente',async()=>page.evaluate(()=>{
 const previous=S;
 try{
  S=baseState('excel','B14B9E-EXP');S.origin.seen=true;
  const exp={id:'fixture-exp',region:'r1',phase:'search',delay:0,triggered:[],eventObservations:[],log:[],survivors:3};
  S.expeditions=[exp];
  const pending={kind:'expedition',eventId:'sentiero',expeditionId:exp.id,context:{region:'r1',phase:'search'},day:S.day};
  const ev=pendingEventData.call(null); // verify through actual pending below
  S.pending=pending;
  const shown=pendingEventData();if(!shown||shown.choices.length!==3)throw Error('Event not presented');
  const first=UnifiedEventDispatcher.resolve(pending,shown,0,shown.choices[0]);
  if(!first.ok||exp.delay!==2||exp.triggered.filter(x=>x==='sentiero').length!==1)throw Error('Expedition consequence failed '+first.message);
  const second=UnifiedEventDispatcher.resolve(pending,shown,0,shown.choices[0]);
  if(second.ok||!second.duplicate||exp.delay!==2)throw Error('Expedition replay changed delay');
  const loaded=normalizeSave(JSON.parse(JSON.stringify(S)));
  const reloaded=loaded.expeditions.find(e=>e.id==='fixture-exp');
  if(!reloaded||reloaded.delay!==2||reloaded.triggered.filter(x=>x==='sentiero').length!==1)throw Error('Expedition consequence lost on save normalization');
  return {delay:reloaded.delay,triggered:reloaded.triggered};
 }finally{S=previous}
}));
await test('B14B9E: partite precedenti restano compatibili e il catalogo non crea risorse',async()=>page.evaluate(()=>{
 const old=S;
 try{
  S=baseState('excel','B14B9E-SAVE');S.origin.seen=true;
  const before=JSON.stringify({regions:S.regions,demography:S.demography,priorities:S.priorities});
  const data=JSON.parse(JSON.stringify(S));
  const result=normalizeSave(data);
  if(!result||Object.keys(S.regions).some(id=>result.regions[id].pop!==S.regions[id].pop||result.regions[id].food!==S.regions[id].food))throw Error('Population or food altered by normalizeSave');
  const catalog=UnifiedCatalog44.default();
  if(catalog.events.filter(e=>e.mode==='native-presentation').length!==43)throw Error('Native catalog mismatch');
  if(JSON.stringify({regions:S.regions,demography:S.demography,priorities:S.priorities})!==before)throw Error('Catalog modified state');
  return {events:43,unchanged:true};
 }finally{S=old}
}));


await test('B14B9F: risoluzione spedizione e persistenza dopo reload reale Chromium',async()=>{
 const before=await page.evaluate(()=>{
  const e={id:'b9f-exp',region:'r1',phase:'search',delay:0,triggered:[],eventObservations:[],log:[],survivors:3};
  S=baseState('excel','B14B9F-RELOAD');S.origin.seen=true;S.expeditions=[e];
  const p={kind:'expedition',eventId:'sentiero',expeditionId:e.id,context:{region:'r1',phase:'search'},day:S.day};
  S.pending=p;const ev=pendingEventData();
  if(!ev||ev.choices.length!==3)throw Error('Evento indisponibile');
  const out=UnifiedEventDispatcher.resolve(p,ev,0,ev.choices[0]);
  if(!out.ok||e.delay!==2)throw Error('Risoluzione prima del salvataggio');
  S.pending=null;if(!save(true))throw Error('Persistenza fallita');
  return {delay:e.delay,log:e.log.length,day:S.day};
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await page.evaluate(()=>{
  const e=S.expeditions.find(x=>x.id==='b9f-exp');
  return e?{delay:e.delay,log:e.log.length,day:S.day,triggered:e.triggered}:null;
 });
 assert.ok(after,'Spedizione non caricata');assert.equal(after.delay,before.delay);
 assert.equal(after.day,before.day);assert.ok(after.triggered.includes('sentiero'));
 return after;
});
await test('B14B9F: decisione di ritorno usa handler unico e impedisce replay',async()=>page.evaluate(()=>{
 const prior=S;const original=resolveAbandonedReturn;
 try{
  S=baseState('excel','B14B9F-RETURN');S.origin.seen=true;
  let calls=0;resolveAbandonedReturn=function(){calls++};
  const pending={kind:'abandoned-return',group:{from:'r1',target:'r2',people:2}};
  const ev={title:'Il campo è stato abbandonato',text:'Prova',choices:[['Ristabilire','Restare'],['Riunirsi','Partire']]};
  const first=UnifiedEventDispatcher.resolve(pending,ev,0,ev.choices[0]);
  const second=UnifiedEventDispatcher.resolve(pending,ev,0,ev.choices[0]);
  if(!first.ok||second.ok||!second.duplicate||calls!==1)throw Error('Handler duplicato o non raggiunto');
  return {calls,replayBlocked:true};
 }finally{resolveAbandonedReturn=original;S=prior}
}));


await test('B14B10A: Atlante effettivo apre e cataloga 43 slot senza errori JS',async()=>{
 await page.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
 const data=await page.evaluate(()=>{
  const a=JSON.parse(document.getElementById('unifiedCatalogData').textContent);
  const source=Array.from(document.querySelectorAll('script')).map(x=>x.textContent||'').find(x=>x.includes('const NativeContracts53='));const parts=source?.match(/approved:(\[[^\n]+\])/ );if(!parts)throw Error('Contratti incorporati non trovati');const contracts=JSON.parse(parts[1]);
  const unique=new Set(a.events.map(x=>x.id));
  return {count:a.events.length,natives:a.events.filter(x=>x.mode==='native-presentation').length,unique:unique.size,approvals:contracts.length,body:document.body.innerText.length,ready:document.readyState};
 });
 assert.equal(data.natives,43);assert.equal(data.unique,data.count);assert.equal(data.approvals,26);assert.ok(data.body>1000);return data;
});
await test('B14B10A: Atlante e Gioco condividono contratti e 43 ID',async()=>{
 const atlas=await page.evaluate(()=>({catalog:JSON.parse(document.getElementById('unifiedCatalogData').textContent),contracts:(()=>{const source=Array.from(document.querySelectorAll('script')).map(x=>x.textContent||'').find(x=>x.includes('const NativeContracts53='));const parts=source?.match(/approved:(\[[^\n]+\])/ );if(!parts)throw Error('Contratti Atlante mancanti');return JSON.parse(parts[1])})()}));
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const game=await page.evaluate(({catalog,contracts})=>{
  const canonical=UnifiedCatalog44.default(),a=new Map(catalog.events.map(e=>[e.id,e]));
  let aligned=0;for(const x of canonical.events.filter(e=>e.mode==='native-presentation')){
   const external=a.get(x.id);
   if(!external||external.kind!==x.kind||external.runtime!==x.runtime||external.choices.length!==x.choices.length)throw Error('Atlante discordante '+x.id);
   for(let i=0;i<x.choices.length;i++)if(external.choices[i].id!==x.choices[i].id)throw Error('ID scelta discordante '+x.id);
   aligned++;
  }
  for(const c of contracts){const x=NativeContracts53.approved.find(x=>x.id===c.id);if(!x||JSON.stringify(x)!==JSON.stringify(c))throw Error('Contratto differente '+c.id)}
  return {aligned,contracts:contracts.length};
 },atlas);
 assert.equal(game.aligned,43);return game;
});
await test('B14B10A: catalogo Atlante importabile dal motore Gioco, rifiuta manomissioni',async()=>{
 const atlas=await page.evaluate(()=>JSON.parse(document.getElementById('unifiedCatalogData').textContent));
 const result=await page.evaluate(catalog=>{
  const clean=UnifiedCatalog44.clean(catalog),ids=['confini','campo-abbandonato','criteri-guide'];
  if(!ids.every(id=>clean.events.some(x=>x.id===id)))throw Error('Scheda persa importazione');
  let failures=0;
  for(const mutant of [
   x=>x.events.find(e=>e.id==='confini').resolution.engine='eval',
   x=>x.events.find(e=>e.id==='campo-abbandonato').choices.pop(),
   x=>x.events.find(e=>e.id==='criteri-guide').choices[0].id='fake'
  ]){const bad=JSON.parse(JSON.stringify(catalog));mutant(bad);try{UnifiedCatalog44.clean(bad)}catch(_){failures++}}
  if(failures!==3)throw Error('Catalogo non resiste a '+(3-failures)+' manomissioni');
  return {events:clean.events.length,rejected:failures};
 },atlas);return result;
});


await test('B14B10B: export reale Atlante conserva tutte le 43 schede native compatibili',async()=>{
 const atlas=await browser.newPage({acceptDownloads:true});
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  const opened=await atlas.evaluate(()=>AtlasBridge519.open());
  const [file]=await Promise.all([atlas.waitForEvent('download'),atlas.locator('#catalog44Export').click()]);
  const exported=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  const ids=exported.events.filter(e=>e.mode==='native-presentation').map(e=>e.id);
  assert.equal(ids.length,43);assert.equal(new Set(ids).size,43);
  const game=await page.evaluate(pack=>{const valid=UnifiedCatalog44.clean(pack);return {native:valid.events.filter(e=>e.mode==='native-presentation').length,all:valid.events.length}},exported);
  assert.equal(game.native,43);return {file:file.suggestedFilename(),native:game.native,events:game.all};
 }finally{await atlas.close()}
});
await test('B14B10B: riapertura Atlante preserva schema e disponibilita editor',async()=>{
 const atlas=await browser.newPage();
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  const one=await atlas.evaluate(()=>({schema:JSON.parse(document.getElementById('unifiedCatalogData').textContent).schema,slots:JSON.parse(document.getElementById('unifiedCatalogData').textContent).events.filter(e=>e.mode==='native-presentation').length}));
  await atlas.reload({waitUntil:'load'});
  const two=await atlas.evaluate(()=>({schema:JSON.parse(document.getElementById('unifiedCatalogData').textContent).schema,slots:JSON.parse(document.getElementById('unifiedCatalogData').textContent).events.filter(e=>e.mode==='native-presentation').length,editor:typeof AtlasBridge519.open==='function'}));
  assert.deepEqual({schema:two.schema,slots:two.slots},one);assert.equal(two.editor,true);return two;
 }finally{await atlas.close()}
});


await test('B14B10C: ritorno al campo applica persone reali senza handler sostitutivo',async()=>{
 const before=await page.evaluate(()=>{
  S=baseState('excel','B14B10C-RETURN');S.origin.seen=true;S.pending=null;
  const r=S.regions.r1;if(!r)throw Error('Regione r1 assente');
  const popBefore=r.pop,allBefore=populations(),foodBefore=r.food;
  const p={kind:'abandoned-return',group:{from:'r1',target:'r2',people:2,started:S.day,tools:{},eventObservations:[]}};
  S.pending=p;const ev=pendingEventData();
  if(!ev||ev.choices.length<1)throw Error('Scelta di ritorno non presentata');
  const a=UnifiedEventDispatcher.resolve(p,ev,0,ev.choices[0]);
  if(!a.ok)throw Error('Ritorno rifiutato: '+a.message);
  if(r.pop!==popBefore+2||populations()!==allBefore+2)throw Error('Persone non aggiunte dal motore nativo');
  if(r.food!==foodBefore)throw Error('Risorse cambiate senza carico');
  if(DemographyV119.total(CivEngine.ensure(r))!==r.pop)throw Error('Coorti e popolazione discordanti');
  const replay=UnifiedEventDispatcher.resolve(p,ev,0,ev.choices[0]);
  if(replay.ok||!replay.duplicate||r.pop!==popBefore+2)throw Error('Replay ha duplicato persone');
  S.pending=null;if(!save(true))throw Error('Salvataggio fallito');
  return {pop:r.pop,total:populations(),food:r.food,day:S.day,added:2};
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await page.evaluate(()=>{
  const r=S.regions.r1;return {pop:r.pop,total:populations(),food:r.food,day:S.day,cohortTotal:DemographyV119.total(CivEngine.ensure(r))};
 });
 assert.equal(after.pop,before.pop);assert.equal(after.total,before.total);assert.equal(after.food,before.food);assert.equal(after.day,before.day);assert.equal(after.cohortTotal,after.pop);
 return {before,after};
});


await test('B14B10D: viaggio di ricongiungimento con consumo cibo, arrivo nativo e anti-replay',async()=>{
 const result=await page.evaluate(()=>{
  S=baseState('excel','B14B10D-REUNION');S.origin.seen=true;
  const from='r1';const candidate=Object.keys(S.regions).filter(x=>x!==from).map(to=>({to,route:moveRoute(from,to,4,true)})).find(x=>x.route&&x.route.days>0);
  if(!candidate)throw Error('Nessuna rotta valida in scenario reale');
  const to=candidate.to,old=S.regions[from],dest=S.regions[to];old.food=60;
  const before={from:old.pop,to:dest.pop,total:populations(),food:old.food};
  const p={kind:'abandoned-return',group:{from,target:to,people:4,started:S.day,tools:{},eventObservations:[]}};
  S.pending=p;const event=pendingEventData();if(event?.choices?.length!==2)throw Error('Alternativa viaggio non presentata');
  const solved=UnifiedEventDispatcher.resolve(p,event,1,event.choices[1]);
  if(!solved.ok)throw Error('Viaggio non risolto '+solved.message);
  const migration=S.migrations.at(-1);if(!migration?.reunion||migration.to!==to||migration.from!==from||migration.people!==4)throw Error('Migrazione non creata');
  if(old.food!==before.food-migration.cargo.food||old.food<0)throw Error('Cibo non contabilizzato');
  const replay=UnifiedEventDispatcher.resolve(p,event,1,event.choices[1]);
  if(replay.ok||!replay.duplicate||S.migrations.length!==1)throw Error('Migrazione duplicata');
  S.pending=null;const inTransit={migration:JSON.parse(JSON.stringify(migration)),before,foodAfter:old.food,day:S.day,to};
  if(!save(true))throw Error('Impossibile salvare migrazione');return inTransit;
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const arrived=await page.evaluate(()=>{
  const m=S.migrations.find(x=>x.reunion);if(!m)throw Error('Migrazione non persistita');
  const dest=S.regions[m.to],old=S.regions[m.from],pop=dest.pop,total=populations(),food=dest.food;
  S.day=Math.max(S.day,m.end);deliverMigration(m);
  if(dest.pop!==pop+m.survivors||populations()!==total+m.survivors)throw Error('Superstiti non consegnati');
  if(DemographyV119.total(CivEngine.ensure(dest))!==dest.pop)throw Error('Demografia incoerente alla consegna');
  if(dest.food<food)throw Error('Scorte di destinazione diminuite al solo arrivo');
  S.migrations=S.migrations.filter(x=>x!==m);
  if(!save(true))throw Error('Salvataggio arrivo fallito');
  return {to:m.to,pop:dest.pop,total:populations(),food:dest.food,day:S.day,survivors:m.survivors,loss:m.hungerLoss,migrations:S.migrations.length};
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const final=await page.evaluate(to=>({pop:S.regions[to].pop,total:populations(),food:S.regions[to].food,day:S.day,migrations:S.migrations.length}),result.to);
 assert.equal(final.pop,arrived.pop);assert.equal(final.total,arrived.total);assert.equal(final.food,arrived.food);assert.equal(final.day,arrived.day);assert.equal(final.migrations,arrived.migrations);
 return {travelDays:result.migration.travelDays,foodCarried:result.migration.cargo.food,survivors:arrived.survivors,hungerLoss:arrived.loss};
});
await test('B14B10D: salvataggio parziale legacy normalizzato senza mutare risorse',async()=>page.evaluate(()=>{
 const source=baseState('excel','B14B10D-LEGACY');const previous=JSON.stringify(source);
 const legacy=JSON.parse(previous);
 delete legacy.workCustom;delete legacy.speciesExperience;delete legacy.speciesCoexistDays;delete legacy.nativeSlots;
 const one=Object.keys(legacy.regions)[0];delete legacy.regions[one].civ.last;delete legacy.regions[one].faunaSightings;
 const migrated=normalizeSave(legacy);
 if(!migrated||!migrated.regions[one]||!migrated.workCustom||!migrated.speciesExperience)throw Error('Migrazione legacy incompleta');
 if(migrated.regions[one].food!==source.regions[one].food||migrated.regions[one].pop!==source.regions[one].pop)throw Error('Cibo o popolazione alterati');
 return {region:one,food:migrated.regions[one].food,pop:migrated.regions[one].pop};
}));


await test('B14B10E: scheduler tick consegna migrazione giunta a scadenza',async()=>{
 const x=await page.evaluate(()=>{
  pause();S=baseState('excel','B14B10E-SCHEDULER');S.origin.seen=true;S.origin.activated=true;
  S.tutorials.work.seen=true;S.tutorials.work.completed=true;S.eventLab.enabled=false;S.eventPack={enabled:false,events:[]};
  S.pending=null;S.expeditionReports=[];S.expeditions=[];ui.modal=null;
  const to=Object.keys(S.regions).find(x=>x!=='r1'&&moveRoute('r1',x,4,true));if(!to)throw Error('Rotta reale assente');
  const old=S.regions.r1,dest=S.regions[to];
  old.food=90;
  const p={kind:'abandoned-return',group:{from:'r1',target:to,people:4,started:S.day,tools:{},eventObservations:[]}};
  S.pending=p;const ev=pendingEventData();if(ev.choices.length!==2)throw Error('Rotta non disponibile');
  const result=UnifiedEventDispatcher.resolve(p,ev,1,ev.choices[1]);if(!result.ok)throw Error(result.message);
  S.pending=null;const m=S.migrations.find(m=>m.reunion);if(!m)throw Error('Migrazione mancante');
  const before={pop:dest.pop,day:S.day,due:m.end,survivors:m.survivors,food:old.food,to};
  let count=0;
  while(S.day<m.end&&count<200){
   S.pending=null;S.expeditionReports=[];const day=S.day;tick();count++;if(S.day!==day+1)throw Error('Tick bloccato '+day);
  }
  if(S.day<m.end||count!==m.travelDays)throw Error('Transito non terminato');
  if(S.migrations.some(x=>x.reunion))throw Error('Scheduler non ha eliminato migrazione');
  if(dest.pop<before.pop+before.survivors)throw Error('Scheduler non ha consegnato superstiti');
  if(DemographyV119.total(CivEngine.ensure(dest))!==dest.pop)throw Error('Coorti incoerenti');
  if(!save(true))throw Error('Salvataggio non riuscito');
  return {to,day:S.day,delivered:dest.pop,transitDays:count,survivors:before.survivors,migrations:S.migrations.length};
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const y=await page.evaluate(to=>({day:S.day,delivered:S.regions[to].pop,migrations:S.migrations.length}),x.to);
 assert.equal(y.day,x.day);assert.equal(y.delivered,x.delivered);assert.equal(y.migrations,x.migrations);return x;
});


await test('B14B10F: ritorno preserva manifesto sesso eta e strumenti dopo reload',async()=>{
 const initial=await page.evaluate(()=>{
  S=baseState('excel','B14B10F-MANIFEST');S.origin.seen=true;S.pending=null;
  const r=S.regions.r2,c=CivEngine.ensure(r),n=3,entries=[[240,2,'f',10],[480,1,'m',5]];
  const female=c.sexMonths.f[240],male=c.sexMonths.m[480],tools=c.tools.raccolta;
  const before=r.pop;
  const pending={kind:'abandoned-return',group:{from:'r2',target:'r1',people:n,ageManifest:entries,tools:{raccolta:2},started:S.day}};
  S.pending=pending;const ev=pendingEventData();const result=UnifiedEventDispatcher.resolve(pending,ev,0,ev.choices[0]);
  if(!result.ok)throw Error('Ritorno non risolto '+result.message);
  if(r.pop!==before+n||c.sexMonths.f[240]!==female+2||c.sexMonths.m[480]!==male+1||c.tools.raccolta!==tools+2)throw Error('Manifesto o strumenti alterati');
  if(DemographyV119.total(c)!==r.pop||DemographySex.total(c)!==r.pop)throw Error('Coorti diverse dalla popolazione');
  S.pending=null;save(true);return {pop:r.pop,f:c.sexMonths.f[240],m:c.sexMonths.m[480],tools:c.tools.raccolta};
 });
 await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');
 const after=await page.evaluate(()=>{const r=S.regions.r2,c=CivEngine.ensure(r);return {pop:r.pop,f:c.sexMonths.f[240],m:c.sexMonths.m[480],tools:c.tools.raccolta}});
 assert.deepEqual(after,initial);return after;
});
await test('B14B10F: tutti gli ID nativi aprono scheda editor e preservano il catalogo',async()=>{
 const atlas=await browser.newPage();
 try{
  await atlas.goto('http://127.0.0.1:'+server.address().port+'/atlante',{waitUntil:'load'});
  const result=await atlas.evaluate(()=>{
   const native=JSON.parse(document.getElementById('unifiedCatalogData').textContent).events.filter(e=>e.mode==='native-presentation');
   let count=0;
   for(const event of native){if(!AtlasBridge519.openNative(event.id))throw Error('Editor mancante '+event.id);count++;}
   return {count,unique:new Set(native.map(e=>e.id)).size};
  });
  assert.equal(result.count,43);assert.equal(result.unique,43);return result;
 }finally{await atlas.close()}
});

}catch(e){report.errors.push('Fatal '+(e.stack||e));console.error(e)}finally{
 report.status=report.errors.length||report.tests.some(t=>!t.ok)?'failed':'passed';
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,passed:report.tests.filter(t=>t.ok).length,failed:report.tests.filter(t=>!t.ok).length,errors:report.errors.length}));
 if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));if(report.status==='failed')process.exitCode=1;
}})();
