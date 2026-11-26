# SAVE-02A — Rapporto di audit e consegna a SAVE-02B

## Esito e perimetro

Baseline immutato: `58effe5dcb3e38f1caba027db350a947ebdcbbe0`.
Ultima suite diagnostica verificata: `7ab80bb7b8f7b1d00b3332a2f0892aa133219ef6`.
Nessuna modifica a gioco, Atlante, catalogo, manifest o collaudi preesistenti durante SAVE-02A.

- 1155 file tracciati, 49 directory, 47 workflow.
- 290 sorgenti canonici (282 parti + 8 incorporati), 413 file scansionati, 76 collaudi rilevati dallo scanner, zero errori di acquisizione.
- 2452 corrispondenze lessicali: riferimenti allo stato 717, gestori UI 539, attese 295, transazioni 278, asincronia 219, storage 205, sincronia 195, asserzioni catalogo 4. Non sono conteggi di difetti.
- 51 collaudi Fase 5 Python/CJS: 34 menzionati dai due workflow principali; 17 non menzionati neppure nei 47 workflow inventariati. Menzione non equivale a esecuzione né a copertura funzionale.
- 24 test della modularizzazione precedente e due del Laboratorio Ricerca: inventariati, applicabilità individuale da stabilire. Il conteggio dello scanner (76) usa un filtro nominale diverso dall'inventario manuale.
- Nessun P0 accertato. Assenza assoluta di P0 non dimostrata.

## Evidenze riproducibili

- [Inventario statico PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45816457909).
- [Archivio inventario originale](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45812537178/artifacts/15112928573).
- [Diagnostica Chromium PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45816458183): 36/36 sessioni, 12 successi ordinari, 12 ritardi, 12 errori, 12 retry; 36 verifiche finali del commit; nessuna differenza tra candidata fallita e recuperata.
- Suite: `tools/audit_save02_transactions.py`. Verifica del valore bersaglio RAM/IDB, revisione +1, singola scrittura intercettata del comando, uguaglianza integrale del payload dopo retry; non certifica l'identità integrale RAM/IDB durante ogni comando né ogni possibile effetto collaterale.
- Primo fallimento diagnostico: attesa prematura di MioCivShell. Secondo: fixture priva della cattura iniziale delle metriche, recupero con MetricsEngine.capture(). Entrambi corretti solo nella diagnostica, poi 36/36 PASS.

## Matrice transazionale verificata

| Comando | Successo | Ritardo | Errore | Retry |
|---|---|---|---|---|
| Priorità nuova costruzione generale | PASS | PASS | PASS | PASS |
| Priorità nuova costruzione regionale | PASS | PASS | PASS | PASS |
| Manutenzione generale | PASS | PASS | PASS | PASS |
| Metodo produzione sale | PASS | PASS | PASS | PASS |
| Priorità regionale sale | PASS | PASS | PASS | PASS |
| Ereditarietà priorità sale | PASS | PASS | PASS | PASS |
| Insaporire i pasti | PASS | PASS | PASS | PASS |
| Razioni | PASS | PASS | PASS | PASS |
| Destinazione legname | PASS | PASS | PASS | PASS |
| Conservazione alimentare | PASS | PASS | PASS | PASS |
| Priorità depositi | PASS | PASS | PASS | PASS |
| Riserva sementi | PASS | PASS | PASS | PASS |

I collaudi SAVE esistenti coprono inoltre avanzamento, eventi, sperimentazione, recupero, risorse DEV, configuratore e raccolto agricolo con iniezione di guasti in scenari specifici; non si estende automaticamente il loro esito a ogni comando.

## Registro di consegna

