# SAVE-01C.2.3c — Strumenti DEV e sandbox asincroni

Base: `e0a89f3eaf253f04f4a96dde60bc74872d303ba0`, PR #95 in bozza, ramo `candidate/ricerca03-prime-abitazioni`. HEAD locale/remoto verificati; working tree inizialmente pulito. Candidata del 25 novembre 2026; nessun merge.

## Isolamento della persistenza

Il rischio indicato nella specifica è confermato: il vecchio isolate sostituiva backend, mentre commitAsync poteva scegliere un asyncAdapter esterno. La sandbox asincrona usa ora `SaveManager.createIsolated(lease)`: una nuova istanza dello **stesso codice** del gestore, con backend RAM proprio, senza ereditare l'adattatore async della partita.

Il contesto contiene stato, diagnostica, ultimo verificato e recupero privati. Non modifica il backend/adattatore, provider, notifiche o diagnostica dell'istanza reale. L'adattatore del contesto è immutabile e le mutazioni richiedono il lease autorizzato. `closeAsync` attende le operazioni pendenti prima di invalidare il contesto; una chiusura sincrona prematura viene rifiutata. Il reset fra scelte riguarda solo la diagnostica privata, per non far dipendere una prova dall'errore della precedente.

La vecchia sandbox sincrona resta disponibile: salva/ripristina anche asyncAdapter e rifiuta commitAsync al suo interno, anziché consentire il bypass del backend RAM. Nessuna modifica globale di Storage.

## Staging ed errori

PersistenceFlow riceve opzionalmente un contesto isolato. Le singole parti sincrone lavorano con S candidato, ripristinando S reale **prima di ogni await**. Il commit aggiorna il contesto privato invece di pubblicare S globale. Snapshot/status/emergency della partita restano riferiti allo stato reale.

Un test con rejection intenzionale ha dimostrato che il driver precedente non inoltrava al generatore gli errori dei descrittori: il catch/finally locale non poteva eseguirsi. Il driver ora usa iterator.throw anche nel percorso sync residuo, preservando i finally originali senza rieseguire effetti. Nessuna modifica al dispatcher o alle formule.

## Sandbox Testa evento

`MioCivEventTestV5.runAsync` mantiene il lease fino al finally e alla chiusura del contesto. Il corpo condiviso usa evaluateNowAsync/commitAsync originali; le scelte sono elaborate con un ciclo sequenziale, ciascuna a partire dalla stessa copia iniziale. Non si usano Promise.all per le prove. Formato del rapporto, scenarioSave non enumerabile, diagnostica dei prerequisiti e rifiuto degli eventi nativi non supportati sono preservati.

Prova osservata: scelte con costi reali di 1 e 2 unità partono entrambe da 20 e terminano rispettivamente a 19 e 18. Con errore nella seconda scelta, una terza prova indipendente termina a 17. Zero chiamate al writer reale anche con adattatore async reale/controllato già installato; JSON reale byte per byte e diagnostica invariati, anche durante l'attesa.

## Comandi DEV e preparatori

- Varianti async di advanceAgriculture, waitForAgriculturalHarvest, advanceChain e openChainDecision; stesso lease interno, limite di sette albe e condizioni originali. advanceChain prepara una copia e la pubblica dopo il commit, senza ripetere il lavoro nel retry.
- La direttiva agricola temporanea usa un ripristino dopo il lavoro effettivo e prima del primo confine async, più normalizzazione dei candidati e finally. Stato corrente, salvataggio e copia di recupero conservano la direttiva originale su successo, errore, pausa, retry ed eccezione.
- prepareAsync e attemptNewScenarioAsync affiancano le facciate sync d'avvio. La copia predisposta viene passata esplicitamente alla valutazione; dopo un commit si usa S pubblicato e i metadati finali sono salvati. Replay dei ripari, risorse manuali e condizioni canoniche restano quelli esistenti.
- applyDevResourceAsync, applyDeveloperSetupAsync(false), devCommitAsync e listener di risorse, lotti/qualità, sementi, conoscenze/abilità e laboratorio usano i confini transazionali condivisi. Corretto il ritorno true di applyDeveloperSetup(false) quando save falliva. Conferme, limiti e registri DEV rimangono quelli originali.
- Trasferimento/cattura nel laboratorio riutilizzano i motori originali, con persistenza attesa; nessun nuovo esito favorevole forzato.
- MioCivShell.testEvent e prepareEventScenario restituiscono il risultato async effettivo; l'Atlante attende prima di mostrare il rapporto. Restano testEventSync/prepareEventScenarioSync espliciti per i chiamanti transitori.

