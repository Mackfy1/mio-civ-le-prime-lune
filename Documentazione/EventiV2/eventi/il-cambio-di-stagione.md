# Scheda — Il cambio di stagione

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sui sorgenti main, 21 ottobre 2026. **Non testato nel Gioco, non certificato con salvataggi legacy o nuova architettura.** ID catalogo `il-cambio-di-stagione`, categoria `season`. Il contratto rappresenta un segnale/strato narrativo, NON una nuova meccanica di simulazione.

## A. Identità e proprietario effettivo

I proprietari sono `CommunitySignals`, `SeasonalPlanning` o il tick del Gioco, secondo il caso. Sorgenti primarie e linee sono incluse in Appendice A; la presentazione attraversa `NativeSlots` e `UnifiedEvents`, senza handler numerico delle scelte. Il catalogo non deve contenere JS eseguibile o mutare direttamente lo stato.

## B. Testo originale e varianti

Headline originale: «La prossima alba aprirà la [stagione].» quando n.left===0, altrimenti «Fra [N] albe inizierà la [stagione].». Recollection descrive solo osservazioni storiche in S.metrics.history, o ammette esplicitamente che mancano dati; panel() aggiunge autonomia e trend reali. Al giorno di cambio stagione nota «Il tempo cambia: è cominciata una nuova stagione.» con titolo seasonNames[season()].

Le **stringhe originali integrali** (inclusi interpolate del mondo e messaggi alternativi) sono trascritte nella loro funzione JavaScript nell'Appendice A, che ha priorità rispetto alle etichette incomplete `{{originale}}` del catalogo. Non sostituire contesti differenti con un titolo generico.

## C. Condizioni di disponibilità, frequenza e precedenze

SeasonalPlanning.next() calcola left=90-daySeason(), nuova stagione=(season()+1)%4 e alba di inizio S.day+left+1. headline() è chiamata nei pannelli UI/etichetta quotidianamente e descrive la prossima stagione; il tick produce una nota cronaca separata quando daySeason()===1. Non confondere aggiornamento continuo del testo con emissione ogni giorno di un evento cronaca.

## D. Destinatari, misure e contesti

I lettori usano regioni realmente abitate, dati dell'ultima alba quando richiesto, popolazione, lavoro/spedizioni e fondi realmente accessibili. La categoria non sposta risorse da una regione all'altra né anticipa una conoscenza non acquisita. Distinguere cronache feed periodiche da segnali UI ricalcolati a ogni vista.

## E. Scelte del giocatore

**Nessuna**: questo contratto è di segnalazione o testo di interfaccia. Le eventuali azioni sul pannello Politiche, scorte, cura, caccia o spedizioni sono normali controlli del Gioco e non alternative di un evento sociale. NativeSlotRegistry non deve attribuire pulsanti fittizi.

## F. Effetti reali e conseguenze indirette

Nessuna modifica alle stagioni, scorte o produzione per il testo del catalogo. Season/year/daySeason provengono da S.day; i trend calcolano scorte prelevabili registrate in history, non una proiezione. Il riepilogo cronaca è registrato da note senza manipolare il calendario.

## G. Persistenza e idempotenza

La segnalazione dinamica può non essere memorizzata autonomamente: deriva da S.regions/civ.last/S.expeditions/S.morale/S.metrics e dallo stato di fauna/caccia. Quando esiste una nota feed separata, quella è persistita in S.feed con giorno e titolo; le patch di testo non devono rigenerarla automaticamente. Salvataggi v1.61/v1.62 richiedono normalizzazione e verifica per i campi specifici. Non confondere la mancanza di un ledger dell'avviso con il fallimento della meccanica.

## H. Dipendenze e collegamenti

Questa scheda può utilizzare `StockEngine`, `RationPolicy`, `HealthEngine`, `CivEngine`, `ExperienceEngine`, `HuntingWatch`, `SeasonalPlanning` e percorsi/spedizioni; ognuno conserva la proprietà dei propri effetti reali. Le narrazioni formative possono leggere gli esiti ma non si attivano perché un titolo è stato mostrato.

