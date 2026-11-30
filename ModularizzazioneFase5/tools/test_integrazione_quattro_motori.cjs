#!/usr/bin/env node
'use strict';
/* Integrazione realistica dei quattro motori usando i loro metodi originali.
   Confini esterni (DOM, Storage, EventLab.commit e stato demografico)
   sono sostituiti da fixture esplicite: non e' una prova browser end-to-end. */
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const dirname=path.join(root,'src/gioco/runtime');
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function load(ctx,filename,id){
  const contents=fs.readFileSync(path.join(dirname,filename),'utf8');
  const prefix='const '+id+'=';
  assert(contents.startsWith(prefix),filename+' senza oggetto atteso');
  const close=contents.indexOf('\n};');
  assert(close>0,filename+' senza chiusura oggetto');
  vm.runInContext(contents.slice(0,close+3)+'\n',ctx,{filename});
  return vm.runInContext(id,ctx);
}
function stateOf(ctx){return vm.runInContext('S',ctx)}
const makeContext=(inputs)=>vm.createContext({Math,Number,Object,Array,JSON,console,clamp,...inputs});
let assertions=0;
function verify(ok,message){assert(ok,message);assertions++;}

// Contratto CivEngine + SocialEngine + EventAdapter: morale regionale,
// memoria della scelta, ledger ed ammissibilita' ricorrente.
{
  const state={day:9,morale:52,regions:{
    r1:{id:'r1',pop:20,civ:{morale:50}},
    r2:{id:'r2',pop:10,civ:{morale:60}}
  },social:null,foodCustom:{rule:'pari'},stockTradition:{known:[]},eventPack:null};
  const ctx=makeContext({S:state,INSTITUTION_AUTHORITY_POINTS:{}});
  const civ=load(ctx,'087-civengine.jsfrag','CivEngine');
  // Solo l'inizializzazione demografica e' sostituita: worldMorale resta reale.
  civ.ensure=(r)=>r.civ;
  const social=load(ctx,'126-socialengine.jsfrag','SocialEngine');
  const adapter=load(ctx,'128-eventadapter.jsfrag','EventAdapter');
  verify(Math.abs(civ.worldMorale()-(20*50+10*60)/30)<1e-9,'media ponderata CivEngine');
  const event={id:'test-morale-integrato',
    trigger:{conditions:[],recurrence:{mode:'once',minGapDays:0},dayMin:1},
    choices:[{id:'scelta',label:'Condividere',description:'Accordo',availableWhen:[],
      actions:[{type:'morale_varia',args:{delta:3,causa:'Scelta condivisa'}}]}]};
  adapter.normalize().events=[event];
  verify(adapter.available(event,{regionId:null})===true,'evento disponibile prima della scelta');
  const result=adapter.resolve('scelta',{eventId:event.id,regionId:null});
  verify(result.ok===true,'decisione validata e conclusa');
  verify(Math.abs(state.regions.r1.civ.morale-53)<1e-9,'morale r1');
  verify(Math.abs(state.regions.r2.civ.morale-63)<1e-9,'morale r2');
  verify(Math.abs(state.morale-(20*53+10*63)/30)<1e-9,'morale globale');
  verify(adapter.normalize().ledger[event.id].count===1,'ledger della scelta');
  verify(adapter.available(event,{regionId:null})===false,'nessuna seconda attivazione once');
  verify(state.social.memory.filter(x=>x.kind==='atlante').length===1,'una memoria di scelta');
  const saved=JSON.stringify(state);
  const restored=JSON.parse(saved);
  verify(restored.eventPack.ledger[event.id].count===1,'ledger serializzato');
  verify(restored.social.memory.filter(x=>x.kind==='atlante').length===1,'memoria sociale serializzata');
}

