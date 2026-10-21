# Scheda — Il Peso delle Tradizioni — custodia e riforma

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE su main 17f7d5817296a9304d531e6bb971e10de0093fb4, 21 ottobre 2026. **Non testato in gameplay; nessun nuovo motore implementato.** ID catalogo `peso-riforma`, runtime `weight-of-traditions`, tipo social, decisione formativa con riforma reale.

## A. Identità e titolarità

Funzioni primarie di SocialEngine: `traditionCandidates` 538–592, `traditionContext` 593–600, `traditionFocusEvent`/ `chooseTraditionFocus` 601–617, `traditionChanges` 619–664, `traditionEvent` 665–679, `adoptTradition` 680–768. Trigger `SocialEngine.tick` 803–846, resolver `SocialEngine.resolve` 791–800. UI e passaggio immediato in `33-decisioni-eventi.js`; originali e registri in `23-registro-slot-nativi.js`, `25-validatore-catalogo.js`; persistenza `28-stato-salvataggi.js`.

## B. Testi narrativi originali

Il corpo, la composizione dinamica, ogni condizione e ciascuna etichetta/descrizione di scelta sono conservati nella **Appendice A**, senza riempire artificiosamente i segnaposto o omettere i rami alternativi. Gli estratti comprendono il testo tecnico e gli esiti dei cambiamenti. Non confondere un titolo del catalogo con il vero titolo runtime.

## C. Condizioni di attivazione e priorità


Il tick usa formative.foreign && formative.force && !formative.tradition; day>=max(nativeStartDay('peso-riforma',3150),(forceChoice.day||2880)+90,(foreignChoice.day||1800)+90), day<=3600; nessun pending/report e popolazione positiva. Se la scelta dell'argomento è necessaria viene prima `peso-scelta`; altrimenti direttamente weight-of-traditions. Nel flusso concatenato da resolveEvent in `33-decisioni-eventi.js` il secondo modal si apre senza avanzare alba.



## D. Destinatari, dati contestuali e varianti

L'evento riguarda una scelta della comunità (`S.social`), ma i parametri dei diversi accordi includono singoli campi, coorti, politiche, specie e lavori effettivamente disponibili. Non applicare effetti globali laddove il codice richiede una singola regione. Il contesto resta in `S.pending.context` fino alla risoluzione.

## E–F. Scelte ed effetti verificati sul codice

### Attivazione e collegamento
Il tick usa formative.foreign && formative.force && !formative.tradition; day>=max(nativeStartDay('peso-riforma',3150),(forceChoice.day||2880)+90,(foreignChoice.day||1800)+90), day<=3600; nessun pending/report e popolazione positiva. Se la scelta dell'argomento è necessaria viene prima `peso-scelta`; altrimenti direttamente weight-of-traditions. Nel flusso concatenato da resolveEvent in `33-decisioni-eventi.js` il secondo modal si apre senza avanzare alba.

### Scena originale e opzioni
`traditionEvent` (665–678) compone scena su `ctx.target` presente o assente e scarsità registrata, titolo «Il Peso delle Tradizioni», domanda «Quale posto dovrà avere questa scelta nella vita delle generazioni che verranno?». Quattro alternative con descrizioni dinamiche della riforma: `custodire` (nessun cambiamento alle direttive); `adattare` (modifica mirata), `riformare` (modifica alternativa), `aperto` (nessuna riforma). I testi **integrali originali** sono conservati nel sorgente in appendice, con ogni fallback.

### Effetti e owner per i 6 tipi di accordi
`adoptTradition(choice,ctx)` prima rilegge l'accordo vivo da `traditionCandidates` usando l'ID in `ctx.target`: la candidatura non autorizza una mutazione se nel frattempo è cessata. `traditionChanges` produce `adapt/reform` in base al tipo e agli override validati di `S.unifiedCatalog[id=peso-riforma]`.
- `cacciatori`: muta `social.collectiveChoice.effect` soltanto se ancora `priorita_cacciatori`, passando a `garanzia_razione` (default 15% per adattare) oppure precedente (default 0% per riformare). Le razioni future passano sempre dal FoodDistributionEngine, non da un'azione JSON.
- `accesso_lavoro`: se attività riconosciuta e sbloccata, chiama **WorkCustom.change()** senza replicare gli accessi; salvataggio con storico WorkCustom e social ricomposto (funzione WorkCustom.remember normalizza social).
- `razioni`: modifica `S.foodCustom.rule` (regole effettivamente ammesse) e `lastReformDay`, conserva consumi/coorti.
- `garanzia`: modifica `social.collectiveChoice.effect.floor`, può azzerare la garanzia; nessun cibo creato.
- `scorte`: adattare aggiorna solo `region.local.policy` del campo pertinente; riformare cambia `S.policy`, con logica speciale per un override locale quando policy precedente era libero; non crea/cancella quantità fisiche. Le scelte passano da StockEngine.known.
- `tutela`: sostituisce o rimuove la priorità locale di caccia per specie e territorio originari; nessuna modifica alle altre regioni.
Se la regola non è più applicata o il comando non è valido, nessuna falsa modifica è registrata. Con modifica effettiva viene aggiunta una consuetudine `tradition-reform-v135` e possono essere marcati come riformati i precedenti associati al Primo Patto. In ogni scelta valida: `S.social.traditionChoice` con status/effect/result/target, `social.formative.tradition=true`, `social.traditionFocus=null`, `social.philosophy.tradition` orientamento conservatrice/moderatamente riformatrice/riformatrice/null, punteggi di default -2/+1/+2/0, memoria, nota cronaca, ExperienceEngine.latestContext. Il risultato si registra una volta in `S`.

