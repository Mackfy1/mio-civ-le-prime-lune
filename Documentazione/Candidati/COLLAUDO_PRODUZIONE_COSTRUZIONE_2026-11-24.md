# PR #92 — Produzione e Costruzione autonome

Base: `24436db2a82c0dc2516250f253fb92fbf72d9e24`, ultimo commit con incarico e progettazione. Ramo `sviluppo/ricerca02-evaporazione-sale`; destinazione PR invariata, nessun merge in `main`.

## Audit completato e interventi

| Dipendenza verificata | Intervento |
| --- | --- |
| `026-work_names`, `089-activities`, `baseState`/`normalizeSave` in `163-eventlab` | Nove chiavi, nuove priorità persistenti inizialmente **0**. Costruzione è conoscenza iniziale dei ripari; Produzione si sblocca solo alla scoperta dell’evaporazione. Nessuna priorità positiva concessa automaticamente. |
| `055-technologyengine`, `165-seasonalplanning`, `168-worktutorial` | Sblocco, `allowedActions`, priorità globali/locali, selettori e resoconti aggiornati. Pesi `1/p` invariati; 0 inattiva. |
| `040-workcustom`, `041-workcohorts`, `043-workengine` | I primi due operano sul registro comune senza nuove formule. Attivazione delle nuove professioni soltanto con domanda eseguibile; consuntivo/coorti ridotti al lavoro effettivo, senza quote improduttive trattenute. |
| `139-unifiedworkcontract514` e corrispondente Atlante `034` | Azioni, condizioni e selettori accettano le due professioni; `140-unifiedworkeffects514` conserva le guardie di sblocco esistenti. |
| `086-saltevaporationengine`, `087-civengine` | Produzione ordinaria esclusivamente da `shares.produzione`, indipendente da Estrazione. Preparazione, attesa/riscaldamento e raccolta con progressi parziali e addebiti reali. Prove di scoperta e relativi eventi non alterati. |
| `052-equipmentengine`, `047-infrastructureterritorialwear` | Ricette e conversioni esistenti riutilizzate con budget distinti: manufatti/attrezzature a Artigianato; opere, ampliamenti, smontaggio e riparazione a Costruzione. Usura passiva invariata; aggiunto registro del danno effettivamente osservato. |
| `053-skillsengine` | La pratica manuale già legata a oggetti e opere considera Artigianato + Costruzione con la stessa formula, senza inventare nuove abilità. |
| `185-workmetricsengine`, `186-workdashboard`, `124-experienceengine` | Registro e grafici estesi; esperienza raccolta dai consuntivi dinamici. Evaporazione e manutenzione sono dettagli non additivi delle rispettive professioni. Didascalie sociali aggiornate in `126`, `163`, `176`. |
| `176-tech_pie_colors`, `198-projectcenter` | Direttive autonome Produzione e Costruzione, politica interna visibile, stato e diagnosi per fasi; diario narrativo e diagnostica DEV separati (NAR-15). |
| `196-mio_civ_save_before_restore` | Replay storico DEV edilizio adattato ai costruttori effettivi, con ripristino delle direttive correnti e conservazione del rollback. |

Catalogo, identificativi e probabilità dei **95 eventi**, matrici alimentari, fonte salmastra e resa climatica restano invariati. Le precedenti correzioni UI sono conservate; il trasferimento del riquadro sale da Estrazione a Produzione è intenzionale e approvato.

## Regole operative e ipotesi esplicite