// ProjectCenter + SuspendedTrials: commit atomico di EventLab rappresentato
// da un double di test, controllando i confini senza inventare effetti del motore.
{
  const event={id:'esperimento-pelli-test',mode:'registry',delivery:'decision',
    projectCategory:'technology',deferrable:true,
    choices:[{id:'prova',label:'Provare le pelli'}]};
  const ledgerId='L1', occurrenceKey='esperimento-pelli-test:1';
  const pending={kind:'registry-lab',eventId:event.id,ledgerId,occurrenceKey,startedDay:10};
  const state={day:10,regions:{r1:{id:'r1',pop:20,wood:20,material:10}},
    unifiedCatalog:{events:[event]},eventLab:{ledger:{[ledgerId]:{status:'pending',key:occurrenceKey}}},
    pending:{...pending},activeProjects:[],suspendedTrials:[],projectResults:[],technologyProgress:{}};
  const storage={value:null,fail:false,setItem(k,v){if(this.fail)throw Error('Storage denied');this.value=v;}};
  const info={notices:[],renders:0,commits:0};
  const ui={modal:null,previousSpeed:null};
  let ctx;
  const eventLab={
    evaluateNow:()=>false,
    event:()=>({title:'Le pelli',text:'Scegliere',choices:[['Provare le pelli','', 'prova']]}),
    availableChoices:()=>[{id:'prova'}],
    commit(p,i,preview){
      const current=stateOf(ctx),ledger=current.eventLab.ledger[p.ledgerId];
      if(ledger?.status!=='pending'||ledger.key!==p.occurrenceKey)return {ok:false,message:'Gia conclusa'};
      if(i!==0||preview?.[2]!=='prova')return {ok:false,message:'Scelta non valida'};
      const next=JSON.parse(JSON.stringify(current));
      next.eventLab.ledger[p.ledgerId].status='done';
      next.suspendedTrials=next.suspendedTrials.filter(x=>x.occurrenceKey!==p.occurrenceKey);
      next.activeProjects=next.activeProjects.filter(x=>x.occurrenceKey!==p.occurrenceKey);
      next.projectResults.push({eventId:p.eventId,occurrenceKey:p.occurrenceKey,status:'done'});
      next.pending=null;
      try{storage.setItem('miociv-v162-unified-pilot-local',JSON.stringify(next));}
      catch(e){return {ok:false,message:'Persistenza fallita'};}
      ctx.S=next;
      info.commits++;
      return {ok:true};
    }
  };
  ctx=makeContext({S:state,ui,EventLab:eventLab,
    localStorage:storage,announce:(m)=>info.notices.push(m),
    renderAll:()=>{info.renders++},
    '$':(id)=>({hidden:false}),document:{addEventListener(){}},
    openModal:()=>{},modalShell:()=>'',esc:(s)=>String(s),structuredClone,closeModal:()=>{},modalEvent:()=>{}});
  // Gestore reale condiviso, con il solo backend Storage simulato.
  const shellSource=fs.readFileSync(path.join(root,'src/05-script.htmlpart'),'utf8');
  ctx.window={};ctx.TextEncoder=TextEncoder;
  ctx.localStorage.getItem=()=>storage.value;
  vm.runInContext(fs.readFileSync(path.join(root,'experimental/save01c2_2/operation-gate.js'),'utf8'),ctx);
  const operationSource=shellSource.slice(shellSource.indexOf('window.MioCivOperations='),shellSource.indexOf('window.MioCivSaveManager='));
  vm.runInContext(operationSource,ctx);
  const managerSource=shellSource.slice(shellSource.indexOf('window.MioCivSaveManager='),shellSource.indexOf('window.MioCivPortableV4='));
  vm.runInContext(managerSource+'\nconst SaveManager=window.MioCivSaveManager;',ctx);
  const saves=ctx.window.MioCivSaveManager;
  saves.connect(()=>ctx.S,next=>{ctx.S=next;},()=>{});
  const flowSource=fs.readFileSync(path.join(root,'src/gioco/runtime/163-eventlab.jsfrag'),'utf8').split('const EventLab=')[0];
  vm.runInContext(flowSource,ctx);
  // Il double mantiene commit controllato, ma usa la vera promozione della coda informativa.
  const eventSource=fs.readFileSync(path.join(dirname,'163-eventlab.jsfrag'),'utf8');
  const first=eventSource.indexOf(' informationValid(state,p){'),last=eventSource.indexOf(' registerPassiveInformation(',first);
  assert(first>=0&&last>first,'Contratto coda informativa EventLab');
  Object.assign(eventLab,vm.runInContext('({'+eventSource.slice(first,last)+'})',ctx));
  // Use the canonical review predicates, not a stub that always permits deferral.
  const reviewFirst=eventSource.indexOf(' resultReviewTechnology(e){');
  const reviewLast=eventSource.indexOf(' foodDiscoveryReady(',reviewFirst);
  assert(reviewFirst>=0&&reviewLast>reviewFirst,'Contratto classificazione resoconto EventLab');
  Object.assign(eventLab,vm.runInContext('({'+eventSource.slice(reviewFirst,reviewLast)+'})',ctx));
  assert.equal(eventLab.resultReviewTechnology(event),null,'fixture decision is not a review result');
  assert.equal(eventLab.resultInformationOnly(event,pending),false,'ordinary deferrable decision');
  const pauseSource=fs.readFileSync(path.join(dirname,'189-eventactivationinspectorfix4.jsfrag'),'utf8');
  vm.runInContext(pauseSource.slice(pauseSource.indexOf('const PauseCoordinator={'),pauseSource.indexOf('function animateAuto(')),ctx);
  const suspended=load(ctx,'197-suspendedtrials.jsfrag','SuspendedTrials');
  const project=load(ctx,'198-projectcenter.jsfrag','ProjectCenter');
  ctx.S.activeProjects=[{...pending}];ctx.S.pending=null;
  verify(project.open(0)===true,'apertura di un progetto storico');
  verify(stateOf(ctx).activeProjects.length===1&&stateOf(ctx).pending.projectActive,'ripresa senza conversione anticipata');
  verify(project.open(0)===false,'nessuna doppia apertura');
  const wood=stateOf(ctx).regions.r1.wood, material=stateOf(ctx).regions.r1.material;
  verify(suspended.suspend(0)===true,'sospensione reale attraverso metodo');
  verify(stateOf(ctx).suspendedTrials.length===1&&!Object.hasOwn(stateOf(ctx).suspendedTrials[0],'choiceId'),'promemoria senza scelta vincolata');
  verify(stateOf(ctx).activeProjects.length===0,'nessun progetto attivo duplicato');
  verify(stateOf(ctx).regions.r1.wood===wood&&stateOf(ctx).regions.r1.material===material,'nessun consumo alla sospensione');
  const snapshot=JSON.parse(storage.value);
  verify(snapshot.suspendedTrials.length===1&&snapshot.eventLab.ledger[ledgerId].status==='pending','sospensione serializzata');
  // Riapertura simulata tramite payload salvato; non prova localStorage nativo.
  ctx.S=JSON.parse(storage.value);
  storage.fail=true;
  verify(suspended.resume(0)===false,'errore storage non conclude la prova');
  verify(stateOf(ctx).suspendedTrials.length===1,'promemoria preservato dopo errore');
  verify(info.commits===0,'nessun commit dopo errore');
  storage.fail=false;
  verify(saves.retry()===true&&info.commits===0,'recupero della ripresa senza rieseguire effetti');
  verify(ctx.S.pending?.resumingSuspended&&ctx.S.suspendedTrials.length===1,'ripresa serializzata dal nuovo tentativo');
  verify(suspended.resume(0)===false,'nessuna seconda ripresa con decisione pendente');
  eventLab.commit(ctx.S.pending,0,['Provare le pelli','','prova']);
  verify(info.commits===1,'un solo commit accettato');
  verify(stateOf(ctx).suspendedTrials.length===0&&stateOf(ctx).projectResults.length===1,'stato concluso e promemoria rimosso');
  verify(suspended.resume(0)===false,'nessuna ripresa duplicata');
  verify(info.commits===1,'nessuna duplicazione conseguenze');
}
console.log('PASS integrazione quattro motori, decisione, sospensione e round-trip JSON; asserzioni '+assertions);
