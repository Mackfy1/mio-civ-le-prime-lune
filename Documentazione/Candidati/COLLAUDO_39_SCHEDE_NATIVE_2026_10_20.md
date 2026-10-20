# Collaudo integrato 39 schede native (origini escluse) — 20 ottobre 2026

## Scopo e base
Candidata `candidata/collaudo-39-eventi-20261020`, derivata dal commit `8176747a8c8ef48e5ab52e96266af7fc686f5744` della candidata che include catalogo canonico condiviso, 11 sociali, 3 predatori, 5 spedizioni, 13 ritorno/origini/soglie e 11 narrazioni residue. Le quattro origini NON sono oggetto del collaudo.

## Prove nuove
- **Atlante, 39/39**: enumerazione degli eventi `native-presentation` escluso `kind=origin`, apertura con `AtlasBridge519.openNative`, presenza di controlli dell'editor in Chromium. PASS.
- **Gioco, 39/39**: una copia completa del catalogo installato viene modificata assegnando a ciascuna delle 39 schede titoli e testi individuali, validata con `UnifiedCatalog44.clean`, installata con `UnifiedCatalog44.install`, serializzata nel salvataggio browser `miociv-v162-unified-pilot-local` e verificata dopo `load()`. PASS.
- **Origini preservate**: le quattro definizioni native origin nel catalogo vengono confrontate col contenuto originale prima e dopo installazione e ricaricamento. PASS.
- **Regressioni**: suite preesistente continua a coprire effetti non-default di 11 sociali, rischio predatori, ritardi spedizioni, scelta di riforma, ritorno 0/70%, 8 soglie e lettura di ambienti; smoke offline, parsing, dipendenze e build riproducibile. PASS.

## Evidenze
GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39495205786
Sonde `collaudo_39_catalog_roundtrip_save_load` e `collaudo_39_editor_individuali`: entrambe PASS su Chromium.

## Risultato e limiti
I controlli dimostrano coerenza delle 39 definizioni tra Atlante e Gioco, validazione, persistenza e ripristino di un catalogo modificato; non dimostrano ancora tutti i passaggi reali del file esportato dall'Atlante e selezionato nella finestra importazione del Gioco. La suite sui salvataggi legacy verifica un percorso di compatibilità sintetico, non un repertorio di vecchie partite realmente archiviate. Non sono state simulate tutte le combinazioni di scelte, in tutte le regioni, per tutti i seed e le fasi temporali; la fase di certificazione completa richiede fixtures end-to-end più estese.

**Esito:** PASS per i test effettuati; candidato NON promosso su `main` perché non certificato globalmente. Le due versioni restano HTML autonomi ricostruibili dal codice modulare e da una sola fonte canonica; nessun effetto è generato da JSON narrativo.
