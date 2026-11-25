'use strict';
// SAVE-01C.2.2: componente condiviso; il manifest ne definisce l'inclusione nella build.
function createOperationGate(){
  let current=null,sequence=0;
  function status(){
    return current?Object.freeze({busy:true,id:current.id,operation:current.operation,mode:current.mode,stopRequested:current.stopRequested}):Object.freeze({busy:false,id:null,operation:null,mode:null,stopRequested:false});
  }
  function begin(operation,mode,work){
    if(typeof operation!=='string'||!operation.trim()||typeof work!=='function')throw new TypeError('Operazione o callback non valida.');
    if(current)return null;
    const lease=Object.freeze(Object.create(null));
    current={id:++sequence,operation,mode,lease,stopRequested:false};
    return current;
  }
  function release(entry){if(current===entry)current=null;}
  function refused(){return Object.freeze({accepted:false,reason:'busy',active:status()});}
  function assertOwner(lease){
    if(!current||current.lease!==lease)throw new Error('Operazione interna priva del possesso della barriera.');
    return true;
  }
  function shouldStop(lease){assertOwner(lease);return current.stopRequested;}
  function requestStop(){if(!current)return false;current.stopRequested=true;return true;}
  function runSync(operation,work){
    const entry=begin(operation,'sync',work);
    if(!entry)return refused();
    let pending=false;
    try{
      const value=work(entry.lease);
      if(value!==null&&value!==undefined&&typeof value.then==='function'){
        // Il contratto sincrono non può dichiarare concluso un lavoro asincrono.
        // Mantieni la barriera fino alla conclusione, anche in caso di rejection.
        entry.mode='sync-contract-violation';
        pending=true;
        Promise.resolve(value).then(()=>release(entry),()=>release(entry));
        throw new TypeError('Callback asincrono nel percorso sincrono: usare runAsync.');
      }
      return {accepted:true,value};
    }finally{if(!pending)release(entry);}
  }
  async function runAsync(operation,work){
    const entry=begin(operation,'async',work);
    if(!entry)return refused();
    try{return {accepted:true,value:await work(entry.lease)};}
    finally{release(entry);}
  }
  return Object.freeze({status,assertOwner,shouldStop,requestStop,runSync,runAsync});
}
if(typeof module==='object'&&module.exports)module.exports={createOperationGate};
