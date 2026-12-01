# Roadmap operativa — Mio Civ — Le Prime Lune

**P02.4C PERF-01 — finestra statistica di 360 albe, 1 dicembre 2026.** Decisione approvata: sostituisce A05 multilivello e OBS-10 per la fase corrente. Candidata locale basata su `3f372d8eb126e8b826a022ca03d1593957c1dad8`, gate aperto. P02.4C precedente: cumulativa 46527875750 PASS, L4 46527875493 tentativo 2 PASS 39/39; PERF-01 isolato 46538033550 tentativo 3 misure native ottenute, confronto hash non risolto. Nuovo limite su observations v1 (giornalieri, non fatti fondamentali e non dati dei motori), pulizia alla fine dell’alba candidata. Prova VM controllata fino all’alba 818: parità dopo sola proiezione autorizzata, 360 righe giornaliere, 6.914.033 → 3.193.733 byte (−53,81%). Browser e L4 da eseguire su commit pubblicato. P02.5 ricalibrata: copertura, archivi fondamentali e identità fatti/episodi, niente aggregazione statistica illimitata. Main invariato. [Rapporto](../docs/collaudi/UI-01-P02-4C-PERF01.md).

**P02.4B — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `7d4de81acbd332186d9ca85bfc19c1d78a7b70d1`, collaudato su `9239fd182f7b975491865277bbc5b2b8b0fd9d59`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46513913389) P01 browser 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, P02.4B VM 13/13 e browser 37/37, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46513913417) 39/39, 808,957 s netti, nessuna esclusione. Scenario albe 11–16: partenza effettiva dopo lavoro, parità live/raw escluso solo workLife, reload e retry IndexedDB PASS. Delta raw finale +11258 byte, registro 11246 byte. Warning preesistente registry/policy hash mismatch fase5.test_contratti_motori: profilo full, esclusioni disabilitate; debito tecnico separato. P02.4C autorizzata; P02.4/P02 non certificati, main invariato.

**P02.4A — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `e380ee0b143e30fb6cf25d6ba9cf90e13af02c27`, collaudato su `90e2a21d210623ddb7a0e6cfdb501ffcf9db4351`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273885) P01 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273703) 39/39, 806,502 s netti, nessuna esclusione. Ricollocazione reale albe 11–14: censimenti e passaggi riconciliati, stato operativo e raw identici escluso soltanto observations.demography, nutritionHealth preservato, reload IndexedDB e fallimento/retry senza duplicazione verificati. Delta raw finale +936 byte (registro 922 byte), fixture breve. [Rapporto](../docs/collaudi/UI-01-P02-4A.md). P02.4B autorizzata dal gate tecnico, non ancora implementata; P02.4 complessiva e P02 non certificati, main invariato.

**P02.3 — Gate tecnico PASS, 30 novembre 2026.** Candidata `f4fd943d40793379333714316fd25d2c710be014`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127897) P01 365/365, P02.2 VM 19/19 e differenziale storico 12/12, P02.3 VM 15/15 e browser 27/27, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127885) 39/39, 844,332 s netti, nessuna esclusione. Scenario deterministico Excel albe 10→13: stato operativo e raw identici escluso il nuovo root observations, pasto/cure riconciliati, molteplicità ferite, reload IndexedDB e fallimento commit/retry senza duplicazione verificati. Delta raw a fine alba 13 +1734 byte; incremento osservato 541 byte/alba fra 11 e 13 in questa fixture. [Rapporto](../docs/collaudi/UI-01-P02-3.md). P02.4 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica o manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.2 — Gate tecnico PASS, 30 novembre 2026.** Candidata `3d031bfd0a8e0980be2172cf19b5ddf5ab8c11a8`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607459) P01 365/365, contratti osservativi 19/19 gruppi VM, differenziale P02.2 12/12, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607464) 39/39, 940,768 s netti, nessuna esclusione. Differenziale controllato Excel da alba 10 a 13: stato operativo e raw persistito identici, registro non creato automaticamente, probe sintetico opzionale conservato da SAVE-01 IndexedDB anche dopo reload. Payload iniziale UTF-8 201172 byte identico. [Rapporto](../docs/collaudi/UI-01-P02-2.md). P02.3 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica in P02.2, nessun nuovo manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.1 — 30 novembre 2026:** completato l'audit statico mirato e documentati i contratti logici OBS-01–OBS-12, catalogo iniziale, confini causali e matrice delle prove. [Rapporto P02.1](../docs/audit/UI-01-P02-1-FONTI-E-CONTRATTI.md). Nessuna modifica runtime, schema fisico o prova P02; prossimo P02.2, definizione del registro minimo, proiezioni pure e baseline differenziale. P01 certificata, P02 in corso, main invariato. Le tranche interne P02.2–P02.6 sono una suddivisione tecnica di attuazione; Q01/Q02 restano P03.