### Anomalie da preservare nella fotografia originale
Alla riga 738 il messaggio è tra **apici semplici**, pur contenendo letteralmente `${StockEngine.label(change.policy)}`: il testo risultante non interpola la variabile; è un difetto di presentazione esistente, **non la meccanica** della scelta. L'appendice lo conserva. I cambiamenti devono continuare a delegare ai veri servizi e usare varianti reali, senza correggere implicitamente il comportamento nelle prove di equivalenza. Candidati dinamici nel passaggio precedente: consultare peso-scelta.

### Persistenza e test futuri
Casi: candidato azzerato tra primo e secondo passaggio; sei tipi di riforma per `adattare` e `riformare`, includendo `custodire` e `aperto`; salvataggi legacy con ctx vecchio; WorkCustom sesso/età, NutritionCohorts e precedenze caccia; snapshot prima/dopo/reload, memoria e non duplicazione; nessun nuovo cibo, fauna o popolazione. **Test reali non eseguiti.**

## G. Persistenza, idempotenza e vecchi salvataggi

`S.social.formative.tradition`, `S.social.traditionFocus`, `S.social.traditionChoice`, `S.social.customs`, `S.social.memory`, `S.feed` e `S.pending` sono nello stato `S` salvato con `save(true)`. WorkCustom, StockEngine e FoodDistributionEngine conservano le rispettive strutture; `normalizeSave` migra lo stato legacy. Dispatcher usa WeakMap per la stessa pending nella sessione, non offre idempotenza tra sessioni. Prove con salvataggi legacy non eseguite.

## H. Collegamenti e dipendenze

La catena `Il Peso delle Tradizioni — scelta dell'accordo` → `Il Peso delle Tradizioni — custodia e riforma` è immediata solo quando c'è più di un candidato e focus mancante. L'effetto finale viene attivato soltanto dal secondo passaggio; il primo conserva solo la scelta di tema. Tutto il resto della simulazione rimane nei motori owner.

## I. Separazione futura

Titoli, testi e template possono essere convertiti in dati editor. Il calcolo dei candidati, la validazione di una regola ancora applicata, le chiamate a WorkCustom/StockEngine/FoodDistributionEngine, la normalizzazione e gli invarianti di save sono meccanica; vietata l'applicazione parallela di conseguenze narrative JSON.

## J. Contratto per futura ricostruzione (NON implementato)

Necessario un lettore tipizzato di tradizioni attive, elenco dinamico di scelte con ID non legati alle quattro posizioni storiche, un link di follow-up transazionale verso la riforma e un solo handler con destinatario corretto. Ogni modifica si applica al motore che già la possiede, non attraverso duplicazione nelle schede.

## K. Test di equivalenza (DA ESEGUIRE)

Gli scenari, anomalie e test tecnici sono elencati nelle sezioni sopra. Devono essere comparati stato originale e nuovo su input identici, prima/dopo/reload, anche per coorti sesso/età, cibo disponibile, priorità locali, opinioni e memoria. **Solo analisi statica eseguita.**

## Appendice A — funzioni originali e varianti integrali

#### Modularizzazione/src/gioco/js/20-societa.js:535–617

