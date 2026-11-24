import assert from 'node:assert/strict';
import { ResearchLab as L } from './research-model.mjs';
const c=L.config({mode:'current'}),e=L.config();
assert.equal(L.increment(c,2),.6);
assert.ok(Math.abs(L.chance(c,12,.5)-.03)<1e-12);
assert.equal(L.chance(e,100,0),0);
assert.equal(L.chance(e,7,1),0);
assert.ok(L.increment(e,4)>L.increment(e,1)&&L.increment(e,4)<4*L.increment(e,1));
assert.ok(L.increment(L.config({skill:80}),1)>L.increment(L.config({skill:20}),1));
assert.equal(L.paidWork(e,{wood:0,material:100}),0);
assert.deepEqual(L.simulate({},100,7),L.simulate({},100,7));
const stopped=L.simulate({availability:0,horizon:30},10);assert.equal(stopped.censored,10);assert.equal(stopped.meanWork,0);assert.equal(stopped.percentiles.p50,null);
assert.throws(()=>L.config({complexity:0}));
console.log('LAB-01/02 PASS');

const compared=L.compare({},[40,200,1000].map(population=>({name:String(population),overrides:{population}})),10000,12345);
assert.deepEqual(compared.scenarios.map(s=>s.percentiles.p50),[192,55,32]);
for(const s of compared.scenarios){assert.equal(s.curve.at(-1).rate,s.discoveryRate);assert.ok(s.curve.every((p,i)=>!i||p.rate>=s.curve[i-1].rate));}
assert.throws(()=>L.compare({},[{name:'a'},{name:'a'}],10));
console.log('LAB-04 PASS');