**P01 — GATE DI PACCHETTO PASS, 30 novembre 2026.** Candidata certificata per il perimetro P01: `eaf670c7e6121e99c9b33f4179fce96fe2c9a1a5`. [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113836) 365/365 (8+8+24+121+77+127), zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113849) 39/39 PASS, 800,274 s netti, nessuna esclusione. Collaudo manuale riferito dal giocatore FIX-02 33/33 e finale FIX-05 10/10, nessuna osservazione finale; MA-01–MA-04 chiuse. La revisione F01 conserva gestionali/DEV scuri e narrazione in pergamena. P02 è in corso: audit P02.1 documentato, P02.2, P02.3 e P02.4A gate tecnico PASS, P02.4B prossimo. Conservare router, memoria transitoria, pausa, guardie operative, modalità indipendenti, salvataggi e motori. Non equivale a certificazione globale UI-01, L1 o promozione main; main resta `7bd8abf65f88648c9b97aefebe170268668eb05d`.

I checkpoint seguenti sono storici e superati dallo stato di gate sopra.

> **Checkpoint candidato P01.4 FIX-02 — 30 novembre 2026.** Gate tecnico PASS sul commit `a7ae49bd024d71fb11bec7b990097976ebe10ca3`: [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46425504394) P01.2 8/8, P01.3 8/8, P01.4 24/24 browser; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46425504473) 39/39 PASS. [Rapporto](../docs/collaudi/UI-01-P01-4.md). Prossima tranche P01.5: fondazioni grafiche e riorganizzazione delle superfici. Restano aperti gate complessivo P01, collaudo manuale e compatibilità desktop; nessuna certificazione L1 o promozione a main. TEST-01 senza esclusioni.

**P01 FINAL-GATE FIX-05 — 30 novembre 2026:** base `29707b3da3c2fbaa2ef20f0ec5732cc3f2202f5f`. [CI mirata FIX-04](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46464552552): P01.2/3/4/5A/5B PASS, C FAIL su scheda iniziale DEV (1280×720). [L4 FIX-04](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46464552482): 24 PASS, 1 FAIL (`test_dev_avanzamento_ordinario_ui`, pulsante non visibile), 14 non raggiunti. Il callback diretto del banner trasmetteva MouseEvent interpretato come regione; raccordo esplicito senza argomenti e selezione Risorse solo per parametro stringa non vuoto. Nessun cambiamento grafico o operativo, nessuna asserzione rimossa; L4 invariata salvo aggiornamento confronto storico esatto. Candidata FIX-05 locale; CI completa e manuale DEV/MA-04 ancora obbligatori. P01 non certificata, P02 non avviata, main invariato.

