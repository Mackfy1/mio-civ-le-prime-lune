# PR #92 — Preparatore DEV della catena di evaporazione

Base: `c199528812b9b03b577c3774e247b6bdb704768e`; stesso ramo `sviluppo/ricerca02-evaporazione-sale`. Nessun merge.

## Difetto e correzione

`scenarioSupported()` escludeva effettivamente la cronaca `sale-tracce-acqua`. Inoltre `prepareSalineObservation()` riconosceva soltanto la fonte, senza elaborare la familiarità: aggiungere il solo ID all'elenco non sarebbe bastato.

Unico frammento di prodotto modificato: `196-mio_civ_save_before_restore.jsfrag`.

- Riconoscimento della cronaca iniziale senza cambiarne il tipo. Gli altri tre eventi restano supportati con i rispettivi tipi originali.
- Adattatore comune per fonte e familiarità. Riutilizza il campo iniziale presso una salamoia selezionato dal configuratore esistente, il riconoscimento territoriale originale e `SaltEvaporationEngine.step()` in cinque giorni distinti. Ambiente e calendario avanzano con `setScenarioDay()`; nessun incremento diretto di contatori, prova, conferma o conoscenza sintetica. Non viene simulata un'economia estranea alla familiarità.
- Riconosciuta anche una fonte già scoperta, senza esigere un secondo riconoscimento o uno stock quantitativo positivo.
- Operazioni validate su copia con rollback, esclusivamente nel nuovo scenario predisposto. Scenario naturale invariato.
- Nessuna creazione di risorse. Risorse scelte nel configuratore conservate; l'argilla eventualmente mancante per la prova nella terra viene dichiarata nei dettagli e nelle guardie del rapporto. Restano disponibili gli strumenti DEV regionali esistenti.
- `openChainDecision()` mantiene preview e scheduler originali, indica i motivi della mancata disponibilità e riconosce la scoperta automatica `sale-procedimento`, al posto della vecchia azione manuale di adozione.

**Invariati:** `SaltEvaporationEngine`, catalogo, costi, durate, rese, probabilità, salatura alimentare e Laboratorio regionale. Nessuna modifica a `main`.

## Verifiche eseguite

- **PASS** `test_dev_evaporazione.py`: percorso tramite `prepare()` e applicazione della configurazione DEV; tutti e quattro i bersagli ricondotti all'osservazione iniziale; adattatore effettivamente applicato; cinque chiamate del motore alle albe 1–5; nessuna prova o tecnologia creata.
- **PASS** probabilità originale: fixture isolate di configurazione con seed diversi, osservati **10 esiti sfavorevoli e 1 favorevole** prima dell'arresto del controllo. Nessuna campagna naturale; probabilità sempre 15%. Ricerca dell'evento nelle albe successive tramite il comando originale, poi apertura di `sale-prove-acqua` con quattro scelte.
- **PASS** diagnosi fonte assente e argilla mancante; fonte scoperta con stock zero conservata; scenario naturale senza adattatori e senza familiarità aggiunta.
- **PASS** non-regressione mirata `test_dev_bersaglio_salatura.py`.
- **PASS** build dai 282 frammenti, `build.py --check --strict-release`, `test_integrita.py`, `test_contratti_motori.cjs`, sintassi del frammento modificato e `git diff --check`.

Non ripetuti: produzione del sale, catena sperimentale completa già collaudata nella consegna precedente, simulazioni naturali lunghe, layout e suite Chromium estese. Il controllo mirato usa Chromium soltanto per eseguire il configuratore reale nell'applicazione completa; il collaudo visivo resta all'utente. La familiarità predisposta è una preparazione DEV dichiarata, non una certificazione di partita naturale. Un tiro sfavorevole può lasciare correttamente l'evento in attesa.

## Artefatto aggiornato

`ModularizzazioneFase5/dist/MioCiv_RICERCA02_EVAPORAZIONE_SALE_CANDIDATO_2026-11-24.html`

- Dimensione: **3.270.575 byte**.
- SHA-256: `8837ceeb895c8c255309d319c61cdb429580eca57e2fb8fd1327da49bcf96a0b`.
- Identità aggiornata nel manifest candidato; sostituisce l'identità dell'artefatto precedente della PR #92.

Nessun fallimento residuo rilevato nei controlli eseguiti. PR da mantenere in bozza in attesa del collaudo manuale.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_EVAPORAZIONE_SALE_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_EVAPORAZIONE_SALE_CANDIDATO_2026-11-24.html)
