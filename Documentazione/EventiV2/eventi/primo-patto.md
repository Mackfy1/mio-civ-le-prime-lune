# Scheda — Il Primo Patto

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE SUL CODICE main; test runtime NON eseguiti.** Analisi 21/10/2026. ID catalogo **primo-patto**, runtime **first-pact**, motore proprietario SocialEngine con delega operativa a FoodDistributionEngine per i diritti alimentari e alla configurazione caccia regionale per la tutela di animali. La trascrizione integrale delle funzioni originali e dei testi è in Appendice 1.

## A. Identità e percorso sorgenti

- Modularizzazione/src/gioco/js/20-societa.js:245-339: firstPactContext(), firstPactEvent(), adoptFirstPact(), testo e tutte le scelte.
- 20-societa.js:803-825: precedenze e trigger; :791-795 risoluzione, ramo first-pact.
- 12-distribuzione-alimentare.js:1-104: FoodDistributionEngine.normalize/plan per conseguenze successive; 14-razioni-scorte.js:13-87: StockEngine.
- 23-registro-slot-nativi.js:1, :48-66: ID choice e patch del testo; 25-validatore-catalogo.js:36-41 parametri customRules e tutelaPriority; 28-stato-salvataggi.js:2,44,55 salvataggi.
- 33-decisioni-eventi.js modalEvent/resolveEvent e 26-eventi-unificati.js:98-171 dispatcher, distinzione tra effetto nativo e narrazione.
- Categoria: social formativo; soggetto la comunità; può essere ricordato e riformato in eventi successivi.

## B. Narrativa originale e varianti

Titolo esatto «Il Primo Patto». Scena introduttiva scelta dal contesto:
- Se scarcityDays>0: «Le albe in cui il cibo non è bastato sono rimaste nella memoria del popolo. I giorni difficili hanno mostrato che non conta soltanto quante provviste si possiedano, ma anche come siano condivise fra le persone.»
- Altrimenti se ctx.hunted: «Nel tempo, la caccia [preda nel linguaggio narrativo di ExperienceEngine.huntingSubject] ha contribuito a sfamare il campo. Ma procurare il cibo non basta: quando sarà scarso, la comunità dovrà decidere a chi dare precedenza.»
- Altrimenti: «Le prime lune sono trascorse fra incarichi quotidiani e ricerca del necessario. Anche senza una grave scarsità, qualcuno si domanda quali responsabilità il popolo debba riconoscere quando non ci sarà abbastanza cibo per tutti.»

La scena può essere sovrascritta solo nella **presentazione** tramite NativeSlots.scene('primo-patto','scarcity'/'hunting'/'default',scene), senza cambiare il contesto o le conseguenze.

Resto del corpo originale, dopo due newline:
> Il popolo ha già conosciuto le diverse forme di conservazione delle provviste. [Se policy riconosciuta: «Oggi segue la politica «[nome]. »»]Decidere quanto mettere da parte e quanto mangiare è diverso dal decidere come condividere il cibo quando non basta: le politiche delle scorte e le razioni quotidiane resteranno sotto il tuo controllo.
>
> Quale accordo sarà ricordato dal popolo?

Le parentesi esplicitano l'interpolazione runtime: la stringa effettiva è prodotta da SocialEngine.firstPactEvent e StockEngine.label, non da un duplicato di regole.

### Scelte originali

| Payload tecnico | Nome originale | Descrizione originale | Conseguenza prevista |
|---|---|---|---|
| scorte_comuni | Le provviste appartengono a tutti | Quando il cibo non basta, nessuna età avrà precedenza. Il popolo dividerà la scarsità in proporzione ai bisogni di ciascuno. | Diritto alimentare pari; scorte e razionamento volontario immutati |
| sostegno_giovani | Dare precedenza ai più giovani | I bambini e i ragazzi, fino ai quindici anni, saranno nutriti per primi. Gli altri riceveranno quello che rimane. | Diritto alimentare giovani (0–15) |
| sostegno_adulti | Sostenere prima gli adulti in età attiva | Il popolo darà precedenza a chi è nell'età in cui si svolge gran parte del lavoro quotidiano, sperando di preservare le forze necessarie alla sopravvivenza di tutti. | Diritto alimentare adulti 16–59, non i lavoratori effettivi |
| sostegno_fragili | Proteggere i più piccoli e gli anziani | Quando le provviste saranno insufficienti, i più piccoli e le persone più anziane avranno precedenza. Gli altri condivideranno ciò che resta. | Diritto alimentare fragili (0–5, 60+) |
| tutela_locale | Custodire [nome narrativo animale] nella terra conosciuta | Questo animale raro ha assunto un significato spirituale nei racconti del popolo. Si propone di rinunciare alla sua caccia in questa regione. | **Solo se ctx.sacred.neverHunted e regione valida**; priorità locale predefinita 0 |
| autonomia | Non stabilire ancora una regola comune | Non tutte le consuetudini devono essere decise oggi. Per ora non si impone un nuovo criterio di distribuzione; se ne potrà parlare quando il bisogno sarà più chiaro. | Nessun diritto aggiunto |

