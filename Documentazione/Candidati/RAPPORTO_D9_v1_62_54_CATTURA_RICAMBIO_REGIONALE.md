# Mio Civ — Rapporto D9 — v1.62.54 (20 ottobre 2026)

**Stato:** CANDIDATA, NON APPROVATA. Non promuovere a versione ufficiale.

## Provenienza verificata
- Repository: `Mackfy1/mio-civ-le-prime-lune`, `main`.
- Ufficiali invariati: gioco **v1.61**, Atlante **v3.1** (vedi `Documentazione/STATO_PROGETTO.md` e `MANIFEST.json`).
- Base di modifica: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_53_Correzioni_Ricambio_Salvataggi_CANDIDATO.html`; Git blob **`e6a692ef905458d2dfb56a7410e5dfe52bc7fa11`**.
- File integrale prodotto: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_54_Cattura_Ricambio_Regionale_CANDIDATO.html`.
- Commit HTML: **`5d352926bc0681cf74a577d2319e61db2b1c4a17`**.
- Git blob del file pubblicato, letto nuovamente: **`58b29166debc716efc32a9443c1504a8ddae89f5`**, 1.506.672 caratteri UTF-8/JS string (non misura in byte).
- Nessuna sovrascrittura di HTML ufficiali, `STATO_PROGETTO.md` o `MANIFEST.json`.

## Difetti confermati nella v1.62.53
1. Una cattura riuscita chiamava `LivestockEngine.herd(c,name)`, metodo **assente**: eccezione JavaScript dopo aver già sottratto gli animali dalla fauna selvatica.
2. `CaptureEngine.available` e `attempt` si basavano sullo sblocco generale dell'allevamento, senza esigere `domestication.species[name].unlocked`.
3. La conoscenza condivisa della specie veniva incrementata **a ogni chiamata regionale** a `SpeciesExperience.care`, mentre la pratica zootecnica era già aggregata per specie.
4. Il denominatore delle nascite controllate comprendeva solo le mandrie attivamente curate: ignorare una mandria della stessa specie non curata poteva accelerare artificialmente il ricambio normalizzato.
5. Il picco storico di mandria non veniva aggiornato dopo il ciclo delle specie con quota alimentare animale; i conteggi delle mandrie non filtravano `Infinity`.

## Correzioni reali nella v1.62.54
- `LivestockEngine.normalize`: sanitizzazione finita di conteggi e massimi storici.
- `LivestockEngine.herd`: aggiunto accessor sicuro per creare una mandria valida **prima** di sottrarre fauna.
- `CaptureEngine.available/attempt`: sblocco individuale obbligatorio, verifica anche nell'azione; in caso di successo conserva il totale fauna selvatica + mandria, aggiorna `historicMax` e usa `grazing` invece del campo inefficace `pasture`.
- `LivestockEngine.afterHumans`: aggiorna `historicMax` per ogni specie; conteggia nel denominatore anche le mandrie vive **senza** cura; attribuisce nascite controllate soltanto con cura e copertura di contenimento positive.
- `DomesticationProgressA.observeBirths`: scarta campioni non finiti.
- `SpeciesExperience.beginBreedingDay/care/finishBreedingDay`: accumula un solo guadagno giornaliero di conoscenza per specie (massimo regionale), analogo alla pratica condivisa; mantiene la progressione/decadimento della competenza presenti in v1.62.53.
- `seedHerdDebug` (interfaccia laboratorio): dichiara esplicitamente lo sblocco sperimentale della Mucca per evitare che il test tecnico aggiri silenziosamente lo stato per specie.
- Nessun cambio di chiavi dei salvataggi, schemi narrativi o ID Atlante.

## Verifiche effettivamente eseguite in questa chat

### Statiche sul file completo
- HTML integrale v1.62.54 recuperato dopo la pubblicazione su GitHub, SHA confrontato.
- Parsing tramite `new Function` dello **script applicativo integrale** (1 script JS, ~1,43 milioni di caratteri): **PASS**.
- Parsing dei **3 script JSON incorporati**: **PASS**.
- Le modifiche sono 14 sostituzioni mirate rispetto alla v1.62.53, senza riscrittura degli altri motori.

### Test dinamici isolati: funzioni originali della candidata con dipendenze regionali simulate
- Modello fauna: **23/23 specie** presenti.
- `LivestockEngine.prepare/beforeHumans/afterHumans`: un ciclo iniziale per ognuna delle 23 specie, con verifica valori finiti e non negativi: **PASS 23/23**.
- `CaptureEngine`: specie bloccata nascosta, rifiuto senza sottrazione di fauna, specie sbloccata disponibile, cattura riuscita con totale fauna+mandria conservato: **PASS**.
- `SpeciesExperience`: una pratica in una regione versus due pratiche identiche in regioni diverse: nessuna duplicazione di conoscenza o competenza: **PASS**.
- `DomesticationProgressA`: due mandrie equivalenti a una mandria aggregata; mandria non curata inclusa nel denominatore; azzeramento credito pendente dopo estinzione: **PASS**.
- Conteggi `Infinity` sanificati da `LivestockEngine.normalize`: **PASS**.
- Round-trip `JSON.stringify/parse` del registro di specie, poi normalizzazione reale di `DomesticationProgressA` e `SpeciesExperience`: **PASS**.
- `load` con `localStorage` simulato e migrazione normalizzata fittizia: recupero chiave storica, precedenza salvataggio candidato, fallback da JSON candidato corrotto, assenza di salvataggi, scrittura soltanto della chiave candidata: **PASS 5/5**. Questo NON è una prova di `normalizeSave` integrale.

