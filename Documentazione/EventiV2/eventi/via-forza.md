# Scheda evento — La Via della Forza

**Copertura:** DOCUMENTATO E VERIFICATO STATICAMENTE su Modularizzazione/src/gioco/js/20-societa.js (17f7d5817296a9304d531e6bb971e10de0093fb4), 21/10/2026. **NON testato in gameplay; NON certificato con nuovo sistema eventi**. Contratto catalogo `via-forza`, runtime `the-way-of-force`, tipo `social`.

## A. Identità e titolarità

Prima filosofia di difesa e prudenza basata sui predatori e rischi documentati, non su guerre umane inesistenti. Fonte di esecuzione principale `SocialEngine.tick` (righe 803–846), presentazione `SocialEngine.event` (riga 846), risoluzione `SocialEngine.resolve` (righe 791–800), dispatcher `26-eventi-unificati.js:98–171`, UI `33-decisioni-eventi.js`, stato/salvataggi `28-stato-salvataggi.js:2–104`. Il catalogo di base è `Modularizzazione/src/gioco/dati/unifiedCatalogData.json`, il registro ID `23-registro-slot-nativi.js`. La semantica della funzione che scrive lo stato è autoritativa rispetto alla narrazione.

## B. Testi originali e varianti

forceContext legge perdite e ferite delle spedizioni, predatori reali (encounters, injured, dead, expeditionEncounters), domande sociali in stati specifici, missioni svolte, istituzione e criterio della guida; determina uno dei nove scenari (attacchi-fatali, attacchi-feriti, incontri-animali, perdite, feriti, fauna-spedizioni, controversia, viaggi, quotidiano) per priorità esplicita. Solo osservazioni, mai eserciti o nemici umani inventati.

La trascrizione integrale delle funzioni sorgente per questo evento è in **Appendice A**. Comprende titolo originale, frasi, template dinamici, tutte le varianti, etichette delle scelte, descrizioni, note tecniche ed esiti. Non sostituire il codice dinamico con il segnaposto `{{originale}}` e non appiattire i rami in un solo testo. L'eventuale sostituzione dei testi da parte di NativeNarratives / NativeSlots / UnifiedEvents opera sulla presentazione, non è una seconda applicazione delle conseguenze.

## C. Condizioni di attivazione, timing e precedenze

Richiede formative.foreign=true, formative.force=false, giorno >= max(nativeStartDay(id via-forza, default 2880),(foreignChoice.day||1800)+90), giorno <=3600, nessun pending/report e popolazione positiva; forceContext() deve restituire un campo abitato.

Una decisione in attesa impedisce ad altre decisioni sociali di attivarsi nello stesso tick. La mancata comparsa esatta nel giorno default non è prova di disattivazione: controllare la coda S.pending, i rapporti spedizione e i predecessori.

## D. Destinatari, regioni e dati osservati

La decisione coinvolge `S.social` dell'intera comunità. Quando la scena cita una regione, è tratta da `inhabited()`/contesto o dalle prove registrate e non rappresenta una modifica indiscriminata di tutti i campi. Il contesto originale è mantenuto nel pending: non ricalcolarlo dopo la scelta usando una situazione potenzialmente cambiata.

## E. Alternative del giocatore

Quattro scelte: determinazione «Affrontare il pericolo con decisione», mediazione «Evitare lo scontro quando possibile», misura «Difendersi soltanto se non c’è altra via», aperto «Decidere secondo ciò che accade». Testi completi e varianze sono nella trascrizione.

Il catalogo storico conserva i choiceIds e il runtime riceve il terzo elemento `ch[2]`. Gli ID di presentazione dei pulsanti non devono diventare istruzioni di stato autonome o essere scambiati con l'indice delle scelte.

## F. Modifiche reali, anche differite

adoptForce scrive social.forceChoice con ID the-way-of-force, scelta, nome, giorno, orientation (militarista/pacifista/equilibrio/null), context, result, status precedente, effect tipo precedente; formative.force=true; philosophy.force e score force (+ default -2/+2/0/0, oppure override S.unifiedCatalog[id via-forza].philosophyPoints). Memoria 'filosofia-forza', note cronaca e ExperienceEngine.latestContext diagnostico. Nessuna modifica automatica al rischio fauna, armi, milizie, salute o sicurezza.

I campi culturali e diagnostici sono distinti dai motori di popolazione, cibo, fauna, lavoro e salute. Le modifiche strutturali devono essere applicate una sola volta dal proprietario autorizzato, non anche da un JSON narrativo.

## G. Persistenza e compatibilità

`SocialEngine.initial()/normalize()` preservano `formative`, `philosophy`, `philosophyScores`, gli specifici oggetti di scelta, `memory`, e i salvataggi precedenti; `baseState()/normalizeSave()/save(true)` serializzano `S`. I punteggi dei cinque assi sono limitati a [-9,+9] in `SocialEngine.addPhilosophy`. Il dispatcher usa un WeakMap contro il doppio invio della stessa pending **nella sessione**: ciò non certifica transazioni attraverso crash o ricaricamenti. Non alterare coorti di età/sesso, NutritionCohorts, WorkCohorts e HealthEngine per registrare un orientamento sociale.

