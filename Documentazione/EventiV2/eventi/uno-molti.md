# Scheda — L’Uno e i Molti

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE sul codice main; test runtime NON eseguiti.** Data 21 ottobre 2026. ID catalogo **uno-molti**, runtime **one-and-many**, motore SocialEngine con effetti calcolati da FoodDistributionEngine. Fonte principale Modularizzazione/src/gioco/js/20-societa.js:343-406, conservata per intero in appendice; motore del cibo 12-distribuzione-alimentare.js:13-75.

## A. Identità

Evento formativo globale successivo al Primo Patto. Scena narrativa basata su lavoro reale, scarsità e Patto; scegliere una garanzia alimentare comune, priorità reale per cacciatori, libertà familiare (solo orientamento) o nessun obbligo. Non crea cibo né persone o inventari delle famiglie. NativeSlotRegistry 23-registro-slot-nativi.js:1, scelta indicizzata; validatore 25-validatore-catalogo.js:25,30; dispatcher 26-eventi-unificati.js:98-171.

## B. Narrativa completa e composizione

Titolo originale «L’Uno e i Molti»; il corpo è composizione di tre paragrafi dinamici:
1. **Lavoro:** se esistono due attività registrate prevalenti viene menzionata la coppia tramite ACTIVITIES e ExperienceEngine.ensure().work; se una, viene citata sola; se nessuna, scena generica sulla comunità. I nomi attività sono in minuscolo locale it-IT.
2. **Memoria del Primo Patto:** scena distinta se il patto riguardava scorte_comuni/condivisione_pari, sostegno_adulti/priorita_adulti, tutela_locale, vecchi ID che iniziano con scorta_, autonomia, oppure altro/assente. Non inventare un altro patto.
3. **Scarsità:** se scarcityDays>0, numero di albe documentate con singolare e plurale; altrimenti scena di timore futuro non verificato.
Chiude sempre con la domanda letterale: «Quando le provviste non basteranno, dobbiamo assicurare a tutti una parte iniziale, sostenere prima chi parte per la caccia, o lasciare che valgano soltanto le regole già stabilite?»

TUTTI i testi originali e ciascun ramo condizionale sono trascritti nella funzione collectiveEvent() nell'appendice di questa scheda, senza segnaposto; la scena viene composta da dati runtime di collectiveContext, non congelata nel catalogo.

### Quattro scelte e descrizioni originali

| Payload | Nome originale | Descrizione originale | Dettaglio runtime originale |
|---|---|---|---|
| comune | Nessuno sia lasciato senza una parte | Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato. | In scarsità: prima a tutte le fasce fino al 35% del fabbisogno, nei limiti del cibo; il resto segue il diritto precedente |
| autonomia | Lasciare libertà alle famiglie | Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi. | Nessuna redistribuzione simulata: non esistono inventari familiari o donazioni |
| reciprocita | Nutrire prima chi va a caccia | Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto. | Solo cacciatori assegnati oggi; non modifica autorizzazioni o direttive |
| aperto | Non fissare un nuovo obbligo | Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo. | Nessuna nuova quota o orientamento |

Le risposte risultanti, diverse dal dettaglio della quarta colonna, sono costruite in adoptCollective() 384-387 e fanno esplicito riferimento alla policy FoodDistributionEngine corrente. Sono preservate integralmente nell'appendice.

## C. Condizioni di attivazione

SocialEngine.tick (20-societa.js:803-829): blocchi generali se S.pending, expeditionReports o populations()<=0. Specifico: **social.formative.customs=true**, **social.formative.collective=false**, S.day>=max(nativeStartDay('uno-molti',720),(social.firstPact?.chosenDay||180)+90), e S.day<=3600. Necessaria regione abitata per collectiveContext; genera S.pending={kind:'social',eventId:'one-and-many',context:ctx}, nota Decisioni «La comunità riflette sul rapporto fra libertà individuale e responsabilità comuni.» e lascia al giocatore la scelta. Nessuna probabilità di estrazione casuale in questo ramo.

## D. Destinatari e contesto

Comunità intera. collectiveContext() usa regione abitata prioritaria, exp.work con attività valide e quantità, fino a due lavorazioni più diffuse, scarcityDays e totalWork, S.social.firstPact, FoodDistributionEngine.current, foodCustom.origin, nonché minore foodFactor fra regioni abitate aggiornate nell'alba. Le letture non sono una modifica immediata di lavoratori, alimenti o salute.

## E–F. Scelte, effetti, meccaniche