```javascript
 /* v1.35 — La memoria non è una lista di priorità da sovrascrivere.
    Il popolo individua i patti che hanno ancora un'applicazione effettiva.
    Se ce n'è più di uno, la scelta dell'argomento spetta al giocatore. */
 traditionCandidates(){
  const soc=S.social||{},p=soc.firstPact||null,c=soc.collectiveChoice||null,x=ExperienceEngine.ensure(),list=[];
  const scarcity=Math.max(0,Number(x.scarcityDays)||0),inhabited=Object.values(S.regions).filter(r=>r.pop>0).sort((a,b)=>b.pop-a.pop);
  const ageScore=day=>Math.min(1.8,Math.log1p(Math.max(0,S.day-(Number(day)||S.day)))/5);
  if(S.foodCustom?.decided&&Object.hasOwn(FoodDistributionEngine.RULES,S.foodCustom.rule)){
   const rule=S.foodCustom.rule,chosen=Number(S.foodCustom.day)||p?.chosenDay||240;
   list.push({id:'razioni',kind:'razioni',title:'Il diritto alle razioni',
    current:FoodDistributionEngine.label(rule),description:`Quando il cibo manca, il campo segue l'accordo «${FoodDistributionEngine.label(rule)}». Le diverse età non ricevono necessariamente la stessa precedenza.`,
    rule,day:chosen,weight:2.4+ageScore(chosen)+Math.min(1.7,scarcity/48),
    evidence:`Regola delle razioni ${rule}; scelta all'alba ${chosen}; albe di scarsità registrate ${scarcity}.`});
  }
  const shared=c?.effect?.type==='garanzia_razione'?Number(c.effect.floor)||0:0;
  if(shared>0){const chosen=Number(c.day)||720;
   list.push({id:'garanzia',kind:'garanzia',title:'L’aiuto comune nei giorni difficili',
    current:`Prima parte delle razioni fino al ${Math.round(shared*100)}% del fabbisogno`,
    description:`Con «L’Uno e i Molti» il popolo ha deciso che nessuna fascia d'età debba essere esclusa senza aver prima tentato di distribuire un aiuto comune. Solo il cibo che resta segue il diritto alimentare precedente.`,
    floor:shared,day:chosen,weight:2.8+ageScore(chosen)+Math.min(1.8,scarcity/36),
    evidence:`Garanzia realmente applicata ${shared*100}%; albe di scarsità ${scarcity}.`});
  }
  if(c?.effect?.type==='priorita_cacciatori'){
   const chosen=Number(c.day)||720;
   list.push({id:'cacciatori',kind:'cacciatori',title:'Il primo pasto a chi caccia',
    current:'Cacciatori attivi nutriti per primi',description:'Quando il cibo scarseggia, chi viene assegnato oggi alla caccia mangia prima. Il Primo Patto regola le altre razioni.',
    day:chosen,weight:3.35+ageScore(chosen)+Math.min(1.5,scarcity/35),
    evidence:`Priorità alimentare dei cacciatori attiva; scarsità documentata ${scarcity} albe.`});
  }
  for(const kind of WORK_NAMES){const mode=WorkCustom.rule(kind);if(mode==='tutti')continue;
   const name=ACTIVITIES[kind]?.[0]||kind,entry=(S.workCustom?.history||[]).filter(x=>x.kind===kind).at(-1),chosen=Number(entry?.day)||S.day;
   list.push({id:'lavoro:'+kind,kind:'accesso_lavoro',job:kind,mode,
    title:`Chi può svolgere ${name.toLowerCase()}`,current:WorkCustom.descriptions[mode],
    description:`La consuetudine vigente per ${name.toLowerCase()} è «${WorkCustom.descriptions[mode].toLowerCase()}». Non crea o cancella persone, ma limita le assegnazioni quotidiane.`,
    day:chosen,weight:3.0+ageScore(chosen),evidence:`Regola ${kind} = ${mode}.`});
  }
  const stockRegion=inhabited.find(r=>effectivePolicy(r.id)!=='libero');
  if(stockRegion){const policy=effectivePolicy(stockRegion.id),chosen=Number(S.stockTradition?.originDay)||p?.chosenDay||3;
   list.push({id:'scorte',kind:'scorte',title:'La custodia delle provviste',
    current:StockEngine.label(policy),policy,regionId:stockRegion.id,day:chosen,
    description:`Il campo di ${displayName(stockRegion.id)} segue la pratica «${StockEngine.label(policy)}». Nelle stagioni previste una parte delle provviste viene custodita per il futuro; se la politica lo permette, durante l’inverno può tornare disponibile.`,
    weight:2.2+ageScore(chosen)+Math.min(1.5,scarcity/55),
    evidence:`Politica effettiva ${policy} in ${stockRegion.id}; albe di scarsità ${scarcity}.`});
  }
  if(p?.effect?.type==='caccia_locale'){
   const e=p.effect,r=e.regionId&&reg(e.regionId),value=r?.local?.hunt?.[e.species];
   if(r&&Number(value)===Number(e.priority??0)){const history=x.species?.[e.species];
    list.push({id:'tutela',kind:'tutela',title:'La protezione di un animale',current:Number(e.priority??0)===0?`La caccia a ${e.species} è vietata in ${displayName(e.regionId)}`:`La caccia a ${e.species} ha priorità locale ${e.priority} in ${displayName(e.regionId)}`,
     regionId:e.regionId,species:e.species,day:Number(p.chosenDay)||180,
     description:`Fin dal Primo Patto, la comunità ha stabilito una priorità di caccia locale ${e.priority??0} per ${e.species} in ${displayName(e.regionId)}. La specie e la terra rimangono quelle della promessa originaria.`,
     weight:3.1+ageScore(p.chosenDay)+Math.min(.8,(Number(history?.activeDays)||0)/30),
     evidence:`Divieto locale applicato a ${e.species} in ${e.regionId}; override venatorio ${e.priority??0}.`});
   }
  }
  const weights=S.unifiedCatalog?.events?.find(e=>e.id==='peso-scelta')?.traditionWeights||{};
  for(const t of list)t.weight+=weights[t.kind]??0;
  return list.sort((a,b)=>b.weight-a.weight||a.id.localeCompare(b.id,'it'));
 },
 traditionContext(focusId=null){
  const r=this.inhabited();if(!r)return null;
  const choices=this.traditionCandidates(),id=focusId||S.social?.traditionFocus?.id||choices[0]?.id||null;
  const target=choices.find(v=>v.id===id)||choices[0]||null;
  return {regionId:r.id,recordedDays:ExperienceEngine.ensure().recordedDays,scarcityDays:ExperienceEngine.ensure().scarcityDays||0,
   candidates:choices.map(v=>({...v})),target:target?{...target}:null,
   institution:S.social?.institution?.name||null,firstPact:S.social?.firstPact?.name||null};
 },
 traditionFocusEvent(p){
  const ctx=p.context||this.traditionContext();if(!ctx)return null;
  const subjects=(ctx.candidates||[]).slice(0,15);
  if(!subjects.length)return this.traditionEvent({context:ctx});
  return {id:'tradition-focus',title:'Il Peso delle Tradizioni',
   text:`Da molte lune il popolo porta con sé le decisioni prese dai suoi predecessori. Alcune sono diventate parte della vita quotidiana: il modo di dividere il cibo, custodire le provviste o mantenere una rinuncia.

Non tutte queste scelte possono essere ridiscusse nello stesso momento. Attorno ai fuochi si domanda quale accordo meriti, oggi, di essere ricordato e messo alla prova.

Di quale usanza parlerà prima la comunità?`,
   choices:subjects.map(v=>[v.title,v.description,v.id,`Consuetudine applicata: ${v.current}. ${v.evidence} Punteggio di rilevanza: ${v.weight.toFixed(2)}.`])};
 },
 chooseTraditionFocus(id){
  const ctx=this.traditionContext(),found=ctx?.candidates?.find(v=>v.id===id);
  if(!found)return 'La comunità non ritrova questo accordo fra quelli ancora in vigore.';
  S.social=this.normalize(S.social);S.social.traditionFocus={id,day:S.day,title:found.title};
  return `Il popolo sceglie di discutere «${found.title}». Ora dovrà decidere se continuare a seguirlo, rivederlo oppure lasciarne immutato il ricordo.`;
```

#### Modularizzazione/src/gioco/js/20-societa.js:619–779

```javascript
 traditionChanges(target){
  if(!target)return {adapt:null,reform:null};
  if(target.kind==='cacciatori'){
   const conf=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.hunterReform;
   const describe=v=>v>0?`Sostituire la precedenza dei cacciatori assegnati con una quota comune fino al ${v}% del fabbisogno per fascia, limitata alle scorte reali. Il resto segue il Primo Patto.`:'Rimuovere la precedenza dei cacciatori assegnati: tutta la distribuzione torna al diritto alimentare del Primo Patto.';
   const action=v=>({type:v>0?'garanzia_razione':'precedente',floor:v/100,text:describe(v)});
   return {adapt:action(conf?.adapt??15),reform:action(conf?.reform??0)};
  }
  if(target.kind==='accesso_lavoro'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.workReform;
   const adapt=config?.adapt??(target.mode==='nessuno'?'maschi':'tutti'),reform=config?.reform??'tutti';
   const activity=ACTIVITIES[target.job]?.[0]?.toLowerCase()||target.job;
   return {adapt:{rule:adapt,text:`Per ${activity}, la comunità propone: ${WorkCustom.descriptions[adapt].toLowerCase()}. Le direttive numeriche rimangono invariate.`},
    reform:{rule:reform,text:`Per ${activity}, la comunità propone: ${WorkCustom.descriptions[reform].toLowerCase()}. Le direttive numeriche rimangono invariate.`}};
  }
  if(target.kind==='razioni'){
   const adapt=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.rationReform?.adapt??({pari:'fragili',adulti:'pari',giovani:'fragili',fragili:'giovani'}[target.rule]);
   const defaults={adapt:{pari:'fragili',adulti:'pari',giovani:'fragili',fragili:'giovani'},reform:{pari:'giovani',adulti:'fragili',giovani:'pari',fragili:'pari'}};
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.rationReform;
   const reform=config?.reform??defaults.reform[target.rule];
   return {adapt:{rule:adapt,text:`Modificare l'accordo sulle razioni: durante una scarsità verrà applicata la regola «${FoodDistributionEngine.label(adapt)}». Il cibo disponibile resterà lo stesso.`},
    reform:{rule:reform,text:`Riconoscere un nuovo diritto alimentare al posto del precedente: «${FoodDistributionEngine.label(reform)}». Chi riceverà la prima razione cambierà davvero.`}};
  }
  if(target.kind==='garanzia'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.guaranteeReform;
   const next=config?config.adapt/100:(target.floor>=.30?.15:.35),reformed=config?config.reform/100:0;
   return {adapt:{floor:next,text:`Adeguare l'aiuto comune: prima delle altre precedenze si tenterà di destinare a ogni fascia fino al ${Math.round(next*100)}% del proprio fabbisogno, se il cibo basta.`},
    reform:{floor:reformed,text:reformed>0?`Rimodulare la garanzia comune fino al ${Math.round(reformed*100)}% del fabbisogno per fascia, nei limiti delle scorte disponibili. Il resto continua a seguire il diritto alimentare vigente.`:'Rinunciare alla garanzia comune preliminare. Le provviste torneranno a essere distribuite soltanto secondo il diritto alimentare precedentemente riconosciuto.'}};
  }
  if(target.kind==='scorte'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.stockReform;
   const choose=policy=>StockEngine.known(policy)?policy:'libero';
   const adapt=choose(config?.adapt??'libero'),reform=choose(config?.reform??'libero');
   return {adapt:{regionId:target.regionId,policy:adapt,text:`Nel campo di ${displayName(target.regionId)} si adotterà «${StockEngine.label(adapt)}». La nuova regola usa solo tecniche già conosciute e non modifica le scorte fisiche né gli altri campi.`},
    reform:{policy:reform,text:`La politica generale diventerà «${StockEngine.label(reform)}». Le eccezioni regionali restano sotto il controllo del giocatore. Nessuna risorsa sarà creata.`}};
  }
  if(target.kind==='tutela'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.protectionReform;
   const adapt=config&&Object.hasOwn(config,'adapt')?config.adapt:4;
   const reform=config&&Object.hasOwn(config,'reform')?config.reform:null;
   const describe=p=>p===null?'tornerà a seguire le direttive generali':p===0?'sarà vietata alla caccia':`avrà priorità locale ${p}`;
   return {adapt:{priority:adapt,text:`In ${displayName(target.regionId)}, ${target.species} ${describe(adapt)}. Le altre specie e terre non cambiano.`},
    reform:{priority:reform,text:`In ${displayName(target.regionId)}, ${target.species} ${describe(reform)}. Il patto originario rimarrà nella memoria.`}};
  }
  return {adapt:null,reform:null};
 },
 traditionEvent(p){
  const ctx=p.context||this.traditionContext();if(!ctx)return null;
  const t=ctx.target,actions=this.traditionChanges(t),scene=t?
   `Fra gli accordi tramandati, il popolo torna a parlare di «${t.title}». ${t.description}\n\nLa sua origine appartiene alle albe passate, ma la regola è ancora riconoscibile nella vita di oggi. Alcuni desiderano mantenerla; altri pensano che le nuove condizioni chiedano un cambiamento.`:
   `Il popolo ricorda i propri primi accordi, ma nessuna delle disposizioni concrete affrontate finora risulta ancora applicata come allora. Restano la memoria di quelle decisioni e il modo in cui hanno insegnato a vivere insieme.`;
  const scarcity=ctx.scarcityDays>0?`Nel frattempo ci sono state ${ctx.scarcityDays} albe in cui il cibo non è bastato per tutti. Sono esperienze che rendono più difficile decidere cosa conservare.`:
   `Anche senza aver registrato una scarsità in queste terre, la comunità conosce il valore degli accordi nati dalla necessità.`;
  return {id:'weight-of-traditions',title:'Il Peso delle Tradizioni',
   text:`${scene.replaceAll('\\n','\n')}\n\n${scarcity}\n\nQuale posto dovrà avere questa scelta nella vita delle generazioni che verranno?`,choices:[
    ['Custodire ciò che ci è stato tramandato',t?`Continuare a seguire «${t.title}», senza cambiare la regola che il popolo ha riconosciuto.`:'Ricordare le decisioni precedenti e cercare di custodirne il significato.','custodire','Nessuna modifica alle regole operative. Orientamento conservatore.'],
    ['Adattare l’accordo ai bisogni di oggi',actions.adapt?.text||'Riconoscere che le antiche scelte possono essere adattate, senza cambiare ciò che non è più in vigore.','adattare',actions.adapt?`Modifica effettiva della consuetudine «${t.title}».`:'Solo precedente culturale, nessuna modifica numerica.'],
    ['Scegliere una strada diversa',actions.reform?.text||'Riconoscere che gli accordi possono essere sostituiti quando non sono più adatti alla vita del campo.','riformare',actions.reform?`Modifica effettiva della consuetudine «${t.title}».`:'Solo precedente culturale, nessuna modifica numerica.'],
    ['Rimandare una decisione generale','Conservare per ora le regole attuali, lasciando che le generazioni successive tornino a discuterne quando ne sentiranno la necessità.','aperto','Nessuna direttiva modificata; orientamento filosofico non determinato.']
   ]};
 },
 adoptTradition(choice,ctx){
  let social=S.social=this.normalize(S.social);
  if(social.formative.tradition)return 'Il popolo ha già affrontato questa riflessione.';
  if(!ctx||!['custodire','adattare','riformare','aperto'].includes(choice))return '';
  // Un vecchio salvataggio può contenere il contesto della v1.34: in tal caso
  // ricostruiamo soltanto accordi che esistono davvero, senza inventare dati.
  let t=ctx.target||null;
  if(t){t=this.traditionCandidates().find(v=>v.id===t.id)||null;}
  const acts=this.traditionChanges(t),change=choice==='adattare'?acts.adapt:choice==='riformare'?acts.reform:null;
  const names={custodire:'Custodire gli accordi',adattare:'Adattare una consuetudine',riformare:'Riformare gli accordi',aperto:'Attendere prima di cambiare'};
  const orientations={custodire:'conservatrice',adattare:'moderatamente riformatrice',riformare:'riformatrice',aperto:null};
  let effect={type:'precedente'},consequence='';
  if(choice==='custodire')consequence=t?`Il popolo continua a custodire «${t.title}». La regola rimane in vigore, con i suoi benefici e i suoi sacrifici.`:'Il popolo decide di rispettare la memoria degli accordi precedenti, senza imporre nuove direttive.';
  if(choice==='aperto')consequence='La comunità non impone alcun cambiamento: le consuetudini attuali rimangono in vigore, e ciascuna potrà essere discussa quando sarà necessario.';
  if(change&&t?.kind==='cacciatori'){
   const old=social.collectiveChoice?.effect?.type;
   if(old==='priorita_cacciatori'){
    social.collectiveChoice.effect={type:change.type,...(change.floor?{floor:change.floor}:{}),priorRule:FoodDistributionEngine.current()};
    social.collectiveChoice.status='riformato';social.collectiveChoice.changedDay=S.day;
    effect={type:'riforma_priorita_cacciatori',from:old,to:change.type};
    consequence=change.type==='precedente'?`La precedenza dei cacciatori viene abolita. La distribuzione torna a seguire il Primo Patto.`:`La precedenza dei cacciatori viene sostituita da una prima quota comune fino al ${Math.round(change.floor*100)}%; il cibo rimanente segue il Primo Patto.`;
    // Mantiene la memoria nutrizionale media di tutte le persone, anche dopo la riforma.
   }
  }else if(change&&t?.kind==='accesso_lavoro'){
   // Il solo proprietario dei permessi e' WorkCustom: niente mutazioni parallele.
   // L'accesso alle attivita' inesistenti o non sbloccate resta vietato.
   if(WORK_NAMES.includes(t.job)&&WorkCustom.modes.includes(change.rule)&&S.unlocked?.[t.job]){
    const old=WorkCustom.rule(t.job);
    if(old!==change.rule&&WorkCustom.change(t.job,change.rule,true)){
     // WorkCustom.remember normalizza S.social: riaggancia il nuovo stato.
     social=S.social;
     effect={type:'riforma_accesso_lavoro',job:t.job,from:old,to:change.rule};
     consequence=`La consuetudine su ${ACTIVITIES[t.job]?.[0]?.toLowerCase()||t.job} cambia: ${WorkCustom.descriptions[change.rule].toLowerCase()}. Le direttive e la popolazione non vengono alterate.`;
    }
   }
  }else if(change&&t?.kind==='razioni'){
   const before=S.foodCustom.rule;S.foodCustom.rule=change.rule;S.foodCustom.lastReformDay=S.day;
   effect={type:'riforma_razioni',from:before,to:change.rule};
   consequence=`Il popolo modifica il diritto alle razioni: da «${FoodDistributionEngine.label(before)}» passa a «${FoodDistributionEngine.label(change.rule)}». Quando il cibo scarseggerà, cambierà chi riceve per primo le provviste; nessun cibo viene creato.`;
  }else if(change&&t?.kind==='garanzia'){
   const c=social.collectiveChoice,old=Number(c?.effect?.floor)||0;
   if(c?.effect?.type==='garanzia_razione'){
    c.effect={...c.effect,floor:change.floor,type:change.floor>0?'garanzia_razione':'precedente'};
    c.status='riformato';c.changedDay=S.day;
    effect={type:'riforma_garanzia_razione',from:old,to:change.floor};
    consequence=change.floor>0?`La quota di aiuto comune cambia: ora si cercherà di garantire fino al ${Math.round(change.floor*100)}% del fabbisogno di ogni fascia, nei limiti del cibo disponibile. Il diritto alle razioni preesistente continuerà a regolare ciò che resta.`:
     'La comunità rinuncia alla quota preliminare comune. Il diritto alimentare precedente continua a stabilire come distribuire tutto il cibo disponibile.';
   }
  }else if(change&&t?.kind==='scorte'){
   if(choice==='adattare'){
    const r=reg(change.regionId);
    if(r){if(!r.local)r.local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};r.local.policy=change.policy;
     effect={type:'riforma_scorte_locale',regionId:r.id,from:t.policy,to:change.policy};
     consequence=`In ${displayName(r.id)} si applicherà «${StockEngine.label(change.policy)}»; gli altri campi continueranno a seguire le rispettive direttive. Le quantità conservate non sono create né cancellate.`;}
   }else{
    const old=S.policy;S.policy=change.policy;
    if(old==='libero'&&reg(t.regionId)){if(!reg(t.regionId).local)reg(t.regionId).local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};reg(t.regionId).local.policy=change.policy;}
    effect={type:'riforma_scorte',from:old,to:change.policy};
    consequence='Il popolo cambia la politica generale delle scorte in «${StockEngine.label(change.policy)}», conservando le eccezioni territoriali. Nessuna provvista è creata o cancellata.';
   }
  }else if(change&&t?.kind==='tutela'){
   const r=reg(t.regionId);
   if(r){if(!r.local)r.local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};if(!r.local.hunt)r.local.hunt={};
    if(choice==='adattare'){if(change.priority===null)delete r.local.hunt[t.species];else r.local.hunt[t.species]=change.priority;effect={type:'riforma_caccia',regionId:t.regionId,species:t.species,priority:change.priority};
     consequence=`In ${displayName(t.regionId)}, la priorità di caccia locale di ${t.species} diventa ${change.priority===null?'quella generale':change.priority}. Fuori da quella terra, le direttive rimangono invariate.`;}
    else{if(change.priority===null)delete r.local.hunt[t.species];else r.local.hunt[t.species]=change.priority;effect={type:'riforma_caccia',regionId:t.regionId,species:t.species,priority:change.priority};
     consequence=`La priorità locale di ${t.species} in ${displayName(t.regionId)} diventa ${change.priority===null?'quella generale':change.priority}. Le altre terre non cambiano.`;}
   }
  }
  if(!consequence)consequence='Il popolo riconosce che anche gli accordi più antichi possono cambiare. Nessuna regola che non sia realmente in vigore viene modificata.';
  if(effect.type!=='precedente'){
   const p=social.firstPact;
   if(p&&((t.kind==='tutela'&&p.effect?.type==='caccia_locale')||(t.kind==='scorte'&&p.effect?.type==='sblocco_scorte')||(t.kind==='razioni'&&p.effect?.type==='ripartizione_alimentare'&&p.effect.rule===effect.from))){
    p.status='riformato';p.changedDay=S.day;
    for(const custom of social.customs||[])if(custom.id==='first-pact'){custom.status='riformato';custom.changedDay=S.day;}
   }
   social.customs.push({id:'tradition-reform-v135',day:S.day,name:`Revisione di ${t.title.toLocaleLowerCase('it-IT')}`,kind:'riforma di consuetudine',origin:'Il Peso delle Tradizioni',status:'precedente',effect:{...effect}});
  }
  const outcome={id:'weight-of-traditions',choice,name:names[choice],day:S.day,orientation:orientations[choice],
   origin:{...ctx,target:t},target:t?{id:t.id,title:t.title,current:t.current,day:t.day}:null,
   status:'precedente',effect,result:consequence};
  social.traditionChoice=outcome;social.formative.tradition=true;social.traditionFocus=null;
  social.philosophy.tradition=orientations[choice];this.addPhilosophy('tradition',{custodire:-2,adattare:1,riformare:2,aperto:0}[choice]);
  this.remember('filosofia-tradizione',`${names[choice]}. ${consequence}`);
  note('cronaca','Il Peso delle Tradizioni',consequence,ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'Il Peso delle Tradizioni',
   justification:`Oggetto ${t?.id||'nessun accordo ancora operativo'}; esperienza ${ctx.recordedDays} albe, scarsità ${ctx.scarcityDays||0}; scelta ${choice}; effetto ${effect.type}; alternative disponibili ${(ctx.candidates||[]).map(x=>x.id).join(', ')}.`};
  return consequence;
 },
 auditFirstPact(){const social=S.social=this.normalize(S.social),p=social.firstPact;
  if(!p||p.status!=='precedente')return;
  const e=p.effect||{};
  const undone=e.type==='priorita_lavoro'&&(Number(S.priorities.raccolta)!==1||Number(S.priorities.caccia)!==1)||
   e.type==='caccia_locale'&&reg(e.regionId)&&Number(reg(e.regionId).local?.hunt?.[e.species])!==Number(e.priority??0);
  if(!undone)return;
  p.status='riformato';p.changedDay=S.day;
  if(Array.isArray(social.customs))for(const c of social.customs)if(c.id===p.id){c.status='riformato';c.changedDay=S.day;}
  const words=`Le direttive sono cambiate rispetto a «${p.name}». Il primo patto resta nella memoria, ma la sua regola operativa non è più applicata come allora.`;
  this.remember('riforma-primo-patto',words);note('cronaca','Una consuetudine riveduta',words,e.regionId||null);
 },
