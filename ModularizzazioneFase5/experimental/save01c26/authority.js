/* SAVE-01C.2.6: raccordo dei componenti certificati; unico DB della partita. */
(function(root){
 'use strict';
 const databaseName='MioCiv-Game-State',markerKey='miociv.authoritative.indexeddb/1.0';
 const named=(name,message)=>Object.assign(new Error(message),{name});
 function create({backend=root.MioCivIndexedDBBackend.create({databaseName}),storage=root.localStorage,validate}={}){
  let adapter=null,prepared=false,rawOriginal=null,marker=null,legacyDivergence=false,hasState=false,legacyChecked=false;
  const key=root.MioCivMigration.key;
  function readMarker(){const raw=storage.getItem(markerKey);if(raw===null)return null;const m=JSON.parse(raw);if(m.schema!=='miociv-authority/1.0'||m.databaseName!==databaseName)throw named('DataError','Ricevuta di transizione non valida');return m;}
  async function digest(raw){return [...new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(n=>n.toString(16).padStart(2,'0')).join('');}
  async function prepare(){
   if(prepared)return;
   marker=readMarker();await backend.open();
   const inspected=await backend.inspect();hasState=!!(inspected.current||inspected.metadata);rawOriginal=typeof inspected.current?.raw==='string'?inspected.current.raw:null;
   if(marker&&!inspected.current&&!inspected.metadata)throw named('DataError','Database autorevole assente dopo la transizione: nessuna nuova partita creata');
   adapter=root.MioCivMigration.create({backend,legacyReader:k=>storage.getItem(k),validate,requireExisting:!!marker});prepared=true;
  }
  async function receipt(){
   const state=adapter.status();if(state.revision===0)return;hasState=true;
   if(!marker){
    const original=adapter.original();
    const value={schema:'miociv-authority/1.0',databaseName,source:original?.source||'indexeddb',legacyHash:original&&original.source!=='indexeddb'?await digest(original.raw):null};
    const raw=JSON.stringify(value);storage.setItem(markerKey,raw);if(storage.getItem(markerKey)!==raw)throw named('SecurityError','Ricevuta di transizione non verificata');marker=value;
   }
   if(marker.legacyHash&&!legacyChecked){legacyChecked=true;const old=storage.getItem(marker.source==='legacy'?root.MioCivMigration.legacyKey:key);legacyDivergence=old===null||await digest(old)!==marker.legacyHash;}
  }
  async function read(k=key){await prepare();try{const raw=await adapter.read(k);if(k===key){rawOriginal=raw;await receipt();}return raw;}catch(error){if(rawOriginal===null&&typeof adapter.original()?.raw==='string')rawOriginal=adapter.original().raw;if(rawOriginal!==null)error.authoritativeRaw=rawOriginal;throw error;}}
  async function write(k,raw){await prepare();await adapter.write(k,raw);rawOriginal=raw;await receipt();}
  function status(){return {backend:'indexedDB',databaseName,prepared,hasState,migrated:!!marker,legacyDivergence,originalSource:adapter?.original()?.source||null,session:adapter?.status()||null,storage:backend.status()};}
  function restoreBackend(){let writtenRevision=null;return {read:async()=>{const s=await backend.inspect();if(!s.current&&!s.metadata)return {revision:0,current:null,previous:null,metadata:null};if(!Number.isSafeInteger(s.metadata?.revision)||s.metadata.revision<1||s.current?.revision!==s.metadata.revision||typeof s.current.raw!=='string')throw named('DataError','Revisione autorevole non valida: ripristino non applicato');if(adapter?.status().initialized&&(writtenRevision??adapter.status().revision)!==s.metadata.revision)throw named('StaleRevisionError','Sessione obsoleta: riapri i dati autorevoli prima del ripristino');return {...s,revision:s.metadata.revision};},write:async(raw,options)=>{const result=await backend.write(raw,{...options,repairCurrent:true});writtenRevision=result.revision;return result;},status:backend.status};}
  async function exportSnapshot(which){const inspected=await backend.inspect();if(typeof inspected[which]?.raw!=='string')throw named('NotFoundError','Nessun documento IndexedDB esportabile: '+which);return inspected[which].raw;}
  const exportPersisted=()=>exportSnapshot('current'),exportPrevious=()=>exportSnapshot('previous');
  async function recoverPrevious(){await prepare();const snapshot=await backend.inspect();const expectedRevision=snapshot.metadata?.revision;if(adapter?.status().initialized&&adapter.status().revision!==expectedRevision)throw named('StaleRevisionError','Sessione obsoleta: riapri prima del recupero');if(!Number.isSafeInteger(expectedRevision)||expectedRevision<1)throw named('DataError','Revisione non recuperabile automaticamente');await backend.recover({expectedRevision});return true;}
  return Object.freeze({prepare,read,write,status,restoreBackend,exportPersisted,exportPrevious,recoverPrevious,
   original:()=>rawOriginal,hasReceipt:()=>!!marker,close:backend.close,databaseName,markerKey});
 }
 root.MioCivAuthority=Object.freeze({create,databaseName,markerKey});
})(globalThis);
