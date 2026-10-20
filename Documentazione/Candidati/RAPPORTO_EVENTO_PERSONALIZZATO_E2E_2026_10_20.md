# Prova evento personalizzato end-to-end — 20 ottobre 2026

## Base esatta e integrità
- Base funzionale: PR #10, commit `0ec57d488b4951e530bd41e800bc77db77f06877`.
- Candidata del test: PR #11, `candidata/prova-evento-e2e-20261020`.
- Esecuzione riuscita su commit `ede0887b6def3ff05ee316b26c02d7c764fdb408`.
- Pipeline GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39500612131 — **SUCCESS**.
- Modificati soltanto un nuovo script di test `Modularizzazione/tools/test_evento_end_to_end.py` e il workflow di CI. Nessun modulo del motore, HTML di distribuzione, JSON canonico o meccanica modificata. `main` intatta.

## Scenario verificato
Evento creato mediante i controlli DOM dell'editor unico dell'Atlante:
- ID `evento-atlante-1`, titolo «La scelta del focolare».
- Narrazione personalizzata.
- Condizioni: `day.gte = 2` e `population.gte = 20`.
- Attivazione predefinita: una sola volta, probabilità 100%.
- Due scelte: «Custodire le scorte» e «Rinunciare per oggi».
- Prima scelta: `stock.food.delta +5` nel campo principale e `morale.delta +1`.

Il test è eseguito in Chromium headless offline con copie temporanee dei due HTML autonomi. Cattura il `Blob` effettivamente prodotto dal pulsante di esportazione dell'Atlante, ne ricava il JSON, lo reimporta tramite il gestore dell'Atlante, modifica il titolo e ricattura il JSON revisionato. I file JSON sono poi forniti come `File` all'effettivo gestore di importazione del Gioco, con conferma automatizzata. Non si inseriscono effetti con esecuzione di codice da JSON.

## PASS verificati (34)
**Atlante (7):** creazione, modifica, salvataggio browser, esportazione, reimportazione, revisione, riesportazione.

**Gioco (27):** stato iniziale; campo import-file; importazione; sospensione iniziale; nativo preservato; nessuna attivazione da disabilitato; pulsante attivazione; attivazione; condizioni non soddisfatte prima dell'alba 2; attivazione durante `tick()`; visualizzazione evento e scelte; pulsante scelta; risoluzione; effetto sul cibo; effetto sul morale; un solo record nel ledger; rigetto doppia risoluzione; nessun doppio effetto; scrittura salvataggio; ripristino con `load()`; aggiornamento titolo al reimport; ledger preservato; sospensione al reimport; rifiuto operazione illegale; riattivazione; limite una tantum verificato; persistenza revisione dopo `load()`.

La CI ha superato anche build riproducibile, parser statici, smoke offline e sonde browser preesistenti.

## Limiti dichiarati
- La scelta viene cliccata nel DOM reale del Gioco, ma il caricamento file è automatizzato con un oggetto `File` passato all'handler: non viene pilotata la finestra nativa del sistema operativo.
- Il salvataggio è ripristinato usando la normale funzione `load()`, non tramite riavvio manuale di Chromium o apertura su un altro computer.
- Un solo evento con condizioni di tempo/popolazione e azioni cibo/morale: non è un collaudo esaustivo di tutte le operazioni disponibili, né di tutti i seed, origini o rami.
- La prova non include autenticati vecchi salvataggi personali, né migrazione di progetti Atlante storici esterni.
- Rimangono da risolvere la semplificazione dei comandi ridondanti ancora presenti nell'Atlante e il disallineamento individuato tra validatori Atlante/Gioco per alcune conseguenze legate alle specie.
- Il limite di 95 eventi nuovi e il limite di file JSON da 400 KB restano invariati.

## Conclusione
Il percorso di creazione di **un evento nuovo e giocabile** è dimostrato in Chromium sulla candidata, con applicazione e persistenza reale degli effetti e assenza di duplicazioni nel caso verificato. Questo NON certifica l'Atlante complessivamente, né autorizza a promuovere la PR #11 o la PR #10 su `main`. La PR #11 deve restare candidata di test finché il progetto non supera anche le verifiche di compatibilità e l'audit finale dell'interfaccia.
