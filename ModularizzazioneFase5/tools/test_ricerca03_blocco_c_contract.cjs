'use strict';
// Contratto mirato su sorgenti reali; storage, DOM e condizioni ambientali sono fixture.
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,'src/gioco/runtime',name),'utf8');
const project=JSON.parse(fs.readFileSync(path.join(root,'src/02-script.htmlpart'),'utf8').match(/id="canonicalInitialProject">(.*?)<\/script>/s)[1]);
const catalog=project.catalog.events,copy=x=>JSON.parse(JSON.stringify(x)),byId=id=>catalog.find(e=>e.id===id);
const eventSource=read('163-eventlab.jsfrag'),modalSource=read('176-tech_pie_colors.jsfrag');
const slice=(s,start,end)=>{const i=s.indexOf(start),j=s.indexOf(end,i);a(i>=0&&j>i,start);return s.slice(i,j);};
const noticeIds=['prime-abitazioni-rami','prime-abitazioni-copertura','prime-abitazioni-sostegni','prime-abitazioni-imitare'];
const no=()=>false,noop=()=>{},nodes={overlay:{},closeModal:{}};
let reviewed=0,modalCalls=0,resumed=[],writes=[];
const globals={console, S:null,ui:{previousSpeed:2},SaveManager:{status:()=>({blocked:false})},
 UnifiedConditionBridge511:{specs:{}},EventLabRules:{schema:'fixture',preview:()=>({eligible:true})},
 NarrativeVariantContract:{valid:()=>true,choose:()=>null},NativeSlotRegistry:{},SocialEngine:{normalize:()=>({formative:{}})},
 UnifiedCatalogFacts55:{stocks:()=>({})},populations:()=>40,SacredSpeciesSelector:{find:()=>null},
 TechnologyEngine:{progressive:{noticeIds,ensure:(id,state)=>state.progressive},known:no,discover:()=>{throw Error('Scoperta passiva non deve applicare effetti');}},
 TechnologyAttemptEngine:{focus:()=>null,review:()=>{reviewed++;return {ok:true};}},SaltEvaporationEngine:{pendingReview:no,review:()=>{reviewed++;return {ok:true};}},
 esc:x=>String(x),displayName:x=>x,SacredContext20:{compose:(_,s)=>s},$:(id)=>nodes[id]??={},renderAll:noop,
 modalEvent:()=>{modalCalls++},setSpeed:n=>resumed.push(n),announce:noop,
};
const context=vm.createContext(globals);
vm.runInContext(read('134-eventschedule59.jsfrag')+';this.schedule=EventSchedule59;',context);
const helpers=slice(eventSource,' // RICERCA-03 C:',' narrative(event,text){');
const evaluate=slice(eventSource,' *evaluateNowFlow(',' event(p){');
const getEvent=slice(eventSource,' event(p){',' commit(p,index,ch)');
vm.runInContext(`const EventLab={state(){return {enabled:true,pack:{schema:'fixture',drafts:S.unifiedCatalog.events},ledger:S.eventLab.ledger}},institutionPilotReady(){return false},blockedConsolidation(){return null},availableChoices(e){return e.choices},preservationDiscoveryTechnology(id){return ['scoperta-salatura','conservazione-consolidamento-essiccazione','conservazione-consolidamento-affumicatura','conservazione-consolidamento-fermentazione'].includes(id)?id:null},narrative(e,t){return t},${helpers}${evaluate}${getEvent}};this.lab=EventLab;`+slice(modalSource,'function* acknowledgeDiscoveryFlow','function resolveEvent(')+';this.ack=acknowledgeDiscoveryFlow;',context);
const temporal=read('189-eventactivationinspectorfix4.jsfrag');globals.Operations={status:()=>({stopRequested:false})};vm.runInContext(slice(temporal,'const PauseCoordinator={','function animateAuto('),context);
const navigationSource=read('174-livestockacquisitiond.jsfrag');
vm.runInContext(navigationSource.slice(navigationSource.indexOf('const NavigationRouter={'),navigationSource.indexOf('function openModal('))+navigationSource.slice(navigationSource.indexOf('function resumeAfterNarrativeModal('),navigationSource.indexOf('function closeModal(')),context);
const lab=globals.lab,run=(it,ok=true)=>{let step=it.next();while(!step.done){a(step.value.state);writes.push(copy(step.value.state));step=it.next(ok);}return step.value;};
const fresh=ids=>{globals.S={day:25,world:{seed:'C-contract'},social:{},regions:{},unifiedCatalog:{events:ids.map(byId).map(copy)},eventLab:{ledger:{},informationQueue:[]},pending:null,expeditionReports:[],feed:[],iteration:0,progressive:{milestones:Object.fromEntries(noticeIds.map(k=>[k,{status:'ready',day:25}]))}};globals.ui.previousSpeed=2;writes=[];resumed=[];modalCalls=0;};
const check=(label,condition)=>{a(condition,label);console.log('PASS',label);};
check('sette osservazioni tecnologiche; avvisi esclusi',JSON.stringify(catalog.filter(e=>lab.technologyNotice(e)).map(e=>e.id).sort())===JSON.stringify([...noticeIds,'sale-tracce-acqua','sale-sapore-nuovo','salatura-osservazione'].sort()));
check('scoperte passive distinte dai resoconti con effetti',lab.passiveInformation(byId('scoperta-forni'))&&!lab.passiveInformation(byId('sale-residuo-prove'))&&!lab.passiveInformation(byId('scoperta-salatura')));
fresh(['prime-abitazioni-rami','scoperta-forni','scoperta-ceramica']);
check('registrazione unica e atomica di tre eventi',run(lab.evaluateNowFlow())&&writes.length===1&&globals.S.pending&&globals.S.eventLab.informationQueue.length===2);
const ids=[globals.S.pending,...globals.S.eventLab.informationQueue].map(p=>p.eventId),keys=[globals.S.pending,...globals.S.eventLab.informationQueue].map(p=>p.occurrenceKey);
check('ordine deterministico e cronaca unica',new Set(ids).size===3&&keys.every(k=>globals.S.feed.filter(f=>f.occurrenceKey===k).length===1));
check('nessuna ulteriore attivazione mentre un popup è aperto',run(lab.evaluateNowFlow())===false&&writes.length===1);
const before=JSON.stringify(globals.S);check('salvataggio fallito non consuma la notifica',run(globals.ack(),false)===false&&JSON.stringify(globals.S)===before);
check('presa visione promuove il successivo senza riprendere il tempo',run(globals.ack())===true&&globals.S.pending.eventId===ids[1]&&globals.S.day===25&&resumed.length===0&&modalCalls===1);
globals.S=copy(globals.S);lab.normalizeInformation(globals.S);
check('ricaricamento della coda residua',JSON.stringify([globals.S.pending,...globals.S.eventLab.informationQueue].map(p=>p.occurrenceKey))===JSON.stringify(keys.slice(1)));
while(globals.S.pending)check('presa visione '+globals.S.pending.eventId,run(globals.ack())===true);
check('ripresa solo dopo ultimo annuncio',resumed.length===1&&resumed[0]===2&&globals.S.day===25);
check('registro senza effetti o duplicazioni',globals.S.eventLab.ledger['prime-abitazioni-rami'].informationSeenDay===25&&Object.values(globals.S.eventLab.ledger).every(r=>r.status==='done'&&r.count===1&&r.history.length===1)&&reviewed===0&&run(globals.ack())===false);
fresh(['tutorial-iniziale']);check('cronaca non tecnologica non blocca il tempo',run(lab.evaluateNowFlow())&&globals.S.pending===null&&globals.S.feed.length===1);
fresh(['sale-sapore-nuovo']);check('osservazione sale conserva ledger di attivazione',run(lab.evaluateNowFlow())&&globals.S.eventLab.ledger['sale-sapore-nuovo'].status==='done'&&globals.S.pending.information.delivery==='chronicle');
check('testo congelato coincide con la cronaca',lab.event(globals.S.pending).text===globals.S.feed[0].text&&lab.event(globals.S.pending).choices.length===0);
check('conferma informativa non riapplica attivazione',run(globals.ack())===true&&globals.S.eventLab.ledger['sale-sapore-nuovo'].count===1&&globals.S.feed.length===1);
// Verifica promozione dietro una decisione senza applicarne le conseguenze (dispatcher separato).
fresh(['scoperta-forni']);globals.S.pending={kind:'registry-lab',eventId:'decision-fixture',occurrenceKey:'decision:1'};
const e=byId('scoperta-forni');check('accodamento dietro una decisione esistente',lab.registerPassiveInformation(globals.S,{e,speciesName:null,ledgerId:e.id},e.title,e.text)&&globals.S.pending.eventId==='decision-fixture'&&globals.S.eventLab.informationQueue.length===1);
const duplicate=copy(globals.S.eventLab.informationQueue[0]);check('occurrenceKey impedisce duplicati',!lab.queueInformation(globals.S,duplicate));
globals.S.pending=null;lab.promoteInformation(globals.S);check('promozione dopo decisione',globals.S.pending.eventId===e.id&&globals.S.eventLab.informationQueue.length===0);
console.log('PASS RICERCA-03 C contratto mirato');
