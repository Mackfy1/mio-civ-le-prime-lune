# P05.2-C FIX-01 — NARRATIVE & RESPONSIVENESS
11 dicembre 2026. **Candidata locale con riserve: FIX-01 non dichiarata integralmente completata o certificata.**

## Identità e conservazione
Protocollo c13a21ad854646cf7558bb64eb4dd1343eb899d4, copia e provenienza incluse. Base confronto99f904212dca1a9bbfcdc9bf9e254e3632cc4a91; partenza7669f7f2eab1419505b8070927b852c899706970/tree49569ec560e6e3582d15c0eaa854f5acac64aef3, ramo locale separato local/p052-c-fix01. Originali CONSERVATIVE EXIT (SHA91bf179b2c1bc3a908d75e750199a63144dec2b64f1ad7eeccf94bdb4029dd14) e P05.2-C/33 prove (SHA434adc012c934b4a4436b07aef123ea786506881594c14bfdcc062acd748b290) recuperati, CRC e manifest verificati, inclusi integralmente. HTML originale B preservato. I nove PNG del collaudo manuale non presenti nei percorsi locali indicati: conservati indice e consolidamento ufficiali, non inventata disponibilità del relativo ZIP.

## Matrice F01–F11
| Fase | Esito e perimetro effettivo |
|---|---|
| F01 | PARZIALE: partita precedente vuota non esportata, come confermato dall’utente. Nessuna causa attribuita arbitrariamente. Copia manuale giorno61 e checkpoint legacy giorno10 analizzati. |
| F02 | PASS circoscritto: inizializzazione ordinaria reale produce una fondazione, persistita in IndexedDB e identica dopo reload. Nessuna iniezione di record, nessuna nuova scoperta forzata. Non certifica tutti i producer. |
| F03 | PASS: manuale giorno61 devMode=false, senza testScenario/devConfiguration sintetici, startedDay1/asOfDay61/completeFromCreation=true,1 recente e4 fondamentali; importazione preserva la sezione esatta. Legacy giorno10 senza sezione viene migrato ad archivio vuoto startedDay10: assenza coerente con no-backfill, non prova sulla partita perduta. |
| F04 | PARZIALE:36 finestre A/B/C,2 ripetizioni per input/velocità, ×1/×3/×5, file:// reale, stesso Chromium e viewport1280×800. Mancano salvataggio avanzato e confronto statistico sufficiente delle albe a identica fase di pausa. Nessun PASS generale di prestazione. |
| F05 | PASS della causa circoscritta: profilo CPU individua snapshot+confrontoJSON nei listener editing non pertinenti, già presenti in A. Le proiezioni narrative su giorno61 costano in totale0,5–0,6ms per4 chiamate, non spiegano170ms di ritardo. Nessuna cache o modifica speculativa del motore narrativo. |
| F06 | PASS circoscritto: controlli pausa/velocità con gestore canonico isolati dal bubbling verso listener editing estranei; lettura narrativa intercettata in capture solo sui propri controlli. Guardie busy/SAVE-01 e listener effettivi immutati. Zero avvii dopo pausa elaborata nei36 casi registrati; alba in corso termina atomicamente, senza timer duplicati. +1 differenziale reale PASS; +7/+stagione non rieseguiti, binding e controller invariati. Responsività generale degli altri percorsi non dichiarata risolta. |
| F07 | PASS: pulsante Archivio leggibile su fondo scuro, contrasto calcolato ≥4,5 su vuoto/popolato; hover/focus/disabled stilizzati localmente. |
| F08 | PASS: archivio senza memorie distinto da ricerca senza risultati; avviso riporta soltanto startedDay attestato, senza dedurre arbitrariamente importazione o ricostruire il passato. |
| F09 | PASS mirato con riserve:33 controlli precedenti pertinenti rieseguiti;44 nuovi controlli integrati PASS;3 build differenziale di un’alba ordinaria con raw byte-identico, storage IDB e temporizzazione input reali. Una microprova supplementare fallita per strumentazione è conservata e NON contata PASS; dettagli sotto. Nessuna cumulativa o L4. |
| F10 | PASS sulle5 professioni realmente disponibili nella copia manuale: Raccolta, Caccia, Artigianato, Estrazione, Costruzione, generali/regionali aperte,1280/900px, no overflow, righe ≤540px. Priorità generali/regionali cambiate tramite handler originali e confermate dopo reload. Finestre di professioni sconosciute non sbloccate artificialmente: copertura non esaustiva delle altre professioni. Chiusura senza nuove modifiche e Conferma canoniche; nessun nuovo undo. |
| F11 | PASS locale: bordi, padding, descrizioni e filtri compattati; palette e pergamena esistenti,12+12 recenti/24 archivio, periodi chiusi, ricerca/filtri/ordine/contatore/reset, ritorno e nomi storici preservati. Screenshot effettivi desktop/tablet inclusi. Filtri non sticky, per non coprire contenuti; intestazione gestionale esistente resta fissa. Approvazione grafica del giocatore pendente. |

## Causa e modifica minima
Il profilo reale di B assegna circa347ms di campioni CPU al listener anonimo di OrdinaryCommands.listen (somma su più clic), che sui target NON corrispondenti clona l’intero S, esegue il generator e confronta i JSON per proteggere lo stato. Non è un difetto introdotto dalla Cronaca: A mostra lo stesso comportamento. Il comando pausa applica speed0 subito, ma il bubbling continua nel lavoro non pertinente e ritarda il frame di feedback.

