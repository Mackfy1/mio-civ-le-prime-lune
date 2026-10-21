# Scheda — I lunghi freddi si avvicinano

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sui sorgenti main, 21 ottobre 2026. **Non testato nel Gioco, non certificato con salvataggi legacy o nuova architettura.** ID catalogo `avvicinarsi-dell-inverno-v1-42`, categoria `signal`. Il contratto rappresenta un segnale/strato narrativo, NON una nuova meccanica di simulazione.

## A. Identità e proprietario effettivo

I proprietari sono `CommunitySignals`, `SeasonalPlanning` o il tick del Gioco, secondo il caso. Sorgenti primarie e linee sono incluse in Appendice A; la presentazione attraversa `NativeSlots` e `UnifiedEvents`, senza handler numerico delle scelte. Il catalogo non deve contenere JS eseguibile o mutare direttamente lo stato.

## B. Testo originale e varianti

Titolo «I lunghi freddi si avvicinano», severità attention. Corpo: «Fra [N] albe cambierà la stagione. Le provviste oggi prelevabili a [fino a due campi] [e in altri campi] non coprirebbero tutte le albe mancanti senza nuova produzione. È un confronto con i bisogni presenti, non una previsione della stagione futura.» Non supporre nevicate/temporali futuri.

Le **stringhe originali integrali** (inclusi interpolate del mondo e messaggi alternativi) sono trascritte nella loro funzione JavaScript nell'Appendice A, che ha priorità rispetto alle etichette incomplete `{{originale}}` del catalogo. Non sostituire contesti differenti con un titolo generico.

## C. Condizioni di disponibilità, frequenza e precedenze

SeasonalPlanning.signal() emette soltanto prima della stagione con index===3 (fredda), quando 1<=n.left<=(nativeThreshold??21), soglia catalogo 1..89. Controlla ogni campo abitato con need=CivEngine.ration >0 e disponibilità ordinaria StockEngine.free(r)/need<min(12,n.left). Occorre almeno un campo realmente fragile, altrimenti nessun segnale.

## D. Destinatari, misure e contesti

I lettori usano regioni realmente abitate, dati dell'ultima alba quando richiesto, popolazione, lavoro/spedizioni e fondi realmente accessibili. La categoria non sposta risorse da una regione all'altra né anticipa una conoscenza non acquisita. Distinguere cronache feed periodiche da segnali UI ricalcolati a ogni vista.

## E. Scelte del giocatore

**Nessuna**: questo contratto è di segnalazione o testo di interfaccia. Le eventuali azioni sul pannello Politiche, scorte, cura, caccia o spedizioni sono normali controlli del Gioco e non alternative di un evento sociale. NativeSlotRegistry non deve attribuire pulsanti fittizi.

## F. Effetti reali e conseguenze indirette

Nessuna nuova carestia, giorno o consumo creato dal segnale. Misura disponibilità prelevabile e fabbisogno attuale; il calcolo a paragone futuro è esplicitamente informativo e non cambia scorte/policy.

## G. Persistenza e idempotenza

La segnalazione dinamica può non essere memorizzata autonomamente: deriva da S.regions/civ.last/S.expeditions/S.morale/S.metrics e dallo stato di fauna/caccia. Quando esiste una nota feed separata, quella è persistita in S.feed con giorno e titolo; le patch di testo non devono rigenerarla automaticamente. Salvataggi v1.61/v1.62 richiedono normalizzazione e verifica per i campi specifici. Non confondere la mancanza di un ledger dell'avviso con il fallimento della meccanica.

## H. Dipendenze e collegamenti

Questa scheda può utilizzare `StockEngine`, `RationPolicy`, `HealthEngine`, `CivEngine`, `ExperienceEngine`, `HuntingWatch`, `SeasonalPlanning` e percorsi/spedizioni; ognuno conserva la proprietà dei propri effetti reali. Le narrazioni formative possono leggere gli esiti ma non si attivano perché un titolo è stato mostrato.

## I. Separazione dei sistemi

Rimpiazzabili: titoli, testi, livelli di attenzione e condizioni di presentazione supportate. Da preservare: fonti dei dati reali, calcolo delle risorse/coorti/morale, regole di rischio o nutrizione, normalizzazione e salvataggi. Nessun duplicato di un motore numerico nel formato degli eventi.