## H. Collegamenti e dipendenze

Predecessore Oltre i Nostri Confini; successore Il Peso delle Tradizioni dipende da formative.foreign e formative.force e giorni trascorsi. PredatorIncidentEngine e ExperienceEngine restano proprietari delle perdite/fatti.

## I. Separazione narrativa / motore / salvataggi

La scena, le varianti narrative e le etichette possono essere ricostruite in dati dichiarativi futuri. La validazione delle guardie, la scrittura `S.social`, i lettori di ExperienceEngine, la memoria e gli effetti dei motori rimangono funzioni meccaniche; il salvataggio è un terzo livello. Una eventuale rimozione deve seguire test di equivalenza, non precederli.

## J. Specifica futura non implementata

Definizione con ID storico compatibile, trigger composito tipizzato, testo in varianti selezionate solo da lettori reali, alternative con ID stabili, unica azione autorizzata che emula la funzione adopt/choose originale, cronaca e memoria una sola volta, collegamenti alle scelte formative successive. Limitare gli override numerici al dominio convalidato dal Gioco; non concedere al catalogo accesso diretto alle funzioni arbitrarie.

## K. Test equivalenza — DA ESEGUIRE, non eseguiti

Nove scene e scelta delle priorità su testimonianze reali; criterio guide presente/assente; punteggi di filosofia e clamp, limiti catalogo; nessuna modifica a scontri fauna o morti; save/reload e doppia decisione. In ogni prova confrontare stato prima/dopo, console, pending, note/feed, memoria, salvataggio/ripresa e assenza di cambiamenti a demografia, salute, scorte, fauna e lavori non previsti. **Eseguito:** lettura statica dei sorgenti e conservazione integrale dei blocchi. **Non eseguito:** gameplay e raffronto con un nuovo esecutore.

## Appendice A — estratti integrali del codice originale

Le linee indicate sono recuperate dal Git blob 17f7d5817296a9304d531e6bb971e10de0093fb4; non sono una nuova implementazione.

### 407–460

