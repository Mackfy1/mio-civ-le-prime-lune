/* Adattatore revisionato SAVE-01C.2.4b, integrato nella shell da SAVE-01C.2.6. */
(function(root){
 'use strict';
 const key='miociv-v162-unified-pilot-local',legacyKey='miociv-v110-social-local';
 const error=(name,message)=>Object.assign(new Error(message),{name});
 function create({backend,legacyReader,validate,requireExisting=false}={}){
  if(!backend||typeof backend.read!=='function'||typeof backend.write!=='function'||typeof legacyReader!=='function'||typeof validate!=='function')throw new TypeError('Backend, legacyReader and validator required');
  let initialized=false,revision=null,raw=null,source=null,original=null,receipt=null,observed=false,busy=false,blocked=false;
  const diagnostics=[];
  function check(value){if(typeof value!=='string')throw error('DataError','Snapshot must be a JSON string');const state=JSON.parse(value);let result;try{result=validate(state);}catch(cause){throw Object.assign(error('DataError',String(cause.message||cause)),{cause});}if(result===false||result&&typeof result.then==='function')throw error('DataError','Synchronous game validation required');return value;}
  function snapshot(s){
   if(!s||!Number.isSafeInteger(s.revision)||s.revision<0)throw error('DataError','Invalid revision');
   if(s.revision===0){if(s.current!==null||s.previous!==null||s.metadata!==null)throw error('DataError','Non-empty revision zero');return s;}
   observed=true;
   if(s.current?.revision!==s.revision||s.metadata?.revision!==s.revision||typeof s.current.raw!=='string')throw error('DataError','Inconsistent revision or payload');
   return s;
  }
  async function readDB(){const s=await backend.read();if(s?.revision>0){observed=true;if(!initialized&&!original&&typeof s.current?.raw==='string')original={source:'indexeddb',raw:s.current.raw};}return snapshot(s);}
  function same(s,rev,value){if(s.revision!==rev)throw error('StaleRevisionError','Unexpected revision: '+s.revision+' (expected '+rev+')');if((s.current?.raw??null)!==value)throw error('DataError','Snapshot verification mismatch');}
  function publish(s,kind){revision=s.revision;raw=s.current?.raw??null;source=kind;initialized=true;receipt=null;}
  function status(){return Object.freeze({initialized,revision,source,busy,blocked,uncertain:!!receipt,observed,diagnostics:diagnostics.map(x=>({...x}))});}
  function remember(e,operation){diagnostics.push({operation,name:e.name||'Error',message:String(e.message||e)});if(diagnostics.length>12)diagnostics.shift();}
  async function exclusive(operation,work){if(busy)throw error('BusyError','Migration adapter already occupied');busy=true;try{return await work();}catch(e){remember(e,operation);throw e;}finally{busy=false;}}
  async function verifyReceipt(){const s=await readDB();same(s,receipt.revision,receipt.raw);publish(s,receipt.source);return raw;}
  async function commit(value,kind){
   const expected=revision??0;
   const result=await backend.write(value,{expectedRevision:expected});
   // A resolved write is durable. Do not issue another write if verification fails.
   observed=true;receipt={revision:expected+1,raw:value,source:kind};
   same(snapshot(result),receipt.revision,value);
   return verifyReceipt();
  }
  async function initialize(){
   if(initialized)return raw;
   if(receipt)return verifyReceipt();
   const s=await readDB();
   if(s.revision>0){original={source:'indexeddb',raw:s.current.raw};check(s.current.raw);publish(s,'indexeddb');return raw;}
   if(observed||requireExisting)throw error('DataError','Expected authoritative database is missing');
   // Only a verified empty database can consult the legacy source. It is read-only.
   let value=await legacyReader(key),kind='localStorage';
   if(value===null){value=await legacyReader(legacyKey);kind='legacy';}
   if(original&&(original.source!==kind||original.raw!==value))throw error('DataError','Previously observed legacy source changed or disappeared');
   if(value===null){publish(s,'empty');return null;}
   original={source:kind,raw:value};check(value);
   // Do not reserialize or normalize the original JSON.
   return commit(value,kind);
  }
  function checkKey(k){if(k!==key&&k!==legacyKey)throw error('DataError','Unsupported game storage key');}
  function assertUnblocked(){if(blocked)throw error('StaleRevisionError','Explicit reload/recovery required');}
  function read(k=key){return exclusive('read',async()=>{
   checkKey(k);assertUnblocked();
   if(k===legacyKey&&!initialized)throw error('InvalidStateError','Read the active game key first');
   try{
    if(!initialized){await initialize();}
    else if(receipt){await verifyReceipt();}
    else {const s=await readDB();same(s,revision,raw);}
    // The historical key must not re-enter loadAsync after authoritative selection.
    return k===legacyKey?null:raw;
   }catch(e){if(e.name==='StaleRevisionError'||e.name==='DataError'||e.name==='SyntaxError')blocked=true;throw e;}
  });}
  function write(k,value){return exclusive('write',async()=>{
   if(k!==key)throw error('DataError','Only the active game key is writable');assertUnblocked();
   if(!initialized)throw error('InvalidStateError','Read the authoritative snapshot first');
   check(value);
   try{
    if(receipt){if(value!==receipt.raw)throw error('DataError','Uncertain commit: explicit recovery required for a different payload');await verifyReceipt();return;}
    if(value===raw){same(await readDB(),revision,raw);return;}
    await commit(value,'indexeddb');
   }catch(e){if(e.name==='StaleRevisionError'||e.name==='DataError'||e.name==='SyntaxError')blocked=true;throw e;}
  });}
  return Object.freeze({read,write,status,original:()=>original?Object.freeze({...original}):null});
 }
 const api=Object.freeze({create,key,legacyKey});
 root.MioCivMigration=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
