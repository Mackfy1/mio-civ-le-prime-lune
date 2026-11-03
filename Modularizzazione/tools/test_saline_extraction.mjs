import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const geo=fs.readFileSync(new URL('../src/gioco/js/01-regioni-modello.js',import.meta.url),'utf8');
const civ=fs.readFileSync(new URL('../src/gioco/js/13-civilta.js',import.meta.url),'utf8');
const start=civ.indexOf('const extractionPrefs='),end=civ.indexOf('// I campi territoriali',start);
assert.ok(start>=0&&end>start);
const ctx={structuredClone,clamp:(v,a,b)=>Math.max(a,Math.min(b,v))};
vm.createContext(ctx);
vm.runInContext(geo+'\nthis.Region=RegionEngine;this.Model=EXCEL_REGION_MODEL;',ctx);
const extract=vm.runInContext('(function(r,id,shares,tool,tt,effectiveExtraction,EconomicVBA,ClayEngine,StoneEngine){'+civ.slice(start,end)+'return {saltExtracted,saltWork};})',ctx);
let cases=0;
for(const id of Object.keys(ctx.Model.regions)){
 for(const known of [false,true])for(const availableWork of [0,10,1000]){
  const region={id,salt:0,ecology:ctx.Region.createState(id)};
  const deposit=region.ecology.deposits.sale,initial=deposit.stock;
  deposit.scoperto=known;
  const result=extract(region,id,{estrazione:availableWork},()=>1,{materiali:1,accessibilita:1},
    ()=>({materiali:0,argilla:0,pietra:0,sale:1}),{weight:n=>n>0?1:0},
    {known:()=>false,extract:()=>0},{known:()=>false,extract:()=>0});
  assert.ok(result.saltExtracted>=0&&result.saltExtracted<=initial);
  assert.ok(Math.abs((initial-deposit.stock)-region.salt)<1e-8,'stock conservation');
  if(!known||deposit.kind==='brine'||availableWork===0)assert.equal(region.salt,0);
  cases++;
 }
}
console.log('PASS natural salt extraction '+cases+' scenarios with real RegionEngine and CivEngine extraction code');
