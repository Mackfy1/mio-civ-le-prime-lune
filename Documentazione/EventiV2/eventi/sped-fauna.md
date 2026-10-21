# Scheda — Animali potenzialmente pericolosi

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul codice main del 21/10/2026. TEST browser/partita/equivalenza **NON ESEGUITI**. Catalogo ID `sped-fauna`, runtime `fauna`, categoria `expedition`. Fonte: `17-rischi-spedizioni.js` (Git blob bc2dfb8a7af3946bb9e9d5afc4ad623dfca52595) e `34-spedizioni-percorsi.js` (blob baa4ce4f9e209069aa0b94f57ff837d9580eca3e); Appendix A contiene TUTTO il codice originale dei testi, selezione, formule e rami scelta.

## A. Identità e proprietario

Il testo standard viene da `EXP_EVENTS.fauna` (17-rischi-spedizioni.js:161–180). `expeditionEventPresentation(p)` (34-spedizioni-percorsi.js:349–356) mostra l'evento; `triggerExpeditionEvent(e,id)` (425–460) decide eleggibilità e crea `S.pending`; `applyExpeditionEventChoice(e,p,index)` (372–402) modifica la spedizione. `UnifiedEventDispatcher.handlers.expedition` (26-eventi-unificati.js:115–121) trova l'oggetto della spedizione, registra scelta nel suo log e delega alla funzione nativa. `33-decisioni-eventi.js` gestisce la UI, salvataggi in `28-stato-salvataggi.js`.

## B. Narrazione e varianti originali

Titolo: **Animali potenzialmente pericolosi**. Testo, esatte etichette e descrizioni delle tre scelte sono in `EXP_EVENTS.fauna` integralmente nell'Appendice A. La narrativa non deve rivelare una specie non riconosciuta. Le osservazioni specie/territorio diventano sapere comunitario solo al ritorno di superstiti. La presentazione può sostituire slot narrativi e talvolta compone dinamicamente una specie già conosciuta. `NativeSlots` e `UnifiedEvents` non eseguono conseguenze: non permettere a un editor di duplicare il calcolo di ritardi, morti, ferite o informazioni. 

## C. Attivazione, peso, limite, unicità

`triggerExpeditionEvent(e,id)` termina se S.pending esiste, e.survivors<=0 o contesto incompleto. Il contesto è calcolato sulla **regione effettivamente attraversata**, usando `DangerEngine.assess`, fauna viva, pesca/acqua, terreno, riserva, fase del viaggio e giorni restanti. Prima delle difficoltà ordinarie possono scattare le osservazioni automatiche di tracce e materiali: non sono scelte di questo evento. I rami di pericolo chiedono `e.riskPressure>=12` e un sorteggio `expeditionEventRand(e,11)<clamp(.06+(pressure-12)*.006,.06,.58)`. Poi candidati selezionati con pesi dei componenti reali, escludendo eventi già presenti in `e.triggered`, con massimo 3 decisioni per spedizione (`e.eventDecisionCount<3`). 

Condizione specifica **fauna**: almeno un animale aggressivo reale con aggressività di specie >=20 e densità p.value/areaKm2 >=.008; peso=max(0,comp.fauna)*1.3. La specie illustrata è la più rilevante secondo popolazione*aggressività; viene nominata nella UI solo con riconoscimento civilizationSpeciesRecognition(species)>=2. Dopo la selezione riduce la pressione per `EXP_EVENT_RULES.postEventResidual`, imposta `S.pending={kind:'expedition',eventId:'fauna',expeditionId:e.id,context:{region,species,phase},day:S.day}`, aumenta `eventDecisionCount`, registra un log, mette in pausa e salva. La singola decisione non è un evento globale senza destinazione.

## D. Destinatari e contesto tecnico