| ID | Priorità | Causa/evidenza | Classificazione | Azione |
|---|---|---|---|---|
| A01 | P2 | Lettura diretta chiave partita legacy: test_costruzione_due_percorsi.py:34; test_direttive_ereditarieta.py:56; test_fibre_iniziali.py:24; test_interfaccia_politiche.py:116; test_ui_direttive_rifiniture.py:37; test_ui_ricerca02.py:55 | Difetto test accertato | SAVE-02B: lettura autorevole, verifica commit |
| A02 | P1 | 17/51 test Fase 5 non menzionati nei workflow | Lacuna di inventario accertata; copertura funzionale da stabilire | SAVE-02B/D: classificare e verificare equivalenze, suite straordinaria |
| A03 | P2 | test_interfaccia_politiche.py: 91 eventi invece dei 99 baseline | Difetto test accertato | SAVE-02B: riferimento manifest/catalogo canonico |
| A04 | P2 | Asserzioni dopo click/dispatchEvent senza attesa esplicita nei vecchi test direttive e politiche | Incompatibilità di sincronizzazione nei test | SAVE-02B: attendere coordinatore, riacquisire riferimenti |
| A05 | P2 | src/05-script.htmlpart: readRaw() restituisce lastGood/originalRaw con autorità IndexedDB | Distinzione semantica accertata, non bug del gestore | SAVE-02B: usare exportPersistedAsync per attestare persistenza reale, mantenere controlli cache dove intenzionali |
| A06 | P1 potenziale | 196-mio_civ_save_before_restore.jsfrag espone apply/flushSnapshot/tick sync e async; shell 05-script.htmlpart usa applyAsync e transactAsync nei percorsi ordinari | Nessun difetto osservato nei percorsi esaminati; raggiungibilità universale non dimostrata | SAVE-02C/D: classificare chiamanti residui prima di cambiare API |
| A07 | P1 potenziale | PersistenceFlow sostituisce S dopo commit; alias regionali possono divenire obsoleti | 12 comandi PASS nei quattro scenari; rischio residuo fuori campione | SAVE-02B: evitare alias obsoleti nei test; SAVE-02C/D: ulteriori percorsi se evidenze concrete |
| A08 | P3 | UnifiedEvents e EventLab.install disattivati; NativeNarratives/NativeSlots.install rifiutano import storico; vecchio pannello istituzioni non montato | Legacy intenzionale, nessuna correzione necessaria nei percorsi inattivi esaminati | Conservare; verificare eventuali chiamanti attivi prima di rimuovere codice |
| A09 | P2 potenziale | normalizeSave in 163-eventlab.jsfrag accede a o.extraction prima del controllo null | Non riprodotto, precondizioni da verificare | SAVE-02C: test input invalidi attraverso ingresso reale, nessuna modifica preventiva |

## Classificazione dei 17 test fuori workflow

| Test | Stato per SAVE-02B |
|---|---|
| test_contratto_famiglie_salatura.py | Candidato applicabile; eseguire e classificare |
| test_costruzione_due_percorsi.py | Obsoleto accertato; aggiornare e rieseguire |
| test_dev_bersaglio_salatura.py | Candidato applicabile; eseguire e classificare |
| test_dev_evaporazione.py | Candidato applicabile; eseguire e classificare |
| test_direttive_ereditarieta.py | Obsoleto accertato; aggiornare e rieseguire |
| test_evaporazione_sale.cjs | Candidato applicabile; eseguire e classificare |
| test_fibre_iniziali.py | Obsoleto accertato; aggiornare e rieseguire |
| test_interfaccia_politiche.py | Obsoleto accertato; aggiornare e rieseguire |
| test_naturale_sale_pasti.py | Candidato applicabile; eseguire e classificare |
| test_produzione_costruzione.py | Candidato applicabile; eseguire e classificare |
| test_salatura_mirato.cjs | Candidato applicabile; eseguire e classificare |
| test_salatura_popup.py | Candidato applicabile; eseguire e classificare |
| test_sale_pasti.cjs | Candidato applicabile; eseguire e classificare |
| test_save01b_retry_diagnostic.py | Storico/specialistico; equivalenza o applicabilità da dimostrare |
| test_save01c1_indexeddb.py | Storico/specialistico; equivalenza o applicabilità da dimostrare |
| test_ui_direttive_rifiniture.py | Obsoleto accertato; aggiornare e rieseguire |
| test_ui_ricerca02.py | Obsoleto accertato; aggiornare e rieseguire |

## Esclusioni e limiti

Storage editoriale Atlante, preferenze UI, libreria cataloghi, archivi narrativi inattivi, fixture legacy, migrazione e guardie ripristino non sono automaticamente errori. Le funzioni sincrone dei motori puri, rendering e contesti isolati non vanno convertite indiscriminatamente. I wrapper sync di persistenza sono protetti da assertSynchronousContext con autorità IndexedDB. Gli ingressi UI principali analizzati usano OrdinaryCommands, Operations e PersistenceFlow.run; l'inventario lessicale non costituisce prova di raggiungibilità di ogni ingresso. Le evidenze non ancora classificate semanticamente restano disponibili nell'archivio integrale; nessuna certificazione esaustiva viene dichiarata.

## Handoff

Chiusura documentale della fase di inventario e diagnostica mirata; audit di compatibilità globale ancora aperto. SAVE-02B può partire dalle sei incompatibilità dimostrate, senza cambiare gameplay. A06/A07/A09 e applicabilità dei test storici rimangono esplicitamente aperti. Non consolidare in main finché non siano eseguite le verifiche residue, la suite straordinaria applicabile e il collaudo manuale. Nessuna asserzione va eliminata soltanto per ottenere un workflow verde.

## Addendum SAVE-02B — validazione del primo lotto

