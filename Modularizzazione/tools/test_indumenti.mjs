import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const root=new URL('../src/gioco/js/',import.meta.url);
for(const f of ['07-lavoro-produzione.js','09-demografia-coorti.js','13-civilta.js','32-interfaccia-regione.js'])
 execFileSync('node',['--check',new URL(f,root).pathname]);
const source=fs.readFileSync(new URL('07-lavoro-produzione.js',root),'utf8');
const fiberCivSource=fs.readFileSync(new URL('13-civilta.js',root),'utf8');
const fiberSource=fiberCivSource.slice(fiberCivSource.indexOf('const FiberEngine='),fiberCivSource.indexOf('const CivEngine='));
assert.ok(fiberSource.startsWith('const FiberEngine='));
const beg=source.indexOf('const EquipmentEngine='),end=source.indexOf('/* v0.37:',beg);
const clothing=source.indexOf('const ClothingDiscovery=');
assert.ok(beg>=0&&end>beg&&clothing>end);
const ctx={clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),
 S:{unlocked:{caccia:true,artigianato:true},technologyProgress:{}},
 DemographySex:{ensure:c=>c.sexMonths},
 DemographyV119:{vulnerability:i=>i===0?2:1},
 EXCEL_REGION_MODEL:{regions:{}}, ClayEngine:{known:()=>false}, StoneEngine:{known:()=>false},
 EXCEL_CIV_MODEL:{infrastructure:{ripari:{priority:4,costMaterial:2,costWood:2,workLot:2,capacityLot:4},abitazioni:{priority:0,costMaterial:1,costWood:1,workLot:1,capacityLot:1},consolidate:{priority:4,costMaterial:5,costWood:5,workLot:5,capacityLot:1},specializzate:{priority:4,costMaterial:6,costWood:6,workLot:6,capacityLot:1},stoccaggio:{priority:0,costMaterial:1,costWood:1,workLot:1,capacityLot:1},contenimento:{priority:0,costMaterial:1,costWood:1,workLot:1,capacityLot:1}}}};
