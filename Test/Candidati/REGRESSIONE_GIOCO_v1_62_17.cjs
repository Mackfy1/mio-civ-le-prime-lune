// Mio Civ, regressioni candidate. Node 20+; nessuna dipendenza esterna.
// Esegui dalla radice: node Test/Candidati/REGRESSIONE_GIOCO_v1_62_17.cjs
// Test isolati sui moduli reali, NON test end-to-end del browser.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const get=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=get('Gioco/Candidati/MioCiv_LePrimeLune_v1_62_17_Condizioni_Risorse_Atlante_v5_5_CANDIDATO.html');
const older=get('Gioco/Candidati/MioCiv_LePrimeLune_v1_62_16_Editor_Guidato_Atlante_v5_4_CANDIDATO.html');
function block(source,key){
 const pos=source.indexOf('const '+key+'=');
 if(pos<0)throw Error('Modulo assente: '+key);
 const end=source.indexOf('\n};',pos);
 if(end<0)throw Error('Modulo non chiuso: '+key);
 return source.slice(pos,end+3);
}
function declaration(key,terminator){
 const pos=html.indexOf('const '+key+'=');
 if(pos<0)throw Error('Costante assente: '+key);
 const end=html.indexOf(terminator,pos);
 if(end<0)throw Error('Costante non chiusa: '+key);
 return html.slice(pos,end+terminator.length);
}
const names=['EXCEL_CIV_MODEL','EconomicVBA','DemographyV119','DemographySex','HungerEngine','NutritionCohorts','WorkCustom','WorkCohorts','FoodDistributionEngine','RationPolicy'];
const prefix=[
 "let S={day:19,rationPolicy:'normale',foodCustom:{rule:'pari'},social:{},workCustom:{access:{},history:[]},unlocked:{raccolta:true},pending:null};",
 "const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));",
 "const SocialEngine={remember(){}};const note=()=>{};",
 "const ACTIVITIES={raccolta:['Raccolta']};const DemographyDiscrete={};",
 declaration('WORK_NAMES',';'),
 declaration('AGE_BANDS_V119','];'),
 ...names.map(name=>block(html,name)),
 '({S,DemographyV119,DemographySex,RationPolicy,FoodDistributionEngine,HungerEngine,NutritionCohorts,WorkCustom,WorkCohorts,WORK_NAMES})'
].join('\n');
const m=vm.runInNewContext(prefix,{},{timeout:3000});
const {S,DemographyV119:dem,DemographySex:sex,RationPolicy:ration,FoodDistributionEngine:food,HungerEngine:hunger,NutritionCohorts:nut,WorkCustom:custom,WorkCohorts:work,WORK_NAMES:jobs}=m;
const eq=(a,b)=>Math.abs(a-b)<1e-8;
const outcomes=[];
function test(name,fn){
 try{if(!fn())throw Error('Risultato inatteso');outcomes.push({name,ok:true});}
 catch(err){outcomes.push({name,ok:false,error:String(err)});}
}
function fixture(){
 const male=Array(dem.months).fill(0),female=Array(dem.months).fill(0);
 male[96]=2;female[96]=2;male[300]=4;female[300]=4;male[780]=1;female[780]=1;
 return {sexMonths:{m:male,f:female},ageMonths:male.map((x,i)=>x+female[i]),hungerDebt:Array(6).fill(0)};
}
const c=fixture(),need=food.plan(c,100).required;
test('demografia: 14 abitanti coerenti per sesso',()=>dem.total(c)===14&&sex.total(c,'m')===7&&sex.total(c,'f')===7);
test('demografia: 6 fasce coerenti',()=>dem.summary(c).reduce((s,g)=>s+g.persons,0)===14);
for(const [name,factor] of [['normale',1],['moderazione',.9],['ridotte',.75],['minimo',.5]]){
 test('razioni '+name,()=>{S.rationPolicy=name;return eq(ration.factor(),factor);});
}
test('razioni sconosciute: fallback',()=>{S.rationPolicy='sconosciuta';return ration.factor()===1;});
for(const rule of ['pari','giovani','adulti','fragili']){
 S.foodCustom={rule};S.social={};
 for(const [description,amount] of [['nulle',0],['scarse',need*.3],['sufficienti',need],['eccedenti',need*2]]){
  test('cibo '+rule+' '+description,()=>{
   const p=food.plan(c,amount);
   return eq(p.consumed,Math.min(need,amount))&&
    p.received.every((v,i)=>v>=0&&v<=p.needs[i]+1e-8)&&p.ratios.every(v=>v>=0&&v<=1);
  });
 }
}
for(const [rule,a,b] of [['giovani',1,3],['adulti',3,1],['fragili',5,3]]){
 test('diritto alimentare '+rule,()=>{
  S.foodCustom={rule};return food.plan(c,need*.2).ratios[a]>=food.plan(c,need*.2).ratios[b];
 });
}
test('distribuzione paritaria',()=>{S.foodCustom={rule:'pari'};const p=food.plan(c,need*.3);return [1,3,5].every(i=>eq(p.ratios[i],.3));});
S.social={collectiveChoice:{effect:{type:'priorita_cacciatori'}}};
const assigned={cohorts:[{band:'16–49',sex:'f',people:4,capacity:4,jobs:{caccia:4}}]};
test('cacciatori realmente assegnati ricevono precedenza',()=>{const p=food.plan(c,need*.25,assigned);return p.hunterReceived>0&&p.consumed<=need*.25+1e-8;});
test('nessun cibo inventato per cacciatori',()=>food.plan(c,0,assigned).consumed===0);
S.social={};S.workCustom={access:{},history:[]};
test('raccolta vietata',()=>custom.change('raccolta','nessuno')&&!custom.allows('raccolta','m')&&!custom.allows('raccolta','f'));
function allocations(){
 const groups=work.groups(c,10),active=Object.fromEntries(jobs.map(k=>[k,true])),priorities=Object.fromEntries(jobs.map(k=>[k,1]));
 return {groups,assigned:work.assign(groups,active,priorities)};
}
test('divieto esclude lavoro sulla raccolta',()=>{const r=allocations();return eq(r.assigned.raccolta,0)&&r.assigned.caccia>0;});
for(const [rule,allowed,excluded] of [['femmine','f','m'],['maschi','m','f']]){
 test('consuetudine '+rule,()=>custom.change('raccolta',rule)&&custom.allows('raccolta',allowed)&&!custom.allows('raccolta',excluded));
 test('assegnazione '+rule,()=>{const r=allocations();return r.groups.filter(g=>g.sex===excluded).every(g=>!g.jobs.raccolta)&&r.groups.some(g=>g.sex===allowed&&g.jobs.raccolta>0);});
}
test('consuetudine ripristinata',()=>custom.change('raccolta','tutti')&&custom.allows('raccolta','m')&&custom.allows('raccolta','f'));
test('attività sconosciuta respinta',()=>custom.change('attivita-non-esistente','nessuno')===false);
test('capacità lavorativa conservata',()=>{const r=allocations();return eq(r.groups.reduce((s,g)=>s+g.capacity,0),Object.values(r.assigned).reduce((s,n)=>s+n,0));});
test('fame indebolisce capacità',()=>hunger.capacityForBand(20,3)<hunger.capacityForBand(5,3));
test('rischio fame limitato',()=>[0,6,20,50,80].every(x=>hunger.risk(x)>=0&&hunger.risk(x)<=.32));
S.social={collectiveChoice:{effect:{type:'priorita_cacciatori'}}};
const hungry=fixture(),ratios={m:Array(6).fill(1),f:Array(6).fill(1)};ratios.f[3]=.5;S.day=19;
test('debito sessi distinto',()=>{const p=nut.step(hungry,{ratios:Array(6).fill(1),ratiosBySex:ratios});return hungry.nutritionMonths.f[300]>0&&hungry.nutritionMonths.m[300]===0&&p.debt[3]>0;});
test('debito cresce con deficit continuato',()=>{const before=hungry.nutritionMonths.f[300];S.day++;nut.step(hungry,{ratios:Array(6).fill(1),ratiosBySex:ratios});return hungry.nutritionMonths.f[300]>before;});
test('debito scende con razione piena',()=>{const before=hungry.nutritionMonths.f[300];S.day++;nut.step(hungry,{ratios:Array(6).fill(1),ratiosBySex:{m:Array(6).fill(1),f:Array(6).fill(1)}});return hungry.nutritionMonths.f[300]<before;});
test('ben nutriti non accumulano debito',()=>{const v=fixture();nut.step(v,{ratios:Array(6).fill(1),ratiosBySex:{m:Array(6).fill(1),f:Array(6).fill(1)}});return v.hungerDebt.every(n=>n===0);});
const unchanged=['WorkCustom','WorkCohorts','NutritionCohorts','FoodDistributionEngine','HungerEngine','SocialEngine','PredatorIncidentEngine','EventAdapter','NativeSlots','NativeNarratives','UnifiedEventDispatcher','CivEngine','DemographyV119','DemographySex','FaunaEngine','WorkEngine','RegionEngine','OriginEngine','NativeContracts53'];
for(const name of unchanged)test('modulo identico '+name,()=>block(html,name)===block(older,name));
const fails=outcomes.filter(t=>!t.ok);
for(const f of fails)console.error('FAIL',f.name,f.error);
console.log('Mio Civ candidato v1.62.17: '+(outcomes.length-fails.length)+'/'+outcomes.length+' PASS');
if(fails.length)process.exitCode=1;
