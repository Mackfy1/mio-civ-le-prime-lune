# Rimozione eventi predefiniti — branch sperimentale NON PRONTA

Data: 2026-10-21. Origine: main, sorgenti modulari ufficiali v1.62.101 Gioco / v5.64 Atlante. NON promuovere né distribuire gli HTML della branch fino al completamento e ai test.

## Modifiche effettivamente eseguite

- `Modularizzazione/src/gioco/dati/unifiedCatalogData.json`: rimossi i 43 record `native-presentation`; conservato il solo record di laboratorio `laboratorio-fuoco`.
- `Modularizzazione/src/atlante/dati/unifiedCatalogData.json`: rimossi i 43 record `native-presentation`; conservati due record di laboratorio (non eventi nativi).
- `Modularizzazione/src/atlante/dati/atlasData.json`: rimossi i 43 eventi storici dall'array `events` e i 26 `links` correlati. Conservati 84 parametri, 14 azioni e 24 meccaniche.

## Lavori NON eseguiti: blocchi critici

- Il `UnifiedCatalogRules44.clean` del Gioco continua a richiedere almeno 5 record e una baseline nativa 5..43, quindi il catalogo vuoto *non è ancora compatibile con l'inizializzazione*. Va riprogettato, non mascherato.
- `UnifiedEvents` e l'editor pilota V4 mantengono cinque vecchi contratti `native-presentation`, inclusi riferimenti all'elemento 0 di un array non vuoto. Non rimuovere i cinque JSON senza adeguare i consumatori.
- `NativeSlotRegistry`, `NativeSlots`, `NativeNarratives`, `NativeContracts53`, `UnifiedEventDispatcher`, le presentazioni e i generatori di `S.pending` sono ancora presenti. Gli eventi narrativi/decisionali possono ancora attivarsi dai motori indipendentemente dal catalogo.
- SocialEngine, StockEngine, PredatorIncidentEngine, ExpeditionEngine, OriginEngine, WorkTutorial, le cronache e i segnali non sono stati separati dai vecchi attivatori. Rimuovere solamente `modalEvent` bloccherebbe potenzialmente l'avanzamento.
- Vecchi salvataggi con `S.pending`, `S.unifiedCatalog`, slot, patch e ledger devono essere migrati senza perdere lo stato della simulazione.
- Nessun HTML rigenerato; build/sonde browser, avanzamento della partita e test di vecchi salvataggi NON eseguiti.

## Decisione di sicurezza

La branch è un lavoro parziale che mostra l'effettiva eliminazione dei dati predefiniti, ma **NON è funzionante né pronta al merge**. La branch main resta intatta. Non considerare queste modifiche sufficienti a eliminare gli eventi dal runtime: completare i consumatori dei dati, gli attivatori e i test prima di distribuire.

Archivio delle 43 schede: branch `feat/eventi-v2-documentazione-20261021`, cartella `Documentazione/EventiV2/`.

## Ripresa: correzioni ulteriori

- Rimossi i vincoli minimi di cinque eventi e di cinque baseline native in `25-validatore-catalogo.js`.
- Eliminata la baseline nativa dei cinque pilota da `UnifiedCatalog44` in `26-eventi-unificati.js`.
- Svuotati i pacchetti pilota `gioco/dati/unifiedEventsData.json` e `atlante/dati/unifiedV4Data.json`.
- Adeguato `atlante/js/02-eventi-unificati-editor.js` per non accedere a `events[0].id` né ai dettagli di un evento mancante in caso di array vuoto.

**Ancora non risolto:** gli altri consumatori dell'Atlante e i generatori `S.pending` interni ai motori. Nessun build/test gameplay eseguito; una branch che compila non implica correttezza della simulazione. Questo aggiornamento non cambia lo stato WIP.
