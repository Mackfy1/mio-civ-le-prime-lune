# UI-01 P04.3 — Consolidamento e gate tecnico

3 dicembre 2026 · **P04.3 conclusa e certificata nel perimetro candidato.** Ramo esclusivo `candidate/ui-01`. P04 nel complesso non ancora certificata; P04.4–P04.6 non avviate.

## Identità, approvazione e artefatto

- Base P04.2 consolidata `dd0cc036c33da85092fc4e634a8c4e5d0edd170b`; P04.3 iniziale `87c372cdc898d6665170f0b72959616a55985a7e` ([rapporto](../collaudi/UI-01-P04-3.md)).
- FINAL-POLISH-01 `b309daa04889ad32e41a0a2e1af4c167f02b2c30`: [22 rifiniture](../collaudi/UI-01-P04-3-FINAL-POLISH-01.md), compreso R2 nel percorso canonico Direttive → Artigianato → Territorio.
- FINAL-POLISH-02 `ef8cecef10efa5c832d748cc71843521320f83a5`: [13 rifiniture](../collaudi/UI-01-P04-3-FINAL-POLISH-02.md). Approvazione definitiva del giocatore delle 35 rifiniture (22 + 13), dopo visione delle quattro schermate; non attestazione manuale di ogni scenario, larghezza o condizione di simulazione.
- Commit di certificazione `d762fcda171bc315da471f5443460cc2b20ade8c`: rispetto al runtime approvato solo STATO_PROGETTO, rapporto FINAL-POLISH-02 e campo release_status del manifest Fase 5. Nessun cambiamento a HTML, sorgenti, registro TEST-01, test o workflow.
- [HTML approvato](https://github.com/Mackfy1/mio-civ-le-prime-lune/raw/ef8cecef10efa5c832d748cc71843521320f83a5/ModularizzazioneFase5/dist/MioCiv_UI01_P04_3_FINAL_POLISH_02_CANDIDATO.html), 3.853.353 byte, 285 parti, SHA-256 `c21fa5a39b4b20a2b33641c8e7319ec4db197075d112a262a0df9acc7c10aade`, confermato dalle build strict remote. Manifest Fase 5 blob `7fa43419bc2ba11d67beb47bb086400b915ba0cd`, manifest ufficiale blob `e1dda008b1a9dc54a68d5552a1a91b1be96f77de`. La dicitura pendente nel manifest Fase 5 del commit certificato è superata da questo rapporto; mantenere il manifest identico per non attivare nuovi gate ridondanti.

## Gate remoti verificati

| Suite | Run / job | Esito |
|---|---|---|
| Cumulativa UI-01 | [47151497751](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497751) / 144413875284 | SUCCESS |
| Regressione canonica L4 | [47151497762](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497762) / 144413875827 | SUCCESS, 39/39, 1425,240 s netti |

Log e stati verificati direttamente sullo stesso commit di certificazione. Registro TEST-01, build strict, integrità, contratti, P01–P03, PERF-01, P04.2–3 PASS. Le denominazioni degli step P04.2 nella cumulativa includono le estensioni P04.3 dei due test esistenti: P04_2_VM_PASS 17, P04_3_VM_PASS 26, P04_3_POLISH_VM_PASS 11, P04_3_POLISH02_VM_PASS 10 (totale 64/64); P04_3_BROWSER_PASS 41, P04_2_SMOKE_PASS 54 (13 P04.2 + 41 P04.3/rifiniture), zero errori pagina. Differenziale integrale live/raw/RNG rispetto alla base P04.2 certificata, tre albe autentiche per versione, reload IndexedDB e riapertura PASS nel perimetro testato. L4 TEST01_FINAL complete_pass=true, count=39; profilo full, effective_browser=true, adaptive_exclusion_authorized=false. Catalogo 99 eventi. Avvisi osservativi TEST-01 non equivalgono a esclusioni autorizzate: è stata eseguita la regressione canonica completa più la cumulativa separata.

## Riconciliazione del perimetro

| Criterio | Evidenza e risultato |
|---|---|
| UX.3 / P04-A03 | Alimentazione distinta dalle scorte, necessario/distribuito/prelevato, composizione su withdrawn, riserve/semi e razioni volontarie distinti; grafico composto e legenda per categoria; messaggio di fabbisogno pieno solo con dati confermanti. PASS nei controlli deterministici, browser e accettazione visiva. |
| UX.4 / P04-A04 | Ferite attuali per gravità, cure e impieghi ordinari distinti, guarigioni incluse quelle naturali, perdite e cause registrate senza duplicazioni; spiegazioni tecniche solo in Vista tecnica, stati zero accertati sintetizzati. PASS nel perimetro verificato. |
| UX.5 / R2 / P04-A05 | Capacità permanente attuale distinta da temporanei e copertura osservata, carenze locali non compensate, indumenti e calore/cottura separati. R2 raggiungibile da Artigianato canonico con copertura dell'ultima alba e scorte attuali separate, denominatore della rilevazione, link e ritorno. PASS nel perimetro testato e accettato. |
| P04-A01 e A02 lato P04.3 | Rotte community:nutrition/health/protection con ambito; ManagementIcons, managementSurface, NavigationRouter, accessi alle sedi operative esistenti, ritorno con dettaglio e territorio; zero/missing/parzialità, visibilità conoscenze e scorte dei soli campi abitati nelle nuove viste anche tecniche. PASS nel perimetro; raccordi futuri e audit globale scorte restano aperti. |
| P04-A16 lato P04.3 | Differenziali live/raw/RNG, lettori di sola consultazione, nessun nuovo produttore o registro, reload e regressione SAVE-01 nella L4, retention 360 nei gate precedenti ripetuti. PASS nel perimetro collaudato. |
| GUI-COMPACT-01 / GUI-ICONS-01 / UX-01 / NUM-01 | 35 rifiniture approvate, composizione compatta, collegamenti affiancati e icone distinte, direttive Artigianato ridotte senza alterare comandi o priorità; note esplicative tecniche separate, nessun nuovo meccanismo. Verifiche geometriche mirate e manuale visivo, non certificazione di ogni viewport. |

## Nota PERF-02 (non bloccante)

Cronologia sintetica DEV `fase5.test_cronologia_sintetica_dev`: PASS 892,397 s su limite invariato di 900 s, margine 7,603 s (0,845%). In P04.2 era 631,102 s. Un singolo confronto fra esecuzioni su runner non dimostra causalità né regressione sistematica di P04.3. Registrare il rischio di variabilità e la necessità di misurazioni comparabili nella futura PERF-02, senza anticiparla, aumentare timeout, indebolire asserzioni o ripetere una suite già PASS.

## Prossimo perimetro e conservazione

P04.4: UX.6 Demografia e popolazione, UX.7 Spirito del gruppo, UX.8 Abilità, UX.9 Capacità lavorativa, secondo [specifica attuativa](../specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md). P04-A06–09 e parti pertinenti di A01/A02/A16; verifica delle fonti effettive prima dell'intervento. P04.5 conserva UX.10–15, R1 e filtro trasversale scorte anche tecniche, rioccupazione e nessuna fuga di quantità dai territori disabitati. P04.6 riconcilia tutti i criteri P04-A01–17; non attestata certificazione complessiva P04. STOCCAGGIO-01, PERF-02, P05/P06 separati.

Consolidamento di soli Markdown: nessuna modifica a sorgenti, HTML, manifest, registro TEST-01, workflow o test; riuso dei gate del commit certificato. Rapporto in docs/audit come per P04.2, per evitare esecuzioni ridondanti. Main invariato a `7bd8abf65f88648c9b97aefebe170268668eb05d`, nessun merge.
