import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const atlas=fs.readFileSync(path.join(root,'dist/MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
const game=fs.readFileSync(path.join(root,'dist/MioCiv_Gioco_Modulare_CANDIDATO.html'),'utf8');
const match=atlas.match(/<script id="atlasEmbeddedProjectData" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(match,'Progetto incorporato non trovato');
const p=JSON.parse(match[1]);
assert.equal(p.schema,'miociv-atlas-html-project/1.0');
assert.equal(p.catalog.schema,'miociv-unified-events/3.5');
assert.equal(p.catalog.events.length,64,'61 original events plus 3 preservation observations');
assert.ok(p.catalog.events.some(e=>e.id==='prime-abitazioni-osservazione-ripari'));
assert.equal(p.institutions.institutions.length,4);
assert.equal(p.religions.contexts.length,20);
const ids=new Set();let sourceMissing=[];let invalid=[];
for(const e of p.catalog.events){
 if(ids.has(e.id))invalid.push(`ID evento duplicato ${e.id}`);ids.add(e.id);
 if(!e.id||!e.title||!e.text||!Array.isArray(e.choices)||!Array.isArray(e.conditions))invalid.push(`Campi base ${e.id}`);
 if(e.delivery==='decision'&&!e.choices.length)invalid.push(`Evento decisionale senza scelte ${e.id}`);
 if(e.triggerSource&&!game.includes(e.triggerSource))sourceMissing.push(`${e.id}: ${e.triggerSource}`);
 const chids=new Set();for(const c of e.choices){if(chids.has(c.id))invalid.push(`Scelta duplicata ${e.id}/${c.id}`);chids.add(c.id);if(!Array.isArray(c.actions))invalid.push(`Azioni assenti ${e.id}/${c.id}`)}
}
assert.deepEqual(invalid,[],'Problemi dati catalogo');
assert.deepEqual(sourceMissing,[],'Trigger non individuati nel Gioco');
const religions=new Set();for(const r of p.religions.contexts){assert.ok(!religions.has(r.id),'Religione duplicata');religions.add(r.id)}
assert.ok(game.includes('MioCivAtlasProject'),'Importatore progetto nel Gioco assente');
assert.ok(atlas.includes('MioCivAtlasProject'),'API progetto Atlante assente');
console.log(`PASS progetto Atlante: ${ids.size} eventi (trigger verificati per presenza nel Gioco), ${p.institutions.institutions.length} istituzioni, ${religions.size} contesti religiosi, ID e struttura scelte coerenti`);
