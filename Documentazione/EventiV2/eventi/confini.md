# Scheda evento — Oltre i Nostri Confini

**Copertura:** DOCUMENTATO E VERIFICATO STATICAMENTE su Modularizzazione/src/gioco/js/20-societa.js (17f7d5817296a9304d531e6bb971e10de0093fb4), 21/10/2026. **NON testato in gameplay; NON certificato con nuovo sistema eventi**. Contratto catalogo `confini`, runtime `beyond-our-borders`, tipo `social`.

## A. Identità e titolarità

Riflessione su eventuali rapporti futuri con altre tribù; non simula esseri umani incontrati. Fonte di esecuzione principale `SocialEngine.tick` (righe 803–846), presentazione `SocialEngine.event` (riga 846), risoluzione `SocialEngine.resolve` (righe 791–800), dispatcher `26-eventi-unificati.js:98–171`, UI `33-decisioni-eventi.js`, stato/salvataggi `28-stato-salvataggi.js:2–104`. Il catalogo di base è `Modularizzazione/src/gioco/dati/unifiedCatalogData.json`, il registro ID `23-registro-slot-nativi.js`. La semantica della funzione che scrive lo stato è autoritativa rispetto alla narrazione.

## B. Testi originali e varianti

foreignContext legge ExperienceEngine.expeditions completate/rientrate/perse, migrations e perdite, regioni note, ultima località di viaggio significativo. Classifica migrazioni, spedizioni-rientrate, spedizioni-perdute, territori, orizzonte; contacts=0 per definizione. Narrativa condizionata ai fatti, senza rappresentare incontri realmente accaduti con altre tribù.

La trascrizione integrale delle funzioni sorgente per questo evento è in **Appendice A**. Comprende titolo originale, frasi, template dinamici, tutte le varianti, etichette delle scelte, descrizioni, note tecniche ed esiti. Non sostituire il codice dinamico con il segnaposto `{{originale}}` e non appiattire i rami in un solo testo. L'eventuale sostituzione dei testi da parte di NativeNarratives / NativeSlots / UnifiedEvents opera sulla presentazione, non è una seconda applicazione delle conseguenze.

## C. Condizioni di attivazione, timing e precedenze

Richiede formative.collective=true, formative.foreign=false, giorno >= max(nativeStartDay(id confini, default 1800),(collectiveChoice.day||720)+90), giorno <=3600, senza pending/report e con popolazione positiva. foreignContext() richiede almeno un campo abitato.

Una decisione in attesa impedisce ad altre decisioni sociali di attivarsi nello stesso tick. La mancata comparsa esatta nel giorno default non è prova di disattivazione: controllare la coda S.pending, i rapporti spedizione e i predecessori.

## D. Destinatari, regioni e dati osservati

La decisione coinvolge `S.social` dell'intera comunità. Quando la scena cita una regione, è tratta da `inhabited()`/contesto o dalle prove registrate e non rappresenta una modifica indiscriminata di tutti i campi. Il contesto originale è mantenuto nel pending: non ricalcolarlo dopo la scelta usando una situazione potenzialmente cambiata.

## E. Alternative del giocatore

Quattro scelte: apertura «Ascoltare chi arriva», prudenza «Avvicinarci con cautela», chiusura «Proteggere il nostro campo», aperto «Decidere quando sarà il momento». Le descrizioni e note originali sono trascritte senza modifiche in appendice.

Il catalogo storico conserva i choiceIds e il runtime riceve il terzo elemento `ch[2]`. Gli ID di presentazione dei pulsanti non devono diventare istruzioni di stato autonome o essere scambiati con l'indice delle scelte.

## F. Modifiche reali, anche differite