La modifica NON altera OrdinaryCommands.listen, le sue asserzioni, SAVE-01, lease, scheduler, intervalli1100/speed o avanzamento. I pulsanti pausa/velocità eseguono i gestori originali, chiudono il menu contestuale come prima e fermano la propagazione del proprio clic. I soli controlli di lettura narrativa gestiscono il proprio evento in capture; il blocco busy precedente resta attivo. I controlli che modificano priorità continuano a usare i listener e le transazioni originali, verificati con edit e reload. Nessun cambiamento a classificatore/store/producer, retention, motori, RNG, calendario, catalogo, backend o formato.

## Confronto prestazionale effettivo
N=2 per velocità/input,6 per riga aggregata: riportati mediane/max, non p95. Costo lato driver comprende il roundtrip del clic reale, distinto da handler e frame. Tempi monotoni e dati grezzi in perf-A/B/C.json; CPU, frame/long task, clone/validate/project/sort e render separati negli altri file.

| Input | Build | Clic lato driver mediana ms | Handler→frame mediana / max ms | Alba mediana / max ms |
|---|---|---:|---:|---:|
| manual-day61 | A | 171.34 | 167.75 / 176.20 | 151.40 / 166.50 |
| legacy-day10 | A | 45.24 | 40.85 / 43.00 | 146.25 / 152.20 |
| manual-day61 | B | 169.71 | 166.75 / 169.90 | 145.90 / 153.00 |
| legacy-day10 | B | 42.09 | 38.70 / 44.00 | 143.25 / 148.50 |
| manual-day61 | C | 47.21 | 1.05 / 1.30 | 220.55 / 244.30 |
| legacy-day10 | C | 24.16 | 0.90 / 0.90 | 102.35 / 110.30 |

Le albe C giorno61 comprendono la pausa durante il commit, mentre A/B ricevono spesso il clic dopo il completamento: **non trattare220ms contro150ms come confronto di fasi equivalenti o come PASS di non-regressione**. Il codice immutato advanceFlow salva nuovamente speed0 quando il raw appena scritto non coincide con S dopo stop: le transazioni aggiuntive sono registrate nel probe storage. Non rimuovere questa protezione per ridurre i tempi. Un’alba ordinaria speed0 identica nelle tre build produce invece raw esattamente uguale. Nessuna riduzione della velocità nominale o aumento dei timeout.

La soglia è stata congelata prima di C: rumore A/A massimo14,44ms, tetto comparativo Amax+rumore e obiettivo frame33,4ms. Il feedback C rispetta questo obiettivo nei casi osservati; non prova fluidità su partite avanzate o su tutti i comandi. Nel probe supplementare con timestamp input catturato a window prima della guardia busy: clic A178,3ms, B180,4ms, C5,2ms; state/RNG identici dopo la prima alba controllata. Alcuni pointerdown del primo gruppo sono legittimamente bloccati dalla guardia busy: non sono spacciati per misure mancanti zero; handler/host restano registrati. Microprove di proiezione su fixture densa1000 esplicitamente sintetica NON equivalgono a salvataggio avanzato autentico.

## Fallimenti e limiti conservati
- Nuovo test integrato: prima esecuzione fermata per argomento Playwright non keyword (`arg=`); corretto il solo test, log conservato.44 controlli successivi PASS.
- Microprova addizionale phase-matched-control: setup terminava con assegnazione di una funzione; Playwright esegue il valore funzione restituito, provocando un advanceAsync() a zero giorni e incrementando il contatore prima dell’alba reale. L’oracolo contatore==1 non poteva più corrispondere al giorno62 e ha raggiunto il timeout originale. Causa dimostrata con un contatore su pagina vuota, senza gioco. Prova FAIL, nessun retry e nessun aumento timeout. Non usata per certificare costo delle albe; evidenze complete preservate. Il numero di tick di quella microprova non è stato registrato: il budget pianificato72 non viene attestato retroattivamente come rispettato. Le altre36 finestre registrano36 albe, probe funzionale/input6; diagnostica CPU separata con limite temporale breve. Nessuna campagna estesa autorizzata o simulazione riavviata.
- Salvataggio avanzato originale e causa dell’Archivio vuoto non determinabili: utente conferma mancata esportazione. Nessun recupero dal browser personale o backfill tentato.
-44 controlli e33 del percorso sono PASS sull’artefatto FIX precedente749b...; il successivo unico delta runtime è il messaggio legacy basato sull’alba attestata invece dell’ipotesi importazione. Verificato sull’HTML finale tramite microprova reale dedicata; tempi automatici, propagazione, store e motori invariati. Matrice di riuso in PERF_C_TO_FINAL_IDENTITY.json. Non dichiarato nuovo PASS integrale sullo stesso identico artefatto.

## Artefatto e verifiche finali
HTML `ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_C_FIX_01_CANDIDATO.html`,4.008.986 byte, SHA-256 `e571de8988b409d2b9f93da4ebae76f16b0a85142af71aa9bc43733eac5f67e1`. Manifest candidato coerente,286 frammenti, strict-release/check e11 script sintatticamente validi. Registro: sola nuova voce conservativa minimum_level4/selection_eligible=false, hash pertinente e validazione esistente PASS. Nessuna modifica alle asserzioni storiche.

Conservati gli HTML base/B e tutti gli archivi F5/F6. Main7bd8abf65f88648c9b97aefebe170268668eb05d e candidate/ui-0199f9042 invariati. Nessun push, workflow hosted, modifica CI-OPT-01, promozione o P05.2-D. F6 sospesa, H01 aperta, shadow_only invariato. Candidata consegnata per nuovo collaudo manuale, **con riserve F01/F04/F06/F10**, senza certificazione definitiva.