**P01 FINAL-GATE FIX-04 — 30 novembre 2026:** base `34bd35e45859dad00253e86f63d9b60dc5b91031`, [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46458973076) 320/320, zero page errors, [L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46458973032) 39/39 (784,798 s). Collaudo manuale FIX-02 33/33; in FIX-03 screenshot confermano centratura e pergamena visivamente, DEV da rifinire; nessuna conferma esplicita MA-04. Intervento approvato solo DEV: schede esclusive con tastiera, header e X stabili, scroll interno, campi compatti, selezione temporanea conservata al refresh e azzerata alla chiusura. Controlli e azioni canoniche unici, nessuna modifica a motori, palette narrativa o persistenza. Candidata FIX-04 locale; CI completa e manuale DEV/MA-04 ancora obbligatori. P01 non certificata, P02 non avviata, main invariato.

**P01 FINAL-GATE FIX-03 — 30 novembre 2026:** base `80f2cc51da0be6042c56823844a45c7984919e6d`, [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46449434159) 290/290, zero page errors, [L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46449433822) 39/39, 946.282 s; manuale utente 33/33 PASS funzionali, con MA-01 centratura, MA-02 DEV, MA-03 revisione F01 pergamena confermata. FIX-03 locale; pubblicazione, CI cumulativa e manuale mirato ancora necessari. P01 non certificata, P02 sospesa, main invariato.

