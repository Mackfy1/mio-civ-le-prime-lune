# UI-01 — P05.1 — Evidenze tecniche locali su ZIP consolidato

4 dicembre 2026. Base ZIP consegnata dal giocatore: f2dd749d8004aef672e8e7276f374488d8028d04 (commento ZIP GitHub coincidente). Q05.1-A–E e UX.1–8 già approvate. Questo rapporto aggiorna [audit](UI-01-P05-1-AUDIT-E-PIANO.md) e [decisioni](UI-01-P05-1-DECISIONI-TECNICHE.md). Nessuna implementazione P05.2 né certificazione P05.

## Integrità e strumenti
Build locale strict-release --check PASS prima e dopo l'audit: 285 frammenti, 3911697 byte, SHA256 068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2, uguaglianza binaria all'HTML dist. Node 22.16.0, Acorn interno 8.14.1, Python 3.13.5. Nessun sorgente modificato. Test integrità, audit_dipendenze (11 script, 1930 relazioni indicative), test_build_pipeline PASS. Nessun nuovo workflow.

## AST — censimento eseguito
Ricomposti i frammenti del manifest nei tre ambiti shell/Gioco/Atlante, marker incorporati risolti con regole del manifest; esclusi blocchi JSON; Acorn su 11 script eseguibili, zero errori. Posizioni ricondotte ai frammenti originali. Selezione per callee normalizzato dai 302 siti dell'inventario storico, estesa a expLog, CommunitySignals.current/recordCurrent, HuntingWatch.current, EventLab.resultInformationOnly e altri nomi espliciti. Non è risoluzione generale di alias/callback dinamici. Esclusione documentata di 87 chiamate al helper locale note di 188c-communityview (presentazione senza emissione feed).
- 306 chiamate nel perimetro nominale storico (302 +4), 32 ulteriori: 25 expLog, 2 recordCurrent, 2 current, 1 HuntingWatch.current, 2 resultInformationOnly. Totale 338 siti di comunicazione/presentazione candidati, non eventi distinti.
- Delta per file e callee rispetto alla tabella storica: 163 announce +1; 174 modalEvent -1; 176 modalEvent +1, showExpeditionReport +2; 188 modalEvent +1; 188c modalEvent +1; 190 modalEvent -1. Somma +4. Confronto per conteggio file/callee, non identità delle singole occorrenze.
- 472 siti candidati per audit comandi (run/listen, listener, callback, save/commit e percorsi temporali, ecc.); 252 radici sintattiche di callback/listener/OrdinaryCommands.listen (124 Gioco, 110 Atlante, 18 shell), 258 assegnazioni dirette con radice S (249 Gioco, 9 Atlante). Questi numeri non misurano mutazioni effettive; assegnazioni via alias e chiamate indirette richiedono analisi semantica. 11 callback inline con scritture dirette riconosciute.
- expLog (178:293–297) scrive diario spedizione, deduplica stesso testo/alba consecutivo. Destinazione tematica; nessuna duplicazione automatica in Cronaca o permanente.
- recordCurrent solo commit, current lettura; HuntingWatch.current proiezione; resultInformationOnly classificazione informativa; chiamate di modalEvent/showExpeditionReport transizioni, non nuove memorie.
- Invariati catalogo 99/99, 46 decision/26 chronicle/27 discovery, classificazione Q05.1-A.