```

#### Modularizzazione/src/gioco/js/20-societa.js:839–846

```javascript
  if(social.formative.foreign&&social.formative.force&&!social.formative.tradition&&S.day>=Math.max(this.activationDay('peso-riforma',3150),(social.forceChoice?.day||2880)+90,(social.foreignChoice?.day||1800)+90)&&S.day<=3600){
   const ctx=this.traditionContext();if(ctx){const choose=ctx.candidates.length>1&&!social.traditionFocus;
    S.pending={kind:'social',eventId:choose?'tradition-focus':'weight-of-traditions',context:ctx};
    note('decisioni','Il Peso delle Tradizioni','La comunità torna a discutere gli accordi che ancora guidano la sua vita.',ctx.regionId);return true;}
  }
  return false;
 },
 event(p){if(p?.eventId==='stock-first-memory')return StockEngine.event();if(p?.eventId==='food-rights')return FoodDistributionEngine.event();if(p?.eventId==='first-voice')return this.firstVoiceEvent();if(p?.eventId==='institution-selection')return this.institutionSelectionEvent(p);if(p?.eventId==='beyond-visible')return this.beyondVisibleEvent(p);if(p?.eventId==='first-pact')return this.firstPactEvent(p);if(p?.eventId==='one-and-many')return this.collectiveEvent(p);if(p?.eventId==='the-way-of-force')return this.forceEvent(p);if(p?.eventId==='beyond-our-borders')return this.foreignEvent(p);if(p?.eventId==='tradition-focus')return this.traditionFocusEvent(p);if(p?.eventId==='weight-of-traditions')return this.traditionEvent(p);return null;}
