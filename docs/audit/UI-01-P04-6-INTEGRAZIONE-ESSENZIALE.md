# UI-01 P04.6 — Integrazione essenziale delle evidenze

4 dicembre 2026 · ramo `candidate/ui-01` · base consolidata `e2dd88164cd50a98a29c22f451e2244bea130a5b`.

Riconciliazione documentale, non dichiarazione di chiusura o certificazione complessiva P04. Nessuna modifica applicativa o ai test necessaria nel perimetro esaminato. Nessuna build, nuova suite, simulazione o nuova esecuzione dei workflow.

## Base ed evidenze riutilizzate

Consultati protocollo essenziale, ISTRUZIONI_IA e STATO_PROGETTO correnti, [specifica attuativa P04.1](../specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md), rapporti di consolidamento [P04.2](UI-01-P04-2-CONSOLIDAMENTO.md), [P04.3](UI-01-P04-3-CONSOLIDAMENTO.md), [P04.4](UI-01-P04-4-CONSOLIDAMENTO.md) e [P04.5](UI-01-P04-5-CONSOLIDAMENTO.md), suite pertinenti e percorsi residui A/B/C. Le evidenze seguenti sono preesistenti, documentate nei consolidamenti e confermate dall'incarico; non sono nuovi test eseguiti in questa sessione.

- **E2:** P04.2, commit `f0ce9e69fff3ec25428837aac78a3c6ce93e02e4`; cumulativa [47117747919](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117747919), L4 [47117748152](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117748152), PASS nei rispettivi perimetri.
- **E3:** P04.3, commit `d762fcda171bc315da471f5443460cc2b20ade8c`; cumulativa [47151497751](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497751), L4 [47151497762](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497762), PASS.
- **E4:** P04.4, commit `7267394356108b9c5e2c1c6f17c1791a3c0c18f2`; cumulativa [47171173361](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173361), L4 [47171173314](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173314), PASS.
- **E5:** ultimo commit certificato `023ace743708b6201caa99d59fadec4a05b027ed`; cumulativa [47214055577](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47214055577), **184 gruppi VM e 157 controlli Chromium P04 PASS**; L4 [47214055680](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47214055680), **39/39 PASS, full**, senza esclusioni adattive. Differenziale live/raw/RNG, IndexedDB, build strict e integrità PASS sul medesimo artefatto.

Le suite P04 sono estensioni cumulative, non 184 + 157 nuove prove P04.6. I gate E5 comprendono i contratti precedenti pertinenti; E2–E4 documentano origine, perimetro e approvazioni delle schermate, senza trasferire automaticamente ogni accettazione a stati mai osservati.

## Matrice P04-A01–17

Percorsi delle suite: `ModularizzazioneFase5/tools/`. «Coperto» significa nel perimetro delle fixture e dei percorsi attestati, non prova esaustiva di ogni stato possibile.