## Matrice di audit per famiglie
| Famiglia | Evidenza canonica / trattamento |
|---|---|
| Mappa, letture, indietro | 174 NavigationRouter/closeModal 273–280, test P01/P01.2/P01.4; mantenere purezza e stato UI separato |
| Preferenze layout | 189 ShellLayout 275–294, test P01.5A; preferenze fuori partita |
| Direttive, razioni, scorte, priorità, costruzioni, ricerca | 163 OrdinaryCommands.run/listen 757–787, 189 bind/delegazione 305–419; guardia prima di clone/commit, verifiche dei callee indiretti ancora richieste |
| Tempo manuale/rapido/timer/tutorial | 189 tickFlow 132, setSpeed 98, advanceFlow; WorkTutorial.observeFlow verifica pending; P01.3 VM PASS |
| Decisioni, scoperte e report | 149 dispatcher, 163 resultInformationOnly, 176 resolveEventFlow, 189 allowedCommand; campioni e ack report eccezioni canoniche; test dispatcher PASS; P05 deve preservare identità e ordine |
| Prove sospese | 197 suspendFlow con ledger, resume/abandon bloccate con S.pending; preservare eccezioni esplicite, nessun rinvio universale |
| Salva/esporta partita | 163:985–988 canSave blocca S.pending/decisionChainActive; 189:273 exportGame con canSave; correggere in P05.4 con autorizzazioni distinte Q05.1-D, non allentare canSave genericamente |
| Backup portabile shell | 05-script:716–731 makePortableArchive/exportPortable usa snapshot e dichiara già backup anche con pendenti; distinguere da export partita singola e verificare checkpoint/autorità senza rompere restore |
| Atlante / cataloghi | 05-script:557–590 sync blocca applicazione quando pending; 190:45–59 installFlow blocca S.pending nel Gioco; 148 UnifiedEvents.toggle lancia errore e reset no-op; nessuna modifica catalogo dedotta da chiamate legacy |
| Import/reset/nuovo mondo | 189:358 importBtn usa canSave; confirmNewWorld usa canSave; 189:453–456 callback importFile e 628–657 importGame non mostrano guardia S.pending al momento dell'ingresso in lease; verificare race tra selezione file e commit, nessuna affermazione di bypass provato. Ripristino portabile separato da consultazione ordinaria, non abolirne la sicurezza |
| DEV e ponti | 189 bind DEV, 196 MioCivUnifiedGame, shell restore, test operation gate/SAVE; distinguere isolamento scenari e operazioni reali; mappare chiamate indirette e callback dinamici prima di modifica |
| Riconoscimento avviso | nuova operazione Q05.1-D; non esiste ancora, fixture dopo implementazione, nessun PASS anticipato |

Censimento nominale aggiornato e matrice statica di famiglie disponibile. Non attesta copertura interprocedurale/dinamica completa: callback non risolti, alias, handler generati in template e combinazioni SAVE richiedono ancora verifica mirata. Non considerare 472 o 252 come test eseguiti.

## Baseline locale VM — misurazione eseguita
Fixture reale runtime compilato, derivata da test_ui01_p02_4c_perf01.cjs: seed 19, alimentazione e scorte controllate, EventLab disattivato, produttori osservativi e retention canonica. Non progressione naturale né backend IndexedDB. Misure byte UTF-8 JSON, 5 ripetizioni dei lettori/serializzazione. HistoryFacts.fundamental/occurrences non mutano S in tutti i checkpoint. Nessun fatto fondamentale/occorrenza nella fixture, quindi non prova costo di archivi densi.
| Alba | Byte stato | Voci feed | Byte feed | Voci nella finestra 180 albe | Byte finestra |
|---:|---:|---:|---:|---:|---:|
| 10 | 411823 | 6 | 1058 | 6 | 1058 |
| 100 | 1216743 | 7 | 1299 | 7 | 1299 |
| 250 | 2534561 | 8 | 1542 | 2 | 485 |
| 360 | 3519362 | 10 | 2190 | 2 | 649 |
| 361 | 3528047 | 10 | 2190 | 2 | 649 |
| 500 | 3498558 | 11 | 2434 | 2 | 560 |
| 818 | 3415094 | 15 | 3607 | 2 | 579 |

