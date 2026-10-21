# Scheda — Lo spirito della comunità è fragile

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sui sorgenti main, 21 ottobre 2026. **Non testato nel Gioco, non certificato con salvataggi legacy o nuova architettura.** ID catalogo `morale-fragile`, categoria `signal`. Il contratto rappresenta un segnale/strato narrativo, NON una nuova meccanica di simulazione.

## A. Identità e proprietario effettivo

I proprietari sono `CommunitySignals`, `SeasonalPlanning` o il tick del Gioco, secondo il caso. Sorgenti primarie e linee sono incluse in Appendice A; la presentazione attraversa `NativeSlots` e `UnifiedEvents`, senza handler numerico delle scelte. Il catalogo non deve contenere JS eseguibile o mutare direttamente lo stato.

## B. Testo originale e varianti

Titolo originale «Lo spirito della comunità è fragile». Narrazione da moraleText() (Fiduciosa, Preoccupata, Scoraggiata ecc.) con condizioni realmente osservate («razioni insufficienti nell’ultima alba», «perdite legate alla fame o all’esposizione») e chiusura: «Il Morale dipende anche dalle condizioni materiali; questo non equivale a una controversia sociale o a una ribellione.»

Le **stringhe originali integrali** (inclusi interpolate del mondo e messaggi alternativi) sono trascritte nella loro funzione JavaScript nell'Appendice A, che ha priorità rispetto alle etichette incomplete `{{originale}}` del catalogo. Non sostituire contesti differenti con un titolo generico.

## C. Condizioni di disponibilità, frequenza e precedenze

CommunitySignals.morale() richiede S.morale < (catalogo evento morale-fragile.nativeThreshold ??43), con valore configurabile 0..100; calcola fame e decessi recenti solo dai campi la cui civ.last.lastAlba===S.day. S.morale<30 genera severità critical, altrimenti attention. Il testo descrive dati ma non è prova di una rivolta.

## D. Destinatari, misure e contesti

I lettori usano regioni realmente abitate, dati dell'ultima alba quando richiesto, popolazione, lavoro/spedizioni e fondi realmente accessibili. La categoria non sposta risorse da una regione all'altra né anticipa una conoscenza non acquisita. Distinguere cronache feed periodiche da segnali UI ricalcolati a ogni vista.

## E. Scelte del giocatore

**Nessuna**: questo contratto è di segnalazione o testo di interfaccia. Le eventuali azioni sul pannello Politiche, scorte, cura, caccia o spedizioni sono normali controlli del Gioco e non alternative di un evento sociale. NativeSlotRegistry non deve attribuire pulsanti fittizi.

## F. Effetti reali e conseguenze indirette

Nessuna modifica al morale nel segnale. Il valore morale viene dai motori di vita quotidiana; CommunitySignals.moraleFactors() descrive razioni, ripari, perdite e risorse. Non genera disordini, rivendicazioni o eventi sociali inesistenti.

## G. Persistenza e idempotenza

La segnalazione dinamica può non essere memorizzata autonomamente: deriva da S.regions/civ.last/S.expeditions/S.morale/S.metrics e dallo stato di fauna/caccia. Quando esiste una nota feed separata, quella è persistita in S.feed con giorno e titolo; le patch di testo non devono rigenerarla automaticamente. Salvataggi v1.61/v1.62 richiedono normalizzazione e verifica per i campi specifici. Non confondere la mancanza di un ledger dell'avviso con il fallimento della meccanica.

## H. Dipendenze e collegamenti

Questa scheda può utilizzare `StockEngine`, `RationPolicy`, `HealthEngine`, `CivEngine`, `ExperienceEngine`, `HuntingWatch`, `SeasonalPlanning` e percorsi/spedizioni; ognuno conserva la proprietà dei propri effetti reali. Le narrazioni formative possono leggere gli esiti ma non si attivano perché un titolo è stato mostrato.

## I. Separazione dei sistemi