```javascript
 /* v1.17: Ultime tre occasioni formative. La memoria fornisce solo
    avvenimenti documentati; non fingiamo nemici umani, diplomazia, guerre
    o organi coercitivi che il motore non simula ancora. */
 forceContext(){
  const r=this.inhabited();if(!r)return null;
  const x=ExperienceEngine.ensure(),pastQuestions=(S.social?.questions||[]).filter(q=>['risolta','contestata','negoziazione','ritirata','attesa'].includes(q.status));
  const attacks=x.predatorIncidents||{};
  const dangers={lost:Math.max(0,Number(x.expeditions?.lost)||0),injured:Math.max(0,Number(x.expeditions?.injured)||0),
   missions:Math.max(0,Number(x.expeditions?.completed)||0),disputes:pastQuestions.length,
   encounters:Math.max(0,Number(attacks.encounters)||0),wounded:Math.max(0,Number(attacks.injured)||0),
   fatalities:Math.max(0,Number(attacks.dead)||0),expeditionFauna:Math.max(0,Number(attacks.expeditionEncounters)||0)};
  const kind=dangers.fatalities>0?'attacchi-fatali':dangers.wounded>0?'attacchi-feriti':dangers.encounters>0?'incontri-animali':
   dangers.lost>0?'perdite':dangers.injured>0?'feriti':dangers.expeditionFauna>0?'fauna-spedizioni':
   dangers.disputes>0?'controversia':dangers.missions>0?'viaggi':'quotidiano';
  return {regionId:r.id,kind,dangers,lastPredator:attacks.last||null,recordedDays:x.recordedDays,startedDay:x.startedDay,
    priorInstitution:S.social?.institution?.id||null,selection:S.social?.institution?.selection?.name||null};
 },
 forceEvent(p){
  const c=p.context||this.forceContext();if(!c)return null;
  const last=c.lastPredator,animal=last?.species?.toLowerCase()||'un animale pericoloso';
  const luogo=last?.location==='raccolta'?'durante la raccolta':last?.location==='caccia'?'durante la caccia':'vicino al campo';
  const scene=c.kind==='attacchi-fatali'?`Un incontro con ${animal} ${luogo} è costato una vita. Le persone ricordano chi non è tornato al focolare e discutono di come difendere il campo senza trasformare ogni paura in uno scontro.`:
   c.kind==='attacchi-feriti'?`Gli animali selvatici hanno già ferito alcuni abitanti, nei campi o durante le attività all’aperto. Il popolo ha imparato che la vicinanza dei predatori può diventare pericolosa, anche senza volerli inseguire. C'è chi chiede fermezza e chi propone maggiore prudenza.`:
   c.kind==='incontri-animali'?`Più volte gli abitanti hanno incontrato animali pericolosi nei dintorni del campo. Finora questi incontri non hanno causato feriti né morti, ma hanno fatto riflettere su come comportarsi quando una minaccia si avvicina.`:
   c.kind==='perdite'?`Le esplorazioni hanno lasciato un ricordo doloroso: non tutti coloro che partirono sono tornati. I pericoli delle terre sconosciute sono diventati parte della memoria comune.`:
   c.kind==='feriti'?`Alcuni esploratori sono rientrati feriti. Le loro esperienze ricordano che attraversare terre sconosciute può avere conseguenze concrete.`:
   c.kind==='fauna-spedizioni'?`Durante i viaggi, gli esploratori hanno dovuto decidere come comportarsi vicino ad animali pericolosi. Le storie riportate al campo riaprono la domanda su quando affrontare una minaccia e quando evitarla.`:
   c.kind==='controversia'?`La divisione degli incarichi ha già suscitato dissensi. Il popolo ha imparato che vivere insieme non significa desiderare sempre le stesse cose. E se un giorno un contrasto più grave mettesse in pericolo tutti?`:
   c.kind==='viaggi'?`I viaggi hanno fatto conoscere nuove terre e quanto possa essere fragile la sicurezza del campo. Alcuni vorrebbero rispondere ai pericoli con decisione; altri preferirebbero evitarli quando è possibile.`:
   `Le albe sono passate senza che il popolo ricordi uno scontro particolarmente grave. C'è però chi vorrebbe decidere in anticipo come comportarsi davanti a una minaccia.`;
  const heritage=c.selection?`\n\nQuando vennero riconosciute le guide, il popolo scelse questo criterio: «${c.selection}». Oggi non tutti ritengono che quella scelta debba decidere anche come affrontare i pericoli.`:'';
  return {id:'the-way-of-force',title:'La Via della Forza',text:`${scene}${heritage}\n\nQuando il pericolo arriverà vicino alle nostre case, come dovremo affrontarlo?`,choices:[
   ['Affrontare il pericolo con decisione','Il popolo riconosce la possibilità di opporsi con la forza a chi minaccia la comunità, accettando i rischi di uno scontro.','determinazione','Orientamento militarista +2. Non crea armi, milizie o vittorie automatiche.'],
   ['Evitare lo scontro quando possibile','È preferibile allontanarsi, cercare una soluzione pacifica o capire come evitare il pericolo. Resta possibile difendersi.','mediazione','Orientamento pacifista +2. Non rende innocua la fauna.'],
   ['Difendersi soltanto se non c’è altra via','Prima si cerca una strada sicura; quando questa manca, il popolo può affrontare la minaccia.','misura','Orientamento equilibrato. Nessuna modifica occulta ai rischi naturali.'],
   ['Decidere secondo ciò che accade','Nessuna risposta vale in ogni situazione. La comunità si riserva di giudicare i pericoli uno per uno.','aperto','Nessun orientamento generale aggiunto.']
  ]};
 },
 adoptForce(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.force)return 'Questo orientamento è già stato affrontato.';
  const names={determinazione:'Affrontare il pericolo con decisione',mediazione:'Evitare lo scontro quando possibile',misura:'Difendersi soltanto quando necessario',aperto:'Decidere secondo le circostanze'};
  if(!Object.hasOwn(names,choice)||!ctx)return '';
  const orientations={determinazione:'militarista',mediazione:'pacifista',misura:'equilibrio',aperto:null};
  const texts={determinazione:'La comunità riconosce la forza come una possibile risposta a minacce concrete.',
   mediazione:'Il popolo vuole evitare gli scontri quando possibile, senza rinunciare a difendersi.',
   misura:'La comunità preferisce la prudenza e ammette la forza quando non vede alternative.',
   aperto:'Il popolo sceglie di valutare ogni pericolo senza adottare un principio generale.'};
  const outcome={id:'the-way-of-force',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,result:texts[choice],status:'precedente',effect:{type:'precedente'}};
  social.forceChoice=outcome;social.formative.force=true;social.philosophy.force=orientations[choice];this.addPhilosophy('force',S.unifiedCatalog?.events?.find(e=>e.id==='via-forza')?.philosophyPoints?.[choice]??{determinazione:-2,mediazione:2,misura:0,aperto:0}[choice]);
  this.remember('filosofia-forza',`${names[choice]}. ${texts[choice]}`);note('cronaca','La Via della Forza',texts[choice],ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'La Via della Forza',justification:`Origine: ${ctx.kind}; incontri nel campo ${ctx.dangers.encounters}, feriti ${ctx.dangers.wounded}, morti ${ctx.dangers.fatalities}; incontri durante spedizioni ${ctx.dangers.expeditionFauna}; perdite in spedizione ${ctx.dangers.lost}, feriti ${ctx.dangers.injured}, controversie ${ctx.dangers.disputes}. Nessun nemico umano inventato.`};
  return texts[choice];
 },
```

### 803–838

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
  if(social.formative.foreign&&!social.formative.force&&S.day>=Math.max(this.activationDay('via-forza',2880),(social.foreignChoice?.day||1800)+90)&&S.day<=3600){
   const ctx=this.forceContext();if(ctx){S.pending={kind:'social',eventId:'the-way-of-force',context:ctx};
    note('decisioni','La Via della Forza','La comunità riflette sulle minacce reali già incontrate e su come affrontarle in futuro.',ctx.regionId);return true;}
  }
```
