# SAVE-01C.2.3a — Persistenza asincrona di eventi e Progetti

## Base e perimetro

PR #95, ramo `candidate/ricerca03-prime-abitazioni`, base verificata locale e remota `7ca814faae4f10bc647a127a5d4216e8b6d70b8e`. Working tree inizialmente pulito. Intervento candidato del 25 novembre 2026: nessuna promozione e nessun merge.

Backend attivo **localStorage**. Nessuna attivazione di IndexedDB, migrazione, compressione o modifica del JSON. Coordinatore SAVE-01C.2.2 riutilizzato senza modificare il suo sorgente.

## Contratti e implementazione

- `MioCivSaveManager.commitAsync(state, operation, onRetry, lease)` e `retryAsync(lease)` restituiscono `Promise<boolean>`. Il successo richiede completamento della scrittura e rilettura esatta. La conferma del commit non pubblica autonomamente `state`: lo fa il chiamante dopo il successo. Serializzazione, diagnostica, stato verificato, preparazione e pubblicazione del recupero sono condivisi con il percorso sincrono.
- `useAsyncAdapter(adapter, lease)` è un seam separato per scritture/riletture ritardate e guasti controllati; non modifica `Storage` o il backend sincrono. Senza seam, le API asincrone usano lo stesso adattatore localStorage. Il seam non viene serializzato.
- `PersistenceFlow` esegue gli stessi corpi applicativi generatori in modalità sincrona o asincrona. Ogni yield di persistenza identifica una copia candidata; il driver async passa il lease esplicito e pubblica solo dopo la conferma. Le formule, le condizioni e i tiri non sono duplicati nel driver.
- `EventLab.processDeferredAsync`, `evaluateNowAsync`, `commitAsync` affiancano le API sincrone. Il retry recupera il JSON candidato, non ricalcola effetti o tiri.
- `UnifiedEventDispatcher.resolveAsync` usa `EventLab.commitAsync` per registry-lab; claim `running` durante l'attesa, `done` al successo e protezione `uncertain` su errore di persistenza. `committed` conserva il significato originale. I risolutori nativi restano quelli originali: nel controllore asincrono vengono eseguiti su una copia isolata, con ledger incluso nel successivo commit.
- `resolveEventAsync` e `acknowledgeDiscoveryAsync` alimentano i listener effettivi. Il corpo applicativo è condiviso con le varianti sincrone. Conservati eventi consecutivi, riconoscimento delle guide, semina, tutorial Politiche, resoconti e ripresa del tempo. La richiesta di pausa prevale attraverso il coordinatore. Nessun messaggio di successo dopo scrittura fallita.
- `ProjectCenter.persistAsync/openAsync` e `SuspendedTrials.suspendAsync/resumeAsync/abandonAsync` sono usati dai listener interessati. La singola scelta ripresa utilizza un pending candidato: il pending reale e il promemoria non sono rimossi prima della conferma. Rimozione, costo, risultato e ledger della scelta ripresa sono salvati insieme.
- Correzione dimostrata prima della consegna: durante un retry ritardato la candidata di recupero resta ora esportabile fino alla verifica della scrittura; un test prima falliva e ora passa. Il pannello SAVE-01B attende `retryAsync`; emergenza, diagnostica, blocco protettivo e arresto del tempo sono preservati. Un commit precedente riuscito non viene rieseguito se fallisce una fase successiva: il recupero riguarda soltanto la candidata di quest'ultima fase.

Il contesto implicito del coordinatore resta limitato alla pila sincrona; non attraversa `await`. Dopo ciascuna attesa i percorsi convertiti verificano il lease. Nessuna coda di comandi concorrenti.

## File interessati

