# Scheda — Arrivi, ritorni e trasferimenti

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `arrivi-ritorni-trasferimenti`, categoria `migration-chronicle`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/35-trasporti-migrazioni.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

Include titoli dinamici «La comunità abbandona il campo», «Le risorse sono arrivate», «Risorse in viaggio», «I portatori sono rientrati», «Un nuovo campo è stato fondato», «Il trasferimento è terminato», «La comunità raggiunge una nuova terra» e relative frasi con persone, destinazioni, carichi e perdite. Gli esatti testi sono nelle chiamate note(...) e nei template sorgente in Appendice A.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

Famiglia di cronache prodotte dai veri flussi di migrazione, trasferimento e ritorno: confirmSettle, deliverMigration, confirmTransfer, deliverTransfer e i rientri dei portatori nel tick a end/returnEnd. Non è un singolo trigger o una decisione narrativa autonoma; gli orari e la validità derivano dalle rotte e dai giorni reali.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Nessuna scelta narrativa autonoma per questo contratto. Eventuali pulsanti o azioni del pannello (quando presenti) appartengono alla UI del proprietario originale e non sono comandi del catalogo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

confirmSettle sposta persone reali con ageManifest e healthManifest, spende carico, crea migrazione; deliverMigration riceve persone reali e strumenti, calcola scorte residue (incluse razioni di viaggio), trasferisce osservazioni solo con superstiti e registra ExperienceEngine.recordMigration; confirmTransfer toglie portatori adulti e carico al campo e crea trasferimento; deliverTransfer consegna quantità residue, il tick successivo restituisce i portatori o li mette in queueAbandonedReturn se il campo di partenza è ormai vuoto. Le note cronaca descrivono azioni che il motore ha già eseguito; mai applicarle nuovamente dal catalogo.

## G. Persistenza, salvataggi e ripetizioni

S.migrations, S.transfers, manifest età/sesso, salute, cargo, tools, tempi start/end/returnEnd, evento abbandono e feed. Compatibilità con salvataggi in corso obbligatoria; non creare un trasferimento dalla comparsa di un titolo. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive.  Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

Migrazione forzata e ordinaria, trasferimento senza via, provviste insufficienti, spostamento integrale campo, ritorno portatori dove origin è stato abbandonato, persone perse per fame, coorti e strumenti; test ripartenza su save a metà viaggio. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 35-trasporti-migrazioni.js:70-127 (Git blob e9434969f5427d8cbd6fbf3bc7e78e389b56de1f)

