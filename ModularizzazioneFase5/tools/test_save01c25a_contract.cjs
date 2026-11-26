/* Execute the exact isolated module with a controlled CAS backend. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const api=require('../experimental/save01c25a/restore-journal.js');
const scenarios=require('./save01c25a_scenarios.js');
const shell=fs.readFileSync(path.join(__dirname,'../src/05-script.htmlpart'),'utf8');
const start=shell.indexOf(' function checkGame('),end=shell.indexOf('\n function ',start+1);
if(start<0||end<0)throw Error('Canonical validator not found');
const validateGame=new Function('const isObject=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);'+shell.slice(start,end)+'\nreturn checkGame;')();
(async()=>{
 const results=await scenarios.run({api,...scenarios.memoryHarness(),validateGame});
 if(results.length!==40)throw Error('Incomplete coverage');
 console.log(JSON.stringify({mode:'controlled CAS; no native storage',count:results.length,checks:results},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
