# Audit architetturale — Fase 5 modulare, 2 novembre 2026

**Ramo:** `candidate/modularizzazione-fase5-20261102` — nessuna modifica a `main`.

## Verifiche eseguite da GitHub Actions

- Sorgenti ordinati: **282 frammenti** da `ModularizzazioneFase5/manifest.json`.
- Ricostruzione HTML `--strict-baseline --check`: **PASS**.
- SHA-256: `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`, 3.072.645 byte, identico alla Fase 5 ufficiale.
- Test modifica minima su copia temporanea: **PASS**, il controllo strict rifiuta il cambiamento.
- Controllo di sintassi con Node.js dei **10 script applicativi** ricostruiti (shell + template Gioco/Atlante): **PASS**.
- Analisi euristica dei riferimenti fra frammenti: **1.627 relazioni potenziali**. Non sono errori, né dipendenze provate una a una; il conteggio include riferimenti lessicali e potrebbe comprendere falsi positivi. Artefatto `audit-dipendenze-fase5`, run `41516463013`.

## Valutazione

La **scomposizione senza perdita e la sua compilazione sono certificate** dai controlli elencati. **Non è certificata una vera architettura modulare con API e dipendenze isolate.** Molti frammenti JavaScript condividono scope, variabili globali e ordine di esecuzione, quindi rinominare o riordinare le parti può produrre regressioni anche se il compilatore genera un HTML valido.

La build è ancora basata su frammenti classici `.jsfrag`, non ES modules. Il test di mutazione attuale cambia un segmento di shell ed è utile per verificare la pipeline, ma **non prova** che una modifica reale a un motore sia isolata. La firma SHA identica prova la fedeltà del codice, non la correttezza di ciascuna simulazione né di salvataggi/importazioni fra versioni.

## Decisione di rilascio

**NON promuovere a `main` come nuova fonte tecnica ufficiale.** Questa candidata è una baseline di sorgenti riproducibile e adatta a un lavoro ulteriore, non ancora a manutenzione indipendente dei motori.

Per completare il passaggio:

1. Documentare interfacce e proprietari dello stato nei sistemi critici (CivEngine, TechnologyEngine, EventAdapter, ProjectCenter, FoodDistributionEngine, SocialEngine).
2. Aggiungere test di modifica reale di un motore e verifiche di import/export e salvataggi su build generata.
3. Aggiungere test regressivi su gameplay e prove sospese eseguibili in CI; distinguere ambienti browser bloccati da difetti di gioco.
4. Solo dopo revisione e verifiche verdi, proporre PR su `main` e aggiornare `MANIFEST.json`, `STATO_PROGETTO.md` e le istruzioni ufficiali. Conservare l'HTML Fase 5 immutato come riferimento.

Workflow di verifica: `.github/workflows/verifica-fase5-modulare.yml`. Script: `ModularizzazioneFase5/tools/audit_dipendenze.py`.

## Audit dei sei contratti e test dinamici — aggiornamento del 2 novembre 2026

- Documentazione dei sistemi e delle API effettive pubblicata in `Documentazione/Candidati/CONTRATTI_SEI_MOTORI_FASE5_2026-11-02.md` (lettura delle sei sorgenti `055`, `073`, `087`, `126`, `128`, `198`).
- Nuovo test isolato `ModularizzazioneFase5/tools/test_contratti_motori.cjs`: **PASS** in GitHub Actions; verifica su codice originale `TechnologyEngine` la disponibilità delle sperimentazioni, autorizzazioni, limiti di quota artigianale, consumi reali, blocco senza risorse e scoperta unica. Su `FoodDistributionEngine` verifica quantità distribuite, priorità giovanile e conservazione del cibo. **Non copre** il percorso end-to-end né i contratti dinamici degli altri quattro motori.
- `ModularizzazioneFase5/tools/test_build_pipeline.py` è stato potenziato: la modifica temporanea ora agisce sul frammento reale `055-technologyengine.jsfrag`, non sulla shell. La CI conferma che la modifica produce un nuovo HTML, viene rifiutata da `--strict-baseline`, ed è assente nella baseline. **PASS**.
- Run GitHub Actions di riferimento `41517175932`: **SUCCESS**; compilazione byte-identica a `main`, controllo sintassi, audit dipendenze, test reali dei due motori e mutazione sorgente tecnologico tutti superati.
- La segnalazione delle 1.627 relazioni tra frammenti rimane **indicativa**: comprende possibili riferimenti lessicali e non dimostra API isolate.

**Decisione invariata:** non eseguire merge e non modificare `main` finché non sono coperte le integrazioni `CivEngine`/`SocialEngine`/`EventAdapter`/`ProjectCenter`, sospensioni e persistenza con test di regressione su build reale. Non cambiare lo scope dei motori per ottenere una modularità soltanto nominale.

## Aggiornamento finale del collaudo browser reale (2 novembre 2026)

I limiti funzionali precedenti su **persistenza nativa, `EventLab.commit` reale e sincronizzazione Atlante–Gioco con prova sospesa** sono stati superati **nel perimetro della fixture controllata**. La suite ora avvia Chromium su HTTP reale con localStorage nativo, chiude il browser, lo riapre con lo stesso profilo, verifica il contratto protetto della prova e il testo editoriale, riprende la prova usando il commit originale e sincronizza l'Atlante **senza duplicare risultato o ledger**.

Riferimento obbligatorio: `Documentazione/Candidati/CERTIFICAZIONE_BROWSER_NATIVO_EVENTLAB_2026-11-02.md`; CI **SUCCESS** `41520037772`, tutti i 18 check `true`, zero errori JS. L'evento usa requisiti sostitutivi validati da `UnifiedCatalog44.clean` e una scelta ufficiale senza costi: **non certifica** la progressione naturale e i materiali delle prove.

La decisione sull'architettura non cambia automaticamente: **i sorgenti sono frammenti ordinati e riproducibili, non moduli indipendenti**. Prima dell'adozione di `main` serve una revisione della politica di sviluppo e il mantenimento della baseline Fase 5; nessun gameplay è stato alterato nel corso di questi test.