Il ramo tutela animale può essere nascosto, quindi le opzioni effettive sono **cinque o sei**, non sei sempre. Se tutelaPriority configurata diversa da 0, la descrizione propone **limitare** la caccia con priorità locale n, non divieto completo. Il testo tecnico completo di ciascuna scelta, la nota della tutela e le narrazioni conseguenza sono preservati letteralmente nelle funzioni riportate in Appendice 1 (sorgente originale 20-societa.js:245-339).

Il catalogo può mappare le prime quattro alternative con customRules a qualsiasi fra pari/giovani/adulti/fragili: in questo caso firstPactEvent cambia il nome e la descrizione della scelta per esplicitare la **vera regola applicata**, e segnala in dettaglio tecnico che le scorte non cambiano.

## C. Condizioni di attivazione, precedenza e contesto

SocialEngine.tick viene raggiunto una volta per alba dopo la simulazione reale; prima blocca se pending, expeditionReports o populations()<=0. Il ramo specifico richiede **social.formative.religion=true** e **!social.formative.customs** e S.day>=max(catalogo[id primo-patto].nativeStartDay || 180, (social.religiousOrigin?.day||100)+35), e S.day<=3600. Se SocialEngine.firstPactContext() restituisce valore, genera S.pending={kind:'social',eventId:'first-pact',context:ctx}, annota cronaca decisionale «Il popolo deve riconoscere una prima responsabilità o consuetudine condivisa.» e ritorna true. Prima di questo ramo possono attivarsi scorte, prima voce, criteri e Oltre il Visibile.

Context (245-256): regione più abitata via inhabited; ExperienceEngine.ensure; mainWork prevalente registrato, scarcityDays, recordedDays, currentPolicy. hunted è disponibile soltanto se la specie con maggior rilievo di ExperienceEngine.rankedSpecies ha activeDays>=2; conserva specie, regione più cacciata, numero abbattimenti e albe attive. sacred richiede credenza religiosa già registrata su fauna rara, origine religiosa con specie e regione valida, specie conosciuta da ExperienceEngine.knownSpecies; neverHunted è vero solo se non compare un conteggio >0 di prelievi registrati su quella specie. Scena determinata da scarcityDays, poi hunted, altrimenti lavoro. **Non inventare animali sacri senza prova nella partita.**

## D–F. Effetti delle scelte e scritture reali

Percorso comune: UI → UnifiedEventDispatcher.handlers.social → SocialEngine.resolve → SocialEngine.adoptFirstPact(choice,ctx). Guardie: se formative.customs già true ritorna testo «Il Primo Patto è già stato affrontato.»; senza contesto non applica effetti; scelta invalida ritorna stringa vuota.

Per le quattro scelte alimentari, crea una regola realmente valida (default o override customRules), scrive **S.foodCustom.rule, decided=true, day=S.day, origin={kind:'primo-patto',name}**. Non usa StockEngine.choose e non cambia S.policy, protectedFood o rationPolicy. Effetto persistito: {type:'ripartizione_alimentare',rule:actualRule}. Il calcolo delle razioni nelle albe future appartiene a FoodDistributionEngine.plan/hunterPlan e DemographyV119/Sex (vedere scheda primo-boccone). La scelta alimentare decide già il diritto, quindi il successivo evento «A chi dare il primo boccone» è **bloccato da foodCustom.decided=true**: non deve essere ripresentato automaticamente come seconda applicazione.

Per tutela_locale valida: scrive (eventualmente creando r.local e r.local.hunt) **r.local.hunt[ctx.sacred.species]=tutelaPriority**, conservando in before.hunt l'eventuale valore preesistente, con effetti solo nella regione. S.policy e S.foodCustom restano invariati. tutelaPriority default 0, override configurabile intero 0..4. Per autonomia: nessuna nuova regola alimentare, nessuna modifica di scorte o caccia.

