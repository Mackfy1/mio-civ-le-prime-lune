/* SAVE-01C.2.5a — isolated durable roll-forward journal. No automatic installation. */
(function(root){
 'use strict';
 const schema='miociv-restore-journal/1.0';
 const named=(name,message)=>Object.assign(new Error(message),{name});
 const textOrNull=x=>x===null||typeof x==='string';
 const idOK=x=>typeof x==='string'&&x.length>0&&x.length<=128;
 const revisionOK=x=>Number.isSafeInteger(x)&&x>=0;
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 function requireThat(ok,message){if(!ok)throw named('DataError',message);}
 function webLock(locks,name){
  if(!locks||typeof locks.request!=='function'||!idOK(name))throw named('NotSupportedError','Exclusive restore lock unavailable');
  return work=>locks.request(name,{mode:'exclusive',ifAvailable:true},lock=>{
   if(!lock)throw named('BusyError','Another restore operation owns the lock');
   return work();
  });
 }
 function create({journal,game,editor,exclusive,allowedKeys,validateGame,validateEditor,gameMode='revisioned',allowLegacyImport=false}={}){
  requireThat(['revisioned','raw'].includes(gameMode),'Unknown game backend mode');
  requireThat(journal&&typeof journal.read==='function'&&typeof journal.write==='function','Revisioned journal backend required');
  requireThat(game&&typeof game.read==='function'&&typeof (gameMode==='raw'?game.compareAndWrite:game.write)==='function','Game backend required');
  requireThat(!allowLegacyImport||gameMode==='raw','Historical key import is restricted to local transitional mode');
  requireThat(journal!==game,'Journal and game require independent namespaces');
  const journalName=journal.status?.()?.databaseName,gameName=game.status?.()?.databaseName;
  requireThat(!journalName||!gameName||journalName!==gameName,'Journal and game cannot share a database');
  requireThat(editor&&typeof editor.read==='function'&&typeof editor.write==='function'&&typeof editor.remove==='function','Editorial backend required');
  requireThat(typeof exclusive==='function'&&typeof validateGame==='function'&&typeof validateEditor==='function','Lock and validators required');
  requireThat(Array.isArray(allowedKeys)&&allowedKeys.every(idOK)&&new Set(allowedKeys).size===allowedKeys.length,'Explicit unique editorial keys required');
  const allowed=new Set(allowedKeys);
  const historicalKey='miociv-v110-social-local';
  requireThat(!allowed.has('miociv-v162-unified-pilot-local')&&(!allowed.has(historicalKey)||allowLegacyImport),'Migration source keys cannot be editorial targets');
  let busy=false;
  function validateSync(fn,...args){let result;try{result=fn(...args);}catch(cause){throw Object.assign(named('DataError',String(cause.message||cause)),{cause});}requireThat(result!==false&&!(result&&typeof result.then==='function'),'Synchronous validation required');}
  function snapshot(s){
   requireThat(s&&revisionOK(s.revision),'Invalid snapshot revision');
   if(s.revision===0){requireThat(s.current===null&&s.previous===null&&s.metadata===null,'Nonempty revision zero');return {revision:0,raw:null};}
   requireThat(s.current?.revision===s.revision&&s.metadata?.revision===s.revision&&typeof s.current.raw==='string','Invalid snapshot payload or metadata');
   return {revision:s.revision,raw:s.current.raw};
  }
  const read=async b=>snapshot(await b.read());
  async function readGame(){if(gameMode==='revisioned')return read(game);const raw=await game.read();requireThat(textOrNull(raw),'Invalid raw game read');return {revision:null,raw};}
  function equal(a,b){return a.revision===b.revision&&a.raw===b.raw;}
  function same(a,b,label){if(!equal(a,b))throw named('ConflictError',label+' differs from recorded revision/payload');}
  function validBefore(x){return x&&(gameMode==='raw'?x.revision===null&&textOrNull(x.raw):revisionOK(x.revision)&&((x.revision===0&&x.raw===null)||(x.revision>0&&typeof x.raw==='string')));}
  function validGameRaw(raw){requireThat(typeof raw==='string','Game payload required');validateSync(validateGame,JSON.parse(raw));}
  function validEditorial(key,raw){requireThat(allowed.has(key)&&textOrNull(raw),'Invalid editorial key or payload');validateSync(validateEditor,key,raw);}
  function plan(record){
   requireThat(record&&record.schema===schema&&idOK(record.id)&&['pending','complete'].includes(record.phase),'Invalid journal envelope');
   if(record.phase==='complete'){
    requireThat(Object.keys(record).length===3,'Invalid completion marker');
    return record;
   }
   requireThat(own(record,'game')&&Array.isArray(record.editor)&&Object.keys(record).length===5,'Invalid pending journal shape');
   if(record.game!==null){
    requireThat(record.game&&validBefore(record.game.before)&&typeof record.game.after==='string'&&(gameMode==='raw'?record.game.mode==='raw':record.game.mode===undefined),'Invalid game journal entry or backend mode');
    validGameRaw(record.game.after);
    if(gameMode==='revisioned'&&record.game.before.raw!==record.game.after)requireThat(record.game.before.revision<Number.MAX_SAFE_INTEGER,'Revision limit reached');
   }
   const seen=new Set();
   for(const entry of record.editor){
    requireThat(entry&&typeof entry.key==='string'&&textOrNull(entry.before)&&!seen.has(entry.key),'Invalid or duplicate editorial entry');
    validEditorial(entry.key,entry.after);if(entry.key===historicalKey)requireThat(entry.before===null&&typeof entry.after==='string','Historical original cannot be replaced or removed');seen.add(entry.key);
   }
   requireThat(record.game!==null||record.editor.length>0,'Empty restore plan');
   return record;
  }
  async function readJournal(){
   const s=await read(journal);return {snapshot:s,record:s.raw===null?null:plan(JSON.parse(s.raw))};
  }
  async function commit(b,prior,value){
   requireThat(prior.revision<Number.MAX_SAFE_INTEGER,'Revision limit reached');
   const expected={revision:prior.revision+1,raw:value};
   same(snapshot(await b.write(value,{expectedRevision:prior.revision})),expected,'Write receipt');
   same(await read(b),expected,'Write verification');return expected;
  }
  function gameTarget(entry){
   return {revision:gameMode==='raw'?null:entry.before.revision+(entry.before.raw===entry.after?0:1),raw:entry.after};
  }
  function classifyGame(s,entry){
   if(equal(s,gameTarget(entry)))return 'after';
   if(equal(s,entry.before))return 'before';
   throw named('ConflictError','Game revision/payload changed outside restore');
  }
  async function editorialRaw(key){
   const raw=await editor.read(key);requireThat(textOrNull(raw),'Invalid editorial read');return raw;
  }
  function classifyEditorial(raw,entry){
   if(raw===entry.after)return 'after';
   if(raw===entry.before)return 'before';
   throw named('ConflictError','Editorial key changed outside restore: '+entry.key);
  }
  async function preflight(record){
   if(record.game)classifyGame(await readGame(),record.game);
   for(const entry of record.editor)classifyEditorial(await editorialRaw(entry.key),entry);
  }
  async function finish(j){
   const record=j.record;
   if(record?.phase!=='pending')return {phase:record?.phase||'idle',id:record?.id??null};
   // All known conflicts are detected before additional mutations.
   await preflight(record);
   same((await readJournal()).snapshot,j.snapshot,'Journal');
   if(record.game){
    const current=await readGame();
    if(classifyGame(current,record.game)==='before'){
     if(gameMode==='raw'){await game.compareAndWrite(current.raw,record.game.after);same(await readGame(),gameTarget(record.game),'Raw game verification');}
     else await commit(game,current,record.game.after);
    }
   }
   for(const entry of record.editor){
    const current=await editorialRaw(entry.key);
    if(classifyEditorial(current,entry)==='before'){
     if(entry.after===null)await editor.remove(entry.key);else await editor.write(entry.key,entry.after);
     if(await editorialRaw(entry.key)!==entry.after)throw named('VerificationError','Editorial write verification failed: '+entry.key);
    }
   }
   if(record.game)same(await readGame(),gameTarget(record.game),'Final game');
   for(const entry of record.editor)if(await editorialRaw(entry.key)!==entry.after)throw named('ConflictError','Final editorial mismatch: '+entry.key);
   // Completion is recorded only after all targets are verified. No rollback of a committed game.
   const marker={schema,id:record.id,phase:'complete'};
   await commit(journal,j.snapshot,JSON.stringify(marker));
   return {phase:'complete',id:record.id};
  }
  async function locked(work){
   if(busy)throw named('BusyError','Restore already running');busy=true;
   try{
    let invoked=false;
    const result=await exclusive(async()=>{if(invoked)throw named('BusyError','Duplicate lock callback');invoked=true;return work();});
    if(!invoked)throw named('BusyError','Restore lock was not acquired');return result;
   }finally{busy=false;}
  }
  function start({id,gameRaw=null,editorEntries=[]}={}){
   return locked(async()=>{
    requireThat(idOK(id)&&Array.isArray(editorEntries),'Invalid restore request');
    if(gameRaw!==null)validGameRaw(gameRaw);
    const seen=new Set(),entries=[];
    for(const entry of editorEntries){requireThat(entry&&typeof entry.key==='string'&&!seen.has(entry.key),'Invalid or duplicate editorial key');validEditorial(entry.key,entry.raw);seen.add(entry.key);entries.push({key:entry.key,raw:entry.raw});}
    requireThat(gameRaw!==null||entries.length>0,'Empty restore request');
    const existing=await readJournal();
    if(existing.record?.phase==='pending')throw named('PendingRestoreError','Resume the pending restore before starting another');
    if(existing.record?.id===id)throw named('DuplicateRestoreError','Restore identifier already completed');
    requireThat(existing.snapshot.revision<=Number.MAX_SAFE_INTEGER-2,'Journal revision limit reached');
    const record={schema,id,phase:'pending',game:gameRaw===null?null:{before:await readGame(),after:gameRaw,...(gameMode==='raw'?{mode:'raw'}:{})},editor:[]};
    for(const entry of entries)record.editor.push({key:entry.key,before:await editorialRaw(entry.key),after:entry.raw});
    plan(record);
    const raw=JSON.stringify(record);
    // Fail closed: no game/editor write until durable journal and exact read-back.
    const saved=await commit(journal,existing.snapshot,raw);
    return finish({snapshot:saved,record});
   });
  }
  const resume=()=>locked(async()=>finish(await readJournal()));
  const inspect=()=>locked(async()=>{const j=await readJournal();return {phase:j.record?.phase||'idle',id:j.record?.id??null,journalRevision:j.snapshot.revision,gameRevision:j.record?.game?.before.revision??null,editorKeys:j.record?.editor?.map(x=>x.key)||[]};});
  const exportJournal=()=>locked(async()=>{const j=await readJournal();return j.snapshot.raw;});
  return Object.freeze({start,resume,inspect,exportJournal});
 }
 const api=Object.freeze({create,webLock,schema});
 root.MioCivRestoreJournal=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