adoptForeign scrive S.social.foreignChoice={id:'beyond-our-borders',choice,name,day,orientation,origin,result,status:'precedente',effect:{type:'precedente',futureEncounterGuidance}}, formative.foreign=true, philosophy.openness e addPhilosophy('openness', +2/0/-2/0 o override S.unifiedCatalog[id confini].philosophyPoints). Memoria 'filosofia-esterni', cronaca Oltre i Nostri Confini, ExperienceEngine.latestContext. I guidance sono dialogo/osservazione/distanza/nessuna_regola; **non** mettono in moto commerci, guerre, difese o incontri. Il successivo evento La Via della Forza dipende da formative.foreign e foreignChoice.day.

I campi culturali e diagnostici sono distinti dai motori di popolazione, cibo, fauna, lavoro e salute. Le modifiche strutturali devono essere applicate una sola volta dal proprietario autorizzato, non anche da un JSON narrativo.

## G. Persistenza e compatibilità

`SocialEngine.initial()/normalize()` preservano `formative`, `philosophy`, `philosophyScores`, gli specifici oggetti di scelta, `memory`, e i salvataggi precedenti; `baseState()/normalizeSave()/save(true)` serializzano `S`. I punteggi dei cinque assi sono limitati a [-9,+9] in `SocialEngine.addPhilosophy`. Il dispatcher usa un WeakMap contro il doppio invio della stessa pending **nella sessione**: ciò non certifica transazioni attraverso crash o ricaricamenti. Non alterare coorti di età/sesso, NutritionCohorts, WorkCohorts e HealthEngine per registrare un orientamento sociale.

## H. Collegamenti e dipendenze

Precedente L’Uno e i Molti; successore La Via della Forza. Dati regioni note, spedizioni, migrazioni e loro perdite reali sono usati come input di narrazione, non manipolati.

## I. Separazione narrativa / motore / salvataggi

La scena, le varianti narrative e le etichette possono essere ricostruite in dati dichiarativi futuri. La validazione delle guardie, la scrittura `S.social`, i lettori di ExperienceEngine, la memoria e gli effetti dei motori rimangono funzioni meccaniche; il salvataggio è un terzo livello. Una eventuale rimozione deve seguire test di equivalenza, non precederli.

## J. Specifica futura non implementata

Definizione con ID storico compatibile, trigger composito tipizzato, testo in varianti selezionate solo da lettori reali, alternative con ID stabili, unica azione autorizzata che emula la funzione adopt/choose originale, cronaca e memoria una sola volta, collegamenti alle scelte formative successive. Limitare gli override numerici al dominio convalidato dal Gioco; non concedere al catalogo accesso diretto alle funzioni arbitrarie.

## K. Test equivalenza — DA ESEGUIRE, non eseguiti

Cinque tipi di viaggio/conoscenza, destinazione conosciuta o sconosciuta; tutte le quattro scelte e filosofia -9..9; nessuna tribù introdotta, contatti=0, nessuna modifica alle spedizioni; vecchi salvataggi e flag di completamento; override philosophyPoints del catalogo. In ogni prova confrontare stato prima/dopo, console, pending, note/feed, memoria, salvataggio/ripresa e assenza di cambiamenti a demografia, salute, scorte, fauna e lavori non previsti. **Eseguito:** lettura statica dei sorgenti e conservazione integrale dei blocchi. **Non eseguito:** gameplay e raffronto con un nuovo esecutore.

## Appendice A — estratti integrali del codice originale

Le linee indicate sono recuperate dal Git blob 17f7d5817296a9304d531e6bb971e10de0093fb4; non sono una nuova implementazione.

### 461–534

