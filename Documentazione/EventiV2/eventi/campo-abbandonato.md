# Scheda — Il campo è stato abbandonato

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `campo-abbandonato`, categoria `return`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/32-interfaccia-regione.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

Il testo runtime è «Il gruppo è tornato in [campo], ma la comunità non è più qui. Può ristabilire il campo oppure affrontare un nuovo viaggio verso [destinazione].». Le opzioni sono «Ristabilire il campo» e, solo con route valida, «Raggiungere la comunità». La seconda mostra stima giorni e superstiti calcolati sul vero cibo trasportabile. La presenza di una o due scelte dipende dal percorso, benché il registro nativo riporti due choiceIds: rischio di mismatch nella sola presentazione.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

Una spedizione o un gruppo di ritorno rientra in un campo precedentemente svuotato; queueAbandonedReturn() conserva il gruppo in S.returnDecisions e activateNextReturnDecision() apre pending kind='abandoned-return' solo se non c'è già una decisione pendente. Il contesto è il gruppo effettivo con persone, manifest età, origine, destinazione e strumenti; se non esiste una route terrestre verso la comunità, resta soltanto la scelta di ristabilire il campo.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Una o due opzioni obbligatorie secondo esistenza della route, con indice 0 o 1 del resolver nativo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

Con scelta 0, resolveAbandonedReturn reinserisce g.people nello stesso campo tramite CivEngine.receivePeople con ageManifest e albe trascorse, restituisce strumenti, applica osservazioni del gruppo quando presenti, azzera abandonedTo e scrive cronaca «Il vecchio campo viene ristabilito». Con scelta 1 valida, non teletrasporta le persone: pianifica una **nuova migrazione forzata** verso g.target, prende cibo disponibile fino a CARGO_LIMIT_PER_PERSON e lo detrae da old.food, stima survivors usando (returnSurvival.minimumPercent??35)/100 e ratio di cibo rispetto alle necessità, conserva manifest, tools ed eventObservations e crea S.migrations con forced=true, reunion=true, end=S.day+days; la consegna successiva è del motore migration. Il numero di superstiti è floor(people*(minimum*(1-ratio)+ratio)) con clamp inferiore a zero; non duplicare persone al campo.

## G. Persistenza, salvataggi e ripetizioni

S.returnDecisions, S.pending con group, S.migrations, ageManifest, ritorno degli strumenti, region.abandonedTo, osservazioni e feed. I salvataggi dovranno mantenere tutto il gruppo, non solo un testo narrativo. Se il tragitto non esiste, l'opzione 1 non deve essere presentata né risolta. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive. Serve invece un record decisionale che invochi solo resolveAbandonedReturn con scelta tipizzata e due rami opzionali, mantenendo S.pending e salvataggi della spedizione. Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

0/1/2 possibilità? Assenza gruppo, un solo option se route mancante, due se disponibile; verifica persone/coorti/tool/cargo in entrambi i rami e condizioni di razioni parziali; override returnSurvival 0/35/100; nessun rientro duplicato; pending/report già aperto e reload durante una migrazione. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 32-interfaccia-regione.js:337-345 (Git blob 7cf446f078f37846b0055f524af2fd6247484800)

```javascript
   c.crop.name?`La comunità ha scelto di coltivare ${c.crop.name.toLowerCase()}.`:'Il campo ha sospeso la coltivazione.',rid);
 closeModal();save();renderAll();announce(c.crop.name?'Coltura selezionata.':'Coltura rimossa.');
}
function queueAbandonedReturn(group){if(!S.returnDecisions)S.returnDecisions=[];S.returnDecisions.push(group);activateNextReturnDecision();}
function activateNextReturnDecision(){if(S.pending||!S.returnDecisions?.length)return;const group=S.returnDecisions.shift();S.pending={kind:'abandoned-return',group};if(ui.previousSpeed===null)ui.previousSpeed=S.speed;pause();note('decisioni','Il campo è stato abbandonato',`${group.people} persone sono tornate in ${displayName(group.from)}, ma il campo è vuoto.`,group.from);if(!ui.modal&&!ui.reportOpen)modalEvent();}
function abandonedReturnEvent(p){const g=p.group,target=reg(g.target),route=target?moveRoute(g.from,g.target,g.people,true):null,days=route?.days||0,need=Math.ceil(g.people*days*MOVE_RATION),available=Math.max(0,Number(reg(g.from)?.food)||0),carried=Math.min(available,g.people*CARGO_LIMIT_PER_PERSON),ratio=need>0?clamp(carried/need,0,1):1,estimated=Math.max(0,Math.floor(g.people*(((S.unifiedCatalog?.events?.find(x=>x.id==='campo-abbandonato')?.returnSurvival?.minimumPercent??35)/100)*(1-ratio)+ratio)));return {title:'Il campo è stato abbandonato',text:`Il gruppo è tornato in ${displayName(g.from)}, ma la comunità non è più qui. Può ristabilire il campo oppure affrontare un nuovo viaggio verso ${displayName(g.target)}.`,choices:route?[['Ristabilire il campo','Il vecchio campo torna a essere abitato.'],['Raggiungere la comunità',`Nuovo viaggio di circa ${elapsedAlbe(days)}; superstiti stimati ${estimated} su ${g.people}.`]]:[['Ristabilire il campo','Non è stata individuata una via terrestre percorribile verso la comunità.']]};}
function resolveAbandonedReturn(choice,p){const g=p.group,old=reg(g.from);if(!old)return;const tools=g.tools||{};if(choice===0){CivEngine.receivePeople(old,g.people,g.ageManifest,Math.max(0,S.day-(g.started||S.day)));addToolCargo(CivEngine.ensure(old),tools);if(g.eventObservations)commitExpeditionEventObservations({eventObservations:g.eventObservations});old.abandonedTo=null;note('cronaca','Il vecchio campo viene ristabilito',`${g.people} persone scelgono di rimanere in ${displayName(g.from)}.`,g.from);}else{const target=reg(g.target),route=target?moveRoute(g.from,g.target,g.people,true):null,days=route?.days||0;if(!route)return;
 const food=Math.min(Math.max(0,Number(old.food)||0),g.people*CARGO_LIMIT_PER_PERSON),need=Math.ceil(g.people*days*MOVE_RATION),ratio=need>0?clamp(food/need,0,1):1,survivors=Math.max(0,Math.floor(g.people*(((S.unifiedCatalog?.events?.find(x=>x.id==='campo-abbandonato')?.returnSurvival?.minimumPercent??35)/100)*(1-ratio)+ratio)));old.food=Math.max(0,old.food-food);S.migrations.push({from:g.from,to:g.target,people:g.people,ageManifest:g.ageManifest,started:g.started||S.day,survivors,hungerLoss:g.people-survivors,cargo:{food,wood:0,forage:0,material:0,medicinal:0},tools,founding:target?.pop<=0,total:false,forced:true,reunion:true,eventObservations:g.eventObservations||[],route,travelDays:days,end:S.day+days});note('cronaca','Il gruppo riparte',`${g.people} persone lasciano il campo vuoto per raggiungere ${displayName(g.target)}.`,g.from);}}

```