## I. Separazione dei sistemi

Rimpiazzabili: titoli, testi, livelli di attenzione e condizioni di presentazione supportate. Da preservare: fonti dei dati reali, calcolo delle risorse/coorti/morale, regole di rischio o nutrizione, normalizzazione e salvataggi. Nessun duplicato di un motore numerico nel formato degli eventi.

## J. Specifica dichiarativa futura, non implementata

Record di tipo `signal`/ `season` con ID persistente, lettori verificati e template sicuro, condizione derivata da dati di gioco reali, rendering separato dal tick e dai comandi delle politiche. Controllare i binding tra titolo originale e patch specifiche/comuni, preservando le segnalazioni storiche del feed se esistenti.

## K. Prove di equivalenza — DA ESEGUIRE

Cicli giorno 89/90/91 e 360/361, n.left=0 e singolare/plurale, mancanza/abbondanza dati storici (minDays 18 o 30), output locale con politica scorte protette e nessuna nota duplicata al rendering. Confrontare i casi su input JSON identici, sia prima/dopo render che dopo salva/ricarica. Ogni test deve verificare che le variabili di gioco e le coorti siano invariate dalla sola visualizzazione. **Eseguita solo lettura statica; nessun browser e nessun nuovo esecutore testati.**

## Appendice A — estratti integrali originali delle funzioni rilevanti

### 29-politiche-interfaccia.js:1-56, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6

```javascript
const SeasonalPlanning={
 next(){
  const left=90-daySeason(),index=(season()+1)%4;
  return {left,index,name:seasonNames[index],start:S.day+left+1};
 },
 observations(start,end,minDays=18){
  const rows=(S.metrics?.history||[]).filter(x=>x.day>=start&&x.day<=end&&Number.isFinite(x.accessible));
  if(rows.length<minDays||rows.at(-1).day-rows[0].day<minDays-1)return null;
  // Confronta le scorte realmente prelevabili, non tutto il cibo posseduto.
  const first=rows[0],last=rows.at(-1),delta=last.accessible-first.accessible;
  const tolerance=Math.max(2,Math.max(first.accessible,last.accessible)*.06);
  const trend=delta>tolerance?'cresciute':delta< -tolerance?'diminuite':'rimaste simili';
  return {first,last,delta,trend,days:rows.length};
 },
 precedent(){
  const n=this.next(),start=n.start-360;
  if(start<1)return null;
  return this.observations(start,start+89,30);
 },
 recent(){return this.observations(Math.max(1,S.day-14),S.day,6);},
 headline(){
  const n=this.next();
  return NativeSlots.apply('il-cambio-di-stagione/intro',n.left===0?`La prossima alba aprirà la ${n.name.toLowerCase()}.`:
   `Fra ${n.left} ${n.left===1?'alba':'albe'} inizierà la ${n.name.toLowerCase()}.`);
 },
 recollection(){
  const n=this.next(),old=this.precedent();
  if(old)return `Nell’ultima ${n.name.toLowerCase()} documentata, le scorte alimentari prelevabili nei campi sono ${old.trend}. È il ricordo di ciò che è accaduto, non una previsione di ciò che accadrà.`;
  return n.start<=360?
   `Il popolo non ha ancora vissuto la ${n.name.toLowerCase()} in queste terre: non possiede esperienze locali con cui confrontarla.`:
   `La memoria delle scorte non conserva osservazioni sufficienti della precedente ${n.name.toLowerCase()}. Non possiamo ricostruirle.`;
 },
 panel(){
  const recent=this.recent(),n=this.next(),overview=foodAvailabilitySummary();
  const recentNote=recent?`Nelle ultime albe osservate, le scorte prelevabili nei campi sono ${recent.trend}.`:
   'Non ci sono ancora abbastanza albe registrate per descrivere l’andamento recente delle scorte.';
  const warning='Le scorte protette, le provviste custodite lontano dai campi e i futuri raccolti non sono inclusi nell’autonomia. Una stagione passata non garantisce che la prossima sarà uguale.';
  const technical=S.settings.technical&&this.precedent()?`<p class="option-desc">Vista tecnica · osservazioni precedenti: ${this.precedent().days} albe, scorte prelevabili ${fmt(this.precedent().first.accessible,2)} → ${fmt(this.precedent().last.accessible,2)} unità. Confronto fra stati registrati, non attribuzione causale alla stagione.</p>`:'';
  return `<div class="region-block mc-seasonal-planning"><h3>Il cammino delle stagioni</h3><p><strong>${esc(this.headline())}</strong></p><p class="option-desc">${esc(this.recollection())}</p><p class="option-desc">${esc(recentNote)}</p>${overview.need>0?`<p class="option-desc">Al fabbisogno attuale, le provviste utilizzabili nei campi coprono circa ${fmt(overview.autonomy,1)} albe senza procurarne altre. Ogni campo deve comunque nutrire i propri abitanti.</p>`:''}<p class="option-desc">${esc(warning)}</p>${technical}</div>`;
 },
 signal(){
  // Un avviso preventivo solo se la stagione fredda è imminente e qualche
  // campo è concretamente fragile; non supponiamo nuove carestie o tempeste.
  const n=this.next();
  if(n.index!==3||n.left>(S.unifiedCatalog?.events?.find(e=>e.id==='avvicinarsi-dell-inverno-v1-42')?.nativeThreshold??21)||n.left===0)return null;
  const fragile=[];
  for(const r of Object.values(S.regions))if(r.pop>0){
   const need=CivEngine.ration(CivEngine.ensure(r));
   if(need<=0)continue;
   const available=StockEngine.free(r);
   if(available/need<Math.min(12,n.left))fragile.push(displayName(r.id));
  }
  if(!fragile.length)return null;
  return {kind:'food',severity:'attention',title:'I lunghi freddi si avvicinano',text:`Fra ${n.left} ${n.left===1?'alba':'albe'} cambierà la stagione. Le provviste oggi prelevabili a ${fragile.slice(0,2).join(' e ')}${fragile.length>2?' e in altri campi':''} non coprirebbero tutte le albe mancanti senza nuova produzione. È un confronto con i bisogni presenti, non una previsione della stagione futura.`};
 }
};
```

