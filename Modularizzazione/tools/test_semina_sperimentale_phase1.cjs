'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync('Modularizzazione/src/gioco/js/05-agricoltura.js','utf8');
const ctx=vm.createContext({EXCEL_CIV_MODEL:{grano:{activeSeasons:[]}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
vm.runInContext(script+';this.Sowing=ExperimentalSowing;',ctx);
const sow=ctx.Sowing;
const make=()=>({day:12,regions:{r1:{id:'r1',known:2,pop:40,food:30,protectedFood:5},r2:{id:'r2',known:2,pop:0,food:30,protectedFood:0}}});
{
 const s=make();assert.equal(sow.offer(s),true);
 assert.equal(sow.offer(s),false);
 assert.equal(sow.begin(s,'r2').ok,false);
 assert.equal(sow.begin(s,'r1').ok,true);
 assert.equal(s.regions.r1.food,22);
 assert.equal(s.sowingTrials.length,1);
 assert.equal(s.sowingTrials[0].status,'preparazione');
 assert.equal(s.sowingOffer,null);
 const shares={raccolta:0.4};
 let x=sow.step(s,s.regions.r1,shares);
 assert.equal(x.workUsed,0.4);assert.equal(shares.raccolta,0);
 assert.equal(s.sowingTrials[0].status,'preparazione');
 s.day++;x=sow.step(s,s.regions.r1,{raccolta:0.6});
 assert.equal(s.sowingTrials[0].status,'seminato');
 assert.equal(s.sowingTrials[0].sownDay,s.day);
 assert.equal(sow.step(s,s.regions.r1,{raccolta:5}).workUsed,0);
 const saved=JSON.parse(JSON.stringify(s));
 assert.equal(saved.sowingTrials[0].seedCost,8);
 assert.equal(saved.sowingTrials[0].status,'seminato');
}
{
 const s=make();s.regions.r1.food=12;s.regions.r1.protectedFood=5;
 sow.offer(s);assert.equal(sow.begin(s,'r1').ok,false);assert.equal(s.regions.r1.food,12);
}
console.log('PASS experimental sowing core: resources, work, save, invalid selections');