Gruppo fisico di esploratori `S.expeditions[id]` con membri/survivors, route, stato della fase, equipaggiamento trasportato, feriti, cibo residuo, conoscenze osservate e regioni; non applicare modifiche alle coorti del campo senza il normale ritorno. Le varianti di ritorno usano `p.context.phase` salvato, non un'altra spedizione.

## E. Alternative del giocatore

Tre scelte originali per evento (vedere testo letterale dell'Appendice A). Tutte passano l'indice 0/1/2 alla stessa funzione nativa, non un'azione JS generata da un campo narrativo. Eventuali modifiche testuali dei pulsanti non cambiano l'effetto dell'indice, cosa da verificare in futura migrazione degli ID.

## F. Effetti meccanici e conseguenze differite

Tutte le scelte incrementano e.predatorEncounters di 1 e registrano nome di specie in predatorSpecies se presente. Scelta 0: ritardo +1. Scelta 1: osservazione fauna +5 sulla regione/specie, expeditionLoss(lethality=.018,injury=.17,salt=47). Scelta 2: expeditionLoss(lethality=.13,injury=.38,salt=57), osservazione pericoli +3. In ogni ramo del contratto, `applyExpeditionEventChoice` registra l'ID in `e.triggered` per impedire riattivazione nella stessa spedizione. Solo il resolver nativo aggiunge l'eventuale `expeditionExtraDelay` definito nel catalogo (intero 0..5), e soltanto una volta. `expeditionLoss` usa protezione da competenza/esploratori/equipaggiamento, indice di rischio corrente, probabilità letale/infortunio con un tiro deterministico e aggiorna direttamente `survivors`, `injured`, `delay`, `eventDeaths` e log. **Le perdite e le ferite non vanno sommate ancora dall'interprete del futuro JSON.**

Le osservazioni sono accumulate in `e.eventObservations`, ma `commitExpeditionEventObservations(e)` le trasferisce a conoscenze regionali/faunistiche solo all'esito di ritorno che consente comunicazione da superstiti. L'output informativo immediato nella finestra non equivale a una nuova conoscenza già disponibile alla comunità. Il tempo aggiuntivo costa razioni reali nei giorni successivi, non al momento della scelta con una transazione inventata.

## G. Persistenza e compatibilità

Persistono `S.pending`, oggetto spedizione completo, `triggered`, `eventDecisionCount`, `eventDeaths`, `eventObservations`, `foragingSession`/ `delay`, `food`, `survivors`, `injured`, `log` e stato regionale. `normalizeSave` a 28-stato-salvataggi.js:88 riporta in forma valida anche vecchie spedizioni senza alcuni campi e preserva i percorsi pre-v0.72; non appiattire manifest età/sesso. Il dispatcher previene doppia elaborazione della stessa pending in sessione, non crash/reload. Test ancora mancanti.

## H. Collegamenti e dipendenze

I cinque eventi di spedizione condividono `DangerEngine`, `RiskPressureEngine`, `SkillsEngine`, `CivEngine`, `FaunaKnowledgeV138`, `FishingEngine`, `EXCEL_REGION_MODEL` e logica di percorso. Le tre segnalazioni automatiche `condizioni`, `tracce`, `materiali` sono categorie diverse e non consumano scelte del giocatore. La fauna può influenzare Oltre il Visibile/La Via della Forza solo dopo le esperienze veramente registrate.

## I. Confine evento/meccanica

Si possono estrarre in futuro testi, varianti contestuali e condizioni dichiarative sulla base dei lettori, ma non eliminare l'infrastruttura expeditionEventRand, expeditionLoss, requestReturn, foraging, avanzamento fasi e commit delle osservazioni. Salvataggi/pending sono un livello separato. Le scelte devono avere un unico proprietario nativo di effetti.

## J. Requisiti per un futuro formato (non implementato)

Identità dei cinque eventi e ID scelta stabili, condizioni di fase/territorio/specie/pressione parametrizzabili entro i controlli del motore, un'opzione di ritorno nel contesto corretto, modificatori validati `expeditionExtraDelay`, un solo handler che scrive sulla spedizione e non sui magazzini del campo; link al rapporto finale e alla raccolta osservazioni senza attribuirli in anticipo.

## K. Test equivalenza futuri — NON ESEGUITI

Per sped-fauna: generare una spedizione con regione valida e una senza la condizione specifica; verificare candidato/pressione/limite decisioni, tre scelte, branch return, ritardo/ferite/morti/survivors e log, `expeditionExtraDelay` 0 e 5, osservazioni trasferite solo con rientro, spedizione annientata senza scoperte, save/reload tra pending e risoluzione; nessuna perdita di coorti età/sesso e nessuna duplicazione di attrezzatura/cibo. 

**Controllato:** codice sorgente originale e appendice. **Non controllato:** esecuzione della simulazione o confronto con una nuova architettura.

## Appendice A — codice originale integrale delle definizioni e del flusso comune

### 17-rischi-spedizioni.js:157-184

```javascript
/* v1.05 — Eventi verticali: le condizioni derivano dalla regione effettivamente
 * attraversata; gli effetti vengono applicati alla spedizione e le scoperte
 * arrivano alla comunità soltanto al rientro di almeno un superstite.
 * I coefficienti che seguono sono sperimentali, non dati storici. */
const EXP_EVENTS={
 sentiero:{title:'Il cammino si fa difficile',component:'terreno',kind:'decision',
  text:'Il gruppo incontra un tratto di territorio che richiede più attenzione del previsto. Aggirarlo costerà tempo; forzare il passaggio espone gli esploratori a incidenti.',
  choices:[['Cercare un percorso meno impegnativo','Rallenta il viaggio, ma riduce i rischi immediati.'],['Affrontare il passaggio','Più rapido, ma esiste il rischio di ferite e, nei casi peggiori, di una perdita.'],['Interrompere la ricerca e tornare','Rientro anticipato quando possibile; durante il ritorno si procede con estrema cautela.']]},
 condizioni:{title:'Condizioni avverse',component:'stagione',kind:'auto'},
 acqua:{title:'L’acqua è difficile da trovare',component:'acqua',kind:'decision',
  text:'In queste terre le acque interne risultano scarse o limitate. Il gruppo deve decidere quanto tempo e quante energie dedicare alla ricerca di condizioni più favorevoli.',
  choices:[['Cercare un itinerario meno esposto','Si impiegano altre albe, aumentando il consumo di provviste.'],['Proseguire senza deviazioni','Si risparmia tempo, accettando un rischio maggiore di difficoltà fisiche.'],['Interrompere la ricerca e rientrare','Se si è già sulla via del ritorno, ci si muove con cautela.']]},
 orientamento:{title:'Riferimenti incerti',component:'orientamento',kind:'decision',
  text:'Il territorio è poco leggibile e i riferimenti per orientarsi sono incerti. Una deviazione potrebbe allungare il viaggio.',
  choices:[['Fermarsi e ricostruire la direzione','Occorre più tempo, ma si possono apprendere informazioni sui percorsi.'],['Continuare cercando di orientarsi','Esito incerto: possibile ritardo o incidente.'],['Rinunciare alla ricerca e rientrare','Si interrompe la ricerca quando è ancora possibile.']]},
 tracce:{title:'Tracce nel territorio',component:'fauna',kind:'auto'},
 fauna:{title:'Animali potenzialmente pericolosi',component:'fauna',kind:'decision',
  text:'Il gruppo incontra animali che potrebbero reagire in modo aggressivo. Osservarli, aggirarli o tentare di passare vicino a loro comporta rischi differenti.',
  choices:[['Allontanarsi senza provocare gli animali','Un percorso più lungo, ma minore rischio di contatto.'],['Osservare da una distanza prudente','Possibile conoscenza del comportamento, ma con rischio moderato.'],['Tentare di passare rapidamente','Possibile risparmio di tempo, con rischio di ferite o morte.']]},
 isolamento:{title:'Provviste e distanza',component:'isolamento',kind:'decision',
  text:'La distanza e le provviste rimaste rendono incerta la continuazione della missione. Il gruppo deve rivedere le proprie priorità.',
  choices:[['Dedicare due albe alla ricerca di cibo','Il gruppo si ferma a raccogliere risorse commestibili realmente presenti. Il risultato può anche non compensare il cibo consumato.'],['Procedere senza soste','Risparmio di tempo, ma possibile esaurimento e incidenti.'],['Alleggerire il carico e concentrarsi sul ritorno','Si abbandona una parte dell’attrezzatura per agevolare il viaggio.']]},
 materiali:{title:'Materiali superficiali osservati',component:'materiali',kind:'auto'}
};
const EXP_EVENT_RULES={minPressure:12,maxDecisionEvents:3,postEventResidual:RISK_V071.eventResidual};

// Stessa razione quotidiana della comunità: 0,20 Cibo per persona.
const DAILY_RATION=EXCEL_CIV_MODEL.baseFood;
```

### 34-spedizioni-percorsi.js:340-456

```javascript
function expeditionEventRand(e,salt=0){return rand((e.started||1)*97+S.day*109+Number(String(e.region).replace(/\D/g,''))*47+(e.crew||1)*13+salt);}
function expeditionEventContext(e,id){
 const r=reg(id),m=EXCEL_REGION_MODEL.regions[id];if(!r||!m)return null;
 const risk=DangerEngine.assess(id,{from:e.from,crew:e.survivors,depth:e.depth,travelDays:e.travelDays,duration:e.expectedDays,remainingDays:remainingExpeditionDays(e),food:e.food,injured:e.injured,skill:e.departureSkill,equipment:e.departureEquipment});
 const animals=Object.entries(r.faunaState?.populations||{}).filter(([name,p])=>p.value>0&&EXCEL_FAUNA_MODEL.species[name]);
 const aggressive=animals.filter(([name,p])=>EXCEL_FAUNA_MODEL.species[name].aggressivita>=20 && p.value/Math.max(1,m.areaKm2)>=.008);
 const unknown=animals.filter(([name])=>!['tracce','avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[name]||'ignoto'));
 return {id,r,m,risk,aggressive,unknown,level:Math.max(0,FishingEngine.waterLevel(m)),remaining:remainingExpeditionDays(e),terrain:EXCEL_CIV_MODEL.terrain[m.terreno]||{},phase:e.phase};
}
function expeditionEventPresentation(p){
 const ev=EXP_EVENTS[p.eventId];if(!ev)return null;
 const species=p.context?.species,known=species&&civilizationSpeciesRecognition(species)>=2;
 const animal=known?`Il gruppo riconosce la presenza di ${species.toLowerCase()} tra gli animali incontrati. `:'';
 const choices=(ev.choices||[]).map(x=>[...x]);
 if(p.context?.phase==='return'&&['sentiero','acqua','orientamento'].includes(p.eventId)&&choices[2])choices[2]=['Procedere con maggiore cautela','Si impiegano altre albe per affrontare il viaggio di ritorno.'];
 return {title:ev.title,text:(p.eventId==='fauna'?animal:'')+(ev.text||''),choices};
}
function expeditionRecordObservation(e,region,key,progress,species=null){
 if(!Array.isArray(e.eventObservations))e.eventObservations=[];
 e.eventObservations.push({region,key,progress:Math.max(0,Number(progress)||0),species:species||null,day:S.day});
}
function expeditionLoss(e,reason,lethality=0,injury=0,salt=1){
 if(e.survivors<=0)return;
 const protection=clamp(.30*(e.departureSkill||0)/100+.22*(e.departureEquipment||0)+.07*Math.max(0,e.survivors-2),0,.54);
 const hazard=clamp((Number(e.riskLastIndex)||0)/100,.05,1);
 const injuryChance=clamp(injury*(.65+.35*hazard)*(1-protection),0,.85);
 const deathChance=clamp(lethality*(.5+.5*hazard)*(1-protection),0,.35);
 const roll=expeditionEventRand(e,200+salt);
 if(roll<deathChance){e.survivors=Math.max(0,e.survivors-1);e.eventDeaths=(e.eventDeaths||0)+1;e.injured=Math.min(e.injured||0,e.survivors);expLog(e,'perdita',`Uno degli esploratori ha perso la vita: ${reason}.`);return;}
 if(roll<deathChance+injuryChance){e.injured=Math.min(e.survivors,(e.injured||0)+1);e.delay=Math.max(0,e.delay||0)+1;expLog(e,'ferita',`Un esploratore è rimasto ferito: ${reason}. Il gruppo deve rallentare.`);return;}
 expLog(e,'evento',`Il gruppo ha superato il pericolo senza perdite: ${reason}.`);
}
function applyExpeditionEventChoice(e,p,index){
 const event=p.eventId,region=p.context?.region||e.region,species=p.context?.species||null;
 e.triggered=e.triggered||[];if(!e.triggered.includes(event))e.triggered.push(event);
 if(event==='sentiero'){
  if(index===0){e.delay+=2;expeditionRecordObservation(e,region,'percorsi',3);expLog(e,'evento','Gli esploratori hanno cercato una via meno impegnativa, perdendo tempo ma imparando a leggere il territorio.');}
  else if(index===1){expeditionLoss(e,'attraversamento difficoltoso',.065,.28,11);expeditionRecordObservation(e,region,'pericoli',2);}
  else {if(e.phase==='return'){e.delay+=2;expLog(e,'evento','La spedizione rallenta per affrontare l’ultimo tratto con cautela.');}else requestReturn(e,'La missione è stata interrotta per evitare un passaggio troppo rischioso.');}
 }else if(event==='acqua'){
  if(index===0){e.delay+=2;expeditionRecordObservation(e,region,'acqua',4);expLog(e,'evento','Il gruppo dedica altre albe alla ricerca di condizioni più favorevoli.');}
  else if(index===1){expeditionLoss(e,'difficoltà nel territorio povero d’acqua',.025,.18,23);}
  else {if(e.phase==='return'){e.delay+=2;expLog(e,'evento','Durante il ritorno il gruppo procede più lentamente.');}else requestReturn(e,'La scarsità di acque interne spinge il gruppo a interrompere la ricerca.');}
 }else if(event==='orientamento'){
  if(index===0){e.delay+=2;expeditionRecordObservation(e,region,'percorsi',5);expLog(e,'evento','Gli esploratori si fermano a interpretare i riferimenti del terreno.');}
  else if(index===1){if(expeditionEventRand(e,243)<.55){e.delay+=2;expLog(e,'evento','Il gruppo deve correggere una deviazione, perdendo albe preziose.');}else expeditionLoss(e,'percorso incerto',.025,.16,31);}
  else {if(e.phase==='return'){e.delay+=3;expLog(e,'evento','Il ritorno viene affrontato con prudenza.');}else requestReturn(e,'Il gruppo rinuncia a proseguire la ricerca per evitare di perdersi.');}
 }else if(event==='fauna'){
  e.predatorEncounters=(e.predatorEncounters||0)+1;
  if(species){if(!Array.isArray(e.predatorSpecies))e.predatorSpecies=[];if(!e.predatorSpecies.includes(species))e.predatorSpecies.push(species);}
  if(index===0){e.delay+=1;expLog(e,'evento','Gli esploratori si allontanano senza provocare gli animali.');}
  else if(index===1){expeditionRecordObservation(e,region,'fauna',5,species);expeditionLoss(e,'osservazione ravvicinata di animali',.018,.17,47);}
  else {expeditionLoss(e,'contatto con animali potenzialmente aggressivi',.13,.38,57);expeditionRecordObservation(e,region,'pericoli',3);}
 }else if(event==='isolamento'){
  if(index===0){e.delay+=2;e.foragingDays=(e.foragingDays||0)+2;e.foragingSession={started:S.day,days:0,found:0,consumed:0,region,planned:2};expLog(e,'evento','Il gruppo decide di fermarsi per due albe a cercare alimenti nel territorio. Il risultato dipenderà dalle risorse disponibili.');}
  else if(index===1){e.delay=Math.max(0,e.delay-1);expeditionLoss(e,'sforzo durante il viaggio con poche scorte',.05,.22,61);}
  else {const drop=Math.min(e.carriedEquipment||0,Math.max(0,(e.carriedEquipment||0)*.35));e.carriedEquipment=Math.max(0,(e.carriedEquipment||0)-drop);if(e.phase!=='return')requestReturn(e,'La spedizione interrompe la ricerca e si concentra sul rientro.');expLog(e,'evento',drop>0?'Per alleggerire il carico sono state abbandonate alcune attrezzature.':'La spedizione rinuncia ad ulteriori rischi per tornare al campo.');}
 }
 // Solo la risoluzione nativa applica il ritardo editoriale; non alterare la produzione di conoscenza.
 const extraDelay=S.unifiedCatalog?.events?.find(x=>x.id==='sped-'+event)?.expeditionExtraDelay??0;
 if(extraDelay>0)e.delay+=extraDelay;
 // Le scelte non trasferiscono anticipatamente esperienza o conoscenze al campo.
}
function commitExpeditionEventObservations(e){
 for(const obs of (e.eventObservations||[])){
  const r=reg(obs.region),d=def(obs.region);if(!r||!d)continue;
  const k=ensureKnowledge(r),item=k[obs.key];if(!item)continue;
  item.progress=Math.max(0,item.progress+(obs.progress||0));
  item.level=clamp(Math.max(item.level,item.progress>=62?3:item.progress>=30?2:item.progress>=12?1:0),0,3);
  item.lastObserved=S.day;item.reliability=Math.max(item.reliability,.7);r.lastObserved=S.day;
  if(obs.species&&r.faunaState?.populations?.[obs.species]?.value>0){
   r.faunaKnowledge=r.faunaKnowledge||{};
   FaunaKnowledgeV138.record(r,obs.region,obs.species,'tracce','spedizione');
  }
  refreshDynamicKnowledgeState(d,r);r.known=derivedKnownLevel(r);
 }
}
function resolveAutomaticExpeditionEvent(e,event,ctx){
 if(event==='condizioni'){e.delay+=1;expLog(e,'evento',NativeSlots.apply('condizioni-avverse/intro','Le condizioni stagionali e climatiche rallentano la spedizione.'));expeditionRecordObservation(e,ctx.id,'pericoli',S.unifiedCatalog?.events?.find(x=>x.id==='condizioni-avverse')?.nativeThreshold??3);}
 if(event==='tracce'){
  const sorted=ctx.unknown.slice().sort((a,b)=>b[1].value-a[1].value);
  const name=sorted[0]?.[0];if(name){expeditionRecordObservation(e,ctx.id,'fauna',S.unifiedCatalog?.events?.find(x=>x.id==='tracce-nel-territorio')?.nativeThreshold??4,name);expLog(e,'osservazione',NativeSlots.apply('tracce-nel-territorio/intro','Gli esploratori rilevano impronte di animali non ancora identificati.'));}
 }
 if(event==='materiali'){expeditionRecordObservation(e,ctx.id,'materiali',S.unifiedCatalog?.events?.find(x=>x.id==='materiali-superficiali-osservati')?.nativeThreshold??4);expLog(e,'osservazione',NativeSlots.apply('materiali-superficiali-osservati/intro','La ricognizione permette di riconoscere alcune caratteristiche dei materiali superficiali della regione.'));}
}
function triggerExpeditionEvent(e,id){
 if(S.pending||e.survivors<=0)return false;
 if(!Array.isArray(e.triggered))e.triggered=[];
 const ctx=expeditionEventContext(e,id);if(!ctx)return false;
 const known=e.triggered,pressure=Math.max(0,e.riskPressure||0);
 // Opportunità conoscitive non devono dipendere dalla pericolosità.
 if(e.phase==='search'&&!known.includes('tracce')&&ctx.unknown.length&&expeditionEventRand(e,3)<(e.objective==='fauna'?.20:.085)){
  known.push('tracce');resolveAutomaticExpeditionEvent(e,'tracce',ctx);e.riskPressure*=EXP_EVENT_RULES.postEventResidual;return true;
 }
 if(e.phase==='search'&&!known.includes('materiali')&&(ctx.terrain.materiali||0)>.25&&expeditionEventRand(e,7)<(e.objective==='materiali'?.15:.045)){
  known.push('materiali');resolveAutomaticExpeditionEvent(e,'materiali',ctx);e.riskPressure*=EXP_EVENT_RULES.postEventResidual;return true;
 }
 if(pressure<EXP_EVENT_RULES.minPressure)return false;
 if(expeditionEventRand(e,11)>=clamp(.06+(pressure-12)*.006,.06,.58))return false;
 const comp=ctx.risk?.components||{},opts=[];
 function candidate(key,allowed,weight){if(allowed&&!known.includes(key)&&weight>0)opts.push({key,weight});}
 candidate('sentiero',(ctx.terrain.esplorabilita??1)<.95,Math.max(0,(comp.terreno||0))*.90);
 candidate('condizioni',(ctx.risk?.seasonMultiplier||1)>=1.2||comp.stagione>=40,Math.max(0,(comp.stagione||0))*.80);
 candidate('acqua',ctx.level<=1,Math.max(0,(comp.acqua||0))*.65);
 candidate('orientamento',ctx.r.knowledge?.percorsi?.level<2&&(ctx.terrain.esplorabilita??1)<.92,Math.max(0,(comp.orientamento||0))*.75);
 candidate('fauna',ctx.aggressive.length>0,Math.max(0,(comp.fauna||0))*1.3);
 const foodNeed=e.survivors*DAILY_RATION*Math.max(1,ctx.remaining);
 candidate('isolamento',foodNeed>0&&e.food/foodNeed<.75&&ctx.risk?.components?.isolamento>=20,Math.max(0,(comp.isolamento||0))*.9);
 const eligible=opts.filter(x=>EXP_EVENTS[x.key]?.kind==='auto'||(e.eventDecisionCount||0)<EXP_EVENT_RULES.maxDecisionEvents);
 if(!eligible.length)return false;
 let r=expeditionEventRand(e,13)*eligible.reduce((n,x)=>n+x.weight,0),selected=eligible.at(-1)?.key;
 for(const o of eligible){r-=o.weight;if(r<=0){selected=o.key;break;}}
 const event=EXP_EVENTS[selected];if(!event)return false;
 e.riskPressure*=EXP_EVENT_RULES.postEventResidual;
 if(event.kind==='auto'){known.push(selected);resolveAutomaticExpeditionEvent(e,selected,ctx);return true;}
 const species=selected==='fauna'?ctx.aggressive.slice().sort((a,b)=>b[1].value*EXCEL_FAUNA_MODEL.species[b[0]].aggressivita-a[1].value*EXCEL_FAUNA_MODEL.species[a[0]].aggressivita)[0]?.[0]:null;
 S.pending={kind:'expedition',eventId:selected,expeditionId:e.id,context:{region:id,species,phase:e.phase},day:S.day};
```