### 37-impostazioni-interfaccia.js:52-56, blob 9cf9d0c1af95fec4f9bf49f62caa7738a868779b

```javascript
 for(const m of [...S.migrations])if(m.end<=S.day){deliverMigration(m);S.migrations=S.migrations.filter(x=>x!==m);}
 for(const t of S.transfers){if(!t.delivered&&t.end<=S.day)deliverTransfer(t);if(t.delivered&&t.returnEnd<=S.day&&!t.returned){const h=reg(t.from),n=Math.max(0,Number(t.carriers)||0);if(h?.pop<=0&&h.abandonedTo)queueAbandonedReturn({type:'transfer',from:t.from,target:h.abandonedTo,people:n,ageManifest:t.ageManifest,started:t.started,tools:{}});else if(h)CivEngine.receivePeople(h,n,t.ageManifest,Math.max(0,S.day-(t.started||S.day)));t.returned=true;note('cronaca','I portatori sono rientrati',`${n} persone sono tornate in ${displayName(t.from)}.`,t.from);}}S.transfers=S.transfers.filter(t=>!t.returned);
 if(daySeason()===1){note('cronaca',seasonNames[season()],`Il tempo cambia: è cominciata una nuova stagione.`, 'r1');S.lastGlobalPop=populations();}
 if(S.day%28===0)note('cronaca','La vita segue il suo corso',`Le giornate trascorrono tra lavoro, osservazione e riparo. Il popolo conta ${populationInt(populations())} persone.`, 'r1');
 SocialEngine.tick();
```