Rimpiazzabili: titoli, testi, livelli di attenzione e condizioni di presentazione supportate. Da preservare: fonti dei dati reali, calcolo delle risorse/coorti/morale, regole di rischio o nutrizione, normalizzazione e salvataggi. Nessun duplicato di un motore numerico nel formato degli eventi.

## J. Specifica dichiarativa futura, non implementata

Record di tipo `signal`/ `season` con ID persistente, lettori verificati e template sicuro, condizione derivata da dati di gioco reali, rendering separato dal tick e dai comandi delle politiche. Controllare i binding tra titolo originale e patch specifiche/comuni, preservando le segnalazioni storiche del feed se esistenti.

## K. Prove di equivalenza — DA ESEGUIRE

Morale sopra/sotto soglia personalizzata e 30, scarsità osservata/non osservata, decessi effettivi, più campi, nessuna variazione di morale per ripetute render. Confrontare i casi su input JSON identici, sia prima/dopo render che dopo salva/ricarica. Ogni test deve verificare che le variabili di gioco e le coorti siano invariate dalla sola visualizzazione. **Eseguita solo lettura statica; nessun browser e nessun nuovo esecutore testati.**

## Appendice A — estratti integrali originali delle funzioni rilevanti

### 29-politiche-interfaccia.js:205-234, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6

```javascript
 morale(){
  const low=Number(S.morale)<(S.unifiedCatalog?.events?.find(e=>e.id==='morale-fragile')?.nativeThreshold??43);
  const camps=this.camps().filter(r=>r.civ?.last?.lastAlba===S.day);
  const hungry=camps.filter(r=>!!r.civ.last.rationShortfall);
  const deaths=camps.reduce((n,r)=>n+Math.max(0,Number(r.civ.last.hungerDeaths)||0)+Math.max(0,Number(r.civ.last.exposureDeaths)||0),0);
  return {low,hungry:hungry.length,deaths};
 },
 moraleFactors(){
  const rows=[];
  for(const r of this.camps()){
   const c=CivEngine.ensure(r),last=c.last||{};
   const observations=[];
   if(last.lastAlba===S.day){
    if(last.rationShortfall)observations.push('razioni ricevute inferiori a quelle stabilite');else if(last.rationVoluntary)observations.push('razionamento volontario');
    if(Number(last.housingCoverage)<.5)observations.push('ripari insufficienti');
    else if(Number(last.housingCoverage)<1)observations.push('ripari parziali');
    const deaths=(Number(last.hungerDeaths)||0)+(Number(last.exposureDeaths)||0);
    if(deaths>0)observations.push(`${deaths} ${deaths===1?'perdita':'perdite'} legate alla fame o all’esposizione nell’ultima alba`);
   }
   const need=CivEngine.ration(c),accessible=need>0?StockEngine.free(r):null;
   if(need>0&&accessible/need<3&&!observations.some(x=>x.includes('razioni')))observations.push('scorte alimentari ordinarie limitate');
   rows.push({region:r.id,morale:Number(c.morale)||0,observations});
  }
  return rows;
 },
 moraleFactorsHtml(){
  const rows=this.moraleFactors();
  if(!rows.length)return '';
  return `<div class="region-block"><h3>Condizioni che influenzano lo spirito del popolo</h3><p class="option-desc">Razioni, disponibilità delle scorte, ripari e perdite contribuiscono al Morale. Questi sono fatti attuali registrati, non un elenco inventato di contestazioni.</p>${rows.map(r=>`<div class="region-data"><span>${esc(displayName(r.region))}</span><strong>${esc(r.observations.join(' · ')||'Nessuna criticità materiale recente evidenziata')}</strong></div>`).join('')}<p class="option-desc">Il Morale risponde gradualmente alle condizioni di vita e può risentire anche di avvenimenti precedenti; l’assenza di problemi nell’ultima alba non significa che sia già tornato alto.</p></div>`;
 },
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