| File | Intervento |
| --- | --- |
| `src/05-script.htmlpart` | Contratti async SaveManager, seam isolato, recupero condiviso |
| `src/gioco/runtime/149-unifiedeventdispatcher.jsfrag` | Commit registry async, claim protettivo, staging dei nativi |
| `163-eventlab.jsfrag` | Driver transazionale condiviso e tre varianti async |
| `176-tech_pie_colors.jsfrag` | Controllori decisioni/conferme e continuazioni condivise |
| `189-eventactivationinspectorfix4.jsfrag` | Listener eventi/prove e retry attendono i risultati |
| `196-mio_civ_save_before_restore.jsfrag` | Facciata resolveAsync propaga lease e opzione di staging |
| `197-suspendedtrials.jsfrag` | Corpi transazionali condivisi e ripresa singola su copia |
| `198-projectcenter.jsfrag` | Persistenza/apertura e listener async |
| `tools/test_save01c23a_async.py` | Nuovi test mirati browser sui sorgenti compilati |
| `tools/test_dispatcher_async.cjs` | Fixture espone anche il nuovo contratto commitAsync |
| `tools/test_integrazione_quattro_motori.cjs` | Harness carica il driver reale condiviso |
| `tools/test_operation_gate_browser.py` | Ritardo controllato applicato ora a commitAsync; tutte le asserzioni preservate |
| `.github/workflows/verifica-fase5-modulare.yml` | Aggiunta della suite mirata; nessun controllo rimosso |
| `manifest.json`, nuovo HTML dist | Identità della candidata e build canonica coerenti |

I percorsi abbreviati dei frammenti nella tabella appartengono a `ModularizzazioneFase5/src/gioco/runtime`; gli strumenti e il manifest a `ModularizzazioneFase5`.

## Chiamanti ancora sincroni — blocchi successivi non implementati

- `tick`, `advance`, timer e rilevazione ordinaria degli eventi: continuano a usare `EventLab.evaluateNow/processDeferred` e `save` sincroni.
- Direttive ordinarie, impostazioni, attività e controllori non convertiti conservano `save()` e il backend sincrono.
- Inizializzazione, normalizzazione/caricamento, sandbox e strumenti DEV conservano i contratti sincroni; test guidati che chiamano direttamente `resolveEvent`, `acknowledgeDiscovery`, `EventLab.commit` o Progetti sincroni restano utilizzabili.
- Backup, esportazione, ripristino distribuito e bridge restano nei percorsi esistenti protetti da SAVE-01B/coordinatore; nessuna migrazione al nuovo backend.
- Le API sincrone di SaveManager restano booleane e non ricevono un backend asincrono. Un recupero relativo al percorso async deve usare `retryAsync`, non essere dichiarato concluso da `retry` sincrono.

## Verifiche effettivamente eseguite

| Controllo | Risultato |
| --- | --- |
| `test_save01c23a_async.py`, Chromium reale sulla build canonica | **41 PASS** |
| `test_save01b_persistenza.py` | **40 PASS** |
| `test_operation_gate_browser.py` | **43 PASS**, incluse precedenti protezioni e lease |
| `test_dispatcher_async.cjs` | **9 gruppi / 210 asserzioni PASS**, quattro risolutori nativi e registry-lab |
| `test_operation_gate.cjs` | **46 asserzioni PASS**, componente esistente invariato |
| `test_integrazione_quattro_motori.cjs` | **29 asserzioni PASS** |
| `test_contratti_motori.cjs` | PASS, inclusi contratti tecnologici/alimentari e fixture esistenti |
| Build `--strict-release --check`, integrità | PASS, **282 frammenti** |
| Sintassi degli script compilati | PASS, **10 script** |
| Diff e confronto file fuori perimetro | Catalogo, motori e HTML precedente certificato invariati |

### Cosa dimostrano i 41 controlli browser