Percorso UI → dispatcher social → SocialEngine.resolve('one-and-many') → adoptCollective(choice,ctx), con guardia formative.collective=false e ID ammissibile comune/autonomia/reciprocita/aperto. Il resolver sceglie orientamento individualism rispettivamente collettivista/individualista/equilibrio/null, scrive social.philosophy.individualism e SocialEngine.addPhilosophy('individualism', punti da catalogo.uno-molti.philosophyPoints oppure default **+2,-2,0,0** con clamp scores [-9,+9]. Esito persistito S.social.collectiveChoice={id:'one-and-many',choice,name,day,orientation,origin:ctx,effect,status:'precedente',result}, formative.collective=true; ricorda memoria filosofia-individuo-collettivo, aggiunge cronaca «L’Uno e i Molti» e aggiorna ExperienceEngine.latestContext. Non scrive lavoro, scorte, policy e demografia in adoptCollective.

Per comune: floor=(catalogo.uno-molti.collectiveGuaranteePercent ?? 35)/100; validatore ammette intero 0..100. effect.type diventa garanzia_razione se floor>0, altrimenti precedente. Il motore FoodDistributionEngine.plan() **prima** distribuisce fino a una frazione floor a tutte le sei fasce nei limiti del cibo reale e **poi** distribuisce il resto per le regole alimentari già in uso (vedere 12-distribuzione-alimentare.js:13-38). Se floor configurato a 0 non nasce garanzia effettiva.

Per reciprocita: effect.type=priorita_cacciatori, floor=0. FoodDistributionEngine.hunterPlan() 42-75 legge lavori per coorti sesso/età **davvero svolti nell'alba**, assegna ai cacciatori da supply reale, poi applica i tier della precedente foodCustom.rule. Il numero di cacciatori è stimato dalla frazione effettiva di jobs.caccia/capacity e clamp sul numero di persone, non dal nome culturale. Non aggiunge due razioni alla stessa persona. Per autonomia/aperto: effect.type=precedente e floor=0, nessun nuovo algoritmo di distribuzione; il primo segna individualista ma non crea famiglie come magazzini separati.

### Compatibilità di precedenti molto vecchi

auditCollectiveChoice() 397-406 riguarda **solo** salvataggi legacy con collectiveChoice.effect.type=priorita_lavoro. Se cambiano le S.priorities rispetto all'accordo registrato, aggiorna status=riformato e changedDay e registra memoria/cronaca «Un accordo di lavoro riveduto». I nuovi effetti comune/reciprocita non cambiano direttive di lavoro e non devono essere confusi con tale audit legacy.

## G. Persistenza e salvataggi

I campi persistenti sono S.social.collectiveChoice (con effect, origin, priorRule, floor), formative.collective, philosophy.individualism e score, social.memory, feed, ExperienceEngine.latestContext. Nessuna variabile di cibo viene incrementata al commit; il motore usa la scelta ogni successiva alba. Il default del vecchio motore e la migrazione delle vecchie garanzie sono da preservare: alcuni old saves possono avere priorita_lavoro e richiedere audit. I salvataggi con collectiveChoice già scelto non devono ripresentare l'evento. La WeakMap protegge solo dalla doppia elaborazione della stessa pending in sessione, non da replay cross reload: test mancanti.

## H. Catene e precedenze

Predecessore Il Primo Patto (formative.customs). FoodCustom impostato da primo-boccone, o direttamente dal Patto, decide la parte di distribuzione **residua**. Successore sociale Oltre i Nostri Confini: richiede formative.collective e almeno +90 albe da collectiveChoice.day, con soglia giorno 1800. Non dipende da aver realmente sofferto fame: scarsità influisce solo sul testo del contesto.

## I. Separazione delle responsabilità

**Sostituibili:** scene, scelta, testi, configurazione floor e punteggi. **Meccaniche da preservare:** FoodDistributionEngine.plan/hunterPlan (distribuzione per sesso, età e coorti lavorative), WorkCohorts, NutritionCohorts, SocialEngine.normalize/addPhilosophy, ExperienceEngine, controllo salvataggi e compatibilità old effect.type=priorita_lavoro. Funzioni miste: collectiveEvent, adoptCollective, auditCollectiveChoice, SocialEngine.tick; futura sostituzione data-driven non deve ricreare una seconda allocazione di alimenti.

## J. Specifica futura, NON implementata

Evento globale unico con guardie di stato, data, predecessore e scelta; condizioni lettori Exp/food/social; quattro scelte con ID storici, 0..100 floor percent e punti filosofia configurabili; scrittura di collectiveChoice quale **unica configurazione** del motore alimentare. Garantire che FoodDistributionEngine applichi una sola volta base guarantee o hunterPlan e poi policy preesistente. Conservare old effect type per la migrazione.

## K. Test di equivalenza progettati, NON eseguiti

1. Prima del giorno 720 e prima di chosenDay+90 non parte; con social.formative.customs e popolazione positiva parte al primo giorno idoneo, entro 3600, salvo precedenze.
2. Varianti dei tre paragrafi, testi, quattro scelte e loro esiti; testare zero, una e due attività reali.
3. Quattro scelte, default/override floor 0%,35%,100%, punteggi sociali, nessuna modifica diretta alle direttive o risorse.
4. Con FoodDistributionEngine.plan e scorte insufficienti controllare che la quota floor venga sottratta **dal medesimo cibo**, e l'eccedenza segua i tier esistenti. Testare hunterPlan con lavoratori di caccia effettivi per sesso/età.
5. Vecchi salvataggi con priorita_lavoro e cambi di S.priorities: una sola cronaca di revisione; se esito recente garanzia_razione o priorita_cacciatori, nessuna falsa revisione.
6. Salvataggio in pending e dopo scelta, reload, doppio click, coorti/nutrizione e assenza di duplicate meals.

**Eseguita qui sola analisi statica dei sorgenti; nessun test funzionale o benchmark con nuovo sistema.**

## Appendice 1 — codice nativo con narrazione integrale

Tratto esatto Modularizzazione/src/gioco/js/20-societa.js:343-406. Include ogni frammento dinamico, tutti i testi e la logica di risoluzione ed audit.

~~~javascript
 collectiveContext(){
  const r=this.inhabited();if(!r)return null;
  const exp=ExperienceEngine.ensure(),work=Object.entries(exp.work||{}).filter(([key,val])=>Number(val)>0&&ACTIVITIES[key]).sort((a,b)=>b[1]-a[1]);
  const popular=work.slice(0,2).map(([key,val])=>({key,amount:Number(val)}));
  const pact=S.social?.firstPact,food=FoodDistributionEngine.current(),scarcity=Math.max(0,Number(exp.scarcityDays)||0);
  const poorest=Object.values(S.regions).filter(v=>v.pop>0).map(v=>v.civ?.last).filter(x=>x?.lastAlba===S.day&&Number.isFinite(x.foodFactor));
  return {regionId:r.id,startedDay:exp.startedDay,recordedDays:exp.recordedDays,
   popular,totalWork:work.reduce((sum,[,v])=>sum+Number(v),0),scarcityDays:scarcity,
   foodRule:food,foodOrigin:S.foodCustom?.origin?.name||null,
   currentFoodRatio:poorest.length?Math.min(...poorest.map(v=>Number(v.foodFactor))):null,
   pact:pact?{choice:pact.choice,name:pact.name,status:pact.status,kind:pact.kind}:null};
 },
 collectiveEvent(p){
  const ctx=p.context||this.collectiveContext();if(!ctx)return null;
  const named=ctx.popular.map(w=>ACTIVITIES[w.key]?.[0]?.toLocaleLowerCase('it-IT')||w.key);
  const workScene=ctx.popular.length>=2?`Nel corso delle lune, ${named[0]} e ${named[1]} hanno richiesto molte delle energie del campo. Ciascuno ha contribuito in modo diverso, e non tutti sono sempre stati in grado di fare la propria parte.`:
    ctx.popular.length===1?`Finora è stata soprattutto ${named[0]} a impegnare gli abitanti. Ma non tutti possono sostenere lo stesso lavoro, né affrontano le stesse difficoltà.`:
    `La comunità ha imparato a vivere insieme, anche se le persone non contribuiscono tutte nello stesso modo alle necessità del campo.`;
  const pact=ctx.pact?.choice;
  const pactScene=pact==='scorte_comuni'||pact==='condivisione_pari'?`Il Primo Patto ha riconosciuto che le provviste appartengono a tutti. Ora alcuni si domandano se basti dividerle secondo la regola stabilita o se debba essere protetta anche una parte minima per ciascuno.`:
   pact==='sostegno_adulti'||pact==='priorita_adulti'?`Il Primo Patto ha dato precedenza agli adulti quando il cibo scarseggia. È una regola ricordata da tutti, ma c'è chi teme che, nelle giornate peggiori, agli altri non rimanga neppure una piccola razione.`:
   pact==='tutela_locale'?`Il Primo Patto ha già mostrato che una consuetudine può limitare ciò che la comunità fa, come nel caso dell'animale protetto in una terra conosciuta. Ora la discussione riguarda invece ciò che ciascuno può aspettarsi dagli altri.`:
   pact?.startsWith('scorta_')?`Il Primo Patto ha insegnato a conservare una parte del cibo per il futuro. Ma anche davanti a un magazzino condiviso, non tutti sono certi di quanto debba essere garantito a chi resta in difficoltà.`:
   pact==='autonomia'?`Il Primo Patto ha lasciato alle persone maggiore libertà, senza imporre nuovi obblighi. Qualcuno desidera conservare quella scelta; altri pensano che nelle giornate difficili serva almeno un impegno condiviso.`:
   `La comunità ha già discusso delle proprie responsabilità. Rimane da capire quanto ciascuno debba poter contare sugli altri nelle giornate più difficili.`;
  const scarcityScene=ctx.scarcityDays>0?`La memoria conserva ${ctx.scarcityDays===1?'un’alba in cui il cibo non è bastato':`${ctx.scarcityDays} albe di scarsità`}. Le rinunce non sono state uguali per tutti.`:
   `Da quando il campo vive in queste terre, non è ancora stata registrata una vera scarsità. Eppure il timore che le riserve possano un giorno non bastare resta vivo nei discorsi.`;
  return {id:'one-and-many',title:'L’Uno e i Molti',text:`${workScene}\n\n${pactScene}\n\n${scarcityScene}\n\nQuando le provviste non basteranno, dobbiamo assicurare a tutti una parte iniziale, sostenere prima chi parte per la caccia, o lasciare che valgano soltanto le regole già stabilite?`,choices:[
   ['Nessuno sia lasciato senza una parte','Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato.','comune','In scarsità: si destina prima a tutte le fasce fino al 35% del loro fabbisogno, nei limiti del cibo presente; il resto segue il diritto alimentare già in vigore. Nessun cibo aggiunto.'],
   ['Lasciare libertà alle famiglie','Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi.','autonomia','Nessuna modifica alla distribuzione effettiva: non esistono ancora inventari familiari o donazioni simulate. Precedente individualista.'],
   ['Nutrire prima chi va a caccia','Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto.','reciprocita','Solo i cacciatori effettivamente assegnati in questa alba ricevono la prima razione; il resto segue il Primo Patto. Non modifica chi può cacciare o le direttive.'],
   ['Non fissare un nuovo obbligo','Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo.','aperto','Nessuna nuova quota comune né modifica al diritto vigente; orientamento filosofico non determinato.']
  ]};
 },
 adoptCollective(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.collective)return 'La comunità ha già affrontato questa scelta formativa.';
  const names={comune:'Nessuno sia lasciato senza una parte',autonomia:'La libertà delle famiglie',reciprocita:'Chi caccia riceve la prima razione',aperto:'Nessun nuovo obbligo'};
  if(!Object.hasOwn(names,choice)||!ctx)return '';
  const orientations={comune:'collettivista',autonomia:'individualista',reciprocita:'equilibrio',aperto:null};
  const floor={comune:(S.unifiedCatalog?.events?.find(e=>e.id==='uno-molti')?.collectiveGuaranteePercent??35)/100,autonomia:0,reciprocita:0,aperto:0}[choice];
  const result=choice==='comune'?`Nasce una garanzia alimentare comune: nelle giornate di scarsità una prima parte delle provviste è ripartita fra tutte le fasce d'età; il resto continua a seguire «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». Non vengono alterate le direttive di lavoro.`:
   choice==='reciprocita'?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:
   choice==='autonomia'?`La comunità lascia alle famiglie la libertà di aiutarsi senza istituire una nuova quota alimentare obbligatoria. La distribuzione già adottata resta valida; non vengono simulate scorte private.`:
   `Non nasce una nuova garanzia sulle razioni. Il Primo Patto e gli accordi alimentari rimangono validi senza nuove restrizioni.`;
  const effect={type:choice==='reciprocita'?'priorita_cacciatori':floor>0?'garanzia_razione':'precedente',floor,priorRule:FoodDistributionEngine.current()};
  const outcome={id:'one-and-many',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,effect,status:'precedente',result};
  social.collectiveChoice=outcome;social.formative.collective=true;
  social.philosophy.individualism=orientations[choice];this.addPhilosophy('individualism',S.unifiedCatalog?.events?.find(e=>e.id==='uno-molti')?.philosophyPoints?.[choice]??{comune:2,autonomia:-2,reciprocita:0,aperto:0}[choice]);
  this.remember('filosofia-individuo-collettivo',`${names[choice]}. ${result}`);note('cronaca','L’Uno e i Molti',result,ctx.regionId);
  const exp=ExperienceEngine.ensure();
  exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; eccezione ${effect.type}; quota garantita ${floor*100}%.`};
  return result;
 },
 auditCollectiveChoice(){
  // Le nuove garanzie si applicano senza modificare direttive generali.
  // La verifica pre-v1.26 resta soltanto per i precedenti di vecchi salvataggi.
  const social=S.social=this.normalize(S.social),c=social.collectiveChoice;
  if(!c||c.status!=='precedente'||c.effect?.type!=='priorita_lavoro')return;
  if(!Object.entries(c.effect.priorities||{}).some(([k,v])=>Number(S.priorities[k])!==Number(v)))return;
  c.status='riformato';c.changedDay=S.day;
  const description=`Le direttive generali sono cambiate rispetto al vecchio accordo «${c.name}». La scelta culturale resta nella memoria.`;
  this.remember('riforma-uno-molti',description);note('cronaca','Un accordo di lavoro riveduto',description,c.origin?.regionId||null);
 },
~~~