## J. Specifica dichiarativa futura, non implementata

Record di tipo `signal`/ `season` con ID persistente, lettori verificati e template sicuro, condizione derivata da dati di gioco reali, rendering separato dal tick e dai comandi delle politiche. Controllare i binding tra titolo originale e patch specifiche/comuni, preservando le segnalazioni storiche del feed se esistenti.

## K. Prove di equivalenza — DA ESEGUIRE

Seasons prima/dopo ingresso Inverno, n.left=0/1/soglia+1, un campo con riserva protetta e uno senza, need nullo, tre campi fragili, testi senza previsioni false. Confrontare i casi su input JSON identici, sia prima/dopo render che dopo salva/ricarica. Ogni test deve verificare che le variabili di gioco e le coorti siano invariate dalla sola visualizzazione. **Eseguita solo lettura statica; nessun browser e nessun nuovo esecutore testati.**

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

### 29-politiche-interfaccia.js:242-274, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6

```javascript
 current(){
  const items=[];
  for(const f of this.food()){
   const region=displayName(f.region);
   const critical=f.hungry;
   const explanation=f.restricted?
    `A ${region} il cibo ordinario non copre la razione scelta e una parte del magazzino resta protetta. Puoi autorizzare un prelievo senza annullare la politica.`:
    `A ${region} le provviste utilizzabili coprono circa ${fmt(f.days,1)} albe al fabbisogno attuale, senza nuova produzione. Il cibo conservato in altri campi non arriva da solo.`;
   items.push({kind:'food',severity:critical?'critical':'attention',title:f.restricted?'Razioni ostacolate dalle riserve':f.hungry?'Razioni inferiori alla scelta del popolo':'Provviste ordinarie limitate',text:explanation});
  }
  for(const h of this.health()){
   const region=displayName(h.region),parts=[`${h.count} ${h.count===1?'persona ferita':'persone ferite'}`];
   if(h.grave)parts.push(`${h.grave} ${h.grave===1?'grave':'gravi'}`);
   const explanation=h.shortage?
    `A ${region}: ${parts.join(', ')}. Con le scorte attuali le piante medicinali non bastano per un trattamento completo. La guarigione naturale resta possibile.`:
    `A ${region}: ${parts.join(', ')}. È in vigore la politica «Cure per tutti»; l'assistenza dipende dalle scorte medicinali locali.`;
   items.push({kind:'population',severity:h.grave||h.shortage?'critical':'attention',title:h.shortage?'Rimedi insufficienti per i feriti':'Persone in convalescenza',text:explanation});
  }
  const m=this.morale();
  if(m.low){
   const seen=[m.hungry?'razioni insufficienti nell’ultima alba':'',m.deaths?'perdite legate alla fame o all’esposizione':''].filter(Boolean);
   items.push({kind:'morale',severity:S.morale<30?'critical':'attention',title:'Lo spirito della comunità è fragile',text:`La comunità appare ${moraleText().toLowerCase()}. ${seen.length?'Fra le condizioni registrate: '+seen.join(' e ')+'. ':''}Il Morale dipende anche dalle condizioni materiali; questo non equivale a una controversia sociale o a una ribellione.`});
  }
  for(const x of this.expedition()){
   const messages=[x.injured?`${x.injured} ${x.injured===1?'ferito':'feriti'}`:'',x.hunger?'privazioni alimentari':'',x.lowFood?'provviste scarse rispetto al viaggio previsto':''].filter(Boolean);
   items.push({kind:'expeditions',severity:x.hunger||x.lowFood?'critical':'attention',title:'Una spedizione richiede attenzione',text:`Il gruppo diretto a ${displayName(x.expedition.region)} segnala: ${messages.join(', ')}. Le condizioni della spedizione sono descritte nel suo resoconto.`});
  }
  for(const h of HuntingWatch.current())items.push({kind:'hunting',severity:h.severity,title:h.title,text:h.text,region:h.region});
  const seasonal=SeasonalPlanning.signal();if(seasonal)items.push(seasonal);
  return items.map(item=>UnifiedEvents.bulletin(item,NativeSlots.bulletin(item)));
 },
 summary(kind){return this.current().filter(x=>x.kind===kind);},
 byCategory(kind){return this.current().filter(x=>x.kind===kind).map(x=>this.signalBox(x)).join('');},
```