vm.createContext(ctx);
vm.runInContext(fiberSource+'\n'+source.slice(source.indexOf('const InfrastructureTechniqueEngine='),beg)+'\n'+source.slice(beg,end)+'\n'+source.slice(source.indexOf('const TechnologyEngine='),clothing)+'\n'+source.slice(clothing)+'\nthis.EquipmentEngine=EquipmentEngine;this.ClothingEngine=ClothingEngine;this.ClothingDiscovery=ClothingDiscovery;this.TechnologyEngine=TechnologyEngine;',ctx);
const {EquipmentEngine:e,ClothingEngine:t}=ctx;
// Motore unico: disponibilita', autorizzazione, consumi reali e sospensione.
{
 const tech=ctx.TechnologyEngine;
 const testState={day:21,unlocked:{},technologyProgress:{}};
 ctx.S=testState;
 const r={material:10,animalMaterial:5,wood:10};
 let workers={artigianato:10};
 assert.equal(tech.authorize('cucitura-pelli',true),false,'Non autorizzabile senza opportunita');
 assert.equal(tech.experiment(r,{},workers).workUsed,0);
 tech.progress('cucitura-pelli',2);
 assert.ok(tech.ensure('cucitura-pelli').progress>0,'Esperienza passiva conservata');
 tech.unlockExperiment('cucitura-pelli');
 assert.ok(tech.authorize('cucitura-pelli',true));
 const before={...r};
 const result=tech.experiment(r,{},workers);
 assert.ok(result.workUsed>0&&result.workUsed<=1+1e-8);
 assert.ok(Math.abs(workers.artigianato+result.workUsed-10)<1e-8);
 assert.ok(result.animalUsed>0&&result.materialUsed>0);
 assert.ok(Math.abs(before.material-r.material-result.materialUsed)<1e-8);
 assert.ok(Math.abs(before.animalMaterial-r.animalMaterial-result.animalUsed)<1e-8);
 const progress=tech.ensure('cucitura-pelli').progress;
 tech.authorize('cucitura-pelli',false);
 assert.equal(tech.experiment(r,{},workers).workUsed,0);
 assert.equal(tech.ensure('cucitura-pelli').progress,progress,'Punti conservati sospendendo');
 assert.equal(tech.known('prime-abitazioni'),false);
 tech.unlockExperiment('prime-abitazioni');
 assert.equal(tech.authorize('prime-abitazioni',true),true);
 tech.discover('prime-abitazioni');
 assert.equal(testState.unlocked.abitazioniRudimentali,true);
 assert.equal(tech.ensure('prime-abitazioni').experimentEnabled,false);
 ctx.S={unlocked:{caccia:true,artigianato:true},technologyProgress:{}};
}
// Due insediamenti: un solo sorteggio a fine alba e risultato indipendente dall'ordine.
{
 const tech=ctx.TechnologyEngine;
 function scenario(order){
  ctx.S={day:100,unlocked:{},technologyProgress:{}};
  tech.unlockExperiment('cucitura-pelli');tech.authorize('cucitura-pelli',true);
  tech.progress('cucitura-pelli',8);
  vm.runInContext('Math.random=()=>0.008',ctx);
  const regions={
   small:{material:10,animalMaterial:5,wood:10},
   large:{material:10,animalMaterial:5,wood:10}
  };
  const initial=structuredClone(regions),results={},workers={small:1,large:10};
  for(const id of order){
   const shares={artigianato:workers[id]};
   results[id]=tech.experiment(regions[id],{},shares);
   assert.ok(Math.abs(shares.artigianato-(workers[id]-results[id].workUsed))<1e-8);
   assert.ok(Math.abs(initial[id].material-regions[id].material-results[id].materialUsed)<1e-8);
   assert.ok(Math.abs(initial[id].animalMaterial-regions[id].animalMaterial-results[id].animalUsed)<1e-8);
   assert.equal(tech.known('cucitura-pelli'),false,'Nessuna scoperta prima della chiusura dell’alba');
  }
  const discoveries=Array.from(tech.finishDay());
  assert.deepEqual(discoveries,['cucitura-pelli']);
  assert.deepEqual(Array.from(tech.finishDay()),[],'Nessun secondo sorteggio nella stessa alba');
  assert.equal(tech.ensure('cucitura-pelli').experimentEnabled,false);
  return {progress:tech.ensure('cucitura-pelli').progress,
   work:results.small.workUsed+results.large.workUsed,
   materials:results.small.materialUsed+results.large.materialUsed};
 }
 const a=scenario(['small','large']),b=scenario(['large','small']);
 assert.ok(Math.abs(a.progress-b.progress)<1e-9);
 assert.ok(Math.abs(a.work-b.work)<1e-9);
 assert.ok(Math.abs(a.materials-b.materials)<1e-9);
 console.log('PASS: due insediamenti, budget e consumi locali, una scoperta per alba senza dipendenza dall’ordine');
 ctx.S={unlocked:{caccia:true,artigianato:true},technologyProgress:{}};
}
// Certificazione deterministica dei due rami e delle risorse condivise.
{
 const tech=ctx.TechnologyEngine;
 ctx.S={day:80,unlocked:{},technologyProgress:{}};
 for(const id of ['cucitura-pelli','prime-abitazioni','ripari-durevoli']){tech.unlockExperiment(id);tech.authorize(id,true);tech.progress(id,20);}
 const regions=[{material:20,animalMaterial:8,wood:20},{material:20,animalMaterial:0,wood:0}];
 const shares=[{artigianato:10},{artigianato:10}];
 const results=regions.map((r,i)=>tech.experiment(r,{},shares[i]));
 assert.ok(results[0].workUsed>0&&results[0].workUsed<=1+1e-8,'budget condiviso 10%');
 assert.equal(results[1].workUsed,0,'senza risorse la sperimentazione non consuma lavoro');
 assert.ok(results[0].animalUsed>0&&results[0].woodUsed>0,'entrambi gli esperimenti consumano risorse pertinenti');
 assert.equal(regions[1].material,20,'nessun trasferimento occulto');
 vm.runInContext('Math.random=()=>0',ctx);
 const found=Array.from(tech.finishDay());
 assert.deepEqual(found,['cucitura-pelli','prime-abitazioni','ripari-durevoli']);
 assert.equal(ctx.S.unlocked.abitazioniRudimentali,true,'solo la scoperta abilita le abitazioni');
 assert.deepEqual(Array.from(tech.finishDay()),[],'un sorteggio per tecnologia e alba');
 ctx.S={day:81,unlocked:{},technologyProgress:{}};
 tech.unlockExperiment('prime-abitazioni');tech.authorize('prime-abitazioni',true);
 const zero=tech.experiment({material:0,animalMaterial:0,wood:0},{},{artigianato:10});
 assert.equal(zero.workUsed,0,'assenza materiali: nessun lavoro di ricerca obbligatorio');
 assert.deepEqual(Array.from(tech.finishDay()),[]);
 ctx.S={unlocked:{caccia:true,artigianato:true},technologyProgress:{}};
 console.log('PASS: due tecnologie, budget artigiano condiviso, risorse locali, scoperta unica e abitazioni');
}
// Campione riproducibile: solo prove autorizzate producono scoperte,
// e le probabilita' non creano scoperte senza materiale o lavoro.
{
 const tech=ctx.TechnologyEngine;
 vm.runInContext('Math.random=(()=>{let seed=123456789;return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};})()',ctx);
 const N=1000,counts={'cucitura-pelli':0,'prime-abitazioni':0};
 for(const id of Object.keys(counts)){
  for(let i=0;i<N;i++){
   ctx.S={day:10,unlocked:{},technologyProgress:{}};
   tech.unlockExperiment(id);tech.authorize(id,true);tech.progress(id,20);
   const r={material:20,animalMaterial:10,wood:20},shares={artigianato:10};
   const actual=tech.experiment(r,{},shares);
   assert.ok(actual.workUsed>0&&actual.workUsed<=1+1e-8);
   const discovered=Array.from(tech.finishDay());
   if(discovered.includes(id))counts[id]++;
   assert.deepEqual(Array.from(tech.finishDay()),[]);
   assert.equal(tech.known(id),discovered.includes(id));
  }
  assert.ok(counts[id]>20&&counts[id]<150,id+' frequenza fuori intervallo di controllo per 1000 prove');
 }
 ctx.S={unlocked:{caccia:true,artigianato:true},technologyProgress:{}};
 console.log('PASS: 1000 simulazioni per tecnologia, scoperta probabilistica autorizzata',JSON.stringify(counts));
}
function fixture(priority=1){
 const r={pop:10,material:20,animalMaterial:8,wood:20,fibers:20};
 const c={skills:{manualita:50},tools:{},clothing:{rudimentary:0,sewn:0},clothingConfig:{priority},craftGroupPriorities:{equipment:1,clothing:priority},sexMonths:{m:[3,2],f:[3,2]}};
 e.ensure(c);t.ensure(r,c);for(const k of e.keys)c.equipmentConfig[k].priority=0;
 return {r,c};
}
function craft(r,c,capacity=4){
 const prep={target:Object.fromEntries(e.keys.map(k=>[k,k==='artigianato'?capacity*4:0])),
 afterWear:Object.fromEntries(e.keys.map(k=>[k,0])),
 wearLoss:{},mult:{artigianato:1}};
 return e.craft(r,c,{},prep);
}
// Smontaggio: risorse tracciate, lavoro reale, capacità distrutta e nessuna duplicazione.
{
 const tech=ctx.TechnologyEngine;
 ctx.S={day:120,unlocked:{},technologyProgress:{}};
 const {r,c}=fixture(0);
 c.craftGroupPriorities.equipment=0;c.craftGroupPriorities.ripari=0;
 c.infrastructure.ripari=4;c.shelterRecovery={wood:2,material:2};
 c.shelterDismantleTarget=2;
 const before={wood:r.wood,material:r.material};
 const first=e.dismantleShelters(r,c,1);
 assert.ok(first.removed>0&&first.workUsed>0);
 assert.ok(c.infrastructure.ripari<4);
 assert.ok(r.wood>before.wood&&r.material>before.material);
 assert.ok(first.wood<=2&&first.material<=2);
 assert.ok(first.workUsed<=1+1e-9);
 assert.ok(c.shelterRecovery.wood>=0&&c.shelterRecovery.material>=0);
 const recovered=first.wood+first.material;
 assert.ok(recovered<=4*.30+1e-8,'nessuna creazione oltre la frazione recuperabile');
 c.shelterDismantleTarget=2;c.infrastructure.ripari=2;c.shelterRecovery={wood:0,material:0};
 const ghost=e.dismantleShelters(r,c,1);
 assert.equal(ghost.wood,0);
 assert.equal(ghost.material,0);
 tech.discover('ripari-durevoli');
 assert.equal(tech.known('ripari-durevoli'),true);
 const {r:better,c:improved}=fixture(0);
 improved.craftGroupPriorities.equipment=0;improved.craftGroupPriorities.ripari=0;
 improved.infrastructure.ripari=4;improved.shelterRecovery={wood:2,material:2};
 improved.shelterDismantleTarget=2;
 const enhanced=e.dismantleShelters(better,improved,1);
 assert.ok(enhanced.wood>first.wood);
 assert.ok(enhanced.workUsed<first.workUsed);
 // Nessun automatismo edilizio ricrea i ripari smontati; manodopera indipendente dagli artigiani.
 improved.shelterConstructionSuspended=true;
 improved.craftGroupPriorities.ripari=1;
 const capacityBefore=improved.infrastructure.ripari;
 craft(better,improved,4);
 assert.equal(improved.infrastructure.ripari,capacityBefore,'nessuna ricostruzione involontaria');
 const {r:slow,c:short}=fixture(0);
 short.infrastructure.ripari=4;short.shelterRecovery={wood:2,material:2};short.shelterDismantleTarget=4;
 const partial=e.dismantleShelters(slow,short,.14);
 assert.ok(partial.removed>0&&short.shelterDismantleTarget>0,'lavoro insufficiente: smontaggio riprende alla successiva alba');
 assert.ok(partial.workUsed<=.14+1e-9);

 ctx.S={unlocked:{caccia:true,artigianato:true},technologyProgress:{}};
 console.log('PASS: smontaggio tracciato, nessun recupero fantasma e vantaggio tecnologico');
}
{
 const {r,c}=fixture(0);
 c.craftGroupPriorities.equipment=0;
 c.craftGroupPriorities.ripari=0;
 c.craftGroupPriorities.abitazioni=0; // Isoliamo tutte le altre categorie per controllare il consumo degli indumenti.
 for(let day=0;day<20;day++){t.wear(c);const result=craft(r,c);assert.equal(result.clothing.produced,0);}
 assert.equal(r.material,20);assert.equal(r.animalMaterial,8);
}
{
 const {r,c}=fixture();
 let total=0;
 for(let day=0;day<15;day++){
  const before=r.material,animalBefore=r.animalMaterial;
  t.wear(c);const made=craft(r,c);
  total+=made.clothing.produced;
  assert.ok(Math.abs((before-r.material)-made.materialUsed)<1e-7);
  assert.ok(Math.abs((animalBefore-r.animalMaterial)-made.clothing.usedMaterials)<1e-7);
  assert.ok(r.animalMaterial>=-1e-8&&r.animalMaterial<=r.material+1e-8);
  assert.ok(c.clothing.rudimentary+c.clothing.sewn<=r.pop+1e-8);
  assert.ok(made.clothing.produced<=made.artisanCapacity+1e-8);
 }
 assert.ok(total>0);assert.ok(c.clothing.rudimentary>0);
 const report=t.distribution(c,.12);
 const covered=Object.values(report.allocations).flat().reduce((n,p)=>n+(p?.sewn||0)+(p?.rudimentary||0),0);
 assert.ok(Math.abs(covered-report.covered)<1e-8);
 assert.ok(report.covered<=r.pop);
 assert.ok(report.rates.m[0]<.12);
 assert.ok(report.rates.f[1]<=.12);
 assert.ok(report.rates.m[0]>0);
}
{
 const {r,c}=fixture();
 assert.equal(t.sewingKnown(),false);
 let made=craft(r,c);assert.equal(made.clothing.kind,'rudimentary');
 ctx.S.technologyProgress={'cucitura-pelli':{knowledge:'known'}};
 const next=fixture();made=craft(next.r,next.c);
 assert.equal(made.clothing.kind,'sewn');assert.ok(next.c.clothing.sewn>0);
 assert.ok(next.r.material<20&&next.r.animalMaterial<8);
 ctx.S.technologyProgress={};
}
{
 const {r,c}=fixture(1);
 c.equipmentConfig.caccia.priority=1;
 const prep={target:Object.fromEntries(e.keys.map(k=>[k,k==='artigianato'?16:k==='caccia'?3:0])),
 afterWear:Object.fromEntries(e.keys.map(k=>[k,0])),wearLoss:{},mult:{artigianato:1}};
 const result=e.craft(r,c,{},prep);
 assert.ok(result.production>0&&result.clothing.produced>0);
 assert.ok(result.production+result.constructionWork+result.clothing.produced<=result.artisanCapacity+1e-8);
 assert.ok(r.animalMaterial<=r.material);
}
{
 const {r,c}=fixture(0);
 c.clothing.rudimentary=40;c.clothing.sewn=0;
 let expected=40;
 for(let dawn=0;dawn<720;dawn++){t.wear(c);expected*=.995;assert.ok(Math.abs(c.clothing.rudimentary-expected)<1e-8);}
 assert.ok(c.clothing.rudimentary<2);
 c.clothing.rudimentary=0;c.clothing.sewn=40;expected=40;
 for(let dawn=0;dawn<720;dawn++){t.wear(c);expected*=.998;assert.ok(Math.abs(c.clothing.sewn-expected)<1e-8);}
 assert.ok(c.clothing.sewn>9&&c.clothing.sewn<10);
}
// Esperimento controllato di 720 albe a demografia iniziale costante:
// rischio di esposizione atteso, reintegro richiesto e lavoro/materiali effettivi.
{
 function scenario(kind){
  const {r,c}=fixture(kind==='none'?0:1);r.pop=10;r.material=10000;r.animalMaterial=10000;
  c.sexMonths={m:[3,2],f:[3,2]};c.clothing.rudimentary=kind==='rough'?10:0;c.clothing.sewn=kind==='sewn'?10:0;
  if(kind==='sewn')ctx.S.technologyProgress={'cucitura-pelli':{knowledge:'known'}};
  let exposureExpected=0,spent=0,work=0;
  for(let dawn=0;dawn<720;dawn++){
   t.wear(c);
   const report=t.distribution(c,.02);
   for(const sex of ['m','f'])for(let month=0;month<2;month++)
    exposureExpected+=c.sexMonths[sex][month]*report.rates[sex][month]*ctx.DemographyV119.vulnerability(month);
   if(kind!=='none'){
    const before=r.material,produced=craft(r,c);
    spent+=before-r.material;work+=produced.clothing.produced;
   }
  }
  ctx.S.technologyProgress={};
  return {exposureExpected,spent,work,coverage:t.distribution(c,.02).covered};
 }
 const none=scenario('none'),rough=scenario('rough'),sewn=scenario('sewn');
 assert.ok(none.exposureExpected>rough.exposureExpected&&rough.exposureExpected>sewn.exposureExpected);
 assert.equal(none.spent,0);assert.ok(rough.spent>0&&sewn.spent>0);
 assert.ok(rough.work>0&&sewn.work>0);
 console.log('720 albe controllate (decessi attesi da esposizione, NON decessi simulati):',JSON.stringify({none,rough,sewn}));
}
{
 const discovery=ctx.ClothingDiscovery;ctx.S.day=20;
 ctx.S.technologyProgress={};
 const initial=discovery.ensure();assert.equal(initial.knowledge,'unknown');
 for(let dawn=0;dawn<100;dawn++)discovery.step({animalGained:2,roughProduced:0});
 assert.equal(initial.knowledge,'unknown');assert.ok(initial.progress>=11.99);
 const tech=ctx.TechnologyEngine;
 assert.equal(tech.available('cucitura-pelli'),false);
 assert.equal(tech.authorize('cucitura-pelli',true),false);
 tech.unlockExperiment('cucitura-pelli');
 assert.equal(tech.authorize('cucitura-pelli',true),true);
 vm.runInContext('Math.random=()=>0',ctx);
 const r={material:30,animalMaterial:15,wood:10},workers={artigianato:8};
 const trial=tech.experiment(r,{},workers);
 assert.ok(trial.workUsed>0&&trial.materialUsed>0);
 assert.deepEqual(Array.from(tech.finishDay()),['cucitura-pelli']);
 assert.equal(initial.knowledge,'known');
 assert.equal(initial.experimentEnabled,false);
 assert.equal(discovery.step({sewnProduced:2}),false);
 ctx.S.technologyProgress={};
}
// Test numerico del nuovo debito termico: 720 albe per clima.
{
 const cycleSource=fs.readFileSync(new URL('13-civilta.js',root),'utf8');
 const segment=cycleSource.slice(cycleSource.indexOf('const EmergencyShelterEngine='),cycleSource.indexOf('const FiberEngine='));
 assert.ok(segment.includes('coldExposureDebt'));
 vm.runInContext(segment+'\nthis.ColdExposureEngine=ColdExposureEngine;',ctx);
 const cold=ctx.ColdExposureEngine;
 function scenario(clima,garment){
  const {r,c}=fixture(0);r.pop=10;
  c.infrastructure.abitazioni=0; c.infrastructure.ripari=0; c.infrastructure.consolidate=0; c.infrastructure.specializzate=0;
  if(garment==='rough')c.clothing.rudimentary=40;
  if(garment==='sewn')c.clothing.sewn=40;
  let expected=0,maxDebt=0;
  for(let day=0;day<720;day++){
   const seasonName=['Primavera','Estate','Autunno','Inverno'][Math.floor(day%360/90)];
   const status=cold.step(c,{clima,terreno:'Prateria'},seasonName,r.pop);
   const distributed=t.distribution(c,status.rate);
   for(const sex of ['m','f'])for(let month=0;month<2;month++){
    expected+=c.sexMonths[sex][month]*distributed.rates[sex][month]*ctx.DemographyV119.vulnerability(month);
   }
   maxDebt=Math.max(maxDebt,status.debt);
  }
  return {expected,maxDebt};
 }
 const oneLayer=fixture(0),threeLayers=fixture(0);
 oneLayer.c.clothing.rudimentary=10;
 threeLayers.c.clothing.rudimentary=30;
 const partial=t.distribution(oneLayer.c,.02),layered=t.distribution(threeLayers.c,.02);
 assert.ok(layered.protection>partial.protection);
 assert.ok(layered.protection<1);
 assert.ok(Math.abs(partial.protection-.15)<1e-8);
 assert.ok(Math.abs(layered.protection-(1-Math.pow(.85,3)))<1e-8);
 assert.equal(t.seasonalNeed('Artico','Inverno'),4);
 assert.equal(t.seasonalNeed('Temperato','Estate'),0);
 const shelterFixture=fixture(0);
 shelterFixture.c.infrastructure.ripari=4;
 shelterFixture.c.infrastructure.abitazioni=3;
 shelterFixture.c.infrastructure.consolidate=2;
 shelterFixture.c.infrastructure.specializzate=1;
 const shelterState=cold.step(shelterFixture.c,{clima:'Artico',terreno:'Prateria'},'Inverno',10);
 assert.ok(Math.abs(shelterState.housingProtection-(4*.30+3*.45+2*.60+1*.75)/10)<1e-9);
 assert.ok(shelterState.rate<shelterState.baseRate*1.1);
 assert.ok(shelterState.debt>=0);
 const wearCheck=fixture(0);
 wearCheck.c.infrastructure.ripari=20;
 wearCheck.c.infrastructure.abitazioni=20;
 e.wearHousing(wearCheck.c);
 assert.ok(wearCheck.c.infrastructure.ripari<20);
 assert.ok(wearCheck.c.infrastructure.ripari<wearCheck.c.infrastructure.abitazioni);
 const basic=fixture(0);
 const madeShelters=craft(basic.r,basic.c);
 assert.ok(madeShelters.infrastructureCapacity.ripari>0,'I ripari iniziali devono essere costruibili senza sblocchi tecnologici');
 const temperate=scenario('Temperato','none'),coldRegion=scenario('Freddo','none'),arctic=scenario('Artico','none');
 const arcticRough=scenario('Artico','rough'),arcticSewn=scenario('Artico','sewn');
 assert.ok(temperate.expected<coldRegion.expected&&coldRegion.expected<arctic.expected);
 assert.ok(arcticSewn.expected<arcticRough.expected&&arcticRough.expected<arctic.expected);
 assert.ok(arctic.maxDebt>temperate.maxDebt);
 assert.ok(Number.isFinite(arctic.expected)&&arctic.expected>0);
 console.log('PASS: 720 albe esposizione termica',JSON.stringify({temperate,coldRegion,arctic,arcticRough,arcticSewn}));
}
// Le quattro macro-priorità devono incidere sui lavori, non soltanto sull'interfaccia.
{
 const {r,c}=fixture(1);
 c.craftGroupPriorities.equipment=0;
 c.craftGroupPriorities.clothing=0;
 c.craftGroupPriorities.ripari=1;
 c.craftGroupPriorities.abitazioni=0;
 const result=craft(r,c);
 assert.ok(result.infrastructureWork.ripari>0,'I ripari devono essere realizzati indipendentemente dalle attrezzature');
 assert.equal(result.clothing.produced,0);
 assert.equal(result.production,0);
}
{
 const {r,c}=fixture(1);
 ctx.S.unlocked.infrastrutture=true;
 ctx.TechnologyEngine.discover('prime-abitazioni'); // La vecchia infrastruttura generica non sblocca più le abitazioni.
 c.craftGroupPriorities.equipment=0;
 c.craftGroupPriorities.clothing=0;
 c.craftGroupPriorities.ripari=0;
 c.craftGroupPriorities.abitazioni=1;
 c.infrastructureConfig.abitazioni.priority=1; // Il fixture storico disabilita questa sotto-priorità impostandola a zero.
 const result=craft(r,c);
 assert.ok(result.infrastructureWork.abitazioni>0,'Le abitazioni devono usare la loro macropriorità');
 assert.equal(result.infrastructureWork.ripari,0);
 ctx.S.unlocked.infrastrutture=false;
 ctx.S.unlocked.abitazioniRudimentali=false;
 ctx.S.technologyProgress={};
}
// Ripari spontanei: consumo territoriale reale, lavoro riservato, durata e niente doppi conteggi.
{
 const source=fs.readFileSync(new URL('13-civilta.js',root),'utf8');
 const segment=source.slice(0,source.indexOf('const CivEngine='));
 const context={clamp:ctx.clamp,S:{day:1},ClothingEngine:{distribution:()=>({protection:0})},
 RegionEngine:{ensure:r=>r.ecology,consume:(r,k,q)=>{const taken=Math.min(r.ecology.resources[k].stock,q);r.ecology.resources[k].stock-=taken;return taken;}}};
 vm.createContext(context);
 vm.runInContext(segment+'\nthis.Shelters=EmergencyShelterEngine;this.Cold=ColdExposureEngine;',context);
 const e=context.Shelters;
 const r={id:'r1',pop:40,wood:20,ecology:{resources:{legname:{stock:100}}}};
 const c={infrastructure:{ripari:0,abitazioni:0,consolidate:0,specializzate:0},emergencyShelters:[]};
 const first=e.step(r,c,{clima:'Artico',terreno:'Tundra'},'Inverno',24);
 assert.ok(first.workUsed<=24*.15+1e-8);
 assert.ok(first.localUsed>0&&first.storedUsed===0&&r.wood===20);
 assert.ok(Math.abs(r.ecology.resources.legname.stock-(100-first.localUsed))<1e-8);
 assert.ok(first.capacity>0&&first.capacity<40);
 const rate=context.Cold.step(c,{clima:'Artico',terreno:'Tundra'},'Inverno',40);
 assert.ok(rate.housingProtection>0&&rate.housingProtection<=.15);
 context.S.day=6;
 e.ensure(c);assert.equal(c.emergencyShelters.length,0);
 r.ecology.resources.legname.stock=0;
 const second=e.step(r,c,{clima:'Artico',terreno:'Tundra'},'Inverno',24);
 assert.ok(second.storedUsed>0&&second.localUsed===0&&r.wood<20);
 assert.ok(second.storedUsed<=4+1e-8);
}
const demographic=fs.readFileSync(new URL('09-demografia-coorti.js',root),'utf8');
const cycle=fs.readFileSync(new URL('13-civilta.js',root),'utf8');
const ui=fs.readFileSync(new URL('32-interfaccia-regione.js',root),'utf8');
assert.ok(demographic.includes('exposureRatesBySexMonth?.[sex]?.[i]'));
assert.ok(cycle.includes('ClothingEngine.wear(c)'));
assert.ok(cycle.includes('ClothingEngine.distribution(c,'));
assert.ok(ui.includes("kind==='group'"));
assert.ok(ui.includes('ClothingEngine.sewingKnown()?'));
assert.ok(ui.includes('S.settings.technical?'));
assert.ok(ui.includes('data-open-equipment="1"')&&ui.includes("groupSelect('equipment')"),'Pannello attrezzature cliccabile e priorità disponibili');
assert.ok(ui.includes("groupSelect('ripari')")&&ui.includes("groupSelect('abitazioni')"));
assert.ok(ui.includes('Abitazioni · tipi e priorità secondarie'));
assert.ok(!ui.includes('Le infrastrutture non sono ancora conosciute dalla civiltà.'));
assert.ok(ui.includes('In stock: '));
const header=fs.readFileSync(new URL('29-politiche-interfaccia.js',root),'utf8');
const template=fs.readFileSync(new URL('../template.html',root),'utf8');
assert.ok(header.includes('materials.total-materials.animal'));
assert.ok(template.includes('materialsTotalLabel')&&template.includes('materialsBreakdownLabel'));

