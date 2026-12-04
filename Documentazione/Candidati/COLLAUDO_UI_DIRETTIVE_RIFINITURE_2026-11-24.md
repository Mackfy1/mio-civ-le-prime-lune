# PR #92 — Rifiniture UI delle direttive unificate

Base: `069c23aa21b252ac2db6fa7fab5d60a48f2a3ece`. Stesso ramo `sviluppo/ricerca02-evaporazione-sale`; nessun merge in `main`.

## Modifiche

- Priorità: `-` rappresenta sempre il valore tecnico **0**; `↳` rappresenta **inherit** nelle priorità regionali. Legenda comune sopra i controlli regionali e nei pannelli territoriali. Valori delle opzioni e gestori di ereditarietà invariati. Metodi, quantità e politiche non sono stati convertiti in priorità.
- Menu numerici con larghezza minima 5,5 rem, testi adiacenti a capo e metodi su una riga dedicata nelle finestre strette. CSS dei riquadri limitato alle direttive; nessuna riduzione microscopica dei controlli.
- Produzione: intestazione **Sale per evaporazione** nelle impostazioni generali e nei campi, solo dopo la conoscenza. Conservati stato, fase, metodo del lotto già impegnato, scorte, risultato recente e informazioni operative. Il lavoro residuo mostrato deriva dai progressi registrati e dai costi già definiti, senza confonderlo con la sola domanda lavorativa attualmente eseguibile.
- Costruzione: tre sezioni visibili, con gruppi e singoli edifici filtrati come prima: **Ripartizione del lavoro dei costruttori**, **Priorità delle nuove opere**, **Priorità dei singoli edifici**. Nessun controllo duplicato.

File di prodotto modificati: `001-part.htmlfrag` (CSS), `165-seasonalplanning.jsfrag` (etichette territoriali), `168-worktutorial.jsfrag` (etichette equivalenti), `176-tech_pie_colors.jsfrag` (presentazione e testi). Nessuna modifica a EquipmentEngine, SaltEvaporationEngine, CivEngine, catalogo o algoritmi di ereditarietà. Manifest e artefatto candidato aggiornati.

## Significato edilizio verificato nel codice

1. `EquipmentEngine.construct()` divide il lavoro fra incarichi eseguibili usando i pesi **1/priorità**; l’avanzo delle riparazioni può passare alle nuove opere abilitate.
2. `craft()` per le nuove opere percorre prima la priorità del gruppo e poi quella dell’edificio. Nello stesso livello il fabbisogno e i materiali determinano la divisione effettiva.
3. `repair()` ordina direttamente i tipi di infrastruttura danneggiata per priorità dell’edificio: **non passa dai gruppi delle nuove opere**.
4. Le conversioni tecniche usano l’eventuale lavoro residuo, per fasi e con pesi combinati di gruppo/edificio: non vanno descritte come una semplice precedenza identica a quella delle nuove opere.

Questa asimmetria è reale, non è stata corretta modificando il motore. La UI la esplicita. Non sono emerse incongruenze contabili da correggere in questo intervento di presentazione.

## Verifiche eseguite

- **PASS** build dai 282 frammenti, strict-release/check, integrità, manifest e sintassi dei frammenti modificati.
- **PASS** contratti esistenti `test_contratti_motori.cjs`.
- **PASS** quattro gruppi mirati `test_ui_direttive_rifiniture.py`: etichette/valori su tutte le nove finestre e sui controlli territoriali; persistenza 0/inherit; intestazioni e dati del sale; tre sezioni edilizie senza duplicazioni. Zero errori JavaScript osservati.
- **PASS** misure DOM a larghezze **1024 e 480 pixel**: menu prioritari almeno 80 pixel, entro il contenitore, legenda senza overflow. Non equivale a una revisione estetica completa.
- **PASS** `test_direttive_ereditarieta.py`: due regioni, cambi generali, override 0, reset singolo, salvataggio/caricamento, consumatori effettivi e lotto già avviato preservato.
- **PASS** `git diff --check` e controllo del perimetro: motori, catalogo e distribuzione ufficiale esclusi dal diff.

**Non eseguiti:** simulazioni naturali, suite cumulative, nuove campagne produttive e collaudo visivo completo. Non necessari per le modifiche di sola presentazione; controllo manuale dell’utente ancora richiesto. Nessun fallimento residuo nei controlli eseguiti.

## HTML autonomo

`ModularizzazioneFase5/dist/MioCiv_RICERCA02_DIRETTIVE_UI_CANDIDATO_2026-11-24.html`

- **3.308.974 byte**.
- SHA-256: `e5f12fc23f1e407c36c384fbd1d749abb08f6c4f70afa2b303049817e9d6dee0`.

HTML precedenti preservati, PR #92 in bozza in attesa del collaudo manuale. Nessuna promozione a release.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_DIRETTIVE_UI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_DIRETTIVE_UI_CANDIDATO_2026-11-24.html)
