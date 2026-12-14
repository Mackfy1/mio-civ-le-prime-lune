'use strict';
// Contratto sui sorgenti reali. DOM, timer e persistenza sono fixture esplicite.
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'../src/gioco/runtime',p),'utf8');
const slice=(s,b,e)=>{const i=s.indexOf(b),j=s.indexOf(e,i);a(i>=0&&j>i,b);return s.slice(i,j);};
const temporal=read('189-eventactivationinspectorfix4.jsfrag'),modals=read('174-livestockacquisitiond.jsfrag'),commands=read('163-eventlab.jsfrag'),wrap=read('196-mio_civ_save_before_restore.jsfrag');
const nodes=Object.fromEntries(['mainMenu','devSetupScreen','newGameScreen','overlay','modalContent','closeModal','contextMenu'].map(id=>[id,{hidden:true,querySelectorAll:()=>[]}]));
let blocked=false,stop=false,opens=0,runs=0,writes=0,cloneCalls=0,renderCalls=0,cleared=0,scheduled=0,restores=[];
const g={S:{speed:0,day:10,pending:null,expeditionReports:[]},ui:{modal:null,reportOpen:false,pendingConsultation:false,previousSpeed:null,resumeOnClose:false,lastManualSpeed:1},ticker:null,autoGeneration:0,originalInterfacePause:null,
 $:id=>nodes[id],SaveManager:{status:()=>({blocked})},Operations:{status:()=>({stopRequested:stop}),assertOwner:()=>{},requestStop:()=>{stop=true;},async:async(_label,fn)=>fn({}),shouldStop:()=>stop},
 document:{addEventListener:()=>{},querySelector:()=>null},structuredClone:x=>{cloneCalls++;return structuredClone(x);},
 PersistenceFlow:{run:async(it)=>{runs++;const x=it.next();a(x.done);writes++;return x.value;}},
 renderSpeed:()=>{},renderAll:()=>{renderCalls++;},renderRight:()=>{},announce:()=>{},refreshUnifiedDirective:()=>{},
 clearTimeout:()=>{cleared++;},animateAuto:()=>{g.ticker=++scheduled;restores.push(g.S.speed);},
 modalEvent:()=>{opens++;g.ui.modal='event';g.PauseCoordinator.suspend();nodes.overlay.hidden=false;},showExpeditionReport:()=>{g.ui.reportOpen=true;g.ui.modal='report';g.PauseCoordinator.suspend();},
 console,window:{}};
