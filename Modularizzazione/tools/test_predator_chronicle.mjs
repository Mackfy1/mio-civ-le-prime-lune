// Prova browser mirata: segnale contestuale -> una sola cronaca del catalogo, senza nuovi effetti fauna.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-predator-chronicle-'));
const probe=String.raw`
(function(){
 const out={ok:false};
 try{
  const x=S.unifiedCatalog?.events?.find(e=>e.id==='avvistamento-fauna');
  if(!x||x.mode!=='registry'||x.delivery!=='chronicle')throw Error('Cronaca migrata assente dal catalogo');
  const id=Object.keys(S.regions).find(k=>S.regions[k]?.pop>0)||Object.keys(S.regions)[0];
  const region=S.regions[id];if(!region)throw Error('Regione assente');
  region.pop=Math.max(1,Number(region.pop)||0);
  S.day=Math.max(3,S.day);S.pending=null;
  // La Prima Voce: risoluzione reale tramite dispatcher e SocialEngine; nessun motore duplicato.
  const previousSocial=JSON.parse(JSON.stringify(S.social));
  const originalFirstVoice=S.unifiedCatalog.events.find(e=>e.id==='prima-voce');
  if(!originalFirstVoice)throw Error('Contratto istituzioni mancante');
  const previousFoundation=originalFirstVoice.foundation;
  originalFirstVoice.foundation={authorityPoints:{chief:-3,council:4,assembly:2,guides:3}};
  S.social=SocialEngine.initial();
  const firstVoicePending={kind:'social',eventId:'first-voice'};
  const firstVoiceEvent=SocialEngine.firstVoiceEvent();
  const council=firstVoiceEvent.choices.findIndex(x=>x[2]==='council');
  if(council<0)throw Error('Consiglio non previsto dalle scelte originarie');
  const founded=UnifiedEventDispatcher.resolve(firstVoicePending,firstVoiceEvent,council,firstVoiceEvent.choices[council]);
  if(!founded.ok||S.social.institution?.id!=='council'||S.social.philosophyScores.authority!==4||!S.social.formative.institution)
    throw Error('Fondazione del consiglio non usa il contratto Atlante');
  if(!S.social.institution?.chosenDay||S.social.institution.status!=='attiva')
    throw Error('Stato istituzione non inizializzato');
  const repeated=UnifiedEventDispatcher.resolve(firstVoicePending,firstVoiceEvent,council,firstVoiceEvent.choices[council]);
  if(repeated.ok||!repeated.duplicate)throw Error('Prima Voce eseguita due volte');
  const next={kind:'social',eventId:'institution-selection',institutionId:'council'};
  const nextEvent=SocialEngine.institutionSelectionEvent(next);
  if(!nextEvent?.choices?.length)throw Error('Scelta dei criteri del consiglio non disponibile');
  const chosen=UnifiedEventDispatcher.resolve(next,nextEvent,0,nextEvent.choices[0]);
  if(!chosen.ok||!S.social.formative.institutionSelection||!S.social.institution.selection)
    throw Error('Criteri di leadership non inizializzati');
  const roundTrip=normalizeSave(JSON.parse(JSON.stringify(S)));
  if(roundTrip.social?.institution?.id!=='council'||roundTrip.social.institution.selection?.id!==S.social.institution.selection.id||roundTrip.social.philosophyScores.authority!==S.social.philosophyScores.authority)
    throw Error('Fondazione istituzionale non conservata da normalizeSave');
  for(const [government,score] of Object.entries({chief:-3,assembly:2,guides:3})){
    S.social=SocialEngine.initial();
    delete originalFirstVoice.foundation;
    SocialEngine.adoptInstitution(government);
    if(S.social.institution?.id!==government||S.social.philosophyScores.authority!==score||!S.social.formative.institution)
      throw Error('Istituzione '+government+' non conserva gli effetti originali');
    const options=SocialEngine.institutionSelectionEvent({eventId:'institution-selection',institutionId:government});
    if(!options?.choices?.length)throw Error('Criteri del governo '+government+' mancanti');
    SocialEngine.adoptInstitutionSelection(options.choices[0][2]);
    const loaded=normalizeSave(JSON.parse(JSON.stringify(S)));
    if(!loaded.social.formative.institutionSelection||loaded.social.institution.selection?.id!==options.choices[0][2])
      throw Error('Criterio del governo '+government+' perso durante il salvataggio');
  }
  S.social=previousSocial;
  if(previousFoundation===undefined)delete originalFirstVoice.foundation;else originalFirstVoice.foundation=previousFoundation;
  const predatorName=Object.keys(EXCEL_FAUNA_MODEL.species).find(n=>FaunaEngine.isPredator(n));
  if(!predatorName)throw Error('Nessun predatore del modello');
  const inc=ExperienceEngine.ensure().predatorIncidents;
  const before=Number(inc.encounters)||0;
  const eng=PredatorIncidentEngine;
  eng.pressure=()=>({total:1,chance:1});
  eng.random=(_id,salt)=>salt===6?.99:0;
  eng.choose=()=>({name:predatorName,aggression:20});
  eng.location=()=> 'caccia';
  const native=S.unifiedCatalog.events.find(e=>e.id==='predatore-caccia');
  if(!native)throw Error('Contratto predatore mancante');
  native.nativeStartDay=S.day+1;
  const earlyFeed=S.feed.length;
  if(eng.tick(region,id)!==null||S.feed.length!==earlyFeed||Number(inc.encounters)!==before)throw Error('Alba minima del contratto nativo ignorata');
  native.nativeStartDay=S.day;
  native.disabled=true;
  const blockedFeed=S.feed.length;
  if(eng.tick(region,id)!==null||S.feed.length!==blockedFeed||Number(inc.encounters)!==before||S.pending)
    throw Error('Disattivazione effettiva non blocca il motore proprietario');
  delete native.disabled;
  x.title='CRONACA-PILOTA-UNICA';
  x.text='Avvistato {{specie}} {{luogo}} presso {{regione}}, alba {{giorno}}.';
  x.activation.cooldownDays=1;
  const count=()=>S.feed.filter(row=>row.title==='CRONACA-PILOTA-UNICA').length;
  const a=eng.tick(region,id);
  if(a?.result!=='avvistamento'||count()!==1)throw Error('Primo segnale non produce esattamente una cronaca');
  const msg=S.feed.find(row=>row.title==='CRONACA-PILOTA-UNICA')?.text||'';
  if(msg.includes('{{')||!msg.includes('durante la caccia'))throw Error('Template dinamico non risolto: '+msg);
  eng.tick(region,id);
  if(count()!==1)throw Error('Cooldown ignorato: seconda cronaca nella stessa alba');
  if(inc.encounters!==before+2)throw Error('Contatori incidenti duplicati o saltati');
  S.day++;
  eng.tick(region,id);
  if(count()!==2)throw Error('Ripetizione dopo cooldown non eseguita');
  x.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:S.day+2,context:''}];
  eng.tick(region,id);
  if(count()!==2)throw Error('Condizione del catalogo ignorata');
  if(inc.encounters!==before+4)throw Error('Il motore fauna non è rimasto proprietario dell’incontro');
  // Scelta originale vera: le conseguenze sono del motore predatori, il ledger
  // acquisisce soltanto l'identita' del ramo concluso per le catene universali.
  const pending={kind:'predator-incident',regionId:id,species:predatorName,aggression:30,location:'caccia',startedDay:S.day};
  const event=PredatorIncidentEngine.event(pending);
  const nativeId=NativeSlots.eventId(pending),choiceId=NativeSlots.choiceId(nativeId,event.choices[0],0,pending);
  const previous=EventSchedule59.count(S.eventLab?.ledger?.[nativeId]);
  const encountersBeforeResolve=Number(inc.encounters)||0;
  const applied=UnifiedEventDispatcher.resolve(pending,event,0,event.choices[0]);
  if(!applied.ok)throw Error('Risoluzione originale rifiutata: '+applied.message);
  if(EventSchedule59.count(S.eventLab.ledger[nativeId])!==previous+1)
   throw Error('Ledger nativo non registra la scelta una sola volta');
  if(!EventSchedule59.history(S.eventLab.ledger[nativeId]).some(row=>row.choiceId===choiceId))
   throw Error('ID ramo nativo non persistito');
  const duplicate=UnifiedEventDispatcher.resolve(pending,event,0,event.choices[0]);
  if(duplicate.ok||!duplicate.duplicate||EventSchedule59.count(S.eventLab.ledger[nativeId])!==previous+1)
   throw Error('Doppia risoluzione native non bloccata');
  if((Number(inc.encounters)||0)!==encountersBeforeResolve+1)
   throw Error('Risoluzione predatore duplicata');
  const hasNative=S.eventLab.ledger[nativeId]?.history?.some(x=>x.choiceId===choiceId);
  if(!hasNative)throw Error('Catena condizionale non potra vedere il ramo nativo');
  const condition=UnifiedConditionBridge511.default('civ.evento_completato');
  condition.context=nativeId+'#'+choiceId;condition.value=true;condition.compare='eq';
  const liveCheck=UnifiedConditionBridge511.observe(condition,c=>UnifiedConditionBridge511.readGame(c));
  if(liveCheck.pass!==true)throw Error('Condizione di catena non riconosce la scelta nativa: '+JSON.stringify(liveCheck));
  const wrong={...condition,context:nativeId+'#ramo-inesistente'};
  if(UnifiedConditionBridge511.observe(wrong,c=>UnifiedConditionBridge511.readGame(c)).pass)
   throw Error('Condizione catena accetta un ramo inesistente');
  const restored=normalizeSave(JSON.parse(JSON.stringify(S)));
  const remembered=EventSchedule59.history(restored.eventLab?.ledger?.[nativeId]);
  if(!remembered.some(x=>x.choiceId===choiceId))
   throw Error('Salvataggio normalizzato perde il ramo nativo completato');
  // Due eventi programmabili veri: le scelte passano da EventLab.commit,
  // SocialEngine applica le transizioni su copia e il native tick non duplica.
  const pilotSeed=JSON.parse(JSON.stringify(S));
  for(const government of ['chief','council','assembly','guides']){
   S=JSON.parse(JSON.stringify(pilotSeed));
   S.day=12;S.pending=null;S.social=SocialEngine.initial();
   S.stockTradition=S.stockTradition||{};S.stockTradition.originDone=true;
   S.eventLab=S.eventLab||{};S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
   S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.mode!=='registry'||['governo-fondazione','governo-riconoscimento'].includes(e.id));
   const customFound=S.unifiedCatalog.events.find(e=>e.id==='governo-fondazione').choices.find(c=>c.actions[0].government===government).actions[0];
   customFound.authority=5;
   const customCriteria=S.unifiedCatalog.events.find(e=>e.id==='governo-riconoscimento').choices.find(c=>c.actions[0].government===government).actions[0];
   customCriteria.force=2;customCriteria.learningFactor=1.03;
   if(!EventLab.institutionPilotReady())throw Error('Pilota istituzionale non riconosciuto');
   // Un catalogo incompleto non può sopprimere la sequenza istituzionale.
   const chain=S.unifiedCatalog.events.find(e=>e.id==='governo-riconoscimento');
   const compromised=chain.choices[0].when;
   chain.choices[0].when=[];
   if(EventLab.institutionPilotReady())throw Error('Il pilota incompleto ha disattivato il nativo');
   if(EventLab.evaluateNow()||S.pending)throw Error('Pilota incompleto attivato in parallelo al fallback nativo');
   chain.choices[0].when=compromised;
   if(!EventLab.institutionPilotReady())throw Error('Il ripristino del contratto non riattiva il pilota');

   SocialEngine.tick();
   if(S.pending?.eventId==='first-voice')throw Error('Vecchia Prima Voce duplicata dal motore');
   if(!EventLab.evaluateNow()||S.pending?.eventId!=='governo-fondazione')throw Error('Fondazione programmabile non attivata');
   const first=EventLab.event(S.pending);
   const choiceIndex=first.choices.findIndex(c=>c[2]===government);
   if(choiceIndex<0)throw Error('Scelta fondazione '+government+' assente');
   const firstPending=S.pending;
   const founded=EventLab.commit(firstPending,choiceIndex,first.choices[choiceIndex]);
   if(!founded.ok||S.social.institution?.id!==government||!S.social.formative.institution||S.social.philosophyScores.authority!==5)throw Error('Fondazione programmabile fallita: '+government+' '+JSON.stringify(founded));
   if(EventLab.commit(firstPending,choiceIndex,first.choices[choiceIndex]).ok)throw Error('Fondazione duplicata');
   S.day=13;S.pending=null;
   SocialEngine.tick();
   if(S.pending?.eventId==='institution-selection')throw Error('Vecchio riconoscimento guide duplicato');
   if(!EventLab.evaluateNow()||S.pending?.eventId!=='governo-riconoscimento')throw Error('Criteri programmabili non attivati: '+government);
   const follow=EventLab.event(S.pending);
   if(follow.choices.length!==4)throw Error('Criteri non filtrati per '+government+': '+follow.choices.length);
   const p=S.pending;
   const result=EventLab.commit(p,0,follow.choices[0]);
   if(!result.ok||!S.social.formative.institutionSelection||S.social.institution.selection?.id!==follow.choices[0][2].slice(government.length+1)||S.social.institution.selection?.learningFactor!==1.03||S.social.institution.selection?.deltas.force!==2)
    throw Error('Criterio programmabile non applicato: '+government+' '+JSON.stringify(result));
   if(EventLab.commit(p,0,follow.choices[0]).ok)throw Error('Risoluzione criterio duplicata');
   const roundTrip=normalizeSave(JSON.parse(JSON.stringify(S)));
   if(roundTrip.social?.institution?.id!==government||!roundTrip.social.formative.institutionSelection)
    throw Error('Governo programmabile perso nel salvataggio: '+government);
  }
  // Il fallback protegge le partite che non attivano la migrazione.
  S=JSON.parse(JSON.stringify(pilotSeed));S.day=12;S.pending=null;S.social=SocialEngine.initial();
  S.stockTradition=S.stockTradition||{};S.stockTradition.originDone=true;S.eventLab.enabled=false;
  SocialEngine.tick();
  if(S.pending?.eventId!=='first-voice')throw Error('Fallback nativo indisponibile senza pilota');
  out.ok=true;out.chronicles=count();out.encounters=inc.encounters-before;out.text=msg;out.nativeChoice=choiceId;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='predator-chronicle-check';el.textContent=JSON.stringify(out);document.body.append(el);
})();`;
try{
 const file=path.join(dir,'Gioco.html');
 const html=fs.readFileSync(path.join(root,'dist','MioCiv_Gioco_Modulare_CANDIDATO.html'),'utf8');
 fs.writeFileSync(file,html.replace(/<\/body>/i,'<script>'+probe+'</script></body>'));
 const dom=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024,stdio:['ignore','pipe','pipe']});
 const result=dom.match(/<pre id="predator-chronicle-check">([^<]*)<\/pre>/);
 assert.ok(result,'Il browser non ha prodotto il test dell’avvistamento');
 const data=JSON.parse(result[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.ok(data.ok,'Avvistamento: '+data.error);
 console.log('PASS migrazione cronaca fauna: unico segnale, template dinamico, cooldown, condizione, nessuna duplicazione',data);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
