# Roadmap operativa — Mio Civ — Le Prime Lune

Aggiornata il 27 novembre 2026. Base tecnica consolidata: PR #99, merge `e5d89d54b5e591111951a4c4ac6330e34ac3c56f`. Fonte: [stato ufficiale](STATO_PROGETTO.md), [specifica EFG](../docs/specifiche/RICERCA-03-EFG.md), [evidenze di chiusura](../docs/collaudi/evidenze/final-polish-01-f3af186.json). Questo documento registra la transizione corrente e non sostituisce le specifiche storiche o l'intero piano di sviluppo.

| Blocco | Stato |
|---|---|
| RICERCA-01 — Conservazione alimentare | Integrato nella release; regressione canonica PASS |
| RICERCA-02 — Salatura ed evaporazione | Integrato nella release; regressione canonica PASS |
| RICERCA-03 — Prime abitazioni, EFG e FINAL-POLISH-01 | Consolidato su main, collaudo manuale riferito PASS e 39/39 canonici |
| SAVE — IndexedDB e recupero | Integrato; nessun ripristino legacy richiesto |
| MIGRAZIONE-01 | Integrato; M01–M06 riferiti PASS, regressione canonica PASS |
| TEST-01 | Operativo osservativo; esclusioni disabilitate; L1 iniziale verificata |
| UI-01 — Interfaccia e informazioni | Cinque blocchi originari E, C, B, D, A approvati (60 decisioni); audit e collaudi da formalizzare; F proposta |

## UI-01 — perimetro concordato

- Revisione dei grafici tecnici.
- Miglioramento della visualizzazione delle infrastrutture.
- Revisione dei bisogni del popolo.
- Pulizia della Cronaca.
- Organizzazione delle informazioni mostrate al giocatore.

Nessuna nuova meccanica implicita autorizzata da questo aggiornamento. B05/B08/B10 definiscono requisiti operativi espliciti da verificare e specificare prima dell'implementazione (rimozione gestione individuale, preferenze collettive di manutenzione, persistenza e deterioramento naturale delle strutture abbandonate). Aprire una nuova candidata/PR separata, partendo dal main consolidato; definire i requisiti e collaudi mirati, mantenere il gate canonico prima della promozione. Consultare direttamente le esecuzioni GitHub Actions per commit/ramo mediante l'API del repository; non richiedere link al giocatore se acquisibili. La certificazione L1 non abilita automaticamente esclusioni.

## UI-01 — Registro progressivo di progettazione (27 novembre 2026)

Ramo `design/ui-01`; [specifica canonica in preparazione](../docs/specifiche/UI-01.md). Stato progettuale, non release né implementazione. E — Architettura generale: 12/12; C — Bisogni del popolo: 12/12; B — Infrastrutture: 12/12; D — Cronaca, Avvisi e Decisioni: 12/12; A — Grafici e statistiche: 12/12. Totale 60/60 nei cinque blocchi originari. F — Uniformità visiva e usabilità: blocco aggiuntivo proposto, non approvato. Aggiornare la specifica alla conclusione di ogni blocco. Nessun merge in main o modifica dei motori in questa fase.

## Proposta futura esplicita dell'utente — Qualità e varietà dell'alimentazione (C04)

Da progettare separatamente dopo UI-01, senza priorità o codice operativo ancora assegnati. Distinguere quantità consumata rispetto al fabbisogno da qualità e varietà della dieta effettiva nel tempo; valutare condizioni degli alimenti, abitudini, effetti su salute e morale, tecnologie di produzione, preparazione e conservazione. Non introdurre ora nuove meccaniche nutrizionali.

### Filoni emersi durante UI-01C (non incarichi approvati)

| Filone | Origine |
|---|---|
| Aspettative qualitative e comfort abitativo | C06, C12 |
| Adattamento culturale e delle aspettative | C12 |
| Cura, medicina, igiene e assistenza | C05 |
| Benessere sociale e tradizioni | C07 |
| Formazione professionale e specializzazione | C09, C10 |
| Demografia avanzata | C08 |

Da valutare in progettazioni separate; nessuna priorità, calendario o implementazione implicita.

## Proposta futura esplicita dell'utente — Opere uniche e grandi progetti collettivi (B07/B12)

Da progettare separatamente, senza priorità, calendario o codice operativo assegnati. Possibile eccezione alla gestione aggregata e allo sviluppo organico delle infrastrutture ordinarie: decisioni dedicate, investimenti eccezionali, percorso realizzativo e avanzamento specifici, eventuale ripetibilità limitata secondo regole da approvare. Nessuna microgestione ordinaria reintrodotta, nessun motore o categoria visibile anticipatamente. Applicare contratto INF e definire esplicitamente ogni deroga.

## UI-01B — requisiti permanenti e audit aperto

Sviluppo organico, gestione aggregata, icone/testo, classificazione funzionale, trasparenza delle cause, manutenzione automatica con preferenze collettive facoltative. Solo territori abitati nella vista infrastrutturale ordinaria; strutture lasciate persistono e si deteriorano naturalmente. Verificare sorgenti e distinguere interventi informativi da operativi prima della candidata. Nessun test del gioco o modifica del motore in questa fase documentale.

## UI-01D — requisiti permanenti e audit aperto

D01–D12 approvate: tre schede distinte, rilevanza contestuale esplicita, registrazioni ordinarie aggregate, Cronaca recente e archivio permanente riservato esclusivamente agli avvenimenti davvero fondamentali, filtri progressivi, avvisi selettivi persistenti riconoscibili, notifica grave superiore richiudibile senza eliminare avviso laterale, decisioni obbligatorie con consultazione protetta e pausa coordinata, memoria selettiva delle conseguenze, collegamenti contestuali e contratto MEM-01–MEM-12. Audit del catalogo 99 eventi e messaggi motori, criteri, dati, dispatcher, persistenza e peso salvataggi; formalizzare TD01–TD12 prima della candidata. Possibile riutilizzo futuro dell'archivio per epilogo e possibili decisioni rinviabili esplicitamente progettate: ipotesi emerse, non incarichi approvati né nuove priorità. Nessuna implementazione anticipata.

## UI-01A — requisiti permanenti e audit aperto

A01–A12 approvate: osservatorio condiviso, rappresentazioni secondo metrica, vista ordinaria/tecnica/DEV, periodi rapidi/personalizzati e granularità adattiva, conservazione multilivello, grafici essenziali per demografia/scorte/lavoro/infrastrutture, confronti essenziali e grafici prevalentemente statici. Preservare approfondimenti informativi C/B con registri e riepiloghi; niente contabilità analitica universale o grafici per ogni attività. Contratto STAT-01–STAT-12 e collaudi TA01–TA12 nella specifica. Audit MetricsEngine, WorkDashboard, faunaMetrics, dati territoriali, dipendenze operative, renderer, dimensioni e prestazioni IndexedDB; durate di conservazione da misurare, consolidamento protetto SAVE-01. Nessuna nuova meccanica, nessuna modifica sorgenti. Cinque blocchi originari completati; F resta proposta non approvata, da decidere separatamente prima dell'eventuale progettazione aggiuntiva. Audit e formalizzazione dei collaudi prima della candidata; nessuna promozione senza regressione canonica e approvazione.
