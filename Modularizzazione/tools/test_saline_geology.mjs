import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../src/gioco/js/01-regioni-modello.js',import.meta.url),'utf8');
const context={structuredClone,clamp:(v,min,max)=>Math.min(max,Math.max(min,v))};
vm.createContext(context);
vm.runInContext(src+'\nthis.__test={model:EXCEL_REGION_MODEL,regions:RegionEngine,salt:SalineDepositEngine};',context);
const {model,regions,salt}=context.__test;
const ids=Object.keys(model.regions);
let withSalt=0,brine=0;
for(const id of ids){
 const state=regions.createState(id),deposit=state.deposits.sale;
 assert.ok(deposit&&deposit.stock>=0&&deposit.accessibilita>=0&&deposit.accessibilita<=1);
 assert.equal(deposit.scoperto,false,'un deposito geologico non e automaticamente conosciuto');
 if(deposit.stock>0)withSalt++;
 if(deposit.kind==='brine'){brine++;assert.equal(deposit.accessibilita,0,'salamoia non e sale cristallino raccoglibile');}
 assert.equal(JSON.stringify(deposit),JSON.stringify(regions.createState(id).deposits.sale),'determinismo della generazione');
 assert.equal(salt.descriptor(id)===null,deposit.stock===0,'nessuna risorsa creata dal solo clima');
 const region={id};
 const ecology=regions.ensure(region,id);
 assert.equal(ecology.deposits.sale.stock,deposit.stock);
}
assert.ok(withSalt>0&&withSalt<ids.length,'distribuzione non universale');
assert.ok(brine>0,'sorgente salina distinta da deposito solido');
console.log('PASS distribuzione salina: '+ids.length+' regioni, '+withSalt+' sorgenti; nessuna scoperta automatica');
