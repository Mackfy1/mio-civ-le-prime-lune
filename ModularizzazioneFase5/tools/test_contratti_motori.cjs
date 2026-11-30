#!/usr/bin/env node
'use strict';
// Test isolati su codice REALE dei sorgenti, senza modificare o avviare la partita.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
function load(name, globals) {
  const src = fs.readFileSync(path.join(root, 'src/gioco/runtime/', name), 'utf8');
  const idx = src.indexOf('\n};');
  assert(idx > 0, 'Oggetto principale non individuato: '+name);
  const objectSrc = src.slice(0, idx + 3);
  const context = vm.createContext(Object.assign({Math, console, structuredClone}, globals));
  const match = objectSrc.match(/^const\s+(\w+)\s*=/);
  assert(match);
  const engine = vm.runInContext(objectSrc + '\n' + match[1], context);
  return {engine, context};
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// TechnologyEngine: sblocco, autorizzazione, contabilità delle prove e una sola estrazione/alba.
{
  const state={day:3,technologyProgress:{},unlocked:{}};
  const {engine:e}=load('055-technologyengine.jsfrag',{S:state,clamp});
  assert.equal(e.available('ripari-durevoli'),false);
  assert.equal(e.authorize('ripari-durevoli',true),false);
  assert.equal(e.unlockExperiment('ripari-durevoli'),true);
  assert.equal(e.authorize('ripari-durevoli',true),true);
  assert.equal(e.known('ripari-durevoli'),false);
  const r={material:10,animalMaterial:5,wood:10}, shares={artigianato:10};
  const before={...r};
  const outcome=e.experiment(r,{},shares);
  assert(outcome.workUsed>0 && outcome.workUsed<=1+1e-9,'quota artigianato <=10%');
  assert(Math.abs(before.material-r.material-outcome.materialUsed)<1e-8,'spesa materiali');
  assert(Math.abs(before.animalMaterial-r.animalMaterial-outcome.animalUsed)<1e-8,'spesa animali');
  assert(Math.abs(before.wood-r.wood-outcome.woodUsed)<1e-8,'spesa legna');
  assert.equal(state.technologyProgress['ripari-durevoli'].trialDay,3);
  const limited={material:0,animalMaterial:0,wood:0};
  const blocked=e.experiment(limited,{}, {artigianato:10});
  assert.equal(blocked.workUsed,0,'nessun esperimento senza materiali');
  assert.equal(e.discover('ripari-durevoli'),true);
  assert.equal(e.discover('ripari-durevoli'),false,'nessuna doppia scoperta');
  assert.equal(e.authorize('ripari-durevoli',true),false,'scoperta chiusa');
}

// FoodDistributionEngine: razioni non creano cibo, quote coerenti e scelta di priorita.
{
  const state={day:8,foodCustom:{rule:'pari',decided:false},social:{}};
  const bands=Array.from({length:6},()=>({food:1}));
  const {engine:e}=load('073-fooddistributionengine.jsfrag',{
    S:state,clamp,
    DemographyV119:{summary:()=>bands}
  });
  const c={};
  const pari=e.plan(c,3);
  assert.equal(pari.required,6);
  assert(Math.abs(pari.consumed-3)<1e-9);
  for (const ratio of pari.ratios)assert(Math.abs(ratio-.5)<1e-9);
  state.foodCustom.rule='giovani';
  const giovani=e.plan(c,2);
  assert(Math.abs(giovani.consumed-2)<1e-9);
  assert(giovani.ratios[0]>giovani.ratios[5],'priorità ai giovani');
  for(const supply of [0,1,3,6,20]){
    const p=e.plan(c,supply);
    assert(p.consumed<=Math.min(supply,6)+1e-9,'niente cibo creato');
    assert(p.received.every(x=>x>=0 && x<=1+1e-9));
  }
}
console.log('PASS contratti TechnologyEngine e FoodDistributionEngine su sorgenti reali');


// Fixture di motore: nessuna simulazione di partita o scoperta naturale.
{
  const id='cucitura-pelli';
  const region={id:'r',pop:10,material:20,animalMaterial:12,fibers:6};
  const state={day:1,regions:{r:region}};
  const {engine:attempt,context:attemptContext}=load('058-technologyattemptengine.jsfrag',{
    S:state, CivEngine:{ensure:()=>({tools:{artigianato:2}})}
  });
  const {engine:probability}=load('133-unifiedconditionbridge511.jsfrag',{
    S:state, Math:Object.assign(Object.create(Math),{random:()=>0}), TechnologyAttemptEngine:attempt,
    TechnologyEngine:{known:()=>false},
    NormalizedPracticeEngine:{ensure:()=>({recent:['crafting','crafting.animalMaterials','crafting.fibers'].map(key=>({day:state.day,key,ratio:.1}))})}
  });
  probability.processDay();
  probability.processDay();
  assert.equal(region.sewingProbability.experimentalDays,1);
  assert(probability.ready(region));
  state.day++;
  assert(probability.ready(region));
  const withoutCommon={...region,material:12};
  const commonRecipe=attempt.recipe('depositi-dedicati','cover-scattered');
  withoutCommon.wood=10;
  assert(attempt.resourceError(withoutCommon,commonRecipe),'i materiali animali non coprono il costo comune');
  const legacyStock={pop:10,material:0};
  assert.equal(attempt.resourceError(legacyStock,{work:1}),null,'i campi omessi valgono zero');
  const oldEnsure=attemptContext.CivEngine.ensure;
  attemptContext.CivEngine.ensure=()=>({tools:{artigianato:0}});
  assert.match(attempt.resourceError(region,attempt.recipe(id,'holes-strip')),/Attrezzature/);
  attemptContext.CivEngine.ensure=oldEnsure;
  const track=attempt.ensure(region,id);
  for(const method of ['holes-strip','spaced-holes','regular-holes']){
    const start=attempt.start(state,id,method);
    assert(start.ok);
    assert(!attempt.start(state,id,method).ok);
    assert.equal(attempt.stepRegion(region,{artigianato:3}).workUsed,3);
    assert.equal(start.attempt.status,'active');
    state.day=start.attempt.earliestCompletionDay;
    assert.equal(attempt.stepRegion(region,{artigianato:3}).workUsed,0);
    assert.equal(start.attempt.status,'done');
    assert.equal(attempt.complete(region,id,track,start.attempt),false);
    assert.equal(start.attempt.actualDuration,start.attempt.duration);
    track.lastAttemptReviewed=true;
  }
  assert.equal(region.animalMaterial,7.5);
  assert.equal(region.material,15.5);
  assert.equal(region.fibers,4.5);
  assert.equal(track.usefulResults[id],2);
  assert.equal(track.observations['cucitura-pelli-confirmed'],1);
  assert.equal(track.attempts.length,3);
  console.log('PASS fixture STEP12: tiro, durata, costi, osservazioni e completamento unico');
}

// RICERCA-01: the real lot engine, with controlled technology knowledge and stocks.
{
  const state={day:12};
  const known=new Set(['affumicatura','essiccazione','fermentazione']);
  const {engine:e,context}=load('081-foodlotengine.jsfrag',{
    S:state,clamp,BotanicalSpeciesCatalog:{seed:{}},
    FoodCompositionEngine:load('084-foodcompositionengine.jsfrag',{}).engine,
    TechnologyEngine:{known:id=>known.has(id)}
  });
  const {engine:seedPolicy}=load('080-seedreservepolicy.jsfrag',{S:state,FoodLotEngine:e});
  const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);
  const stock=(category,quantity,wood=0,condition=null,species=null)=>{
    const r={foodLots:[],wood};
    e.add(r,'gathering',category,quantity,'fresh',species,condition);e.sync(r);
    return r;
  };
  const apply=(r,category,method,weather)=>e.preserveSurplus(r,100,{foodPreservation:{[category]:method}},weather);

  const meat=stock('meat',20,.1,{quality:83,damage:11});
  const first=apply(meat,'meat','firePreserved');
  close(first.processed,8);close(first.loss,0);close(meat.wood,0);
  const raw=meat.foodLots.find(x=>x.method==='fresh');
  close(raw.quantity,12);assert.equal(raw.treated,undefined);
  const smoked=meat.foodLots.find(x=>x.method==='firePreserved');
  close(smoked.quantity,8);assert.equal(smoked.treated,true);
  assert.equal(smoked.quality,83);assert.equal(smoked.damage,11);
  close(meat.food,20);close(meat.foodByCategory.meat,20);

  const restored=JSON.parse(JSON.stringify(meat));
  restored.wood=1;
  close(apply(restored,'meat','firePreserved').processed,12);
  close(apply(restored,'meat','naturalDried').processed,0);
  const beforeDecay=restored.food;
  const losses=e.decay(restored,'Temperato','Primavera');
  assert(losses.qualityLoss>0);close(restored.food,beforeDecay-losses.total);
  close(e.consume(restored,3),3);close(restored.food,beforeDecay-losses.total-3);
  assert(restored.foodLots.every(l=>l.treated));

  const wrong=stock('rootsTubers',20,.1,{quality:85,damage:9});
  const failure=apply(wrong,'rootsTubers','firePreserved');
  close(failure.failed,8);close(failure.loss,3.04);close(wrong.food,16.96);
  const damaged=wrong.foodLots.find(l=>l.treated);
  assert.equal(damaged.method,'fresh');assert.equal(damaged.quality,50);assert.equal(damaged.damage,54);
  close(damaged.quantity,4.96);
  close(apply(wrong,'rootsTubers','fermented').processed,8);
  close(apply(wrong,'rootsTubers','fermented').processed,4);
  close(apply(wrong,'rootsTubers','naturalDried').processed,0);
  close(wrong.food,16.96);

  const wet=stock('meat',8,0,{quality:55,damage:40});
  const ruined=apply(wet,'meat','naturalDried',{relativeHumidityPct:85});
  close(ruined.loss,8);close(wet.food,0);
  close(e.decay(wet).total,0);
  const stale=stock('meat',8,10,{quality:50,damage:85});
  close(apply(stale,'meat','firePreserved').processed,0);close(stale.wood,10);

  const blend=stock('rootsTubers',2,0,{quality:80,damage:10});
  e.add(blend,'gathering','rootsTubers',3,'fresh',null,{quality:80,damage:10});
  e.add(blend,'gathering','rootsTubers',1,'fresh',null,{quality:80,damage:10,treated:true});
  e.add(blend,'gathering','rootsTubers',1,'fresh',null,{quality:80.0001,damage:10});
  e.sync(blend);
  assert.equal(blend.foodLots.length,3);close(blend.foodLots[0].quantity,5);

  const seeds=stock('seedsGrains',20,0,{viability:82},'seed');
  assert(e.reserve(seeds,'seed',12).ok);
  close(apply(seeds,'seedsGrains','naturalDried').processed,8);
  close(e.reserved(seeds,'seed'),12);
  assert.equal(seeds.foodLots.find(l=>l.treated).speciesId,'seed');
  assert.equal(seeds.foodLots.find(l=>l.treated).viability,82);
  close(seedPolicy.available(seeds),8);
  close(e.consume(seeds,10),8);close(e.reserved(seeds,'seed'),12);close(seeds.food,12);

  const cautious=stock('meat',20,0);
  close(apply(cautious,'meat','firePreserved').processed,0);
  assert.equal(cautious.foodPreservationExperience,undefined);
  cautious.wood=1;
  close(apply(cautious,'meat','firePreserved').processed,8);
  close(apply(cautious,'meat','firePreserved').processed,12);
  close(apply(cautious,'meat','salted').processed,0);
  assert.equal(e.transform(cautious,{category:'meat',method:'salted',amount:1}).ok,false);
  const world={day:20};
  const regional=(id,method,wood=1)=>{
    const r=stock('meat',20,wood);
    r.id=id;r.foodPreservation=e.policy(null,{foodPreservation:{meat:method}});
    return r;
  };
  const a=regional('a','firePreserved'), b=regional('b','naturalDried');
  assert.equal(a.foodPreservation.meat,'firePreserved');
  assert.equal(b.foodPreservation.meat,'naturalDried');
  close(e.preserveSurplus(a,100,{},null,world).processed,8);
  assert.equal(world.foodPreservationObservations['meat|firePreserved'].regionId,'a');
  close(b.food,20);close(b.wood,1);
  b.foodPreservation.meat='firePreserved';
  assert.equal(a.foodPreservation.meat,'firePreserved');
  assert.equal([...e.treatmentPlan(b,50,{})][0].state,'limited');
  close(e.preserveSurplus(b,100,{},null,world).processed,8);
  assert.equal(world.foodPreservationObservations['meat|firePreserved'].regionId,'b');
  world.day++;
  close(e.preserveSurplus(b,100,{},null,world).processed,12);
  assert.equal([...e.treatmentPlan(b,50,{})][0].state,'waiting');
  assert.equal(b.foodPreservation.meat,'firePreserved');
  const limited=regional('c','firePreserved',.05);
  const plan=[...e.treatmentPlan(limited,2,{})][0];
  assert.equal(plan.state,'limited');assert.equal(plan.reasons.length,3);
  close(e.preserveSurplus(limited,4,{},null,world).processed,plan.amount);
  limited.wood=0;
  assert.equal([...e.treatmentPlan(limited,50,{})][0].state,'suspended');
  const last=world.foodPreservationObservations['meat|firePreserved'];
  close(e.preserveSurplus(limited,100,{},null,world).processed,0);
  assert.equal(world.foodPreservationObservations['meat|firePreserved'],last);
  const damp=regional('d','naturalDried');
  const wetWeather={relativeHumidityPct:85,temperatureC:16};
  close(e.preserveSurplus(damp,100,{},wetWeather,world).failed,8);
  const observed=world.foodPreservationObservations['meat|naturalDried'];
  assert.equal(observed.environment.relativeHumidityPct,85);
  assert.equal(observed.causes.length,1);
  assert.equal(damp.foodPreservation.meat,'naturalDried');
  const {engine:storage}=load('048-dedicatedstorageengine.jsfrag',{
    FoodLotEngine:e,TechnologyEngine:{known:id=>id==='depositi-dedicati'}
  });
  context.StorageExposureEngine=load('020-storageexposureengine.jsfrag',{}).engine;
  const civ={adults:40,infrastructure:{stoccaggio:30}};
  const supplies=stock('meat',20);
  e.add(supplies,'gathering','fish',20);
  e.add(supplies,'gathering','rootsTubers',20);
  supplies.storagePriorities=storage.priorityOrder(['meat','fish','rootsTubers','fish','unknown']);
  assert.equal(supplies.storagePriorities.length,7);
  const choice=storage.allocate(supplies,civ);
  close(choice.capacity,30);close(choice.food,30);close(choice.unprotectedFood,30);
  close(choice.byCategory.meat.protected,20);close(choice.byCategory.fish.protected,10);
  close(choice.byCategory.rootsTubers.protected,0);
  const secondRegion=structuredClone(supplies);
  secondRegion.storagePriorities=storage.priorityOrder(['rootsTubers','fish']);
  close(storage.allocate(secondRegion,civ).byCategory.rootsTubers.protected,20);
  assert.equal(supplies.storagePriorities[0],'meat');

  const reservedStock=stock('seedsGrains',20,0,{viability:82,treated:true},'seed');
  assert(e.reserve(reservedStock,'seed',8).ok);
  e.add(reservedStock,'hunting','meat',20);
  reservedStock.storagePriorities=storage.priorityOrder(['meat','seedsGrains']);
  const hot={temperatureC:32,relativeHumidityPct:86};
  const domestic={adults:40};
  const reservation=storage.allocate(reservedStock,domestic,hot);
  close(reservation.byCategory.seedsGrains.protected,8);
  close(reservation.byCategory.meat.protected,2);
  e.decay(reservedStock,'Tropicale','Estate',{allocation:reservation,environment:hot});
  const seedParts=reservedStock.foodLots.filter(l=>l.category==='seedsGrains');
  assert.equal(seedParts.length,2);
  close(seedParts.reduce((n,l)=>n+l.quantity,0),20);
  close(e.reserved(reservedStock,'seed'),8);
  assert(seedParts.every(l=>l.treated&&l.createdDay===state.day&&l.speciesId==='seed'));
  assert(seedParts.find(l=>l.reserved).quality>seedParts.find(l=>!l.reserved).quality);

  const forage=stock('meat',3);
  forage.forage=15;
  const forageAllocation=storage.allocate(forage,domestic);
  close(forageAllocation.food,3);close(forageAllocation.forage,7);
  close(forageAllocation.protectedTotal,10);

  const balance=stock('rootsTubers',22,.1,{quality:85,damage:9});
  close(e.consume(balance,2),2);
  const change=apply(balance,'rootsTubers','firePreserved');
  close(change.loss,3.04);
  const afterTreatment=storage.allocate(balance,domestic,hot);
  close(afterTreatment.food+afterTreatment.unprotectedFood,22-2-change.loss);
  const decay=e.decay(balance,'Tropicale','Estate',{allocation:afterTreatment,environment:hot});
  close(balance.food,22-2-change.loss-decay.total);
  close(balance.food,balance.foodByCategory.rootsTubers);

  // Deliberately protect the lower-priority lot first: decay must honor the supplied map.
  const split=stock('rootsTubers',20,0,{quality:32,damage:0});
  e.add(split,'hunting','meat',4);
  split.storagePriorities=storage.priorityOrder(['rootsTubers','meat']);
  const selected=storage.allocate(split,domestic,hot);
  const tubers=split.foodLots.find(l=>l.category==='rootsTubers');
  const protectedQuality=32-e.categoryDecay.rootsTubers*e.qualityFactor(hot,'fresh','rootsTubers',true);
  const exposedQuality=32-e.categoryDecay.rootsTubers*e.qualityFactor(hot,'fresh','rootsTubers',false);
  assert(protectedQuality>=25&&exposedQuality<25);
  const decaySplit=e.decay(split,'Tropicale','Estate',{allocation:selected,environment:hot});
  close(decaySplit.byCategory.rootsTubers,10);
  close(split.foodByCategory.rootsTubers,10);
  close(split.foodLots.find(l=>l.category==='rootsTubers').quality,protectedQuality);
  assert(tubers.quantity===20,'la separazione non deve riscrivere il lotto originale');
  context.StockEngine=load('093-stockengine.jsfrag',{}).engine;
  const origin=stock('meat',60,0,{quality:65,damage:18,treated:true});
  e.add(origin,'hunting','fish',20,'firePreserved',null,{quality:68,damage:16});
  e.add(origin,'agriculture','seedsGrains',20,'fresh','seed',{viability:75});
  e.sync(origin);
  origin.protectedFood=20;
  assert(e.reserve(origin,'seed',20).ok);
  const before=JSON.stringify(origin);
  assert.equal(e.takeTravelFood(origin,81),null);assert.equal(JSON.stringify(origin),before);
  const manifest=e.takeTravelFood(origin,30);
  close(manifest.quantity,30);close(origin.food,70);close(e.reserved(origin,'seed'),20);
  assert.equal(origin.protectedFood,20);
  assert.equal(origin.lastFoodMeal,undefined);
  const dest=stock('rootsTubers',10);
  close(e.receiveTravelFood(dest,JSON.parse(JSON.stringify(manifest)),18),18);
  close(dest.food,28);close(origin.food+dest.food,110-12);
  const moved=dest.foodLots.find(l=>l.category==='meat');
  assert(moved.treated&&moved.method==='fresh'&&moved.quality===65&&moved.damage===18&&moved.reserved===0);
  close(dest.foodByCategory.meat,18);close(dest.foodBySource.gathering,28);
  dest.wood=10;
  close(apply(dest,'meat','firePreserved').processed,0);
  const receivedAllocation=storage.allocate(dest,domestic,hot);
  const receivedDecay=e.decay(dest,'Tropicale','Estate',{allocation:receivedAllocation,environment:hot});
  close(dest.food,28-receivedDecay.total);
  close(e.receiveTravelFood(dest,manifest,0),0);
  console.log('PASS RICERCA-01: prelievo atomico, riserve, consegna 30-12=18 e stato del lotto');
  console.log('PASS RICERCA-01: priorità dei depositi, sementi, foraggio, esposizione separata e bilancio');
  console.log('PASS RICERCA-01: trattamento parziale, fallimenti, fusione, semi, persistenza, risorse, direttive e memoria regionale/globale');
}