- **Fuoco:** preparazione 1 lavoro, poi riscaldamento 2 lavoro, in almeno due albe attive distinte. Una quota piccola accumula progresso. La preparazione non brucia legna; il riscaldamento consuma **0,4 legna per unità di lavoro eseguita**, quindi **0,8 per lotto**. Il tempo da solo non conclude la lavorazione. Modello semplificato: nessun costo nuovo di riaccensione o perdita del lotto durante le pause.
- **Sole:** preparazione 1 lavoro anche frazionata; attesa di **10 albe dalla preparazione completata**, senza quota produttiva trattenuta; raccolta 0,2 lavoro anche frazionata. Nessuna consegna gratuita allo scadere dell’attesa.
- Priorità generale/interna 0, assenza di quota, legna o fonte sospendono il lavoro; i progressi restano. Il metodo di un lotto impegnato non cambia modificando la preferenza per i lotti successivi. Fonte infinita e scorta regionale `r.salt` restano separate. Snapshot e fattori climatici conservano le regole già presenti.
- **Manutenzione:** disattivata per impostazione iniziale. Il giocatore sceglie priorità 0–4 per nuove opere e manutenzione: i pesi ripartiscono il budget fra attività eseguibili, e un avanzo di riparazione può finanziare le opere abilitate. Le priorità dei gruppi edilizi e dei tipi esistenti restano controllabili, separate da quelle dei manufatti.
- Il primo modello di riparazione ripristina **solo capacità persa e registrata dall’usura**, con lavoro e materiali proporzionali alle ricette originali della medesima tecnica. Nessuno sconto di riparazione inventato; nessun recupero superiore al danno, nessuna ricostruzione di capacità smontata. Gli avanzamenti delle nuove opere continuano a lotti; la riparazione del danno è frazionabile. Le infrastrutture effettivamente costruibili dal motore EquipmentEngine sono il perimetro; non vengono inventate ricette per future infrastrutture produttive.
- Efficienza dei costruttori basata sulla stessa manualità e sul coefficiente base già esistente; non si attribuisce ai costruttori il bonus delle attrezzature da artigiano. Riduzioni tecnologiche e ricette rimangono centralizzate in ConstructionTechnique/PlanningEngine.
- **Eccezione conservata:** ripari temporanei d’emergenza continuano a prenotare lavoro comune prima delle professioni, con costi originali. Sono distinti dalle infrastrutture permanenti e ora esposti una sola volta nel consuntivo. Smontaggio ordinario, invece, usa Costruzione; con priorità zero non procede. Trasferimenti/spedizioni conservano i loro sistemi esistenti.
- **Esperimenti:** le prove tecnologiche restano a carico degli artigiani. Il budget residuo per i manufatti sottrae ora esplicitamente anche il lavoro effettivo dei tentativi, evitando doppia assegnazione; il consuntivo somma la professione una sola volta.
- Vecchie priorità mancanti sono inizializzate a 0; le priorità correnti esplicite restano. Lotti della candidata precedente già interamente pagati terminano senza nuovi addebiti. Danni storici non registrati non vengono inventati retroattivamente. Non è una certificazione di tutti i salvataggi storici.

## Verifiche realmente eseguite

| Test | Risultato |
| --- | --- |
| Build 282 frammenti, strict-release/check, integrità, sintassi | PASS |
| `test_contratti_motori.cjs` | PASS, contratti esistenti e fixture collegate |
| `test_produzione_costruzione.py` — sei gruppi deterministici | PASS: nove professioni/pesi uguali e 0; fuoco parziale, pause, duplicati e ricaricamento; sole senza lavoro in attesa; indipendenza Produzione/Estrazione e Artigianato/Costruzione; coorti e consuetudini; manutenzione/usura/smontaggio, statistiche, due regioni e persistenza. Controlli essenziali delle nuove direttive inclusi. |
| `test_evaporazione_integrazione.py` | PASS: catalogo completo, osservazione → due prove autentiche → revisione → scoperta → fasi produttive → **0,600 sale**; salvataggio e caricamento, estrazione solida separata. Fixture controllata, non partita naturale. |
| `test_dev_evaporazione.py` | PASS: preparatore, cinque albe, probabilità originale e passaggio alla scelta |
| `test_ui_ricerca02.py` | PASS: correzioni UI preservate e aspettative adeguate al trasferimento autorizzato; diario ordinario senza misure moderne, snapshot conservato e diagnostica DEV esplicita |
| `test_evaporazione_sale.cjs` | PASS: prove invariate, 200 lotti isolati per fasi, costi/resa, condizioni, coorti e catalogo |
| `test_salatura_mirato.cjs`, `test_sale_pasti.cjs` | PASS |

Nei test mirati delle nuove professioni non sono stati osservati errori JavaScript. I test modificati mantengono le asserzioni di contabilità: sono cambiate le aspettative sul budget/fasi, non rimossi i controlli per ottenere un PASS.

**SKIP intenzionali:** campagne naturali lunghe, suite Chromium cumulative e collaudo visivo completo. L’utente deve verificare ergonomia delle due direttive, priorità, progressi e diario. Nessun errore funzionale residuo rilevato nei controlli eseguiti; bilanciamento e termodinamica dettagliata delle interruzioni non certificati. Le semplificazioni sopra sono esplicite, senza nuove penalità nascoste.

## Candidata

`ModularizzazioneFase5/dist/MioCiv_RICERCA02_PRODUZIONE_COSTRUZIONE_CANDIDATO_2026-11-24.html`

- **3.293.889 byte**.
- SHA-256 `9b4423076d2ccf932742f9add0d8fa463e06169ac4d406b815965359532dad6e`.
- Manifest candidato aggiornato; HTML precedenti e release ufficiale preservati. PR #92 da mantenere in bozza fino al collaudo manuale.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_PRODUZIONE_COSTRUZIONE_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_PRODUZIONE_COSTRUZIONE_CANDIDATO_2026-11-24.html)
