# Costruzione — due percorsi indipendenti

Data: 24 novembre 2026. PR #92 in bozza, ramo `sviluppo/ricerca02-evaporazione-sale`.
Base documentale: `4abbfbce90c5c5846fca7670ddc863348db1e6c9`; candidata eseguibile precedente: `c3e9251003a34c3ab2df292d39efb9ae2a38865d`, `MioCiv_RICERCA02_DIRETTIVE_UI_CANDIDATO_2026-11-24.html`.

## Implementazione

- `052-equipmentengine.jsfrag`: nuova famiglia `repairBuildings`, stessi sei tipi edilizi. `repair()` e preview leggono esclusivamente questa famiglia; `craft()` e conversioni continuano a leggere `infrastructure` e `constructionGroups`. Ripartizione del budget, formule, ricette, lavoro, usura e smontaggio invariati.
- `163-eventlab.jsfrag`: nuove partite con marker `constructionRepairVersion=1`; normalizzazione dei salvataggi precedenti con migrazione mirata. Copia una sola volta le vecchie preferenze generali e gli override regionali espliciti, compreso 0. I valori di riparazione eventualmente già presenti sono preservati. Dopo la migrazione le due famiglie sono indipendenti. Capacità, danni, progressi e risorse non vengono eliminati.
- `176-tech_pie_colors.jsfrag`: tre sezioni «Come utilizzare il lavoro», «Nuove costruzioni», «Manutenzione degli edifici». Gruppi espandibili con singoli edifici annidati; solo tipi conosciuti; manutenzione regionale con danni registrati e preferenze aggiuntive espandibili. Nessun danno globale inventato. Menu generali e override regionali usano gli stessi gestori esistenti; 0 disattiva, ↳ elimina soltanto l'eccezione selezionata.
- `001-part.htmlfrag`: stile limitato ai gruppi edilizi annidati. Nessuna modifica delle altre otto professioni, del catalogo o delle tecnologie.

## Verifiche realmente eseguite

Tutti i seguenti controlli conclusivi sono PASS. Le fixture sono deterministiche e controllate: non sono partite naturali né dimostrazioni di scoperta.

| Comando | Risultati |
| --- | --- |
| `python ModularizzazioneFase5/tools/test_costruzione_due_percorsi.py` | Sei gruppi: quattro combinazioni nuove/manutenzione; priorità incrociate 0/1; gruppo 0 con riparazione attiva; preview coerente; usura reale, riparazioni parziali, risorse insufficienti e costi originali; ordine 1–4; due regioni, ereditarietà/override 0/reset singolo; salvataggio reale e caricamento; migrazione una tantum con stato fisico conservato; conversioni solo nel percorso nuove opere; tre sezioni e annidamento senza duplicazioni, danni regionali e insediamenti chiusi. |
| `python ModularizzazioneFase5/tools/test_produzione_costruzione.py` | Sei gruppi esistenti: lavoro reale e coorti, produzione sale sole/fuoco, conservazione delle fasi, budget e contabilità della legna, manutenzione pagata e limitata al danno, smontaggio finanziato soltanto dai costruttori, persistenza. |
| `python ModularizzazioneFase5/tools/test_direttive_ereditarieta.py` | Sei gruppi esistenti: ereditarietà effettiva, zero e reset singolo, lettori dei motori, persistenza e nove direttive. |
| `python ModularizzazioneFase5/tools/test_ui_direttive_rifiniture.py` | Quattro gruppi mirati aggiornati alle tre nuove sezioni: etichette e controlli, non duplicazione, persistenza, misure DOM 1024/480 pixel. |
| `node ModularizzazioneFase5/tools/test_contratti_motori.cjs` | Contratti esistenti TechnologyEngine/FoodDistributionEngine, fixture STEP12, RICERCA-01, lotti, trattamenti e feedback. |
| `python ModularizzazioneFase5/tools/build.py --check --strict-release` | 282 frammenti; artefatto identico byte per byte alla compilazione e al manifest. |
| `python ModularizzazioneFase5/tools/test_integrita.py` | Dimensione e SHA-256 riproducibili. |

Sintassi dei tre frammenti JavaScript modificati verificata con `node --check` su stdin. Nei quattro test mirati Chromium nessun errore JavaScript osservato. I test di interfaccia precedenti conservano le asserzioni, aggiornando soltanto la gerarchia edilizia attesa.

## Compatibilità e limiti

Migrazione verificata con fixture dello schema della candidata c3e9251, priorità generali/regionali non predefinite e danni prodotti da usura originale. Verificati caricamento ripetuto e successive modifiche indipendenti. Non è stata eseguita una campagna su vecchi backup storici.

Nessuna simulazione naturale lunga, suite cumulativa o certificazione finale di release. Il collaudo visivo e di usabilità dell'HTML resta all'utente. Le indicazioni regionali sulla disponibilità descrivono un controllo preliminare sui materiali e sulle direttive, senza promettere una quota futura di lavoratori. Le preferenze per tipi non ancora presenti sono raccolte fra le altre preferenze conosciute. Nessuna anomalia tecnica residua rilevata nei percorsi collaudati; nessun merge o promozione.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_RICERCA02_COSTRUZIONE_DUE_PERCORSI_CANDIDATO_2026-11-24.html`

- Dimensione: **3.311.999 byte**.
- SHA-256: `26dfb41f9f304b6fffa76a71f200b9503733375661a4e7ff4bee1f2a6673f8c2`.
- Catalogo preservato: **95 eventi**, **71 tecnologie** (file del catalogo non modificati).
- Distribuzione ufficiale e manifest ufficiale invariati; HTML candidati precedenti conservati.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_COSTRUZIONE_DUE_PERCORSI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_COSTRUZIONE_DUE_PERCORSI_CANDIDATO_2026-11-24.html)
- [MioCiv_RICERCA02_DIRETTIVE_UI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_DIRETTIVE_UI_CANDIDATO_2026-11-24.html)
