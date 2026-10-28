/* Calibrazione sintetica, NON partite complete. I due motori sono letti dai sorgenti reali. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const civ=fs.readFileSync(new URL('../src/gioco/js/13-civilta.js',import.meta.url),'utf8');
const env=fs.readFileSync(new URL('../src/gioco/js/01a-environment-engine.js',import.meta.url),'utf8');
const a=civ.indexOf('const FoodLotEngine='),b=civ.indexOf('const FoodCompositionEngine=',a);
const counts=[12,12,10,40,15,11],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const climates={Artico:{temperatureC:-8,relativeHumidityPct:55},Freddo:{temperatureC:5,relativeHumidityPct:70},Temperato:{temperatureC:18,relativeHumidityPct:60},Arido:{temperatureC:31,relativeHumidityPct:25},Tropicale:{temperatureC:32,relativeHumidityPct:87}};
const results=[];
for(const duration of [360,720])for(const [climate,weather] of Object.entries(climates))for(const mode of ['fresh','dry','smoke']){
 const state={day:1,world:{seed:'calibration-'+climate+'-'+mode}},data={sourceKeys:['gathering','hunting'],categoryKeys:['vegetal','meat'],empty:ks=>Object.fromEntries(ks.map(k=>[k,0]))};
 const reg={id:'r1',pop:100,wood:1000,foodLots:[],civ:{wounds:[]}};
 const context={S:state,clamp,BotanicalSpeciesCatalog:{},FoodCompositionEngine:data,TechnologyEngine:{known:id=>id==='essiccazione'||id==='affumicatura'},CivEngine:{ensure:r=>r.civ},DemographyV119:{summary:()=>counts.map(persons=>({persons}))},HealthEngine:{addFood:(r,kind,band)=>{r.civ.wounds.push({kind,band});return true}}};
 vm.createContext(context);
 vm.runInContext(env+'\n'+civ.slice(a,b)+'\nthis.FoodLotEngine=FoodLotEngine;this.FoodSafetyEngine=FoodSafetyEngine;',context);
 const F=context.FoodLotEngine,G=context.FoodSafetyEngine;
 let totalCases=0,serious=0,severe=0,waste=0,foodFed=0,riskSum=0;
 for(let day=1;day<=duration;day++){
  state.day=day;reg.civ.wounds=[];
  // 130 unita prima del pasto: 30 di surplus potenzialmente conservabile.
  F.add(reg,'hunting','meat',90);F.add(reg,'gathering','vegetal',40);
  if(mode!=='fresh')F.preserveSurplus(reg,100,{foodPreservation:{meat:mode==='dry'?'naturalDried':'firePreserved'}},weather);
  F.consume(reg,100);
  const health=G.step(reg,{cookingFactor:.8});
  totalCases+=health.cases;serious+=health.bySeverity.seria;severe+=health.bySeverity.grave;riskSum+=health.risk;foodFed+=reg.lastFoodMeal.quantity;
  const decline=F.decay(reg,climate,'Estate',{capacity:35,environment:weather});waste+=decline.total;
  // limit the ledger retained, but never alter quantity: this is a synthetic stable daily production flow.
 }
 const row={climate,duration,mode,cases:totalCases,serious,severe,foodFed:Math.round(foodFed),discarded:Math.round(waste),meanRisk:+(riskSum/duration).toFixed(5)};
 assert.ok(Number.isFinite(totalCases)&&totalCases>=0);
 results.push(row);console.log('CALIBRATION '+JSON.stringify(row));
}
console.log('CALIBRATION_TOTAL '+JSON.stringify({scenarios:results.length,rangeCases:[Math.min(...results.map(x=>x.cases)),Math.max(...results.map(x=>x.cases))]}));
