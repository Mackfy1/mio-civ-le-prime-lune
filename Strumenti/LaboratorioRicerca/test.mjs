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

const eventStudy=L.assessEvents({},[{name:'A',overrides:{population:40}},{name:'B',overrides:{population:1000}}],[{name:'none',events:[],gap:0},{name:'dense',events:[.01,.02,.03,2,4],gap:7}],1000,12345);
for(let i=0;i<2;i++){const a=eventStudy.policies[0].scenarios[i],b=eventStudy.policies[1].scenarios[i];assert.deepEqual(a.percentiles,b.percentiles);assert.equal(a.meanWork,b.meanWork);assert.equal(a.eventDiagnostics.noNoticeRate,1);assert.equal(b.eventDiagnostics.countDistribution.reduce((n,x)=>n+x.count,0),1000);assert.ok(b.eventDiagnostics.betweenNotices.p10===null||b.eventDiagnostics.betweenNotices.p10>=7);assert.ok(b.eventDiagnostics.suppressed>0);}
const noWork=L.simulate({availability:0,horizon:20},10,7,false,{gap:7});assert.equal(noWork.eventDiagnostics.noNoticeRate,1);assert.equal(noWork.eventDiagnostics.firstNotice.p50,null);
console.log('LAB-05 PASS');

const chainNodes=[{id:'a',prerequisites:['base']},{id:'b',prerequisites:['a']}];
const chain=L.simulateChain({},chainNodes,['base'],1000,12345);assert.equal(chain.completed,1000);assert.ok(chain.stages[1].finishDays.p50>chain.stages[0].finishDays.p50);assert.equal(chain.stages[0].finishDays.p50,L.simulate({},1000,12345).percentiles.p50);assert.ok(Math.abs(chain.meanWork-chain.stages.reduce((n,s)=>n+s.meanWork,0))<1e-8);
const blocked=L.simulateChain({availability:0,horizon:30},chainNodes,['base'],10);assert.equal(blocked.stages[0].unfinished,10);assert.equal(blocked.stages[1].blocked,10);assert.equal(blocked.meanWork,0);assert.equal(blocked.percentiles.p50,null);
const short=L.simulateChain({horizon:1},chainNodes,['base'],10);assert.equal(short.meanObservedDays,1);assert.equal(short.stages[1].started,0);assert.throws(()=>L.simulateChain({},chainNodes,[],10));assert.throws(()=>L.simulateChain({},[chainNodes[1],chainNodes[0]],['base'],10));
console.log('LAB-06 PASS');

const dyn=L.simulateDynamic({horizon:60},chainNodes,['base'],{woodStock:0,materialStock:0,woodNet:0,materialNet:0},10);assert.equal(dyn.meanWork,0);assert.equal(dyn.meanNoWorkDays,60);assert.equal(dyn.stages[1].blocked,10);assert.ok(dyn.profile.at(-1).population>0);assert.ok(Math.abs(dyn.profile[0].population-40)<1e-8);
const dynamicConfig={horizon:360};const dynamicOptions={woodStock:0,materialStock:0,woodNet:0,materialNet:0,changes:[{day:31,set:{woodNet:1,materialNet:1}}]};const resumed=L.simulateDynamic(dynamicConfig,[chainNodes[0]],['base'],dynamicOptions,50,7);assert.ok(resumed.meanWork>0);assert.ok(resumed.meanNoWorkDays>=30);assert.ok(resumed.meanEndWood>=0);assert.deepEqual(resumed,L.simulateDynamic(dynamicConfig,[chainNodes[0]],['base'],dynamicOptions,50,7));assert.throws(()=>L.simulateDynamic(dynamicConfig,chainNodes,[],{},10));
console.log('LAB-07 PASS');
