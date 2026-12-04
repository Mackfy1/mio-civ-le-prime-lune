# PR #92 — Direttive generali e regionali unificate

Base effettiva: `c9c9c28ac2c9c5f21a466e3aae6144d3dd153162`, contenente esclusivamente documentazione successiva all’implementazione `d5ece00`. Stesso ramo `sviluppo/ricerca02-evaporazione-sale`; PR verso `candidate/ricerca02-scorte-visibili`, in bozza. Nessun merge o modifica a `main`.

## Modifiche realizzate

- Nove finestre con **Direttive generali** in alto e **Direttive regionali** sotto, in `details` indipendenti inizialmente chiusi. I controlli regionali distinguono `↳ Generale (valore)`, `0 — Inattiva` e 1–4. Le priorità della professione restano nelle fonti canoniche `S.priorities` / `region.local.priorities`, mostrate e spiegate senza duplicarle.
- Raccolta, Caccia ed Estrazione usano `effectiveHarvest`, `effectiveHunt`, `effectiveExtraction`, `effectiveMap` e gli stessi override territoriali. La prima modifica regionale crea solo mappe vuote e la chiave scelta; nessuna copia dei valori generali.
- Namespace interno generale **`S.workDirectives`** per priorità dei gruppi artigianali, attrezzature, nuove opere/manutenzione, gruppi edilizi e singoli edifici; override sparsi in **`c.directiveOverrides`**. La lettura nei motori passa da `EquipmentEngine.setting()`; le vecchie proprietà di priorità vengono conservate per importazione/compatibilità, non aggiornate copiando i valori generali e non costituiscono una seconda fonte operativa.
- Evaporazione: generale `S.workDirectives.production`, override sparsi nel campo regionale già esistente `r.saltProduction`. Metodo e priorità sono indipendenti: scegliere un override per una voce non fissa l’altra. I lotti attivi mantengono metodo e avanzamento originali.
- Artigianato: priorità generali/regionali di gruppi e attrezzature, inventario regionale e autorizzazioni sperimentali già operative conservati. Tutorial, strumenti DEV e preparatore storico usano la stessa configurazione effettiva.
- Costruzione: priorità generali/regionali di nuove opere, manutenzione, gruppi e edifici. Domanda lavorativa, riparazioni, nuove costruzioni e conversioni leggono gli stessi valori effettivi; nessuna nuova ricetta o riparazione gratuita.
- Coltivazione: stato dei campi e accesso ai controlli originali di semina/cura. Allevamento: mandrie e controlli reali di cura/pascolo/macellazione già esistenti. Pesca: disponibilità conosciuta e risultati. Nessuna priorità nuova per specie o coltura.
- Stato produttivo distingue professione inattiva, lavorazione inattiva, attesa di lavoro, attesa passiva solare, mancanza di legna e sospensione. Nessuna modifica alla produzione per fasi.

## File e perimetro

`052-equipmentengine`: default, lettori, override e collegamento delle priorità interne ai consumatori. `086-saltevaporationengine`: sola risoluzione della configurazione generale/regionale, senza cambiare algoritmi delle fasi. `087-civengine` e `163-eventlab`: inizializzazione e caricamento della configurazione. `165-seasonalplanning`: gestore regionale e testi di eredità. `176-tech_pie_colors`: presentazione condivisa, gestori, rimozione dei corpi delle vecchie finestre sostituite. `168-worktutorial`, `178-routeengine`, `196-mio_civ_save_before_restore`: collegamenti ai lettori effettivi.

Costi, durate, rese, materiali, danni, lotti e priorità professionali non vengono modificati dal cambio di una direttiva. Formula `1/priorità`, nove professioni, catalogo dei **95 eventi**, motori di caccia/pesca/coltivazione/allevamento e contabilità del lavoro rimangono invariati. La loro assenza dal diff è stata controllata; il percorso nativo integrato resta funzionante. Release ufficiale e HTML precedenti conservati.

## Compatibilità e limiti espliciti

Le nuove partite iniziano con override interni vuoti. Per le candidate precedenti, prive di tracciamento della provenienza delle scelte, la migrazione conserva come eccezioni i valori **diversi dai vecchi default**; i valori ordinari passano all’ereditarietà. Non è possibile distinguere retroattivamente una scelta manuale uguale al default: chi desidera fissarla può selezionarla esplicitamente nella nuova finestra. I marcatori di versione impediscono che un nuovo override 0 venga eliminato al caricamento. La prova di persistenza verifica questo caso.

Non vengono aggiunte priorità per colture, specie pescate o mandrie: richiederebbero meccaniche nuove. Nella finestra unificata di Estrazione sono selezionabili solo le risorse con un consumatore effettivo già presente in `CivEngine` (materiali comuni, argilla, pietra, sale solido, secondo conoscenza/disponibilità). Non sono creati selettori fittizi per l’estrazione selettiva dei metalli; laboratorio e sistemi metallurgici preesistenti restano disponibili. Nessuna tecnologia viene anticipata.

## Collaudi eseguiti

| Controllo | Esito |
| --- | --- |
| Build 282 frammenti, strict-release/check, manifest, integrità, sintassi | PASS |
| Contratti esistenti `test_contratti_motori.cjs` | PASS |
| `test_direttive_ereditarieta.py`, sei gruppi mirati | PASS: due regioni in eredità per tutti i parametri interni; modifica generale; override 0; reset singolo; mappe native; salvataggio/caricamento; produzione ereditata e lotto congelato nel metodo; manifattura, nuove opere e manutenzione con preferenze divergenti; migrazione della candidata; nove finestre chiuse inizialmente e gestori UI collegati. Nessun errore JavaScript osservato. |
| `test_produzione_costruzione.py` | PASS: quote indipendenti, fasi, pause, coorti, consuetudini, smontaggio, usura/manutenzione, contabilità e due regioni. Fixture aggiornate ai setter canonici, con asserzioni fisiche conservate. |
| `test_evaporazione_integrazione.py` | PASS: catalogo completo, osservazione, prove/revisione/scoperta, produzione effettiva di **0,600 sale**, persistenza ed estrazione solida indipendente |
| `test_ui_ricerca02.py` | PASS: visibilità delle conoscenze, diario/diagnostica, materiali, comunità, riquadri e tastiera; riferimenti dei controlli adeguati alla nuova UI |
| `test_salatura_mirato.cjs` | PASS |

I test sono deterministici/fixture controllate, non campagne naturali. **SKIP intenzionali:** simulazioni lunghe, suite Chromium cumulative, collaudo visivo completo e certificazione di tutti i salvataggi storici. Il collaudo grafico e di usabilità resta all’utente. Nessun fallimento residuo nei controlli eseguiti.

## HTML autonomo

`ModularizzazioneFase5/dist/MioCiv_RICERCA02_DIRETTIVE_UNIFICATE_CANDIDATO_2026-11-24.html`

- **3.304.813 byte**.
- SHA-256: `3b452a3ae8f8dbba058d3a22e20ec9d37ee79d1236c16e8f81cfb646fd9ef5af`.
- Manifest candidato aggiornato. Il commit di consegna identifica univocamente la build; nessuna promozione a release.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_DIRETTIVE_UNIFICATE_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_DIRETTIVE_UNIFICATE_CANDIDATO_2026-11-24.html)
