#!/usr/bin/env node
'use strict';
// Dispatcher ed EventSchedule REALI. Soltanto i risolutori sono fixture controllate.
// Nessun backend, DOM o avanzamento della simulazione.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const runtime=path.resolve(__dirname,'../src/gioco/runtime');
let assertions=0,groups=0;
const check=(value,message)=>{assert(value,message);assertions++;};
const equal=(actual,expected,message)=>{assert.equal(actual,expected,message);assertions++;};
const plain=value=>JSON.parse(JSON.stringify(value));
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
const nativeKinds=['social','predator-incident','expedition','abandoned-return'];
const nativeValues={social:'risultato sociale','predator-incident':{description:'predatore allontanato'},expedition:undefined,'abandoned-return':undefined};
function fixture(){
 const state={day:12,morale:50,eventDone:[],eventLab:{ledger:{}},expeditions:[{id:'exp-1'}],applied:0};
 const calls=[],errors=[],definitions={};
 const controls={registry:()=>({ok:true,committed:true}),atlas:()=>({ok:true,message:'adattatore'}),...Object.fromEntries(nativeKinds.map(k=>[k,()=>nativeValues[k]]))};
 const invoke=(kind,...args)=>{calls.push({kind,args});return controls[kind](...args);};
 const ctx=vm.createContext({S:state,console:{error:(...args)=>errors.push(args)},
  clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),
  EventLab:{commit:(...args)=>invoke('registry',...args),commitAsync:(...args)=>invoke('registry',...args)},
  EventAdapter:{resolve:(...args)=>invoke('atlas',...args)},
  SocialEngine:{resolve:(...args)=>invoke('social',...args)},
  PredatorIncidentEngine:{resolve:(...args)=>invoke('predator-incident',...args)},
  resolveAbandonedReturn:(...args)=>invoke('abandoned-return',...args),
  applyExpeditionEventChoice:(...args)=>invoke('expedition',...args),
  expLog:(...args)=>calls.push({kind:'expLog',args}),
  NativeSlots:{eventId:p=>p.nativeId||null,choiceId:()=> 'scelta-stabile',result:(p,i,result)=>result},
  NativeNarratives:{result:(p,result)=>result},UnifiedEvents:{find:id=>definitions[id]||null}});
 for(const [file,name] of [['134-eventschedule59.jsfrag','EventSchedule59'],['149-unifiedeventdispatcher.jsfrag','UnifiedEventDispatcher']]){
  const source=fs.readFileSync(path.join(runtime,file),'utf8');
  const end=source.indexOf('\n};');assert(end>0,file);
  vm.runInContext(source.slice(0,end+3)+'\nglobalThis.'+name+'='+name+';',ctx,{filename:file});
 }
 const dispatcher=ctx.UnifiedEventDispatcher;
 function event(kind='registry-lab'){
  const raw={kind,...(nativeKinds.includes(kind)?{nativeId:'native-'+kind}:{}),...(kind==='expedition'?{expeditionId:'exp-1'}:{})};
  if(raw.nativeId)definitions[raw.nativeId]={activation:{mode:'native'},resolution:{mode:'native',engine:dispatcher.owners[kind]}};
  const choice=['Titolo scelta','Narrazione','choice-id'];
  return {raw,ev:{id:'event-test',title:'Evento',choices:[choice]},choice};
 }
 return {state,calls,errors,controls,definitions,ctx,dispatcher,event};
}
async function group(name,body){await body();groups++;}
(async()=>{
 await group('contratto sincrono',()=>{
  for(const kind of [...nativeKinds,'registry-lab','atlas']){
   const f=fixture(),{raw,ev,choice}=f.event(kind),result=f.dispatcher.resolve(raw,ev,0,choice);
   check(result&&typeof result.then!=='function','resolve resta sincrono: '+kind);
   equal(result.ok,true,kind);equal(result.committed,kind==='registry-lab','committed originale');
   equal(f.calls.filter(x=>x.kind===(kind==='registry-lab'?'registry':kind)).length,1,'un solo risolutore');
   check(result.pending!==raw&&result.pending.kind===raw.kind,'copia pendente, non mutazione della richiesta');
   equal(f.dispatcher.claims.get(raw),'done','claim sincrono concluso');
   if(kind==='social')equal(result.pending.socialResult,'risultato sociale','risultato sociale mantenuto');
   if(kind==='predator-incident')equal(result.pending.socialResult,'predatore allontanato','descrizione mantenuta');
   if(kind==='expedition')equal(f.calls.map(x=>x.kind).join(','),'expLog,expedition','ordine originale della spedizione');
  }
  const f=fixture(),e=f.event('milestone');let calls=0;
  e.choice[2]=state=>{calls++;state.morale=150;};
  const result=f.dispatcher.resolve(e.raw,e.ev,0,e.choice);
  check(result.ok&&!result.committed,'milestone originale');equal(calls,1,'callback unica');
  equal(f.state.morale,100,'clamp originale');equal(f.state.eventDone.join(','),'event-test','evento registrato');
 });
 await group('successo asincrono e risolutore sincrono sul percorso async',async()=>{
  for(const asyncResolver of [false,true]){
   const f=fixture(),e=f.event();let calls=0;
   f.controls.registry=()=>{calls++;return asyncResolver?Promise.resolve({ok:true,committed:true}):{ok:true,committed:true};};
   const promise=f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice);
   check(typeof promise.then==='function','percorso esplicitamente async');
   const result=await promise;check(result.ok&&result.committed,'esito atteso');equal(calls,1,'nessuna riesecuzione');
   equal(f.dispatcher.claims.get(e.raw),'done','claim concluso dopo completamento');
  }
 });
 await group('pending e concorrenza fra entrambi i percorsi',async()=>{
  const f=fixture(),e=f.event(),d=deferred();let calls=0;
  f.controls.registry=()=>{calls++;return d.promise;};
  const first=f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice);
  equal(f.dispatcher.claims.get(e.raw),'running','claim immediato e mantenuto');
  check(f.dispatcher.resolve(e.raw,e.ev,0,e.choice).duplicate,'seconda richiesta sincrona respinta');
  check((await f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice)).duplicate,'seconda richiesta asincrona respinta');
  equal(calls,1,'una sola operazione pendente');
  d.resolve({ok:true,committed:true});check((await first).ok,'primo completato');
  check((await f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice)).duplicate,'concluso non ripetibile');equal(calls,1,'nessun effetto doppio');
 });
 await group('rifiuti espliciti senza conseguenze',async()=>{
  for(const mode of ['resolve','resolveAsync'])for(const kind of ['registry-lab','atlas']){
   const f=fixture(),e=f.event(kind),before=JSON.stringify(f.state),label=kind==='registry-lab'?'registry':'atlas';
   f.controls[label]=()=>mode==='resolveAsync'?Promise.resolve({ok:false,message:'Requisiti mancanti'}):{ok:false,message:'Requisiti mancanti'};
   const result=await f.dispatcher[mode](e.raw,e.ev,0,e.choice);
   check(!result.ok,'rifiuto preservato');equal(result.message,'Requisiti mancanti','motivo');
   equal(f.dispatcher.claims.has(e.raw),false,'claim rilasciato solo dopo il rifiuto');
   equal(JSON.stringify(f.state),before,'nessun effetto o ledger');
   f.controls[label]=()=>({ok:true});check((await f.dispatcher[mode](e.raw,e.ev,0,e.choice)).ok,'nuovo tentativo esplicito ammesso');
  }
 });
 await group('eccezioni e Promise rifiutate proteggono lo stato incerto',async()=>{
  for(const mode of ['resolve','resolveAsync']){
   const f=fixture(),e=f.event(),error=new Error('errore dopo modifica');
   f.controls.registry=()=>{f.state.applied++;if(mode==='resolveAsync')return Promise.reject(error);throw error;};
   const result=await f.dispatcher[mode](e.raw,e.ev,0,e.choice);
   check(!result.ok,'fallimento non dichiarato riuscito');equal(f.dispatcher.claims.get(e.raw),'uncertain','claim protettivo');
   check(f.dispatcher.resolve(e.raw,e.ev,0,e.choice).duplicate,'riprova sincrona bloccata');
   check((await f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice)).duplicate,'riprova asincrona bloccata');
   equal(f.state.applied,1,'nessuna duplicazione o rollback arbitrario');equal(f.errors[0][1],error,'eccezione originale');
  }
  const f=fixture(),e=f.event('social');
  f.ctx.NativeSlots.choiceId=()=>{throw Error('errore di registrazione');};
  check(!(await f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice)).ok,'errore dopo risolutore');
  equal(f.dispatcher.claims.get(e.raw),'uncertain','incerto anche se fallisce il ledger');
 });
 await group('quattro proprietari nativi, ledger unico e ordine degli effetti',async()=>{
  for(const mode of ['resolve','resolveAsync'])for(const kind of nativeKinds){
   const f=fixture(),e=f.event(kind),d=deferred();
   if(mode==='resolveAsync')f.controls[kind]=()=>d.promise;
   const result=f.dispatcher[mode](e.raw,e.ev,0,e.choice);
   if(mode==='resolveAsync'){
    equal(f.dispatcher.claims.get(e.raw),'running','claim nativo pendente');
    equal(f.state.eventLab.ledger[e.raw.nativeId],undefined,'nessuna registrazione anticipata');
    d.resolve(nativeValues[kind]);
   }
   const outcome=await result;check(outcome.ok&&!outcome.committed,'registrare il fatto non equivale a commit degli effetti');
   const ledger=f.state.eventLab.ledger[e.raw.nativeId];
   equal(ledger.status,'done','stato ledger');equal(ledger.count,1,'una sola occorrenza');
   equal(ledger.history.length,1,'una sola riga storica');equal(ledger.choiceId,'scelta-stabile','ID nativo stabile');
   check(f.dispatcher.resolve(e.raw,e.ev,0,e.choice).duplicate,'nessuna seconda registrazione');
   equal(f.state.eventLab.ledger[e.raw.nativeId].history.length,1,'ledger invariato alla ripetizione');
   equal(f.calls.filter(x=>x.kind===kind).length,1,'conseguenza nativa unica');
  }
 });
 await group('significato committed e ledger registry-lab',async()=>{
  for(const mode of ['resolve','resolveAsync'])for(const committed of [true,false,undefined,1,'true']){
   const f=fixture(),e=f.event();
   f.controls.registry=()=>{
    f.state.eventLab.ledger['registry-event']={status:'done',count:1};
    const result={ok:true,committed};return mode==='resolveAsync'?Promise.resolve(result):result;
   };
   const result=await f.dispatcher[mode](e.raw,e.ev,0,e.choice);
   equal(result.committed,committed===true,'solo true significa committed');
   equal(JSON.stringify(f.state.eventLab.ledger),'{"registry-event":{"status":"done","count":1}}','nessuna registrazione nativa aggiuntiva');
  }
 });
 await group('Promise accidentale sul percorso sync e thenable',async()=>{
  for(const rejection of [false,true]){
   const f=fixture(),e=f.event(),d=deferred();f.controls.registry=()=>d.promise;
   const result=f.dispatcher.resolve(e.raw,e.ev,0,e.choice);
   check(!result.ok&&result.asyncRequired,'nessun falso successo sincrono');equal(f.dispatcher.claims.get(e.raw),'uncertain','claim non perso');
   check((await f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice)).duplicate,'nessun riavvio con resolveAsync');
   if(rejection)d.reject(Error('rifiuto controllato'));else d.resolve({ok:true,committed:true});
   await new Promise(setImmediate);
   equal(f.dispatcher.claims.get(e.raw),'uncertain','nessuna promozione automatica dopo la Promise');
   equal(Object.keys(f.state.eventLab.ledger).length,0,'nessun ledger anticipato');
  }
  const f=fixture(),e=f.event();
  f.controls.registry=()=>({then:resolve=>resolve({ok:true,committed:true})});
  check((await f.dispatcher.resolveAsync(e.raw,e.ev,0,e.choice)).committed,'thenable atteso');
  const m=fixture(),v=m.event('milestone'),d=deferred();v.choice[2]=()=>d.promise;
  const pending=m.dispatcher.resolveAsync(v.raw,v.ev,0,v.choice);
  equal(m.state.eventDone.length,0,'milestone non registrata prima del callback');d.resolve();
  check((await pending).ok,'milestone asincrona conclusa');equal(m.state.eventDone.length,1,'milestone registrata una volta');
 });
 await group('validazione e proprietario condivisi',async()=>{
  for(const mode of ['resolve','resolveAsync']){
   const f=fixture(),e=f.event('social');
   f.definitions[e.raw.nativeId].resolution.engine='motore-non-autorizzato';
   const result=await f.dispatcher[mode](e.raw,e.ev,0,e.choice);
   check(!result.ok,'proprietario incompatibile rifiutato');equal(f.calls.length,0,'nessun motore eseguito');
   equal(f.dispatcher.claims.has(e.raw),false,'nessun claim per contratto non valido');
   check(!(await f.dispatcher[mode](null,e.ev,0,e.choice)).ok,'richiesta malformata');
   const missing=f.event('expedition');missing.raw.expeditionId='assente';
   check(!(await f.dispatcher[mode](missing.raw,missing.ev,0,missing.choice)).ok,'spedizione inesistente');
   equal(f.dispatcher.claims.has(missing.raw),false,'rifiuto senza effetti rilascia il claim');
  }
 });
 console.log('PASS SAVE-01C.2.1: '+groups+' gruppi mirati, '+assertions+' asserzioni');
})().catch(error=>{console.error(error);process.exitCode=1;});
