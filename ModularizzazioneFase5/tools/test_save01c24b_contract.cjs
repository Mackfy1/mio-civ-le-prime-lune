/* Controlled CAS double: tests the real migration adapter, NOT native IndexedDB. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const migration=require('../experimental/save01c24b/migration.js');
const scenarios=require('./save01c24b_scenarios.js');
const shell=fs.readFileSync(path.join(__dirname,'../src/05-script.htmlpart'),'utf8');
const start=shell.indexOf(' function checkGame('),end=shell.indexOf('\n function ',start+1);
if(start<0||end<0)throw Error('Canonical validator not found');
const validate=new Function('const isObject=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);'+shell.slice(start,end)+'\nreturn checkGame;')();
const stores=new Map(),local=new Map();
const storage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const error=(name,message)=>Object.assign(new Error(message),{name});
function backendFactory({databaseName}){
 if(!stores.has(databaseName))stores.set(databaseName,new Map());const rows=stores.get(databaseName);
 function read(){const current=rows.get('current')??null,previous=rows.get('previous')??null,metadata=rows.get('metadata')??null;const revision=metadata?.revision??0;
  if((current===null)!==(metadata===null)||revision!==(current?.revision??0)||(!revision&&previous))throw error('DataError','Inconsistent revision');
  if(current)JSON.parse(current.raw);if(previous)JSON.parse(previous.raw);
  return structuredClone({revision,current,previous,metadata});}
 return {read:async()=>read(),write:async(raw,{expectedRevision,signal})=>{if(signal?.aborted)throw error('AbortError','Aborted');const before=read();if(before.revision!==expectedRevision)throw error('StaleRevisionError','Revision mismatch');const revision=expectedRevision+1,current={revision,raw},metadata={revision};if(before.current)rows.set('previous',before.current);rows.set('current',current);rows.set('metadata',metadata);return read();},status:()=>({databaseName}),close(){}};
}
const edit=async(b,fn)=>{const rows=stores.get(b.status().databaseName);fn({put:(v,k)=>rows.set(k,v),clear:()=>rows.clear()});};
(async()=>{const deps={migration,backendFactory,storage,edit,validate};const results=await scenarios.run(deps);results.push(await scenarios.reopen(deps));if(results.length!==42)throw Error('Incomplete scenario coverage');console.log(JSON.stringify({mode:'controlled CAS double, not native browser',checks:results,count:results.length},null,2));})().catch(e=>{console.error(e);process.exitCode=1;});