### Stress dinamico isolato
**25.185 cicli giornalieri**: 23 specie × 365 giorni × 3 scenari (cura e contenimento; nessun allevatore; cura ma nessun contenimento).
- Funzioni reali `prepare`, `beforeHumans`, `afterHumans`, `beginDay/finishDay` e competenza giornaliera: **PASS**.
- **50.370 controlli di conservazione**: consistenza numerica fra animali iniziali, nascite, mortalità, fame e fughe; animali fuggiti accreditati alla fauna selvatica: **PASS**.
- Nessun `NaN`, `Infinity` o conteggio negativo nelle grandezze controllate.
- Senza cura o senza contenimento, nessuna nascita accreditata come controllata: **PASS**.
- Si tratta di prove **isolate con dipendenze simulative**, NON di 365 albe dell'HTML eseguite in Chromium.

### Prove supplementari eseguite dopo la prima pubblicazione del rapporto
- **Mandria inizialmente inesistente:** cattura reale della funzione `CaptureEngine.attempt` con 15 Mucche selvatiche e nessuna mandria: 3 animali trasferiti, fauna 15 → 12, mandria 0 → 3, `historicMax=3`: **PASS**. Questa prova copre il difetto originario del metodo `herd` mancante.
- **Migrazione parziale da stato storico:** `SpeciesExperience.normalize` + `DomesticationProgressA.normalize` reali: 23 registri ricostruiti, Mucca già allevata sbloccata, Cavallo non sbloccato, competenza storica Mucca 11 preservata, sole tracce del Cammello non scambiate per competenza: **PASS** (isolato, non è un file v1.61 autentico).
- **Nuova partita (registro isolato):** `DomesticationProgressA.initial` genera 23 specie tutte bloccate con progresso zero: **PASS**.
- **Competenza e inattività (metodi reali):** Mucca 30 → 30,007 dopo giorno di cura effettiva; 30,007 → 30,00639986 dopo giorno senza pratica: **PASS**, prova di direzione e non allineamento numerico certificato al VBA.

## Mancanti / limiti che vietano la promozione
1. **Chromium UI completo:** non eseguito in questa sessione: benché Chromium sia installato, il grande HTML del repository GitHub privato è stato accessibile via connettore GitHub ma non come file locale nel runtime browser. Non equiparare i test isolati a una partita effettiva.
2. **Salvataggi storici reali e import/export da UI:** ancora da provare su esemplari originali; i cinque test del caricatore sono con dipendenze simulate.
3. **Originali VBA:** i dieci moduli `.bas` dell'altra chat non sono presenti tra gli allegati di questa sessione né recuperati dal repository; pertanto la corrispondenza numerica esatta con `modSimulazione.bas` e `modAllevamento.bas` NON è stata ricontrollata oggi. Nessuna nuova formula biologica inventata.
4. **Eventi di sblocco per le 23 specie:** la candidata mantiene i registri per specie ma non implementa ancora l'intera catena narrativa di sblocco prevista. Il laboratorio tecnico può solo creare uno sblocco sperimentale per la Mucca; i veri ID/scelte Atlante devono essere verificati prima di aggiungere eventi.
5. **Pratica su animali selvatici:** non ancora integrata nel ciclo lavoro reale secondo il VBA; non attribuire pratica per una semplice pianificazione.
6. **Progressione domesticazione:** formula v1.62.50 ancora PROVVISORIA, non comprovata biologicamente e non verificata 1:1 col VBA. `controlledGenerations` misura ricambio equivalente gestionale, NON generazioni genealogiche.
7. **Regressione completa:** non ancora verificati tramite UI: decisioni native, coorti per sesso/età, alimentazione/precedenza cacciatori, società, Atlante v3.1 ed esportazioni.
8. **Percorsi specie biologicamente difficili:** l'addomesticabilità è preservata quale unico parametro biologico di domesticazione; bilanciamento di tutte le vie narrative da verificare separatamente.

## Decisione
**Correzioni D9 completate e candidata pubblicata; sistema allevamento NON ancora approvabile come completo.**
Conservare v1.62.53 come base di rollback. Non toccare lo stato ufficiale v1.61 fino a test integrati, controllo VBA originale e verifica del percorso narrativo per specie.

## Link
- [HTML candidato v1.62.54](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/main/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_54_Cattura_Ricambio_Regionale_CANDIDATO.html)


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_53_Correzioni_Ricambio_Salvataggi_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_53_Correzioni_Ricambio_Salvataggi_CANDIDATO.html)
