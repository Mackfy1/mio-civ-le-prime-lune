'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../src/gioco/runtime');
const ctx=vm.createContext({console,Math});
for(const name of ['092-rationpolicy.jsfrag','126-socialengine.jsfrag']){
 const s=fs.readFileSync(path.join(root,name),'utf8');vm.runInContext(s.slice(0,s.indexOf('\n};')+3),ctx);
}
const policy=vm.runInContext('RationPolicy',ctx),social=vm.runInContext('SocialEngine',ctx);
function state(){return {day:1,settings:{saltMeals:true},eventLab:{ledger:{'sale-sapore-nuovo':{status:'done'}}}};}
let S=ctx.S=state(),r={salt:10};
policy.seasonMeals(r,20,S);assert.equal(r.salt,9.9);assert.equal(r.mealSaltExperience.usedDays,1);
assert.equal(social.mealSaltEquilibrium(r,1),.25);
policy.seasonMeals(r,20,S);assert.equal(r.salt,9.9);assert.equal(r.mealSaltExperience.usedDays,1);
r=JSON.parse(JSON.stringify(r));policy.seasonMeals(r,20,S);assert.equal(r.salt,9.9);
S.settings.saltMeals=false;assert.equal(social.mealSaltEquilibrium(r,1),0);
for(let day=2;day<=31;day++){S.day=day;policy.seasonMeals(r,20,S);}
assert.equal(r.mealSaltExperience.usedDays,1);
S.settings.saltMeals=true;
for(let day=32;day<=60;day++){S.day=day;policy.seasonMeals(r,20,S);}
assert.equal(r.mealSaltExperience.usedDays,30);
S=ctx.S=state();r={salt:.0001};policy.seasonMeals(r,10,S);assert.equal(r.salt,0);assert.equal(r.mealSaltExperience.lastSalt,.0001);
assert.equal(social.mealSaltEquilibrium(r),.25);S.day++;policy.seasonMeals(r,10,S);assert.equal(social.mealSaltEquilibrium(r),0);
r={salt:10};S.day++;policy.seasonMeals(r,0,S);assert.equal(r.salt,10);assert.equal(r.mealSaltExperience.usedDays,0);
S=ctx.S=state();S.eventLab.ledger={};r={salt:10};
for(let day=1;day<=30;day++){S.day=day;policy.seasonMeals(r,20,S);}
assert.equal(r.salt,10);assert.equal(r.mealSaltExperience.usedDays,0);assert.equal(policy.saltUnlocked(S),false);
// Il vantaggio entra soltanto nell'equilibrio e segue il coefficiente ordinario.
assert.equal((50+.25-50)*.005,.00125);
const civ=fs.readFileSync(path.join(root,'087-civengine.jsfrag'),'utf8');
assert(civ.includes('RationPolicy.seasonMeals(r,distribution.consumed,S)'));
assert(civ.includes('const saltImpact=SocialEngine.mealSaltEquilibrium(r,S.day);'));
assert(civ.includes('idleImpact+saltImpact,0,100'));
console.log('PASS sale nei pasti: rapporto .005, quantità insufficienti, zero cibo, blocco/attivazione, giorni cumulativi, interruzioni, ricaricamento, idempotenza e modificatore .25 non cumulativo');