vm.createContext(g);
vm.runInContext(slice(temporal,'const PauseCoordinator={','function animateAuto(')+'this.PauseCoordinator=PauseCoordinator;',g);
vm.runInContext(slice(temporal,'function pause(remember','function renderSpeed('),g);g.originalInterfacePause=g.pause;g.originalPause=g.pause;
vm.runInContext(slice(wrap,' pause=function(',' setSpeed=function('),g);
vm.runInContext(slice(modals,'function closeMenu()','function contextualCatalogEvent('),g);
vm.runInContext(slice(commands,'const OrdinaryCommands=','window.MioCivOrdinaryCommands=')+'this.OrdinaryCommands=OrdinaryCommands;',g);
let count=0;const check=(label,fn)=>{fn();console.log('PASS',++count,label);};
function fresh(speed=0){Object.assign(g.S,{speed,day:10,pending:null,expeditionReports:[]});Object.assign(g.ui,{modal:null,reportOpen:false,pendingConsultation:false,previousSpeed:null,resumeOnClose:false});for(const n of Object.values(nodes))n.hidden=true;blocked=stop=false;g.ticker=speed?99:null;restores=[];opens=0;}
(async()=>{
check('menu da velocità 5, sostituzione di sottosezione, unico ripristino',()=>{fresh(5);g.openModal('A');a.equal(g.S.speed,0);a.equal(g.ui.previousSpeed,5);const generation=g.autoGeneration;g.openModal('B');a.equal(g.autoGeneration,generation);a.equal(g.setSpeed(3),false);g.closeModal();a.equal(g.S.speed,5);a.deepEqual(restores,[5]);g.closeModal();a.deepEqual(restores,[5]);});
check('menu aperto da pausa manuale non avvia tempo',()=>{fresh();g.openModal('A');g.closeModal();a.equal(g.S.speed,0);a.equal(g.ticker,null);a.equal(restores.length,0);});
check('menu e pausa manuale sovrapposti',()=>{fresh(3);g.openModal('A');g.pause();g.closeModal();a.equal(g.S.speed,0);a.equal(g.ui.previousSpeed,null);});
check('decisione nascosta, consultazione, nessuna scelta o ripresa',()=>{fresh(5);g.S.pending={kind:'registry-lab',occurrenceKey:'d1'};g.modalEvent();const before=JSON.stringify(g.S);g.closeModal();a.equal(nodes.overlay.hidden,true);a(g.ui.pendingConsultation);g.openModal('Scorte');g.closeModal();a.equal(JSON.stringify(g.S),before);a.equal(g.S.speed,0);a.equal(g.ui.previousSpeed,5);a.equal(opens,1);a.equal(g.setSpeed(1),false);a.equal(opens,1);g.PauseCoordinator.reopen();a.equal(opens,2);a.equal(nodes.overlay.hidden,false);});
check('decisione e menu principale: risoluzione non rimuove altro blocco',()=>{fresh(5);g.openModal('A');g.S.pending={kind:'social'};nodes.mainMenu.hidden=false;g.closeModal();g.S.pending=null;g.ui.modal=null;g.PauseCoordinator.resume();a.equal(g.S.speed,0);a.equal(g.ui.previousSpeed,5);nodes.mainMenu.hidden=true;g.PauseCoordinator.resume();a.deepEqual(restores,[5]);});
check('decisioni consecutive e report sovrapposto',()=>{fresh(3);g.S.pending={kind:'social'};g.modalEvent();g.S.pending={kind:'registry-lab'};g.PauseCoordinator.resume();a.equal(g.S.speed,0);g.S.pending=null;g.ui.modal=null;g.S.expeditionReports=[{}];g.PauseCoordinator.resume();a.equal(g.S.speed,0);g.S.expeditionReports=[];g.PauseCoordinator.resume();a.deepEqual(restores,[3]);});
check('sicurezza SAVE annulla la ripresa, anche dopo recupero',()=>{fresh(5);g.openModal('A');blocked=true;g.closeModal();blocked=false;g.PauseCoordinator.resume();a.equal(g.S.speed,0);a.equal(g.ui.previousSpeed,null);});
check('scoperta canonica conserva conferma obbligatoria e non diventa decisione gestionale',()=>{fresh(3);g.S.pending={kind:'registry-discovery'};g.modalEvent();g.closeModal();a.equal(nodes.overlay.hidden,false);a.equal(g.PauseCoordinator.mandatory(),false);});
fresh();g.S.pending={kind:'registry-lab'};let called=false;const before=JSON.stringify(g.S),n=cloneCalls;
a.equal(await g.OrdinaryCommands.run('mutante',()=>{called=true;return(function*(){g.S.day++;return true;})();}),false);a.equal(called,false);a.equal(cloneCalls,n);a.equal(JSON.stringify(g.S),before);a.equal(writes,0);console.log('PASS',++count,'rifiuto operativo prima di copia e commit');
check('campione di decisione e presa visione rapporto sono eccezioni circoscritte',()=>{const sample={matches:s=>s==='[data-sample-id]',closest:s=>s==='#modalContent'};g.ui.modal='event';a(g.PauseCoordinator.allowedCommand(sample));g.ui.modal='action';a.equal(g.PauseCoordinator.allowedCommand(sample),false);const ack={matches:s=>s==='#ackExpedition'};a.equal(g.PauseCoordinator.allowedCommand(ack),false);g.ui.reportOpen=true;a(g.PauseCoordinator.allowedCommand(ack));});
console.log('PASS P01.3',count,'gruppi VM (non browser)');
})().catch(err=>{console.error(err);process.exitCode=1;});
