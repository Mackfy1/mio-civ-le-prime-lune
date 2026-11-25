/* Tests the actual shell SaveManager and restore runtime with controlled CAS,
   localStorage and Web Lock doubles. Native browser checks run separately. */
'use strict';
async function run(sources,Encoder){
 const checks=[],storageMap=new Map(),databases=new Map(),held=new Map();let failJournal=false,serial=0;
 const pass=(name,value)=>{if(!value)throw Error(name);checks.push(name);};
 const err=(name,message)=>Object.assign(Error(message),{name});
 const key='miociv-v162-unified-pilot-local',legacy='miociv-v110-social-local';
 const canonical='miociv.unificato.canonical/2.0',library='miociv.atlas-project.library/1.0';
 const state=day=>({version:1,day,regions:{r1:{pop:40}},priorities:{},speed:0});
 const raw=day=>JSON.stringify(state(day),null,2)+'\n';
 const pack=title=>({schema:'miociv-atlas-project/1.0',events:{schema:'miociv-unified-events/3.5',events:[{id:'e',title}]},institutions:{},religions:{},technologies:{technologies:[]}});
 const envelope=p=>JSON.stringify({schema:'miociv-unified-catalog-state/2.0',revision:1,project:p});
 const storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,String(v)),removeItem:k=>storageMap.delete(k)};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const locks={async request(name,opts,work){
  const mode=opts.mode,active=held.get(name)||[];
  if(active.includes('exclusive')||(mode==='exclusive'&&active.length))return work(null);
  active.push(mode);held.set(name,active);try{return await work({name,mode});}finally{active.splice(active.indexOf(mode),1);}
 }};
 const createDB=({databaseName})=>{
  if(!databases.has(databaseName))databases.set(databaseName,{revision:0,current:null,previous:null,metadata:null});
  return {status:()=>({databaseName}),read:async()=>clone(databases.get(databaseName)),
   write:async(value,{expectedRevision})=>{
    if(failJournal)throw err('QuotaExceededError','controlled journal failure');
    JSON.parse(value);const old=databases.get(databaseName);if(old.revision!==expectedRevision)throw err('StaleRevisionError','CAS mismatch');
    const revision=old.revision+1,current={raw:value,revision},next={revision,current,previous:old.current,metadata:{revision}};
    databases.set(databaseName,next);return clone(next);
   },close(){}};
 };
 function context(){
  const root={navigator:{locks},crypto:{randomUUID:()=>('restore-test-'+(++serial))},MioCivIndexedDBBackend:{create:createDB},addEventListener(){}};
  new Function('window','globalThis','localStorage','TextEncoder',sources)(root,root,storage,Encoder);
  const manager=root.MioCivSaveManager,op=root.MioCivOperations,rt=root.MioCivRestoreRuntime;
  return {manager,rt,op,boot:()=>op.async('boot',lease=>rt.boot('test',lease)),restore:entries=>manager.transactAsync(entries,'test'),
   export:()=>op.async('export',lease=>rt.exportJournal('test',lease))};
 }
 async function reject(fn,name){try{await fn();}catch(e){if(name&&e.name!==name)throw Error('Expected '+name+' but got '+e.name+': '+e.message);return;}throw Error('Expected rejection '+name);}
 function reset(){storageMap.clear();databases.clear();held.clear();failJournal=false;}
 reset();
 let a=context(),b=context();storage.setItem(key,'{corrotto');
 pass('01 boot verifies journal without replacing corrupt local game',await a.boot()&&storage.getItem(key)==='{corrotto');
 await b.boot();
 const p=pack('New'),next=raw(100);
 let result=await a.restore([[key,next],[canonical,envelope(p)],[library,JSON.stringify(p)],[legacy,'historical original']]);
 pass('02 restore exact game bytes and derived library',result.phase==='complete'&&storage.getItem(key)===next&&storage.getItem(library)===JSON.stringify(p));
 pass('03 optional absent historical key copied without normalization',storage.getItem(legacy)==='historical original');
 pass('04 completed outgoing session is fenced',a.manager.status().restoreFenced&&await a.manager.commitAsync(state(900))===false);
 pass('05 stale second session cannot overwrite restored game',await b.manager.commitAsync(state(901))===false&&b.manager.status().restoreFenced&&storage.getItem(key)===next);
 pass('06 stale session retry cannot overwrite',await b.manager.retryAsync()===false&&storage.getItem(key)===next);
 let c=context();pass('07 fresh session adopts verified completed epoch',await c.boot()&&!c.manager.status().restoreFenced);
 pass('08 ordinary async commit uses game localStorage after boot',await c.manager.commitAsync(state(101))&&JSON.parse(storage.getItem(key)).day===101);
 await reject(()=>c.restore([[key,raw(102)],[legacy,'replace original']]),'DataError');
 pass('09 existing historical key preserved and failed plan cannot write game',storage.getItem(legacy)==='historical original'&&JSON.parse(storage.getItem(key)).day===101&&!c.manager.status().restoreFenced);
 reset();a=context();storage.setItem(key,raw(644));storage.setItem(canonical,envelope(pack('Old')));storage.setItem(library,JSON.stringify(pack('Old')));await a.boot();
 const backend=a.manager.backend();let gameWrites=0;
 a.manager.useBackend({...backend,write(k,v){if(k===key)gameWrites++;if(k===library)throw err('QuotaExceededError','controlled library failure');backend.write(k,v);}});
 await reject(()=>a.restore([[key,raw(100)],[canonical,envelope(p)],[library,JSON.stringify(p)]]),'QuotaExceededError');
 pass('10 actual runtime leaves durable pending plan after game and canonical writes',a.rt.status().phase==='recovery'&&a.manager.status().restoreFenced&&storage.getItem(key)===raw(100)&&storage.getItem(library)===JSON.stringify(pack('Old')));
 pass('11 pending journal exact before and after available',JSON.parse(await a.export()).game.before.raw===raw(644)&&JSON.parse(await a.export()).game.after===raw(100));
 pass('12 pending fence prevents synchronous and asynchronous game writes',a.manager.commit(state(900))===false&&await a.manager.commitAsync(state(900))===false&&storage.getItem(key)===raw(100));
 b=context();const bbackend=b.manager.backend();b.manager.useBackend({...bbackend,write(k,v){if(k===key)gameWrites++;bbackend.write(k,v);}});
 pass('13 new runtime resumes pending before any normal game load',await b.boot()&&b.rt.status().phase==='idle'&&!b.manager.status().restoreFenced);
 pass('14 recovery does not repeat already written game and repairs library',gameWrites===1&&storage.getItem(library)===JSON.stringify(p)&&storage.getItem(key)===raw(100));
 pass('15 completion marker persisted',JSON.parse(await b.export()).phase==='complete');
 reset();a=context();storage.setItem(key,raw(644));await a.boot();failJournal=true;
 await reject(()=>a.restore([[key,raw(100)]]),'QuotaExceededError');
 pass('16 journal quota before target mutation releases safe local fence',storage.getItem(key)===raw(644)&&!a.manager.status().restoreFenced&&a.rt.status().phase==='idle');
 failJournal=false;pass('17 explicit subsequent restore succeeds', (await a.restore([[key,raw(100)]])).phase==='complete');
 reset();a=context();storage.setItem(key,raw(644));await a.boot();
 const db=a.manager.backend();a.manager.useBackend({...db,write(k,v){if(k===library)throw err('AbortError','controlled interruption');db.write(k,v);}});
 await reject(()=>a.restore([[key,raw(100)],[library,JSON.stringify(p)]]),'AbortError');
 storage.setItem(library,JSON.stringify(pack('external')));b=context();
 await reject(()=>b.boot(),'ConflictError');
 pass('18 boot conflict fails closed and preserves external editorial value',b.rt.status().phase==='recovery'&&b.manager.status().restoreFenced&&storage.getItem(library)===JSON.stringify(pack('external')));
 pass('19 no ordinary commit after failed boot recovery',await b.manager.commitAsync(state(999))===false&&storage.getItem(key)===raw(100));
 reset();a=context();await a.boot();let release,entered;const wait=new Promise(r=>entered=r),gate=new Promise(r=>release=r);
 const base=a.manager.backend();a.manager.useAsyncAdapter({read:k=>base.read(k),async write(k,v){entered();await gate;base.write(k,v);}});
 const save=a.manager.commitAsync(state(1));await wait;b=context();
 await reject(()=>b.boot(),'BusyError');release();pass('20 shared game commit lock refuses simultaneous exclusive restore boot',await save&&JSON.parse(storage.getItem(key)).day===1);
 return checks;
}
if(typeof module!=='undefined'&&module.exports)module.exports={run};

if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const shell=read('src/05-script.htmlpart'),a=shell.indexOf('window.MioCivOperations='),b=shell.indexOf('/* Mio Civ: un solo progetto editoriale');
 if(a<0||b<=a)throw Error('Actual shell manager missing');
 const source=[read('experimental/save01c2_2/operation-gate.js'),read('experimental/save01c25a/restore-journal.js'),read('experimental/save01c25b/restore-runtime.js'),shell.slice(a,b)].join('\n');
 run(source,TextEncoder).then(checks=>{if(checks.length!==20)throw Error('Incomplete coverage');console.log(JSON.stringify({mode:'controlled storage/CAS/lock doubles; actual runtime',count:checks.length,checks},null,2));}).catch(e=>{console.error(e);process.exitCode=1;});
}
