import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const catalog=JSON.parse(read('src/atlante/dati/atlasEmbeddedProjectData.json')).catalog.events;
assert.equal(catalog.length,64,'must preserve 61 original events and add exactly 3 Fase B observation events');
for(const id of ['conservazione-essiccazione','conservazione-affumicatura','conservazione-fermentazione'])assert.ok(catalog.some(e=>e.id===id),'missing preservation observation '+id);
const restored=catalog.filter(e=>/^(cucitura-pelli-|prime-abitazioni-|ripari-durevoli-)/.test(e.id));
assert.equal(restored.length,12,'must restore exactly 12 experience events');
const bridge=read('src/gioco/js/21-eventi-adattatore.js');
const producer=read('src/gioco/js/13-civilta.js');
const specs=read('src/gioco/js/24-contratti-nativi.js');
const atlasSpecs=read('src/atlante/js/progetto23-condizioni-programmazione.js');
const map={pelli_recuperate:'animalRecovered',pelli_manufatti:'roughProduced',pelli_albe:'roughDays',ripari_costruiti:'shelterBuilt',ripari_lavoro:'shelterWork',ripari_smontati:'shelterDismantled',ripari_albe_smontaggio:'dismantleDays',ripari_materiali_recuperati:'recoveredMaterials',ripari_albe_recupero:'recoveryDays',ripari_albe_occupazione:'shelterOccupiedDays'};
for(const event of restored){
 assert.equal(event.activation.chance,8,event.id+' probability');
 assert.ok(event.conditions.length>=3,event.id+' must have experience gates');
 assert.ok(event.conditions.some(c=>c.op==='state.check'&&c.param.startsWith('regione.esperienza_')),event.id+' lacks experience');
 assert.ok(!event.conditions.some(c=>c.op==='day.gte'||c.op==='work.observed'),event.id+' old permissive rule survived');
 for(const c of event.conditions){
  if(!c.param?.startsWith('regione.esperienza_'))continue;
  const field=c.param.slice('regione.esperienza_'.length), actual=map[field];
  assert.ok(actual,event.id+' unmapped parameter '+c.param);
  assert.ok(bridge.includes(field+":'"+actual+"'"),event.id+' adapter mapping missing: '+c.param);
  assert.ok(producer.includes("add('"+actual+"'"),event.id+' producer missing: '+actual);
  assert.ok(specs.includes("'"+c.param+"'"),event.id+' game spec missing');
  assert.ok(atlasSpecs.includes("'"+c.param+"'"),event.id+' Atlante spec missing');
 }
}
for(const id of ['agri-germogli','semi-dimenticati','agri-germinazione-osservata','agri-piante-contese','agri-acqua-terra','agri-scoperta-cure','agri-lavoro-ripetere','agri-sapere-coltivare','agri-tempo-mietitura','agri-mangiare-conservare','agri-pratica-consolidata'])assert.ok(catalog.some(e=>e.id===id),'agricultural event missing: '+id);
const seed=catalog.find(e=>e.id==='agri-mangiare-conservare');
assert.ok(seed.choices.some(c=>c.actions.some(a=>a.op==='agriculture.seeds.policy')),'seed policy event operation missing');
assert.ok(read('src/gioco/js/05-agricoltura.js').includes('state.seedPolicyUnlocked=true'),'seed policy must be unlocked by event');
console.log('61 original + 3 preservation events; 12 experience gates; producing engines; agricultural/seed chain: OK');