```javascript
function updateRelocatePreview(){
 const box=$('relocatePreview');if(!box)return;const from=ui.relocateFrom,to=$('relocateTo')?.value,requested=readCargo(),plan=relocationPlan(from,to,requested),warning=relocationWarning(plan);
 const loadText=S.settings.technical?`${fmt(plan.load,1)} / ${fmt(plan.capacity,1)} unità · cibo ${fmt(plan.carried.food,1)}/${plan.need} · superstiti stimati ${plan.survivors}/${plan.people}`:`carico ${cargoLoadNarrative(plan.load,plan.capacity)}`;
 box.innerHTML=`<strong>${plan.route?elapsedAlbe(plan.travelDays):'Percorso terrestre non disponibile'}</strong> di viaggio · ${plan.people} persone.<div style="margin-top:7px">Carico realmente trasportabile: ${esc(readableCargo(plan.carried))}.</div><div style="margin-top:7px"><strong>Capacità:</strong> ${esc(loadText)}.</div>${warning?`<div class="crisis" style="margin-top:7px"><strong>Avviso:</strong> ${esc(warning)}</div>`:'<div class="ok-text" style="margin-top:7px">Il gruppo può compiere il viaggio con le provviste previste.</div>'}`;
 const b=$('confirmRelocate');if(b)b.disabled=!reg(to)||!plan.route||plan.people<1;
}
function confirmRelocateCamp(){
 const from=ui.relocateFrom,to=$('relocateTo')?.value,src=reg(from),dst=reg(to);if(!src||!dst||from===to)return;const plan=relocationPlan(from,to,readCargo()),c=CivEngine.ensure(src);if(plan.people<1||!plan.route)return announce('Non esiste un percorso terrestre praticabile verso questa regione.');
 const healthManifest=HealthEngine.depart(c,plan.people,src.pop,true);const ageManifest=CivEngine.takePeople(src,plan.people,'all');src.abandonedTo=to;src.abandonedDay=S.day;for(const [k] of CARGO_FIELDS)src[k]=plan.left[k];for(const k of EquipmentEngine.keys)c.tools[k]=plan.leftTools[k];
 S.migrations.push({from,to,people:plan.people,ageManifest,healthManifest,started:S.day,survivors:plan.survivors,hungerLoss:plan.hungerLoss,cargo:plan.carried,tools:plan.carriedTools,founding:dst.pop<=0,total:true,forced:true,route:plan.route,travelDays:plan.travelDays,end:S.day+plan.travelDays});
 note('cronaca','La comunità abbandona il campo',`Tutti gli abitanti lasciano ${displayName(from)} diretti a ${displayName(to)}.${plan.hungerLoss?` Le provviste sono insufficienti e il viaggio sarà segnato dalla fame.`:''} Le risorse che non possono essere trasportate restano indietro.`,from);closeModal();save();renderAll();announce(`${plan.people} persone hanno lasciato il campo.`);
}
function showMovePeople(founding,origin,total=false){
 const to=ui.selected,dst=reg(to);if(!dst||founding&&(dst.known<2||dst.pop>0)||!founding&&dst.pop<=0)return;const origins=moveOrigins(to);if(!origins.length)return announce('Non ci sono campi adatti.');
 const from=origins.some(r=>r.id===origin)?origin:origins[0].id,src=reg(from),max=moveMaxPeople(from,total);if(max<2)return announce('Servono almeno due persone.');const people=total?max:Math.min(4,max),title=total?'Trasferire interamente un campo':founding?'Fondare un nuovo campo':'Trasferire persone';
 const warning=total?'<div class="notice"><strong>Abbandono definitivo:</strong> partiranno tutti. Infrastrutture e risorse eccedenti resteranno nella regione; le attrezzature mobili saranno caricate per prime.</div>':'<div class="option-desc">Almeno un abitante deve restare nel campo di partenza.</div>';
 openModal(modalShell('AZIONE · TRASFERIMENTO',title,`<p>Il tempo di viaggio dipende dalla distanza, dai territori attraversati, dalla stagione e dalla preparazione dei viaggiatori.</p><label for="moveFrom">Campo di partenza</label><select id="moveFrom" class="modal-select">${origins.map(r=>`<option value="${r.id}" ${r.id===from?'selected':''}>${esc(displayName(r.id))}</option>`).join('')}</select><div class="region-data"><span>Destinazione</span><strong>${esc(displayName(to))}</strong></div><label for="movePeople">Persone</label><input id="movePeople" type="number" class="modal-input" min="2" max="${max}" value="${people}" ${total?'disabled':''}>${warning}${cargoInputFields(from,'move',initialCargo(src))}<div class="notice" id="movePreview"></div><div class="modal-actions"><button class="btn-outline" data-close="1">Annulla</button><button class="btn-main" id="confirmSettle">${total?'Abbandona e trasferisci':'Avvia'}</button></div>`));ui.moveFounding=founding;ui.moveTotal=total;updateMovePreview();
}
function updateMovePreview(){
 const b=$('movePreview');if(!b)return;
 const from=$('moveFrom')?.value,to=ui.selected,src=reg(from),total=!!ui.moveTotal;
 const people=total?moveMaxPeople(from,true):Number($('movePeople')?.value),cargo=readCargo();
 const route=moveRoute(from,to,people),days=route?.days||0,need=moveFoodNeed(people,days);
 const tools=total?toolCargo(CivEngine.ensure(src)):{},load=cargoLoad(cargo)+toolCargoLoad(tools),cap=cargoCapacity(people);
 if(total&&$('movePeople'))$('movePeople').value=people;
 const valid=!!route&&Number.isInteger(people)&&people>=2&&people<=moveMaxPeople(from,total)&&from!==to&&cargoValid(cargo,src)&&cargo.food>=need&&load<=cap;
 const detail=S.settings.technical?`${fmt(load,1)} / ${fmt(cap,1)} unità; attrezzature ${fmt(toolCargoLoad(tools),1)}${route?` · distanza ${fmt(route.km,1)} km · via ${route.path.map(displayName).join(' → ')}`:''}`:`carico ${cargoLoadNarrative(load,cap)}`;
 b.innerHTML=`<strong>${route?elapsedAlbe(days):'Nessuna via terrestre conosciuta'}</strong> · ${people} persone · cibo di viaggio: <strong>${S.settings.technical?need:cargoLabel(need).toLowerCase()}</strong>.<div style="margin-top:7px">Carico: ${esc(readableCargo(cargo))}.</div><div style="margin-top:7px"><strong>Capacità:</strong> ${esc(detail)}.</div>${valid?'':`<div class="crisis" style="margin-top:7px">${route?'Carico o provviste non compatibili con la capacità del gruppo.':'Prima di partire occorre conoscere una via terrestre percorribile.'}</div>`}`;
 $('confirmSettle').disabled=!valid;
}
function confirmSettle(){
 const from=$('moveFrom')?.value,to=ui.selected,founding=!!ui.moveFounding,total=!!ui.moveTotal,src=reg(from),dst=reg(to),people=total?moveMaxPeople(from,true):Number($('movePeople')?.value);if(!src||!dst||from===to)return;const cargo=readCargo(),c=CivEngine.ensure(src),tools=total?toolCargo(c):{},load=cargoLoad(cargo)+toolCargoLoad(tools),route=moveRoute(from,to,people);
 if(founding&&(dst.known<2||dst.pop>0)||!founding&&dst.pop<=0||!Number.isInteger(people)||people<2||people>moveMaxPeople(from,total)||!cargoValid(cargo,src)||!route||cargo.food<moveFoodNeed(people,route.days)||load>cargoCapacity(people))return announce('Trasferimento impossibile: controlla persone, scorte e capacita.');
 if(total&&(S.expeditions.some(e=>e.from===from)||S.migrations.some(m=>m.from===from)||S.transfers.some(t=>t.from===from)))return announce('Il campo ha ancora gruppi o carichi in viaggio.');const healthManifest=HealthEngine.depart(c,people,src.pop,total);const ageManifest=CivEngine.takePeople(src,people,total?'all':'adult');for(const [k] of CARGO_FIELDS)src[k]-=cargo[k];if(total)removeToolCargo(c,tools);S.migrations.push({from,to,people,ageManifest,healthManifest,started:S.day,cargo,tools,founding,total,route,travelDays:route.days,end:S.day+route.days});note('cronaca',total?'Un campo viene abbandonato':founding?'I primi coloni partono':'Una comunita in viaggio',`${people} persone lasciano ${displayName(from)} dirette a ${displayName(to)}.`,to);closeModal();save();renderAll();announce(`${people} persone in viaggio.`);
}
function deliverMigration(m){const d=reg(m.to);if(!d)return;const departed=Math.max(0,Number(m.people)||0),n=m.forced?Math.max(0,Number(m.survivors)||0):departed,cargo=m.cargo||{};const c=CivEngine.receivePeople(d,n,m.ageManifest,Math.max(0,S.day-(m.started||S.day)));HealthEngine.arrive(c,m.healthManifest,n,departed);for(const [k] of CARGO_FIELDS)d[k]=(d[k]||0)+Math.max(0,(Number(cargo[k])||0)-(k==='food'?Math.min(Number(cargo[k])||0,moveFoodNeed(departed,migrationTravelDays(m))):0));if(m.tools)addToolCargo(c,m.tools);if(n>0&&m.eventObservations?.length)commitExpeditionEventObservations({eventObservations:m.eventObservations});d.lastObserved=S.day;d.observedFlora=d.flora;const loss=Math.max(0,departed-n);ExperienceEngine.recordMigration(m.to,n,loss);note('cronaca',m.total?'La comunità raggiunge una nuova terra':m.founding?'Un nuovo campo è stato fondato':'Il trasferimento è terminato',`${n} persone sono arrivate in ${displayName(m.to)}.${loss?` ${loss} ${loss===1?'persona non è sopravvissuta':'persone non sono sopravvissute'} alla fame durante il viaggio.`:''} Le scorte rimaste e le attrezzature trasportate sono state consegnate.`,m.to);announce(`${n} persone sono arrivate in ${displayName(m.to)}.`);}
function showTransfer(){const from=ui.selected,dests=Object.values(S.regions).filter(r=>r.id!==from&&r.pop>0),src=reg(from);if(!src||src.pop<=1||!dests.length)return;openModal(modalShell('AZIONE · INVIO RISORSE','Inviare risorse',`<p>I portatori resteranno assenti per andata e ritorno.</p><label for="transferTo">Destinazione</label><select id="transferTo" class="modal-select">${dests.map(r=>`<option value="${r.id}">${esc(displayName(r.id))}</option>`).join('')}</select><label for="transferPeople">Portatori</label><input id="transferPeople" type="number" class="modal-input" min="1" max="${Math.floor(src.pop-1)}" value="1">${cargoInputFields(from,'transfer',initialCargo(src))}<div class="notice" id="transferPreview"></div><div class="modal-actions"><button class="btn-outline" data-close="1">Annulla</button><button class="btn-main" id="confirmTransfer">Invia</button></div>`));updateTransferPreview();}
function updateTransferPreview(){
 const b=$('transferPreview');if(!b)return;
 const src=reg(ui.selected),to=$('transferTo')?.value,c=readCargo(),n=Number($('transferPeople')?.value);
 const route=moveRoute(ui.selected,to,n),days=route?.days||0,load=cargoLoad(c),cap=cargoCapacity(n),food=moveFoodNeed(n,days,2);
 const valid=!!route&&Number.isInteger(n)&&n>=1&&n<=Math.floor(src.pop-1)&&cargoValid(c,src)&&cargoSum(c)>0&&load<=cap&&c.food>=food;
 b.innerHTML=`Assenza: <strong>${route?elapsedAlbe(days*2):'Nessuna via terrestre conosciuta'}</strong>. Carico: ${esc(readableCargo(c))}.<div style="margin-top:7px"><strong>Capacità:</strong> ${S.settings.technical?`${fmt(load,1)} / ${fmt(cap,1)}; cibo per entrambe le tratte ${food}${route?` · via ${route.path.map(displayName).join(' → ')}`:''}`:`carico ${cargoLoadNarrative(load,cap)}`}.</div>${valid?'':`<div class="crisis" style="margin-top:7px">${route?'Aumenta i portatori o riduci il carico; il cibo deve coprire entrambe le tratte.':'Non esiste una via terrestre conosciuta verso questa destinazione.'}</div>`}`;
 $('confirmTransfer').disabled=!valid;
}
function confirmTransfer(){
 const from=ui.selected,to=$('transferTo')?.value,src=reg(from),dst=reg(to),c=readCargo(),n=Number($('transferPeople')?.value);
 const route=moveRoute(from,to,n),days=route?.days||0,food=moveFoodNeed(n,days,2);
 if(!src||!dst||!route||!Number.isInteger(n)||n<1||n>Math.floor(src.pop-1)||!cargoValid(c,src)||cargoSum(c)<=0||cargoLoad(c)>cargoCapacity(n)||c.food<food)return announce('Controlla il percorso, i portatori, il carico e le provviste.');
 const ageManifest=CivEngine.takePeople(src,n,'adult');for(const [k] of CARGO_FIELDS)src[k]-=c[k];
 S.transfers.push({from,to,cargo:c,carriers:n,ageManifest,started:S.day,route,travelDays:days,end:S.day+days,returnEnd:S.day+days*2});
 note('cronaca','Risorse in viaggio',`${n} portatori partono verso ${displayName(to)}.`,from);closeModal();save();renderAll();
}
function deliverTransfer(t){const d=reg(t.to);if(!d)return;for(const [k] of CARGO_FIELDS)d[k]=(d[k]||0)+Math.max(0,(Number(t.cargo?.[k])||0)-(k==='food'?moveFoodNeed(Number(t.carriers)||0,transferTravelDays(t),t.travelDays?2:1):0));t.delivered=true;note('cronaca','Le risorse sono arrivate',`Il carico e giunto a ${displayName(t.to)}; i portatori tornano indietro.`,t.to);}




```

