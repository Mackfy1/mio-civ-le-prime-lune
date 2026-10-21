// Browser test Studio, separato dal test reale del motore (test_editor.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto');
function browserProbe(){
 const out={ok:false};
 try{
  const root=document.getElementById('atlasStudioApp');
  if(!root||!document.body.classList.contains('atlas-studio-mode'))throw Error('Nuova UI assente · ponte='+!!window.AtlasCatalogAPI+' · registro='+(typeof window.AtlasUniversalRegistry)+' · classe='+document.body.className+' · jsErrors='+JSON.stringify(window.__studioErrors||[])+' · ultimo elemento='+document.body.lastElementChild?.outerHTML.slice(0,360));
  if(getComputedStyle(document.getElementById('catalog44Dialog')).display!=='none')throw Error('Vecchio editor visibile');
  if(!window.AtlasCatalogAPI)throw Error('Ponte catalogo assente');
  const nativeCatalog=window.AtlasCatalogAPI.snapshot().events.filter(e=>e.mode==='native-presentation');
  if(!nativeCatalog.length)throw Error('Contratti nativi non preservati');
  const allowedNative=nativeCatalog.filter(e=>!['origin','tutorial'].includes(e.kind));
  const excludedNative=nativeCatalog.filter(e=>['origin','tutorial'].includes(e.kind));
  const visibleIds=new Set([...root.querySelectorAll('#stEventList [data-act="select"]')].map(x=>x.dataset.info));
  if(allowedNative.some(e=>!visibleIds.has(e.id))||excludedNative.some(e=>visibleIds.has(e.id)))
    throw Error('Censimento nativi nell’editor incoerente: '+allowedNative.length+' ammessi, '+excludedNative.length+' esclusi');
  if(root.querySelector('#stFilter'))throw Error('Il filtro nativo esiste ancora nello Studio');
  const archiveButton=root.querySelector('[data-act="view"][data-info="archive"]');
  if(!archiveButton)throw Error('Archivio consultabile assente');
  // Non aprire l'archivio prima della prova funzionale: la verifica strutturale
  // della separazione e' gia' coperta dal filtro e dalla navigazione.

  const click=(action,info)=>{const sel='[data-act="'+action+'"]'+(info!==undefined?'[data-info="'+info+'"]':'');const e=root.querySelector(sel);if(!e)throw Error('Pulsante non trovato: '+sel);e.click();};
  const update=(kind,key,val,i=null,j=null)=>{
   const selector='[data-kind="'+kind+'"][data-key="'+key+'"]'+(i!==null?'[data-i="'+i+'"]':'')+(j!==null?'[data-j="'+j+'"]':'');
   const e=root.querySelector(selector);if(!e)throw Error('Campo mancante: '+selector);
   e.value=String(val);e.dispatchEvent(new Event('change',{bubbles:true}));
   if(root.querySelector('#stMessage')?.textContent.includes('non salvata'))throw Error(root.querySelector('#stMessage').textContent);
  };
  click('select','prima-voce');
  for(const tab of ['identity','activation','targets','choices','links','test']){
    click('section',tab);
    if(tab==='identity'&&root.querySelector('[data-kind="native"][data-key="text"]')?.value==='{{originale}}')throw Error('Narrazione nativa ancora nascosta nel segnaposto');
    if(!root.querySelector('.st-panel'))throw Error('Scheda nativa '+tab+' priva di contenuto');
  }
  // Ogni nativo ammesso deve offrire davvero tutte e sei le viste,
  // e il segnaposto storico non deve diventare un editor vuoto.
  for(const native of allowedNative){
    click('select',native.id);
    click('section','identity');
    const narrative=root.querySelector('[data-kind="native"][data-key="text"]');
    if(!narrative)throw Error('Narrazione nativa non editabile: '+native.id);
    if(native.text==='{{originale}}'&&!narrative.value.trim())
      throw Error('Anteprima storica assente: '+native.id);
    for(const section of ['activation','targets','choices','links','test']){
      click('section',section);
      if(!root.querySelector('.st-panel'))throw Error('Scheda '+section+' assente per '+native.id);
    }
  }
  // Nuova catena: le conseguenze istituzionali devono essere modificabili
  // dalla stessa scheda usata dagli eventi creati da zero.
  click('select','governo-fondazione');
  click('section','choices');
  const originalPilot=window.AtlasCatalogAPI.snapshot();
  const councilIndex=originalPilot.events.find(e=>e.id==='governo-fondazione').choices.findIndex(c=>c.actions[0].government==='council');
  if(councilIndex<0)throw Error('Consiglio programmabile mancante');
  update('action','authority',5,councilIndex,0);
  if(window.AtlasCatalogAPI.snapshot().events.find(e=>e.id==='governo-fondazione').choices[councilIndex].actions[0].authority!==5)
    throw Error('Autorità programmabile non modificabile nel vero editor');
  click('select','governo-riconoscimento');
  click('section','choices');
  update('action','force',2,0,0);
  update('action','learningFactor',1.03,0,0);
  const chosenAction=window.AtlasCatalogAPI.snapshot().events.find(e=>e.id==='governo-riconoscimento').choices[0].actions[0];
  if(chosenAction.force!==2||chosenAction.learningFactor!==1.03)
    throw Error('Effetti culturali programmabili non salvati');
  window.AtlasCatalogAPI.apply(originalPilot);
  // Nativi ammessi: accesso, modifica reale delle scelte e validazione del contratto.
  click('select','prima-voce');
  click('section','choices');
  const nativeEditor=root.querySelector('[data-kind="native-choice"][data-key="label"][data-i="0"]');
  if(!nativeEditor||root.querySelector('[data-kind="native-json"][data-key="choices"]'))
    throw Error('La scheda nativa mostra ancora JSON grezzo invece delle scelte editabili');
  const originalNative=window.AtlasCatalogAPI.snapshot();
  const firstNative=originalNative.events.find(e=>e.id==='prima-voce');
  if(!firstNative?.choices?.length)throw Error('Scelte native non disponibili');
  update('native-choice','label','Scelta nativa collaudata');
  const updatedNative=window.AtlasCatalogAPI.snapshot().events.find(e=>e.id==='prima-voce');
  if(updatedNative.choices[0].label!=='Scelta nativa collaudata')throw Error('Modifica del testo scelta non persistita');
  if(updatedNative.choices[0].id!==firstNative.choices[0].id)throw Error('ID tecnico scelta nativa alterato');
  window.AtlasCatalogAPI.apply(originalNative);
  click('select','prima-voce');
  click('section','choices');
  if(root.querySelector('[data-kind="native-choice"][data-key="label"][data-i="0"]')?.value==='Scelta nativa collaudata')
    throw Error('Ripristino prova native fallito');
  // Contratti sociali: campo temporale realmente interpretato da SocialEngine.tick.
  click('select','prima-voce');
  click('section','activation');
  const socialDay=root.querySelector('[data-kind="native-start"][data-key="nativeStartDay"]');
  if(!socialDay)throw Error('Editor prima alba evento sociale assente');
  socialDay.value='33';
  socialDay.dispatchEvent(new Event('change',{bubbles:true}));
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='prima-voce')?.nativeStartDay!==33)
    throw Error('Prima alba sociale non persistita nel catalogo');
  // La Prima Voce deve configurare un punteggio realmente usato da adoptInstitution.
  click('select','prima-voce');
  click('section','choices');
  const governance=root.querySelector('[data-kind="institution-authority"][data-key="council"]');
  if(!governance)throw Error('Editor governi di Prima Voce assente');
  governance.value='4';
  governance.dispatchEvent(new Event('change',{bubbles:true}));
  const foundation=window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='prima-voce')?.foundation;
  if(foundation?.authorityPoints?.council!==4)throw Error('Punteggio del consiglio non persistito');
  // Controllare anche la validazione dell'intero catalogo e l'identita' degli altri governi.
  if(!['chief','assembly','guides'].every(id=>Number.isInteger(foundation.authorityPoints[id])))
    throw Error('La configurazione delle istituzioni ha cancellato altri governi');
  // Due schede, una catena: i criteri si modificano dal secondo evento,
  // il motore storico usa il contratto del primo senza doppia esecuzione.
  click('select','criteri-guide');
  click('section','choices');
  const councilCriterion=root.querySelector('[data-kind="leadership-axis"][data-key="council|memoria|tradition"]');
  if(!councilCriterion)throw Error('Editor dei criteri delle guide assente');
  councilCriterion.value='-2';
  councilCriterion.dispatchEvent(new Event('change',{bubbles:true}));
  const linked=window.AtlasCatalogAPI.snapshot().events.find(e=>e.id==='prima-voce')?.foundation?.criteria?.council?.memoria;
  if(linked?.deltas?.tradition!==-2)throw Error('Seconda scheda non aggiorna la conseguenza reale del governo');
  if(!root.querySelector('[data-act="select"][data-info="prima-voce"]'))throw Error('Collegamento esplicito tra schede mancante');
  // Spedizioni: la scelta dell'editor aggiorna il parametro letto dal flusso originale.
  click('select','sped-isolamento');
  click('section','activation');
  const expeditionDelay=root.querySelector('[data-kind="expedition-delay"][data-key="expeditionExtraDelay"]');
  if(!expeditionDelay)throw Error('Editor ritardo spedizione assente');
  expeditionDelay.value='2';
  expeditionDelay.dispatchEvent(new Event('change',{bubbles:true}));
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='sped-isolamento')?.expeditionExtraDelay!==2)
    throw Error('Ritardo spedizione non persistito');
  // Rimozione editoriale e disattivazione effettiva non sono sinonimi.
  click('select','predatore-caccia');
  click('section','activation');
  const nativeDay=root.querySelector('[data-kind="native-start"][data-key="nativeStartDay"]');
  if(!nativeDay)throw Error('Editor giorno attivazione predatore assente');
  nativeDay.value='55';
  nativeDay.dispatchEvent(new Event('change',{bubbles:true}));
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='predatore-caccia')?.nativeStartDay!==55)throw Error('Prima alba predatore non persiste nel catalogo');
  click('toggle-native');
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='predatore-caccia')?.disabled!==true)
   throw Error('Disattivazione predatore non registrata');
  click('toggle-native');
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='predatore-caccia')?.disabled===true)
   throw Error('Riattivazione predatore non registrata');
  click('select','la-vita-segue-il-suo-corso');
  const oldConfirm=window.confirm;window.confirm=()=>true;
  try{click('delete');}finally{window.confirm=oldConfirm;}
  if(window.AtlasCatalogAPI.snapshot().events.some(x=>x.id==='la-vita-segue-il-suo-corso'))
   throw Error('Rimozione editoriale nativa ripristinata indebitamente dal validatore');
  click('view','archive');
  click('restore-native','la-vita-segue-il-suo-corso');
  if(!window.AtlasCatalogAPI.snapshot().events.some(x=>x.id==='la-vita-segue-il-suo-corso'))
   throw Error('Ripristino collegamento nativo fallito');
  click('view','registry');
  const indexed=JSON.parse(document.getElementById('universalRegistryData').textContent);
  if(root.querySelectorAll('.st-registry-entry').length!==125)throw Error('Registro non mostra tutti i 125 lettori');
  if(!root.querySelector('.st-registry-entry')?.textContent.includes('Tipo')) {
    root.querySelector('.st-registry-entry')?.setAttribute('open','');
  }
  if(!root.querySelector('.st-registry-entry .st-registry-details')?.textContent.includes('Confronti disponibili'))
    throw Error('Scheda parametro priva dei metadati di confronto');
  click('registryTab','operations');
  if(root.querySelectorAll('.st-registry-entry').length!==24)throw Error('Registro non mostra tutte le 24 operazioni');
  if(!root.querySelector('.st-registry-entry .st-registry-details')?.textContent.includes('Argomenti dichiarati'))
    throw Error('Scheda operazione priva dei campi');
  const searchInput=root.querySelector('#stRegistrySearch');
  searchInput.value='morale.delta';
  searchInput.dispatchEvent(new Event('input',{bubbles:true}));
  if(root.querySelectorAll('.st-registry-entry').length!==1)throw Error('Ricerca operazioni non funzionante');
  click('registryTab','parameters');
  const freshSearch=root.querySelector('#stRegistrySearch');
  freshSearch.value='';
  freshSearch.dispatchEvent(new Event('input',{bubbles:true}));
  if(root.querySelectorAll('.st-registry-entry').length!==indexed.parameters.length)
    throw Error('Ricerca parametri non recupera tutte le voci');
  click('view','edit');
  click('select','avvistamento-fauna');
  const trialCatalog=window.AtlasCatalogAPI.snapshot();
  const pilot=trialCatalog.events.find(e=>e.id==='avvistamento-fauna');
  pilot.conditions.find(c=>c.param==='tempo.alba').value=10;
  window.AtlasCatalogAPI.apply(trialCatalog);
  click('section','test');
  if(!root.textContent.includes('Simulazione editoriale isolata'))throw Error('Banco di prova isolato non presente');
  if(!root.textContent.includes('BLOCCATO'))throw Error('Prima dell’alba minima il banco deve bloccare la cronaca');
  update('trial','trialDay',20);
  if(!root.textContent.includes('CONDIZIONI VERIFICATE'))throw Error('Soglia alba non verificata nel banco');
  update('trial','trialPresent','false');
  if(!root.textContent.includes('manca il segnale richiesto'))throw Error('Origine segnale ignorata nel banco');
  update('trial','trialPresent','true');
  if(!root.textContent.includes('durante la caccia'))throw Error('Payload narrativo di prova non mostrato');
  click('new');
  const first=window.AtlasCatalogAPI.snapshot().events.filter(x=>x.mode==='registry').at(-1).id;
  update('event','title','Le Scorte nella Notte');
  update('event','text','Le provviste stanno per finire. Il popolo deve decidere.');
  click('section','activation');
  update('event','conditionMode','or');
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===first).conditionMode!=='or')throw Error('Modalità OR non salvata');
  update('condition','param','regione.cibo_accessibile',0);
  update('condition','compare','lt',0);
  update('condition','value',50,0);
  click('add-condition');
  update('condition','op','nutrition.debt',1);
  const specialist=window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===first).conditions[1];
  if(specialist.op!=='nutrition.debt')throw Error('Condizione nutrizionale non creata tramite lo Studio');
  click('remove-condition','1');

  click('section','choices');
  update('choice','label','Ridistribuire',0);
  click('add-action','0');
  update('action','value',-1,0,0);
  click('toggle-delay','0:0');
  const delayed=window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===first).choices[0].actions[0];
  if(delayed.delayDays!==1)throw Error('Effetto differito non salvato');
  update('action','delayDays',3,0,0);
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===first).choices[0].actions[0].delayDays!==3)
    throw Error('Ritardo in albe non persistito');
  click('toggle-delay','0:0');
  click('section','targets');
  update('action','target','r1',0,0);
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===first).choices[0].actions[0].target!=='r1')throw Error('Destinatario non salvato');
  update('action','target','main',0,0);
  click('section','choices');

  click('add-action','0');
  update('action','op','morale.delta',0,1);
  update('action','value',2,0,1);
  click('add-requirement','0');
  update('requirement','compare','gte',0,0);
  update('requirement','value',1,0,0);
  const current=window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===first);
  if(current?.title!=='Le Scorte nella Notte'||current.conditions[0].param!=='regione.cibo_accessibile'||current.conditions[0].compare!=='lt'||current.conditions[0].value!==50)throw Error('Narrazione/condizioni non persistite');
  if(current.choices[0].actions[0].value!==-1||current.choices[0].actions[1].op!=='morale.delta'||current.choices[0].when[0].value!==1)throw Error('Effetti/requisiti non persistiti');
  click('new');
  const second=window.AtlasCatalogAPI.snapshot().events.filter(x=>x.mode==='registry').at(-1).id;
  if(first===second)throw Error('ID duplicato');
  click('section','links');
  update('linkControl','source',first);
  update('linkControl','choice',first+'#scelta-1');
  click('add-link');
  const later=window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===second);
  if(!later.conditions.some(c=>c.param==='civ.evento_completato'&&c.context===first+'#scelta-1'))throw Error('Collegamento causale non salvato');
  // Un nativo reale puo' essere sorgente di un evento nuovo, non un secondo motore.
  const nativeSource=window.AtlasCatalogAPI.snapshot().events.find(x=>x.id==='predatore-caccia');
  const branch=nativeSource?.choices?.[0]?.id;
  if(!branch)throw Error('Ramo nativo non disponibile');
  const sourceOptions=[...root.querySelector('[data-kind="linkControl"][data-key="source"]').options];
  if(!sourceOptions.some(o=>o.value===nativeSource.id))throw Error('Nativo non collegabile come predecessore');
  update('linkControl','source',nativeSource.id);
  update('linkControl','choice',nativeSource.id+'#'+branch);
  click('add-link');
  if(!window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===second).conditions.some(c=>c.context===nativeSource.id+'#'+branch))
    throw Error('Collegamento native -> programmabile non persistito');
  click('view','archive');
  const archiveBox=root.querySelector('#stMain')?.textContent||'';
  if(!archiveBox.includes('memoria-scorte'))throw Error('Contratto Memoria delle scorte assente nell’Archivio');
  click('view','timeline');
  if(!root.querySelector('#stMain')?.textContent.includes('Cronologia editoriale'))throw Error('Cronologia separata non disponibile');
  if(!root.querySelector('#stMain')?.textContent.includes('Prima alba configurata: 3'))throw Error('Alba nativa Memoria delle scorte assente dalla cronologia');
  click('timeline-tab','chains');
  if(!root.querySelector('#stMain')?.textContent.includes('Precedenti richiesti nel catalogo'))throw Error('Vista catene senza prerequisiti causali');
  click('timeline-tab','unplaced');
  if(!root.querySelector('#stMain')?.textContent.includes('Da collocare'))throw Error('Vista eventi da collocare assente');
  click('view','map');
  if(!root.querySelector('.st-map svg .st-link'))throw Error('Mappa causale non disegnata');
  const mapSource=root.querySelector('[data-kind="mapControl"][data-key="source"]');
  const mapTarget=root.querySelector('[data-kind="mapControl"][data-key="target"]');
  if(!mapSource||!mapTarget||!root.querySelector('[data-act="map-add-link"]'))throw Error('Editor mappa non presente');
  const srcBefore=root.querySelector('[data-kind="mapControl"][data-key="source"]');srcBefore.value=first;srcBefore.dispatchEvent(new Event('change',{bubbles:true}));
  const targetBefore=root.querySelector('[data-kind="mapControl"][data-key="target"]');targetBefore.value=second;targetBefore.dispatchEvent(new Event('change',{bubbles:true}));
  const deleteEdge=root.querySelector('[data-act="map-remove-link"][data-info="'+second+'|'+first+'#scelta-1"]');
  if(!deleteEdge)throw Error('Rimozione collegamento su mappa non disponibile');
  deleteEdge.click();
  if(window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===second).conditions.some(c=>c.context===first+'#scelta-1'))throw Error('Mappa non rimuove collegamento');
  const src=root.querySelector('[data-kind="mapControl"][data-key="source"]');
  src.value=first;src.dispatchEvent(new Event('change',{bubbles:true}));
  const dst=root.querySelector('[data-kind="mapControl"][data-key="target"]');
  dst.value=second;dst.dispatchEvent(new Event('change',{bubbles:true}));
  const ch=root.querySelector('[data-kind="mapControl"][data-key="choice"]');
  ch.value='scelta-1';ch.dispatchEvent(new Event('change',{bubbles:true}));
  click('map-add-link');
  if(!window.AtlasCatalogAPI.snapshot().events.find(x=>x.id===second).conditions.some(c=>c.context===first+'#scelta-1'))throw Error('Mappa non crea collegamento');

  const saved=JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529'));
  if(!saved||!saved.events.some(e=>e.id===first)||!saved.events.some(e=>e.id===second))throw Error('Persistenza browser assente');
  window.AtlasCatalogAPI.validate(saved);
  click('view','edit');
  click('duplicate');
  if(window.AtlasCatalogAPI.snapshot().events.length!==saved.events.length+1)throw Error('Duplica non ha creato nuovo evento');
  window.confirm=()=>true;
  click('delete');
  if(window.AtlasCatalogAPI.snapshot().events.length!==saved.events.length)throw Error('Elimina non ha rimosso la copia');
  click('export');
  if(!root.querySelector('#stMessage')?.textContent.includes('esportato'))throw Error('Esportazione nuova UI non confermata');
  click('reset');
  if(window.AtlasCatalogAPI.snapshot().events.some(e=>e.id===first))throw Error('Ripristino non ha recuperato il catalogo base');
  out.ok=true;out.first=first;out.second=second;out.events=saved.events.length;
 }catch(err){out.error=String(err.stack||err);}
 const el=document.createElement('pre');el.id='miociv-studio-result';el.textContent=JSON.stringify(out);document.body.append(el);
}
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-studio-'));
try{
 const html=fs.readFileSync(path.join(root,'dist','MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
 fs.writeFileSync(path.join(folder,'studio.html'),html.replace(/<head>/i,'<head><script>window.__studioErrors=[];window.addEventListener("error",e=>window.__studioErrors.push(e.message+" at "+e.lineno));</script>').replace(/<\/body>/i,'<script>('+browserProbe.toString()+')();</script></body>'));
 const stdout=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(path.join(folder,'studio.html')).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024,stdio:['ignore','pipe','pipe']});
 const match=stdout.match(/<pre id="miociv-studio-result">([^<]*)<\/pre>/);assert.ok(match,'Risultato Studio mancante');
 const obj=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.ok(obj.ok,'Studio: '+obj.error);
 console.log('PASS STUDIO: UI autonoma, condizioni, scelte, effetti, legami, mappa, persistenza e validazione',JSON.stringify(obj));
}finally{fs.rmSync(folder,{recursive:true,force:true});}
