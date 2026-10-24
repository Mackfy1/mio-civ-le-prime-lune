import fs from 'node:fs';import assert from 'node:assert/strict';import {beginPilot,advancePilot,decideAdoption,legacyCompatibility} from '../src/condivisi/technology-discovery-pilot.mjs';
const p=JSON.parse(fs.readFileSync(new URL('../src/condivisi/pilota-scoperta-cucitura-pelli.json',import.meta.url)));assert.equal(p.technologyId,'cucitura-pelli');assert.equal(p.events.length,4);
const e=id=>p.events.find(x=>x.id.endsWith(id));const c=(ev,id)=>ev.choices.find(x=>x.id===id);
function doIt(s,id,choice,success){const ev=e(id);return advancePilot(s,ev,c(ev,choice),{success});}
const early=decideAdoption(doIt(doIt(doIt(beginPilot(),'caccia','osservare'),'artigianato','prova'),'tentativo','tentare',true),'adopt');
assert.equal(early.knowledge,'known');assert.equal(early.adoption,'adopted');
let late=beginPilot();late=doIt(late,'caccia','recuperare');late=doIt(late,'osservazione','studiare');late=doIt(late,'artigianato','prova');late=doIt(late,'tentativo','tentare',true);late=decideAdoption(late,'adopt');assert.equal(late.knowledge,'known');assert.equal(late.history.length,4);
let never=beginPilot();never=doIt(never,'caccia','recuperare');never=doIt(never,'artigianato','produzione');never=doIt(never,'osservazione','ignorare');assert.equal(never.knowledge,'unknown');assert.equal(never.adoption,'none');
let defer=doIt(doIt(doIt(beginPilot(),'osservazione','studiare'),'artigianato','prova'),'tentativo','tentare',true);defer=decideAdoption(defer,'defer');assert.equal(defer.knowledge,'known');assert.equal(defer.adoption,'deferred');
assert.equal(legacyCompatibility(defer).rediscovery,'reserved');
assert.throws(()=>doIt(never,'tentativo','tentare',true),/insufficiente/);
assert.throws(()=>doIt(early,'caccia','osservare'),/già risolto/);
console.log('PASS: 4 scenari pilota simulati, nessuna adozione obbligatoria, evento unico, stato futuro riservato');
