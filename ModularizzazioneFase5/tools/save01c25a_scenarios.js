/* Shared restore-journal scenarios. All state is disposable. */
(function(root){
 'use strict';
 const A='miociv.unificato.canonical/2.0',B='miociv.atlas-project.library/1.0',C='miociv-atlas-narrative-categories:test';
 const error=(name,message)=>Object.assign(Error(message),{name});
 async function run({api,makeBackend,makeEditor,makeLock,validateGame}){
  const checks=[],resources=[];
  const pass=(label,ok)=>{if(!ok)throw Error(label);checks.push(label);};
  async function reject(fn,name){try{await fn();}catch(e){if(name&&e.name!==name)throw Error('Expected '+name+', got '+e.name+': '+e.message);return e;}throw Error('Expected rejection '+name);}
  const gameRaw=day=>JSON.stringify({version:1,day,regions:{r1:{pop:40}},priorities:{}},null,2)+'\n';
  const before=gameRaw(644),after=gameRaw(100),other=gameRaw(900);
  const oldA='{"catalog":"old"}',newA='{"catalog":"new","text":"è"}',newB='{"library":"new"}';
  const pending=async j=>JSON.parse((await j.read()).current.raw);
  const snapshot=async b=>(await b.read()).current?.raw??null;
  const wrap=(b,o={})=>({read:()=>b.read(),write:(...args)=>b.write(...args),...o});
  async function setup({seed=true,editorSeed=true}={}){
   const j=await makeBackend('journal'),g=await makeBackend('game');resources.push(j,g);
   if(seed)await g.write(before,{expectedRevision:0});
   const e=await makeEditor();if(editorSeed)await e.write(A,oldA);
   const lock=makeLock();
   const create=(overrides={})=>api.create({journal:j,game:g,editor:e,exclusive:lock,allowedKeys:[A,B,C],
    validateGame:validateGame||(s=>s.version===1&&Number.isInteger(s.day)&&s.day>0&&!!s.regions?.r1&&!!s.priorities),
    validateEditor:(_key,raw)=>raw===null||!!JSON.parse(raw),...overrides});
   return {j,g,e,lock,create};
  }
  const request=(id='restore-1')=>({id,gameRaw:after,editorEntries:[{key:A,raw:newA},{key:B,raw:newB}]});
  try{
   let x=await setup(),a=x.create();
   pass('01 new journal is idle',(await a.inspect()).phase==='idle');
   let out=await a.start(request());
   pass('02 restore completes',(out.phase==='complete'&&out.id==='restore-1'));
   pass('03 game exact bytes at next revision',(await x.g.read()).revision===2&&await snapshot(x.g)===after);
   pass('04 all editorial values exact',await x.e.read(A)===newA&&await x.e.read(B)===newB);
   pass('05 previous game retained',(await x.g.read()).previous.raw===before);
   pass('06 durable complete marker',(await pending(x.j)).phase==='complete'&&(await x.j.read()).revision===2);
   await a.resume();pass('07 resume completed journal does not write',(await x.g.read()).revision===2&&(await x.j.read()).revision===2);
   await reject(()=>a.start(request()),'DuplicateRestoreError');pass('08 duplicate identifier rejected',(await x.j.read()).revision===2);
   await a.start({id:'restore-2',gameRaw:other});pass('09 new transaction after completion',(await x.g.read()).revision===3&&(await x.j.read()).revision===4);

   x=await setup();let attempts=0;
   a=x.create({journal:wrap(x.j,{write:()=>{attempts++;throw error('QuotaExceededError','injected journal quota');}})});
   await reject(()=>a.start(request()),'QuotaExceededError');
   pass('10 journal write failure leaves all targets untouched',attempts===1&&await snapshot(x.g)===before&&await x.e.read(A)===oldA&&(await x.j.read()).revision===0);
   x=await setup();let readFail=false;
   a=x.create({journal:wrap(x.j,{write:async(...args)=>{const r=await x.j.write(...args);readFail=true;return r;},read:()=>{if(readFail)throw error('AbortError','journal verification interrupted');return x.j.read();}})});
   await reject(()=>a.start(request()),'AbortError');
   pass('11 durable journal not verified: targets unchanged',await snapshot(x.g)===before&&await x.e.read(A)===oldA&&(await pending(x.j)).phase==='pending');
   a=x.create();await a.resume();pass('12 fresh instance resumes after journal verification interruption',await snapshot(x.g)===after&&await x.e.read(B)===newB);

   x=await setup();a=x.create({game:wrap(x.g,{write:()=>{throw error('AbortError','before game commit');}})});
   await reject(()=>a.start(request()),'AbortError');
   pass('13 failure before game write retains pending journal',await snapshot(x.g)===before&&await x.e.read(A)===oldA&&(await a.inspect()).phase==='pending');
   const exported=JSON.parse(await a.exportJournal());
   pass('14 pending export contains exact before and after',exported.game.before.raw===before&&exported.game.after===after&&exported.editor[0].before===oldA);
   await reject(()=>a.start(request('another')),'PendingRestoreError');pass('15 new restore refused while pending',(await x.j.read()).revision===1);
   a=x.create();await a.resume();pass('16 resume performs first game write once',(await x.g.read()).revision===2&&await x.e.read(A)===newA);

   x=await setup();a=x.create({game:wrap(x.g,{write:async(...args)=>{await x.g.write(...args);throw error('AbortError','after durable game commit');}})});
   await reject(()=>a.start(request()),'AbortError');
   pass('17 failure after game commit leaves editor old',(await x.g.read()).revision===2&&await x.e.read(A)===oldA&&(await pending(x.j)).phase==='pending');
   a=x.create();await a.resume();pass('18 resume recognises committed game, no duplicate revision',(await x.g.read()).revision===2&&await x.e.read(A)===newA&&(await a.inspect()).phase==='complete');

   x=await setup();let n=0;
   a=x.create({editor:{...x.e,write:async(k,v)=>{if(++n===2)throw error('QuotaExceededError','second editor write');await x.e.write(k,v);}}});
   await reject(()=>a.start(request()),'QuotaExceededError');
   pass('19 interruption between editor keys',await snapshot(x.g)===after&&await x.e.read(A)===newA&&await x.e.read(B)===null);
   let repeated=0;a=x.create({editor:{...x.e,write:async(k,v)=>{if(k===A)repeated++;await x.e.write(k,v);}}});
   await a.resume();pass('20 resume skips already applied editor key',repeated===0&&await x.e.read(B)===newB&&(await x.g.read()).revision===2);

   x=await setup();a=x.create({editor:{...x.e,write:async(k,v)=>{await x.e.write(k,v);throw error('AbortError','after editor write');}}});
   await reject(()=>a.start(request()),'AbortError');
   pass('21 editor write completed before reported error',await x.e.read(A)===newA&&(await pending(x.j)).phase==='pending');
   a=x.create();await a.resume();pass('22 resume after editor acknowledgment loss',await x.e.read(B)===newB&&(await x.g.read()).revision===2);

   x=await setup();let journalWrites=0;
   a=x.create({journal:wrap(x.j,{write:(...args)=>{if(++journalWrites===2)throw error('AbortError','before completion marker');return x.j.write(...args);}})});
   await reject(()=>a.start(request()),'AbortError');
   pass('23 completion marker failure leaves verified targets and pending journal',await x.e.read(B)===newB&&await snapshot(x.g)===after&&(await pending(x.j)).phase==='pending');
   a=x.create();await a.resume();pass('24 completion retried without game rewrite',(await x.j.read()).revision===2&&(await x.g.read()).revision===2);

   x=await setup();a=x.create({journal:wrap(x.j,{write:async(...args)=>{const result=await x.j.write(...args);if(result.revision===2)throw error('AbortError','after completion marker');return result;}})});
   await reject(()=>a.start(request()),'AbortError');
   a=x.create();pass('25 lost completion acknowledgement is harmless',(await a.resume()).phase==='complete'&&(await x.g.read()).revision===2);

   x=await setup();a=x.create({game:wrap(x.g,{write:()=>{throw error('AbortError','stop before game');}})});
   await reject(()=>a.start(request()),'AbortError');await x.g.write(other,{expectedRevision:1});a=x.create();
   await reject(()=>a.resume(),'ConflictError');
   pass('26 unrelated game revision blocked without overwriting',await snapshot(x.g)===other&&await x.e.read(A)===oldA&&(await a.inspect()).phase==='pending');
   x=await setup();a=x.create({game:wrap(x.g,{write:()=>{throw error('AbortError','stop before game');}})});
   await reject(()=>a.start(request()),'AbortError');await x.g.write(before,{expectedRevision:1});a=x.create();
   await reject(()=>a.resume(),'ConflictError');pass('27 same old bytes at newer revision is a conflict',(await x.g.read()).revision===2&&await x.e.read(A)===oldA);
   x=await setup();a=x.create({game:wrap(x.g,{write:()=>{throw error('AbortError','stop before game');}})});
   await reject(()=>a.start(request()),'AbortError');await x.e.write(B,'{"external":true}');a=x.create();
   await reject(()=>a.resume(),'ConflictError');pass('28 editorial conflict detected before game mutation',await snapshot(x.g)===before&&await x.e.read(A)===oldA&&await x.e.read(B)==='{"external":true}');
   x=await setup();a=x.create({editor:{...x.e,write:async()=>{throw error('AbortError','stop after game');}}});
   await reject(()=>a.start(request()),'AbortError');await x.e.write(A,'{"external":true}');a=x.create();
   await reject(()=>a.resume(),'ConflictError');pass('29 editor conflict after game commit leaves recovery blocked',await snapshot(x.g)===after&&await x.e.read(A)==='{"external":true}'&&(await a.inspect()).phase==='pending');

   x=await setup();a=x.create();await a.start({id:'same',gameRaw:before,editorEntries:[{key:A,raw:oldA}]});
   pass('30 already identical targets do not rewrite game',(await x.g.read()).revision===1&&(await a.inspect()).phase==='complete');
   x=await setup();a=x.create();await a.start({id:'editor-only',editorEntries:[{key:A,raw:null},{key:C,raw:'{}'}]});
   pass('31 editorial-only restore supports removal without game write',await x.e.read(A)===null&&await x.e.read(C)==='{}'&&(await x.g.read()).revision===1);
   x=await setup({seed:false});a=x.create();await a.start({id:'new',gameRaw:after});
   pass('32 empty game initialized at revision one',(await x.g.read()).revision===1&&await snapshot(x.g)===after);

   x=await setup();a=x.create();
   await reject(()=>a.start({id:'bad',gameRaw:'{}'}),'DataError');
   await reject(()=>a.start({id:'bad',editorEntries:[{key:'unexpected',raw:'{}'}]}),'DataError');
   await reject(()=>a.start({id:'bad',editorEntries:[{key:A,raw:'{}'},{key:A,raw:'{}'}]}),'DataError');
   await reject(()=>a.start({id:'bad'}),'DataError');
   pass('33 validation and allowlist before any journal write',(await x.j.read()).revision===0&&await snapshot(x.g)===before);
   await x.j.write(JSON.stringify({schema:api.schema,id:'bad',phase:'pending',game:null,editor:[{key:'unexpected',before:null,after:'{}'}]}),{expectedRevision:0});
   await reject(()=>a.resume(),'DataError');pass('34 corrupt pending plan cannot mutate storage',await snapshot(x.g)===before&&await x.e.read(A)===oldA);

   x=await setup();let release,entered;const gate=new Promise(r=>release=r),waiting=new Promise(r=>entered=r);
   a=x.create({game:wrap(x.g,{write:async(...args)=>{entered();await gate;return x.g.write(...args);}})});
   const work=a.start(request());await waiting;
   await reject(()=>a.resume(),'BusyError');const b=x.create();await reject(()=>b.resume(),'BusyError');release();await work;
   pass('35 simultaneous start/resume refused across instances under lock',(await x.g.read()).revision===2&&(await a.inspect()).phase==='complete');
   x=await setup();a=x.create({exclusive:async()=>undefined});
   await reject(()=>a.start(request()),'BusyError');pass('36 missing lock callback fails closed',(await x.j.read()).revision===0&&await snapshot(x.g)===before);

   x=await setup();a=x.create({editor:{...x.e,write:async()=>{}}});
   await reject(()=>a.start(request()),'VerificationError');
   pass('37 readback mismatch does not mark completion',(await pending(x.j)).phase==='pending'&&await x.e.read(A)===oldA);
   await x.create().resume();pass('38 resume after verification mismatch succeeds',await x.e.read(B)===newB&&(await x.g.read()).revision===2);
   x=await setup();let releaseJournal,enteredJournal;const holdJournal=new Promise(r=>releaseJournal=r),waitJournal=new Promise(r=>enteredJournal=r);
   let firstRead=true;a=x.create({journal:wrap(x.j,{read:async()=>{if(firstRead){firstRead=false;enteredJournal();await holdJournal;}return x.j.read();}})});
   const input=request('immutable');const processing=a.start(input);await waitJournal;input.editorEntries[0].raw='{"injected":true}';input.editorEntries.push({key:C,raw:'{}'});releaseJournal();await processing;
   pass('39 caller cannot mutate validated plan during await',await x.e.read(A)===newA&&await x.e.read(C)===null);
   x=await setup();const badKeys=['miociv-v162-unified-pilot-local','miociv-v110-social-local'];
   for(const key of badKeys)await reject(async()=>x.create({allowedKeys:[key]}),'DataError');
   pass('40 original game source keys cannot be editorial targets',(await x.j.read()).revision===0);
   return checks;
  }finally{for(const b of resources)b.close?.();}
 }
 function memoryHarness(){
  const stores=new Map();let serial=0;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const makeBackend=async kind=>{
   const name=kind+'-'+(++serial),empty={revision:0,current:null,previous:null,metadata:null};stores.set(name,empty);
   return {read:async()=>clone(stores.get(name)),write:async(raw,{expectedRevision})=>{
    JSON.parse(raw);const old=stores.get(name);
    if(old.revision!==expectedRevision)throw error('StaleRevisionError','CAS mismatch');
    const revision=old.revision+1,current={revision,raw},next={revision,current,previous:old.current,metadata:{revision}};
    stores.set(name,next);return clone(next);
   },close(){}};
  };
  const makeEditor=async()=>{const map=new Map();return {read:k=>map.get(k)??null,write:(k,v)=>map.set(k,v),remove:k=>map.delete(k)};};
  const makeLock=()=>{let held=false;return async work=>{if(held)throw error('BusyError','Lock held');held=true;try{return await work();}finally{held=false;}};};
  return {makeBackend,makeEditor,makeLock};
 }
 const exports=Object.freeze({run,memoryHarness});
 root.MioCivRestoreJournalScenarios=exports;if(typeof module!=='undefined'&&module.exports)module.exports=exports;
})(globalThis);
