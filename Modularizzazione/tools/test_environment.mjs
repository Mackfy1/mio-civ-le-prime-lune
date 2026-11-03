/* Contratto EnvironmentEngine Fase A — node Modularizzazione/tools/test_environment.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../src/gioco/js/01a-environment-engine.js',import.meta.url),'utf8');
const E=vm.runInNewContext(src+'\nEnvironmentEngine;');
const defs=[
 {id:'r1',climate:'Temperato',type:'Prateria',rainfall:50},
 {id:'r2',climate:'Arido',type:'Deserto',rainfall:5},
 {id:'r3',climate:'Artico',type:'Montagna',rainfall:10},
 {id:'r4',climate:'Tropicale',type:'Costa',rainfall:90},
];
function simulate(seed='world-a',days=720){
 const state=E.initial(),world={seed,defs};
 const history={};
 for(const d of defs)history[d.id]=[];
 for(let day=1;day<=days;day++){
  E.step(state,world,day);
  for(const d of defs){
   const x=E.read(state,d.id);
   assert.equal(x.day,day);assert.ok(x.temperatureC>=-65&&x.temperatureC<=55);
   assert.ok(x.relativeHumidityPct>=5&&x.relativeHumidityPct<=100);
   assert.ok(x.precipitationMm>=0&&x.windKmh>=0);
   history[d.id].push(x);
  }
  const snapshot=JSON.stringify(state);
  E.step(state,world,day);assert.equal(JSON.stringify(state),snapshot,'idempotent day');
 }
 return {state,history};
}
const a=simulate(),b=simulate();assert.deepEqual(a.history,b.history,'reproducibility');
assert.notDeepEqual(a.history,simulate('world-b').history,'seed must matter');
const roundtrip=JSON.parse(JSON.stringify(a.state));
assert.equal(JSON.stringify(roundtrip),JSON.stringify(a.state),'JSON persistence');
const x=E.read(roundtrip,'r1');x.temperatureC=999;
assert.notEqual(E.read(roundtrip,'r1').temperatureC,999,'read returns copy');
assert.throws(()=>E.step(roundtrip,{seed:'world-a',defs},722),/non consecutivo/);
const average=(xs,k)=>xs.reduce((a,x)=>a+x[k],0)/xs.length;
const summer=a.history.r1.slice(90,180),winter=a.history.r1.slice(270,360);
assert.ok(average(summer,'temperatureC')>average(winter,'temperatureC')+12,'temperate seasons');
assert.ok(average(a.history.r4,'temperatureC')>average(a.history.r3,'temperatureC')+20,'climatic geography');
assert.ok(average(a.history.r4,'precipitationMm')>average(a.history.r2,'precipitationMm')*2,'wet versus arid precipitation');
assert.equal(E.observation({temperatureC:-5,relativeHumidityPct:88,precipitationMm:3,windKmh:42}).temperature,'Freddo intenso');
console.log('EnvironmentEngine: 720 albe, 4 regioni, determinismo, idempotenza, persistenza, stagione e clima OK');

const X=vm.runInNewContext(src+'\nStorageExposureEngine;');
const outdoors={temperatureC:35,relativeHumidityPct:90};
const bare=X.evaluate(outdoors),shelter=X.evaluate(outdoors,{thermalProtection:.15,humidityProtection:.15}),covered=X.evaluate(outdoors,{thermalProtection:.35,humidityProtection:.35});
assert.ok(bare.combined>shelter.combined&&shelter.combined>covered.combined,'protection reduces adverse exposure');
assert.equal(X.evaluate(outdoors,{thermalProtection:0,humidityProtection:0}).combined,bare.combined);
assert.equal(X.evaluate({temperatureC:5,relativeHumidityPct:30},{thermalProtection:.5,humidityProtection:.5}).combined,X.evaluate({temperatureC:5,relativeHumidityPct:30}).combined,'protection must not warm a cool dry environment');
assert.deepEqual(JSON.parse(JSON.stringify(X.partition(100,35))),{covered:35,uncovered:65},'capacity boundary');
assert.deepEqual(JSON.parse(JSON.stringify(X.partition(10,50))),{covered:10,uncovered:0},'no extra protected food');
assert.throws(()=>X.evaluate({temperatureC:NaN,relativeHumidityPct:50}),/non valida/);
console.log('StorageExposureEngine B1: protections, capacity, no internal climate OK');
