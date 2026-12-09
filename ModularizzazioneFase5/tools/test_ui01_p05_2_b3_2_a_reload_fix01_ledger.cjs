'use strict';
// D17 T01-T07: exact differential against the pinned historical scheduler.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),repo=path.dirname(root),base='2b4d54d21ebc3b2387ce598671db2dc2d4f0dd2d';
const game='src/gioco/runtime/134-eventschedule59.jsfrag',atlas='src/atlante/runtime/031-eventschedule59.jsfrag';
const old=p=>execFileSync('git',['show',base+':ModularizzazioneFase5/'+p],{cwd:repo,encoding:'utf8'});
const current=p=>fs.readFileSync(path.join(root,p),'utf8');
const read=s=>vm.runInNewContext(s+'\n;EventSchedule59;',{}),str=JSON.stringify,clone=v=>JSON.parse(str(v));
const migration=s=>s.slice(s.indexOf(' migrateLedger(source){'),s.indexOf('\n }\n};',s.indexOf(' migrateLedger(source){'))+3);
assert.equal(migration(old(game)),migration(old(atlas)),'historical shared migration');
assert.equal(migration(current(game)),migration(current(atlas)),'current shared migration');
const o=read(old(game)),g=read(current(game)),a=read(current(atlas));
let n=0;
function check(name,condition){assert.ok(condition,name);n++;console.log('PASS B32FIX '+name)}
const key=(id,i)=>'registry:'+id+':'+i;
const event=(id,i,day,prev=null)=>o.done(o.pending(prev,key(id,i),day),day,'choice-'+i,'decision',[{kind:'test',delta:1}],[{regionId:'r1',delta:1,before:40,after:41}]);
const e1=event('diag-event',1,11),e2=event('diag-event',2,15,e1),e3=o.pending(e2,key('diag-event',3),19);
const second=event('other-event',1,12),bulletin=o.done(o.pending(null,'bulletin:diag@global:1',12),12,null,'chronicle'),
native=o.done(o.pending(null,'native:diag-native:1',13),13,'choice','decision'),
scoped=o.done(o.pending(null,'registry:diag-species:fox:1',14),14,'choice','decision');
const legacy=r=>{const x=clone(r);for(const k of ['history','count','lastTriggeredDay','lastResolvedDay'])delete x[k];return x};
const canonical={
 'diag-event':e2,'diag@global':bulletin,'other-event':second,'diag-native':native,'diag-species@fox':scoped
};
const cases=[
 ['empty',{},true],
 ['canonical',canonical,true],
 ['permuted',Object.fromEntries(Object.entries(canonical).reverse()),true],
 ['interleaved',{'diag@global':bulletin,'diag-event':e2,'diag-native':native,'other-event':second,'diag-species@fox':scoped},true],
 ['pending-canonical',{'diag-event':e3,'diag@global':bulletin,'other-event':second},true],
 ['legacy',{[key('diag-event',2)]:legacy(e2),'diag@global':bulletin,[key('diag-event',1)]:legacy(e1)},false],
 ['mixed-pending',{'diag-event':e2,'diag@global':bulletin,[key('diag-event',3)]:legacy(e3),[key('diag-event',1)]:legacy(e1)},false],
 ['mixed-duplicate',{'diag-event':e2,[key('diag-event',2)]:legacy(e2),'diag@global':bulletin},false],
 ['same-keys-incomplete',{'diag-event':legacy(e1),'diag@global':bulletin},false],
 ['multiple-legacy-groups',{[key('diag-event',2)]:legacy(e2),'diag@global':bulletin,[key('other-event',1)]:legacy(second),[key('diag-event',1)]:legacy(e1)},false],
 ['non-record-values',{a:null,b:0,c:[],d:false},true]
];
for(const [name,input,preserve] of cases){
 const x=clone(input),original=str(x),historical=o.migrateLedger(clone(x));
 const fixed=g.migrateLedger(x),atlasFixed=a.migrateLedger(clone(input));
 check(name+' T07 input immutable',str(x)===original);
 check(name+' shared parity',str(fixed)===str(atlasFixed));
 check(name+' T01-T03 exact expected output',str(fixed)===(preserve?original:str(historical)));
 const k=Object.keys(fixed);
 check(name+' T04/T05/T06 historical key set and full per-record bytes',k.length===Object.keys(historical).length&&k.every(id=>Object.hasOwn(historical,id)&&str(fixed[id])===str(historical[id])));
 check(name+' fixed point',str(g.migrateLedger(clone(fixed)))===str(fixed));
}
for(const input of [null,undefined,[],3,'invalid'])check('invalid input '+String(input),str(g.migrateLedger(input))===str(o.migrateLedger(input)));
check('negative historical control actually reorders canonical',str(o.migrateLedger(clone(canonical)))!==str(canonical));
check('mixed pending survives',g.migrateLedger(clone(cases[6][1]))['diag-event'].status==='pending');
console.log('P052_B32FIX_LEDGER_PASS '+str({checks:n,cases:cases.length,sharedParity:true,scope:'T01-T07 source VM; no browser certification'}));
