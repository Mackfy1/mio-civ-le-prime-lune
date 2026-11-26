/* SAVE-01C.2.5b: runtime del journal durevole: raw pre-transizione / IDB revisioned autorevole.
 * Il journal e la partita autorevole usano database IndexedDB separati.
 * The journal's exclusive Web Lock is shared with ordinary async game commits.
 */
(function(root){
 'use strict';
 const databaseName='MioCiv-SAVE01C25-RestoreJournal';
 const lockName='MioCiv-SAVE01C25-Restore';
 const fenceKey='miociv.restore.epoch/1.0';
 const canonical='miociv.unificato.canonical/2.0';
 const library='miociv.atlas-project.library/1.0';
 const legacy='miociv-v110-social-local';
 const named=(name,message)=>Object.assign(new Error(message),{name});
 let phase='idle',detail=null,activeId=null;
 function status(){return {phase,id:activeId,detail};}
 function validateEditorial(key,raw,projectId){
  if(typeof raw!=='string')throw named('DataError','Ripristino editoriale: valore mancante');
  if(key===legacy)return true; // historical raw is intentionally not normalized
  const parsed=JSON.parse(raw);
  if(key===canonical){
   if(parsed?.schema!=='miociv-unified-catalog-state/2.0'||!Number.isSafeInteger(parsed.revision)||parsed.revision<0)throw named('DataError','Revisione Atlante non valida');
   return root.MioCivPortableV4.checkProject(parsed.project);
  }
  if(key===library)return root.MioCivPortableV4.checkProject(parsed);
  if(key==='miociv-atlas-narrative-categories:'+projectId){
   if(parsed?.schema!=='miociv-atlas-narrative-categories/1.0')throw named('DataError','Categorie narrative non valide');
   return true;
  }
  throw named('DataError','Chiave editoriale non autorizzata');
 }
 async function locked(projectId,lease,work){
  root.MioCivOperations.assertOwner(lease);
  const lock=root.MioCivRestoreJournal.webLock(root.navigator?.locks,lockName);
  return lock(async()=>{
   root.MioCivOperations.assertOwner(lease);
   const db=root.MioCivIndexedDBBackend.create({databaseName});
   try{
    const manager=root.MioCivSaveManager;
    const adapters=manager.restoreAdapters(lease);
    // The exclusive lock is already held around the entire session, including
    // fence changes and inspection. Never acquire the same lock recursively.
    const journal=root.MioCivRestoreJournal.create({
     journal:db,game:adapters.game,editor:adapters.editor,
     gameMode:manager.status().backend==='indexedDB'?'revisioned':'raw',allowLegacyImport:manager.status().backend!=='indexedDB',exclusive:fn=>fn(),
     allowedKeys:[canonical,library,...(manager.status().backend==='indexedDB'?[]:[legacy]),'miociv-atlas-narrative-categories:'+projectId],
     validateGame:root.MioCivPortableV4.checkGame,
     validateEditor:(key,raw)=>validateEditorial(key,raw,projectId)
    });
    return await work(journal,manager);
   }finally{db.close();}
  });
 }
 async function boot(projectId,lease){
  phase='checking';detail=null;
  try{
   return await locked(projectId,lease,async(journal,manager)=>{
    const info=await journal.inspect();activeId=info.id;
    if(info.phase==='pending'){
     phase='recovering';manager.beginRestoreFence(info.id,lease);
     await journal.resume();
    }
    manager.adoptRestoreFence(lease);
    phase='idle';detail=null;return true;
   });
  }catch(error){phase='recovery';detail=String(error.message||error);root.MioCivSaveManager.holdRestoreFence(lease);throw error;}
 }
 async function execute(projectId,entries,lease){
  // Caller holds the shell lease; copy input before any await.
  root.MioCivOperations.assertOwner(lease);
  const gameKey=root.MioCivSaveManager.key;
  if(!Array.isArray(entries)||!entries.length)throw named('DataError','Ripristino vuoto');
  const seen=new Set(),editorEntries=[];let gameRaw=null;
  for(const [key,raw] of entries){
   if(seen.has(key)||typeof raw!=='string')throw named('DataError','Chiave di ripristino duplicata o non valida');
   seen.add(key);
   if(key===gameKey){root.MioCivPortableV4.checkGame(JSON.parse(raw));gameRaw=raw;}
   else{if(key===legacy&&root.MioCivSaveManager.status().backend==='indexedDB')continue;validateEditorial(key,raw,projectId);editorEntries.push({key,raw});}
  }
  const id=root.crypto?.randomUUID?.()||('restore-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  try{
   return await locked(projectId,lease,async(journal,manager)=>{
    const info=await journal.inspect();
    if(info.phase==='pending'){
     activeId=info.id;phase='recovery';manager.holdRestoreFence(lease);
     throw named('PendingRestoreError','Ripristino precedente da completare');
    }
    await manager.assertAuthorityRevisionAsync?.(lease);
    activeId=id;phase='preparing';detail=null;
    // Invalidate other cooperative sessions before preparing the durable plan.
    manager.beginRestoreFence(id,lease);
    try{
     const result=await journal.start({id,gameRaw,editorEntries});
     phase='complete';return result;
    }catch(error){
     detail=String(error.message||error);
     let observed;
     try{observed=await journal.inspect();}catch(_){phase='recovery';throw error;}
     if(observed.phase==='complete'&&observed.id===id){
      phase='complete';detail=null;return {phase:'complete',id};
     }
     if(observed.phase==='pending'){phase='recovery';activeId=observed.id;}
     else{manager.adoptRestoreFence(lease);phase='idle';}
     throw error;
    }
   });
  }catch(error){
   detail=String(error.message||error);
   // A fence already acquired must survive an uncertain journal state.
   if(phase==='preparing'||phase==='recovery'||root.MioCivSaveManager.status().restoreFenced)phase='recovery';
   throw error;
  }
 }
 function exportJournal(projectId,lease){return locked(projectId,lease,journal=>journal.exportJournal());}
 root.MioCivRestoreRuntime=Object.freeze({boot,execute,status,exportJournal,lockName,fenceKey,databaseName});
})(globalThis);
