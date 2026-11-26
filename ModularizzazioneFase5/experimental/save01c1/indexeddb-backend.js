/* Backend nativo SAVE-01C.1, riutilizzato dalla shell autorevole SAVE-01C.2.6.
 * Il JSON resta una stringa integra; revisioni e copia precedente sono sidecar IDB.
 * Tutti i proprietari del database vivono nella shell, mai nelle iframe.
 */
(function(root){
 'use strict';
 const labDatabase='MioCiv-SAVE01C1-Collaudo',storeName='snapshots';
 let instance=0;
 const bytes=raw=>typeof raw==='string'?new TextEncoder().encode(raw).length:null;
 function named(name,message){const error=new Error(message);error.name=name;return error;}
 function category(error){
  if(error.name==='QuotaExceededError')return 'quota';
  if(['SecurityError','NotAllowedError'].includes(error.name))return 'access';
  if(error.name==='BlockedError')return 'blocked';
  if(error.name==='StaleRevisionError')return 'revision';
  if(error.name==='AbortError')return 'abort';
  if(error.name==='SyntaxError'||error.name==='TypeError')return 'serialization';
  if(error.name==='DataError')return 'validation';
  return 'storage';
 }
 function create({databaseName=labDatabase,version=1,openTimeoutMs=5000,factory=null}={}){
  if(root.top!==root)throw named('SecurityError','Il backend deve essere creato dalla shell principale.');
  if(typeof databaseName!=='string'||!databaseName.startsWith('MioCiv-')||databaseName.length>128)
   throw new TypeError('Nome database Mio Civ non valido');
  if(!Number.isSafeInteger(version)||version<1||!Number.isFinite(openTimeoutMs)||openTimeoutMs<1)
   throw new TypeError('Versione o attesa di apertura non valida');
  const writerId='shell-'+Date.now()+'-'+(++instance),active=new Set();
  let db=null,opening=null,cancelOpen=null,generation=0,openState='closed',lastWrite='none',observedRevision=0,lastDay=null,diagnostics=[];
  function record(error,operation,raw=null,day=null){
   diagnostics.push({name:error.name||'Error',message:String(error.message||error),category:category(error),
    operation,day,lastPersistedDay:lastDay,payloadBytes:bytes(raw),lastWrite:operation==='write'||operation==='recover'?'failed':lastWrite});
   if(diagnostics.length>12)diagnostics.shift();
   if(operation==='write'||operation==='recover')lastWrite='failed';
   return error;
  }
  function status(){return {backend:'indexedDB',databaseName,version,openState,blocked:openState==='blocked',
   revision:observedRevision,lastPersistedDay:lastDay,lastWrite,activeTransactions:active.size,
   diagnostics:diagnostics.map(x=>({...x}))};}
  function open(){
   if(db)return Promise.resolve(db);
   if(opening)return opening;
   const token=++generation;
   openState='opening';
   const promise=new Promise((resolve,reject)=>{
    let settled=false,request,timer;
    function rejectOpen(error,state='error'){
     if(settled)return;settled=true;clearTimeout(timer);
     if(token===generation){openState=state;cancelOpen=null;}
     reject(record(error,'open'));
    }
    cancelOpen=()=>rejectOpen(named('AbortError','Apertura annullata.'),'closed');
    try{
     const api=factory||root.indexedDB;
     if(!api)throw named('NotSupportedError','IndexedDB non disponibile in questo browser.');
     request=api.open(databaseName,version);
     request.onblocked=()=>rejectOpen(named('BlockedError','Apertura bloccata: chiudi le altre pagine che mantengono aperto questo database.'),'blocked');
     request.onupgradeneeded=()=>{
      // Una richiesta già rifiutata non deve aggiornare il database in ritardo.
      if(settled||token!==generation){request.transaction.abort();return;}
      try{if(!request.result.objectStoreNames.contains(storeName))request.result.createObjectStore(storeName);}
      catch(error){rejectOpen(error);request.transaction.abort();}
     };
     request.onerror=()=>rejectOpen(request.error||named('UnknownError','Apertura IndexedDB fallita.'));
     request.onsuccess=()=>{
      const connection=request.result;
      if(settled||token!==generation){connection.close();return;}
      if(!connection.objectStoreNames.contains(storeName)){connection.close();rejectOpen(named('DataError','Archivio Mio Civ privo dello store previsto.'));return;}
      db=connection;openState='open';settled=true;cancelOpen=null;clearTimeout(timer);
      connection.onversionchange=()=>{connection.close();if(db===connection){db=null;openState='closed';}};
      connection.onclose=()=>{if(db===connection){db=null;openState='error';record(named('AbortError','Connessione IndexedDB chiusa dal browser.'),'connection');}};
      resolve(connection);
     };
     timer=setTimeout(()=>rejectOpen(named('TimeoutError','Il browser non ha completato l’apertura del database.')),openTimeoutMs);
    }catch(error){rejectOpen(error);}
   });
   opening=promise;
   const clear=()=>{if(opening===promise)opening=null;};
   promise.then(clear,clear);
   return promise;
  }
  function revisionOf(meta,current){
   if(meta===undefined&&current===undefined)return 0;
   if(!meta||!Number.isSafeInteger(meta.revision)||meta.revision<1||!current||current.revision!==meta.revision)
    throw named('DataError','Revisioni dello stato e dei metadati non coerenti.');
   return meta.revision;
  }
  function validateSnapshot(snapshot){
   if(!snapshot||typeof snapshot.raw!=='string'||!Number.isSafeInteger(snapshot.revision)||snapshot.revision<1)
    throw named('DataError','Snapshot non valido.');
   JSON.parse(snapshot.raw);
  }
  async function read(validate=true){
   let connection;
   try{connection=await open();}catch(error){throw record(error,'read');}
   return new Promise((resolve,reject)=>{
    let tx,originalError=null,rows={};
    try{
     tx=connection.transaction(storeName,'readonly');active.add(tx);
     const store=tx.objectStore(storeName);
     for(const key of ['current','previous','metadata']){
      const request=store.get(key);request.onsuccess=()=>{rows[key]=request.result;};
      request.onerror=()=>{originalError=originalError||request.error;};
     }
     tx.oncomplete=()=>{
      active.delete(tx);
      try{
       if(!validate){resolve({current:rows.current||null,previous:rows.previous||null,metadata:rows.metadata||null});return;}
       const revision=revisionOf(rows.metadata,rows.current);
       if(rows.current)validateSnapshot(rows.current);
       if(rows.previous){validateSnapshot(rows.previous);if(rows.previous.revision>=revision)throw named('DataError','Copia precedente non coerente.');}
       if(!revision&&rows.previous)throw named('DataError','Copia precedente senza stato corrente.');
       observedRevision=revision;lastDay=rows.metadata?.lastPersistedDay??null;
       resolve({revision,current:rows.current||null,previous:rows.previous||null,metadata:rows.metadata||null});
      }catch(error){reject(record(error,'read'));}
     };
     tx.onerror=()=>{originalError=originalError||tx.error;};
     tx.onabort=()=>{active.delete(tx);reject(record(originalError||tx.error||named('AbortError','Lettura interrotta.'),'read'));};
    }catch(error){if(tx){active.delete(tx);try{tx.abort();}catch(_){}}reject(record(error,'read'));}
   });
  }
  async function mutate(operation,raw,{expectedRevision,signal,repairCurrent=false}={}){
   let parsed=null;
   try{
    if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw new TypeError('expectedRevision obbligatoria e non negativa');
    if(signal?.aborted)throw named('AbortError','Scrittura annullata prima della transazione.');
    if(operation==='write'){if(typeof raw!=='string')throw new TypeError('Il backend accetta solo JSON già serializzato');parsed=JSON.parse(raw);}
   }catch(error){throw record(error,operation,raw);}
   let connection;
   try{connection=await open();}catch(error){throw record(error,operation,raw,parsed?.day??null);}
   return new Promise((resolve,reject)=>{
    let tx,originalError=null,result=null,settled=false;
    let day=parsed&&Number.isFinite(parsed.day)?parsed.day:null;
    const cancel=()=>{originalError=originalError||named('AbortError','Scrittura interrotta: transazione annullata.');try{tx.abort();}catch(_){}};
    function finish(error){
     if(settled)return;settled=true;active.delete(tx);signal?.removeEventListener('abort',cancel);
     if(error){reject(record(error,operation,raw,day));return;}
     observedRevision=result.revision;lastDay=result.metadata.lastPersistedDay;lastWrite='verified';resolve(result);
    }
    try{
     if(signal?.aborted)throw named('AbortError','Scrittura annullata prima della transazione.');
     tx=connection.transaction(storeName,'readwrite');active.add(tx);lastWrite='pending';
     signal?.addEventListener('abort',cancel,{once:true});
     tx.onabort=()=>finish(originalError||tx.error||named('AbortError','Transazione di scrittura annullata.'));
     tx.onerror=()=>{originalError=originalError||tx.error;};
     // Solo oncomplete conferma il commit; il successo di put NON basta.
     tx.oncomplete=()=>finish(null);
     const store=tx.objectStore(storeName),rows={};let loaded=0;
     for(const key of ['current','previous','metadata']){
      const request=store.get(key);
      request.onerror=()=>{originalError=originalError||request.error;};
      request.onsuccess=()=>{
       rows[key]=request.result;if(++loaded!==3)return;
       try{
        const revision=revisionOf(rows.metadata,rows.current);
        if(!revision&&rows.previous)throw named('DataError','Copia precedente senza stato corrente.');
        if(revision!==expectedRevision)throw named('StaleRevisionError','Revisione obsoleta: attesa '+expectedRevision+', presente '+revision+'. Rileggi lo stato prima di scrivere.');
        if(revision===Number.MAX_SAFE_INTEGER)throw named('DataError','Limite delle revisioni raggiunto.');
        if(operation==='recover'){
         if(!rows.previous)throw named('NotFoundError','Nessuna copia precedente da recuperare.');
         validateSnapshot(rows.previous);
         if(rows.previous.revision>=revision)throw named('DataError','Revisione della copia precedente non valida.');
         raw=rows.previous.raw;parsed=JSON.parse(raw);
         day=parsed&&Number.isFinite(parsed.day)?parsed.day:null;
        }else if(rows.current&&!repairCurrent)validateSnapshot(rows.current);
        const nextDay=parsed&&Number.isFinite(parsed.day)?parsed.day:null;
        const current={raw,revision:revision+1,day:nextDay,payloadBytes:bytes(raw),savedAt:new Date().toISOString()};
        const metadata={revision:current.revision,lastPersistedDay:nextDay,payloadBytes:current.payloadBytes,
         updatedAt:current.savedAt,writerId,...(operation==='recover'?{recoveredFromRevision:rows.previous.revision}:{})};
        // In recupero preserva la vecchia copia valida se il corrente è corrotto.
        let previous=rows.current;
        if(operation==='recover'||repairCurrent)try{validateSnapshot(previous);}catch(_){previous=rows.previous;try{if(previous)validateSnapshot(previous);}catch(_){previous=null;}}
        if(previous){const p=store.put(previous,'previous');p.onerror=()=>{originalError=originalError||p.error;};}else if(repairCurrent){const p=store.delete('previous');p.onerror=()=>{originalError=originalError||p.error;};}
        for(const [key,value] of [['current',current],['metadata',metadata]]){
         const p=store.put(value,key);p.onerror=()=>{originalError=originalError||p.error;};
        }
        result={revision:current.revision,current,previous:previous||null,metadata};
       }catch(error){originalError=error;tx.abort();}
      };
     }
    }catch(error){originalError=error;if(tx)try{tx.abort();}catch(_){}finish(error);}
   });
  }
  function close(){
   ++generation;cancelOpen?.();cancelOpen=null;opening=null;
   for(const tx of active)try{tx.abort();}catch(_){}
   if(db)db.close();db=null;openState='closed';
  }
  return Object.freeze({open,read,inspect:()=>read(false),write:(raw,options)=>mutate('write',raw,options),
   recover:options=>mutate('recover',null,options),close,status});
 }
 root.MioCivIndexedDBBackend=Object.freeze({create,labDatabase,category});
})(globalThis);