// Feedback RICERCA-01: every sample category remains selectable for each method.
{
 const {engine:e}=load('058-technologyattemptengine.jsfrag',{});
 const methods=['sun','sun-thin','air','air-raised','hearth','hearth-distant','sealed','sealed-short'];
 const categories=['freshPlants','rootsTubers','nutsOilseeds','seedsGrains','meat','fish','milkDairy'];
 const environments=['cold','mild','wet','dry'];
 const counts={useful:0,partial:0,poor:0};
 for(const method of methods){
  assert.deepEqual(Array.from(e.candidateCategories(method)),categories);
  for(const category of categories){
   assert.equal(e.sampleReason({category,method:'fresh',quality:20,quantity:2,reserved:0},method),'');
   assert.notEqual(e.sampleReason({category,method:'fresh',quality:100,quantity:2,reserved:2},method),'');
   assert.notEqual(e.sampleReason({category,method:'naturalDried',quality:100,quantity:2,reserved:0},method),'');
   for(const environment of environments){
    const result=e.outcomeFor(method,environment,category);
    assert(Object.hasOwn(counts,result));
    counts[result]++;
    const r={};
    const track=e.ensure(r,'conservazione-alimenti');
    track.attempts.push({status:'done',method,environmentProfile:environment,sample:{category,quality:100},outcome:result});
    const clue=e.preservationClue(r);
    assert.equal(typeof clue,'string');
    assert(clue.length>15&&!/[{}%]|probabilit|formula/i.test(clue));
    if(environment==='cold'&&['sun','sun-thin','air','air-raised'].includes(method))assert.notEqual(result,'useful');
   }
  }
 }
 assert.equal(e.outcomeFor('hearth','cold','meat'),'useful');
 assert.equal(e.outcomeFor('hearth','mild','rootsTubers'),'partial');
 console.log('PASS feedback: 224 esiti, 56 selezioni senza esclusioni per categoria, riserve e trattamenti',counts);
}
