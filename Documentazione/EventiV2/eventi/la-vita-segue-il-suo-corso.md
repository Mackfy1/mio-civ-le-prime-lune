# Scheda — La vita segue il suo corso

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `la-vita-segue-il-suo-corso`, categoria `chronicle`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/37-impostazioni-interfaccia.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

Titolo originale «La vita segue il suo corso»; corpo «Le giornate trascorrono tra lavoro, osservazione e riparo. Il popolo conta [N] persone.», con N=populationInt(populations()) sul totale reale, regione cronaca r1. Non ricostruire numero da una stima o testo del catalogo.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

Durante il tick dell'alba, S.day%28===0 produce una voce cronaca. Se il flusso dei tick si arresta per pending o rapporto prima di quella fase, occorre rispettare l'ordine reale. Non è un evento con finestra di scelta e non dipende dalla disponibilità di una specie.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Nessuna scelta narrativa autonoma per questo contratto. Eventuali pulsanti o azioni del pannello (quando presenti) appartengono alla UI del proprietario originale e non sono comandi del catalogo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

Chiama note('cronaca',...), che applica NativeSlots/UnifiedEvents/NativeNarratives e premette una voce in S.feed (limitata a 180); non modifica S.pop, salute, risorse o esperienze. L'evento è narrazione di uno stato esistente e non produce natalità/mortalità.

## G. Persistenza, salvataggi e ripetizioni

Una voce S.feed datata con id f${S.day}-${++S.iteration}; i dati S.day/populations sono persistiti dal motore e usati come lettori; il pannello non deve fare tick extra per aggiornarla. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive.  Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

Giorni 27/28/56, popolazione multipla regionale e persone in viaggio, note unica per tick, giocata interrotta da pending; corretta conservazione di un numero intero e nessun incremento/calo demografico. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 37-impostazioni-interfaccia.js:1-61 (Git blob 9cf9d0c1af95fec4f9bf49f62caa7738a868779b)

