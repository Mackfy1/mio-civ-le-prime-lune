# RICERCA-03 — blocco D: regressioni territoriali

Base: `b09e665`, ramo `candidate/ricerca03-prime-abitazioni`, PR #95 in bozza. Intervento limitato al blocco D; nessuna implementazione dei blocchi C ed E, nessuna modifica a main.

## Verifica e intervento

Confermata la correzione `14f678f`: `handleAction()` esegue i comandi di navigazione territoriale senza il driver sincrono della persistenza. `set-local` e `reset-local` rimangono sul percorso asincrono; la partenza usa ancora `OrdinaryCommands` e `startExpeditionFlow()` con commit IndexedDB. Il blocco del coordinatore e la protezione SAVE-01B rimangono attivi. Non è risultata necessaria un'ulteriore modifica ai sorgenti del Gioco.

Il test Chromium introdotto in `34c7103` cliccava il riquadro del gruppo SVG, comprendente elementi esterni al poligono: una regione vicina intercettava il clic. Il test ora clicca il poligono reale, senza `force`, eventi artificiali o modifica della mappa. La fixture iniziale viene normalizzata e dichiara l'origine già attivata; questo evita di confondere il commit dell'origine alla ricarica con la persistenza della spedizione.

La verifica del salvataggio non usa più soltanto `readRaw()` (cache RAM): legge il documento con `exportPersistedAsync()` dal backend nativo, confronta tutte le spedizioni, verifica gli esploratori sottratti al campo, una sola revisione per la partenza e nessuna copia partita in localStorage. Dopo il ricaricamento completo spedizione e revisione devono essere identiche.

## Build e workflow

Il manifest precedente identificava l'HTML del laboratorio e un hash antecedente alla correzione territoriale. È stato generato un nuovo artefatto dai 282 frammenti attraverso il compilatore canonico; i precedenti HTML restano intatti.

Rimosso `.github/workflows/collaudo-territorio.yml`, automazione temporanea che ricalcolava manifest/HTML e tentava un push sul ramo fisso durante la CI. Anche senza ricorsione degli eventi generati dal token Actions, due esecuzioni parallele avrebbero potuto competere sul ramo e la pipeline generale verificava comunque il vecchio commit. Il test territoriale è ora un passo della pipeline generale, con permessi `contents: read`, checkout del commit in esame e nessuna pubblicazione automatica. Nessun controllo preesistente disattivato. Gli altri workflow di ricompilazione storici hanno filtri su rami diversi e non vengono estesi a questo ramo.

## Test locali effettivamente eseguiti

- Chromium reale, fixture controllata: **8 gruppi PASS**, 0 errori JavaScript: menu contestuale; osservazione; esplorazione dalla scheda; esplorazione dal menu; navigazione senza scritture; partenza e persistenza; ricaricamento senza duplicazioni; assenza di errori JS.
- La partenza è un clic reale su `startExpedition`; vengono usati equipaggio, percorso e operazioni originali. Provviste impostate tramite UI su «nessuna»; non certifica in questa prova il consumo di provviste o il ritorno della spedizione.
- Compilazione canonica, `--strict-release --check` e integrità/riproducibilità: **PASS**, 282 frammenti.
- Evidenza: `ModularizzazioneFase5/reports/territorio_regressioni.json`.
- Nessuna simulazione lunga o regressione cumulativa ripetuta localmente. La verifica generale è affidata a GitHub Actions; l'esito sarà riportato nella PR e nella consegna, senza anticiparlo.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_RICERCA03_BLOCCO_D_CANDIDATO_2026-11-26.html`

Dimensione: **3.522.836 byte**. SHA-256: `2b922b44707950fcc9df72dbf8353c45d875eb439764fd94e63a329b805692e5`.

Nessuna modifica a motori, meccaniche, probabilità, cataloghi o backend autorevole. Nessuna regressione territoriale residua osservata nei percorsi provati; il collaudo manuale resta all'utente. Non è una release definitiva e non viene effettuato il merge.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_BLOCCO_D_CANDIDATO_2026-11-26.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_BLOCCO_D_CANDIDATO_2026-11-26.html)
