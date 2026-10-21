// Prova end-to-end: evento creato dai controlli dell'Atlante, importato ed eseguito nel Gioco.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto per il collaudo');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-event-editor-'));
function check(app,probe){
 const src=fs.readFileSync(path.join(root,'dist','MioCiv_'+app+'_Modulare_CANDIDATO.html'),'utf8');
 const target=path.join(folder,app+'.html');
 fs.writeFileSync(target,src.replace(/<\/body>/i,'<script>'+probe+'</script></body>'));
 const output=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(target).href],
  {encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024,stdio:['ignore','pipe','pipe']});
 const match=output.match(/<pre id="miociv-e2e">([^<]*)<\/pre>/);
 assert.ok(match,'Risultato browser assente per '+app);
 const obj=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.ok(obj.ok,app+': '+JSON.stringify(obj.error));
 return obj;
}
const atlas=String.raw`
(function(){
 const out={ok:false};
 try{
  const root=document.getElementById('atlasStudioApp');
  if(!root||!document.body.classList.contains('atlas-studio-mode'))throw Error('La nuova UI non è attiva');
  const click=(a,info)=>{
    const query='[data-act="'+a+'"]'+(info!==undefined?'[data-info="'+info+'"]':'');
    const el=root.querySelector(query);if(!el)throw Error('Pulsante Studio mancante '+query);el.click();
  };
  const update=(kind,key,value,i=null,j=null)=>{
    const query='[data-kind="'+kind+'"][data-key="'+key+'"]'+(i===null?'':'[data-i="'+i+'"]')+(j===null?'':'[data-j="'+j+'"]');
    const el=root.querySelector(query);if(!el)throw Error('Campo Studio mancante '+query);
    el.value=String(value);el.dispatchEvent(new Event('change',{bubbles:true}));
    const status=document.getElementById('stMessage')?.textContent||'';
    if(status.includes('non salvata'))throw Error('Studio '+status);
  };
  click('new');
  const first=window.AtlasCatalogAPI.snapshot().events.filter(e=>e.mode==='registry').at(-1).id;
  update('event','title','Le Scorte Diminuiscono');
  update('event','text','Le scorte cominciano a scarseggiare. Come agisce la comunità?');
  click('section','activation');
  update('condition','param','regione.cibo_accessibile',0);
  update('condition','compare','lt',0);
  update('condition','value',50,0);
  click('section','choices');
  update('choice','id','prima-scelta',0);
  update('choice','label','Razionare le provviste',0);
  update('choice','description','Organizzare una distribuzione controllata.',0);
  click('add-action','0');
  update('action','value',-1,0,0);
  click('add-action','0');
  update('action','op','morale.delta',0,1);
  click('add-requirement','0');
  update('requirement','compare','gte',0,0);
  update('requirement','value',1,0,0);
  const mine=window.AtlasCatalogAPI.snapshot().events.find(e=>e.id===first);
  if(!mine||mine.conditions[0].param!=='regione.cibo_accessibile'||mine.conditions[0].value!==50||mine.choices[0].actions[0].value!==-1||mine.choices[0].actions[1].op!=='morale.delta'||mine.choices[0].when[0].value!==1)
    throw Error('Primo evento non validato nel nuovo Studio');
  click('new');
  const second=window.AtlasCatalogAPI.snapshot().events.filter(e=>e.mode==='registry').at(-1).id;
  update('event','title','Dopo le Scorte');
  update('event','text','La comunità torna sulla decisione precedente.');
  click('section','activation');
  update('condition','param','civ.evento_completato',0);
  update('condition','context',first+'#prima-scelta',0);
  click('section','choices');
  update('choice','id','prima-scelta',0);
  update('choice','label','Registrare il seguito',0);
  click('add-action','0');
  update('action','op','chronicle.add',0,0);
  const catalog=JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529'));
  const follow=catalog?.events?.find(e=>e.id===second);
  if(!follow||follow.conditions[0].context!==first+'#prima-scelta')throw Error('Catena Studio non persistita');
  window.AtlasCatalogAPI.validate(catalog);
  out.ok=true;out.catalog=catalog;out.id=first;out.follow=second;
  out.conditions=mine.conditions.length;out.operations=mine.choices[0].actions.length;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-e2e';el.textContent=JSON.stringify(out);document.body.append(el);
})();
`;
try{
 const a=check('Atlante',atlas);
 const game=String.raw`
(function(){
 const out={ok:false};
 try{
  const candidate=__CATALOG__;
  const id=__ID__,followId=__FOLLOW__;
  // Controllo regressione: clic reale sul pulsante della diagnosi.
  let diagClicks=0;
  const prevExport=EventLab.exportDiagnostic;
  const testButton=document.createElement('button');testButton.id='exportEventDiagnostic';document.body.append(testButton);
  try{EventLab.exportDiagnostic=()=>{diagClicks++;};testButton.click();}
  finally{EventLab.exportDiagnostic=prevExport;testButton.remove();}
  if(diagClicks!==1)throw Error('Pulsante esportazione diagnosi non collegato al gestore clic');

  S.pending=null;
  S.expeditionReports=[];
  S.eventLab.enabled=false;
  S.eventLab.ledger={};
  S.eventLab.lastActivationDay=null;
  S.day=12;
  // Migrazione salvataggio precedente, privo della coda differita.
  const legacySave=JSON.parse(JSON.stringify(S));
  delete legacySave.eventLab.deferred;
  const migrated=normalizeSave(legacySave);
  if(!Array.isArray(migrated.eventLab.deferred)||migrated.eventLab.deferred.length)
    throw Error('Un salvataggio precedente non riceve la coda differita vuota');
  // Voci già applicate restano concluse dopo la normalizzazione.
  const persistedDue=JSON.parse(JSON.stringify(S));
  persistedDue.eventLab.deferred=[{id:'regressione:conclusa',eventId:'test',choiceId:'scelta',dueDay:5,action:{op:'morale.delta',value:1},status:'done',resolvedDay:5}];
  const normalizedDue=normalizeSave(persistedDue);
  if(normalizedDue.eventLab.deferred[0]?.status!=='done')throw Error('Migrazione perde un effetto già concluso');
  const orCase={conditions:[{op:'day.gte',value:1},{op:'population.gte',value:99999}],choices:[],conditionMode:'or'};
  const andCase={...orCase,conditionMode:'and'};
  const facts={day:12,population:5,morale:50,stock:{}};
  const orPreview=EventLabRules.preview(orCase,facts);
  const andPreview=EventLabRules.preview(andCase,facts);
  if(!orPreview.eligible||andPreview.eligible||orPreview.checks.filter(c=>c.pass).length!==1)
    throw Error('AND/OR non applicato realmente da EventLabRules');

  // Test isolato sul CONTRATTO reale di breeding.unlock, senza commit o localStorage.
  const testSpecies='Cinghiale';
  const savedMatch=EventSpeciesContract529.matchAll;
  const savedCompatible=EventSpeciesContract529.compatible;
  const originalS=JSON.stringify(S);
  const storageBefore=localStorage.getItem('miociv-v162-unified-pilot-local');
  const sandboxEvent={id:'test-breeding',conditions:[{op:'species.match'}],choices:[{id:'gestione',label:'Gestione',actions:[{op:'breeding.unlock',route:'preda'}]}]};
  try{
   if(!S.domestication)S.domestication={species:{}};
   if(!S.domestication.species)S.domestication.species={};
   S.domestication.species[testSpecies]={unlocked:false,route:null,progress:0,controlledGenerations:0};
   S.unlocked=S.unlocked||{};S.discoveries=S.discoveries||{};
   S.unlocked.allevamento=false;S.discoveries.allevamento=false;
   const beforeSandbox=JSON.stringify(S);
   EventSpeciesContract529.matchAll=()=>[testSpecies];
   EventSpeciesContract529.compatible=()=>true;
   const result=EventLab.sandboxChoice(sandboxEvent,sandboxEvent.choices[0],testSpecies);
   if(!result.ok||!result.isolated||result.before.speciesUnlocked||!result.after.speciesUnlocked||result.after.route!=='preda'||!result.after.discovered||result.after.progress!==0)
    throw Error('Sandbox allevamento non restituisce lo stato previsto: '+JSON.stringify(result));
   if(JSON.stringify(S)!==beforeSandbox)throw Error('Sandbox ha mutato S');
   if(localStorage.getItem('miociv-v162-unified-pilot-local')!==storageBefore)throw Error('Sandbox ha salvato su localStorage');
  }finally{
   EventSpeciesContract529.matchAll=savedMatch;EventSpeciesContract529.compatible=savedCompatible;
   S=JSON.parse(originalS);
  }
  // Avvistamento pacifico reale: motore predatori -> signal -> unica cronaca Atlante.
  {
   const before=JSON.stringify(S),saveBefore=localStorage.getItem('miociv-v162-unified-pilot-local');
   const native=JSON.parse(document.getElementById('unifiedCatalogData').textContent);
   const event=native.events.find(e=>e.id==='avvistamento-fauna');
   if(!event)throw Error('Evento fauna programmabile non disponibile nel catalogo di riferimento');
   const methods={pressure:PredatorIncidentEngine.pressure,random:PredatorIncidentEngine.random,
     choose:PredatorIncidentEngine.choose,location:PredatorIncidentEngine.location};
   try{
    S.unifiedCatalog=native;S.day=20;S.pending=null;S.eventLab.ledger={};
    S.regions.r1.pop=Math.max(1,S.regions.r1.pop||1);
    PredatorIncidentEngine.pressure=()=>({total:1,chance:1,candidates:[{name:'Cinghiale',aggression:40}]});
    PredatorIncidentEngine.random=(_id,salt)=>salt===1?0:salt===6?0.99:0.5;
    PredatorIncidentEngine.choose=()=>({name:'Cinghiale',aggression:40});
    PredatorIncidentEngine.location=()=> 'campo';
    const countBefore=S.feed.filter(f=>f.title==='Un animale nei dintorni').length;
    const result=PredatorIncidentEngine.tick(S.regions.r1,'r1');
    const diff=S.feed.filter(f=>f.title==='Un animale nei dintorni').length-countBefore;
    if(result?.result!=='avvistamento'||diff!==1||EventSchedule59.count(S.eventLab.ledger['avvistamento-fauna'])!==1)
      throw Error('Avvistamento non attraversa il percorso unico Atlante: '+JSON.stringify({result,diff,ledger:S.eventLab.ledger['avvistamento-fauna']}));
    const signalRows=S.eventLab.signalHistory||[];
    if(signalRows.at(-1)?.outcome!=='accepted'||signalRows.at(-1)?.eventId!=='avvistamento-fauna')throw Error('Storico segnale accettato assente');
    const report=EventLab.diagnostic(),record=report.events.find(e=>e.id==='avvistamento-fauna');
    if(record?.signalHistory?.[0]?.outcome!=='accepted')throw Error('Diagnosi non esporta segnale ricevuto');
    const count=S.feed.filter(f=>f.title==='Un animale nei dintorni').length;
    S.day=5;EventLab.receiveSignal('predator.sighting.safe',{regionId:'r1',species:'Cinghiale'});
    if(S.eventLab.signalHistory.at(-1)?.outcome!=='filtered'||S.feed.filter(f=>f.title==='Un animale nei dintorni').length!==count)
      throw Error('Segnale filtrato non registrato oppure cronaca duplicata');
        if(localStorage.getItem('miociv-v162-unified-pilot-local')!==saveBefore)throw Error('Test motore ha scritto il salvataggio');
   }finally{
    Object.assign(PredatorIncidentEngine,methods);S=JSON.parse(before);
   }
  }
  // Schede editoriali CommunitySignals: il motore decide l'avviso e l'Atlante
  // sostituisce soltanto la resa, senza aggiungere un secondo elemento.
  {
   const originalCatalog=S.unifiedCatalog;
   const keys=[
    ['community.signal.food-shortage','Provviste ordinarie limitate'],
    ['community.signal.health-shortage','Rimedi insufficienti per i feriti'],
    ['community.signal.morale-fragile','Lo spirito della comunità è fragile']
   ];
   try{
    S.unifiedCatalog=JSON.parse(JSON.stringify(originalCatalog));
    keys.forEach(([source,title],i)=>{
     S.unifiedCatalog.events.push({mode:'registry',id:'test-bulletin-'+i,title:'Titolo '+i,
      text:'Contesto: {{segnale}}',conditions:[{...UnifiedConditionBridge511.default('tempo.alba'),value:1}],
      choices:[],delivery:'chronicle',activation:EventSchedule59.defaults(),triggerSource:source});
     const input={kind:'morale',severity:'attention',title,text:'Valore dinamico reale'};
     const output=UnifiedEvents.bulletin(input,input);
     if(output.title!=='Titolo '+i||output.text!=='Contesto: Valore dinamico reale'||output.severity!=='attention')
      throw Error('Bridge segnale editoriale errato: '+JSON.stringify(output));
    });
    UnifiedCatalog44.clean(S.unifiedCatalog);
    if(S.feed.filter(x=>x.title?.startsWith('Titolo ')).length)
     throw Error('Bridge di presentazione ha creato un evento nel feed');
   }finally{S.unifiedCatalog=originalCatalog;}
  }
  // Il filtro di un avviso nativo non deve consumare occorrenze a ogni render.
  {
   const oldDay=S.day,oldGates=S.eventLab.communityGates,oldLedger=JSON.parse(JSON.stringify(S.eventLab.ledger));
   const e={id:'test-community-gate',delivery:'chronicle',choices:[],conditions:[{op:'day.gte',value:10}],
    activation:{mode:'repeat',chance:100,cooldownDays:3,maxOccurrences:null,cooldownFrom:'resolved'}};
   try{
    S.day=9;
    if(EventLab.communityGate(e,'r1'))throw Error('Avviso prima del requisito temporale');
    S.day=10;
    if(!EventLab.communityGate(e,'r1'))throw Error('Avviso ammissibile bloccato');
    const count=EventSchedule59.count(S.eventLab.ledger['test-community-gate@r1']);
    if(!EventLab.communityGate(e,'r1')||EventSchedule59.count(S.eventLab.ledger['test-community-gate@r1'])!==count)
      throw Error('Render ripetuto ha consumato una nuova occorrenza');
    S.day=11;
    if(EventLab.communityGate(e,'r1'))throw Error('Cooldown non rispettato');
   }finally{S.day=oldDay;S.eventLab.ledger=oldLedger;S.eventLab.communityGates=oldGates;}
  }
  // Il gate è indipendente per campo/evento: un allarme sanitario non
  // consuma le occorrenze del morale e viceversa.
  {
   const oldDay=S.day,oldGates=S.eventLab.communityGates,oldLedger=JSON.parse(JSON.stringify(S.eventLab.ledger));
   try{
    S.day=20;S.eventLab.communityGates={};
    for(const id of ['segnale-rimedi-feriti','segnale-morale-fragile']){
     const e={id,delivery:'chronicle',choices:[],conditions:[{op:'day.gte',value:1}],
      activation:{mode:'repeat',chance:100,cooldownDays:4,maxOccurrences:null,cooldownFrom:'resolved'}};
     if(!EventLab.communityGate(e,'r1')||!EventLab.communityGate(e,'r1'))
      throw Error('Gate non attiva '+id);
     if(EventSchedule59.count(S.eventLab.ledger[id+'@r1'])!==1)
      throw Error('Duplicazione stessa alba '+id);
     S.day=21;
     if(EventLab.communityGate(e,'r1'))throw Error('Cooldown ignorato per '+id);
     S.day=20;
    }
   }finally{S.day=oldDay;S.eventLab.ledger=oldLedger;S.eventLab.communityGates=oldGates;}
  }
  // Sandbox delle scelte economiche: usa il motore risorse, ma non scrive la partita.
  {
   const before=JSON.stringify(S),saved=localStorage.getItem('miociv-v162-unified-pilot-local');
   const event={id:'test-crisi',conditions:[],choices:[]};
   const preview=EventLab.sandboxChoice(event,{id:'sostegno',actions:[{op:'morale.delta',value:1}]},null);
   if(!preview.supported||!preview.ok||preview.after.morale!==Math.min(100,S.morale+1))
     throw Error('Anteprima morale non corretta');
   if(JSON.stringify(S)!==before||localStorage.getItem('miociv-v162-unified-pilot-local')!==saved)
     throw Error('Anteprima economica ha modificato partita o salvataggio');
  }
  // Evento decisionale alimentare: verifica contratto, condizione regionale
  // e anteprima reale senza mutare le scorte o il salvataggio.
  {
   const crisis={
    mode:'registry',id:'decisione-crisi-scorte',title:'Il peso delle ultime provviste',
    text:'Le scorte del campo principale scarseggiano.',
    conditions:[
     {op:'state.check',param:'regione.autonomia',compare:'lte',target:'main',value:3,context:''},
     {op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:10,context:''}],
    choices:[
     {id:'pasto-comunitario',label:'Offrire un piccolo pasto',description:'Spende cibo libero, migliora il morale.',
      when:[{op:'state.check',param:'regione.cibo_accessibile',compare:'gte',target:'main',value:2,context:''}],
      actions:[{op:'stock.food.delta',target:'main',value:-2},{op:'morale.delta',value:1}]},
     {id:'conservare-scorte',label:'Conservare le provviste',description:'Nessun cambiamento alle scorte.',actions:[]}],
    delivery:'decision',
    activation:{mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'}};
   const testCatalog=JSON.parse(JSON.stringify(S.unifiedCatalog));
   testCatalog.events.push(crisis);
   UnifiedCatalog44.clean(testCatalog);
   const before=JSON.stringify(S),saved=localStorage.getItem('miociv-v162-unified-pilot-local');
   const preview=EventLab.sandboxChoice(crisis,crisis.choices[0],null);
   if(preview.ok&&(!preview.changes.some(c=>c.resource==='food'&&c.delta===-2)))
     throw Error('Anteprima alimentare non registra il decremento vero');
   if(JSON.stringify(S)!==before||localStorage.getItem('miociv-v162-unified-pilot-local')!==saved)
     throw Error('Anteprima ha modificato partita o salvataggio');
  }
  // Scenario di scarsita' controllato sullo stato vero, non sul valore del lettore.
  S.regions.r1.food=40;S.regions.r1.protectedFood=0;
  const cycle=JSON.parse(JSON.stringify(candidate));
  const first=cycle.events.find(e=>e.id===id);
  first.conditions=[{...UnifiedConditionBridge511.default('civ.evento_completato'),context:followId+'#prima-scelta'}];
  let cyclicRejected=false;
  try{UnifiedCatalog44.clean(cycle);}catch(_){cyclicRejected=true;}
  if(!cyclicRejected)throw Error('Dipendenza circolare non respinta');

  // Validazione: il ritardo e' permesso soltanto per scorte e morale.
  const delayCatalog=JSON.parse(JSON.stringify(candidate));
  const firstDelayed=delayCatalog.events.find(e=>e.id===id);
  firstDelayed.choices[0].actions[0].delayDays=3;
  UnifiedCatalog44.clean(delayCatalog);
  let invalidDelay=false;
  firstDelayed.choices[0].actions[0].delayDays=0;
  try{UnifiedCatalog44.clean(delayCatalog);}catch(_){invalidDelay=true;}
  if(!invalidDelay)throw Error('Delay 0 accettato senza validazione');
  // Scadenza persistita: esegue una volta e resta conclusa dopo una seconda elaborazione.
  S.eventLab.deferred=[{id:'test:una-volta',eventId:id,choiceId:'prima-scelta',dueDay:14,action:{op:'morale.delta',value:1},status:'pending'}];
  const deferredStart=S.morale;
  S.day=13;
  EventLab.processDeferred();
  if(S.morale!==deferredStart||S.eventLab.deferred[0].status!=='pending')throw Error('Differito applicato prima della scadenza');
  S.day=14;
  const deferredResult=EventLab.processDeferred();
  if(deferredResult.done!==1||S.morale!==Math.min(100,deferredStart+1)||S.eventLab.deferred[0].status!=='done')
    throw Error('Conseguenza differita non applicata a scadenza');
  const deferredAfter=S.morale;
  EventLab.processDeferred();
  if(S.morale!==deferredAfter)throw Error('Conseguenza differita duplicata');
  const savedDeferred=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  if(savedDeferred.eventLab.deferred[0].status!=='done')throw Error('Stato differito non salvato');
  S.eventLab.deferred=[];S.day=12;
  UnifiedCatalog44.install(candidate);
  const diagnostic=EventLab.diagnostic();
  if(diagnostic.schema!=='miociv-event-diagnostic/1.0'||diagnostic.day!==S.day||
     !diagnostic.events.some(x=>x.id===id&&Array.isArray(x.conditions)&&Array.isArray(x.choices)))
    throw Error('Report diagnostico reale non restituisce eventi e verifiche');
  const diagBefore=JSON.stringify(S);
  EventLab.diagnostic();
  if(JSON.stringify(S)!==diagBefore)throw Error('La diagnosi ha modificato lo stato reale della partita');

  EventLab.enable();
  // Il catalogo distribuito contiene gia eventi di prova con priorita precedente:
  // farli risolvere normalmente, senza cancellarli o falsificare il loro ledger.
  let activated=false;
  const earlier=[];
  for(let step=0;step<30;step++){
   const fired=EventLab.evaluateNow();
   if(fired&&S.pending?.eventId===id){activated=true;break;}
   if(S.pending?.kind==='registry-lab'){
    const previous=S.pending,ev=EventLab.event(previous);
    if(!ev)throw Error('Evento antecedente non presentabile: '+previous.eventId);
    let done=false;
    for(let i=0;i<ev.choices.length;i++){
     const outcome=EventLab.commit(previous,i,ev.choices[i]);
     if(outcome.ok){done=true;break;}
    }
    if(!done)throw Error('Non si riesce a risolvere evento antecedente: '+previous.eventId);
    earlier.push(previous.eventId);
   }
   S.day++;
  }
  if(!activated||S.pending?.eventId!==id)throw Error('Evento non attivato dal motore dopo 30 albe di laboratorio; precedenti: '+earlier.join(','));
  const live=EventLab.current().drafts.find(e=>e.id===id);
  if(EventLab.availableChoices(live).length!==1)throw Error('Scelta con requisito valido non mostrata');
  const blocked=JSON.parse(JSON.stringify(live));
  blocked.choices[0].when=[{...UnifiedConditionBridge511.default('tempo.alba'),compare:'gte',value:9999}];
  if(EventLab.availableChoices(blocked).length!==0)throw Error('Scelta con requisito falso ancora disponibile');
  const initialMorale=S.morale;
  const settlement=ResourceEventDelta57.settlements(S)[0];
  const initialFood=settlement.food;
  const p=S.pending,ev=EventLab.event(p);
  if(!ev||!ev.choices.some(c=>c[2]==='prima-scelta'))throw Error('Decisione non presentata');
  const result=EventLab.commit(p,0,ev.choices[0]);
  if(!result.ok||S.pending)throw Error('Decisione non confermata: '+JSON.stringify(result));
  const expected=Math.min(100,initialMorale+1);
  if(S.morale!==expected)throw Error('Motore effetti: morale '+S.morale+' atteso '+expected);
  if(S.regions[settlement.id].food!==initialFood-1)throw Error('Consumo scorte non registrato: '+S.regions[settlement.id].food+' atteso '+(initialFood-1));
  const completed=EventAdapter.readParam('civ.evento_completato',{}, {contextKey:id});
  if(completed!==true)throw Error('Collegamento a evento registrato non leggibile');
  if(EventAdapter.readParam('civ.evento_completato',{}, {contextKey:id+'#prima-scelta'})!==true||
     EventAdapter.readParam('civ.evento_completato',{}, {contextKey:id+'#scelta-mai-presa'})!==false)
   throw Error('Collegamento al ramo della scelta errato');
  const linked=UnifiedConditionBridge511.default('civ.evento_completato');
  linked.context=id+'#prima-scelta';linked.value=true;
  if(!UnifiedConditionBridge511.valid(linked)||!UnifiedConditionBridge511.observe(linked, c=>UnifiedConditionBridge511.readGame(c)).pass)
   throw Error('Una condizione collegata a evento concluso non risulta soddisfatta');
  const ledger=S.eventLab.ledger[id];
  if(ledger?.status!=='done'||ledger.count!==1)throw Error('Registro dell evento non persistente');
  const persisted=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  if(persisted?.eventLab?.ledger[id]?.status!=='done')throw Error('Salvataggio non contiene la decisione');
  S=JSON.parse(JSON.stringify(persisted));S.day+=1;
  const follow=EventLab.current().drafts.find(e=>e.id===followId);
  if(!follow)throw Error('Secondo evento non importato');
  if(!UnifiedConditionBridge511.observe(follow.conditions[0],c=>UnifiedConditionBridge511.readGame(c)).pass)
    throw Error('Collegamento causale non verificato dopo il primo evento');
  let followActivated=false;
  for(let step=0;step<30;step++){
   const fired=EventLab.evaluateNow();
   if(fired&&S.pending?.eventId===followId){followActivated=true;break;}
   if(S.pending?.kind==='registry-lab'){
    const earlier=S.pending,shown=EventLab.event(earlier);
    if(!shown)throw Error('Evento intermedio non presentabile: '+earlier.eventId);
    let done=false;
    for(let i=0;i<shown.choices.length;i++)if(EventLab.commit(earlier,i,shown.choices[i]).ok){done=true;break;}
    if(!done)throw Error('Evento intermedio non risolvibile: '+earlier.eventId);
   }
   S.day++;
  }
  if(!followActivated||S.pending?.eventId!==followId)throw Error('Secondo evento non attivato dopo il primo');
  const second=S.pending,decision=EventLab.event(second);
  if(!decision||!EventLab.commit(second,0,decision.choices[0]).ok)
   throw Error('Secondo evento non risolto');
  if(S.eventLab.ledger[followId]?.status!=='done')throw Error('Manca la conclusione del seguito');
  const afterBoth=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  S=JSON.parse(JSON.stringify(afterBoth));S.day++;
  const twice=EventLab.evaluateNow();
  if((twice&&[id,followId].includes(S.pending?.eventId))||S.eventLab.ledger[id].count!==1||S.eventLab.ledger[followId].count!==1)throw Error('Duplicazione dopo caricamento');

  // E2E aggiuntivo: un vero commit pianifica l'effetto anziché eseguirlo immediatamente.
  const deferredEvent=S.unifiedCatalog.events.find(e=>e.id===id);
  deferredEvent.choices[0].actions[0].delayDays=2;
  const deferredKey='registry:'+id+':test-differito';
  const dueFrom=S.day,foodBeforeDeferred=S.regions[settlement.id].food;
  S.eventLab.ledger[id]=EventSchedule59.pending(null,deferredKey,S.day);
  S.pending={kind:'registry-lab',eventId:id,occurrenceKey:deferredKey,ledgerId:id,speciesName:null};
  const pendingView=EventLab.event(S.pending);
  if(!pendingView)throw Error('Decisione differita non presentabile');
  const committedDeferred=EventLab.commit(S.pending,0,pendingView.choices[0]);
  if(!committedDeferred.ok||S.regions[settlement.id].food!==foodBeforeDeferred)
   throw Error('Differimento applicato subito o commit non riuscito');
  if(S.eventLab.deferred?.length!==1||S.eventLab.deferred[0].dueDay!==dueFrom+2)
   throw Error('Coda differita non creata dal commit reale');
  S=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  S.day=dueFrom+1;EventLab.processDeferred();
  if(S.regions[settlement.id].food!==foodBeforeDeferred)throw Error('Stock modificato prima della scadenza');
  S.day=dueFrom+2;EventLab.processDeferred();
  if(S.regions[settlement.id].food!==foodBeforeDeferred-1||S.eventLab.deferred[0].status!=='done')
   throw Error('Stock differito non applicato nel giorno previsto');
  const afterDue=S.regions[settlement.id].food;
  S=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  EventLab.processDeferred();
  if(S.regions[settlement.id].food!==afterDue)throw Error('Stock differito duplicato dopo ricaricamento');
  // Verifica dedicata del contratto del nuovo evento decisionale.
  {
   const event={mode:'registry',id:'decisione-crisi-scorte',title:'Il peso delle ultime provviste',
    text:'Una decisione sulle riserve alimentari.',
    conditions:[{op:'state.check',param:'regione.autonomia',compare:'lte',target:'main',value:3,context:''},{op:'day.gte',value:10}],
    choices:[
     {id:'pasto-comunitario',label:'Pasto comunitario',description:'Spendere due cibo',
      when:[{op:'state.check',param:'regione.cibo_accessibile',compare:'gte',target:'main',value:2,context:''}],
      actions:[{op:'stock.food.delta',target:'main',value:-2},{op:'morale.delta',value:1}]},
     {id:'conservare-scorte',label:'Conservare',description:'Non spendere cibo',actions:[]}],
    delivery:'decision',activation:EventSchedule59.defaults()};
   const catalog=JSON.parse(JSON.stringify(S.unifiedCatalog));
   catalog.events.push(event);
   UnifiedCatalog44.clean(catalog);
   const initial=JSON.stringify(S);
   const storage=localStorage.getItem('miociv-v162-unified-pilot-local');
   try{
    S.unifiedCatalog=JSON.parse(JSON.stringify(S.unifiedCatalog));
    S.unifiedCatalog.events=S.unifiedCatalog.events.filter(x=>x.mode==='native-presentation');
    S.unifiedCatalog.events.push(event);
    S.pending=null;S.expeditionReports=[];S.day=20;
    S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
    const region=ResourceEventDelta57.settlements(S)[0];
    if(!region)throw Error('Nessun campo abitato');
    region.food=1;region.protectedFood=0;
    if(EventLab.availableChoices(event).length!==1)throw Error('Pasto visibile senza cibo');
    region.food=2.5;
    if(EventLab.availableChoices(event).length!==2)throw Error('Pasto assente con cibo disponibile');
    if(!UnifiedConditionBridge511.observe(event.conditions[0],x=>UnifiedConditionBridge511.readGame(x)).pass)throw Error('Crisi non rilevata');
    const food=region.food,morale=S.morale;
    const ration=JSON.stringify(S.rationPolicy),rights=JSON.stringify(S.social?.rights);
    if(!EventLab.evaluateNow()||S.pending?.eventId!==event.id)throw Error('Attivazione fallita');
    const choice=EventLab.event(S.pending)?.choices?.[0];
    if(!choice)throw Error('Scelta non esposta');
    const result=EventLab.commit(S.pending,0,choice);
    if(!result.ok)throw Error('Commit fallito: '+result.message);
    if(Math.abs(S.regions[region.id].food-(food-2))>1e-8||S.morale!==Math.min(100,morale+1))throw Error('Effetti scorte/morale errati');
    if(JSON.stringify(S.rationPolicy)!==ration||JSON.stringify(S.social?.rights)!==rights)throw Error('Politiche alimentari alterate');
    const loaded=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
    if(Math.abs(loaded.regions[region.id].food-S.regions[region.id].food)>1e-8||loaded.eventLab.ledger[event.id]?.status!=='done')throw Error('Salvataggio non persistente');
   }finally{
    S=JSON.parse(initial);
    if(storage===null)localStorage.removeItem('miociv-v162-unified-pilot-local');
    else localStorage.setItem('miociv-v162-unified-pilot-local',storage);
   }
   const preview=EventLab.sandboxChoice(event,event.choices[0],null);
   if(!preview.supported||!preview.isolated)throw Error('Anteprima risorse non disponibile');
  }
  // Seconda decisione: morale fragile, tre scelte, requisiti di cibo e commit.
  {
   const backup=JSON.stringify(S),saved=localStorage.getItem('miociv-v162-unified-pilot-local');
   try{
    const req={op:'state.check',param:'regione.cibo_accessibile',compare:'gte',target:'main',value:2,context:''};
    const event={mode:'registry',id:'consiglio-morale-fragile',title:'Voci intorno al fuoco',
     text:'Gli abitanti chiedono un confronto.',conditions:[{op:'state.check',param:'civ.morale',compare:'lte',target:'global',value:35,context:''}],
     choices:[{id:'assemblea',label:'Assemblea',description:'Dialogo',actions:[{op:'morale.delta',value:1}]},
      {id:'convivio',label:'Pasto collettivo',description:'Cibo per morale',when:[req],
       actions:[{op:'stock.food.delta',target:'main',value:-2},{op:'morale.delta',value:2}]},
      {id:'rinviare',label:'Rinvio',description:'Nessuna risposta',actions:[{op:'morale.delta',value:-1}]}],
     delivery:'decision',activation:EventSchedule59.defaults()};
    const cat=JSON.parse(JSON.stringify(S.unifiedCatalog));cat.events=cat.events.filter(x=>x.mode==='native-presentation');cat.events.push(event);
    UnifiedCatalog44.clean(cat);
    S.unifiedCatalog=cat;S.day=20;S.morale=30;S.pending=null;S.expeditionReports=[];
    S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
    const camp=ResourceEventDelta57.settlements(S)[0];
    if(!camp)throw Error('Nessun campo per prova morale');
    camp.food=1;camp.protectedFood=0;
    if(EventLab.availableChoices(event).length!==2)throw Error('Requisiti del pasto non applicati');
    camp.food=3;
    if(EventLab.availableChoices(event).length!==3)throw Error('Scelte del consiglio incomplete');
    const initialFood=camp.food;
    if(!EventLab.evaluateNow()||S.pending?.eventId!==event.id)throw Error('Consiglio non attivato');
    const offered=EventLab.event(S.pending)?.choices||[];
    const index=offered.findIndex(choice=>choice[2]==='convivio');
    if(index<0)throw Error('Convivio non visibile');
    const response=EventLab.commit(S.pending,index,offered[index]);
    if(!response.ok||S.morale!==32||Math.abs(S.regions[camp.id].food-(initialFood-2))>1e-8)
     throw Error('Conseguenze del consiglio non applicate');
    const restored=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
    if(restored.eventLab.ledger[event.id]?.status!=='done'||restored.morale!==32)throw Error('Consiglio non persistito');
   }finally{
    S=JSON.parse(backup);
    if(saved===null)localStorage.removeItem('miociv-v162-unified-pilot-local');
    else localStorage.setItem('miociv-v162-unified-pilot-local',saved);
   }
  }
  // Catena decisionale: solo il ramo assemblea sblocca il seguito.
  {
   const original=JSON.stringify(S);
   try{
    const link={op:'state.check',param:'civ.evento_completato',compare:'eq',
     target:'global',value:true,context:'consiglio-morale-fragile#assemblea'};
    const pass=()=>UnifiedConditionBridge511.observe(link,c=>UnifiedConditionBridge511.readGame(c)).pass;
    S.eventLab.ledger={};
    if(pass())throw Error('Catena attiva senza assemblea');
    S.eventLab.ledger['consiglio-morale-fragile']={status:'done',key:'test',day:20,
     choiceId:'rinviare',resolvedDay:20,delivery:'decision'};
    if(pass())throw Error('Catena attiva dopo scelta sbagliata');
    S.eventLab.ledger['consiglio-morale-fragile'].choiceId='assemblea';
    if(!pass())throw Error('Catena non attiva dopo assemblea');
    const reloaded=JSON.parse(JSON.stringify(S));
    S=reloaded;
    if(!pass())throw Error('Legame perduto dopo ricaricamento');
   }finally{S=JSON.parse(original);}
  }
  // Catene ramificate: ogni scelta precedente sblocca un solo seguito.
  {
   const original=JSON.stringify(S),saved=localStorage.getItem('miociv-v162-unified-pilot-local');
   try{
    const branches=['assemblea','convivio','rinviare'];
    const successors=['dopo-assemblea-al-fuoco','dopo-convivio-al-fuoco','dopo-rinvio-al-fuoco'];
    const rule=choice=>({op:'state.check',param:'civ.evento_completato',compare:'eq',target:'global',
     value:true,context:'consiglio-morale-fragile#'+choice});
    for(let i=0;i<branches.length;i++){
     S.eventLab.ledger={'consiglio-morale-fragile':{status:'done',key:'branch',day:20,
       resolvedDay:20,choiceId:branches[i],delivery:'decision'}};
     for(let j=0;j<branches.length;j++){
      const ok=UnifiedConditionBridge511.observe(rule(branches[j]),c=>UnifiedConditionBridge511.readGame(c)).pass;
      if(ok!==(i===j))throw Error('Ramo erroneo: '+branches[i]+' / '+successors[j]);
     }
    }
    // Scenario di una conseguenza differita reale senza duplicazioni.
    const main=ResourceEventDelta57.settlements(S)[0];
    if(!main)throw Error('Nessun campo per test catene');
    S.day=24;S.morale=40;
    const due={id:'ramo:ascoltare:0',eventId:'dopo-rinvio-al-fuoco',choiceId:'ascoltare',
      dueDay:26,action:{op:'morale.delta',value:1},status:'pending'};
    S.eventLab.deferred=[due];
    const before=S.morale;
    EventLab.processDeferred();
    if(S.morale!==before)throw Error('Conseguenza anticipata');
    S.day=26;EventLab.processDeferred();
    if(S.morale!==before+1||S.eventLab.deferred[0].status!=='done')throw Error('Conseguenza differita mancante');
    S=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
    EventLab.processDeferred();
    if(S.morale!==before+1)throw Error('Conseguenza differita duplicata');
   }finally{
    S=JSON.parse(original);
    if(saved===null)localStorage.removeItem('miociv-v162-unified-pilot-local');
    else localStorage.setItem('miociv-v162-unified-pilot-local',saved);
   }
  }
  // Sequenza completa: consiglio -> scelta assemblea -> seguito -> commit persistito.
  {
   const initial=JSON.stringify(S),storage=localStorage.getItem('miociv-v162-unified-pilot-local');
   try{
    const activation=EventSchedule59.defaults();
    const mainEvent={mode:'registry',id:'consiglio-morale-fragile',title:'Voci intorno al fuoco',
     text:'La comunita discute.',conditions:[{op:'day.gte',value:10}],
     choices:[{id:'assemblea',label:'Assemblea',description:'Confronto',actions:[{op:'morale.delta',value:1}]},
      {id:'rinviare',label:'Rinvio',description:'Rimandare',actions:[]}],
     delivery:'decision',activation};
    const followEvent={mode:'registry',id:'dopo-assemblea-al-fuoco',title:'Le parole diventano impegno',
     text:'Il seguito del confronto.',conditions:[{op:'state.check',param:'civ.evento_completato',
       compare:'eq',target:'global',value:true,context:'consiglio-morale-fragile#assemblea'}],
     choices:[{id:'dialogo-continuo',label:'Proseguire',description:'Nessuna spesa',actions:[]}],
     delivery:'decision',activation};
    const cat=JSON.parse(JSON.stringify(S.unifiedCatalog));
    cat.events=cat.events.filter(x=>x.mode==='native-presentation');
    cat.events.push(mainEvent,followEvent);UnifiedCatalog44.clean(cat);
    S.unifiedCatalog=cat;S.day=20;S.pending=null;S.expeditionReports=[];
    S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
    if(!EventLab.evaluateNow()||S.pending?.eventId!==mainEvent.id)
      throw Error('Evento iniziale non attivato');
    const first=EventLab.event(S.pending)?.choices?.[0];
    if(!first||first[2]!=='assemblea')throw Error('Scelta assemblea assente');
    if(!EventLab.commit(S.pending,0,first).ok)throw Error('Scelta assemblea non applicata');
    S=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
    S.day=21;S.eventLab.lastActivationDay=null;
    if(!EventLab.evaluateNow()||S.pending?.eventId!==followEvent.id)
      throw Error('Evento concatenato non attivato');
    const second=EventLab.event(S.pending)?.choices?.[0];
    if(!second||second[2]!=='dialogo-continuo')throw Error('Scelta del seguito assente');
    if(!EventLab.commit(S.pending,0,second).ok)throw Error('Scelta del seguito non applicata');
    const persisted=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
    if(persisted.eventLab.ledger[mainEvent.id]?.choiceId!=='assemblea'||
       persisted.eventLab.ledger[followEvent.id]?.choiceId!=='dialogo-continuo')
      throw Error('Catena completa non persistita');
   }finally{
    S=JSON.parse(initial);
    if(storage===null)localStorage.removeItem('miociv-v162-unified-pilot-local');
    else localStorage.setItem('miociv-v162-unified-pilot-local',storage);
   }
  }
  out.ok=true;out.id=id;out.follow=followId;out.activated=activated;out.moraleFrom=initialMorale;out.moraleTo=S.morale;out.foodFrom=initialFood;out.foodTo=initialFood-1;out.repeatPrevented=!twice;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-e2e';el.textContent=JSON.stringify(out);document.body.append(el);
})();`.replace('__CATALOG__',JSON.stringify(a.catalog)).replace('__ID__',JSON.stringify(a.id)).replace('__FOLLOW__',JSON.stringify(a.follow));
 const g=check('Gioco',game);
 console.log('PASS E2E editor Atlas → JSON validato → Gioco → scelta → effetti → salvataggio → non duplicazione',JSON.stringify({id:a.id,conditions:a.conditions,operations:a.operations,moraleFrom:g.moraleFrom,moraleTo:g.moraleTo}));
}finally{fs.rmSync(folder,{recursive:true,force:true});}