In tutti i casi validi crea oggetto pact con id first-pact, name, kind, chosenDay, choice, origin:ctx, consequence, effect, before={policy,foodRule,hunt}, status:'precedente', established:false. Scrive S.social.firstPact=pact, social.customs.push(pact), social.formative.customs=true; aggiunge SocialEngine.remember('primo-patto', nome + conseguenza), note('cronaca','Il Primo Patto',stesse parole,ctx.regionId); scrive ExperienceEngine.ensure().latestContext con spiegazione tecnica (tipo contesto/scarsità/scelta/effetto) e ritorna la conseguenza. Evitare la seconda applicazione delle stesse operazioni quando un eventuale nuovo interprete registra l'evento.

## G. Persistenza e salvataggi

Persistono S.social.firstPact e social.customs, formative.customs, social.memory, feed, ExperienceEngine.latestContext; inoltre S.foodCustom per le scelte alimentari oppure S.regions[region].local.hunt per tutela. SocialEngine.normalize conserva l'oggetto firstPact e il flag, StockEngine/WorkCustom/FoodDistributionEngine.normalize preservano i rispettivi settori. S.pending contiene context prima della scelta. Con il solo flag di completamento non è provata una transazione cross-session; la UI usa save(true) e il dispatcher WeakMap per la stessa pending in sessione. Gli ID e gli oggetti old save devono restare leggibili, incluse origini religiose e fauna realmente conosciuta. Nessun test con vecchi salvataggi è stato eseguito.

## H. Dipendenze e catene

Predecessore: Oltre il Visibile concluso, che imposta formative.religion e religiousOrigin; dati ExperienceEngine per scena. Successori: A chi dare il primo boccone **solo se** foodCustom.decided è ancora falso; L’Uno e i Molti richiede social.formative.customs e scelto dopo soglia. Il peso delle tradizioni può rileggere in seguito pact/before, quindi i dati completi non vanno appiattiti. Tutela animale interagisce con HuntingWatch e le direttive locali, non con creazione di fauna.

## I. Separazione evento / meccanica

Rimpiazzabili: titolo, scelta delle tre scene con contesto, testi delle alternative, frase politica, conseguenze narrative, trigger in futuro formato. Da preservare: SocialEngine.normalize/remember, ExperienceEngine (fauna, scarsità e lavoro osservati), FoodDistributionEngine.plan e salvataggi per sesso/età, StockEngine, WorkCustom e priorità regionali di caccia, interpretazione delle scelte valida e senza duplicati. Funzioni miste: firstPactEvent, adoptFirstPact e SocialEngine.tick; serve estrazione controllata, non cancellazione indiscriminata.

## J. Specifica FUTURA (non implementata)

Evento comunitario basato su credenze/esperienza reali e scelta una tantum, varianti contestuali scarcity/hunting/default, optional tutela_locale solo con specie sacra e mai cacciata, configurazioni customRules/tutelaPriority validate, effects tipizzati sul motore esistente foodCustom oppure regional.hunt. Registrare pact completo incl. before, origine e latestContext, dopo commit una volta sola, e rispettare il condizionale del successore primo-boccone. Preserve coorti, nutrizione e diritti effettivi preesistenti.

## K. Test equivalenza — progettati e NON eseguiti

1. Arrivo alle soglie 180 e religiousOrigin.day+35 e massimo giorno 3600; senza credenza formativa, nessun evento. Con pending/report o zero popolazione, blocco generale.
2. Tre scene e due versioni della politica precedente con un contesto documentato; testi, cinque o sei scelte e tutela visibile solo con credenza rara realmente esistente e mai cacciata.
3. Quattro scelte alimentari, default e customRules: foodCustom rule/decided e S.policy invariata; nessun cibo creato; primo-boccone futuro non duplicato. Con autonomia e tutela: primo-boccone resta eleggibile.
4. tutelaPriority 0..4 su regione corretta, preesistente local.hunt preservato in pact.before.hunt, nessuna modifica di altre regioni; scelta tutela su specie già cacciata non presente.
5. Stato pact/memory/feed/latestContext prima/dopo reload, clamp e config validator, double click e ripetizione della pending; regressione di NutritionCohorts, DemographyV119, WorkCohorts e fauna.

