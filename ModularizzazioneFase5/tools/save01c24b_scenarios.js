/* Shared migration scenarios. Native backend in Chromium; controlled CAS double in Node. */
(function(root){
 const run=async ({migration,backendFactory,storage,edit,validate}) => {
 const {create,key,legacyKey}=migration;
 const results=[];const connections=[];let seq=0;
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 const pass=(name,condition)=>{assert(condition,name);results.push(name);};
 async function rejects(p,name){try{await p;}catch(e){assert(!name||e.name===name,`Expected ${name}, got ${e.name}: ${e.message}`);return e;}throw Error('Expected rejection '+name);}
 const game=(day,extra={})=>JSON.stringify({version:1,day,regions:{r1:{pop:40,food:30}},priorities:{},...extra},null,2)+'\n';
 const raw=game(644,{note:'è — 保存',pending:{kind:'registry-lab',eventId:'fixture'},unifiedCatalog:{events:[{id:'fixture',projectCategory:'technology',delivery:'decision',deferrable:true}]},eventLab:{ledger:{fixture:{status:'pending',key:'fixture@644'}}},suspendedTrials:[{kind:'registry-lab',eventId:'fixture',occurrenceKey:'fixture@644',ledgerId:'fixture',suspendedDay:644,pending:{eventId:'fixture',occurrenceKey:'fixture@644',ledgerId:'fixture'}}]});
 const newer=game(100),other=game(900);
 function db(name){const b=backendFactory({databaseName:name||`MioCiv-SAVE01C24b-Test-${++seq}`});connections.push(b);return b;}
 function legacy(primary=null,historical=null){storage.removeItem(key);storage.removeItem(legacyKey);if(primary!==null)storage.setItem(key,primary);if(historical!==null)storage.setItem(legacyKey,historical);const reads=[];return {reads,reader:k=>{reads.push(k);return storage.getItem(k);},unchanged:()=>storage.getItem(key)===primary&&storage.getItem(legacyKey)===historical};}
 const adapter=(b,l,opts={})=>create({backend:b,legacyReader:l.reader,validate,...opts});
 const wrapped=(b,overrides={})=>({read:()=>b.read(),write:(...a)=>b.write(...a),...overrides});
 const nativeEdit=edit;
 try{
  let b=db(),l=legacy(raw,other),a=adapter(b,l);
  pass('01 exact primary migration including whitespace, Unicode and project ledger',await a.read(key)===raw&&(await b.read()).current.raw===raw);
  pass('02 current key precedes historical; localStorage unchanged',l.reads.join()===key&&l.unchanged());
  pass('03 migration revision 1; no previous snapshot; original export',a.status().revision===1&&(await b.read()).previous===null&&a.original().raw===raw);
  pass('04 historical key hidden after authoritative selection',await a.read(legacyKey)===null&&l.reads.length===1);
  await a.write(key,raw);pass('05 identical verified payload does not increment revision',(await b.read()).revision===1);
  await a.write(key,newer);let s=await b.read();pass('06 ordinary CAS commit retains exact previous',s.revision===2&&s.current.raw===newer&&s.previous.raw===raw&&a.status().revision===2);
  a=adapter(b,l);pass('07 fresh adapter chooses lower-day authoritative IDB',await a.read(key)===newer&&l.reads.length===1&&l.unchanged());
  b=db();l=legacy(null,raw);a=adapter(b,l);pass('08 historical fallback only if current absent',await a.read(key)===raw&&l.reads.join()===`${key},${legacyKey}`&&l.unchanged());
  b=db();l=legacy();a=adapter(b,l);pass('09 both sources absent: verified empty, no write',await a.read(key)===null&&(await b.read()).revision===0&&a.status().source==='empty');
  pass('10 absent legacy is not a second migration',await a.read(legacyKey)===null&&l.reads.length===2);await a.write(key,newer);pass('11 first new world uses revision zero',(await b.read()).revision===1&&l.unchanged());
  b=db();l=legacy('{bad',raw);a=adapter(b,l);await rejects(a.read(key),'SyntaxError');pass('12 corrupt primary refuses historical fallback',l.reads.join()===key&&(await b.read()).revision===0&&a.original().raw==='{bad'&&a.status().blocked);
  b=db();l=legacy(JSON.stringify({version:1,day:644}),raw);a=adapter(b,l);await rejects(a.read(key),'DataError');pass('13 canonical game validator rejects malformed state',l.reads.length===1&&(await b.read()).revision===0);
  b=db();l=legacy(null,'{}');a=adapter(b,l);await rejects(a.read(key),'DataError');pass('14 invalid historical source retained exactly',a.original().raw==='{}'&&(await b.read()).revision===0);
  b=db();l=legacy(raw);a=adapter(wrapped(b,{read:async()=>{throw new DOMException('denied','SecurityError');}}),l);await rejects(a.read(key),'SecurityError');pass('15 inaccessible IDB never consults legacy',l.reads.length===0&&l.unchanged());
  b=db();l=legacy(raw);a=adapter(b,l,{legacyReader:()=>{throw new DOMException('denied','SecurityError');}});await rejects(a.read(key),'SecurityError');pass('16 inaccessible localStorage is not absence',(await b.read()).revision===0&&l.unchanged());
  b=db();l=legacy(raw);a=adapter(b,l,{requireExisting:true});await rejects(a.read(key),'DataError');pass('17 expected authoritative DB missing: no remigration',l.reads.length===0&&(await b.read()).revision===0);
  b=db();l=legacy(raw);let fail=true;a=adapter(wrapped(b,{write:(v,o)=>{if(fail)throw new DOMException('quota fixture','QuotaExceededError');return b.write(v,o);}}),l);
  await rejects(a.read(key),'QuotaExceededError');pass('18 failed migration preserves original and empty DB',a.original().raw===raw&&(await b.read()).revision===0&&l.unchanged());fail=false;pass('19 explicit retry after pre-commit failure writes once',await a.read(key)===raw&&(await b.read()).revision===1);
  b=db();l=legacy(raw,other);a=adapter(wrapped(b,{write:()=>{throw new DOMException('quota fixture','QuotaExceededError');}}),l);await rejects(a.read(key),'QuotaExceededError');storage.removeItem(key);await rejects(a.read(key),'DataError');pass('20 observed source disappearance cannot select legacy',a.original().raw===raw&&(await b.read()).revision===0);
  b=db();l=legacy(raw);let reads=0,writes=0;a=adapter(wrapped(b,{read:()=>{if(++reads===2)throw new DOMException('verification interrupted','AbortError');return b.read();},write:(...args)=>{writes++;return b.write(...args);}}),l);await rejects(a.read(key),'AbortError');pass('21 post-commit verification failure retains receipt',a.status().uncertain&&(await b.read()).revision===1&&l.unchanged());pass('22 retry reconciles committed migration, no duplicate write',await a.read(key)===raw&&writes===1&&a.status().revision===1);
  b=db();l=legacy(raw);a=adapter(b,l);await a.read(key);const b2=db(b.status().databaseName);const a2=adapter(b2,l);await a2.read(key);await a2.write(key,newer);await rejects(a.write(key,other),'StaleRevisionError');pass('23 stale writer cannot overwrite newer revision',a.status().blocked&&(await b.read()).current.raw===newer&&a.status().revision===1);await rejects(a.read(key),'StaleRevisionError');pass('24 stale adapter requires explicit reopen',a.status().revision===1);
  b=db();l=legacy(raw);a=adapter(b,l);await a.read(key);await b.write(newer,{expectedRevision:1});await rejects(a.read(key),'StaleRevisionError');pass('25 read does not silently adopt newer revision',a.status().revision===1&&a.status().blocked);
  b=db();l=legacy(raw);a=adapter(b,l);await a.read(key);await nativeEdit(b,store=>store.clear());await rejects(a.read(key),'StaleRevisionError');pass('26 observed database disappearance blocks, no legacy reread',l.reads.length===1&&a.status().blocked);
  b=db();l=legacy(raw);await b.write(newer,{expectedRevision:0});await nativeEdit(b,store=>store.put({revision:99},'metadata'));a=adapter(b,l);await rejects(a.read(key),'DataError');pass('27 inconsistent metadata blocks, no legacy fallback',l.reads.length===0&&l.unchanged());
  b=db();l=legacy(raw);await b.write('{}',{expectedRevision:0});a=adapter(b,l);await rejects(a.read(key),'DataError');pass('28 valid JSON with invalid game in IDB remains exportable',a.original().raw==='{}'&&l.reads.length===0&&a.status().blocked);
  b=db();l=legacy(raw);await b.write(newer,{expectedRevision:0});await nativeEdit(b,store=>store.put({raw:'{bad',revision:1},'current'));a=adapter(b,l);await rejects(a.read(key),'SyntaxError');pass('29 corrupt persisted snapshot never falls back',l.reads.length===0&&a.status().blocked);
  b=db();l=legacy(raw);const c=db(b.status().databaseName);let arrivals=0,release;const barrier=new Promise(r=>release=r);const shared={reader:async k=>{const v=l.reader(k);if(++arrivals===2)release();await barrier;return v;}};a=adapter(b,shared);const ac=adapter(c,shared);const race=await Promise.allSettled([a.read(key),ac.read(key)]);pass('30 concurrent migrations: exactly one success',race.filter(x=>x.status==='fulfilled').length===1&&race.filter(x=>x.status==='rejected'&&x.reason.name==='StaleRevisionError').length===1);pass('31 concurrent migration commits revision one only',(await b.read()).revision===1&&(await b.read()).current.raw===raw&&l.unchanged());
  b=db();l=legacy(raw);let unblock;const gate=new Promise(r=>unblock=r);a=adapter(wrapped(b,{read:async()=>{await gate;return b.read();}}),l);const loading=a.read(key);await rejects(a.read(key),'BusyError');await rejects(a.write(key,other),'BusyError');unblock();await loading;pass('32 concurrent calls on one adapter rejected',a.status().revision===1&&!a.status().busy);
  b=db();l=legacy(raw);a=adapter(b,l);await rejects(a.read(legacyKey),'InvalidStateError');await rejects(a.write(key,newer),'InvalidStateError');await rejects(a.read('editor'),'DataError');await a.read(key);await rejects(a.write(legacyKey,newer),'DataError');await rejects(a.write(key,'{}'),'DataError');pass('33 invalid ingress cannot write',(await b.read()).revision===1&&l.unchanged());
  b=db();l=legacy(raw);let abort=true;a=adapter(wrapped(b,{write:(v,o)=>{const ctl=new AbortController();if(abort)ctl.abort();return b.write(v,{...o,signal:ctl.signal});}}),l);await rejects(a.read(key),'AbortError');pass('34 abort before commit leaves source and revision zero',(await b.read()).revision===0&&l.unchanged());abort=false;await a.read(key);pass('35 retry after abort succeeds',(await b.read()).revision===1);
  b=db();l=legacy(raw);let glitch=false;reads=0;writes=0;a=adapter(wrapped(b,{read:()=>{if(glitch){glitch=false;throw new DOMException('verification interrupted','AbortError');}return b.read();},write:async(...args)=>{writes++;const r=await b.write(...args);if(writes===2)glitch=true;return r;}}),l);await a.read(key);await rejects(a.write(key,newer),'AbortError');await a.write(key,newer);pass('36 post-commit ordinary retry verifies without second write',writes===2&&(await b.read()).revision===2&&a.status().revision===2);
  b=db();l=legacy(raw);a=adapter(b,l);await a.read(key);for(let i=0;i<15;i++)await rejects(a.read('invalid'),'DataError');pass('37 diagnostics bounded, payload not included',a.status().diagnostics.length===12&&!JSON.stringify(a.status()).includes('保存'));
  b=db();l=legacy(raw);let interrupt=false;a=adapter(wrapped(b,{read:()=>{if(interrupt){interrupt=false;throw new DOMException('verification interrupted','AbortError');}return b.read();},write:async(...args)=>{const r=await b.write(...args);if(r.revision===2)interrupt=true;return r;}}),l);await a.read(key);await rejects(a.write(key,newer),'AbortError');await rejects(a.write(key,other),'DataError');pass('38 uncertain commit refuses a different retry payload',(await b.read()).revision===2&&(await b.read()).current.raw===newer&&a.status().blocked);
  b=db();l=legacy(raw);a=adapter(wrapped(b,{write:async(...args)=>{const r=await b.write(...args);return {...r,current:{...r.current,raw:other}};}}),l);await rejects(a.read(key),'DataError');pass('39 mismatching write receipt blocks and preserves source',(await b.read()).current.raw===raw&&a.status().blocked&&a.status().uncertain&&l.unchanged());
  b=db();l=legacy(raw);a=adapter(b,l,{legacyReader:()=>undefined});await rejects(a.read(key),'DataError');pass('40 undefined storage response is not an empty source',(await b.read()).revision===0);
  // Seed a named test database for a real page reload and reinitialization.
  b=db('MioCiv-SAVE01C24b-Reload');l=legacy(raw);a=adapter(b,l);await a.read(key);await a.write(key,newer);pass('41 seed reload retains old local source',l.unchanged());
  return results;
 }finally{for(const b of connections)b.close();}
};
 const reopen=async ({migration,backendFactory,storage,validate}) => {
 const b=backendFactory({databaseName:'MioCiv-SAVE01C24b-Reload'});
 let calls=0;try{const a=migration.create({backend:b,legacyReader:k=>{calls++;return storage.getItem(k);},validate,requireExisting:true});
 const raw=await a.read();if(JSON.parse(raw).day!==100||a.status().revision!==2||calls!==0||JSON.parse(storage.getItem(migration.key)).day!==644)throw Error('Reload authority mismatch');return '42 reopen: existing revision authoritative, source preserved';}finally{b.close();}
};
 const managerChecks=async ({migration,backendFactory,storage,validate,manager,operations})=>{
  const key=migration.key,legacy=migration.legacyKey,checks=[];
  const assert=(label,ok)=>{if(!ok)throw Error(label);checks.push(label);};
  const initial={version:1,day:644,regions:{r1:{pop:40}},priorities:{},speed:0};
  const original=JSON.stringify(initial,null,2)+'\n';
  storage.setItem(key,original);storage.removeItem(legacy);
  const b=backendFactory({databaseName:'MioCiv-SAVE01C24b-Manager'});let fail=false,live=null,reads=0;
  const backend={read:()=>b.read(),write:(v,o)=>{if(fail)throw Object.assign(Error('quota fixture'),{name:'QuotaExceededError'});return b.write(v,o);}};
  const adapter=migration.create({backend,legacyReader:k=>{reads++;return storage.getItem(k);},validate});
  try{
   manager.useAsyncAdapter(adapter);manager.connect(()=>live,v=>{live=v;},()=>{},x=>x);
   const loaded=await manager.readAsync(validate);live=loaded.state;
   assert('M1 real SaveManager readAsync migrates exact original',loaded.kind==='valid'&&loaded.raw===original&&adapter.status().revision===1&&reads===1);
   assert('M2 historical readRawAsync cannot reimport old state',await manager.readRawAsync(legacy)===null&&reads===1);
   const next={...live,day:645};assert('M3 real commitAsync verifies revision two',await manager.commitAsync(next,'manager-test')===true&&(await b.read()).revision===2);live=next;
   fail=true;const candidate={...live,day:646};const saved=await manager.commitAsync(candidate,'manager-test');
   assert('M4 failed real commit retains candidate and previous revision',saved===false&&manager.status().blocked&&manager.emergency().raw===JSON.stringify(candidate)&&(await b.read()).revision===2);
   fail=false;const retried=await manager.retryAsync();assert('M5 real retryAsync publishes candidate exactly once',retried===true&&live.day===646&&(await b.read()).revision===3&&!manager.status().blocked);
   await b.write(JSON.stringify({...live,day:647}),{expectedRevision:3});const stale=await manager.commitAsync({...live,day:648},'manager-stale');const retry=await manager.retryAsync();
   assert('M6 stale commit and retry blocked; original and newer state unchanged',stale===false&&retry===false&&manager.status().blocked&&adapter.status().revision===3&&JSON.parse((await b.read()).current.raw).day===647&&storage.getItem(key)===original&&!operations.status().busy);
   return checks;
  }finally{b.close();}
 };
 const api=Object.freeze({run,reopen,managerChecks});
 root.MioCivMigrationScenarios=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
