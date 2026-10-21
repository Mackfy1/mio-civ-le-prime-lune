/* Atlante Studio — UI completamente autonoma. Nessun motore duplicato.
 * Dipendenza esplicita: AtlasCatalogAPI espone l'unica sorgente del catalogo v3.5.
 * Fallisce in modo visibile se il ponte non e disponibile. */
(function(){
'use strict';
const api=window.AtlasCatalogAPI;
const contracts=window.AtlasStudioContracts||{};
const UnifiedConditionBridge511=contracts.conditions;
const EventSchedule59=contracts.schedule;
const UnifiedSocialContract512=contracts.social;
const UnifiedWorkContract514=contracts.work;
const UnifiedHealthContract513=contracts.health;
const UnifiedFaunaContract515=contracts.fauna;
const SpeciesKnowledgeContract13=contracts.speciesKnowledge;
const EventSpeciesContract529=contracts.speciesEvent;
const specialContracts={
 'nutrition.debt':contracts.health,
 'work.observed':contracts.work,
 'fauna.evidence':contracts.fauna,
 'expedition.evidence':contracts.expedition,
 'settlement.evidence':contracts.settlement,
 'species.match':contracts.speciesEvent
};
const specialNames={
 'nutrition.debt':'Debito nutrizionale',
 'work.observed':'Lavoro osservato',
 'fauna.evidence':'Fauna',
 'expedition.evidence':'Spedizioni',
 'settlement.evidence':'Insediamenti',
 'species.match':'Specie dinamica'
};
const conditionTypes=[['state.check','Parametro reale'],...Object.entries(specialNames).map(([id,label])=>[id,label])];
function defaultSpecial(op){
 if(op==='state.check')return UnifiedConditionBridge511.default('tempo.alba');
 const contract=specialContracts[op];
 if(typeof contract?.defaultCondition!=='function')throw Error('Contratto specialistico non disponibile: '+op);
 return contract.defaultCondition();
}

const by=id=>document.getElementById(id);
const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=x=>JSON.parse(JSON.stringify(x));
const names={eq:'Uguale a',ne:'Diverso da',gt:'Maggiore di',gte:'Almeno',lt:'Minore di',lte:'Al massimo',contains:'Contiene',not_contains:'Non contiene'};
const regions=[['main','Campo principale'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])];
const sections=[['identity','Identità e storia'],['activation','Attivazione'],['targets','Destinatari'],['choices','Scelte ed effetti'],['links','Collegamenti'],['test','Verifica']];
const views=[['edit','✎','Editor'],['map','◇','Mappa'],['archive','▤','Archivio'],['timeline','◷','Cronologia'],['registry','⚙','Registro']];
const state={view:'edit',section:'identity',selected:null,search:'',archiveSearch:'',timelineMode:'time',timelineSelected:'',filter:'registry',group:'',registryTab:'parameters',registrySearch:'',chainSelection:{},diagnostic:null,trialDay:5,trialSignal:'predator.sighting.safe',trialSpecies:'Cinghiale',trialRegion:'Regione di prova',trialLocation:'durante la caccia',trialPresent:true,mapSource:'',mapTarget:'',mapChoice:'*',message:'La nuova interfaccia usa il validatore reale del catalogo.',error:false};
const registry=AtlasUniversalRegistry?.data;
const specs=UnifiedConditionBridge511?.specs||{};
const ops=registry?.operations||[];
const groupName=g=>({
 'Demografia':'Popolazione','Scorte':'Risorse','Politiche':'Società','Cultura':'Società',
 'Direttive':'Lavoro','Memoria':'Società','Produzione':'Lavoro','Artigianato e infrastrutture':'Lavoro',
 'Agricoltura':'Alimentazione','Pesca':'Alimentazione','Allevamento':'Alimentazione','Spedizioni':'Esplorazione',
 'Spostamenti':'Esplorazione','Ambiente':'Ecologia','Conoscenza':'Esplorazione','Abilità':'Lavoro',
 'Attrezzature e usura':'Lavoro','Storia':'Società','Nutrizione':'Alimentazione','Salute':'Salute',
 'Tempo':'Tempo','Società':'Società','Fauna':'Fauna','Ecologia':'Ecologia'}[g]||g||'Altri');
const groups=[...new Set(Object.values(specs).map(s=>groupName(s.group)))].sort((a,b)=>a.localeCompare(b,'it'));
const data=()=>api.snapshot();
const migratedNativeIds={"prima-voce":"governo-fondazione","criteri-guide":"governo-riconoscimento"};
const migratedIds=new Set(Object.keys(migratedNativeIds));
const promotedIds=new Set(Object.values(migratedNativeIds));

const allowed=e=>e.mode==='registry'||(e.mode==='native-presentation'&&!['tutorial','origin'].includes(e.kind));
const current=()=>{const d=data();const replacement=migratedNativeIds[state.selected];if(replacement&&d.events.some(e=>e.id===replacement&&e.mode==='registry'))state.selected=replacement;return d.events.find(e=>e.id===state.selected&&allowed(e))||null;};
function msg(value,error=false){state.message=value;state.error=error;const box=by('stMessage');if(box){box.textContent=value;box.style.color=error?'#ffd2a1':'#bedbcb';}}
function patch(fn,silent=false){
 const oldSelection=state.selected;
 try{const next=data();fn(next);const checked=api.apply(next);state.selected=checked.events.some(e=>e.id===state.selected)?state.selected:checked.events.find(e=>e.mode==='registry')?.id;render();if(!silent)msg('Modifica controllata dal validatore e salvata nel catalogo locale.');return true;}
 catch(err){state.selected=oldSelection;render();msg('Modifica non salvata: '+err.message,true);return false;}
}
function choiceValues(options,value){return options.map(([k,v])=>'<option value="'+esc(k)+'"'+(String(k)===String(value)?' selected':'')+'>'+esc(v)+'</option>').join('');}
function field(label,val,attr={},options=null){
 const a=Object.entries(attr).map(([k,v])=>' data-'+esc(k)+'="'+esc(v)+'"').join('');
 const text=options?'<select'+a+'>'+choiceValues(options,val)+'</select>':attr.multiline?'<textarea'+a+' rows="'+(attr.long?'9':'4')+'">'+esc(val)+'</textarea>':'<input type="'+(typeof val==='number'?'number':'text')+'" value="'+esc(val)+'"'+a+(typeof val==='number'?' step="any"':'')+'>';
 return '<label class="st-field"><span>'+esc(label)+'</span>'+text+'</label>';
}
function panel(title,sub,body){return '<section class="st-panel"><h3>'+esc(title)+'</h3><p>'+esc(sub)+'</p>'+body+'</section>';}
function button(name,action,info='',style=''){return '<button type="button" class="st-btn '+esc(style)+'" data-act="'+esc(action)+'"'+(info!==''&&info!==null&&info!==undefined?' data-info="'+esc(info)+'"':'')+'>'+esc(name)+'</button>';}
function prettyMode(e){return e.mode==='native-presentation'?'Nativo collegato':e.delivery==='chronicle'?'Cronaca automatica':'Decisione';}
function setup(){
 if(!api||!registry||!UnifiedConditionBridge511){document.body.insertAdjacentHTML('beforeend','<div style="padding:28px;background:#422;color:#fff"><h1>Atlante Studio non disponibile</h1><p>Manca il ponte validato al catalogo universale. L’editor precedente non è stato disattivato.</p></div>');return;}
 document.body.classList.add('atlas-studio-mode');
 const app=document.createElement('div');app.id='atlasStudioApp';document.body.append(app);
 app.addEventListener('click',onClick);
 app.addEventListener('change',onChange);
 app.addEventListener('input',onInput);
 state.selected=data().events.find(e=>e.id==='governo-fondazione')?.id||data().events.find(e=>e.mode==='registry')?.id||null;
 render();
}
function render(){
 const root=by('atlasStudioApp');if(!root)return;
 const d=data(),e=current();
 const embedded=document.getElementById('atlasEmbeddedProjectData');
 const fileCatalog=embedded?JSON.parse(embedded.textContent).catalog:JSON.parse(document.getElementById('unifiedCatalogData').textContent);
 const fileUpToDate=JSON.stringify(d)===JSON.stringify(fileCatalog);
 const migratedProjectWarning=state.selected==='governo-fondazione'&&!fileUpToDate?'<div class="st-block" style="margin:0 20px 8px">Le modifiche locali differiscono dal file aperto: salva il progetto HTML per conservarle.</div>':'';
 root.innerHTML='<div class="st-header"><div class="st-logo"><div class="st-emblem">✺</div><div><strong>MIO CIV</strong><small>LE PRIME LUNE · ATLANTE STUDIO</small></div></div><div class="st-head-right"><span class="st-tag">Catalogo '+esc(d.schema)+'</span>'+button('💾 Salva progetto HTML','save-html')+button('↺ Ripristina','reset')+button('↑ Importa','import')+button('↓ Esporta per il Gioco','export','','st-btn-primary')+'</div></div>'+
 '<div class="st-block" style="margin:0 20px 8px">'+(fileUpToDate?'Progetto corrispondente al file HTML aperto.':'Modifiche salvate nel browser, ma non ancora nel file HTML. Usa «Salva progetto HTML» per creare una nuova copia permanente.')+'</div>'+ 
 '<div class="st-layout"><nav class="st-rail" aria-label="Aree studio">'+views.map(([id,ico,label])=>'<button type="button" class="'+(state.view===id?'on':'')+'" data-act="view" data-info="'+id+'"><span>'+ico+'</span>'+label+'</button>').join('')+'</nav>'+
 '<aside class="st-library"><div class="st-library-head"><div class="st-kicker">Biblioteca degli eventi</div><h2>Le tue storie</h2><input class="st-search" id="stSearch" type="search" placeholder="Cerca per titolo, ID, contenuto" value="'+esc(state.search)+'" aria-label="Cerca eventi"><div class="st-row">'+
 '<span class="st-badge">Solo eventi programmabili</span></div>'+button('＋ Nuovo evento','new','','st-btn-primary')+'<div class="st-list-count">'+d.events.filter(x=>x.mode==='registry').length+' eventi programmabili · nativi conservati nell’archivio</div></div><div class="st-list" id="stEventList">'+library(d)+'</div></aside>'+
 '<main class="st-main" id="stMain">'+(state.view==='edit'?migratedNotice(e):'')+main(e,d)+'</main></div>'+
 '<div class="st-footer"><span class="st-status" id="stMessage" aria-live="polite">'+esc(state.message)+'</span><span>Salvataggio locale · esporta per trasferire nel Gioco</span></div>'+
 '<input id="stImportInput" class="st-file" type="file" accept=".json,application/json"><input id="stDiagnosticInput" class="st-file" type="file" accept=".json,application/json">';
 const chooser=by('stImportInput');chooser.addEventListener('change',importFile);
 by('stDiagnosticInput').addEventListener('change',importDiagnostic);
 const search=by('stSearch');search.addEventListener('input',ev=>{state.search=ev.target.value;by('stEventList').innerHTML=library(data());});
 if(state.error)msg(state.message,true);
}
function library(d){
 const q=state.search.toLocaleLowerCase('it');
 const filtered=d.events.filter(e=>allowed(e)&&(!migratedIds.has(e.id)||!d.events.some(x=>x.id===migratedNativeIds[e.id]&&x.mode==='registry'))&&(!q||(e.id+' '+e.title+' '+e.text).toLocaleLowerCase('it').includes(q))).sort((a,b)=>Number(promotedIds.has(b.id))-Number(promotedIds.has(a.id)));
 return filtered.map(e=>'<button type="button" class="st-event '+(state.selected===e.id?'active':'')+'" data-act="select" data-info="'+esc(e.id)+'"><strong><span class="st-dot '+(e.mode==='native-presentation'?'native':'')+'"></span>'+esc(e.title)+'</strong><small>'+esc(prettyMode(e))+' · '+esc(e.id)+'</small></button>').join('')||'<p class="st-empty">Nessun evento corrisponde ai filtri.</p>';
}
function migratedNotice(e){return e&&promotedIds.has(e.id)?'<div class="st-block" style="margin-bottom:14px"><strong>Evento programmabile · sostituisce la vecchia scheda nativa</strong><p>Testi, condizioni e azioni di governo appartengono a questa definizione. Le vecchie schede istituzionali sono conservate soltanto per la compatibilità storica.</p></div>':'';}
function main(e,d){
 const title=state.view==='edit'?(e?.title||'Seleziona un evento'):state.view==='map'?'Mappa delle cause':state.view==='archive'?'Archivio storico':state.view==='timeline'?'Cronologia degli eventi':'Registro delle capacità';
 const intro=state.view==='edit'?'Una storia personalizzabile, collegata ai parametri effettivi del Gioco.':state.view==='map'?'I collegamenti di attivazione già eseguibili restano distinti dalle schede documentali.':state.view==='archive'?'Una memoria del progetto, non un elenco di eventi automaticamente giocabili.':state.view==='timeline'?'Sequenza editoriale ordinata per prima alba possibile, con eventi nativi e programmabili distinti.':'125 parametri e 24 operazioni realmente dichiarate dal motore.';
 return '<div class="st-worktop"><span class="st-kicker">'+esc(state.view==='edit'?'Laboratorio narrativo · '+(e?.id||'nessun evento'):'Atlante universale')+'</span><h1>'+esc(title)+'</h1><p>'+esc(intro)+'</p>'+
 (state.view==='edit'&&e?'<div class="st-row"><span class="st-badge">'+esc(prettyMode(e))+'</span>'+ (e.mode==='registry'?button('Duplica','duplicate')+button('Elimina','delete','','st-btn-danger'):button('Rimuovi dal catalogo','delete','','st-btn-danger')+(e.kind==='predator'?button(e.disabled===true?'Riattiva nel Gioco':'Disattiva nel Gioco','toggle-native'):'<span class="st-muted">Disattivazione non certificata per questo motore</span>'))+'</div><nav class="st-progress" aria-label="Sezioni evento">'+sections.map(([id,label])=>'<button type="button" class="'+(state.section===id?'on':'')+'" data-act="section" data-info="'+id+'">'+esc(label)+'</button>').join('')+'</nav>':'')+'</div>'+
 '<div class="st-content">'+(state.view==='edit'?editor(e):state.view==='map'?map(d):state.view==='archive'?archive(d):state.view==='timeline'?timeline(d):registryView())+'</div>';
}
const LEADERSHIP_DEFAULTS_STUDIO={"chief":{"forza":{"deltas":{"force":-1},"learningFactor":1},"saggezza":{"deltas":{"force":1},"learningFactor":1},"generosita":{"deltas":{"individualism":1},"learningFactor":1},"abilita":{"deltas":{},"learningFactor":1.02}},"council":{"memoria":{"deltas":{"tradition":-1},"learningFactor":1},"capacita":{"deltas":{},"learningFactor":1.02},"fiducia":{"deltas":{"individualism":1},"learningFactor":1},"incarichi":{"deltas":{"authority":1},"learningFactor":1}},"assembly":{"parola":{"deltas":{"authority":1},"learningFactor":1},"accordo":{"deltas":{"force":1},"learningFactor":1},"coinvolti":{"deltas":{"individualism":-1},"learningFactor":1},"portavoce":{"deltas":{"tradition":1},"learningFactor":1}},"guides":{"esperienza":{"deltas":{},"learningFactor":1.02},"coraggio":{"deltas":{"force":-1},"learningFactor":1},"fiducia":{"deltas":{"individualism":1},"learningFactor":1},"rotazione":{"deltas":{"authority":1,"tradition":1},"learningFactor":1}}};
const LEADERSHIP_AXES_STUDIO=['authority','force','individualism','openness','tradition'];
function editor(e){
 if(!e)return panel('Nessun evento','Premi Nuovo evento per iniziare','');
 if(e.mode==='native-presentation')return nativeEditorSections(e);
 if(state.section==='identity')return identity(e);
 if(state.section==='activation')return activation(e);
 if(state.section==='targets')return targets(e);
 if(state.section==='choices')return choices(e);
 if(state.section==='links')return links(e);
 return test(e);
}
const FIRST_VOICE_SOURCE_TEXT='Nelle prime albe, fra le necessità del campo e le decisioni quotidiane, emerge il bisogno di riconoscere una forma di coordinamento.\\n\\nA chi affidare le decisioni comuni? Nessuna scelta crea un potere assoluto: le persone potranno continuare a sostenere o contestare le decisioni della guida.';
function nativeNarrativeForEditor(e){
 if(e.text!=='{{originale}}')return e.text;
 if(e.id==='prima-voce')return FIRST_VOICE_SOURCE_TEXT.replaceAll('\\\\n','\\n');
 const historic=JSON.parse(by('atlasData').textContent).events.find(row=>row.id===e.id);
 return typeof historic?.intro==='string'&&historic.intro.trim()?historic.intro:'';
}
function nativeTextProvenance(e){
 if(e.text!=='{{originale}}')return '';
 return '<p class="st-hint">Il catalogo originale contiene solo il segnaposto {{originale}}. Qui è mostrata '+(e.id==='prima-voce'?'la versione di base del testo del motore':'l’introduzione della ricognizione storica, che può differire dal testo dinamico del Gioco')+'. Per sostituire il segnaposto nella partita, modifica e salva il testo: la sola anteprima non modifica il catalogo.</p>';
}
function nativeEditorSections(e){
 const continuation=e.id==='prima-voce'?'criteri-guide':e.id==='criteri-guide'?'prima-voce':null;
 const bridge=continuation?'<div class="st-subcard"><h4>Catena istituzionale</h4><p>La Prima Voce fonda il governo; Il riconoscimento delle guide ne definisce i criteri. Entrambi usano SocialEngine.</p>'+button(e.id==='prima-voce'?'Apri Il riconoscimento delle guide':'Apri La Prima Voce','select',continuation)+'</div>':'';
 if(state.section==='identity')return panel('Identità e storia · '+e.id,'Campi narrativi editabili; ID e motore originale invariati.',
  field('Titolo mostrato nel Gioco',e.title,{kind:'native',key:'title'})+
  field('Testo narrativo',nativeNarrativeForEditor(e),{kind:'native',key:'text',multiline:true,long:true})+
  nativeTextProvenance(e)+
  '<p class="st-hint">ID stabile: '+esc(e.id)+' · Motore: '+esc(e.activation?.engine||e.runtime)+'</p>');
 if(state.section==='activation')return panel('Attivazione nativa · '+e.id,'Il motore originale resta proprietario dell’attivazione.',
  (['memoria-scorte','prima-voce','oltre-visibile','primo-patto','primo-boccone','uno-molti','confini','via-forza','peso-riforma','predatore-campo','predatore-caccia','predatore-raccolta'].includes(e.id)?field('Prima alba consentita (1–3600)',e.nativeStartDay??(e.id==='prima-voce'?12:1),{kind:'native-start',key:'nativeStartDay'}):'')+
  (e.kind==='expedition'?field('Ritardo aggiuntivo (0–5 giorni)',e.expeditionExtraDelay??0,{kind:'expedition-delay',key:'expeditionExtraDelay'}):'')+
  (e.id==='criteri-guide'?'<p>Attivazione: dopo La Prima Voce, quando un governo esiste e il criterio non è ancora stato scelto. Questa condizione è applicata da SocialEngine.tick(), non da un secondo esecutore.</p>':'')+
  bridge+'<details><summary>Contratto originale (sola lettura)</summary><pre>'+esc(JSON.stringify(e.activation,null,2))+'</pre></details>');
 if(state.section==='targets')return panel('Destinatari · '+e.id,'Destinatari effettivi del motore originale.',
  '<p>La decisione riguarda la comunità. Il governo fondato viene conservato in S.social.institution e i criteri vengono applicati alla stessa istituzione. Non è possibile assegnare destinatari arbitrari tramite questo contratto.</p>'+bridge);
 if(state.section==='choices'){
  const narrative=(e.choices||[]).map((choice,i)=>'<div class="st-subcard"><h4>Scelta '+esc(i+1)+' · '+esc(choice.id)+'</h4>'+
    field('Testo del pulsante',choice.label,{kind:'native-choice',key:'label',i})+
    field('Descrizione',choice.description,{kind:'native-choice',key:'description',i,multiline:true})+'</div>').join('');
  const institution=e.id==='prima-voce'?'<h4>Fondazione dei governi · punteggio iniziale</h4>'+
    ['chief','council','assembly','guides'].map((id,i)=>field(['Capo tribù','Consiglio','Assemblea','Guide temporanee'][i],e.foundation?.authorityPoints?.[id]??[-3,1,2,3][i],{kind:'institution-authority',key:id})).join(''):'';
  const leadership=e.id==='criteri-guide'?'<h4>Criteri di leadership</h4><p class="st-hint">Ogni modifica è salvata nel contratto foundation.criteria letto da SocialEngine.</p>'+
    Object.entries(LEADERSHIP_DEFAULTS_STUDIO).map(([government,options])=>'<details class="st-subcard"><summary>'+esc(({chief:'Capo tribù',council:'Consiglio',assembly:'Assemblea',guides:'Guide temporanee'})[government])+'</summary>'+
      Object.entries(options).map(([choice,def])=>'<div class="st-subcard"><h4>'+esc(choice)+'</h4>'+
        LEADERSHIP_AXES_STUDIO.map(axis=>field('Variazione '+axis,(data().events.find(x=>x.id==='prima-voce')?.foundation?.criteria?.[government]?.[choice]?.deltas??def.deltas)[axis]??0,{kind:'leadership-axis',key:government+'|'+choice+'|'+axis})).join('')+
        field('Moltiplicatore apprendimento',data().events.find(x=>x.id==='prima-voce')?.foundation?.criteria?.[government]?.[choice]?.learningFactor??def.learningFactor,{kind:'leadership-factor',key:government+'|'+choice})+'</div>').join('')+'</details>').join(''):'';
  const excluded=['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','foundation','nativeStartDay','expeditionExtraDelay'];
  const remaining=Object.keys(e).filter(key=>!excluded.includes(key)).map(key=>'<div class="st-subcard"><h4>'+esc(key)+'</h4><textarea class="st-input" rows="5" data-kind="native-json" data-key="'+esc(key)+'">'+esc(JSON.stringify(e[key],null,2))+'</textarea></div>').join('');
  return panel('Scelte ed effetti · '+e.id,'Testi e conseguenze compatibili con il risolutore originale. Gli ID delle scelte restano stabili.',
    institution+leadership+narrative+(remaining?'<h4>Parametri nativi avanzati</h4>'+remaining:'')+bridge+
    '<p class="st-hint">Aggiunta/rimozione di scelte e operazioni arbitrarie non sono ancora supportate dai risolutori nativi: non vengono presentati pulsanti fittizi.</p>');
 }
 if(state.section==='links')return panel('Collegamenti · '+e.id,'Legami applicati dal motore, senza duplicare gli eventi.',
  bridge+'<p>Le decisioni native possono essere utilizzate come prerequisito per eventi programmabili quando sono registrate nel ledger. Il collegamento entrante alla scheda nativa continua a dipendere dal motore originale.</p>');
 return panel('Verifica · '+e.id,'Verifica della configurazione, distinta dalla prova di esecuzione nel Gioco.',
  button('Verifica validità del catalogo','validate')+bridge+
  '<details><summary>Contratto di attivazione e risoluzione</summary><pre>'+esc(JSON.stringify({activation:e.activation,resolution:e.resolution},null,2))+'</pre></details>'+
  '<p class="st-hint">La verifica sintattica non certifica tutte le possibili interazioni di gioco. Per la catena istituzionale usare i test end-to-end SocialEngine.</p>');
}
function identity(e){
 return panel('Identità dell’evento','Titolo e storia sono dati editoriali, non codice eseguibile.',
 '<div class="st-grid2">'+field('ID univoco',e.id,{kind:'event',key:'id'})+field('Modalità',e.delivery,{kind:'event',key:'delivery'},[['decision','Decisione con scelte'],['chronicle','Cronaca automatica']])+'</div>'+
 field('Titolo mostrato nel Gioco',e.title,{kind:'event',key:'title'})+field('Testo narrativo completo',e.text,{kind:'event',key:'text',multiline:true,long:true})+
 (e.id==='avvistamento-fauna'?'<div class="st-block"><b>Origine: avvistamento senza aggressione</b>. Questo evento viene attivato dal motore predatori quando un incontro termina senza attacco. Le condizioni, la probabilità e i cooldown del catalogo si applicano al segnale; non genera nuovi avvistamenti, non modifica la fauna e non viene estratto ogni alba. Usa anche <code>{{luogo}}</code> per il contesto (campo, caccia o raccolta).</div>':'')+
 '<div class="st-block"><b>Variabili narrative supportate dal Gioco</b>: <code>{{giorno}}</code> <code>{{regione}}</code> <code>{{specie}}</code>. Per gli avvisi CommunitySignals: <code>{{segnale}}</code> contiene la descrizione reale del motore. Usa soltanto le variabili riconosciute; non scrivere <code>{{originale}}</code> nei nuovi eventi. Varianti multiple condizionali richiedono un nuovo contratto runtime e non sono attive.</div>')+
 panel('Anteprima narrativa','Questa è una resa editoriale, non una simulazione della partita.','<article class="st-preview"><div class="st-kicker">Una storia nelle Prime Lune</div><h3>'+esc(e.title)+'</h3><p>'+esc(e.text)+'</p>'+(e.choices||[]).map(ch=>'<div class="st-preview-choice"><strong>'+esc(ch.label)+'</strong><p>'+esc(ch.description)+'</p></div>').join('')+'</article>');
}
function activation(e){
 const signal=e.triggerSource||'periodic';
 const origin='<div class="st-subcard"><h4>1 · Origine dell’attivazione</h4>'+
 field('Quando il Gioco valuta questo evento?',signal,{kind:'trigger',key:'triggerSource'},
 [['periodic','Controllo periodico del Gioco'],['predator.sighting.safe','Avvistamento pacifico di un predatore'],['community.signal.food-shortage','Avviso reale: provviste insufficienti'],['community.signal.health-shortage','Avviso reale: rimedi insufficienti'],['community.signal.morale-fragile','Avviso reale: morale fragile']])+
 '<p class="st-hint">'+(signal==='predator.sighting.safe'?'Il PredatorIncidentEngine segnala un avvistamento senza aggressione. L’Atlante può filtrare la cronaca, ma non modifica incontri, esperienza o conoscenza della fauna.':signal.startsWith('community.signal.')?'CommunitySignals decide quando l’avviso è reale; l’Atlante ne personalizza il testo senza creare un secondo evento, cambiare gravità o applicare effetti. Usa {{segnale}} per includere la descrizione dinamica del motore.':'Il Gioco verifica periodicamente le condizioni e decide se attivare l’evento.')+'</p>'+
 '<p class="st-hint">Sono selezionabili soltanto sorgenti realmente collegate e certificate. Spedizioni, stagioni e altri segnali saranno aggiunti quando i rispettivi contratti saranno implementati.</p></div>';
 const foodRule=signal==='community.signal.food-shortage'?'<div class="st-subcard"><h4>Soglia alimentare effettiva</h4>'+
 field('Avvisa sotto questa autonomia (albe)',e.foodDaysThreshold??3,{kind:'event',key:'foodDaysThreshold'})+
 '<p class="st-hint">La soglia viene letta dal motore per ogni campo abitato: scorte libere divise per fabbisogno quotidiano. Le razioni già insufficienti restano sempre segnalate. Non vengono modificati cibo, distribuzione o riserve.</p></div>':'';
  let conditions='<div class="st-subcard"><h4>2 · Condizioni aggiuntive</h4>'+
 field('Logica delle condizioni',e.conditionMode||'and',{kind:'event',key:'conditionMode'},[['and','Tutte (AND)'],['or','Almeno una (OR)']])+
 '<p class="st-hint">Questi controlli filtrano l’evento dopo la sua origine; non producono nuovi avvistamenti. Un dato assente non vale come vero.</p>'+
 e.conditions.map((c,i)=>conditionRow(c,i,'condition')).join('')+
 '<div class="st-row">'+button('＋ Aggiungi condizione','add-condition')+'</div></div>';
 let frequency='<div class="st-subcard"><h4>3 · Frequenza e probabilità</h4>'+
 '<div class="st-grid3">'+field('Probabilità di attivazione (%)',e.activation.chance,{kind:'activation',key:'chance'})+
 field('Frequenza',e.activation.mode,{kind:'activation',key:'mode'},[['once','Una volta'],['repeat','Ripetibile']])+
 field('Intervallo minimo (albe)',e.activation.cooldownDays,{kind:'activation',key:'cooldownDays'})+'</div>'+
 '<div class="st-grid2">'+field('Numero massimo (vuoto = illimitato)',e.activation.maxOccurrences==null?'':e.activation.maxOccurrences,{kind:'activation',key:'maxOccurrences'})+
 field('Calcola intervallo da',e.activation.cooldownFrom,{kind:'activation',key:'cooldownFrom'},[['triggered','Attivazione'],['resolved','Risoluzione']])+'</div>'+
 '<p class="st-hint">La probabilità è valutata dal sorteggio deterministico del Gioco. Per le cronache contestuali si applica dopo il segnale del motore.</p></div>';
 return panel('Quando succede?','Sorgente, condizioni e frequenza sono tre aspetti distinti dell’attivazione.',origin+foodRule+conditions+frequency);
}
function paramChoices(){return Object.entries(specs).filter(([key,s])=>!state.group||groupName(s.group)===state.group).map(([key,s])=>[key,s.label+' · '+(s.scope==='regional'?'insediamento':'civiltà')]);}
function conditionRow(c,i,kind,j){
 const prefix=kind==='requirement'?{kind:'requirement',i:j,j:i}:{kind:'condition',i};
 const attrs=(key)=>Object.assign({},prefix,{key});
 if(c.op!=='state.check')return '<article class="st-subcard"><h4><span>Condizione specialistica '+(i+1)+'</span>'+button('✕','remove-'+kind,(j==null?'':j+':')+i)+'</h4>'+field('Tipo',c.op,attrs('op'),conditionTypes)+'<p class="st-hint">Ogni modifica è convalidata dal contratto specialistico del Gioco. Un valore non valido viene respinto.</p><div class="st-grid2">'+Object.entries(c).filter(([k,v])=>k!=='op'&&['string','number','boolean'].includes(typeof v)).map(([k,v])=>field(k,String(v),attrs(k),typeof v==='boolean'?[['true','Sì'],['false','No']]:null)).join('')+'</div></article>';
 const s=specs[c.param]||specs['tempo.alba'];
 const rows=paramChoices();
 if(!rows.some(([id])=>id===c.param))rows.unshift([c.param,(s?.label||c.param)+' · categoria diversa']);
 let valField='';
 if(s.type==='boolean')valField=field('Valore desiderato',String(c.value),attrs('value'),[['true','Sì'],['false','No']]);
 else if(s.type==='enum'||s.type==='set')valField=field('Valore desiderato',c.value,attrs('value'),(s.values||[]).map(v=>[v,v]));
 else valField=field(s.type==='number'?'Soglia numerica':'Valore testuale',c.value,attrs('value'));
 return '<article class="st-subcard"><h4><span>Condizione '+(i+1)+' · '+esc(groupName(s.group))+'</span>'+button('✕','remove-'+kind,(j==null?'':j+':')+i)+'</h4>'+
 '<div class="st-grid2">'+field('Tipo',c.op,attrs('op'),conditionTypes)+field('Parametro osservato',c.param,attrs('param'),rows)+field('Operatore',c.compare,attrs('compare'),UnifiedConditionBridge511.operators(s).map(v=>[v,names[v]]))+'</div>'+
 '<div class="st-grid2">'+valField+(s.scope==='regional'?field('Quale campo?',c.target,attrs('target'),regions):'<div class="st-block">Ambito: intera civiltà</div>')+'</div>'+
 (s.contextKey?field(c.param==='civ.evento_completato'?'Evento concluso (ID o ID#scelta)':'Identificativo del contesto',c.context,attrs('context')):'')+'</article>';
}
function targets(e){
 const observed=e.conditions.filter(c=>c.op==='state.check'&&c.target!=='global').map(c=>c.target);
 const affected=e.choices.flatMap((ch,i)=>(ch.actions||[]).map((a,j)=>({a,i,j,label:ch.label}))).filter(({a})=>Object.hasOwn(a,'target')||Object.hasOwn(a,'sex')||Object.hasOwn(a,'band'));
 const editors=affected.map(({a,i,j,label})=>'<article class="st-subcard"><h4>'+esc(label)+' · '+esc(ops.find(x=>x.id===a.op)?.label||a.op)+'</h4><div class="st-grid3">'+
  (Object.hasOwn(a,'target')?field('Destinatario',a.target,{kind:'action',i,j,key:'target'},propOptions(a,'target')):'')+
  (Object.hasOwn(a,'sex')?field('Sesso',a.sex,{kind:'action',i,j,key:'sex'},propOptions(a,'sex')):'')+
  (Object.hasOwn(a,'band')?field('Fascia di età',a.band,{kind:'action',i,j,key:'band'},propOptions(a,'band')):'')+
  '</div><p class="st-hint">Il destinatario è quello dichiarato dall’operazione e verificato dal suo motore, non una popolazione arbitraria.</p></article>').join('');
 return panel('Chi riguarda l’evento?','Modifica qui i destinatari già supportati dai contratti degli effetti, senza duplicare dati rispetto alla sezione Scelte.',
  '<div class="st-grid2"><div class="st-subcard"><h4>Ambiti di attivazione</h4><p>'+esc(observed.length?[...new Set(observed)].join(', '):'Civiltà globale')+'</p><p class="st-hint">Gli ambiti di lettura si configurano nella scheda Attivazione.</p></div>'+
  '<div class="st-subcard"><h4>Destinatari modificabili</h4><p>'+affected.length+' operazioni con destinatari specifici</p><p class="st-hint">Morale globale e altri effetti senza campo destinatario operano nel loro ambito nativo.</p></div></div>'+
  (editors||'<div class="st-empty">Nessuna operazione con un destinatario configurabile. Aggiungine una nella sezione Scelte ed effetti.</div>')+
  '<div class="st-alert warn">Popoli esterni, gruppi astratti e coorti non previste dai motori NON vengono simulati. Le coorti si configurano tramite i campi sesso e fascia soltanto quando disponibili.</div>');
}
function choices(e){
 if(e.delivery==='chronicle')return panel('Cronaca automatica','Nello schema 3.5 una cronaca ha zero scelte. Per aggiungere effetti interattivi imposta il tipo Decisione nella sezione Identità.',
 '<div class="st-alert">Le cronache automatiche non presentano pulsanti decisionali.</div>');
 const cards=e.choices.map((ch,j)=>{
 let inner='<article class="st-subcard"><h4><span>'+esc(ch.label)+' · '+esc(ch.id)+'</span>'+button('Elimina scelta','remove-choice',j)+'</h4><div class="st-grid2">'+field('ID della scelta',ch.id,{kind:'choice',i:j,key:'id'})+field('Titolo pulsante',ch.label,{kind:'choice',i:j,key:'label'})+'</div>'+
 field('Descrizione per il giocatore',ch.description,{kind:'choice',i:j,key:'description',multiline:true})+
 '<h4>Disponibilità della scelta</h4><p class="st-hint">Tutti i requisiti (massimo 3) devono risultare veri nello stato corrente del Gioco.</p>'+
 (ch.when||[]).map((r,i)=>conditionRow(r,i,'requirement',j)).join('')+
 '<div class="st-row">'+button('＋ Requisito','add-requirement',j)+'</div>'+
 '<h4>Conseguenze effettive <small>massimo 4 operazioni per scelta</small></h4>';
 inner+=(ch.actions||[]).map((a,k)=>actionRow(a,j,k)).join('');
 inner+='<div class="st-row">'+button('＋ Aggiungi un effetto','add-action',j)+'</div></article>';
 return inner;
 }).join('');
 return panel('Le decisioni cambiano la storia','Ogni conseguenza è una singola operazione esistente, interpretata una volta dal Gioco.',cards+'<div class="st-row">'+button('＋ Nuova scelta','add-choice')+'</div>');
}
function actionDefault(op){
 if(op==='species.knowledge.gain')return SpeciesKnowledgeContract13.defaultAction();
 if(op==='breeding.unlock')return EventSpeciesContract529.defaultAction();
 if(UnifiedFaunaContract515.supports(op))return UnifiedFaunaContract515.defaultAction(op);
 if(UnifiedWorkContract514.supports(op))return UnifiedWorkContract514.defaultAction(op);
 if(UnifiedHealthContract513.supports(op))return UnifiedHealthContract513.defaultAction(op);
 if(UnifiedSocialContract512.supported(op))return UnifiedSocialContract512.default(op);
 const a={op,value:op==='chronicle.add'?'La comunità ricorderà questa scelta.':1};
 if(op==='population.delta')Object.assign(a,{target:'main',sex:'f',band:'16-49'});
 else if(/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(op))a.target='main';
 return a;
}
function propOptions(a,k){
 if(k==='target')return regions.concat(a.op.startsWith('stock.')?[['global','Scorte generali']]:[]);
 if(k==='sex')return [['f','Femmine'],['m','Maschi']];
 if(k==='band')return ['0-5','6-11','12-15','16-49','50-59','60+'].map(x=>[x,x+' anni']);
 if(k==='axis')return UnifiedSocialContract512.axes.map(x=>[x,x]);
 if(k==='access')return UnifiedWorkContract514.accesses;
 if(k==='activity')return UnifiedWorkContract514.activities;
 if(k==='severity')return UnifiedHealthContract513.severities;
 if(k==='policy')return UnifiedSocialContract512.policies.map(x=>[x,x]);
 if(k==='rule')return UnifiedSocialContract512.rights.map(x=>[x,x]);
 if(k==='kind')return UnifiedSocialContract512.kinds.map(x=>[x,x]);
 if(k==='government')return [['chief','Capo tribù'],['council','Consiglio'],['assembly','Assemblea'],['guides','Guide temporanee']];
 if(k==='criterion')return ({chief:['forza','saggezza','generosita','abilita'],council:['memoria','capacita','fiducia','incarichi'],assembly:['parola','accordo','coinvolti','portavoce'],guides:['esperienza','coraggio','fiducia','rotazione']})[a.government]?.map(x=>[x,x])||[];
 if(k==='route')return [['preda','Preda'],['commensale','Commensale'],['diretta','Gestione diretta']];
 return null;
}
function actionRow(a,j,k){
 const op=ops.find(x=>x.id===a.op);
 let html='<div class="st-subcard"><h4><span>Effetto '+(k+1)+' · '+esc(op?.label||a.op)+'</span>'+button('Rimuovi','remove-action',j+':'+k)+'</h4>'+
 field('Azione consentita',a.op,{kind:'action',i:j,j:k,key:'op'},ops.map(x=>[x.id,x.label+' · '+x.area]))+
 '<div class="st-grid2">';
 for(const [name,v] of Object.entries(a).filter(([name])=>name!=='op')){
  const labels={delayDays:'Dopo quante albe (1–720)',value:'Variazione / valore',target:'Destinatario',delta:'Variazione',amount:'Quantità',sex:'Sesso',band:'Fascia di età',cause:'Causa',text:'Testo della memoria',priority:'Priorità',activity:'Attività',axis:'Orientamento',access:'Accesso',severity:'Gravità',species:'Specie',kind:'Tipo',policy:'Politica',rule:'Diritto',route:'Via di allevamento'};
  html+=field(labels[name]||name,v,{kind:'action',i:j,j:k,key:name,multiline:(name==='text')},propOptions(a,name));
 }
 html+='</div>'+(a.op==='morale.delta'||/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a.op)?'<div class="st-row">'+button(Object.hasOwn(a,'delayDays')?'↻ Immediato':'⌛ Differisci','toggle-delay',j+':'+k)+(Object.hasOwn(a,'delayDays')?'<span class="st-muted">Applicazione dopo '+esc(a.delayDays)+' albe</span>':'<span class="st-muted">Applica subito alla scelta</span>')+'</div>':'')+'<p class="st-hint">Contratto: '+esc(a.op)+' · '+esc((op?.fields||[]).join(', '))+'</p></div>';
 return html;
}
// Solo gli eventi decisionali con una scelta stabile hanno un esito tracciabile
// nel registro. I nativi restano sorgenti, non destinatari del motore programmabile.
function linkableSource(e){
 return e.mode==='registry'||(e.mode==='native-presentation'&&
  ['social','predator','expedition','return'].includes(e.kind)&&Array.isArray(e.choices)&&e.choices.length>0);
}
function links(e){
 const dependencies=e.conditions.filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&c.value===true);
 const list=data().events.filter(x=>linkableSource(x)&&x.id!==e.id);
 let body='<div class="st-grid2">'+field('Evento precedente','',{kind:'linkControl',key:'source'},list.map(x=>[x.id,x.title]))+
 field('Esito necessario','*',{kind:'linkControl',key:'choice'},[['*','Qualsiasi scelta'],...list.flatMap(x=>(x.choices||[]).map(ch=>[x.id+'#'+ch.id,x.title+' → '+ch.label]))])+'</div>'+
 '<div class="st-row">'+button('＋ Collega prerequisito','add-link')+'</div>';
 body+='<h4>Prerequisiti registrati</h4>'+(dependencies.length?dependencies.map(x=>'<div class="st-block">Dopo '+esc(x.context)+'</div>').join(''):'<div class="st-empty">Nessun predecessore obbligatorio configurato.</div>');
 body+='<div class="st-alert warn">I cicli fra eventi nuovi vengono rifiutati dal validatore. Gli effetti differiti sono supportati per morale e scorte, fino a 720 albe. Altri effetti, ramificazioni automatiche e alberi logici annidati non sono ancora supportati.</div>';
 return panel('Racconti che si intrecciano','Sblocca questo evento solo quando un altro evento è stato davvero completato.',body);
}
// Banco editoriale di sola lettura: prova il tempo e la sorgente, mai le meccaniche del motore.
function trialPreview(e){
 const day=Number(state.trialDay),validDay=Number.isInteger(day)&&day>=1&&day<=7200;
 const checks=e.conditions.map(c=>{
  if(c.op==='state.check'&&c.param==='tempo.alba'&&validDay){
   const value=Number(c.value),ok=({gte:()=>day>=value,gt:()=>day>value,lte:()=>day<=value,lt:()=>day<value,eq:()=>day===value,ne:()=>day!==value}[c.compare]);
   return {name:'Alba corrente',pass:ok?ok():null,info:'Alba '+day+' '+(names[c.compare]||c.compare)+' '+value};
  }
  return {name:c.param||c.op,pass:null,info:'Richiede una diagnosi reale del Gioco; il banco editoriale non inventa valori.'};
 });
 const signal=e.triggerSource||'periodic';
 const sourcePass=signal==='periodic'?true:state.trialPresent&&state.trialSignal===signal;
 const fail=checks.some(x=>x.pass===false),unknown=checks.some(x=>x.pass===null);
 const conditionsPass=e.conditionMode==='or'?(checks.some(x=>x.pass===true)?true:unknown?null:false):(fail?false:unknown?null:true);
 const status=!validDay?'Alba non valida':!sourcePass?'BLOCCATO · manca il segnale richiesto':conditionsPass===false?'BLOCCATO · condizioni non soddisfatte':conditionsPass===null?'NON DETERMINABILE · servono dati di partita':'CONDIZIONI VERIFICATE · restano probabilità, cooldown, occorrenze e stato partita';
 const replacements={'{{giorno}}':String(day),'{{regione}}':state.trialRegion,'{{specie}}':state.trialSpecies,'{{luogo}}':state.trialLocation};
 const render=t=>Object.entries(replacements).reduce((v,[k,val])=>v.replaceAll(k,val),String(t));
 return '<div class="st-subcard"><h4>Simulazione editoriale isolata</h4><p class="st-hint">Questa prova non genera incontri, non legge o modifica il salvataggio e non esegue operazioni. I risultati ignoti restano ignoti. Per certificare tutti gli effetti usa la diagnosi del Gioco e i test del motore.</p>'+
 '<div class="st-grid3">'+field('Alba di prova',state.trialDay,{kind:'trial',key:'trialDay'})+
 field('Segnale inviato',state.trialSignal,{kind:'trial',key:'trialSignal'},[['predator.sighting.safe','Avvistamento pacifico'],['none','Nessun segnale']])+
 field('Segnale presente?',String(state.trialPresent),{kind:'trial',key:'trialPresent'},[['true','Sì'],['false','No']])+'</div>'+
 '<div class="st-grid3">'+field('Specie (esempio)',state.trialSpecies,{kind:'trial',key:'trialSpecies'})+field('Regione (esempio)',state.trialRegion,{kind:'trial',key:'trialRegion'})+field('Contesto (esempio)',state.trialLocation,{kind:'trial',key:'trialLocation'})+'</div>'+
 '<div class="st-alert'+(fail||!sourcePass?' warn':'')+'"><b>'+esc(status)+'</b></div>'+
 '<table class="st-table"><thead><tr><th>Controllo</th><th>Esito</th><th>Dettaglio</th></tr></thead><tbody>'+
 '<tr><td>Sorgente</td><td>'+(sourcePass?'✓':'✕')+'</td><td>'+esc(signal)+'</td></tr>'+
 checks.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+(c.pass===null?'?':c.pass?'✓':'✕')+'</td><td>'+esc(c.info)+'</td></tr>').join('')+'</tbody></table>'+
 '<div class="st-preview"><h3>'+esc(render(e.title))+'</h3><p>'+esc(render(e.text))+'</p>'+(e.choices||[]).map(ch=>'<div class="st-preview-choice"><b>'+esc(ch.label)+'</b><p>'+esc(render(ch.description))+'</p><small>Effetti non eseguiti: '+esc(ch.actions.map(a=>a.op).join(', ')||'nessuno')+'</small></div>').join('')+'</div>'+
 '<p class="st-hint">La comparsa delle funzioni nel Gioco dipende dai veri flag di scoperta: questa anteprima non li sblocca e non li rivela al giocatore.</p></div>';
}
function chainAudit(e){
 const list=data().events.filter(x=>x.mode==='registry');
 const linked=list.filter(x=>x.conditions?.some(c=>c.op==='state.check'&&c.param==='civ.evento_completato'));
 const outbound=linked.filter(x=>x.conditions.some(c=>c.param==='civ.evento_completato'&&c.context.split('#')[0]===e.id));
 const inbound=(e.conditions||[]).filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato');
 const refs=ids=>ids.map(c=>'<li><b>'+esc(c.context)+'</b> · '+esc(c.compare==='eq'?'richiede completamento':'esclusione')+'</li>').join('');
 const out=outbound.map(x=>'<li><b>'+esc(x.title)+'</b> · '+esc(x.conditions.filter(c=>c.param==='civ.evento_completato').map(c=>c.context).join(' / '))+'</li>').join('');
 const selected=state.chainSelection[e.id]||e.choices?.[0]?.id||null;
 const hypothetical=outbound.filter(x=>x.conditions.some(rule=>rule.param==='civ.evento_completato'&&rule.context===e.id+'#'+selected));
 const branches=(e.choices||[]).map(c=>{
  const targets=outbound.filter(x=>x.conditions.some(rule=>rule.param==='civ.evento_completato'&&rule.context===e.id+'#'+c.id));
  return '<div class="st-subcard">'+button((selected===c.id?'● ':'○ ')+c.label,'chain-select',c.id)+(selected===c.id?' <b>scelta simulata</b>':'')+' → '+(targets.length?targets.map(x=>esc(x.title)).join(', '):'nessun seguito esplicito')+
   '<p class="st-hint">Effetti: '+esc(c.actions.map(a=>a.op+(a.delayDays?' dopo '+a.delayDays+' albe':'')).join(' · ')||'nessuno')+'</p></div>';
 }).join('');
 return '<div class="st-subcard"><h4>Catena narrativa · collegamenti dichiarati</h4>'+
  '<p class="st-hint">Lettura statica del catalogo: non inventa lo stato del Gioco. Per certificare condizioni, disponibilità e commit importa una diagnosi del Gioco.</p>'+
  (inbound.length?'<b>Prerequisiti</b><ul>'+refs(inbound)+'</ul>':'<p>Nessun prerequisito narrativo.</p>')+
  '<b>Seguiti collegati</b>'+(outbound.length?'<ul>'+out+'</ul>':'<p>Nessun seguito.</p>')+
  (branches?'<h4>Ramificazioni ed effetti</h4>'+branches+
   '<div class="st-alert"><b>Se viene scelta «'+esc(e.choices.find(c=>c.id===selected)?.label||selected)+'»:</b> '+
   (hypothetical.length?hypothetical.map(x=>esc(x.title)).join(', ')+' riceve il prerequisito narrativo.':'nessun seguito collegato a questa scelta.')+
   ' Le altre condizioni reali e la programmazione restano da verificare nel Gioco.</div>':'')+'</div>';
}
function test(e){
 let issues=[];
 try{api.validate(data());}catch(err){issues.push(err.message);}
 const report=state.diagnostic,record=report?.events.find(x=>x.id===e.id);
 let details='';
 if(report){
  details='<div class="st-block"><b>Diagnosi del Gioco</b> · alba '+esc(report.day)+' · '+esc(report.generatedAt)+' · '+(report.enabled?'eventi attivi':'eventi sospesi')+'</div>';
  if(!record)details+='<div class="st-alert warn">Questo evento non compare nel catalogo usato dal Gioco per generare il rapporto. Esporta il catalogo corrente, importalo nel Gioco e rigenera la diagnosi.</div>';
  else{
   const act=record.activation;
   details+='<div class="st-grid2"><div class="st-block"><b>Condizioni</b>: '+(record.conditionsSatisfied?'soddisfatte':'non soddisfatte')+'</div>'+
    '<div class="st-block"><b>Programmazione</b>: '+(record.schedule.eligible?'ammissibile':'bloccata')+' · '+esc(record.schedule.reason)+'</div></div>';
   if(act)details+='<div class="st-grid2"><div class="st-block"><b>Sorgente</b>: '+esc(act.source==='periodic'?'Controllo periodico':act.source)+' · '+(act.signalStatus==='awaiting-signal'?'in attesa del segnale':'segnale non richiesto')+'</div>'+
    '<div class="st-block"><b>Risultato</b>: '+esc(act.overall==='awaiting-signal'?'Condizioni valide, in attesa del segnale':act.overall==='eligible'?'Attivabile secondo lo stato corrente':'Bloccato')+'</div></div>'+
    '<p class="st-hint">'+esc(act.note)+'</p>';
   if(act&&act.source!=='periodic'){
    const history=Array.isArray(record.signalHistory)?record.signalHistory:[];
    details+='<h4>Storico dei segnali ricevuti</h4>'+
      (history.length?'<table class="st-table"><thead><tr><th>Alba</th><th>Segnale</th><th>Esito</th><th>Motivo</th></tr></thead><tbody>'+
       history.map(row=>'<tr><td>'+esc(row.day)+'</td><td>'+esc(row.species||row.signalId)+'</td><td>'+esc(row.outcome==='accepted'?'Cronaca prodotta':row.outcome==='filtered'?'Filtrato':'Senza definizione')+'</td><td>'+esc(row.reason)+'</td></tr>').join('')+'</tbody></table>':
       '<div class="st-block">Nessun segnale registrato nello storico disponibile. Il registro non ricostruisce le albe precedenti alla sua introduzione.</div>');
    details+='<p class="st-hint">Storico diagnostico limitato agli ultimi 60 segnali complessivi (massimo 20 mostrati per evento). Non appare al giocatore.</p>';
   }
   details+='<table class="st-table"><thead><tr><th>Controllo</th><th>Valore reale</th><th>Confronto</th><th>Risultato</th></tr></thead><tbody>'+record.conditions.map(c=>'<tr><td>'+esc(c.op)+'</td><td>'+esc(c.actual==null?'non disponibile':JSON.stringify(c.actual))+'</td><td>'+esc(c.target==null?'—':JSON.stringify(c.target))+'</td><td>'+(c.pass?'✓ vero':'✕ falso')+'</td></tr>').join('')+'</tbody></table>';
   if(record.delivery==='chronicle')details+='<div class="st-block"><b>Cronaca automatica</b>: non prevede scelte né conseguenze selezionabili. La visualizzazione dipende dal segnale e dalla programmazione.</div>';
   else details+='<h4>Scelte e conseguenze dichiarate</h4>'+record.choices.map(ch=>'<div class="st-subcard"><b>'+esc(ch.label)+'</b> · '+(ch.available?'disponibile':'bloccata')+'<p class="st-hint">'+esc(ch.actions.map(a=>a.op+(a.target?' → '+a.target:'')+(a.delayDays?' · dopo '+a.delayDays+' albe':'')).join('; ')||'Nessun effetto')+'</p></div>').join('');
   if(record.delivery!=='chronicle'&&Array.isArray(record.sandbox)){
    details+='<h4>Effetti isolati certificati · stato prima e dopo</h4>';
    details+=record.sandbox.map(entry=>'<div class="st-subcard"><b>'+esc(record.choices.find(c=>c.id===entry.choiceId)?.label||entry.choiceId)+'</b>'+
      (!entry.supported?'<p class="st-hint">Non ancora simulabile: '+esc(entry.reason)+'</p>':
       !entry.ok?'<p class="st-hint">Bloccato: '+esc(entry.reason)+'</p>':
       '<p class="st-hint">Operazione reale: '+esc(entry.operation)+' · '+esc(entry.species)+' · COPIA ISOLATA, nessun salvataggio</p>'+
       '<div class="st-grid2"><div class="st-block"><b>Prima</b><pre>'+esc(JSON.stringify(entry.before,null,2))+'</pre></div><div class="st-block"><b>Dopo</b><pre>'+esc(JSON.stringify(entry.after,null,2))+'</pre></div></div>'+
       (entry.visibility?'<p class="st-hint">Visibilità generale prima: '+(entry.visibility.before?'scoperta':'nascosta')+' · dopo: '+(entry.visibility.after?'scoperta':'nascosta')+'</p>':'<p class="st-hint">Simulazione isolata delle risorse reali, senza mutazioni dello stato.</p>'))+
      '</div>').join('');
    details+='<p class="st-hint">La visibilità mostrata è quella richiesta dai flag del motore; non equivale ancora a un test automatico di tutti i menu dell’interfaccia del giocatore.</p>';
   }
   details+='<p class="st-hint">La diagnosi è una fotografia dello stato del Gioco. Gli effetti qui sono dichiarati, non eseguiti in anteprima: nessuna scorta, coorte o altra risorsa viene modificata.</p>';
  }
 }
 return panel('Banco di prova su partita reale','Il Gioco valuta gli eventi nello stato S effettivo ed esporta un rapporto di sola lettura. L’Atlante visualizza quel rapporto senza importare né esporre l’intero salvataggio.',
  '<div class="st-alert">'+(issues.length?esc(issues.join(' · ')):'Catalogo valido secondo lo schema condiviso.')+'</div>'+
  chainAudit(e)+
  trialPreview(e)+
  '<div class="st-row">'+button('↑ Carica diagnosi del Gioco','load-diagnostic')+button('↓ Esporta catalogo per il Gioco','export','','st-btn-primary')+'</div>'+
  '<p class="st-hint">Nel Gioco apri «Eventi laboratorio», scegli «Esporta diagnosi reale per Atlante», poi importa qui il JSON ottenuto. Rigenera il rapporto dopo ogni modifica alla partita o al catalogo.</p>'+
  (details||'<div class="st-block">Nessuna diagnosi caricata. Il test dello stato corrente non è disponibile finché il Gioco non produce il rapporto.</div>'));
}
function nativeRecords(d){
 const historical=JSON.parse(by('atlasData').textContent).events||[];
 const originals=JSON.parse(by('unifiedCatalogData').textContent).events.filter(e=>e.mode==='native-presentation');
 const originalIds=new Set(originals.map(e=>e.id));
 return [...originals.map(e=>{
  const installed=d.events.find(x=>x.id===e.id&&x.mode==='native-presentation');
  return {...(installed||e),mode:installed?'native-presentation':'editorially-removed',documented:historical.some(x=>x.id===e.id)};
 }),...historical.filter(e=>!originalIds.has(e.id)).map(e=>({...e,mode:'historical-only'}))];
}
function archive(d){
 const records=nativeRecords(d),q=state.archiveSearch.toLocaleLowerCase('it').trim();
 const filtered=records.filter(e=>!q||(e.title+' '+e.id+' '+(e.runtime||'')).toLocaleLowerCase('it').includes(q));
 return panel('Archivio dei contratti nativi e delle schede storiche','L’archivio distingue i collegamenti presenti da quelli rimossi editorialmente. La rimozione non disattiva la meccanica originale.',
 '<label for="stArchiveSearch">Cerca per nome, ID o contratto</label><input class="st-search" id="stArchiveSearch" type="search" value="'+esc(state.archiveSearch)+'" placeholder="Es. memoria-scorte">'+
 '<p class="st-hint">'+filtered.length+' risultati · '+d.events.filter(e=>e.mode==='native-presentation').length+' contratti nativi · '+records.filter(e=>e.mode==='historical-only').length+' schede solo documentali</p>'+
 '<table class="st-table"><thead><tr><th>Evento</th><th>Contratto</th><th>Stato</th></tr></thead><tbody>'+
 filtered.map(e=>'<tr><td>'+esc(e.title||e.id)+'<p class="st-hint">'+esc(e.id)+'</p></td><td>'+esc(e.runtime||e.kind||'—')+'</td><td>'+(e.mode==='native-presentation'?(e.disabled===true?'Disattivato nel motore predatori':'Nativo collegato'):e.mode==='editorially-removed'?'Rimosso dal catalogo; motore invariato '+(!['origin','tutorial'].includes(e.kind)?button('Ripristina collegamento','restore-native',e.id):''):'Solo documentazione')+'</td></tr>').join('')+'</tbody></table>');
}
function timeline(d){
 const nativeStart={'memoria-scorte':3,'prima-voce':12,'oltre-visibile':100,'primo-patto':180,'primo-boccone':240,'uno-molti':720,'confini':1800,'via-forza':2880,'peso-riforma':3150};
 const nativeLabels={'memoria-scorte':'Memoria delle scorte','prima-voce':'La Prima Voce','oltre-visibile':'Oltre il visibile','primo-patto':'Il primo patto','primo-boccone':'Il primo boccone','uno-molti':'Uno e molti','confini':'I confini','via-forza':'La via della forza','peso-riforma':'Il peso della riforma'};
 const all=d.events.filter(e=>e.mode==='registry'||e.mode==='native-presentation'),lookup=new Map(all.map(e=>[e.id,e]));
 const title=e=>e.title&&e.title!=='{{originale}}'?e.title:(nativeLabels[e.id]||e.id.replace(/-/g,' '));
 const rows=all.map(e=>{
  const time=(e.conditions||[]).filter(c=>c.op==='state.check'&&c.param==='tempo.alba'&&['gte','eq'].includes(c.compare)).map(c=>Number(c.value)).filter(n=>Number.isInteger(n)&&n>=1);
  const day=e.mode==='native-presentation'?(e.nativeStartDay??nativeStart[e.id]??null):(time.length?Math.max(...time):null);
  const prior=e.mode==='registry'?(e.conditions||[]).filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&c.value===true).map(c=>String(c.context||'')):[];
  return {e,day,prior};
 }).sort((a,b)=>(a.day??Infinity)-(b.day??Infinity)||title(a.e).localeCompare(title(b.e),'it'));
 const selected=rows.find(x=>x.e.id===state.timelineSelected);
 const hasLinks=x=>x.prior.length>0||rows.some(y=>y.prior.some(c=>c.split('#')[0]===x.e.id));
 const buckets={time:rows.filter(x=>x.day!=null),chains:rows.filter(hasLinks),unplaced:rows.filter(x=>x.day==null&&!hasLinks(x))};
 const active=buckets[state.timelineMode]||buckets.time;
 const tab=[['time','Timeline'],['chains','Catene causali'],['unplaced','Da collocare']].map(([id,label])=>button(label+(state.timelineMode===id?' ✓':''),'timeline-tab',id)).join('');
 const cards=active.map(x=>{
  const e=x.e,previous=x.prior.map(ctx=>{const [id,choice]=ctx.split('#');return title(lookup.get(id)||{id})+(choice?' → '+choice:'');});
  const subsequent=rows.filter(y=>y.prior.some(c=>c.split('#')[0]===e.id)).map(y=>title(y.e));
  return '<div class="st-subcard"><div class="st-row"><b>'+(x.day!=null?'Prima alba configurata: '+x.day:'Evento contestuale / senza alba')+'</b><span class="st-badge">'+(e.mode==='registry'?'Programmabile':'Nativo protetto')+'</span></div>'+
   '<h4>'+esc(title(e))+'</h4><p class="st-hint">'+esc(e.id)+'</p>'+
   (previous.length?'<p><b>Precedenti richiesti nel catalogo:</b> '+previous.map(esc).join(' · ')+'</p>':'')+
   (subsequent.length?'<p><b>Sviluppi collegati:</b> '+subsequent.map(esc).join(' · ')+'</p>':'')+
   (e.conditionMode==='or'&&previous.length?'<p class="st-hint">Attenzione: OR rende il precedente alternativo.</p>':'')+
   (e.mode==='registry'?button('Colloca / collega','timeline-pick',e.id):'<p class="st-hint">Il contratto nativo resta protetto.</p>')+'</div>';
 }).join('');
 let panelEditor='';
 if(selected&&selected.e.mode==='registry'){
  const e=selected.e;
  const possible=all.filter(x=>x.id!==e.id&&x.mode==='registry');
  panelEditor='<div class="st-subcard"><h3>Collocazione · '+esc(title(e))+'</h3>'+
    '<p class="st-hint">I cambiamenti agiscono sulle condizioni certificate; non cambiano il motore nativo.</p>'+
    '<div class="st-grid2">'+field('Prima alba',selected.day??'',{kind:'timelineControl',key:'day'})+
    field('Precedente programmabile','',{kind:'timelineControl',key:'precedent'},[['','Nessuno'],...possible.map(x=>[x.id,title(x)])])+'</div>'+
    '<div class="st-row">'+button('Salva prima alba','timeline-day')+button('Aggiungi precedente','timeline-link')+button('Apri editor completo','select',e.id)+'</div>'+
    '<p class="st-hint">Lascia vuoto il campo alba per rimuovere la soglia temporale, se restano condizioni valide.</p></div>';
 }
 return panel('Cronologia editoriale','Tre viste complementari dello stesso catalogo. La posizione nella schermata non forza l’ordine di esecuzione.',
  '<div class="st-block"><b>'+rows.length+' eventi</b> · '+rows.filter(x=>x.e.mode==='native-presentation').length+' nativi · '+rows.filter(x=>x.e.mode==='registry').length+' programmabili</div>'+
  '<div class="st-row">'+tab+'</div>'+panelEditor+
  (cards||'<div class="st-empty">Nessun evento in questa sezione.</div>')+
  '<p class="st-hint">Le albe sono soglie minime, non appuntamenti garantiti. Le condizioni specialistiche possono rendere un evento contestuale.</p>');
}
function registryView(){
 const catalogParams=registry?.parameters||[];
 const indexed=new Map(catalogParams.map(p=>[p.id,p]));
 const query=state.registrySearch.toLocaleLowerCase('it').trim();
 const isOps=state.registryTab==='operations';
 const params=Object.entries(specs).filter(([key,s])=>(!state.group||groupName(s.group)===state.group)&&(!query||(key+' '+s.label+' '+groupName(s.group)).toLocaleLowerCase('it').includes(query)));
 const filteredOps=ops.filter(op=>!query||(op.id+' '+op.label+' '+op.area+' '+op.engine).toLocaleLowerCase('it').includes(query));
 const typeName={number:'Numero',boolean:'Vero / falso',enum:'Scelta tra valori',set:'Insieme di valori',string:'Testo'};
 const typesFor=s=>s.type==='number'?'Uguale, diverso, maggiore, almeno, minore, al massimo':s.type==='set'||s.type==='string'?'Uguale, diverso, contiene, non contiene':'Uguale, diverso';
 const status=param=>param?'Dichiarato nel Registro condiviso':'Presente nel lettore, assente dal Registro condiviso';
 return panel('Dizionario delle capacità del Gioco',
  'Le condizioni leggono lo stato. Le operazioni agiscono sullo stato tramite i motori: non tutti i parametri leggibili sono modificabili da un evento.',
  '<div class="st-registry-summary"><strong>'+Object.keys(specs).length+' lettori di condizioni</strong><strong>'+catalogParams.length+' parametri dichiarati</strong><strong>'+ops.length+' operazioni di effetto</strong></div>'+
  '<div class="st-registry-controls">'+button('Parametri e condizioni ('+Object.keys(specs).length+')','registryTab','parameters',isOps?'':'st-btn-primary')+button('Effetti e operazioni ('+ops.length+')','registryTab','operations',isOps?'st-btn-primary':'')+'</div>'+
  '<label class="st-field"><span>Cerca nel Registro</span><input id="stRegistrySearch" type="search" placeholder="Cerca per nome, ID o motore" value="'+esc(state.registrySearch)+'"></label>'+
  (isOps?
   '<p class="st-muted">'+filteredOps.length+' operazioni mostrate su '+ops.length+'. Campi richiesti e motore dichiarato provengono dal Registro condiviso; la validazione finale avviene nel motore del Gioco.</p>'+
   '<div class="st-registry-list">'+filteredOps.map(op=>'<details class="st-registry-entry"><summary><strong>'+esc(op.label)+'</strong><code>'+esc(op.id)+'</code><span>'+esc(op.area)+'</span></summary><div class="st-registry-details"><div><b>Argomenti dichiarati</b>: '+(op.fields||[]).map(f=>'<code>'+esc(f)+'</code>').join(' ')+'</div><div><b>Motore</b>: '+esc(op.engine||'Non specificato')+'</div><div><b>Richiede una condizione sulla specie</b>: '+(op.requiresSpeciesCondition?'Sì':'No')+'</div><p>Il Registro definisce i nomi dei campi, non tutti i loro intervalli ammessi. Gli effetti sono convalidati dal contratto eseguibile.</p></div></details>').join('')+'</div>'
   :
   '<div class="st-grid2">'+field('Categoria',state.group,{kind:'group'},[['','Tutte le categorie'],...groups.map(x=>[x,x])])+'<div class="st-block">'+params.length+' parametri visualizzati · '+catalogParams.length+' voci nel Registro condiviso</div></div>'+
   '<div class="st-registry-list">'+params.map(([key,s])=>{const p=indexed.get(key);return '<details class="st-registry-entry"><summary><strong>'+esc(s.label)+'</strong><code>'+esc(key)+'</code><span>'+esc(groupName(s.group))+'</span></summary><div class="st-registry-details"><div><b>Ambito</b>: '+esc(s.scope==='regional'?'Campo / regione':'Civiltà globale')+'</div><div><b>Tipo</b>: '+esc(typeName[s.type]||s.type||'Non definito')+'</div><div><b>Confronti disponibili</b>: '+esc(typesFor(s))+'</div>'+(s.values?'<div><b>Valori previsti</b>: '+s.values.map(esc).join(', ')+'</div>':'')+'<div><b>Chiave di contesto</b>: '+(p?.contextKeyRequired?'Richiesta':'Non richiesta')+'</div><div><b>Disponibilità</b>: '+esc(status(p))+'</div><div><b>Modificabilità diretta</b>: '+(p?.readonly?'Sola lettura (modifiche tramite operazioni dedicate, se disponibili)':'Non dichiarata dal Registro')+'</div><p>Disponibilità durante la partita: dipende dai dati effettivamente prodotti dai motori; il Registro non certifica che ogni valore sia sempre presente.</p></div></details>'}).join('')+'</div>'
  ));
}
function map(d){
 const all=d.events.filter(linkableSource),targets=all.filter(e=>e.mode==='registry'),hist=JSON.parse(by('atlasData').textContent).events||[];
 const source=all.find(x=>x.id===state.mapSource)||all[0],target=targets.find(x=>x.id===state.mapTarget)||targets.find(x=>x.id!==source?.id);
 const existing=target?.conditions.filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&c.value===true)||[];
 const choiceOptions=source?[['*','Qualsiasi scelta'],...(source.choices||[]).map(c=>[c.id,c.label])]:[['*','Qualsiasi scelta']];
 const controls='<div class="st-subcard"><h4>Modifica i collegamenti dalla mappa</h4><div class="st-grid3">'+
 field('Evento sorgente',source?.id||'',{kind:'mapControl',key:'source'},all.map(e=>[e.id,e.title]))+
 field('Evento successivo',target?.id||'',{kind:'mapControl',key:'target'},targets.filter(e=>e.id!==source?.id).map(e=>[e.id,e.title]))+
 field('Esito della sorgente',state.mapChoice,{kind:'mapControl',key:'choice'},choiceOptions)+'</div><div class="st-row">'+button('＋ Crea collegamento','map-add-link')+'</div>'+
 '<p class="st-hint">Collegamento reale: il secondo evento controlla nel ledger che il primo sia concluso, eventualmente con la scelta indicata. Il validatore rifiuta i cicli.</p>'+
 '<h4>Prerequisiti del successivo</h4>'+(existing.length?existing.map(c=>'<div class="st-row st-map-link-row"><code>'+esc(c.context)+'</code>'+button('Rimuovi','map-remove-link',target.id+'|'+c.context)+'</div>').join(''):'<p class="st-hint">Nessun collegamento causale.</p>')+'</div>';
 const width=Math.max(960,Math.min(2300,Math.max(all.length,6)*150+300));
 const loc=new Map(all.map((e,i)=>[e.id,{x:150+(i%5)*Math.max(175,Math.min(250,width/5)),y:135+Math.floor(i/5)*160}]));
 const edges=all.flatMap(e=>(e.conditions||[]).filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&c.value===true).map(c=>({from:String(c.context||'').split('#')[0],to:e.id}))).filter(x=>loc.has(x.from)&&loc.has(x.to));
 const height=Math.max(550,Math.ceil(all.length/5)*160+160);
 const lines=edges.map(l=>{let a=loc.get(l.from),b=loc.get(l.to);return '<path class="st-link" marker-end="url(#stArrow)" d="M '+(a.x+135)+' '+(a.y+28)+' C '+(a.x+175)+' '+(a.y+28)+', '+(b.x-45)+' '+(b.y+28)+', '+b.x+' '+(b.y+28)+'"/>';}).join('');
 const nodes=all.map(e=>{const p=loc.get(e.id);return '<g class="st-mapnode" data-act="open-map-node" data-info="'+esc(e.id)+'" transform="translate('+p.x+' '+p.y+')"><rect width="138" height="70"></rect><text x="10" y="24">'+esc(e.title.slice(0,17))+'</text><text x="10" y="47" style="font-size:10px;fill:#b5d2c3">'+esc(e.id.slice(0,22))+'</text></g>';}).join('');
 return panel('Rete causale','I nodi programmabili mostrano soltanto collegamenti al completamento interpretati davvero dal ledger del Gioco.',
 controls+'<div class="st-map"><svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="Collegamenti fra eventi programmabili"><defs><marker id="stArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#bf9864"/></marker></defs>'+lines+nodes+'</svg></div>'+
 '<p class="st-hint">'+all.length+' sorgenti con esito registrabile (incluse le scelte native) · '+targets.length+' eventi programmabili destinatari · '+edges.length+' collegamenti causali configurati · '+hist.length+' schede storiche nell’Archivio. Le scelte native precedenti a questa versione non sono ricostruite retroattivamente.</p>');
}
function onInput(ev){
 if(ev.target.id==='stSearch')return;
 if(ev.target.id==='stArchiveSearch'){const x=ev.target;state.archiveSearch=x.value;const at=x.selectionStart;render();const y=by('stArchiveSearch');y?.focus();try{y?.setSelectionRange(at,at);}catch(_){}return;}
 if(ev.target.id==='stRegistrySearch'){
  state.registrySearch=ev.target.value;
  const previous=document.activeElement;
  const cursor=previous.selectionStart;
  render();
  const input=by('stRegistrySearch');
  if(input){input.focus();try{input.setSelectionRange(cursor,cursor);}catch(_){}}
 }
}
function onChange(ev){
 const x=ev.target;
 if(x.id==='stFilter')return;
 const a=x.dataset;if(!a.kind)return;
 if(a.kind==='linkControl')return;
 if(a.kind==='trial'){state[a.key]=a.key==='trialDay'?Number(x.value):a.key==='trialPresent'?x.value==='true':x.value;render();return;}
 if(a.kind==='group'){state.group=x.value;render();return;}
 if(a.kind==='timelineControl')return;
 if(a.kind==='mapControl'){if(a.key==='source'){state.mapSource=x.value;state.mapChoice='*';if(state.mapSource===state.mapTarget)state.mapTarget='';}else if(a.key==='target')state.mapTarget=x.value;else state.mapChoice=x.value;render();return;}
 const kind=a.kind,key=a.key,i=Number(a.i),j=Number(a.j),val=x.value;
 patch(d=>{
  const e=d.events.find(t=>t.id===state.selected);if(!e)throw Error('Evento non trovato');
  let obj=e;
  if(kind==='activation')obj=e.activation;
  else if(kind==='choice')obj=e.choices[i];
  else if(kind==='condition')obj=e.conditions[i];
  else if(kind==='requirement')obj=e.choices[i].when[j];
  else if(kind==='action')obj=e.choices[i].actions[j];
  if(kind==='trigger'){if(val==='periodic')delete e.triggerSource;else {if(e.delivery!=='chronicle')throw Error('Le sorgenti contestuali sono supportate solo per cronache.');e.triggerSource=val;}return;}
  if(kind==='leadership-axis'||kind==='leadership-factor'){
    if(e.id!=='criteri-guide')throw Error('Solo la scheda dei criteri puo modificare la leadership');
    const [government,choice,axis]=key.split('|');
    const base=LEADERSHIP_DEFAULTS_STUDIO[government]?.[choice];
    if(!base||(kind==='leadership-axis'&&!LEADERSHIP_AXES_STUDIO.includes(axis)))throw Error('Criterio inesistente');
    const parent=d.events.find(v=>v.id==='prima-voce');
    if(!parent)throw Error('La Prima Voce e necessaria per i criteri di governo');
    const defaults={chief:-3,council:1,assembly:2,guides:3};
    const current=parent.foundation?.criteria?.[government]?.[choice]||base;
    const changed={deltas:{...current.deltas},learningFactor:current.learningFactor};
    if(kind==='leadership-axis'){const number=Number(val);if(!Number.isInteger(number)||number< -3||number>3)throw Error('Variazione culturale: ammessi valori interi da -3 a 3');if(number===0)delete changed.deltas[axis];else changed.deltas[axis]=number;}
    else {const number=Number(val);if(!Number.isFinite(number)||number<1||number>1.05)throw Error('Apprendimento ammesso da 1 a 1.05');changed.learningFactor=number;}
    parent.foundation={...(parent.foundation||{}),authorityPoints:{...defaults,...(parent.foundation?.authorityPoints||{})},criteria:{...(parent.foundation?.criteria||{}),[government]:{...(parent.foundation?.criteria?.[government]||{}),[choice]:changed}}};
    return;
  }
  if(kind==='institution-authority'){if(e.id!=='prima-voce'||!['chief','council','assembly','guides'].includes(key))throw Error('Contratto governo non autorizzato');const baseline={chief:-3,council:1,assembly:2,guides:3};e.foundation={...(e.foundation||{}),authorityPoints:{...baseline,...(e.foundation?.authorityPoints||{}),[key]:Number(val)}};return;}
  if(kind==='expedition-delay'){if(e.kind!=='expedition')throw Error('Ritardo riservato alle spedizioni native');e.expeditionExtraDelay=Number(val);return;}
  if(kind==='native-start'){if(!['memoria-scorte','prima-voce','oltre-visibile','primo-patto','primo-boccone','uno-molti','confini','via-forza','peso-riforma','predatore-campo','predatore-caccia','predatore-raccolta'].includes(e.id))throw Error('Soglia temporale nativa non autorizzata');e.nativeStartDay=Number(val);return;}
  if(kind==='native-choice'){if(e.mode!=='native-presentation'||!['label','description'].includes(key)||!e.choices?.[i])throw Error('Scelta nativa non valida');e.choices[i][key]=val;return;}
  if(kind==='native-variant'){if(e.mode!=='native-presentation'||!['title','text','label','description'].includes(key)||!e.variants?.[i]||!Object.hasOwn(e.variants[i],key))throw Error('Variante nativa non valida');e.variants[i][key]=val;return;}
  if(kind==='native-json'){if(!Object.hasOwn(e,key)||['id','mode','kind','runtime','activation','resolution'].includes(key))throw Error('Campo nativo non modificabile');e[key]=JSON.parse(val);return;}
  if(kind==='native'&&!['title','text'].includes(key))throw Error('Non è un campo nativo consentito');
  if(kind==='action'&&key==='delayDays'){obj.delayDays=Number(val);return;}
  if(kind==='action'&&key==='op'){Object.assign(obj,actionDefault(val));for(const old of Object.keys(obj))if(!Object.hasOwn(actionDefault(val),old))delete obj[old];return;}
  if((kind==='condition'||kind==='requirement')&&key==='op'){Object.assign(obj,defaultSpecial(val));for(const old of Object.keys(obj))if(!Object.hasOwn(defaultSpecial(val),old))delete obj[old];return;}
  if((kind==='condition'||kind==='requirement')&&key==='param'){Object.assign(obj,UnifiedConditionBridge511.default(val));return;}
  if((kind==='condition'||kind==='requirement')&&key==='compare'){obj.compare=val;return;}
  if(kind==='event'&&key==='foodDaysThreshold'){const n=Number(val);if(!Number.isFinite(n)||n<0||n>365)throw Error('Soglia da 0 a 365 albe');e.foodDaysThreshold=n;return;}
  if(kind==='event'&&key==='delivery'){if(e.triggerSource&&val!=='chronicle')throw Error('Rimuovi prima la sorgente contestuale.');e.delivery=val;if(val==='chronicle')e.choices=[];else if(!e.choices.length)e.choices=[{id:'prima-scelta',label:'Prima scelta',description:'Una decisione da prendere.',actions:[]}];return;}
  if(kind==='activation'&&key==='maxOccurrences'){obj[key]=val.trim()===''?null:Number(val);return;}
  if((kind==='condition'||kind==='requirement')&&obj.op!=='state.check'&&key!=='op'){
    if(!Object.hasOwn(obj,key))throw Error('Campo specialistico non previsto dal contratto');
    obj[key]=typeof obj[key]==='number'?Number(val):typeof obj[key]==='boolean'?val==='true':val;
    return;
  }
  if(key==='value'&&['condition','requirement'].includes(kind)){
    const spec=specs[obj.param];
    obj.value=spec.type==='number'?Number(val):spec.type==='boolean'?val==='true':val;
    return;
  }
  if(kind==='event'&&key==='conditionMode'){if(!['and','or'].includes(val))throw Error('Logica non valida');e.conditionMode=val;return;}
  if(kind==='event'&&key==='id'){if(!/^[-a-z0-9]{3,60}$/.test(val))throw Error('ID: usare 3–60 caratteri minuscoli, numeri o trattini.');state.selected=val;}
  obj[key]=typeof obj[key]==='number'?Number(val):val;
 });
}
function onClick(ev){
 const x=ev.target.closest('[data-act]');if(!x)return;
 const action=x.dataset.act,info=x.dataset.info||'';
 if(action==='view'){state.view=info;render();return;}
 if(action==='registryTab'){state.registryTab=info;render();return;}
 if(action==='chain-select'){const e=current();if(e?.choices?.some(c=>c.id===info)){state.chainSelection[e.id]=info;render();}return;}
 if(action==='section'){state.section=info;render();return;}
 if(action==='select'){const destination=(migratedNativeIds[info]&&data().events.some(e=>e.id===migratedNativeIds[info]&&e.mode==='registry'))?migratedNativeIds[info]:info;if(!data().events.some(e=>e.id===destination&&allowed(e))){msg('Tutorial e Origini restano fuori dall’editor universale.',true);return;}state.selected=destination;state.view='edit';state.section='identity';render();return;}
 if(action==='open-map-node'){state.selected=info;state.view='edit';state.section='links';render();return;}
 if(action==='import'){by('stImportInput').click();return;}
 if(action==='load-diagnostic'){by('stDiagnosticInput').click();return;}
 if(action==='export'){exportCatalog();return;}
 if(action==='save-html'){saveHtmlProject();return;}
 if(action==='validate'){try{api.validate(data());msg('Catalogo compatibile con lo schema e i validatori attualmente dichiarati.');}catch(e){msg(e.message,true);}return;}
 if(action==='reset'){if(confirm('ATTENZIONE: Ripristina sostituisce tutte le modifiche locali con il catalogo iniziale di questo HTML. Prima scaricheremo automaticamente un backup JSON. Continuare?')){exportCatalog();api.reset();state.selected=data().events.find(x=>x.mode==='registry')?.id||null;render();msg('Catalogo ripristinato. Backup JSON richiesto prima del ripristino.');}return;}
 if(action==='new'){patch(d=>{const id=unique(d,'evento-nuovo');d.events.push({mode:'registry',id,title:'Un nuovo incontro',text:'Racconta cosa accade alla comunità.',conditions:[Object.assign(UnifiedConditionBridge511.default('tempo.alba'),{compare:'gte',value:1})],choices:[{id:'scelta-1',label:'Prima risposta',description:'Descrivi la decisione.',actions:[]}],delivery:'decision',activation:EventSchedule59.defaults()});state.selected=id;state.section='identity';state.view='edit';});return;}
 if(action==='duplicate'){patch(d=>{const e=d.events.find(x=>x.id===state.selected);if(e.mode!=='registry')throw Error('Non duplicare gli eventi nativi');const copy=clone(e);copy.id=unique(d,e.id+'-copia');d.events.push(copy);state.selected=copy.id;state.section='identity';});return;}
 if(action==='toggle-native'){
  patch(d=>{const e=d.events.find(x=>x.id===state.selected&&x.mode==='native-presentation');if(e?.kind!=='predator')throw Error('Solo il motore predatori supporta la disattivazione qui');if(e.disabled===true)delete e.disabled;else e.disabled=true;});return;
 }
 if(action==='restore-native'){
  const original=JSON.parse(by('unifiedCatalogData').textContent).events.find(e=>e.id===info&&e.mode==='native-presentation'&&!['origin','tutorial'].includes(e.kind));
  if(!original){msg('Contratto nativo non ripristinabile.',true);return;}
  patch(d=>{if(d.events.some(x=>x.id===original.id))throw Error('Evento già presente nel catalogo');d.events.push(clone(original));state.selected=original.id;state.view='edit';state.section='identity';});return;
 }
 if(action==='delete'){
  const current=data().events.find(e=>e.id===state.selected&&allowed(e));
  if(!current){msg('Evento da eliminare non trovato.',true);return;}
  if(current.mode==='native-presentation'&&current.disabled===true){msg('Prima riattiva il motore: la rimozione editoriale non conserva una disattivazione effettiva.',true);return;}
  const incoming=data().events.filter(e=>e.id!==current.id&&[
    ...(e.conditions||[]),
    ...(e.choices||[]).flatMap(c=>c.when||[])
   ].some(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&
     typeof c.context==='string'&&c.context.split('#')[0]===current.id));
  const notice=incoming.length
    ?'ATTENZIONE: Questo evento è un prerequisito per '+incoming.length+' altro/i evento/i:\n'+
      incoming.map(e=>'• '+e.title+' ('+e.id+')').join('\n')+
      '\n\nQuesta rimozione potrebbe interrompere la catena narrativa o la sua futura gestione. Per i nativi il motore rimane comunque attivo. Vuoi proseguire?'
    :current.mode==='native-presentation'?'Rimuovere il collegamento editoriale di questo nativo? Il motore originale resterà attivo. Potrai ripristinarlo dall’Archivio.':'Eliminare questo evento dal catalogo?';
  if(!confirm(notice))return;
  patch(d=>{const i=d.events.findIndex(x=>x.id===state.selected&&allowed(x));if(i<0)throw Error('Evento non eliminabile');d.events.splice(i,1);state.selected=d.events.find(x=>x.mode==='registry')?.id||d.events.find(allowed)?.id||null;});return;}
 if(action==='add-condition'){patch(d=>{const e=pick(d);if(e.conditions.length>=5)throw Error('Massimo cinque condizioni');const used=new Set(e.conditions.filter(c=>c.op==='state.check').map(c=>c.param+':'+c.target+':'+c.compare));const spec=Object.keys(specs).find(k=>!used.has(k+':'+(specs[k].scope==='regional'?'main':'global')+':eq'));e.conditions.push(UnifiedConditionBridge511.default(spec||'tempo.alba'));});return;}
 if(action==='remove-condition'){patch(d=>{const e=pick(d);if(e.conditions.length<=1)throw Error('Serve almeno una condizione');e.conditions.splice(Number(info),1);});return;}
 if(action==='convert-condition'){patch(d=>{pick(d).conditions[Number(info)]=UnifiedConditionBridge511.default('tempo.alba');});return;}
 if(action==='add-choice'){patch(d=>{const e=pick(d);if(e.choices.length>=4)throw Error('Massimo quattro scelte');e.choices.push({id:uniqueChoice(e),label:'Nuova risposta',description:'Descrivi che cosa può fare il giocatore.',actions:[]});});return;}
 if(action==='remove-choice'){patch(d=>{const e=pick(d);if(e.choices.length<=1)throw Error('Una decisione richiede almeno una scelta');e.choices.splice(Number(info),1);});return;}
 if(action==='add-requirement'){patch(d=>{const ch=pick(d).choices[Number(info)];ch.when=ch.when||[];if(ch.when.length>=3)throw Error('Massimo tre requisiti');const used=new Set(ch.when.map(x=>x.param));let param=Object.keys(specs).find(k=>!used.has(k))||'tempo.alba';ch.when.push(UnifiedConditionBridge511.default(param));});return;}
 if(action==='remove-requirement'||action==='convert-requirement'){patch(d=>{const [i,j]=info.split(':').map(Number),ch=pick(d).choices[i];if(action==='convert-requirement')ch.when[j]=UnifiedConditionBridge511.default('tempo.alba');else{ch.when.splice(j,1);if(!ch.when.length)delete ch.when;}});return;}
 if(action==='toggle-delay'){patch(d=>{const [i,j]=info.split(':').map(Number),a=pick(d).choices[i].actions[j];if(Object.hasOwn(a,'delayDays'))delete a.delayDays;else if(a.op==='morale.delta'||/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a.op))a.delayDays=1;else throw Error('Questo effetto non supporta il differimento');});return;}
 if(action==='add-action'){patch(d=>{const e=pick(d),ch=e.choices[Number(info)];if(ch.actions.length>=4)throw Error('Massimo quattro effetti');ch.actions.push({op:'stock.food.delta',value:1,target:'main'});});return;}
 if(action==='remove-action'){patch(d=>{const [i,j]=info.split(':').map(Number);pick(d).choices[i].actions.splice(j,1);});return;}
 if(action==='timeline-tab'){state.timelineMode=info;state.timelineSelected='';render();return;}
 if(action==='timeline-pick'){state.timelineSelected=info;render();return;}
 if(action==='timeline-day'){const input=by('atlasStudioApp').querySelector('[data-kind="timelineControl"][data-key="day"]');const raw=input?.value.trim()||'';patch(d=>{const e=d.events.find(x=>x.id===state.timelineSelected&&x.mode==='registry');if(!e)throw Error('Evento non selezionato');const c=e.conditions.filter(x=>x.op==='state.check'&&x.param==='tempo.alba');if(raw===''){if(e.conditions.length<=c.length)throw Error('Serve almeno una condizione');e.conditions=e.conditions.filter(x=>!c.includes(x));return;}const n=Number(raw);if(!Number.isInteger(n)||n<1||n>3600)throw Error('Inserisci un’alba da 1 a 3600');if(c.length){c[0].value=n;c[0].compare='gte';}else{if(e.conditions.length>=5)throw Error('Massimo cinque condizioni');const x=UnifiedConditionBridge511.default('tempo.alba');x.compare='gte';x.value=n;e.conditions.push(x);}});return;}
 if(action==='timeline-link'){const id=by('atlasStudioApp').querySelector('[data-kind="timelineControl"][data-key="precedent"]')?.value;if(!id){msg('Scegli prima un evento precedente.',true);return;}patch(d=>{const e=d.events.find(x=>x.id===state.timelineSelected&&x.mode==='registry');if(!e||id===e.id)throw Error('Collegamento non valido');if(e.conditions.length>=5)throw Error('Massimo cinque condizioni');const c=UnifiedConditionBridge511.default('civ.evento_completato');c.context=id;c.compare='eq';c.value=true;e.conditions.push(c);});return;}
 if(action==='map-add-link'){
  const d=data(),all=d.events.filter(linkableSource),targets=all.filter(x=>x.mode==='registry'),source=all.find(x=>x.id===state.mapSource)||all[0],target=targets.find(x=>x.id===state.mapTarget)||targets.find(x=>x.id!==source?.id);
  if(!source||!target||source.id===target.id){msg('Seleziona due eventi differenti.',true);return;}
  const context=state.mapChoice!=='*'&&source.choices.some(c=>c.id===state.mapChoice)?source.id+'#'+state.mapChoice:source.id;
  patch(copy=>{const e=copy.events.find(x=>x.id===target.id);if(e.conditions.length>=5)throw Error('Massimo cinque condizioni');if(e.conditions.some(c=>c.param==='civ.evento_completato'&&c.context===context))throw Error('Collegamento già presente');const c=UnifiedConditionBridge511.default('civ.evento_completato');c.context=context;c.compare='eq';c.value=true;e.conditions.push(c);});return;
 }
 if(action==='map-remove-link'){const [id,...rest]=info.split('|'),context=rest.join('|');patch(d=>{const e=d.events.find(x=>x.id===id&&x.mode==='registry');if(!e)throw Error('Evento non trovato');const n=e.conditions.findIndex(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&c.context===context);if(n<0)throw Error('Collegamento non trovato');if(e.conditions.length<=1)throw Error('Serve almeno una condizione: sostituisci prima il prerequisito');e.conditions.splice(n,1);});return;}
 if(action==='add-link'){const source=by('atlasStudioApp').querySelector('[data-kind="linkControl"][data-key="source"]')?.value;const selection=by('atlasStudioApp').querySelector('[data-kind="linkControl"][data-key="choice"]')?.value;if(!source){msg('Seleziona prima un evento precedente.',true);return;}patch(d=>{const e=pick(d);if(e.conditions.length>=5)throw Error('Massimo cinque condizioni: elimina una condizione o libera uno spazio.');const context=selection&&selection!=='*'&&selection.startsWith(source+'#')?selection:source;const c=UnifiedConditionBridge511.default('civ.evento_completato');c.context=context;c.value=true;c.compare='eq';e.conditions.push(c);});return;}
 if(action==='reset-main'){if(confirm('Vuoi ripristinare il catalogo iniziale?')){api.reset();render();}return;}
}
function pick(d){const e=d.events.find(x=>x.id===state.selected&&x.mode==='registry');if(!e)throw Error('Seleziona un evento modificabile');return e;}
function unique(d,base){let id=String(base).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,'').slice(0,51)||'evento';let n=1,candidate=id;while(d.events.some(e=>e.id===candidate)||Object.hasOwn(window.AtlasStudioReserved||{},candidate)){candidate=id+'-'+n++;}return candidate;}
function uniqueChoice(e){let n=1;while(e.choices.some(c=>c.id==='scelta-'+n))n++;return 'scelta-'+n;}
function saveHtmlProject(){
 try{
  const catalog=api.validate(data());
  const clone=document.documentElement.cloneNode(true);
  clone.querySelector('#atlasStudioApp')?.remove();
  clone.querySelector('#atlasEmbeddedProjectData')?.remove();
  const script=document.createElement('script');
  script.id='atlasEmbeddedProjectData';
  script.type='application/json';
  script.textContent=JSON.stringify({schema:'miociv-atlas-html-project/1.0',id:'p'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),catalog}).replace(/</g,'\\u003c');
  const head=clone.querySelector('head'),charset=head.querySelector('meta[charset]');
  if(charset)charset.after(script);else head.prepend(script);
  const html='<!DOCTYPE html>\n'+clone.outerHTML;
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='MioCiv_Atlante_Progetto_'+new Date().toISOString().slice(0,10)+'.html';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
  msg('Copia HTML del progetto generata. Conserva il file scaricato: il browser non sovrascrive il precedente.');
 }catch(err){msg('Salvataggio progetto non riuscito: '+err.message,true);}
}
function exportCatalog(){
 try{const d=api.validate(data());const blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MioCiv_Atlante_Studio_Catalogo_3_5_CANDIDATO.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);msg('Catalogo verificato ed esportato: '+d.events.length+' eventi.');}
 catch(err){msg('Esportazione bloccata: '+err.message,true);}
}
async function importDiagnostic(ev){
 const file=ev.target.files?.[0];
 if(!file)return;
 try{
  if(file.size>1000000)throw Error('Diagnosi troppo grande (massimo 1 MB)');
  const raw=JSON.parse(await file.text());
  if(raw?.schema!=='miociv-event-diagnostic/1.0'||!Number.isInteger(raw.day)||!Array.isArray(raw.events)||raw.events.length>200)
   throw Error('Il file non è una diagnosi valida del Gioco.');
  if(!raw.events.every(x=>typeof x.id==='string'&&Array.isArray(x.conditions)&&Array.isArray(x.choices)&&typeof x.conditionsSatisfied==='boolean'&&x.schedule&&typeof x.schedule.eligible==='boolean'&&typeof x.eligible==='boolean'&&x.choices.every(c=>typeof c.label==='string'&&typeof c.available==='boolean'&&Array.isArray(c.actions))))
   throw Error('Struttura della diagnosi incompleta.');
  state.diagnostic=clone(raw);render();msg('Diagnosi reale caricata: alba '+raw.day+', '+raw.events.length+' eventi.');
 }catch(e){msg('Diagnosi respinta: '+e.message,true);}
 finally{ev.target.value='';}
}
async function importFile(ev){
 const file=ev.target.files?.[0];if(!file)return;
 try{if(file.size>400000)throw Error('File superiore a 400 KB');const raw=JSON.parse(await file.text());const checked=api.validate(raw);if(!confirm('Importare '+checked.events.length+' eventi nel catalogo? Il catalogo locale sarà sostituito, senza eliminare eventuali esportazioni precedenti.'))return;api.apply(checked);state.selected=checked.events.find(x=>x.mode==='registry')?.id||null;state.view='edit';render();msg('Importazione completata e validata: '+checked.events.length+' eventi.');}
 catch(err){msg('Importazione rifiutata: '+err.message,true);}finally{ev.target.value='';}
}
setup();
})();