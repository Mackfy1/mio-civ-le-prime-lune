# Manuale tecnico di ricostruzione — indice operativo

**Stato del manuale: CENSIMENTO DOCUMENTALE 43/43 COMPLETATO STATICAMENTE; CERTIFICAZIONE RUNTIME ED EVENTI EXTRA CATALOGO INCOMPLETI. NON AUTORIZZA rimozioni o migrazioni.** Snapshot tecnico: main di Mio Civ — Le Prime Lune, 21/10/2026; base Gioco v1.62.101, Atlante v5.64 adottati senza certificazione end-to-end. Documentazione sviluppata esclusivamente in feat/eventi-v2-documentazione-20261021, indipendente dalla PR #18.

## Fonti di autorità

1. Documentazione/STATO_PROGETTO.md (main): stato ufficiale, criticità già note.
2. Documentazione/ISTRUZIONI_IA.md, Documentazione/ARCHITETTURA.md, MANIFEST.json (main).
3. Modularizzazione/config/gioco.json: ordine sorgenti, base generata.
4. Modularizzazione/src/gioco/js/ (40 frammenti), Modularizzazione/src/gioco/dati/unifiedCatalogData.json (44 voci: 43 nativi e un laboratorio).
5. NativeSlotRegistry nel file 23-registro-slot-nativi.js, SocialEngine in 20-societa.js, native owner in 26-eventi-unificati.js, salvataggi in 28-stato-salvataggi.js.

Hash Git/blob verificati: catalogo aeae9813e9995df267f62c21f9fc8877dcea6951; registro slot db9e4c8c370ccee636dbdd3ece2cc21e355a23ed; SocialEngine 17f7d5817296a9304d531e6bb971e10de0093fb4. La documentazione deve essere riesaminata se cambia uno di questi file prima della ricostruzione.

## Risultato inventariale statico misurato

- unifiedCatalogData.json: **44 voci totali**, di cui **43 native-presentation** e **1 registry** con ID laboratorio-fuoco.
- NativeSlotRegistry: **43** chiavi. Corrispondenza biunivoca degli ID con le 43 voci native del catalogo: nessun mancante. INDICE_CENSIMENTO.md: **43** righe, anch'esse senza ID mancanti.
- La corrispondenza degli ID **NON prova** la copertura di tutte le narrazioni prodotte dal codice o la corretta esecuzione degli eventi. Per emissioni non coperte come unità autonome vedere RICOGNIZIONE_EXTRA_CATALOGO.md.
- I 43 comprendono **38 comportamenti ordinari** + **4 Origini** + **1 Tutorial**. Il contenuto non è omogeneo: decisioni, notifiche, cronache, report e automazioni sono contratti di visualizzazione/attivazione di natura differente.

## Schede già sviluppate: percorso cronologico e di dipendenza

- eventi/memoria-scorte.md — «La fame alle nostre spalle» (scelta preliminare, soglia alba 3).
- eventi/prima-voce.md — «La Prima Voce» (soglia alba 12).
- eventi/criteri-guide.md — «Il riconoscimento delle guide» (deciso immediatamente dopo la prima istituzione).
- origini/origine-esploratori.md, origine-mandrie.md, origine-nuove-terre.md, origine-oltre-orizzonte.md — quattro Origini, con il flusso di generazione mondo in ORIGINI_MECCANICHE_CONDIVISE.md.
- tutorial/tutorial-lavoro.md — tutorial in sei schermate, appendice con codice e narrazioni originali.
- Le quattro Origini e il Tutorial lavoro hanno ora schede individuali verificate staticamente; **restano 27 contratti senza scheda approfondita**. Lo stato preciso e gli ID sono in INDICE_CENSIMENTO.md. Non attribuire loro completezza a causa del registro.

I file delle schede adottano A–K: identità, testi, condizioni, destinatari, scelte, meccanica, persistenza, dipendenze, separazione evento/motore, specifica futura, test di equivalenza. Gli effetti indiretti devono arrivare alla scrittura dello stato, e i nomi delle variabili narrative non sostituiscono il testo originale. Dove non c'è una conferma sul codice o sul runtime, lo stato rimane aperto.

## Percorso di esecuzione condiviso verificato per i tre eventi documentati

1. Ogni alba passa per SocialEngine.tick() in 37-impostazioni-interfaccia.js:56, che imposta S.pending e chiama note('decisioni', ...).
2. pendingEventData() in 33-decisioni-eventi.js richiede SocialEngine.event(S.pending), quindi presenta tramite NativeNarratives, NativeSlots e UnifiedEvents.
3. modalEvent() rende title/text/choices; in seguito resolveEvent(i) passa al dispatcher.
4. UnifiedEventDispatcher.handlers.social invoca SocialEngine.resolve, con eventuali decorazioni narrative dell'esito, senza duplicazione delle conseguenze.
5. resolveEvent aggiorna la voce decisionale del feed, svuota S.pending, gestisce subito il legame prima-voce → criteri-guide oppure la schermata Politiche dopo memoria-scorte; save(true) serializza S.
6. Il caricamento passa per normalizeSave(), che ricostruisce i default sociali e quelli delle scorte.

