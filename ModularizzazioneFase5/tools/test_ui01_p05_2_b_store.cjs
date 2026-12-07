'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {performance}=require('node:perf_hooks');
const {FIELD,prepareCandidate,read,validate,project,measure}=require('../experimental/ui01-p05-2/memory-store.cjs');
const {classify}=require('../experimental/ui01-p05-2/memory-classifier.cjs');
const clone=x=>JSON.parse(JSON.stringify(x)),raw=x=>JSON.stringify(x),utf=x=>new TextEncoder().encode(raw(x)).length;
const state=(day=1)=>({version:1,day,speed:0,devMode:false,regions:{r1:{id:'r1',pop:40,customName:'Valle'}},priorities:{},feed:[],iteration:0,observations:{version:1,samples:{}}});
const story=(title='Fatto storico',region=null)=>({title,text:'Testo storico già conosciuto: è accaduto.',dateLabel:'Alba registrata',periodKey:'albe-1',periodLabel:'Periodo conosciuto',region});
const fact=(day,id,extra={})=>({eventId:'prede-tornate',delivery:'chronicle',kind:'recognized-episode-outcome',confirmed:true,known:true,stage:'fact',day,factId:id,sourceRef:'producer:'+id,contextualImportanceAttested:true,...extra});
const entry=(day,id,ordinal=0,extra={},s=story())=>({fact:fact(day,id,extra),ordinal,story:s});
const play=(s,b=[])=>prepareCandidate(s,b,{origin:'play'}).candidate;
// Synthetic envelopes for capacity/conflict/transaction stress only: not 220
// real technology acquisitions. Preserve all original storage assertions.
const permanent=(day,id,ordinal=0)=>entry(day,id,ordinal,{eventId:'scoperta-ceramica',delivery:'discovery',kind:'technology-acquired',technologyId:'ceramica',first:true,regionId:'r1'},story('Fatto fondamentale '+id,{id:'r1',name:'Valle antica'}));
let s=state(80);s.feed=[{id:'legacy',type:'cronaca',title:'Vecchia scoperta',day:2}];s.technologyProgress={ceramica:{discovered:true,discoveredDay:2}};
const legacy=raw(s),migrated=prepareCandidate(s,[],{origin:'migration'}).candidate;
assert.equal(raw(s),legacy);assert.equal(read(migrated).startedDay,80);assert.equal(project(migrated).archive.length,0);assert.equal(project(migrated).recent.length,0);
assert.deepEqual(prepareCandidate(migrated,[],{origin:'migration'}).candidate,migrated);
assert.throws(()=>prepareCandidate(s,[entry(80,'legacy')],{origin:'migration'}),/non-play/);
assert.throws(()=>prepareCandidate({...migrated,[FIELD]:{version:2}},[],{origin:'load'}),/unsupported/);
assert.throws(()=>prepareCandidate({...s,devMode:true},[entry(80,'dev')],{origin:'play'}),/non-play/);
assert.throws(()=>prepareCandidate({...s,testScenario:{synthetic:true}},[entry(80,'fixture')],{origin:'play'}),/non-play/);
assert.throws(()=>prepareCandidate(s,[]),/origin/);
let fresh=state(),found=entry(1,'civilization',0,{eventId:null,kind:'new-civilization',first:true});
assert.equal(classify(found.fact).level,'fundamental');assert.throws(()=>play(fresh,[found]),/creation origin/);
fresh=prepareCandidate(fresh,[found],{origin:'new-game'}).candidate;assert.equal(project(fresh).archive.length,1);assert.equal(read(fresh).completeFromCreation,true);
assert.equal(read(migrated).completeFromCreation,undefined);
assert.throws(()=>read({...fresh,[FIELD]:{...fresh[FIELD],completeFromCreation:'yes'}}),/invalid schema/);
assert.deepEqual(play(fresh,[found]),fresh);
// Forward-only policy change. A valid old permanent record is not reclassified,
// deleted or rewritten by load/migration/restore, or by ordinary preparation.
const historic=clone(fresh);
historic[FIELD].fundamental.push({...clone(historic[FIELD].fundamental[0]),id:'historical-settlement',sourceRef:'historical-movement',ordinal:1,category:'territorio',kind:'settlement-founded',title:'Vecchio campo',region:{id:'r1',name:'Valle antica'}});
const preserved=raw(historic[FIELD]);
for(const origin of ['load','migration','restore','play']){
 const result=prepareCandidate(historic,[],{origin});
 assert.equal(raw(result.candidate[FIELD]),preserved);
 assert.equal(raw(historic[FIELD]),preserved);
}
const territorialBatch=['settlement-founded','settlement-abandoned','settlement-reoccupied'].map((kind,i)=>entry(1,'settlement-new-'+i,i+2,{eventId:null,kind,regionId:'r1',transitionAttested:true,contextualImportanceAttested:true},story(kind,{id:'r1',name:'Valle antica'})));
const rejectedTerritorial=prepareCandidate(historic,territorialBatch,{origin:'play'});
assert.equal(rejectedTerritorial.stats.thematic,3);assert.equal(rejectedTerritorial.stats.added,0);assert.equal(raw(rejectedTerritorial.candidate[FIELD]),preserved);
assert.equal(raw(play({...historic,day:1000})[FIELD].fundamental),raw(historic[FIELD].fundamental));
console.log('P052_SIMPLIFICATION_STORE_PASS '+JSON.stringify({newSettlementMemories:0,historicalRecordsPreserved:true,origins:4,archiveAfter1000:true}));
assert.throws(()=>prepareCandidate(fresh,[],{origin:'new-game'}),/not a new game/);
s=state(1);const old=raw(s);s=play(s,[entry(1,'early',1),permanent(1,'p1',2)]);
assert.equal(raw({...s,[FIELD]:undefined}),old);assert.equal(read(s).recent.length,1);assert.equal(read(s).fundamental.length,1);
assert.equal(project(s).recent.length,2);assert.equal(project(s).archive.length,1);
for(const [d,n] of [[179,1],[180,1],[181,0]]){const x=play({...s,day:d});assert.equal(read(x).recent.length,n);assert.equal(read(x).fundamental.length,1);assert.equal(project(x).recent.length,n?2:0);}
assert.throws(()=>play({...s,day:181},[entry(1,'early')]),/current causal day/);
s=state(22);const batch=Array.from({length:181},(_,i)=>entry(22,'e'+i,i));
s=play(s,batch);assert.equal(read(s).recent.length,180);assert.equal(read(s).recent.some(r=>r.id==='e0'),false);
assert.deepEqual(play(s,[batch[0]]),s);assert.deepEqual(play(s,[batch[180]]),s);
const reversed=play(state(22),batch.slice().reverse());assert.deepEqual(reversed,s);
const prior=raw(s);assert.throws(()=>play(s,[{...batch[180],story:{...batch[180].story,title:'Changed'}}]),/conflicting/);assert.equal(raw(s),prior);
const alias={...batch[180],fact:{...batch[180].fact,sourceRef:'alternate'}};
assert.deepEqual(play(s,[alias]),s);assert.equal(read(s).recent.at(-1).sourceRef,'producer:e180');
assert.throws(()=>play(s,[permanent(22,'e180')]),/conflicting/);
const themed=entry(22,'ordinary',0,{eventId:null,kind:'healing'});const unknown=entry(22,'unknown',0,{eventId:'not-in-catalog'});
const result=prepareCandidate(s,[themed,unknown],{origin:'play'});assert.equal(result.stats.thematic,2);assert.deepEqual(result.candidate,s);
const archive=Array.from({length:220},(_,i)=>permanent(22,'perm'+i,i));
s=play(s,archive);assert.equal(read(s).fundamental.length,220);assert.equal(read(s).recent.length,180);
assert.equal(new Set(project(s).recent.map(r=>r.id)).size,400);
const later=play({...s,day:1000,regions:{r1:{id:'r1',pop:0,customName:'Nome nuovo'}}});
assert.equal(project(later).archive.length,220);assert.equal(project(later).recent.length,0);
assert.equal(project(later).archive[0].region.name,'Valle antica');assert.equal(project(later).archive[0].dateLabel,'Alba registrata');
const projection=project(later);projection.archive[0].region.name='alterato';assert.equal(project(later).archive[0].region.name,'Valle antica');
assert.throws(()=>play(state(22),[permanent(22,'x',0)] .map(e=>({...e,story:{...e.story,region:{id:'r2',name:'Altro'}}}))),/territory mismatch/);
let bad=clone(s);bad[FIELD].fundamental.push(clone(bad[FIELD].recent[0]));assert.throws(()=>read(bad),/duplicate/);
bad=clone(s);bad[FIELD].asOfDay=23;assert.throws(()=>read(bad),/invalid schema/);
const huge=entry(22,'big',500,{}, {...story(),text:'è'.repeat(70000)});
let dense=play(s,[huge]);assert.equal(measure(dense).reviewRequired,true);assert.equal(read(dense).recent.length,180);assert.equal(read(dense).fundamental.length,220);
assert.equal(measure(dense).totalBytes,utf(dense[FIELD]));assert.equal(measure(dense).temporaryBytes+measure(dense).fundamentalBytes,measure(dense).totalBytes);
// Actual canonical SaveManager, extracted unchanged; lease shim and RAM backend
// isolate its real serialization, write verification, blocked state and retry.
// No IndexedDB or authority integration is claimed by this test.
async function transaction(){
 const shell=fs.readFileSync(path.resolve(__dirname,'../src/05-script.htmlpart'),'utf8');
 const start=shell.indexOf('window.MioCivSaveManager=(()=>{'),end=shell.indexOf('window.MioCivPortableV4=Object.freeze',start);
 assert.ok(start>=0&&end>start);
 const memory=new Map(),lease={id:'fixture'},window={MioCivOperations:{assertOwner:l=>assert.equal(l,lease),storage:(_op,work)=>work(lease),async:async(_op,work,l)=>{assert.equal(l,lease);return work(lease);}}};
 const backend={read:k=>memory.get(k)??null,write:(k,v)=>memory.set(k,v),remove:k=>memory.delete(k)};
 const localStorage={getItem:k=>backend.read(k),setItem:(k,v)=>backend.write(k,v),removeItem:k=>backend.remove(k)};
 vm.runInNewContext(shell.slice(start,end),{window,localStorage,TextEncoder,Map,Set});
 const manager=window.MioCivSaveManager;let live=play(state(10),[]),writes=0,failed=true,published=0;
 backend.write(manager.key,raw(live));const initialRaw=raw(live);
 manager.connect(()=>live,next=>{live=next;published++;},()=>{},x=>x);
 assert.equal((await manager.readAsync(x=>validate(x[FIELD],x.day),lease)).kind,'valid');
 manager.useAsyncAdapter({read:k=>backend.read(k),write:(k,v)=>{writes++;if(failed)throw Object.assign(Error('quota fixture'),{name:'QuotaExceededError'});backend.write(k,v);}},lease);
 const candidate=play({...live,day:11},[entry(11,'tx',1),permanent(11,'permanent-tx',2)]);
 const preparedRaw=raw(candidate);
 assert.equal(await manager.commitAsync(candidate,'alba',undefined,lease),false);
 assert.equal(raw(live),initialRaw);assert.equal(backend.read(manager.key),initialRaw);assert.equal(published,0);assert.equal(manager.status().blocked,true);
 assert.equal(manager.emergency().raw,preparedRaw);
 failed=false;assert.equal(await manager.retryAsync(lease),true);
 assert.equal(published,1);assert.equal(backend.read(manager.key),preparedRaw);assert.equal(raw(live),preparedRaw);assert.equal(writes,2);
 const reloaded=(await manager.readAsync(x=>validate(x[FIELD],x.day),lease)).state;
 assert.equal(raw(reloaded),preparedRaw);assert.equal(project(reloaded).recent.length,2);assert.equal(project(reloaded).archive.length,1);
 const repeat=play(reloaded,[entry(11,'tx',1),permanent(11,'permanent-tx',2)]);
 assert.equal(raw(repeat),preparedRaw);assert.equal(await manager.commitAsync(repeat,'save',undefined,lease),true);assert.equal(writes,2);
 return {failedWrite:true,retry:true,reload:true,duplicateFree:true,writeCount:writes,backend:'RAM async seam, canonical SaveManager'};
}
async function main(){
 const tx=await transaction();const samples=[];let x=state(1);
 const checkpoints=new Set([10,100,360,361,500,818]);
 for(let d=1;d<=818;d++){
   x=play({...x,day:d},[entry(d,'d'+d),...(d%40===0?[permanent(d,'f'+d,1)]:[])]);
   if(checkpoints.has(d)){
    let t=performance.now(),serialized=raw(x),serializeMs=performance.now()-t;t=performance.now();JSON.parse(serialized);const parseMs=performance.now()-t;
    t=performance.now();structuredClone(x);const cloneMs=performance.now()-t;
    samples.push({day:d,recent:read(x).recent.length,fundamental:read(x).fundamental.length,...measure(x),rawBytes:utf(x),serializeMs,parseMs,cloneMs});
   }
 }
 assert.equal(samples.at(-1).recent,180);assert.equal(samples.at(-1).fundamental,20);
 console.log('P052_B1_MEASURES '+JSON.stringify(samples));
 console.log('P052_B1_PASS '+JSON.stringify({ageLimits:[179,180,181],countLimit:180,permanentOverCap:220,legacy:true,invalidSchema:true,history:true,conflicts:true,budgetSignal:true,transaction:tx,scope:'candidate-store-and-canonical-SaveManager-RAM-seam-not-runtime-integration'}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