## File interessati

| File | Intervento |
| --- | --- |
| `src/05-script.htmlpart` | Riutilizzo del gestore in contesti RAM separati, autorizzazione/chiusura, protezione isolamento legacy e ingressi shell DEV |
| `src/gioco/runtime/163-eventlab.jsfrag` | Staging isolato e inoltro errori nel driver; contesto opzionale per le varianti EventLab async |
| `src/gioco/runtime/174-livestockacquisitiond.jsfrag` | Corpi condivisi e varianti async delle acquisizioni con persistenza |
| `src/gioco/runtime/188-metricsengine.jsfrag` | Configuratore corrente, risorse e commit DEV con verifica effettiva |
| `src/gioco/runtime/189-eventactivationinspectorfix4.jsfrag` | Listener DEV/laboratorio e propagazione della normalizzazione agricola nel tick async |
| `src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag` | Sandbox sequenziale, avanzamento/preparatori async e API transitorie |
| `src/atlante/065-part.jsfrag` | Attesa del risultato Testa evento e della preparazione |
| `tools/test_save01c23c_dev.py` | Nuova suite mirata sul browser reale |
| `.github/workflows/verifica-fase5-modulare.yml` | Aggiunta della suite, nessuna regressione disabilitata |
| Manifest e nuovo HTML dist | Identità coerente della candidata |

I percorsi src/tools/manifest sono relativi a `ModularizzazioneFase5`.

## Test realmente eseguiti

- **42 controlli mirati DEV/sandbox PASS** in Chromium sulla build canonica, oltre alle asserzioni iniziali delle due scelte indipendenti.
- **41 controlli SAVE-01C.2.3a PASS** dopo le estensioni del driver.
- **40 controlli SAVE-01C.2.3b PASS** durante l'integrazione dei nuovi contesti e dei raccordi temporali.
- **40 controlli SAVE-01B PASS** durante l'integrazione del gestore e dei contesti.
- Build canonica/integrità **PASS**, 282 frammenti; sintassi **PASS**, 10 script compilati.

La nuova suite verifica: writer reale mai usato dalla sandbox; confronto esatto del JSON; status/snapshot/emergency durante attesa; ordine sequenziale e indipendenza delle scelte; rejection, errore privato e diagnostica reale preservata; chiusura dopo i pending; richieste concorrenti respinte; isolamento della facciata sync residua; Testa evento dal pulsante Atlante; sette albe DEV e arresto su decisione; semina originale con campo maturo come fixture iniziale, ripristino della direttiva su errore/retry/pausa/eccezione; un'alba sperimentale tramite motore, fallimento e retry senza nuova elaborazione; risorsa/log su copia; configuratore corrente con successo e fallimento; cattura dal comando regionale; Scenario naturale senza adattatori e Scenario predisposto con replay edilizio e metadati persistiti; compatibilità delle facciate sync.

Le risorse iniziali, la maturità iniziale del campo, la conoscenza iniziale per la cattura, gli eventi di arresto e i guasti sono **fixture sintetiche dichiarate**. Motori originali effettivamente eseguiti; nessuna sostituzione dell'intero ciclo temporale, nessun risultato di cattura forzato. Il replay edilizio è quello DEV esistente, non una campagna naturale.