Questa descrizione è **specifica ai percorsi effettivamente verificati**, non va automaticamente applicata a predatori, spedizioni o Origini senza percorrere i loro proprietari.

## Regole di futura ricostruzione, senza implementazione ora

- Non eliminare nessuna vecchia definizione finché non esistono scheda verificata + test riprodotti con stato equivalente + regressione legacy.
- Separare dati narrativi, trigger, scelte e collegamenti da meccaniche che restano in SocialEngine/StockEngine/SkillsEngine e nei motori esistenti.
- Non attribuire ai pacchetti narrativi la scrittura diretta di salute, popolazione, coorti, magazzino o nutrizione: identificare prima l'operazione nativa autorizzata.
- Conservare namespace degli ID legacy, S.pending, memoria/flag, Feed, normalizzazione, salvataggi, tutela dai doppi click e la precedenza dei motori.
- Avere parametri di attivazione configurabili **non significa** che il catalogo corrente già esegua eventi nativi dichiarativi; le schede descrivono le funzioni realmente chiamate oggi.
- Per test futuri registrare input (stato JSON e seed), scenario, scelta, output del vecchio motore, output del futuro, differenze chiave e salute dei dati al reload.

## Stato di qualità e limite per futura rimozione

**Verifica realmente eseguita:** ispezione statica file sorgenti ufficiali, confronto programmatico ID catalogo/registro/indice, tracciamento dei tre flussi; nessuna modifica del Gioco o Atlante. **Non eseguito:** esecuzione browser, gameplay con tutti i rami, test di coorti/vecchi save, passaggio da sistema nativo a nuovo. Il censimento **documentale dei 43 contratti** è completo: restano **non certificati** gli eventi al runtime, il comportamento di salvataggi legacy, le interazioni tra motori e il censimento esaustivo di emissioni extra catalogo. Il lavoro futuro deve proseguire sul repository e non sulla memoria di una chat.

## Documenti trasversali

- MATRICE_DIPENDENZE.md — owner, dati, legami e zone da verificare.
- MECCANICHE_CONDIVISE.md — proprietà che i motori, non la narrazione, devono conservare.
- CATALOGO_NARRATIVO_ORIGINALI.md — indice dei testi nativi realmente recuperati.
- MAPPA_CONDIZIONI_EFFETTI.md — soli eventi con trigger ed effetti verificati.
- REGISTRO_TEST_EQUIVALENZA.md — distinzione controlli statici eseguiti e test funzionali da eseguire.
- RICOGNIZIONE_EXTRA_CATALOGO.md — emissioni/casi aggiuntivi da indagare.

## Aggiornamento copertura documentale (21 ottobre 2026)

Il registro INDICE_CENSIMENTO.md attesta 16 schede individuali verificate solo tramite lettura del codice: **11 sociali**, **4 Origini**, **1 Tutorial**. Mancano **27 contratti**, oltre alla classificazione esaustiva di emissioni fuori catalogo. I test progettati non costituiscono test eseguiti e il manuale non è ancora completo. Per la ricostruzione futura la base è vincolata al commit storico main e ai blob SHA elencati in [SNAPSHOT_FONTI_ORIGINALI.md](SNAPSHOT_FONTI_ORIGINALI.md); non affidarsi a un main successivamente modificato.


## Conclusione del censimento statico 43/43

La directory [eventi](eventi/) contiene 38 schede, [origini](origini/) quattro e [tutorial](tutorial/) una. [INDICE_CENSIMENTO.md](INDICE_CENSIMENTO.md) collega ogni contratto censito alla scheda effettivamente presente.

**Esito di conservazione:** la branch contiene solo documenti, nessun modulo del Gioco/Atlante è stato riscritto. [SNAPSHOT_FONTI_ORIGINALI.md](SNAPSHOT_FONTI_ORIGINALI.md) individua un commit Git immutabile di main con 40 JS, dati e riferimenti ufficiali. I test di equivalenza sono **progettati ma non eseguiti**, come indicato nel [registro](REGISTRO_TEST_EQUIVALENZA.md).

**Difetti/mismatch storici da gestire esplicitamente nei test:** `peso-scelta` presenta candidati dinamici (potenzialmente fino a 15) ma il registro storico ne indica 4; la scelta del `campo-abbandonato` può avere 1 o 2 pulsanti; `StockEngine` usa giorni riserva configurabili mentre il testo originale del tutorial scorte espone valori hardcoded; una conseguenza di `peso-riforma` ha un segnaposto letterale non interpolato. Queste sono proprietà della versione originale, non correzioni già effettuate. Anche il rapporto di spedizione può avere zero superstiti e **nessun testimone**: non inventare resoconti.

La futura rimozione delle definizioni native richiede, oltre alla documentazione, un interprete alternativo funzionante, prove automatiche e riproduzioni in partita, test di salvataggi legacy e una migrazione reversibile. La documentazione non deve essere scambiata per la fase implementativa.
