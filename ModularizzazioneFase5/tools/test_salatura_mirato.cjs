'use strict';
// Pochi casi isolati sui sorgenti reali; nessuna simulazione della comunità.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const S={day:1,regions:{},world:{seed:'salt-focused'},technologyProgress:{}};
const context=vm.createContext({S,Math,structuredClone,console,
 clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),BotanicalSpeciesCatalog:{},FoodCompositionEngine:null,
 EnvironmentEngine:{read:()=>null,hash:()=>0},CivEngine:{ensure:r=>r.civ||{}},note:()=>{}});
for(const file of ['055-technologyengine.jsfrag','058-technologyattemptengine.jsfrag','081-foodlotengine.jsfrag','086-saltevaporationengine.jsfrag']){
 const src=fs.readFileSync(path.join(root,'src/gioco/runtime',file),'utf8');
 vm.runInContext(src.slice(0,src.indexOf('\n};')+3),context);
}
const e=vm.runInContext('TechnologyAttemptEngine',context),food=vm.runInContext('FoodLotEngine',context),tech=vm.runInContext('TechnologyEngine',context);
function region(salt=1){
 const r={id:'r1',pop:40,salt,wood:2,material:2,animalMaterial:0,fibers:2,civ:{},foodLots:[]};
 food.add(r,'hunting','meat',10,'fresh',null,{quality:90});food.sync(r);return r;
}
S.regions.r1=region();
assert.equal(e.outcomeFor('salt-rub','cold','meat'),'useful');
assert.equal(e.outcomeFor('salt-brine','cold','freshPlants'),'partial');
assert.equal(e.outcomeFor('salt-sprinkle','wet','meat'),'poor');
assert.equal(e.outcomeFor('salt-cover','dry','nutsOilseeds'),'partial');
assert.equal(e.outcomeFor('salt-brine','mild','freshPlants'),'useful');
for(const m of e.saltMethods)assert.equal(e.candidateCategories(m).length,7);
const blocked={...S,regions:{r1:region(.01)}};
const before=JSON.stringify(blocked.regions.r1.foodLots);
assert.equal(e.start(blocked,'salatura-alimenti','salt-rub','category:meat').ok,false);
assert.equal(JSON.stringify(blocked.regions.r1.foodLots),before);
assert.equal(blocked.regions.r1.salt,.01);
const missing={...S,regions:{r1:region(1)}};missing.regions.r1.foodLots=[];food.sync(missing.regions.r1);
assert.equal(e.start(missing,'salatura-alimenti','salt-brine','category:meat').ok,false);
assert.equal(missing.regions.r1.salt,1);
const reserved={...S,regions:{r1:region(1)}};reserved.regions.r1.foodLots[0].reserved=9.8;
assert.equal(e.start(reserved,'salatura-alimenti','salt-cover','category:meat').ok,false);
assert.equal(reserved.regions.r1.salt,1);assert.equal(reserved.regions.r1.food,10);
let a=e.start(S,'salatura-alimenti','salt-rub','category:meat');
assert.equal(a.ok,true);assert.equal(a.attempt.cost.salt,.1);assert.equal(S.regions.r1.salt,.9);assert.equal(S.regions.r1.food,9);
assert.equal(a.attempt.plannedOutcome,'useful');assert.equal(a.attempt.plannedBranch,'salatura');
assert.equal(e.start(S,'salatura-alimenti','salt-cover','category:meat').ok,false);
assert.equal(S.regions.r1.salt,.9);
// Avanzamento mirato del solo ciclo di prova: nessun tick economico o altra attività.
S.day=8;e.stepRegion(S.regions.r1,{artigianato:0});
let track=e.ensure(S.regions.r1,'salatura-alimenti');
assert.equal(track.attempts.length,1);assert.equal(track.confirmed.salatura,false);
assert.equal(e.complete(S.regions.r1,'salatura-alimenti',track,track.attempts[0]),false);
assert.equal(track.usefulResults.salatura,1);
assert.equal(e.start(S,'salatura-alimenti','salt-rub','category:meat').ok,false);
// La revisione canonica viene collaudata separatamente nel banco browser leggero.
track.lastAttemptReviewed=true;
a=e.start(S,'salatura-alimenti','salt-rub','category:meat');assert.equal(a.ok,true);
S.day=15;e.stepRegion(S.regions.r1,{artigianato:0});
assert.equal(track.usefulResults.salatura,2);assert.equal(track.confirmed.salatura,true);
assert.equal(tech.known('salatura'),false);assert.equal(S.regions.r1.salt,.8);
const restored=JSON.parse(JSON.stringify(S));
assert.equal(restored.regions.r1.technologyAttempts['salatura-alimenti'].usefulResults.salatura,2);
const poor={...S,regions:{r1:region(1)}};poor.regions.r1.foodLots[0].quality=20;
assert.equal(e.start(poor,'salatura-alimenti','salt-rub','category:meat').attempt.plannedOutcome,'poor');
// La produzione di sale non acquisisce la salatura alimentare.
const evaporation=vm.runInContext('SaltEvaporationEngine',context);
const coastal={id:'r6',pop:4,salt:0,wood:10,clay:0,ecology:{deposits:{sale:{scoperto:true,kind:'brine',stock:0}}}};
const productionState={day:1,regions:{r6:coastal},technologyProgress:{}};
assert.equal(evaporation.start(productionState,'fuoco').ok,true);
assert.equal(evaporation.commitTrial(coastal,1,2,productionState),2);
evaporation.step(coastal,3,productionState);
assert.equal(coastal.salt,0);assert.equal(tech.known('salatura'),false);
for(const id of ['essiccazione','affumicatura','fermentazione'])tech.discover(id);
const fourth={...S,regions:{r1:region(1)}};
assert.equal(e.start(fourth,'salatura-alimenti','salt-cover','category:meat').ok,true);
console.log('PASS salatura: esiti mirati, costi atomici, riserve e ciclo di due prove, qualità bassa, persistenza ed evaporazione indipendente');