### 37-impostazioni-interfaccia.js:51-55 (Git blob 9cf9d0c1af95fec4f9bf49f62caa7738a868779b)

```javascript
 for(const e of [...S.expeditions]){const finished=processExpeditionDay(e);if(finished){resolveExpedition(e);S.expeditions=S.expeditions.filter(x=>x!==e);}}
 for(const m of [...S.migrations])if(m.end<=S.day){deliverMigration(m);S.migrations=S.migrations.filter(x=>x!==m);}
 for(const t of S.transfers){if(!t.delivered&&t.end<=S.day)deliverTransfer(t);if(t.delivered&&t.returnEnd<=S.day&&!t.returned){const h=reg(t.from),n=Math.max(0,Number(t.carriers)||0);if(h?.pop<=0&&h.abandonedTo)queueAbandonedReturn({type:'transfer',from:t.from,target:h.abandonedTo,people:n,ageManifest:t.ageManifest,started:t.started,tools:{}});else if(h)CivEngine.receivePeople(h,n,t.ageManifest,Math.max(0,S.day-(t.started||S.day)));t.returned=true;note('cronaca','I portatori sono rientrati',`${n} persone sono tornate in ${displayName(t.from)}.`,t.from);}}S.transfers=S.transfers.filter(t=>!t.returned);
 if(daySeason()===1){note('cronaca',seasonNames[season()],`Il tempo cambia: è cominciata una nuova stagione.`, 'r1');S.lastGlobalPop=populations();}
 if(S.day%28===0)note('cronaca','La vita segue il suo corso',`Le giornate trascorrono tra lavoro, osservazione e riparo. Il popolo conta ${populationInt(populations())} persone.`, 'r1');
```

