# Scheda — Razioni ostacolate dalle riserve

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sui sorgenti main, 21 ottobre 2026. **Non testato nel Gioco, non certificato con salvataggi legacy o nuova architettura.** ID catalogo `fame-cibo-disponibile-ma-protetto`, categoria `signal`. Il contratto rappresenta un segnale/strato narrativo, NON una nuova meccanica di simulazione.

## A. Identità e proprietario effettivo

I proprietari sono `CommunitySignals`, `SeasonalPlanning` o il tick del Gioco, secondo il caso. Sorgenti primarie e linee sono incluse in Appendice A; la presentazione attraversa `NativeSlots` e `UnifiedEvents`, senza handler numerico delle scelte. Il catalogo non deve contenere JS eseguibile o mutare direttamente lo stato.

## B. Testo originale e varianti

Segnale: «A [regione] il cibo ordinario non copre la razione scelta e una parte del magazzino resta protetta. Puoi autorizzare un prelievo senza annullare la politica.» Nota periodica di allarme del tick descrive il campo, la policy delle riserve e invita alla gestione manuale di Scorte di cibo.

Le **stringhe originali integrali** (inclusi interpolate del mondo e messaggi alternativi) sono trascritte nella loro funzione JavaScript nell'Appendice A, che ha priorità rispetto alle etichette incomplete `{{originale}}` del catalogo. Non sostituire contesti differenti con un titolo generico.

## C. Condizioni di disponibilità, frequenza e precedenze

CommunitySignals.food() rileva per campo abitato StockEngine.held(r)>0 e ultimo civ.last.stockRestricted=true nello stesso giorno S.day, su fabbisogno reale, scorte ordinarie food-held, giorni di copertura e hungry/rationShortfall. Emissione dinamica del titolo «Razioni ostacolate dalle riserve» se f.restricted, con precedenza rispetto agli altri titoli della fame. In aggiunta nel tick esiste una **nota cronaca separata** «FAME: CIBO DISPONIBILE MA PROTETTO» quando lo stesso fatto è osservato, emessa non più spesso di ogni 12 albe per campo tramite S.stockAlerts.

## D. Destinatari, misure e contesti

I lettori usano regioni realmente abitate, dati dell'ultima alba quando richiesto, popolazione, lavoro/spedizioni e fondi realmente accessibili. La categoria non sposta risorse da una regione all'altra né anticipa una conoscenza non acquisita. Distinguere cronache feed periodiche da segnali UI ricalcolati a ogni vista.

## E. Scelte del giocatore

**Nessuna**: questo contratto è di segnalazione o testo di interfaccia. Le eventuali azioni sul pannello Politiche, scorte, cura, caccia o spedizioni sono normali controlli del Gioco e non alternative di un evento sociale. NativeSlotRegistry non deve attribuire pulsanti fittizi.

## F. Effetti reali e conseguenze indirette

Nessun prelievo automatico. StockEngine.held e free distinguono cibo posseduto da utilizzabile; scegliere nel pannello Scorte di cibo è una diversa azione consentita. La visualizzazione non libera protectedFood né aggiorna razionamenti.

## G. Persistenza e idempotenza

La segnalazione dinamica può non essere memorizzata autonomamente: deriva da S.regions/civ.last/S.expeditions/S.morale/S.metrics e dallo stato di fauna/caccia. Quando esiste una nota feed separata, quella è persistita in S.feed con giorno e titolo; le patch di testo non devono rigenerarla automaticamente. Salvataggi v1.61/v1.62 richiedono normalizzazione e verifica per i campi specifici. Non confondere la mancanza di un ledger dell'avviso con il fallimento della meccanica.

## H. Dipendenze e collegamenti

Questa scheda può utilizzare `StockEngine`, `RationPolicy`, `HealthEngine`, `CivEngine`, `ExperienceEngine`, `HuntingWatch`, `SeasonalPlanning` e percorsi/spedizioni; ognuno conserva la proprietà dei propri effetti reali. Le narrazioni formative possono leggere gli esiti ma non si attivano perché un titolo è stato mostrato.

## I. Separazione dei sistemi

Rimpiazzabili: titoli, testi, livelli di attenzione e condizioni di presentazione supportate. Da preservare: fonti dei dati reali, calcolo delle risorse/coorti/morale, regole di rischio o nutrizione, normalizzazione e salvataggi. Nessun duplicato di un motore numerico nel formato degli eventi.

## J. Specifica dichiarativa futura, non implementata

Record di tipo `signal`/ `season` con ID persistente, lettori verificati e template sicuro, condizione derivata da dati di gioco reali, rendering separato dal tick e dai comandi delle politiche. Controllare i binding tra titolo originale e patch specifiche/comuni, preservando le segnalazioni storiche del feed se esistenti.

## K. Prove di equivalenza — DA ESEGUIRE

Scorte fisiche presenti ma protette, salute e razioni effettive insufficienti, segnale vs nota ogni 12 giorni, caso senza protectedFood e con fame reale, nessun effetto su policy e coorti. Confrontare i casi su input JSON identici, sia prima/dopo render che dopo salva/ricarica. Ogni test deve verificare che le variabili di gioco e le coorti siano invariate dalla sola visualizzazione. **Eseguita solo lettura statica; nessun browser e nessun nuovo esecutore testati.**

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

### 37-impostazioni-interfaccia.js:43-50, blob 9cf9d0c1af95fec4f9bf49f62caa7738a868779b

```javascript
 S.morale=CivEngine.worldMorale();
 for(const r of Object.values(S.regions))if(r.pop>0&&r.civ?.last?.stockRestricted){
   if(!S.stockAlerts)S.stockAlerts={};
   const previous=Number(S.stockAlerts[r.id])||0;
   if(S.day-previous>=12||previous===0){S.stockAlerts[r.id]=S.day;
    note('avvisi','FAME: CIBO DISPONIBILE MA PROTETTO',`Gli abitanti di ${displayName(r.id)} non ricevono razioni sufficienti, benché esistano provviste riservate dalla consuetudine «${StockEngine.label(r.civ.last.stockPolicy)}». La popolazione riceve meno della razione stabilita. Apri «Scorte di cibo» per liberare una parte della riserva senza cambiare politica.`,r.id);}
  }
 if(severe&&S.day%12===0)note('avvisi','La fame si avvicina','In un campo mancano le provviste necessarie. Le attività vietate non vengono riattivate automaticamente.',null);
```