**P01 FINAL-GATE FIX-02 — 30 novembre 2026:** base `21b050a`; L4 39/39, P01.5A 121/121 e B 77/77 PASS; C fallita su tipografia narrativa. Correzione CSS circoscritta e diagnostica rafforzata; [rapporto e manuale](../docs/collaudi/UI-01-P01-5C.md#final-gate-fix-02--30-novembre-2026). Gate aperto, nuova CI e manuale da completare; P02 sospesa.

**P01 FINAL-GATE FIX-01 — checkpoint storico — 30 novembre 2026:** base `c058517`; CI mirata e L4 fallite per geometria pannelli e sovrapposizione banner DEV. Correzione circoscritta preparata, [rapporto e nuove evidenze](../docs/collaudi/UI-01-P01-5C.md#final-gate-fix-01--30-novembre-2026). Gate P01 aperto: CI cumulativa, L4 e manuale da completare; P02 sospesa, main invariato.

**P01.5A/B/C — lavorazione storica precedente alla pubblicazione c058517:** shell a due fasce, compressione e preferenze dei pannelli, contatori, panoramiche Comunità/Risorse e attività, superfici gestionali estese e consolidamento dei dialoghi narrativi e componenti interni scuri. [P01.5A](../docs/collaudi/UI-01-P01-5A.md) · [P01.5B](../docs/collaudi/UI-01-P01-5B.md) · [P01.5C](../docs/collaudi/UI-01-P01-5C.md). Build e contratti VM verificati localmente; pubblicazione c058517 completata, browser e L4 falliti, manuale aperto. Uniformazione completa, dati P02 e gate P01 non certificati.

## UI-01 — audit e piano approvati il 30 novembre 2026

Stato del ramo documentale `design/ui-01`: 66/66 decisioni, audit statico, Q01 (contabilità aggregata delle strutture) e Q02 (manutenzione automatica nel lavoro dei costruttori) e piano complessivo approvati dal giocatore. [Specifica e decisioni Q01/Q02](../docs/specifiche/UI-01.md), [rapporto tecnico](../docs/audit/UI-01-AUDIT-TECNICO.md), [matrice 66](../docs/audit/UI-01-MATRICE-66.md), [inventario eventi e comunicazioni](../docs/audit/UI-01-INVENTARIO-EVENTI.md), [piano implementativo e collaudi](../docs/specifiche/UI-01-PIANO-IMPLEMENTATIVO.md). Questi riferimenti sono obbligatori per la futura lavorazione; le formulazioni storiche di audit/piano aperti sono superate dall'approvazione del 30 novembre. I dettagli tecnici Q01/Q02 si definiscono e verificano in P03, senza inventare parametri o dati storici.

Ordine P01 fondazioni, P02 dati e persistenza, P03 infrastrutture/manutenzione, P04 comunità/risorse/lavoro, P05 Cronaca/Avvisi/Decisioni, P06 statistiche e uniformazione. P01 concluso sul ramo candidato con FIX-05, gate di pacchetto PASS. P02 in corso — P02.1 documentata, P02.2, P02.3 e P02.4A gate tecnico PASS, prossimo P02.4B: lavoro, morale e abilità; poi P02.4C protezione, combustibile e scorte, compatibilità e parità degli esiti, senza nuovi motori, formule, punteggi, soglie arbitrarie o anticipazione di Q01/Q02. TEST-01 osservativo, esclusioni disabilitate; gate canonico e approvazione prima di promozione.

Aggiornata il 30 novembre 2026 (consolidamento documentale UI-01). Base tecnica consolidata: PR #99, merge `e5d89d54b5e591111951a4c4ac6330e34ac3c56f`. Fonte: [stato ufficiale](STATO_PROGETTO.md), [specifica EFG](../docs/specifiche/RICERCA-03-EFG.md), [evidenze di chiusura](../docs/collaudi/evidenze/final-polish-01-f3af186.json). Questo documento registra la transizione corrente e non sostituisce le specifiche storiche o l'intero piano di sviluppo.

| Blocco | Stato |
|---|---|
| RICERCA-01 — Conservazione alimentare | Integrato nella release; regressione canonica PASS |
| RICERCA-02 — Salatura ed evaporazione | Integrato nella release; regressione canonica PASS |
| RICERCA-03 — Prime abitazioni, EFG e FINAL-POLISH-01 | Consolidato su main, collaudo manuale riferito PASS e 39/39 canonici |
| SAVE — IndexedDB e recupero | Integrato; nessun ripristino legacy richiesto |
| MIGRAZIONE-01 | Integrato; M01–M06 riferiti PASS, regressione canonica PASS |
| TEST-01 | Operativo osservativo; esclusioni disabilitate; L1 iniziale verificata |
| UI-01 — Interfaccia e informazioni | Progettazione conclusa: E, C, B, D, A, F approvati (66/66 decisioni); audit statico, Q01/Q02, piano dei sei pacchetti e piano collaudi approvati; P01 gate di pacchetto PASS su FIX-05; P02 in corso: P02.1 documentata, P02.2, P02.3 e P02.4A gate tecnico PASS, P02.4B prossima |

## UI-01 — perimetro concordato

- Revisione dei grafici tecnici.
- Miglioramento della visualizzazione delle infrastrutture.
- Revisione dei bisogni del popolo.
- Pulizia della Cronaca.
- Organizzazione delle informazioni mostrate al giocatore.

Nessuna nuova meccanica implicita autorizzata da questo aggiornamento. B05/B08/B10 definiscono requisiti operativi espliciti da verificare e specificare prima dell'implementazione (rimozione gestione individuale, preferenze collettive di manutenzione, persistenza e deterioramento naturale delle strutture abbandonate). Aprire una nuova candidata/PR separata, partendo dal main consolidato; definire i requisiti e collaudi mirati, mantenere il gate canonico prima della promozione. Consultare direttamente le esecuzioni GitHub Actions per commit/ramo mediante l'API del repository; non richiedere link al giocatore se acquisibili. La certificazione L1 non abilita automaticamente esclusioni.

## UI-01 — Registro progressivo di progettazione (27 novembre 2026)

Ramo `design/ui-01`; [specifica canonica approvata](../docs/specifiche/UI-01.md). Stato progettuale, non release né implementazione. E — Architettura generale: 12/12; C — Bisogni del popolo: 12/12; B — Infrastrutture: 12/12; D — Cronaca, Avvisi e Decisioni: 12/12; A — Grafici e statistiche: 12/12. F — Uniformità visiva e usabilità: 6/6, aggiuntivo esplicitamente approvato. Totale 66/66 nei sei blocchi. Progettazione conclusa, non implementazione. Aggiornare la specifica alla conclusione di ogni blocco. Nessun merge in main o modifica dei motori in questa fase.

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

## UI-01B — requisiti permanenti e verifiche operative

Sviluppo organico, gestione aggregata, icone/testo, classificazione funzionale, trasparenza delle cause, manutenzione automatica con preferenze collettive facoltative. Solo territori abitati nella vista infrastrutturale ordinaria; strutture lasciate persistono e si deteriorano naturalmente. Verificare sorgenti e distinguere interventi informativi da operativi prima della candidata. Nessun test del gioco o modifica del motore in questa fase documentale.

## UI-01D — requisiti permanenti e verifiche operative

D01–D12 approvate: tre schede distinte, rilevanza contestuale esplicita, registrazioni ordinarie aggregate, Cronaca recente e archivio permanente riservato esclusivamente agli avvenimenti davvero fondamentali, filtri progressivi, avvisi selettivi persistenti riconoscibili, notifica grave superiore richiudibile senza eliminare avviso laterale, decisioni obbligatorie con consultazione protetta e pausa coordinata, memoria selettiva delle conseguenze, collegamenti contestuali e contratto MEM-01–MEM-12. Audit del catalogo 99 eventi e messaggi motori, criteri, dati, dispatcher, persistenza e peso salvataggi; formalizzare TD01–TD12 prima della candidata. Possibile riutilizzo futuro dell'archivio per epilogo e possibili decisioni rinviabili esplicitamente progettate: ipotesi emerse, non incarichi approvati né nuove priorità. Nessuna implementazione anticipata.

## UI-01A — requisiti permanenti e verifiche operative

A01–A12 approvate: osservatorio condiviso, rappresentazioni secondo metrica, vista ordinaria/tecnica/DEV, periodi rapidi/personalizzati e granularità adattiva, conservazione multilivello, grafici essenziali per demografia/scorte/lavoro/infrastrutture, confronti essenziali e grafici prevalentemente statici. Preservare approfondimenti informativi C/B con registri e riepiloghi; niente contabilità analitica universale o grafici per ogni attività. Contratto STAT-01–STAT-12 e collaudi TA01–TA12 nella specifica. Audit MetricsEngine, WorkDashboard, faunaMetrics, dati territoriali, dipendenze operative, renderer, dimensioni e prestazioni IndexedDB; durate di conservazione da misurare, consolidamento protetto SAVE-01. Nessuna nuova meccanica, nessuna modifica sorgenti. Tutti i sei blocchi approvati. Audit e formalizzazione dei collaudi prima della candidata; nessuna promozione senza regressione canonica e approvazione.

## UI-01F — requisiti permanenti e verifiche operative

F01 A, F02–F06 C: identità scura uniforme anche per narrazione e memorie, mappa distinta; tipografia ibrida, componenti/iconografia condivisi, densità per funzione, desktop adattivo e disposizione dei pannelli principali ricordata (non espansioni dei menù), sistema modulare estendibile. Contratto GUI-01–GUI-12 e TF01–TF06 nella specifica. Full HD riferimento, 1280×720 minimo candidato non certificato; font, contrasto, dimensioni, scala interna, catalogo tecnico, CSS/asset/licenze, persistenza preferenze, Atlante/DEV da verificare. Nessuna nuova meccanica o modifica sorgenti.

## UI-01 — percorso successivo alla progettazione

1. Audit tecnico dei sorgenti canonici, componenti, fonti e metriche, eventi/avvisi, dispatcher/pausa, persistenza, costi e dipendenze dei sei blocchi; distinguere requisiti informativi da interventi operativi B05/B08/B10, risolvere punti aperti senza inventare parametri.
2. Piano implementativo con pacchetti coerenti, frammenti coinvolti, dipendenze, criteri di accettazione e verifiche obbligatorie. Nessuna programmazione anticipata.
3. Candidata separata dalla base ufficiale, implementazione progressiva e collaudi mirati; TEST-01 osservativo, esclusioni disabilitate.
4. Certificazione finale con collaudo manuale, GitHub Actions e regressione canonica obbligatoria; consolidamento in main solo dopo autorizzazione. Il ramo design contiene soltanto documenti e non è una release.
