# Scheda — La caccia non dà risultati

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `prede-non-trovate`, categoria `hunt-warning`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/29-politiche-interfaccia.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

All'avvio della soglia emette «La caccia non dà risultati: [specie]» con testo concreto sul numero di battute infruttuose, specie e regione. HuntingWatch.current() mostra «Nessuna preda trovata: [specie]» se unica preda autorizzata (critical) oppure «Nessuna cattura recente: [specie]» se ci sono altre prede autorizzate (attention). Tutti i testi originali in Appendice A.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

HuntingWatch.step(r,outcome) considera solo specie selezionate e conosciute (faunaKnowledge stato avvistamento/conosciuta/studiata, resaCibo>0 e priorità caccia>0), con lavoro reale caccia>0.01. Se nessun esemplare catturato incrementa missed e lastAttempt; soglia di avviso nativeThreshold (default 4, validatore 1..30); se pausa fra tentativi>14 giorni resetta la serie. Non indica necessariamente una specie estinta.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Nessuna scelta narrativa autonoma per questo contratto. Eventuali pulsanti o azioni del pannello (quando presenti) appartengono alla UI del proprietario originale e non sono comandi del catalogo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

Registra r.huntWatch[species]={missed,lastAttempt,notified}; genera note avviso una sola volta finché serie valida, e segnale corrente quando pertinente. Non spegne la caccia, non modifica S.hunt, priorità locali o fauna: il giocatore può scegliere un'altra specie, nessun cambiamento automatico.

## G. Persistenza, salvataggi e ripetizioni

r.huntWatch specie per regione e S.feed, salvati e normalizzati in 28-stato-salvataggi.js:54; una specie non più selezionata viene rimossa dalla watch list, ma la direttiva originale resta quella del giocatore. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive.  Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

Specie ignota, lavoro caccia zero, catture >0, quattro tentativi con e senza intervallo >14 giorni, caso unica preda autorizzata, eccezioni regionali, soglia configurata 1/30, nessun cambiamento alle direttive. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 29-politiche-interfaccia.js:118-178 (Git blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6)

```javascript
const HuntingWatch={
 get threshold(){return S?.unifiedCatalog?.events?.find(e=>e.id==='prede-non-trovate')?.nativeThreshold??4;},
 normalize(r){
  if(!r.huntWatch||typeof r.huntWatch!=='object'||Array.isArray(r.huntWatch))r.huntWatch={};
  for(const [species,entry] of Object.entries(r.huntWatch)){
   if(!entry||typeof entry!=='object'||!Number.isFinite(Number(entry.missed)))delete r.huntWatch[species];
   else {entry.missed=Math.max(0,Math.floor(Number(entry.missed)||0));entry.lastAttempt=Math.max(0,Math.floor(Number(entry.lastAttempt)||0));entry.notified=!!entry.notified;}
  }
  return r.huntWatch;
 },
 reset(id,species=null){
  const r=reg(id);if(!r)return;
  const record=this.normalize(r);if(species)delete record[species];else r.huntWatch={};
 },
 observed(r,species){return ['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[species]||'');},
 selected(r){return Object.entries(effectiveHunt(r.id)).filter(([species,priority])=>
   huntPriority(priority)>0&&this.observed(r,species)&&Number(EXCEL_FAUNA_MODEL.species?.[species]?.resaCibo)>0).map(([species])=>species);},
 step(r,outcome){
  const record=this.normalize(r),selected=this.selected(r),valid=new Set(selected);
  for(const species of Object.keys(record))if(!valid.has(species))delete record[species];
  // Senza lavoro reale non è possibile dedurre nulla sulla disponibilità delle prede.
  const work=Number(outcome?.workByActivity?.caccia)||0;
  if(work<=0.01||!selected.length)return;
  const caught=outcome.huntBySpecies||{};
  for(const species of selected){
   const row=record[species]||(record[species]={missed:0,lastAttempt:0,notified:false});
   const success=Number(caught[species])>1e-9;
   if(success){
    if(row.notified)note('cronaca',`La caccia alla specie ${species} riprende`,`A ${displayName(r.id)} i cacciatori hanno di nuovo catturato un esemplare di ${species.toLowerCase()} dopo diverse battute infruttuose.`,r.id);
    delete record[species];
    continue;
   }
   // Una lunga interruzione non vale come una serie continua di ricerche.
   if(row.lastAttempt&&S.day-row.lastAttempt>14){row.missed=0;row.notified=false;}
   row.missed++;row.lastAttempt=S.day;
   if(row.missed>=this.threshold&&!row.notified){
    row.notified=true;
    note('avvisi',`La caccia non dà risultati: ${species}`,
     `A ${displayName(r.id)}, dopo ${row.missed} giornate di caccia effettiva, non è stato catturato alcun esemplare di ${species.toLowerCase()}. Gli abitanti non sanno se gli animali siano migrati, diventati rari o difficili da trovare. La direttiva resta invariata: puoi scegliere altre prede o cercare nuove tracce.`,r.id);
   }
  }
 },
 current(){
  const list=[];
  for(const r of Object.values(S.regions)){
   if(r.pop<=0||!r.civ?.last||r.civ.last.lastAlba!==S.day)continue;
   const work=Number(r.civ.last.workByActivity?.caccia)||0;
   if(work<=0.01)continue;
   const selected=this.selected(r),watch=this.normalize(r);
   for(const species of selected){
    const row=watch[species];
    if(!row?.notified||row.missed<this.threshold||S.day-row.lastAttempt>14)continue;
    const onlyThis=selected.length===1;
    list.push({region:r.id,species,missed:row.missed,severity:onlyThis?'critical':'attention',
     title:onlyThis?`Nessuna preda trovata: ${species}`:`Nessuna cattura recente: ${species}`,
     text:`A ${displayName(r.id)} i cacciatori non catturano esemplari di ${species.toLowerCase()} da ${row.missed} giornate di caccia. È un segnale delle battute infruttuose, non una prova della scomparsa della specie. ${onlyThis?'È l’unica preda autorizzata in questo campo. ':''}Le tue priorità non sono state modificate.`});
   }
  }
  return list;
 }
};
```

### 37-impostazioni-interfaccia.js:1-30 (Git blob 9cf9d0c1af95fec4f9bf49f62caa7738a868779b)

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
```