```javascript
function showSettings(){const locked=!!S.pending;openModal(modalShell('PREFERENZE · PROTOTIPO','Impostazioni e salvataggi',`<p>Le scelte vengono salvate nel browser quando non esiste una decisione obbligatoria.</p><div class="check-row"><span>Vista tecnica (grafici, formule e dettagli)</span><button class="toggle-switch ${S.settings.technical?'on':''}" data-setting="technical"><i></i></button></div><div class="region-data"><span>Mondo attuale</span><strong>${S.world?.mode==='procedurale'?'Procedurale · '+REGION_DEFS.length+' regioni':'Scenario Excel · 10 regioni'}</strong></div><div class="region-data"><span>Seed</span><strong>${esc(S.world?.seed||'EXCEL-10')}</strong></div><div class="region-data"><span>Origini</span><strong>${esc(OriginEngine.title(S.origin))}</strong></div><button class="btn-outline" id="readOrigin" style="width:100%">Rileggi il prologo</button><div class="notice">Le decisioni sono sempre bloccanti: il tempo, il salvataggio, l’esportazione e l’importazione restano sospesi fino alla scelta.</div><div class="modal-rule"></div><div class="region-data"><span>Atlante v4.6 · catalogo unificato</span><strong>${esc(UnifiedCatalog44.status())}</strong></div><button class="btn-main" id="manageUnifiedCatalog44" style="width:100%;margin-bottom:9px">Gestisci catalogo unico eventi v4.4</button><div class="region-data"><span>Pacchetti eventi storici separati (compatibilità)</span><strong>${esc(EventAdapter.status())}</strong></div><button class="btn-outline" id="manageEventPacks" style="width:100%">Gestisci pacchetti eventi (JSON)</button><button class="btn-outline" id="manageStableTexts" style="width:100%;margin-top:9px">Testi con ID stabili · ${esc(NativeSlots.status())}</button><button class="btn-outline" id="manageNativeTexts" style="width:100%;margin-top:6px">Testi legacy · ${esc(NativeNarratives.status())}</button><div class="modal-actions"><button class="btn-outline" id="exportBtn" ${locked?'disabled':''}>Esporta partita (.json)</button><button class="btn-outline" id="importBtn" ${locked?'disabled':''}>Importa partita</button></div><div class="modal-actions"><button class="btn-danger" id="resetBtn" ${locked?'disabled':''}>Nuova partita / Genera mondo</button><button class="btn-main" data-close="1">Chiudi</button></div><div class="footer-credits">Mio Civ · v1.62.8 CANDIDATO · Catalogo unico v4.6 · motore v1.61</div>`));}
function animateAuto(){clearInterval(ticker);ticker=null;if(!S.speed)return;const speed=S.speed;const interval=1100/speed;ticker=setInterval(()=>{if(S.expeditionReports.length){showExpeditionReport();return;}if(S.pending){modalEvent();return;}advance(1,true)},interval)}
function pause(remember=true){if(remember&&S.speed>0)ui.lastManualSpeed=S.speed;S.speed=0;clearInterval(ticker);ticker=null;renderSpeed()}
function setSpeed(n){if(S.expeditionReports.length){showExpeditionReport();return;}if(S.pending){modalEvent();return;}n=Number(n)||1;ui.lastManualSpeed=n;S.speed=n;renderSpeed();animateAuto();}
function renderSpeed(){document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('active',Number(b.dataset.speed)===S.speed));$('pauseBtn').classList.toggle('active',!S.speed);$('autoLabel').textContent=S.speed?`Scorre a velocità ×${S.speed}`:'In pausa · la storia aspetta'}
function tick(){if(S.pending)return false;CivEngine.syncGlobalMorale();S.day++;SpeciesExperience.beginBreedingDay();DomesticationProgressA.beginDay();const s=season();let severe=false;
 const faunaBefore={};
 for(const [id,r] of Object.entries(S.regions)){
   // Unobserved places continue to change, but information remains at the last observation.
   const d=def(id);
   const resourceBefore=r.pop>0?ResourceMetricsEngine.before(r,id,seasons[s]):null;
   if(r.pop>0)faunaBefore[id]=FaunaMetricsEngine.before(r);
   RegionEngine.tickRegion(r,id,seasons[s]);
   FaunaEngine.tickRegion(r,id);
   if(r.pop<=0)continue;
   r.lastObserved=S.day;r.observedFlora=r.flora;
   const outcomes=CivEngine.workRegion(r,id,seasons[s]);
   if(outcomes?.foodFactor<.5)severe=true;
   HuntingWatch.step(r,outcomes);
   PredatorIncidentEngine.tick(r,id);
   FaunaKnowledgeV138.observeWork(r,id);
   FaunaKnowledgeV138.observeCamp(r,id);
   ResourceMetricsEngine.captureRegion(r,id,resourceBefore);
 }
 DomesticationProgressA.finishDay();
 SpeciesExperience.finishBreedingDay();
 ExperienceEngine.captureDay();
 const faunaMoves=FaunaEngine.migrateAll(S.regions);
 // v1.62.55: convivenza reale = alba con abitanti e popolazione animale nella stessa regione.
 // Nessun conteggio retroattivo per salvataggi precedenti; un solo incremento per alba.
 if(!S.speciesCoexistDays||typeof S.speciesCoexistDays!=='object')S.speciesCoexistDays={};
 if(S.speciesCoexistDays._lastDay!==S.day){
  for(const r of Object.values(S.regions||{}))if(Number(r.pop)>0){
   const row=S.speciesCoexistDays[r.id]||(S.speciesCoexistDays[r.id]={});
   for(const [name,p] of Object.entries(r.faunaState?.populations||{}))if(EXCEL_FAUNA_MODEL.species[name]&&Number(p?.value)>=1)row[name]=Math.min(7200,(Number(row[name])||0)+1);
  }
  S.speciesCoexistDays._lastDay=S.day;
 }
 // La popolazione registrata include i trasferimenti conclusi in questa stessa alba.
 for(const [id,before] of Object.entries(faunaBefore))FaunaMetricsEngine.captureRegion(S.regions[id],id,before);
 for(const move of faunaMoves){const target=reg(move.to),d=def(move.to);if(target&&d&&!['avvistamento','conosciuta'].includes(target.faunaKnowledge?.[move.name]||'ignoto')){refreshDynamicKnowledgeState(d,target);target.known=derivedKnownLevel(target);}}
 // Gli spostamenti simulati della fauna non diventano automaticamente avvistamenti nella Cronaca.
 S.morale=CivEngine.worldMorale();
 for(const r of Object.values(S.regions))if(r.pop>0&&r.civ?.last?.stockRestricted){
   if(!S.stockAlerts)S.stockAlerts={};
   const previous=Number(S.stockAlerts[r.id])||0;
   if(S.day-previous>=12||previous===0){S.stockAlerts[r.id]=S.day;
    note('avvisi','FAME: CIBO DISPONIBILE MA PROTETTO',`Gli abitanti di ${displayName(r.id)} non ricevono razioni sufficienti, benché esistano provviste riservate dalla consuetudine «${StockEngine.label(r.civ.last.stockPolicy)}». La popolazione riceve meno della razione stabilita. Apri «Scorte di cibo» per liberare una parte della riserva senza cambiare politica.`,r.id);}
  }
 if(severe&&S.day%12===0)note('avvisi','La fame si avvicina','In un campo mancano le provviste necessarie. Le attività vietate non vengono riattivate automaticamente.',null);
 for(const e of [...S.expeditions]){const finished=processExpeditionDay(e);if(finished){resolveExpedition(e);S.expeditions=S.expeditions.filter(x=>x!==e);}}
 for(const m of [...S.migrations])if(m.end<=S.day){deliverMigration(m);S.migrations=S.migrations.filter(x=>x!==m);}
 for(const t of S.transfers){if(!t.delivered&&t.end<=S.day)deliverTransfer(t);if(t.delivered&&t.returnEnd<=S.day&&!t.returned){const h=reg(t.from),n=Math.max(0,Number(t.carriers)||0);if(h?.pop<=0&&h.abandonedTo)queueAbandonedReturn({type:'transfer',from:t.from,target:h.abandonedTo,people:n,ageManifest:t.ageManifest,started:t.started,tools:{}});else if(h)CivEngine.receivePeople(h,n,t.ageManifest,Math.max(0,S.day-(t.started||S.day)));t.returned=true;note('cronaca','I portatori sono rientrati',`${n} persone sono tornate in ${displayName(t.from)}.`,t.from);}}S.transfers=S.transfers.filter(t=>!t.returned);
 if(daySeason()===1){note('cronaca',seasonNames[season()],`Il tempo cambia: è cominciata una nuova stagione.`, 'r1');S.lastGlobalPop=populations();}
 if(S.day%28===0)note('cronaca','La vita segue il suo corso',`Le giornate trascorrono tra lavoro, osservazione e riparo. Il popolo conta ${populationInt(populations())} persone.`, 'r1');
 SocialEngine.tick();
 EventAdapter.evaluateNow();
 EventLab.evaluateNow();
 MetricsEngine.capture();
 return !S.expeditionReports.length&&!S.pending;
}
```