```

#### Modularizzazione/src/gioco/js/20-societa.js:791–800

```javascript
 resolve(p,i,ch){if(p.eventId==='stock-first-memory')return StockEngine.choose(ch[2]);
  if(p.eventId==='food-rights'){const map=S.unifiedCatalog?.events?.find(e=>e.id==='primo-boccone')?.foodChoiceRules;return FoodDistributionEngine.choose(map?.[ch[2]]??ch[2]);}if(p.eventId==='first-voice'){this.adoptInstitution(ch[2]);return ch[1];}if(p.eventId==='institution-selection')return this.adoptInstitutionSelection(ch[2]);
  if(p.eventId==='beyond-visible'){return this.adoptBelief(ch[2],p.context);}
  if(p.eventId==='first-pact'){return this.adoptFirstPact(ch[2],p.context);}
  if(p.eventId==='one-and-many'){return this.adoptCollective(ch[2],p.context);}
  if(p.eventId==='the-way-of-force'){return this.adoptForce(ch[2],p.context);}
  if(p.eventId==='beyond-our-borders'){return this.adoptForeign(ch[2],p.context);}
  if(p.eventId==='tradition-focus'){return this.chooseTraditionFocus(ch[2]);}
  if(p.eventId==='weight-of-traditions'){return this.adoptTradition(ch[2],p.context);}
  return ch[1]||'';
```