### 35-trasporti-migrazioni.js:100-105 (Git blob e9434969f5427d8cbd6fbf3bc7e78e389b56de1f)

```javascript
function confirmSettle(){
 const from=$('moveFrom')?.value,to=ui.selected,founding=!!ui.moveFounding,total=!!ui.moveTotal,src=reg(from),dst=reg(to),people=total?moveMaxPeople(from,true):Number($('movePeople')?.value);if(!src||!dst||from===to)return;const cargo=readCargo(),c=CivEngine.ensure(src),tools=total?toolCargo(c):{},load=cargoLoad(cargo)+toolCargoLoad(tools),route=moveRoute(from,to,people);
 if(founding&&(dst.known<2||dst.pop>0)||!founding&&dst.pop<=0||!Number.isInteger(people)||people<2||people>moveMaxPeople(from,total)||!cargoValid(cargo,src)||!route||cargo.food<moveFoodNeed(people,route.days)||load>cargoCapacity(people))return announce('Trasferimento impossibile: controlla persone, scorte e capacita.');
 if(total&&(S.expeditions.some(e=>e.from===from)||S.migrations.some(m=>m.from===from)||S.transfers.some(t=>t.from===from)))return announce('Il campo ha ancora gruppi o carichi in viaggio.');const healthManifest=HealthEngine.depart(c,people,src.pop,total);const ageManifest=CivEngine.takePeople(src,people,total?'all':'adult');for(const [k] of CARGO_FIELDS)src[k]-=cargo[k];if(total)removeToolCargo(c,tools);S.migrations.push({from,to,people,ageManifest,healthManifest,started:S.day,cargo,tools,founding,total,route,travelDays:route.days,end:S.day+route.days});note('cronaca',total?'Un campo viene abbandonato':founding?'I primi coloni partono':'Una comunita in viaggio',`${people} persone lasciano ${displayName(from)} dirette a ${displayName(to)}.`,to);closeModal();save();renderAll();announce(`${people} persone in viaggio.`);
}
function deliverMigration(m){const d=reg(m.to);if(!d)return;const departed=Math.max(0,Number(m.people)||0),n=m.forced?Math.max(0,Number(m.survivors)||0):departed,cargo=m.cargo||{};const c=CivEngine.receivePeople(d,n,m.ageManifest,Math.max(0,S.day-(m.started||S.day)));HealthEngine.arrive(c,m.healthManifest,n,departed);for(const [k] of CARGO_FIELDS)d[k]=(d[k]||0)+Math.max(0,(Number(cargo[k])||0)-(k==='food'?Math.min(Number(cargo[k])||0,moveFoodNeed(departed,migrationTravelDays(m))):0));if(m.tools)addToolCargo(c,m.tools);if(n>0&&m.eventObservations?.length)commitExpeditionEventObservations({eventObservations:m.eventObservations});d.lastObserved=S.day;d.observedFlora=d.flora;const loss=Math.max(0,departed-n);ExperienceEngine.recordMigration(m.to,n,loss);note('cronaca',m.total?'La comunità raggiunge una nuova terra':m.founding?'Un nuovo campo è stato fondato':'Il trasferimento è terminato',`${n} persone sono arrivate in ${displayName(m.to)}.${loss?` ${loss} ${loss===1?'persona non è sopravvissuta':'persone non sono sopravvissute'} alla fame durante il viaggio.`:''} Le scorte rimaste e le attrezzature trasportate sono state consegnate.`,m.to);announce(`${n} persone sono arrivate in ${displayName(m.to)}.`);}
```
