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
  const context = vm.createContext(Object.assign({Math, console}, globals));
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
  assert.equal(e.available('prime-abitazioni'),false);
  assert.equal(e.authorize('prime-abitazioni',true),false);
  assert.equal(e.unlockExperiment('prime-abitazioni'),true);
  assert.equal(e.authorize('prime-abitazioni',true),true);
  assert.equal(e.known('prime-abitazioni'),false);
  const r={material:10,animalMaterial:5,wood:10}, shares={artigianato:10};
  const before={...r};
  const outcome=e.experiment(r,{},shares);
  assert(outcome.workUsed>0 && outcome.workUsed<=1+1e-9,'quota artigianato <=10%');
  assert(Math.abs(before.material-r.material-outcome.materialUsed)<1e-8,'spesa materiali');
  assert(Math.abs(before.animalMaterial-r.animalMaterial-outcome.animalUsed)<1e-8,'spesa animali');
  assert(Math.abs(before.wood-r.wood-outcome.woodUsed)<1e-8,'spesa legna');
  assert.equal(state.technologyProgress['prime-abitazioni'].trialDay,3);
  const limited={material:0,animalMaterial:0,wood:0};
  const blocked=e.experiment(limited,{}, {artigianato:10});
  assert.equal(blocked.workUsed,0,'nessun esperimento senza materiali');
  assert.equal(e.discover('prime-abitazioni'),true);
  assert.equal(e.discover('prime-abitazioni'),false,'nessuna doppia scoperta');
  assert.equal(e.authorize('prime-abitazioni',true),false,'scoperta chiusa');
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