**Test realmente eseguiti:** lettura sorgenti e risoluzione statica dei campi. **Non eseguiti:** simulazioni browser, prova con salvataggi storici e equivalenza del futuro formato.

## Appendice 1 — trascrizione originale delle funzioni e di TUTTI i testi originali

Blocco JavaScript del main, 20-societa.js:241-339, comprendente ogni frammento, condizione e intero testo di ogni conseguenza. Citare questo codice quando si compongono le stringhe dinamiche: **non sostituire i frammenti con un riassunto o un segnaposto**.

~~~javascript
 /* v1.58 — Il Primo Patto NON insegna nuovamente le politiche delle scorte:
    sono tutte state spiegate e sbloccate da «La fame alle nostre spalle».
    Qui si decide un primo diritto alimentare, una eventuale tutela animale
    fondata su credenze effettive, oppure nessun nuovo obbligo. */
 firstPactContext(){
  const r=this.inhabited();if(!r)return null;
  const x=ExperienceEngine.ensure(),top=ExperienceEngine.rankedSpecies()[0];
  const mainWork=Object.entries(x.work||{}).sort((a,b)=>b[1]-a[1])[0];
  const hunted=top&&top.activeDays>=2?{species:top.name,regionId:Object.entries(top.regions||{}).sort((a,b)=>b[1].hunted-a[1].hunted)[0]?.[0]||r.id,hunted:top.hunted,activeDays:top.activeDays}:null;
  const faith=(S.social?.beliefs||[]).find(v=>v.origin?.theme==='rare'&&v.origin?.kind==='fauna'&&v.religious);
  const sacred=faith?.origin?.species&&reg(faith.origin.regionId)&&ExperienceEngine.knownSpecies(faith.origin.species)?
   {species:faith.origin.species,regionId:faith.origin.regionId,beliefType:faith.type,neverHunted:!(Number(x.species?.[faith.origin.species]?.hunted)>0)}:null;
  return {kind:x.scarcityDays>0?'scarsita':hunted?'caccia':'lavoro',regionId:r.id,
   scarcityDays:x.scarcityDays,recordedDays:x.recordedDays,mainWork:mainWork?.[0]||null,
   hunted,sacred,currentPolicy:S.policy};
 },
 firstPactEvent(p){
  const ctx=p.context||this.firstPactContext();if(!ctx)return null;
  const scene=ctx.scarcityDays>0?
   `Le albe in cui il cibo non è bastato sono rimaste nella memoria del popolo. I giorni difficili hanno mostrato che non conta soltanto quante provviste si possiedano, ma anche come siano condivise fra le persone.`:
   ctx.hunted?`Nel tempo, la caccia ${ExperienceEngine.huntingSubject(ctx.hunted.species)} ha contribuito a sfamare il campo. Ma procurare il cibo non basta: quando sarà scarso, la comunità dovrà decidere a chi dare precedenza.`:
   `Le prime lune sono trascorse fra incarichi quotidiani e ricerca del necessario. Anche senza una grave scarsità, qualcuno si domanda quali responsabilità il popolo debba riconoscere quando non ci sarà abbastanza cibo per tutti.`;
  const sceneEdited=NativeSlots.scene('primo-patto',ctx.scarcityDays>0?'scarcity':ctx.hunted?'hunting':'default',scene);
  const configuredRules=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.customRules||{};
  const foodRulePreview=(id,fallback)=>configuredRules[id]||fallback;
  const choices=[
   ['Le provviste appartengono a tutti',`Quando il cibo non basta, nessuna età avrà precedenza. Il popolo dividerà la scarsità in proporzione ai bisogni di ciascuno.`, 'scorte_comuni', 'Stabilisce il diritto alimentare «Condividere la scarsità»: ogni fascia riceve la stessa quota del proprio fabbisogno. Non cambia le riserve, il razionamento volontario o gli incarichi.'],
   ['Dare precedenza ai più giovani',`I bambini e i ragazzi, fino ai quindici anni, saranno nutriti per primi. Gli altri riceveranno quello che rimane.`, 'sostegno_giovani', 'Stabilisce il diritto alimentare che dà precedenza alle fasce 0–5, 6–11 e 12–15 anni. Non cambia le politiche delle scorte.'],
   ['Sostenere prima gli adulti in età attiva',`Il popolo darà precedenza a chi è nell'età in cui si svolge gran parte del lavoro quotidiano, sperando di preservare le forze necessarie alla sopravvivenza di tutti.`, 'sostegno_adulti', 'Stabilisce il diritto alimentare con precedenza alle fasce 16–49 e 50–59 anni; non distingue i lavori realmente svolti.'],
   ['Proteggere i più piccoli e gli anziani',`Quando le provviste saranno insufficienti, i più piccoli e le persone più anziane avranno precedenza. Gli altri condivideranno ciò che resta.`, 'sostegno_fragili', 'Stabilisce il diritto alimentare con precedenza alle fasce 0–5 e 60+ anni. Non cambia la quantità complessiva di cibo.']
  ];
  const tutelaPriority=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.tutelaPriority??0;
  if(ctx.sacred?.neverHunted&&reg(ctx.sacred.regionId)){
   const revered=this.animalInProse(ctx.sacred.species);
   choices.push([`Custodire ${revered} nella terra conosciuta`,tutelaPriority===0?`Questo animale raro ha assunto un significato spirituale nei racconti del popolo. Si propone di rinunciare alla sua caccia in questa regione.`:`Questo animale raro ha assunto un significato spirituale nei racconti del popolo. Si propone di limitarne la caccia in questa regione con priorità locale ${tutelaPriority}, senza vietarla completamente.`, 'tutela_locale',`Priorità locale di caccia ${tutelaPriority} per ${ctx.sacred.species} in ${displayName(ctx.sacred.regionId)}; nessun altro territorio o incarico cambia. Il diritto alimentare potrà essere discusso in seguito.`]);
  }
  choices.push(['Non stabilire ancora una regola comune',`Non tutte le consuetudini devono essere decise oggi. Per ora non si impone un nuovo criterio di distribuzione; se ne potrà parlare quando il bisogno sarà più chiaro.`, 'autonomia','Non stabilisce alcun diritto alimentare e non cambia le politiche esistenti. La successiva decisione sulle razioni rimane possibile.']);
  const descriptions={pari:'Condividere la scarsità: ciascuna fascia riceve la stessa percentuale del proprio fabbisogno.',giovani:'Priorità ai giovani fino a 15 anni.',adulti:'Priorità agli adulti dai 16 ai 59 anni.',fragili:'Priorità ai più piccoli e alle persone dai 60 anni in su.'};
  for(const row of choices)if(['scorte_comuni','sostegno_giovani','sostegno_adulti','sostegno_fragili'].includes(row[2])){
   const defaults={scorte_comuni:'pari',sostegno_giovani:'giovani',sostegno_adulti:'adulti',sostegno_fragili:'fragili'};
   const real=foodRulePreview(row[2],defaults[row[2]]);
   const labels={pari:'Condividere la scarsità',giovani:'Dare precedenza ai giovani',adulti:'Sostenere gli adulti in età attiva',fragili:'Proteggere piccoli e anziani'};
   if(real!==defaults[row[2]]){
    row[0]='Stabilire: '+labels[real];
    row[1]=descriptions[real]+' La scelta riguarda soltanto le precedenze in caso di scarsità; non modifica le provviste, le direttive di lavoro o la politica delle scorte.';
   }
   row[3]='Diritto alimentare effettivo: '+descriptions[real]+' Nessuna scorta viene creata; la politica delle riserve rimane invariata.';
  }
  const previous=ctx.currentPolicy&&StockEngine.label(ctx.currentPolicy);
  return {id:'first-pact',title:'Il Primo Patto',text:`${sceneEdited}

Il popolo ha già conosciuto le diverse forme di conservazione delle provviste. ${previous?`Oggi segue la politica «${previous}». `:''}Decidere quanto mettere da parte e quanto mangiare è diverso dal decidere come condividere il cibo quando non basta: le politiche delle scorte e le razioni quotidiane resteranno sotto il tuo controllo.

Quale accordo sarà ricordato dal popolo?`,choices};
 },
 adoptFirstPact(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.customs)return 'Il Primo Patto è già stato affrontato.';
  if(!ctx)return '';
  let consequence='',effect={type:'precedente'},name='',kind='precedente',before={policy:S.policy,foodRule:S.foodCustom?.rule||'pari',hunt:null};
  const foodPacts={
   scorte_comuni:{rule:'pari',name:'Il diritto alle provviste comuni',kind:'diritto',consequence:'Il popolo riconosce che, nella scarsità, tutte le fasce d’età condivideranno la stessa proporzione del fabbisogno. Le riserve, le razioni volontarie e gli incarichi restano invariati.'},
   sostegno_giovani:{rule:'giovani',name:'La precedenza ai giovani',kind:'diritto alimentare',consequence:'Il popolo decide che, quando il cibo non basta, bambini e ragazzi fino a quindici anni ricevano per primi le razioni. Le provviste totali non cambiano.'},
   sostegno_adulti:{rule:'adulti',name:'Il sostegno agli adulti in età attiva',kind:'diritto alimentare',consequence:'Il popolo decide che, nella scarsità, gli adulti dai 16 ai 59 anni siano nutriti prima degli altri. Conta l’età, non il mestiere svolto; le scorte rimangono disciplinate dalla politica vigente.'},
   sostegno_fragili:{rule:'fragili',name:'La protezione dei piccoli e degli anziani',kind:'diritto alimentare',consequence:'Il popolo decide che i bambini più piccoli e le persone dai sessant’anni in su abbiano precedenza quando le provviste sono insufficienti. Non viene creato cibo aggiuntivo.'}
  };
  if(Object.hasOwn(foodPacts,choice)){
   const p=foodPacts[choice];name=p.name;kind=p.kind;
   const configuredRule=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.customRules?.[choice];
   const actualRule=configuredRule||p.rule;
   if(actualRule!==p.rule){
    name={pari:'Il diritto alle provviste comuni',giovani:'La precedenza ai giovani',adulti:'Il sostegno agli adulti in età attiva',fragili:'La protezione dei piccoli e degli anziani'}[actualRule];
    kind='diritto alimentare';
   }
   const customDescriptions={pari:'Nella scarsità ogni fascia riceverà la stessa percentuale del proprio fabbisogno.',giovani:'Nella scarsità saranno nutriti prima i giovani fino a 15 anni.',adulti:'Nella scarsità saranno nutriti prima gli adulti dai 16 ai 59 anni.',fragili:'Nella scarsità avranno precedenza i più piccoli e le persone dai 60 anni in su.'};
   const food=S.foodCustom=FoodDistributionEngine.normalize(S.foodCustom);
   food.rule=actualRule;food.decided=true;food.day=S.day;
   food.origin={kind:'primo-patto',name};
   effect={type:'ripartizione_alimentare',rule:actualRule};consequence=customDescriptions[actualRule]+' Non cambia le scorte o le razioni volontarie.';
  }else if(choice==='tutela_locale'&&ctx.sacred?.neverHunted){
   const r=reg(ctx.sacred.regionId);if(!r)return '';
   r.local=r.local||{};r.local.hunt=r.local.hunt||{};
   before.hunt=Object.hasOwn(r.local.hunt,ctx.sacred.species)?r.local.hunt[ctx.sacred.species]:null;
   const tutelaPriority=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.tutelaPriority??0;
   r.local.hunt[ctx.sacred.species]=tutelaPriority;
   name=`La tutela della specie ${ctx.sacred.species}`;kind='consuetudine';
   effect={type:'caccia_locale',regionId:r.id,species:ctx.sacred.species,priority:tutelaPriority};
   consequence=tutelaPriority===0?`La comunità decide di non cacciare ${this.animalInProse(ctx.sacred.species)} in ${displayName(r.id)}. La rinuncia nasce da una credenza già esistente e rimane circoscritta a questa regione. Le politiche alimentari non cambiano.`:`La comunità riconosce un limite di caccia locale (priorità ${tutelaPriority}) per ${ctx.sacred.species} in ${displayName(r.id)}. Le politiche alimentari non cambiano.`;
  }else if(choice==='autonomia'){
   name='La scelta di non imporre ancora un diritto alimentare';
   consequence='Il popolo non stabilisce ancora un criterio comune per distribuire il cibo nella scarsità. Le politiche delle scorte, le razioni quotidiane e gli incarichi restano invariati; la questione potrà essere affrontata più avanti.';
  }else return '';
  const pact={id:'first-pact',name,kind,chosenDay:S.day,choice,origin:ctx,consequence,effect,before,status:'precedente',established:false};
  social.firstPact=pact;social.customs.push(pact);social.formative.customs=true;
  const words=`${pact.name}. ${consequence}`;
  this.remember('primo-patto',words);note('cronaca','Il Primo Patto',words,ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'Il Primo Patto',justification:`Origine ${ctx.kind}; scarsità documentata ${ctx.scarcityDays} albe; scelta ${choice}; effetto ${effect.type}.`};
  return consequence;
 },
~~~