Commit verificato: `b972298bb074543eb105ee2c6acb400c5acdeaa6`.

- [Compatibilità: 6/6 job PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45817405935): fibre iniziali, costruzione due percorsi, direttive/ereditarietà, rifiniture direttive, UI RICERCA-02, interfaccia politiche.
- [Inventario statico PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45817405728) (scanner riferito al baseline originale, non al nuovo commit).
- [Diagnostica transazionale PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45817405831).

A01 e A03: corretti e validati nei sei test interessati. A04: corretto nei sei test, non attestato globalmente. A05: letture autorevoli introdotte nei test migrati; verifiche cache intenzionali e revisione degli altri test rimangono distinte. A02: sei dei 17 test precedentemente fuori workflow ora eseguiti dal nuovo workflow SAVE-02B sul ramo dedicato; gli altri undici richiedono classificazione di applicabilità/equivalenza ed eventuale esecuzione straordinaria. A06/A07/A09 restano aperti nei limiti documentati. Nessuna modifica a sorgenti del gioco, catalogo o bilanciamento. Non consolidato in main.

Esito: primo lotto SAVE-02B validato, audit globale e classificazione degli altri undici test ancora aperti.

## SAVE-02B — secondo lotto, classificazione preliminare

| Test | Decisione ed evidenza |
|---|---|
| test_salatura_popup.py | Alias esatto tramite runpy.run_path di test_sale_pasti_browser.py, già incluso nel workflow mirato; nessuna copertura autonoma. Non duplicare. |
| test_contratto_famiglie_salatura.py | Contratto semantico e sincronizzazione Atlante/Gioco; eseguire originale. |
| test_dev_bersaglio_salatura.py | Preparatore DEV; chiamate sync attemptNewScenario/openChainDecision potenzialmente obsolete sotto IDB, verificare prima di migrare. |
| test_dev_evaporazione.py | Preparatore DEV, cinque albe, esiti opposti e fonte assente; stessi wrapper sync potenzialmente obsoleti. |
| test_evaporazione_sale.cjs | Motore puro e confronto storico a6fc468; distinguere regressione funzionale da asserzione immutabilità storica. Checkout completo necessario. |
| test_naturale_sale_pasti.py | Partita ordinaria fino ad alba 121 o estinzione; click senza barriera osservabile, rischio race. Non dimostra scoperta sale se non raggiunta. |
| test_produzione_costruzione.py | Motori e UI; dispatchEvent manutenzione seguito da asserzione immediata, potenziale race. |
| test_salatura_mirato.cjs | Motori puri in VM; eseguire originale. |
| test_sale_pasti.cjs | Consumi, morale, idempotenza e contratto sorgente; eseguire originale. |
| test_save01b_retry_diagnostic.py | Diagnostica specialistica, cache intenzionale e lettura autorevole finale; eseguire 20 ripetizioni, --corrected --hold-write, conservare JSON. |
| test_save01c1_indexeddb.py | Backend isolato file:// e profilo persistente, non integrazione runtime; eseguire come evidenza specialistica, non sostituisce test C.2.6. |

Nuovo workflow SAVE-02B residual: dieci job indipendenti, nessuna modifica ai test originali prima della raccolta. Il wrapper esatto test_salatura_popup.py è classificato per equivalenza strutturale; il suo target resta nel workflow mirato. Nessuna asserzione saltata nei dieci job. Esiti da acquisire.

## SAVE-02B — chiusura definitiva

Baseline validato: `1bdf8f4820c11707b2c31bde60343605e9ee06a5`.
- [Compatibilità 6/6 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45825974435).
- [Residui 10/10 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45825974553).
- [Transazioni 36/36 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45825974488).
- [Inventario statico PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45825974584).

17 test classificati: 16 eseguiti con successo, un alias esatto (test_salatura_popup.py). A01/A03 chiusi; A02 chiuso per i 17 test Fase 5, non per l'applicabilità storica generale; A04/A05 chiusi per i test migrati, non per tutti i possibili chiamanti. Nessuna modifica al runtime, catalogo o manifest. I due preparatori DEV sono stati validati senza correzioni funzionali: fixture normalizzata e zero differenze RAM/IDB nei cinque campi verificati; nuova partita naturale effettiva all'alba 1, zero familiarità e nessun adattatore. Confronto storico evaporazione: otto sostituzioni esatte di persistenza, resto invariato. SAVE-01C.1: 34 controlli PASS, Chromium 141, file://, sandbox attiva, namespace di rete isolato su Ubuntu 22.04; navigator.onLine osservato ma non usato come prova dell'isolamento nel runner. Nessuna protezione disabilitata. A06/A07/A09 trasferiti a SAVE-02C. SAVE-02D/E ancora aperti. Non consolidato in main.
