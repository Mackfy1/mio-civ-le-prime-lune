import fs from 'node:fs';import assert from 'node:assert/strict';import {beginPilot,advancePilot,observeCraftUse,status,legacyCompatibility} from '../src/condivisi/technology-discovery-pilot.mjs';
const p=JSON.parse(fs.readFileSync(new URL('../src/condivisi/pilota-scoperta-cucitura-pelli.json',import.meta.url)));assert.equal(p.technologyId,'cucitura-pelli');assert.equal(p.events.length,4);assert.ok(!('decisions'in p));
const e=id=>p.events.find(x=>x.id.endsWith(id));const c=(ev,id)=>ev.choices.find(x=>x.id===id);
function doIt(s,id,choice,success){const ev=e(id);return advancePilot(s,ev,c(ev,choice),{success});}
let early=doIt(doIt(doIt(beginPilot(),'caccia','osservare'),'artigianato','prova'),'tentativo','tentare',true);
early=observeCraftUse(early,{practiced:true,need:true,materials:true});assert.equal(status(early),'in uso');
let late=beginPilot();late=doIt(late,'caccia','recuperare');late=doIt(late,'osservazione','studiare');late=doIt(late,'artigianato','prova');late=doIt(late,'tentativo','tentare',true);assert.equal(status(late),'conosciuta non praticata');late=observeCraftUse(late,{practiced:true,need:true,materials:true});assert.equal(late.use,1);assert.equal(late.history.length,4);
let never=beginPilot();never=doIt(never,'caccia','recuperare');never=doIt(never,'artigianato','produzione');never=doIt(never,'osservazione','ignorare');never=observeCraftUse(never,{practiced:true,need:true,materials:true});assert.equal(status(never),'sconosciuta');assert.equal(never.use,0);
let dormant=doIt(doIt(doIt(beginPilot(),'osservazione','studiare'),'artigianato','prova'),'tentativo','tentare',true);dormant=observeCraftUse(dormant,{practiced:true,need:false,materials:true});dormant=observeCraftUse(dormant,{practiced:true,need:true,materials:false});assert.equal(status(dormant),'conosciuta non praticata');assert.equal(dormant.use,0);
assert.equal(legacyCompatibility(dormant).rediscovery,'reserved');
assert.throws(()=>doIt(never,'tentativo','tentare',true),/insufficiente/);assert.throws(()=>doIt(early,'caccia','osservare'),/già risolto/);
console.log('PASS: precoce, tardiva, assente, conosciuta ma non praticata; diffusione solo da attività effettiva simulata');