## Dipendenze sincrone residue precise

### C.2.4 — inizializzazione/caricamento

- `188-metricsengine.jsfrag`: avvio menu e configuratore nuovo mondo; applyDeveloperSetup(true) resta sync.
- `189-eventactivationinspectorfix4.jsfrag`: confirmNewWorld, load/normalizeSave, importFile e inizializzazione di S, bind/initRegionLab.
- `196-mio_civ_save_before_restore.jsfrag`: prepare/attemptNewScenario sync chiamati dall'avvio transitorio; activateImportedFixture sync usato dall'importazione generale. run, advanceChain, advanceAgriculture, waitForAgriculturalHarvest e openChainDecision sync restano per test diretti/inizializzazione non convertita.
- `163-eventlab.jsfrag`: read/load/save e API EventLab sync necessarie ai chiamanti di cui sopra.
- `174-livestockacquisitiond.jsfrag`: facciate originali di acquisizione; eventuali chiamanti legacy restano sincroni. Le API async sono esplicite.
- Tutorial e prologo: facciate sync di inizializzazione preservate; nessuna migrazione di dati.

### C.2.5 — ripristino e sincronizzazione

- `05-script.htmlpart`: restore/importPortableFile, transact e bridge generico di sincronizzazione; solo i due ingressi DEV nominati sopra passano ad async.
- `196-mio_civ_save_before_restore.jsfrag`: MioCivUnifiedGame.apply, flushSnapshot, prepareRestore/cancelRestore e facciata tick del bridge.
- `189-eventactivationinspectorfix4.jsfrag`: importazione cataloghi/pacchetti/testi, importFile e persistenza beforeunload; pagehide/visibilitychange rimangono transitori.
- `129-nativenarratives`, `131-nativeslots`, `151-unifiedcatalog44`, `190-atlaspersistentlibrary`: import/editor/libreria e relativi salvataggi sincronizzati non convertiti in questo blocco.

Nessun backend asincrono installato su un'API sincrona. Nessuna attivazione IndexedDB: C.2.6 non avviato.

## Artefatto e limiti

`ModularizzazioneFase5/dist/MioCiv_SAVE01C2_3c_DEV_SANDBOX_CANDIDATO_2026-11-25.html`

- **3.389.323 byte**.
- SHA-256: `f314d41977f03fa88927e025b044f56af9627a5e496b19038edf22cd2c607539`.
- Precedente HTML certificato SAVE-01C.2.3b preservato; manifest ufficiale e catalogo dei 99 eventi invariati.

Non eseguite nuove campagne naturali locali, nuova certificazione IndexedDB/file:// o tutte le famiglie tecnologiche fino alla scoperta. I percorsi sandbox con azioni diverse dalle fixture non sono dichiarati esaustivamente collaudati. Le regressioni cumulative sono lasciate a GitHub Actions: collegamento ed esito vengono aggiornati nella PR e nella consegna. Il checkpoint sorgenti/build/manifest viene pubblicato prima degli eventuali adeguamenti storici richiesti dalla CI.

**C.2.4 non avviato**, nessun merge in main e nessuna promozione della candidata.

## Adeguamento mirato della CI

Il checkpoint a69cbd2 ha superato i test mirati SAVE-01B e SAVE-01C.2.3a/b/c nella pipeline 45664081844. Il controllo storico delle risorse DEV leggeva lo stato immediatamente dopo cinque clic ora asincroni. Il solo callback interessato attende ogni operazione: rimangono tutte le asserzioni su visibilità, quantità, qualità, lotti e registro. Riprodotto e superato isolatamente il callback esatto con il Chromium della suite; nessun errore JavaScript. Nessuna modifica ulteriore a prodotto, HTML o manifest. Esito conclusivo della pipeline indicato nella PR.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_3c_DEV_SANDBOX_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_3c_DEV_SANDBOX_CANDIDATO_2026-11-25.html)