```javascript
 /* v1.28 — L'atteggiamento verso altre tribù nasce dai viaggi realmente
    documentati. Non si generano contatti umani, commerci, guerre o estranei.
    Conserviamo un proposito leggibile da futuri incontri, non un'azione fittizia. */
 foreignContext(){
  const r=this.inhabited();if(!r)return null;
  const x=ExperienceEngine.ensure();
  const expeditions=Math.max(0,Math.trunc(Number(x.expeditions?.completed)||0));
  const returns=Math.max(0,Math.trunc(Number(x.expeditions?.returned)||0));
  const expeditionLosses=Math.max(0,Math.trunc(Number(x.expeditions?.lost)||0));
  const journeys=Math.max(0,Math.trunc(Number(x.migrations?.completed)||0));
  const migrationLosses=Math.max(0,Math.trunc(Number(x.migrations?.lost)||0));
  const inhabited=Object.values(S.regions).filter(v=>(Number(v.pop)||0)>0);
  const knownPlaces=Object.values(S.regions).filter(v=>v.id!==r.id&&Number(v.known)>=1).length;
  // Una migrazione è una storia di un nuovo insediamento, distinta dal viaggio esplorativo.
  const kind=journeys>0?'migrazioni':expeditions>0?(returns>0?'spedizioni-rientrate':'spedizioni-perdute'):
   knownPlaces>0?'territori':'orizzonte';
  const neededKind=kind==='migrazioni'?'migrazione':'spedizione';
  const lastTravel=[...(x.significant||[])].reverse().find(e=>e.kind===neededKind&&e.regionId&&S.regions[e.regionId]);
  const lastPlace=lastTravel?.regionId||null;
  return {regionId:r.id,kind,knownPlaces,expeditions,returns,expeditionLosses,journeys,migrationLosses,
   inhabitedRegions:inhabited.length,lastPlace,recordStart:x.startedDay,recordedDays:x.recordedDays,contacts:0,
   source:'memoria_delle_esperienze'};
 },
 foreignEvent(p){
  const c=p.context||this.foreignContext();if(!c)return null;
  const place=c.lastPlace&&reg(c.lastPlace)?.nameKnown?displayName(c.lastPlace):null;
  let scene='';
  if(c.kind==='migrazioni'){
   scene=`Il popolo conosce ormai cosa significa lasciare un luogo e cercarne un altro. Alcuni abitanti hanno raggiunto nuove terre${place?`, anche verso ${place}`:''}, portando con sé le abitudini e i ricordi del campo.`;
   scene+=c.migrationLosses>0?' Non tutti sono sopravvissuti al cammino: i viaggi hanno insegnato anche la prudenza.':'';
   scene+=' Se noi abbiamo cercato una nuova casa, non è difficile immaginare che un giorno anche un’altra tribù possa mettersi in viaggio.';
  }else if(c.kind==='spedizioni-rientrate'){
   scene=`Chi è partito in esplorazione ha riportato notizie di terre oltre quelle frequentate ogni giorno${place?`, come ${place}`:''}. Le storie dei viaggiatori si mescolano ai racconti attorno ai fuochi.`;
   scene+=c.expeditionLosses>0?' Alcuni compagni non sono tornati, e il ricordo di quei viaggi invita a non prendere alla leggera ciò che si trova oltre il campo.':'';
   scene+=' Finora non ci sono racconti di incontri con altre tribù. Ma quanto ancora del mondo conosciamo davvero?';
  }else if(c.kind==='spedizioni-perdute'){
   scene='Alcuni gruppi hanno lasciato il campo per esplorare terre lontane, ma nessuno dei partecipanti registrati è tornato. Non sappiamo quali difficoltà abbiano incontrato, e nessuno può raccontare di aver visto altre tribù. La loro assenza fa discutere su come affrontare, un giorno, persone sconosciute.';
  }else if(c.kind==='territori'){
   scene='La comunità conosce l’esistenza di altre terre oltre quella in cui vive. Di questi luoghi non sa ancora tutto, e non ha incontrato altre tribù. Qualcuno si domanda se, oltre i territori conosciuti, altri focolari si accendano come i nostri.';
  }else{
   scene='Il campo e le terre vicine sono ancora quasi tutto il mondo che il popolo conosce. Eppure, quando si parla dei luoghi oltre l’orizzonte, nasce una domanda: e se un giorno incontrassimo un’altra tribù?';
  }
  const talk='C’è chi vorrebbe conoscere le loro storie e chi teme di mettere a rischio le nostre provviste e le persone del campo. Altri chiedono soltanto di non decidere prima di averli guardati negli occhi.';
  return {id:'beyond-our-borders',title:'Oltre i Nostri Confini',text:`${scene}\n\n${talk}\n\nSe incontrassimo un’altra tribù, quale atteggiamento dovremmo tenere?`,choices:[
   ['Ascoltare chi arriva','Vorremmo parlare con chi incontriamo, ascoltare le sue storie e valutare se possiamo aiutarci a vicenda. Fidarsi non significa dimenticare la prudenza.','apertura','Apertura +2. Proposito per un futuro contatto: dare spazio al dialogo. Nessuna tribù o risorsa viene creata.'],
   ['Avvicinarci con cautela','Prima di accogliere degli sconosciuti nel campo, cercheremo di capire chi sono, cosa desiderano e se rappresentano un pericolo.','prudenza','Orientamento prudente (0 punti). Proposito: prima osservare e valutare; nessun incontro viene simulato.'],
   ['Proteggere il nostro campo','Non apriremo facilmente il campo a chi non conosciamo. La sicurezza della comunità verrà prima dei rapporti con altre tribù, senza obbligarci ad attaccarle.','chiusura','Chiusura −2. Proposito: mantenere le distanze. Nessuna difesa o aggressione automatica.'],
   ['Decidere quando sarà il momento','Senza conoscere nessuno di loro, non vogliamo stabilire adesso una regola. Ogni eventuale incontro meriterà una decisione propria.','aperto','Orientamento ancora indefinito (0 punti). Nessuna politica di contatto applicata.']
  ]};
 },
 adoptForeign(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.foreign)return 'Questo orientamento è già stato affrontato.';
  const options={
   apertura:{name:'Ascoltare chi arriva',orientation:'apertura',points:2,
    result:'Se incontreremo un’altra tribù, cercheremo prima di ascoltarla e di capire se può nascere un rapporto.',guidance:'dialogo'},
   prudenza:{name:'Avvicinarci con cautela',orientation:'prudente',points:0,
    result:'Prima di accogliere una tribù sconosciuta, vorremo comprenderne le intenzioni.',guidance:'osservazione'},
   chiusura:{name:'Proteggere il nostro campo',orientation:'chiusura',points:-2,
    result:'Terremo al riparo il campo e le provviste, senza aprirci facilmente a una tribù sconosciuta.',guidance:'distanza'},
   aperto:{name:'Decidere quando sarà il momento',orientation:null,points:0,
    result:'Non abbiamo stabilito una regola generale: giudicheremo un eventuale incontro quando accadrà.',guidance:'nessuna_regola'}
  };
  const selected=options[choice];if(!selected||!ctx)return '';
  const outcome={id:'beyond-our-borders',choice,name:selected.name,day:S.day,orientation:selected.orientation,
   origin:{...ctx},result:selected.result,status:'precedente',effect:{type:'precedente',futureEncounterGuidance:selected.guidance}};
  social.foreignChoice=outcome;social.formative.foreign=true;
  social.philosophy.openness=selected.orientation;this.addPhilosophy('openness',S.unifiedCatalog?.events?.find(e=>e.id==='confini')?.philosophyPoints?.[choice]??selected.points);
  this.remember('filosofia-esterni',`${selected.name}. ${selected.result}`);
  note('cronaca','Oltre i Nostri Confini',selected.result,ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'Oltre i Nostri Confini',
   justification:`Contesto ${ctx.kind}; regioni note oltre il campo ${ctx.knownPlaces}; spedizioni concluse ${ctx.expeditions}, partecipanti rientrati ${ctx.returns}, perduti ${ctx.expeditionLosses}; migrazioni ${ctx.journeys}, perdite ${ctx.migrationLosses}. Nessun contatto con altre tribù simulato.`};
  return selected.result;
 },
```

