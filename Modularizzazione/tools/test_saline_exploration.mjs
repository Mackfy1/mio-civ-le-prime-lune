import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../src/gioco/js/16-conoscenza-esplorazione.js',import.meta.url),'utf8');
const start=code.indexOf('function recognizeSaltFromExploration(');
const end=code.indexOf('function advanceKnowledgeFromExpedition(',start);
assert.ok(start>=0&&end>start);
const fn=vm.runInNewContext(code.slice(start,end)+'\nrecognizeSaltFromExploration');
let total=0;
for(const kind of ['surface','rock','brine'])for(const level of [0,1,2,3]){
 const r={knowledge:{materiali:{level}},ecology:{deposits:{sale:{kind,stock:10,scoperto:false}}}};
 const expected=level>=(kind==='rock'?2:1);
 assert.equal(fn(r),expected);
 assert.equal(r.ecology.deposits.sale.scoperto,expected);
 assert.equal(fn(r),false,'riconoscimento ripetuto non crea nuove scoperte');
 total++;
}
const empty={knowledge:{materiali:{level:3}},ecology:{deposits:{sale:{kind:'surface',stock:0,scoperto:false}}}};
assert.equal(fn(empty),false);
assert.equal(empty.ecology.deposits.sale.scoperto,false);
console.log('PASS riconoscimento sale: '+total+' casi + deposito vuoto');
