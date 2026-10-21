# Scheda — La fame si avvicina / Provviste ordinarie limitate

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sui sorgenti main, 21 ottobre 2026. **Non testato nel Gioco, non certificato con salvataggi legacy o nuova architettura.** ID catalogo `la-fame-si-avvicina`, categoria `signal-multi`. Il contratto rappresenta un segnale/strato narrativo, NON una nuova meccanica di simulazione.

## A. Identità e proprietario effettivo

I proprietari sono `CommunitySignals`, `SeasonalPlanning` o il tick del Gioco, secondo il caso. Sorgenti primarie e linee sono incluse in Appendice A; la presentazione attraversa `NativeSlots` e `UnifiedEvents`, senza handler numerico delle scelte. Il catalogo non deve contenere JS eseguibile o mutare direttamente lo stato.

## B. Testo originale e varianti

Testo del segnale senza restrizioni: «A [regione] le provviste utilizzabili coprono circa [N] albe al fabbisogno attuale, senza nuova produzione. Il cibo conservato in altri campi non arriva da solo.» La nota del tick recita «In un campo mancano le provviste necessarie. Le attività vietate non vengono riattivate automaticamente.». Il catalogo signal-multi copre due titoli dinamici ma non possiede da solo la fonte del calcolo; NativeSlots.bulletin riconosce entrambi.

Le **stringhe originali integrali** (inclusi interpolate del mondo e messaggi alternativi) sono trascritte nella loro funzione JavaScript nell'Appendice A, che ha priorità rispetto alle etichette incomplete `{{originale}}` del catalogo. Non sostituire contesti differenti con un titolo generico.

## C. Condizioni di disponibilità, frequenza e precedenze

Famiglia di condizioni alimentari dinamiche. CommunitySignals.food() include un campo quando available/need < (catalogo evento la-fame-si-avvicina.nativeThreshold??3), con civ.last.lastAlba===S.day, oppure quando c.last.rationShortfall=true. In current(): se restricted titolo Razioni ostacolate dalle riserve, altrimenti se hungry «Razioni inferiori alla scelta del popolo», altrimenti «Provviste ordinarie limitate». A parte, il tick può emettere una nota «La fame si avvicina» ogni 12 giorni quando flag severe è vero.

## D. Destinatari, misure e contesti

I lettori usano regioni realmente abitate, dati dell'ultima alba quando richiesto, popolazione, lavoro/spedizioni e fondi realmente accessibili. La categoria non sposta risorse da una regione all'altra né anticipa una conoscenza non acquisita. Distinguere cronache feed periodiche da segnali UI ricalcolati a ogni vista.

## E. Scelte del giocatore

**Nessuna**: questo contratto è di segnalazione o testo di interfaccia. Le eventuali azioni sul pannello Politiche, scorte, cura, caccia o spedizioni sono normali controlli del Gioco e non alternative di un evento sociale. NativeSlotRegistry non deve attribuire pulsanti fittizi.

## F. Effetti reali e conseguenze indirette

Nessun aumento/consumo di cibo o riattivazione di attività; è un segnale sul piano di razioni e magazzini reali. Non deduplicare a forza segnali UI continui e note del feed periodiche: sono due comportamenti storici distinti.

## G. Persistenza e idempotenza

La segnalazione dinamica può non essere memorizzata autonomamente: deriva da S.regions/civ.last/S.expeditions/S.morale/S.metrics e dallo stato di fauna/caccia. Quando esiste una nota feed separata, quella è persistita in S.feed con giorno e titolo; le patch di testo non devono rigenerarla automaticamente. Salvataggi v1.61/v1.62 richiedono normalizzazione e verifica per i campi specifici. Non confondere la mancanza di un ledger dell'avviso con il fallimento della meccanica.

## H. Dipendenze e collegamenti

Questa scheda può utilizzare `StockEngine`, `RationPolicy`, `HealthEngine`, `CivEngine`, `ExperienceEngine`, `HuntingWatch`, `SeasonalPlanning` e percorsi/spedizioni; ognuno conserva la proprietà dei propri effetti reali. Le narrazioni formative possono leggere gli esiti ma non si attivano perché un titolo è stato mostrato.

## I. Separazione dei sistemi

Rimpiazzabili: titoli, testi, livelli di attenzione e condizioni di presentazione supportate. Da preservare: fonti dei dati reali, calcolo delle risorse/coorti/morale, regole di rischio o nutrizione, normalizzazione e salvataggi. Nessun duplicato di un motore numerico nel formato degli eventi.

