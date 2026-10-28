import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const agri=fs.readFileSync(new URL('../src/gioco/js/05-agricoltura.js',import.meta.url),'utf8');
const policy=fs.readFileSync(new URL('../src/gioco/js/29-politiche-interfaccia.js',import.meta.url),'utf8');
assert.match(policy,/S\.seedPolicyUnlocked\?\x60[\s\S]*?policySeedReserveSection/);
assert.match(policy,/if\(!S\?\.seedPolicyUnlocked\)return;/);
const start=agri.indexOf('const AgriculturalSeedChoice=');const end=agri.indexOf('const ExperimentalCarePolicy=',start);
const choice=vm.runInNewContext(agri.slice(start,end)+'\nAgriculturalSeedChoice');
for(const mode of ['reserve','free']){const s={settings:{seedReserve:{percent:0,emergency:'protected'}}};assert.equal(choice.apply(s,mode).ok,true);assert.equal(s.seedPolicyUnlocked,true);assert.equal(s.settings.seedReserve.percent,mode==='reserve'?25:0);}
const untouched={settings:{}};assert.equal(choice.apply(untouched,'invalid').ok,false);assert.equal(untouched.seedPolicyUnlocked,undefined);
console.log('Seed policy event unlock contract OK');