### 29-politiche-interfaccia.js:76-80 (Git blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6)

```javascript
function elapsedAlbe(n){n=Math.max(0,Math.floor(Number(n)||0));return S.settings.technical?`${n} ${n===1?'giorno':'giorni'}`:`${n} ${n===1?'alba':'albe'}`;}
function dayLabel(day){const d=Math.max(1,Math.floor(Number(day)||1));return S.settings.technical?`Giorno ${d}`:`${((d-1)%30)+1}ª alba della ${Math.floor((d-1)/30)+1}ª luna`;}
function dateText(day){if(S.settings.technical)return `Anno ${Math.floor((day-1)/360)+1} · ${seasons[Math.floor(((day-1)%360)/90)]} · ${((day-1)%90)+1}° giorno`;return `${((day-1)%30)+1}ª alba · ${Math.floor((day-1)/30)+1}ª luna · ${seasonNames[Math.floor(((day-1)%360)/90)]}`;}
function note(type,title,text,region=null,action=null){const stable=NativeSlots.chronicle(type,title,text),changed=UnifiedEvents.chronicle(type,stable.title,stable.text,region,title);S.feed.unshift({id:`f${S.day}-${++S.iteration}`,type,title:changed.title,text:NativeNarratives.chronicle(changed.text),region,action,day:S.day});if(S.feed.length>180)S.feed.length=180}
function announce(msg){const el=$('toast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500)}
```