## J. Specifica dichiarativa futura, non implementata

Record di tipo `signal`/ `season` con ID persistente, lettori verificati e template sicuro, condizione derivata da dati di gioco reali, rendering separato dal tick e dai comandi delle politiche. Controllare i binding tra titolo originale e patch specifiche/comuni, preservando le segnalazioni storiche del feed se esistenti.

## K. Prove di equivalenza — DA ESEGUIRE

Days < soglia, shortage con days>=soglia, famine protected vs non protetto, severità critica vs attenzione, variabilità regioni e note ogni 12 albe, nessuna direttiva riattivata. Confrontare i casi su input JSON identici, sia prima/dopo render che dopo salva/ricarica. Ogni test deve verificare che le variabili di gioco e le coorti siano invariate dalla sola visualizzazione. **Eseguita solo lettura statica; nessun browser e nessun nuovo esecutore testati.**

## Appendice A — estratti integrali originali delle funzioni rilevanti

### 29-politiche-interfaccia.js:192-203, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6

```javascript
 food(){
  const results=[];
  for(const r of this.camps()){
   const c=CivEngine.ensure(r),need=Math.max(0,CivEngine.ration(c));if(need<=0)continue;
   const food=Math.max(0,Number(r.food)||0);
   const protectedNow=StockEngine.held(r);
   const available=Math.max(0,food-protectedNow),days=available/need;
   const restricted=protectedNow>0&&c.last?.lastAlba===S.day&&!!c.last.stockRestricted;
   const hungry=c.last?.lastAlba===S.day&&!!c.last.rationShortfall;
   if((days<(S.unifiedCatalog?.events?.find(e=>e.id==='la-fame-si-avvicina')?.nativeThreshold??3)&&c.last?.lastAlba===S.day)||hungry)results.push({region:r.id,days,need,available,protectedNow,restricted,hungry,voluntary:!!c.last?.rationVoluntary});
  }
  return results;
```

### 29-politiche-interfaccia.js:242-251, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6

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
```

### 37-impostazioni-interfaccia.js:43-51, blob 9cf9d0c1af95fec4f9bf49f62caa7738a868779b

```javascript
 S.morale=CivEngine.worldMorale();
 for(const r of Object.values(S.regions))if(r.pop>0&&r.civ?.last?.stockRestricted){
   if(!S.stockAlerts)S.stockAlerts={};
   const previous=Number(S.stockAlerts[r.id])||0;
   if(S.day-previous>=12||previous===0){S.stockAlerts[r.id]=S.day;
    note('avvisi','FAME: CIBO DISPONIBILE MA PROTETTO',`Gli abitanti di ${displayName(r.id)} non ricevono razioni sufficienti, benché esistano provviste riservate dalla consuetudine «${StockEngine.label(r.civ.last.stockPolicy)}». La popolazione riceve meno della razione stabilita. Apri «Scorte di cibo» per liberare una parte della riserva senza cambiare politica.`,r.id);}
  }
 if(severe&&S.day%12===0)note('avvisi','La fame si avvicina','In un campo mancano le provviste necessarie. Le attività vietate non vengono riattivate automaticamente.',null);
 for(const e of [...S.expeditions]){const finished=processExpeditionDay(e);if(finished){resolveExpedition(e);S.expeditions=S.expeditions.filter(x=>x!==e);}}
```

### 23-registro-slot-nativi.js:68-78, blob db9e4c8c370ccee636dbdd3ece2cc21e355a23ed

```javascript
 bulletin(item){if(!item||typeof item.title!=='string')return item;
  for(const [id,d] of Object.entries(NativeSlotRegistry))if(d.kind==='signal'&&d.runtime===item.title){
   return this.commonSignal({...item,title:this.apply(id+'/title',item.title),text:this.apply(id+'/intro',item.text)});
  }
  if(['Provviste ordinarie limitate','Razioni inferiori alla scelta del popolo'].includes(item.title))
   return this.commonSignal({...item,text:this.apply('la-fame-si-avvicina/intro',item.text)});
  if(item.kind==='hunting'&&(item.title.startsWith('Nessuna preda trovata:')||item.title.startsWith('Nessuna cattura recente:')))
   return this.commonSignal({...item,text:this.apply('prede-non-trovate/intro',item.text)});
  return this.commonSignal(item);
 },
 commonSignal(item){return {...item,text:this.apply('situazioni-correnti-v1-41/intro',item.text)};
```
