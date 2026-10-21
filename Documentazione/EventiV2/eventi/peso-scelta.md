# Scheda — Il Peso delle Tradizioni — scelta dell’accordo

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE su main 17f7d5817296a9304d531e6bb971e10de0093fb4, 21 ottobre 2026. **Non testato in gameplay; nessun nuovo motore implementato.** ID catalogo `peso-scelta`, runtime `tradition-focus`, tipo social, decisione-ponte (non riforma).

## A. Identità e titolarità

Funzioni primarie di SocialEngine: `traditionCandidates` 538–592, `traditionContext` 593–600, `traditionFocusEvent`/ `chooseTraditionFocus` 601–617, `traditionChanges` 619–664, `traditionEvent` 665–679, `adoptTradition` 680–768. Trigger `SocialEngine.tick` 803–846, resolver `SocialEngine.resolve` 791–800. UI e passaggio immediato in `33-decisioni-eventi.js`; originali e registri in `23-registro-slot-nativi.js`, `25-validatore-catalogo.js`; persistenza `28-stato-salvataggi.js`.

## B. Testi narrativi originali

Il corpo, la composizione dinamica, ogni condizione e ciascuna etichetta/descrizione di scelta sono conservati nella **Appendice A**, senza riempire artificiosamente i segnaposto o omettere i rami alternativi. Gli estratti comprendono il testo tecnico e gli esiti dei cambiamenti. Non confondere un titolo del catalogo con il vero titolo runtime.

## C. Condizioni di attivazione e priorità


Quando i due orientamenti su esterni e forza sono formati e il criterio tradizione non è completato, SocialEngine.tick calcola il massimo fra giorno configurato per `peso-riforma` (3150), giorno `forceChoice.day+90` e giorno `foreignChoice.day+90`, con limite 3600 e blocchi pending/report/popolazione. Se `traditionContext().candidates.length>1` e `!social.traditionFocus`, imposta pending social tradition-focus, prima dell'evento di riforma. È un **passaggio facoltativo**: con zero/uno candidato o focus già scelto, il tick va direttamente a weight-of-traditions.



## D. Destinatari, dati contestuali e varianti

L'evento riguarda una scelta della comunità (`S.social`), ma i parametri dei diversi accordi includono singoli campi, coorti, politiche, specie e lavori effettivamente disponibili. Non applicare effetti globali laddove il codice richiede una singola regione. Il contesto resta in `S.pending.context` fino alla risoluzione.

## E–F. Scelte ed effetti verificati sul codice

### Funzionamento
Quando i due orientamenti su esterni e forza sono formati e il criterio tradizione non è completato, SocialEngine.tick calcola il massimo fra giorno configurato per `peso-riforma` (3150), giorno `forceChoice.day+90` e giorno `foreignChoice.day+90`, con limite 3600 e blocchi pending/report/popolazione. Se `traditionContext().candidates.length>1` e `!social.traditionFocus`, imposta pending social tradition-focus, prima dell'evento di riforma. È un **passaggio facoltativo**: con zero/uno candidato o focus già scelto, il tick va direttamente a weight-of-traditions.

### Candidati e condizioni di disponibilità
`traditionCandidates()` (righe 538–592) ricostruisce accordi **ancora realmente applicati**, con punteggio ponderato da anzianità, scarsità ed eventuale `S.unifiedCatalog[id=peso-scelta].traditionWeights` (sei categorie, -5..+5). Possibili tipi e ID: diritto alle razioni (`razioni` se S.foodCustom.decided), garanzia alimentare (`garanzia` se social.collectiveChoice.effect.type=garanzia_razione e floor>0), precedenza ai cacciatori (`cacciatori` se effect.type=priorita_cacciatori), accesso al lavoro (`lavoro:[nome]` solo se WorkCustom.rule()!=tutti), riserva di scorte (`scorte` se un campo usa policy diversa da libero), tutela della fauna (`tutela` se la priorità locale in vigore coincide con il Primo Patto). Ordina per peso decrescente e ID alfabetico come spareggio. Ogni candidato conserva description/current/evidence/weight/età, non una copia artificiale delle regole.

### Narrativa, opzioni e stato
`traditionFocusEvent()` (righe 601–612) mostra introduzione originale statica, poi **un numero variabile di candidati fino a 15**, ciascuno con titolo e descrizione realmente osservata. `chooseTraditionFocus(id)` righe 613–617 controlla la presenza in `traditionContext().candidates`, altrimenti restituisce un messaggio di rifiuto. Con candidato valido scrive `S.social.traditionFocus={id,day:S.day,title}`, ma **non** cambia yet filosofia/tradizione o regola alimentare/lavorativa. `resolveEvent` in 33-decisioni-eventi.js, ramo tradition-focus, passa immediatamente a `S.pending={kind:'social',eventId:'weight-of-traditions',context:SocialEngine.traditionContext(S.social.traditionFocus.id)}`, salva e riapre modal. Il successore è quindi immediato e obbligatorio.

### Rischio di compatibilità già presente
Il registro `NativeSlotRegistry['peso-scelta']` elenca **solo quattro choiceIds storici** (razioni, garanzia, scorte, tutela) mentre `traditionFocusEvent` elenca fino a 15 scelte e anche cacciatori e `lavoro:*`. `NativeSlots.choiceId` (23-registro-slot-nativi.js:48–51) per questo evento usa l'indice di una scelta, non l'ID dinamico. `UnifiedEvents.present` (26-eventi-unificati.js:49–53) rinuncia alla sostituzione se il numero di scelte differisce da quello del catalogo. Sono **lacune potenziali di presentazione, da sottoporre a test**, non inventare equivalenza perfetta. Il manuale futuro deve mantenere ID dinamici stabili e limitazioni di riga senza perdere candidati. Non correggere l'Atlante in questa fase.

### Persistenza e test futuri
Persistenza: `social.traditionFocus` e pending concatenata nel save; la riforma finale resetta traditionFocus=null. Test: 0/1/2/5/15 candidati, con e senza focus salvato, ordinamento/pesi e classificazione WorkCustom, ID e grafica; verifica che nessuna risorsa cambi alla sola scelta dell'argomento; ricrea pending dopo reload e controlla riforma una volta sola. **Test non eseguiti.**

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