| Criterio | Test / rapporto pertinente e perimetro riconciliato | Limite residuo |
|---|---|---|
| A01 | E2–E5; test_ui01_p01_4_router.cjs e test_ui01_p01_4_browser.py: A–B–C, territorio, dettagli, scroll, pausa/ripresa, X e guardie. test_ui01_p01_5b_browser.py e test_ui01_p04_2_smoke.py: accessi unici Comunità/Risorse, sedi operative, collegamenti e Indietro contestuale. | Non attestata ogni combinazione di focus/viewport/stato; nessuna lacuna concreta ulteriore individuata nei percorsi A. |
| A02 | E2–E5; test_ui01_p04_2_view.cjs: campi discordanti, carenza locale, alba iniziale, missing/parzialità e conoscenze; smoke: ambiti globali/regionali e ritorno. | Copertura deterministica e manuale nei casi documentati. |
| A03 | E3/E5; gruppi P043 e AL07 del test VM: necessario, razione scelta, ricevuto/prelevato, categorie withdrawn, riserva e semi; smoke: Alimentazione → Scorte/Politiche e ritorno. | Nessuna deduzione delle scorte attuali dal pasto precedente. |
| A04 | E3/E5; gruppi P043 salute: gravità/cause, rimedi, cure, guarigioni naturali e decessi non risommati; dati mancanti espliciti. | Cause non registrate non ricostruite. |
| A05 | E3/E5; protezione e R2: permanenti/temporanei, capacità deteriorata, abiti, calore/cottura, zero/missing; percorso reale Artigianato → Protezione → ritorno nello smoke. P03 ripetuta nei gate. | Capacità e unità di copertura non sono persone effettivamente vestite. |
| A06 | E4/E5; gruppi P044/DE del test VM: censimento, sei fasce/sesso, copertura, viaggiatori, nascite/morti, movimenti ed eventi generici; storico 360 senza interpolazione. | Composizione dei viaggiatori e fatti demografici mancanti non inventati. |
| A07 | E4/E5; gruppi P044/MO: morale corrente, trend locali opposti e fattori firmati osservati; dettagli tecnici e collegamenti. | Nessun andamento globale sintetico o descrittore locale non autorizzato. |
| A08 | E4/E5; gruppi P044/AB: nove abilità canoniche, note/inattive/ignote, Manualità condivisa, applicazioni pertinenti, DEV distinto da Vista tecnica. | Nessuna soglia qualitativa nuova; progressi narrativi futuri fuori ambito. |
| A09 | E4/E5; capacità fisica oggi dai motori su copia, capacità operativa dell'alba separata; gruppi P045/LA per previsto/svolto/non usato/interrotto; WorkDashboard unico. | Unità di lavoro non convertite in persone; osservazioni parziali esplicite. |
| A10 | E5; metamorfismo P045 su sei viste, header/tooltip/aria, legacy/grafici/pannello naturale, rifiuto ambito disabitato, rioccupazione. Smoke: ordinario/tecnico, laboratorio e diagnosi Progetti, reload con scorte nascoste intatte. [Matrice dei percorsi](../collaudi/UI-01-P04-5.md#matrice-dei-percorsi-di-presentazione-delle-scorte). | Prova dei percorsi inventariati, non quantificazione esaustiva di tutte le estensioni future. |
| A11 | E5; gruppi P045/AL: capacità domestica/dedicata come massimo, non somma; allocazione originale, cibo/foraggio, riserva/semi, pre-deterioramento distinto da oggi; grafici mancanti e riserva rilasciata col comando canonico. | Flussi osservati non presentati come bilancio chiuso; nessun nuovo limite di stoccaggio. |
| A12 | E5; gruppi P045/MA/PR08: animali sottoinsieme, comuni/speciali, noti a zero e ignoti, fibre/foraggio, avanzati secondo conoscenza; confronto integrale R1 dopo le sole sostituzioni testuali autorizzate. | Algoritmo, costi e priorità invariati. |
| A13 | E5; gruppi P045/LA: capacità/used/unused, done non risommato con lost, unassigned e commonCapacity distinti, passato invariato cambiando priorità attuali. | Impedimenti specifici soltanto se attestati dal reader. |
| A14 | E5; gruppi P045/PR: apporti originali e raccolti successivi una volta, trasformazioni separate, input/output/perdite, opere/riparazioni/conversioni/smontaggi distinti. | PR.12 riconciliata su fixture, non sul salvataggio manuale assente. Ultimo processo termico non totale giornaliero. |
| A15 | E5; gruppi P044 censimento e P045/LO: esplorazioni, migrazioni/fondazioni/ricollocazioni, consegna reale deliverTransfer idempotente, portatori fino al ritorno, coda e pending, cronaca attribuita. Smoke: gruppi attivi, giornale, filtro e Indietro. L4 include migrazione e regressioni territoriali. | Provviste/carico alimentare non separabili dove il modello conserva una distinta comune; coda di ritorno esplicitamente segnalata. |
| A16 | E2–E5; purezza live/raw/RNG delle consultazioni, differenziali e reload/riapertura; SAVE-01 e regressioni P01–P03/RICERCA-03 nei gate full; storico limitato a 360. | Differenziali su finestre deterministiche brevi, non equivalenti a campagne naturali lunghe. |
| A17 | E2–E5; UX-01/NUM-01, F03–04, approvazioni grafiche documentate e build strict sullo SHA esatto; cumulativa e L4 E5 riutilizzabili per identità verificata sotto. | Riconciliazione finale e accettazione P04 complessiva riservate a ChatGPT e al giocatore; non dichiarate qui. |

## Verifiche residue A/B/C

**A — Navigazione e guardie.** Le prove P01.4 attestano ripristino di dettagli/scroll/territorio, nessuna ripresa prematura, blocco con coordinatore occupato o SAVE bloccato, interruzione per decisione, risoluzione una volta e reload senza cronologia UI. I test P04 collegano le nuove viste alle stesse sedi canoniche; il gruppo P045 logistics preserves original pending expedition guard verifica il nuovo accesso logistico. Nessun dispatcher o comando operativo parallelo introdotto. Riuso delle prove E5, nessun nuovo gruppo necessario.

**B — Filtro trasversale.** Oltre alle nuove viste sono già provati resourceStockOverview(food-condition/thermal), MetricsEngine.charts(food), ResourceMetricsEngine.panel sul territorio disabitato, renderHeader e tooltip, laboratorio regionale e diagnosi Progetti. Gli aggregatori operativi e i registri restano completi; i vecchi rami showInfo delle scorte non sono gli accessi del giocatore. Quantità nascoste variate senza differenze nella presentazione ordinaria/tecnica; rioccupazione e persistenza delle quantità residue già provate. Nessun ulteriore percorso legacy scoperto nella ricognizione mirata che richieda un nuovo test.

**C — Censimento e logistica.** test_ui01_p02_2_observations.cjs verifica il censimento canonico senza sommare equipaggio iniziale alle persone superstiti, escludendo migrazioni consegnate e portatori rientrati; i gruppi P044 verificano i viaggiatori e la copertura residente. I gruppi P045/LO verificano tipi/origini/destinazioni, consegna, carico omesso dopo consegna ma portatori ancora contati, ritorno concluso escluso e deduplica della coda tramite identità. Il gruppo di consegna chiama realmente deliverTransfer due volte e confronta lo stato integrale. La distinta alimentare comune e la coda legacy restano limiti informativi dichiarati, non numeri ricostruiti. Nessuna lacuna ulteriore concreta tale da giustificare la ripetizione delle prove o una nuova simulazione.

**Controlli aggiuntivi funzionali eseguiti: zero.** Le tre aree sono riconciliate con suite già passate sullo stesso runtime; non creati nuovi test. I controlli nuovi di questa sessione sono soltanto confronti Git, hash dell'artefatto e lettura delle evidenze/codice pertinente.

## Identità verificata in questa sessione

Clone inizialmente pulito su 2c84d93; aggiornamento fast-forward alla base e2dd881, senza sovrascritture o perdita di lavoro. Diff tra 023ace7 ed e2dd881: **solo sette Markdown**, nessuna variazione di sorgenti, HTML, manifest, registro TEST-01, test o workflow.

- Confrontati 536 file tracciati delle cartelle src (287 file), dist (74), tools (113), workflow (59), più i due manifest e il registro TEST-01: alberi Git identici al commit certificato.
- Confronto anche dei byte locali senza filtri: 491/536 identici; gli altri 45 differiscono **soltanto per LF/CRLF** (43 workflow storici, vecchio MioCiv_Fase5_MODULARE_CANDIDATO.html e audit_dipendenze.py). Equivalenza verificata normalizzando esclusivamente CRLF in memoria. Nessuna correzione o normalizzazione scritta. Configurazione locale preesistente core.autocrlf=input/core.eol=lf. Non sono differenze di contenuto rispetto alla certificazione.
- Tutti i sorgenti src, i test e l'HTML distribuito attuale sono identici anche nei byte locali; 285 parti attive del manifest invariate.
- Manifest ufficiale blob `e1dda008b1a9dc54a68d5552a1a91b1be96f77de`; manifest Fase 5 `e198301b1cc2e6a30ab37b41303a17b7c6748f2b`; registro TEST-01 `427271a92917e94e5a0bbc37f702043390e71373`.
- HTML conservato: `ModularizzazioneFase5/dist/MioCiv_UI01_P04_5_FINAL_POLISH_02_CANDIDATO.html`, **3.911.697 byte**, SHA-256 **068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2**, coerente con release_bytes/release_sha256 del manifest e con E5. Nessuna rigenerazione.

## Esito e limiti

Nessun nuovo difetto tecnico dimostrato e nessuna modifica a sorgenti, test, workflow o manifest. Solo questo rapporto in docs/audit; pubblicazione documentale con `[skip ci]` per rispettare il divieto di avviare nuovi workflow, senza alterarne definizioni o asserzioni e senza sostituire i gate già PASS. Nessun `[cert-full]`, dispatch o nuovo monitoraggio Actions.

Restano PR.12 senza fixture del caso manuale, limiti dei reader sopra indicati e PERF-02 già aperta: cronologia DEV 880,417/900 s nel gate E5, margine 19,583 s, causalità non accertata. Non sono stati avviati PERF-02, STOCCAGGIO-01, P05 o P06. I casi manuali non documentati non diventano PASS per inferenza.

Main verificato invariato a `7bd8abf65f88648c9b97aefebe170268668eb05d`. Nessun merge. Questo rapporto restituisce le evidenze per la riconciliazione finale: **P04 non dichiarata chiusa né certificata autonomamente**.

## Accettazione complessiva e chiusura definitiva P04 — 4 dicembre 2026

Il giocatore approva definitivamente l'intera fase P04 e autorizza espressamente la certificazione complessiva e il consolidamento documentale, riutilizzando i gate già superati. L'accettazione finale completa A17 insieme alle precedenti approvazioni delle 15 UX e alle evidenze tecniche E5. Nessuna nuova attestazione manuale di singoli scenari non osservati. La matrice A01–A17 sopra è riconciliata e accettata nei perimetri e con i limiti dichiarati; nessuna lacuna bloccante emersa nell'integrazione essenziale A/B/C. P04.1–P04.6 concluse; **P04 certificata e chiusa sul ramo candidato**.

### Verifica dell'identità e decisione sui gate

Verifica GitHub diretta: HEAD prima della chiusura `232f2ee4d1ff2ef0b24115728e8265573b9aa7c9`, discendente di due commit dal gate `023ace743708b6201caa99d59fadec4a05b027ed`, nessuna divergenza. Diff: esclusivamente otto Markdown (sette del consolidamento P04.5 e questo rapporto). Manifest Fase 5 blob e198301b1cc2e6a30ab37b41303a17b7c6748f2b, manifest ufficiale e1dda008b1a9dc54a68d5552a1a91b1be96f77de, registro TEST-01 427271a92917e94e5a0bbc37f702043390e71373: invariati. Nessun workflow attivato dal rapporto di integrazione. Il runtime approvato `2c84d93e652f87fd06e0cb54a1ef4561ae577f54` e l'[HTML autonomo](https://github.com/Mackfy1/mio-civ-le-prime-lune/raw/2c84d93e652f87fd06e0cb54a1ef4561ae577f54/ModularizzazioneFase5/dist/MioCiv_UI01_P04_5_FINAL_POLISH_02_CANDIDATO.html) (3.911.697 byte, 285 parti, SHA-256 `068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2`) rimangono la base effettiva.

| Gate riutilizzato (commit 023ace7, 3 dicembre 2026) | Evidenza verificata | Esito |
|---|---|---|
| [Cumulativa UI-01](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47214055577) | job 144638729619; 184 gruppi VM, 157 Chromium P04, zero errori pagina; contratti precedenti e confronto storico del sale, differenziale live/raw/RNG, IndexedDB, metamorfismo ordinario/tecnico e rioccupazione, build strict | SUCCESS |
| [Regressione canonica L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47214055680) | job 144638729520; TEST01_FINAL complete_pass=true, count=39, 1394,068 s netti; profilo full, effective_browser=true, adaptive_exclusion_authorized=false, Full reference unchanged; hash approvato | SUCCESS, 39/39 |

Stati SUCCESS riconfermati. I log erano già verificati direttamente nella certificazione P04.5 e documentati nel relativo consolidamento. L'identità dei file operativi e di collaudo giustifica il riuso esplicito, come nella chiusura P03.5, secondo il protocollo essenziale e la specifica P04. Non attribuire nuove esecuzioni ai commit documentali: P04.6 ha zero nuovi test funzionali, zero build, zero nuove CI. Nessuna esclusione, modifica dei timeout, delle asserzioni o della politica dei gate.

### Esito, limiti e prossima fase

Conservati integralmente motori, formule, coefficienti, RNG, persistenza, registri e retention 360, 99 eventi e 71 tecnologie, R1/R2, filtro territoriale non distruttivo e accessi canonici. La certificazione riguarda il perimetro di P04 e le prove documentate, non una garanzia assoluta di tutti gli stati di gioco. Le limitazioni informative della matrice rimangono tali. PR.12 dimostra arrotondamenti indipendenti nella fixture, non i valori sottostanti del salvataggio manuale assente. PERF-02 resta separata e aperta: cronologia DEV 880,417/900 s, margine 19,583 s, causalità non accertata. STOCCAGGIO-01 e possibile progressione narrativa delle abilità non implementate né autorizzate da questa chiusura. Nessuna modifica applicativa, manifest o test per il consolidamento. La dicitura pendente di release_status nel manifest Fase 5 è storica e superata dalla presente attestazione documentale; mantenere il blob certificato identico.

Prossimo pacchetto del piano UI-01: **P05 — Cronaca, avvisi e decisioni**, prerequisito P04 soddisfatto, non avviato. P06 non avviata. Nessun merge, promozione o modifica main; main verificato a 7bd8abf65f88648c9b97aefebe170268668eb05d. La chiusura riguarda esclusivamente candidate/ui-01.