const civSource=fs.readFileSync(new URL('13-civilta.js',root),'utf8');
const migrationSource=fs.readFileSync(new URL('35-trasporti-migrazioni.js',root),'utf8');
const eventsSource=fs.readFileSync(new URL('38-import-export-bootstrap.js',root),'utf8');
assert.ok(civSource.indexOf('dismantleTarget*dismantlePerPlace')>=0,'smontaggio riservato prima del piano lavorativo');
assert.ok(civSource.indexOf('eligibleCommonWork-commonWork')>=0);
assert.ok(civSource.includes('EquipmentEngine.dismantleShelters(r,c,commonWork)'));
assert.ok(migrationSource.includes('c.shelterRelocation={mode,requested:target,startedDay:S.day}'));
assert.ok(migrationSource.includes('Preparazione collettiva'));
assert.ok(eventsSource.includes('cancelRelocatePreparation()'));
assert.ok(ui.includes('function showDismantleShelters()')&&ui.includes('data-open="smontaggio"'));
assert.ok(!ui.slice(ui.indexOf('function craftRegionSettings('),ui.indexOf('function showCraftDirective(')).includes('data-shelter-dismantle'), 'smontaggio fuori dalla direttiva Artigianato');
assert.ok(source.includes('x.secondary===secondary'));
console.log('PASS: priorità 0, concorrenza lavoro, ledger materiali, produzione condizionata, usura multi-alba, distribuzione per coorte, rischio esposizione');