Scrittura ritardata e verifica ritardata senza successo anticipato; registrazione unica di un evento; conseguenze differite e retry senza doppio effetto; decisione con costo reale di legna e ledger unico; doppio clic; claim e barriera durante l'attesa; pausa e mancata ripresa; fallimento, emergenza e retry della decisione; conferma di un annuncio di scoperta; rinvio/ripresa/abbandono tramite pulsanti reali; ripresa della singola scelta con scrittura fallita e recupero coerente; apertura Progetti; risolutore sociale reale e riconoscimento consecutivo senza avanzare l'alba; fallimento/recupero della prima decisione sociale; prima fase già salvata e seconda fase fallita nel percorso di apertura della semina, senza ripetere il costo; tutorial scorte/Politiche; tick e save residui sincroni. Nessun errore JavaScript osservato.

Le condizioni iniziali e alcuni eventi/costi sono **fixture sintetiche controllate**. Il costo è applicato dal vero EventLab e lo storage è localStorage reale; i listener di decisioni, rinvio, ripresa, abbandono e Progetti vengono cliccati in Chromium. La pausa durante una scrittura è richiesta tramite l'API reale `pause()` (la barra è coperta dal popup). I risolutori sociali e le loro decisioni consecutive sono quelli del Gioco. Queste prove non certificano una nuova campagna naturale né la progressione delle tecnologie.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_SAVE01C2_3a_EVENTI_PROGETTI_CANDIDATO_2026-11-25.html`

- Dimensione: **3.365.295 byte**.
- SHA-256: `dc046eaee2202e4b6891152e87cc5d3f1422c7cfb39935a1f20ee1f762ceab73`.
- Precedente HTML SAVE-01C.2.2 conservato integralmente.
- Manifest ufficiale e release in `Gioco` invariati; catalogo canonico ancora **99 eventi**.

## Adeguamento del collaudo CI

Il primo run completo sul checkpoint ha superato build, contratti, SAVE-01B e i nuovi test, poi ha rilevato un'assunzione sincrona in `test_cronologia_sintetica_dev.py`: lettura di S immediatamente dopo `button.click()` nella stessa chiamata JS, prima del commit asincrono. Il test ora attende il rilascio osservabile di MioCivOperations mediante un helper limitato ai test (`browser_operation_wait.py`), con errore esplicito se l'operazione resta pendente. Aggiornati i callback e il ritorno delle Promise negli helper di scelta, senza rimuovere asserzioni, tiri, condizioni o verifiche del ledger. Il nuovo controllo mirato del click seguito dalle asserzioni passa nel browser reale. Il run successivo ha superato integralmente il collaudo dei 99 eventi e individuato la stessa assunzione immediata dopo click nel solo test `test_feedback_conservazione.py`: anche questo ora attende il medesimo helper, mantenendo tutte le verifiche delle tre scoperte, del costo e della persistenza. Sintassi e numero delle asserzioni invariati. Nessuna modifica del prodotto o dell'HTML per questi adeguamenti; la suite cumulativa resta affidata a GitHub Actions.

## Limiti e prossimi passi

Nessuna nuova campagna naturale, nessun nuovo collaudo IndexedDB e nessuna suite cumulativa eseguita localmente. Le suite cumulative rimangono in GitHub Actions; URL ed esito del run sono riportati nella PR e nella consegna. I percorsi browser mirati sono eseguiti su origine HTTP locale intercettata: non sono una nuova certificazione file:// o IndexedDB, già fuori perimetro.

Le diramazioni di resoconto delle spedizioni sono conservate nel corpo condiviso; non è stata eseguita una nuova spedizione browser completa. I quattro contratti nativi sono verificati con il dispatcher reale e risolutori controllati nel test Node; il percorso sociale è verificato anche nel browser con il motore reale. Lo staging del controllore supporta i risolutori nativi correnti sincroni: un futuro risolutore nativo con attese richiederà un adattatore esplicito, senza lasciare S candidato globale attraverso await.

SAVE-01C.2.3b, C.2.3c, C.2.4 e C.2.5 **non avviati**. Nessuna modifica delle meccaniche, dei costi, delle probabilità o del catalogo. La candidata resta soggetta a revisione; PR in bozza, nessun merge in main.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_3a_EVENTI_PROGETTI_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_3a_EVENTI_PROGETTI_CANDIDATO_2026-11-25.html)