### 32-interfaccia-regione.js:340-344 (Git blob 7cf446f078f37846b0055f524af2fd6247484800)

```javascript
function queueAbandonedReturn(group){if(!S.returnDecisions)S.returnDecisions=[];S.returnDecisions.push(group);activateNextReturnDecision();}
function activateNextReturnDecision(){if(S.pending||!S.returnDecisions?.length)return;const group=S.returnDecisions.shift();S.pending={kind:'abandoned-return',group};if(ui.previousSpeed===null)ui.previousSpeed=S.speed;pause();note('decisioni','Il campo è stato abbandonato',`${group.people} persone sono tornate in ${displayName(group.from)}, ma il campo è vuoto.`,group.from);if(!ui.modal&&!ui.reportOpen)modalEvent();}
function abandonedReturnEvent(p){const g=p.group,target=reg(g.target),route=target?moveRoute(g.from,g.target,g.people,true):null,days=route?.days||0,need=Math.ceil(g.people*days*MOVE_RATION),available=Math.max(0,Number(reg(g.from)?.food)||0),carried=Math.min(available,g.people*CARGO_LIMIT_PER_PERSON),ratio=need>0?clamp(carried/need,0,1):1,estimated=Math.max(0,Math.floor(g.people*(((S.unifiedCatalog?.events?.find(x=>x.id==='campo-abbandonato')?.returnSurvival?.minimumPercent??35)/100)*(1-ratio)+ratio)));return {title:'Il campo è stato abbandonato',text:`Il gruppo è tornato in ${displayName(g.from)}, ma la comunità non è più qui. Può ristabilire il campo oppure affrontare un nuovo viaggio verso ${displayName(g.target)}.`,choices:route?[['Ristabilire il campo','Il vecchio campo torna a essere abitato.'],['Raggiungere la comunità',`Nuovo viaggio di circa ${elapsedAlbe(days)}; superstiti stimati ${estimated} su ${g.people}.`]]:[['Ristabilire il campo','Non è stata individuata una via terrestre percorribile verso la comunità.']]};}
function resolveAbandonedReturn(choice,p){const g=p.group,old=reg(g.from);if(!old)return;const tools=g.tools||{};if(choice===0){CivEngine.receivePeople(old,g.people,g.ageManifest,Math.max(0,S.day-(g.started||S.day)));addToolCargo(CivEngine.ensure(old),tools);if(g.eventObservations)commitExpeditionEventObservations({eventObservations:g.eventObservations});old.abandonedTo=null;note('cronaca','Il vecchio campo viene ristabilito',`${g.people} persone scelgono di rimanere in ${displayName(g.from)}.`,g.from);}else{const target=reg(g.target),route=target?moveRoute(g.from,g.target,g.people,true):null,days=route?.days||0;if(!route)return;
 const food=Math.min(Math.max(0,Number(old.food)||0),g.people*CARGO_LIMIT_PER_PERSON),need=Math.ceil(g.people*days*MOVE_RATION),ratio=need>0?clamp(food/need,0,1):1,survivors=Math.max(0,Math.floor(g.people*(((S.unifiedCatalog?.events?.find(x=>x.id==='campo-abbandonato')?.returnSurvival?.minimumPercent??35)/100)*(1-ratio)+ratio)));old.food=Math.max(0,old.food-food);S.migrations.push({from:g.from,to:g.target,people:g.people,ageManifest:g.ageManifest,started:g.started||S.day,survivors,hungerLoss:g.people-survivors,cargo:{food,wood:0,forage:0,material:0,medicinal:0},tools,founding:target?.pop<=0,total:false,forced:true,reunion:true,eventObservations:g.eventObservations||[],route,travelDays:days,end:S.day+days});note('cronaca','Il gruppo riparte',`${g.people} persone lasciano il campo vuoto per raggiungere ${displayName(g.target)}.`,g.from);}}
```
