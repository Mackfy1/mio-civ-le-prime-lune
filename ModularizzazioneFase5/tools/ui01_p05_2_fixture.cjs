'use strict';
// FIX-03: load the exact core embedded in the HTML being tested, not a fake store
// and not the current source for a historical build. No shell UI/backend executed.
const vm=require('node:vm'),assert=require('node:assert/strict');
const START='window.MioCivNarrativeMemoryCore=(()=>{';
const END='// Un solo coordinatore nella shell.';
function install(outer,parent){
 const begin=outer.indexOf(START);
 if(begin<0){assert.ok(!outer.includes('const NarrativeMemoryEngine='),'game core missing from shell');return false;}
 assert.equal(outer.indexOf(START,begin+START.length),-1,'ambiguous shell core');
 const end=outer.indexOf(END,begin);assert.ok(end>begin,'shell core boundary missing');
 const source=outer.slice(begin,end);
 vm.runInNewContext(source,{window:parent,TextEncoder},{timeout:5000,filename:'compiled-memory-core'});
 assert.equal(parent.MioCivNarrativeMemoryCore.store.VERSION,1);
 return true;
}
function assertLegacy(s){
 // Independent expectation for the old synchronous regional fixtures: no
 // authorized narrative producer transaction, no backfill, no clock advance in store.
 assert.ok(Object.hasOwn(s,'narrativeMemories'),'candidate archive missing');
 const m=s.narrativeMemories;
 assert.deepEqual(m,{version:1,startedDay:1,asOfDay:1,recent:[],fundamental:[]},'legacy VM fixture invented or changed archive');
 assert.ok(Number.isSafeInteger(s.day)&&s.day>=m.asOfDay);
 return m;
}
function project(s){assertLegacy(s);const v={...s};delete v.narrativeMemories;return v;}
function raw(s){return JSON.stringify(project(JSON.parse(s)));}
module.exports={install,assertLegacy,project,raw};
