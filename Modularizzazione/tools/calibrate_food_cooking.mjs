/* Studio controllato di FuelEngine + FoodSafetyEngine con scorte di legna reali.
 * Non simula approvvigionamento completo, demografia o guarigione: misura episodi
 * incidenti per 100 abitanti-giorno a rischio, legna utilizzata e deficit. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const civ=fs.readFileSync(new URL('../src/gioco/js/13-civilta.js',import.meta.url),'utf8');
const env=fs.readFileSync(new URL('../src/gioco/js/01a-environment-engine.js',import.meta.url),'utf8');
const f=civ.indexOf('const FuelEngine='), g=civ.indexOf('const SeedReservePolicy=',f);
const h=civ.indexOf('const FoodSafetyEngine='),j=civ.indexOf('const FoodCompositionEngine=',h);
assert.ok(f>=0&&g>f&&h>=0&&j>h);
const climates={Artico:{temperatureC:-8,relativeHumidityPct:55,cold:.8},Freddo:{temperatureC:5,relativeHumidityPct:70,cold:.45},Temperato:{temperatureC:18,relativeHumidityPct:60,cold:.15},Arido:{temperatureC:31,relativeHumidityPct:25,cold:0},Tropicale:{temperatureC:32,relativeHumidityPct:87,cold:0}};
const modes=['raw','partial','basic','ovens'],durations=[360,720];
const data=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for(const duration of durations)for(const [climate,w] of Object.entries(climates))for(const mode of modes){
 const S={day:1,world:{seed:'paired-'+climate+'-'+duration}},population=[12,12,10,40,15,11];
 const r={id:'r1',pop:100,wood:0,civ:{wounds:[]}};
 const ctx={S,clamp,TechnologyEngine:{known:id=>id==='forni'&&mode==='ovens'},DemographyV119:{summary:()=>population.map(persons=>({persons}))},CivEngine:{ensure:r=>r.civ},HealthEngine:{addFood:(r,k,b)=>{r.civ.wounds.push({severity:k,band:b});return true}}};
 vm.createContext(ctx);
 vm.runInContext(env+'\n'+civ.slice(f,g)+civ.slice(h,j)+'\nthis.FuelEngine=FuelEngine;this.FoodSafetyEngine=FoodSafetyEngine;',ctx);
 let cases=0,serious=0,grave=0,woodUsed=0,woodRequested=0,cookUsed=0,cookRequested=0,heatUsed=0,heatRequested=0,meanRisk=0;
 for(let day=1;day<=duration;day++){
  S.day=day;r.civ.wounds=[];
  // Conserva invariato il rischio alimentare pre-cottura (8%) fra scenari:
  // confrontiamo l'effetto sanitario/costo della sola cottura.
  r.lastFoodMeal={day,quantity:100,riskMass:8};
  const cold={residual:w.cold,baseRate:.00055};
  const cookDemand=100*(mode==='ovens'?.0100:.0125);
  const heatDemand=100*w.cold*.025;
  // I valori sotto rappresentano legna DISPONIBILE nell'alba, non combustibile inventato dal motore.
  // Raw: 0; partial: metà necessità di cottura; basic/ovens: cottura e riscaldamento sufficienti.
  const stock=mode==='raw'?0:mode==='partial'?cookDemand*.5:cookDemand+heatDemand;
  r.wood=stock;
  const result=ctx.FuelEngine.step(r,{foodConsumed:100,cold,pop:100});
  const illness=ctx.FoodSafetyEngine.step(r,result);
  woodUsed+=result.consumed;woodRequested+=result.requested;
  cookUsed+=result.cookingConsumed;cookRequested+=result.cookingRequested;
  heatUsed+=result.heatingConsumed;heatRequested+=result.heatingRequested;
  cases+=illness.cases;serious+=illness.bySeverity.seria;grave+=illness.bySeverity.grave;meanRisk+=illness.risk;
  assert.ok(result.consumed<=stock+1e-8,'no fabricated wood');
  assert.ok(result.cookingConsumed+result.heatingConsumed<=result.consumed+1e-8,'no double fuel spend');
 }
 const row={climate,duration,mode,cases,serious,grave,woodUsed:+woodUsed.toFixed(2),woodRequested:+woodRequested.toFixed(2),cookingUsed:+cookUsed.toFixed(2),cookingRequested:+cookRequested.toFixed(2),heatingUsed:+heatUsed.toFixed(2),heatingRequested:+heatRequested.toFixed(2),meanRisk:+(meanRisk/duration).toFixed(5)};
 data.push(row);console.log('COOKING_CALIBRATION '+JSON.stringify(row));
}
for(const cl of Object.keys(climates))for(const days of durations){
 const subset=data.filter(x=>x.climate===cl&&x.duration===days);
 const at=k=>subset.find(x=>x.mode===k);
 assert.ok(at('raw').meanRisk>at('partial').meanRisk&&at('partial').meanRisk>at('basic').meanRisk&&at('basic').meanRisk>at('ovens').meanRisk,'risk must decrease with effective cooking');
 assert.equal(at('raw').woodUsed,0);
 assert.ok(at('partial').heatingUsed===0,'cooking priority depletes partial wood');
 assert.ok(at('basic').heatingUsed>=0);
}
console.log('COOKING_SUMMARY '+JSON.stringify({scenarios:data.length,durations,climates:Object.keys(climates),modes}));