All'alba 818 stringify 18.710 ms, parse 18.416 ms, clone 47.744 ms, lettori HistoryFacts 0.215 ms (medie locali, non confrontare direttamente con runner CI). Dimensioni stato coincidono ai sette checkpoint con il ramo limited di PERF01_VM certificato; non prova parità di tutti i campi o RNG in questo nuovo run. Baseline nativa certificata a 818: 6359424 byte, fixture diversa.
Stress sintetico su copia dello stato 818: 180 voci con titoli/testi grezzi del catalogo, schema feed corrente, 63621 byte, stato 3475108 byte, incremento 60014 byte rispetto alla fixture, voce massima 750 byte. 48.5% del budget indicativo 128 KiB. Non misura P05, non limite garantito per tutti i testi/contesti; non modifica stato originale. Q05.1-B resta 180 albe/180 voci/12 iniziali, condizionato al delta reale quando l'implementazione esiste; nessun tetto per archivio permanente. Nessun motivo emerso per cambiare valori prima dell'implementazione.

## Test locali
| Test | Esito |
|---|---|
| build strict, test_integrita.py, audit_dipendenze.py, test_build_pipeline.py | PASS |
| test_dispatcher_async.cjs | PASS, 9 gruppi, 210 asserzioni |
| test_ui01_p01_3_pause.cjs | PASS 10 gruppi |
| test_ui01_p01_readonly.cjs, test_ui01_p01_2_readonly.cjs | PASS 14 +9 gruppi |
| test_ui01_p01_4_router.cjs, test_ui01_p01_5a_layout.cjs | PASS 10 +6 gruppi |
| test_ui01_p02_2_observations.cjs, test_ui01_p02_5_history.cjs | PASS 19 +26 gruppi |
| test_save01c24b_contract.cjs, test_save01c25a_contract.cjs, test_save01c25b_contract.cjs | exit 0 |
| test_ricerca03_efg_p3.cjs | PASS 28 contratti |
| test_operation_gate.cjs | PASS 46 asserzioni |
| test_ui01_p02_4c_perf01.cjs --short | PASS 5 controlli |
| test_ui01_p01_3_browser.py | NON ESEGUITO: manca Chromium headless previsto da Playwright; Chromium di sistema 144.0.7559.96 avviato ma navigazione test 127.0.0.1/p013 bloccata ERR_BLOCKED_BY_ADMINISTRATOR. Nessun aggiramento, nessun PASS browser attribuito. |

Test browser e IndexedDB aggiuntivi non completati; gate P04 già certificati restano validi per runtime identico, non sostituiscono nuova verifica richiesta Q05.1-E. PERF-02 e PR.12 invariati.

## Evidenze e decisione di passaggio
Pacchetto locale consegnato al giocatore P05.1-evidenze-tecniche.zip (SHA256 323c39cbd2a6eef235b026b8993783cae065c3c86285c6c23b0ed34e82258aa1), 32 file: script audit riproducibili, JSON inventario, radici comandi, benchmark e log. SHA256 AST-inventory.json ace05ea6669c672fbf3da4b5e5f485a3c557ca37fba3d665c6b4afffb0606a2c; AST-command-roots.json 08fa8a9f18d31c6b20e1cea3c121d1cf4e5689c7c9adf54af0bdd07c4e960ef5; baseline.json d2a29a2d95f4f7103da196277274fcb0bf21aa4ee46826bfffb4fa70e274d373. ZIP evidenze non inserito nel repository, disponibile come allegato della conversazione; questo rapporto conserva risultati e metodo su GitHub.

AST nominale: eseguito. Baseline VM: eseguita, integrità e contratti mirati PASS. Audit completo dei percorsi mutanti: parziale, browser bloccato; restano verifica interprocedurale dei candidati e controlli dinamici mirati su percorsi indiretti. Il delta reale P05 si misura dopo esistenza del codice, prima del consolidamento. P05.1 non dichiarata tecnicamente chiusa e P05.2 non avviata in questa attività. Prossimo passo: completare la matrice Q05.1-E con ambiente browser eseguibile o workflow mirato candidato, mantenendo le approvazioni senza nuove domande di progetto. Nessun sorgente, HTML, manifest, test, workflow o main modificato.
