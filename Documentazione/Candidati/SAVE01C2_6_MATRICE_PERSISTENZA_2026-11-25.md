# SAVE-01C.2.6 — matrice dei percorsi di persistenza

Base `95aad9e3834b4c87e85a240fba3d56826fa6dec7`; 282 frammenti del manifest attivo. Questa matrice distingue il raccordo implementato dalla certificazione ancora in corso. Non è una promozione a release.

I numeri dei frammenti si riferiscono a `ModularizzazioneFase5/src/gioco/runtime/`; shell = `src/05-script.htmlpart`. Il censimento delle chiamate `save` è stato confrontato con ingressi DOM, selettori delegati, generatori, bridge e importatori; non si deduce l'irraggiungibilità dalla sola assenza di riferimenti testuali.

| Ingresso e percorso effettivo | Mutazione | Persistenza e coordinamento | Pubblicazione / rischio / intervento |
| --- | --- | --- | --- |
| Avvio shell → Authority.prepare → RestoreRuntime.boot → iframe | autorità, journal e fence | lease apertura/journal; IDB nativo; lock esclusivo ripristino | fonte scelta prima di creare iframe; raw journal precedente completato prima della prima migrazione |
| 163 loadAsync → readAsync | JSON caricato, nessun effetto | adapter Migration, CAS/sessione; lease avvio | validazione e copia prima di normalizzare; niente fallback da IDB già autorevole |
| 189 GameInitialization.loadOwned | normalizzazione, origine, metriche | commitAsync se necessario, lock condiviso | installazione mondo e S dopo commit; originali esportabili |
| 188 menuContinue / 190 bindMainMenu | interfaccia e pausa | nessuna rilettura alternativa | usa S pubblicato; nessun caricamento localStorage separato |
| 189 confirmNewWorld | mondo, origine, tutorial, metriche | candidata + unico commit reale; lease | precedente conservato fino a conferma; retry non rigenera |
| Configuratore DEV nuovo → applyDeveloperSetupFlow(true) | dotazioni esplicite e conoscenze di fixture | elaborazione pura della candidata; nessun yield di persistenza ammesso | non usa la facciata sincrona produttiva |
| DEV nuovo → attemptNewScenarioAsync | replay e pending canonico | contesto RAM privato richiesto dal lease; commit finale | nessuna pubblicazione intermedia |
| 189 advanceAsync / tickAsync | alba e motori originali | ciclo originale su contesto RAM, commit finale IDB | corretto difetto dimostrato: una sessione obsoleta non pubblica l'alba prima del CAS |
| Timer animateAuto → advanceAsync | albe automatiche | stesso ingresso serializzato; nessun recupero intervalli | attende operazione, pausa su errore |
| 196 tick/advance sync | facciate storiche | PersistenceFlow.sync verifica contesto | vietate con autorità produttiva; consentite solo in contesti RAM isolati/contratti |
| 176 resolveEventAsync → dispatcher.resolveAsync | scelta e conseguenze | lease, claim fino al completamento, EventLab.commitAsync | candidata dopo verifica; contratti motori invariati |
| Conferma scoperta async | ledger e presa visione | stesso dispatcher / commit originale | non ripete acquisizioni |
| EventLab.evaluateNowAsync / processDeferredAsync | pending, cronache, effetti differiti | contesto trasmesso; nei tick RAM prima del commit finale | probabilità e ordine originali |
| 197 SuspendedTrials suspend/resume/abandon Async | prove e ledger | generatori / commitAsync e lease | stato pubblicato dopo verifica |
| 198 ProjectCenter → metodi Async | progetti e sperimentazioni | stessi controllori originali | nessun costo o risultato cambiato |
| 189 handleActionAsync + OrdinaryCommands | direttive, priorità, politiche, infrastrutture | generatore su copia; lease | solo selettori mutanti instradati ad async |
| Listener non corrispondenti in OrdinaryCommands.listen | rendering/letture | copia RAM, controllo assenza di yield/mutazioni | impedisce l'uso involontario del ramo sync come scrittore |
| Agricoltura, conservazione e salatura | simulazione ordinaria | tick candidato; comandi originali async | formule, costi e rese invariati |
| Spedizioni, migrazioni, trasferimenti | persone e scorte | controllori Flow/Async già esistenti | consumi e consegne non ripetuti dal retry |
| DEV risorse/abilità/tecnologie/sementi | configurazione esplicita | applyDevResourceAsync/devCommitAsync; lease | copie già certificate, persistite nell'autorità |
| Laboratorio regionale | catture, mandrie, direttive | OrdinaryCommands e motori originali | nessun risultato forzato |
| Sandbox Atlante runAsync | simulazione indipendente | createIsolated con manager RAM privato | nessuna scrittura al backend autorevole; niente S sperimentale attraverso await |
| DEV avanzamento ordinario/sperimentale/agricolo | giorni o tentativi | Async e stesso lease | direttiva temporanea ripristinata; effetti originali |
| EventLab.enable UI toggle | enabled | **convertito** enableFlow/enableAsync | toggle fallito non pubblicato; retry non lo ripete |
| Rimozione pacchetto storico UI | eventPack | **convertito** OrdinaryCommands + saveFlow | copia fino al commit |
| eventPackFile.onchange → EventAdapter.install/evaluateNow | pacchetto e sua eventuale decisione | **convertito** due confini originali async, nuova copia dopo primo commit | validazioni e confronto ID preservati |
| NativeNarratives.clear / NativeSlots.clear UI | archivio storico nella partita | **convertiti** clearFlow/clearAsync | cancellazione della copia editoriale solo dopo commit; facciate sync protette |
| toggleTutorialPermanent | preferenza e stato tutorial | **convertito** OrdinaryCommands | preferenza non di partita rimane locale; stato candidato persistito |
| closeModal su origin storico | origine e tutorial | **convertito** al controllore async | non è l'attuale OriginEngine.show (che non apre un modal origin); ramo comunque protetto |
| UnifiedCatalog44.install sync | catalogo | guardia prima della mutazione | UI usa ingestAsync; facciata non può alterare produzione |
| MioCivInstitutions.install | catalogo istituzioni | guardia sincrona per Gioco | vecchio pannello flottante non viene montato; Atlante usa proprio progetto editoriale |
| UnifiedEvents toggle/install/reset e vecchi importatori testi | nessuna funzionalità attiva | API già rifiutanti o no-op nella base | preservati, non riattivati per aggirare guardie |
| importFile del Gioco | sostituzione partita | preparazione isolata + commitAsync già presente | normalizzazione condivisa, unica pubblicazione |
| Esporta partita corrente / backup completo | nessuna mutazione | snapshot S confermato/corrente; coordinatore | non legge una copia legacy come autorità |
| Esporta emergenza | ultimo verificato o candidata | RAM/originale catturato; nessuna scrittura | disponibile anche con errore e pending |
| Nuovo export dato persistito | nessuna mutazione | backend.inspect nativo, lease | JSON esatto dell'IDB, anche corrotto; nessuna scelta per data |
| Recupera copia precedente | recupero esplicito | conferma, lock esclusivo, CAS backend.recover | invalida sessioni, ricarica tutta la shell; mai automatico |
| Ripristino completo | partita, catalogo e libreria | journal originale **revisioned**, lock esclusivo, fence | classifica before/after; repairCurrent solo per scrittura esplicita del journal, originale nel piano |
| syncFromEditorAsync / ingestAsync / applyAsync | catalogo e libreria | lease, commit IDB, archivio editoriale verificato | Atlante autorevole; rinvio con decisioni/progetti protetti |
| apply/ingest/flushSnapshot sync | facciate di compatibilità | guardia del manager/driver | non scrivono sul backend produttivo |
| retryAsync | candidata già elaborata | CAS e lock, attesa del coordinatore | non ricalcola motori; ricevuta incerta verificata prima di un eventuale payload di pausa diverso |
| retry/transact/read/load/save sync | facciate storiche | guardia prima dell'I/O | RAM/contratti soltanto; nessun fallback operativo |
| beforeunload/pagehide/visibilitychange | nessuna scrittura | protezioni già introdotte in 2.5b | non avviano salvataggi sincroni nascosti |
| Backend test seam useBackend | configurazione | vietato dopo attivazione autorevole | l'isolamento RAM usa un manager separato; useAsyncAdapter rimane seam controllato dei test |

## Evidenze attuali

`test_save01c26_paths.py`: 14 controlli mirati dei percorsi residui; `test_save01c26_indexeddb.py`: 25 controlli nativi HTTP/file:// nel primo passaggio integrato. Contratto Migration precedente: 42 controlli PASS. Il censimento e i test non sostituiscono la regressione cumulativa: l'adeguamento dei test che chiamano facciate sync sul vecchio backend è ancora necessario. Non dichiarare conclusa SAVE-01C.2.6 prima della certificazione finale verde.