### 803–834

```javascript
 tick(){const social=S.social=this.normalize(S.social);
  if(S.pending||S.expeditionReports?.length||populations()<=0)return false;
  this.auditFirstPact();this.auditCollectiveChoice();
  if(!S.stockTradition?.originDone&&S.day>=this.activationDay('memoria-scorte',3)){S.pending={kind:'social',eventId:'stock-first-memory'};note('decisioni','La fame alle nostre spalle','La comunità impara a confrontare le politiche delle scorte e delle cure: tutte le riserve saranno selezionabili dopo la decisione.');return true;}
  if(!social.formative.institution&&S.day>=this.activationDay('prima-voce',12)&&S.day<=3600){S.pending={kind:'social',eventId:'first-voice'};
   note('decisioni','La Prima Voce','La comunità deve riconoscere una prima forma di coordinamento.');return true;}
  // Anche una vecchia partita può completare la nuova scelta, senza cambiare la guida già scelta.
  if(social.formative.institution&&!social.formative.institutionSelection&&social.institution?.id){
   S.pending={kind:'social',eventId:'institution-selection',institutionId:social.institution.id};
   note('decisioni','Il riconoscimento delle guide','La comunità deve stabilire quale qualità riconoscere nelle proprie guide.');return true;
  }
  if(social.formative.institution&&!social.formative.religion&&S.day>=Math.max(this.activationDay('oltre-visibile',100),(social.institution?.chosenDay||12)+30)&&S.day<=3600){
   const ctx=this.religiousContext();
   if(ctx){const exp=ExperienceEngine.ensure();exp.latestContext={day:S.day,description:`Oltre il Visibile · ${ctx.subject||ctx.species||'Stagioni'}`,justification:`Tema ${ctx.theme||ctx.kind}. ${ctx.technicalReason||ctx.observed||''} Selezione casuale ponderata: ${(ctx.selection?.chosenWeight||0).toFixed(2)} su ${(ctx.selection?.totalWeight||0).toFixed(2)}; candidati: ${(ctx.selection?.candidates||[]).map(c=>c.theme+' '+c.weight.toFixed(2)).join(', ')}.`};S.pending={kind:'social',eventId:'beyond-visible',context:ctx};
    note('decisioni','Oltre il Visibile','La comunità riflette sul significato di una propria esperienza del mondo naturale.',ctx.regionId);return true;}
  }
  if(social.formative.religion&&!social.formative.customs&&S.day>=Math.max(this.activationDay('primo-patto',180),(social.religiousOrigin?.day||100)+35)&&S.day<=3600){
   const ctx=this.firstPactContext();if(ctx){S.pending={kind:'social',eventId:'first-pact',context:ctx};
    note('decisioni','Il Primo Patto','La comunità è chiamata a riconoscere la prima responsabilità o consuetudine condivisa.',ctx.regionId);return true;}
  }
  if(social.formative.customs&&!S.foodCustom?.decided&&S.day>=Math.max(this.activationDay('primo-boccone',240),(social.firstPact?.chosenDay||180)+35)&&populations()>0){
   S.pending={kind:'social',eventId:'food-rights'};
   note('decisioni','A chi dare il primo boccone','La comunità è chiamata a riconoscere come condividere il cibo quando le provviste non bastano.');return true;
  }
  if(social.formative.customs&&!social.formative.collective&&S.day>=Math.max(this.activationDay('uno-molti',720),(social.firstPact?.chosenDay||180)+90)&&S.day<=3600){
   const ctx=this.collectiveContext();if(ctx){S.pending={kind:'social',eventId:'one-and-many',context:ctx};
    note('decisioni','L’Uno e i Molti','La comunità riflette sul rapporto fra libertà individuale e responsabilità comuni.',ctx.regionId);return true;}
  }
  if(social.formative.collective&&!social.formative.foreign&&S.day>=Math.max(this.activationDay('confini',1800),(social.collectiveChoice?.day||720)+90)&&S.day<=3600){
   const ctx=this.foreignContext();if(ctx){S.pending={kind:'social',eventId:'beyond-our-borders',context:ctx};
    note('decisioni','Oltre i Nostri Confini','La comunità decide come vorrebbe comportarsi con altre tribù, se le incontrasse.',ctx.regionId);return true;}
  }
```
