# P05.4 — Ricognizione e piano cumulativo

14 dicembre 2026. **Sola ricognizione statica, nessuna implementazione o nuovo collaudo.**
Base: [P05.3 definitivamente certificata](UI-01-P05-3-CERTIFICAZIONE-DEFINITIVA.md),
commit `a80d0be0d84234eba4aeb43856ccd8d68a40f793`; HTML905f84d2,4.049.535 byte.

Il nucleo operativo esiste: riusare i coordinatori, non costruire un nuovo sistema
di decisioni. Restano da completare la vista delle sole pendenti, le eccezioni
salva/esporta già approvate e la qualificazione integrata della consultazione.
Non sono dimostrati nuovi difetti mediante browser in questa sessione.

## Contratto canonico e stato effettivo

Fonti: [D09–D12, E05/E07/E09/E10/E11 e MEM01–12](../specifiche/UI-01.md),
[Q05.1-D.1–D.4 approvata](UI-01-P05-1-DECISIONI-TECNICHE.md#d--decisioni-consultazione-protetta-e-persistenza),
[piano P05](../specifiche/UI-01-PIANO-IMPLEMENTATIVO.md) e
[perimetro P05.4/UX.7–8](UI-01-P05-1-AUDIT-E-PIANO.md).
DEC01–12 sono un'organizzazione di accettazione, non dodici nuove regole o suite.
D06–08/D12, MEM01–12, semantica R01–R04 degli Avvisi e approvazioni UX restano intatte.

Riferimenti runtime abbreviati sotto, tutti in `ModularizzazioneFase5/src/gioco/runtime/`:
149=`149-unifiedeventdispatcher.jsfrag`;163=`163-eventlab.jsfrag`;
167b=`167b-alertepisodes.jsfrag`;168=`168-worktutorial.jsfrag`;
174=`174-livestockacquisitiond.jsfrag`;176=`176-tech_pie_colors.jsfrag`;
189=`189-eventactivationinspectorfix4.jsfrag`;190=`190-atlaspersistentlibrary.jsfrag`;
197=`197-suspendedtrials.jsfrag`;198=`198-projectcenter.jsfrag`.

| Obiettivo | Raccordo canonico | Stato ed evidenza | Intervento necessario o verifica residua |
|---|---|---|---|
| DEC01 Presentazione pendente | D09/D10; TD09/TD10; MEM01/02/09 | **Parziale.** pendingEventData/modalEvent distinguono owner e finestre (176:482–568); shortcut e contatore compatto esistono. `countDecisions` usa lo storico quando manca pending e la lista include ancora risolte (168:436–450). | Vista Decisioni dedicata alle pendenti e contatori coerenti; distinguere decisione da presa visione informativa. Conservare feed/ledger, senza trasferire indiscriminatamente lo storico nell'Archivio. |
| DEC02 Territorio | E05/E07, D09/D11; MEM06 | **Disponibile, da integrare nel percorso completo.** NavigationRouter.mapRegion/openMap e restore gestiscono territorio noto, contesto e mappa (174:170–219); handleAction separa UI da ordini (189:477–486). | Qualificare clic/indietro e limiti di conoscenza durante pending; non abilitare spedizione, rinomina, trasferimento o ordini territoriali. |
| DEC03 Risorse/popolazione | D09/D11; E10; TD09/TD11 | **Disponibile nel perimetro provato.** showInfo/CommunityView/ResourceView; P01.3 browser già verifica letture cibo/popolazione in consultazione protetta. | Estendere il solo percorso integrato alle sedi reali necessarie; nessuna nuova aggregazione o copia degli inventari. |
| DEC04 Tecnologia | D09/D11; MEM04/10 | **Parziale come integrazione.** ProjectCenter.navigationAvailable/navigateTarget rispetta visibilità/territorio (198:229–288); conoscenze acquisite nel tab conclusi (198:623–624), Progetti e prove sospese esistono. Comandi di ricerca/ripresa hanno guardie (198:204,637;197:64,91). | Qualificare letture durante pending, link di conoscenze/diari e blocchi di avvio/sospensione/abbandono. I selettori canonici del campione nella scelta restano operativi. |
| DEC05 Cronaca/Avvisi | D06–08/D10/D11; TD06–11 | **Disponibile con raccordo da qualificare.** ChronicleView e AlertEpisodes già approvati; AutoPauseNavigation gestisce Archivio/racconto completo e link degli Avvisi (189:98–198). ack avviso ha già percorso SAVE-01 dedicato che ammette pendingConsultation (167b:136–142). | Riusare l'ack esistente; dimostrare checkpoint stabile, pending/ledger/RNG invariati e nessuna falsa presa visione in errore. Nessuna nuova implementazione del lifecycle Avvisi. |
| DEC06 Protezione tempo | D09/E11, Q05.1-D.4; MEM09 | **Disponibile.** PauseCoordinator.causes, tickAsync/tickFlow e advanceFlow bloccano pending/catena; TimeInput e R15 coordinano stop e velocità (189:200–347,454–474). | Qualificare soltanto nuovi raccordi: niente alba aggiunta dopo pausa, nessun timer concorrente; nessuna nuova pausa per semplici avvisi/informativi. |
| DEC07 Mutazioni gestionali | D09/Q05.1-D; TE11 | **Disponibile con eccezioni strette da completare.** OrdinaryCommands.run rifiuta prima del generatore (163:769–786); allowedCommand mantiene selezione campione/report canonici (189:299). Gate di shell/DEV/Atlante e audit44 già esistono. | Autorizzazioni specifiche salva/esporta/ack, senza allentare canSave o allowedCommand globalmente. Testare controlli visibili, obsoleti e chiamate dirette dei soli percorsi toccati. |
| DEC08 Ritorno alla decisione | D09/D11/E07; TD09/TD11 | **Disponibile.** X attiva pendingConsultation senza consumare pending (174:273–284); PauseCoordinator.reopen e NavigationRouter.interrupt/restoreInterrupted conservano percorso, espansioni e scroll. | Verificare identità originale/occurrenceKey, opzioni e requisiti rivalutati; preservare selezioni esplicite della decisione e destinazioni non più disponibili. |
| DEC09 Persistenza/recupero | D09/D12; Q05.1-D.1/D.4; TD12 | **Parziale.** pending/ledger/queue già durabili; SAVE-01 gestisce commit, retry, precedenti e fence. canSave e saveAsync ordinari rifiutano qualsiasi pending (163:993–995); exportGame usa la stessa guardia e serializza S (189:490). | Implementare la sola eccezione approvata per pending stabile: checkpoint validato/durabile, export autorevole tramite API esistenti, idempotenza e lease. Import/reset/nuovo mondo restano bloccati; reload/recovery in pausa. |
| DEC10 Risoluzione unica | D09/D10; MEM09/10 | **Disponibile nei componenti.** Dispatcher con WeakMap claim running/done/uncertain, owner, percorso async e committed distinto (149:53–140); EventLab/resolveEventFlow ricontrollano scelta/commit (176:594–646). | Qualificare combinazioni nuove di scelta/rivalidazione, doppio clic, commit fallito e retry; nessun secondo dispatcher, evento inventato o archivio indiscriminato. |
| DEC11 Navigazione/tempo finali | E09/E11, D09/D11, Q05.1-D.4 | **Parziale come dimostrazione integrata.** R15 e Router già provati; esistono informationQueue/promoteInformation e continuazioni native/registry (163:69–90;176:582–589,609–646). | Provare sequenze reali consecutive e cause di pausa sovrapposte, non affidarsi al solo flag decisionChainActive; ripresa solo all'ultima chiusura sicura, mai al reload o fra due obbligatorie. |
| DEC12 Grafica/accessibilità | UX.7–8; MEM11; TF03; F05 | **Parziale.** Tema, dialoghi narrativi/gestionali, X, shortcut compresso e ritorno sono già presenti; etichette/count attuali usano genericamente S.pending. | Raccordo mirato di titolo/natura/stato, focus e tastiera; messaggi comprensibili per comandi bloccati. Nessun redesign o integrazione grafica generale P05.5. |

## Riscontri e limiti della ricognizione

1. La difformità della vista Decisioni rispetto a D10 è **visibile nel codice**:
   168:436 usa `S.feed` nel contatore esteso,438 mostra0 nel compatto in assenza
   di pending,448–450 rende anche risolte. Non è una prova di perdita di dati o
   effetti duplicati, né invalida la certificazione del Sistema degli Avvisi. Lo storico va conservato nei registri e presentato nelle
   sedi già previste dalla classificazione P05.2, senza memorie retroattive inventate.
2. Save/export sotto pending stabile è una **funzione approvata ancora mancante
   nei comandi ordinari**. Non è un motivo per modificare genericamente canSave:
   esso protegge anche importazione/configurazione/DEV. Le API autorevoli
   SaveManager.exportPersistedAsync/readRawAsync, lease, retry e fence esistono
   nella shell (`src/05-script.htmlpart`:124,246–254); non occorre un backend nuovo.
3. Per la **presa visione degli Avvisi** il raccordo esiste già: niente duplicato.
   Resta la prova integrata della stretta eccezione D.2 durante pending stabile.
4. **Decision Chain** non risulta un secondo gestore autonomo da ricreare:
   le sequenze reali passano da pending, queue e continuazioni esplicite. Nel
   manifest canonico287 parti il flag decisionChainActive ha consumer/reset,
   ma non è stata individuata un'assegnazione attiva a true. Questo rilievo statico
   non dimostra che le sequenze siano rotte. F19–22 dell'audit sono guardie
   sintetiche; non sostituiscono il percorso positivo di una catena reale.
5. `mandatory()` distingue registry-discovery, mentre resultInformationOnly e
   SuspendedTrials hanno contratti specifici. Conservare le conferme e i blocchi
   canonici; non riclassificare automaticamente dal solo testo/delivery e non
   introdurre un rinvio universale. Una prova sospesa non è automaticamente una
   decisione aperta; X non deferisce, non sceglie e non elimina pending.
6. La shell `switchTo` (05-script:642–651) mette in pausa passando all'Atlante;
   tornando al Gioco può richiedere la sincronizzazione, mentre i callee rifiutano
   l'installazione durante pending (190:53). Le conoscenze già acquisite sono
   consultabili nei Progetti: non creare una seconda vista né abilitare installazione
   cataloghi, Testa evento o nuova partita attraverso la consultazione tecnologica.
7. Nessun nuovo difetto di ownership, rollback, tempi o motori è stato riprodotto:
   questa fase non esegue browser, albe, simulazioni, build o test funzionali.

## Proposta unica di implementazione cumulativa

Una sola candidata P05.4 e un solo collaudo manuale integrato, con tre passaggi
interni sequenziali e senza ratifiche fra singoli raccordi, dopo l'approvazione
di questo piano:

1. **Consultazione e autorizzazioni.** Riusare PauseCoordinator, NavigationRouter,
   AutoPauseNavigation/TimeInput e OrdinaryCommands; distinguere letture pure,
   risoluzioni canoniche e sole eccezioni D.1/D.2. Integrare salva/esporta su
   checkpoint confermato con API SAVE-01 autorevoli (inizializzazione operativa,
   autorità/revisione valida e nessun commit, lease estraneo o catena critica); eventuale salvataggio identico
   non riapplica effetti. Sotto commit/fence/recovery/catena critica nessuna
   eccezione concorrente o coda automatica di mutazioni. Preservare import/reset/DEV.
2. **Identità, sequenze e ritorno.** Riusare S.pending/occurrenceKey, dispatcher,
   queue/continuazioni e R15. Coprire rientro dalla consultazione, scelta rivalutata,
   promozione del successivo informativo/obbligatorio e ripresa alla vera conclusione.
   Nessuna nuova struttura persistente di navigazione o coda decisionale parallela;
   correggere il runtime soltanto per lacune approvate o difetti dimostrati.
3. **Vista pendenti e raccordo UI.** Un solo rendering della decisione corrente,
   contatori coerenti e label per natura canonica, link contestuali noti con ritorno,
   mutazioni visibilmente protette, X/focus/tastiera leggibili. Conservare i dati
   dei risolutori/ledger/feed e la selettività MEM; non trasformare ogni scelta
   risolta in memoria permanente. Grafica generale e nuovi indicatori restano P05.5.

Rinviati: nuovo motore/dispatcher/SaveManager, nuove probabilità/effetti/costi,
ricostruzione retroattiva, nuove tecnologie/eventi, riorganizzazioni generali,
nuovi campi di gioco senza necessità dimostrata, F6/H01, P05.5/P05.6/Fase6.

## Qualificazione minima proposta, da eseguire dopo l'implementazione

Tre gruppi integrati, non dodici script DEC:

- **Consultazione reale**: da una decisione canonica e da un caso nativo già
  disponibile, X → mappa/territorio noto → risorse/popolazione → Progetti/conoscenze
  → Cronaca/Archivio/Avvisi → ritorno alla stessa occorrenza. Usare clic e tastiera;
  confrontare live, raw e RNG prima/dopo le letture a checkpoint e fase temporale
  equivalenti, senza proiezioni same-version. Mutazioni rifiutate prima di
  produrre effetti; campione/opzioni della scelta ancora usabili. Verificare le
  condizioni temporali ×1/×3/×5 con fixture controllate, senza campagne naturali.
- **Eccezioni e durability**: pending stabile, save idempotente/export autorevole,
  ack Avviso con count attivi invariato; negativi busy/fence/recovery/catena.
  Reload con pending riapribile, nessuna ripresa automatica; fallimento commit,
  rollback e retry della candidata già elaborata senza nuovi effetti/eventi.
  Riutilizzare fixture e helper SAVE-01, senza alterare formato o oracoli.
- **Sequenza e completamento**: continuazione canonica già presente, ad esempio
  governo-fondazione → governo-riconoscimento o first-voice → institution-selection,
  secondo i prerequisiti della fixture qualificata; includere annuncio di conoscenza
  già acquisita e resultInformationOnly, senza nuove scelte o pause. Doppio clic e requisiti cambiati,
  nessuna ripresa fra due obbligatorie, rispetto pausa manuale/report/safety, nessuna
  sovrapposizione di timer. Ritorno/focus alle sole sedi valide; minimi desktop
  1280×720 e riferimento1920×1080, senza nuova batteria delle15 schermate P04.

Riusare P01.3 pausa/browser8, P01.4 router/browser24, dispatcher_async, operation_gate,
SAVE-01 pertinenti e audit E/F. Estendere pochi casi esistenti o un unico driver
integrato; almeno un percorso canonico reale, mentre fault/controlli obsoleti/catena
idle sintetica devono restare esplicitamente fixture. Non dichiarare PASS dalla
sola chiamata interna, né ripetere tutte le suite durante ciascun passaggio.

Un solo manuale finale del giocatore sulla candidata integrata: libertà di
consultazione, ritorno, salvataggio/export, scelta e ripresa; non ripetere il
collaudo funzionale/grafico Avvisi o Cronaca non invalidato.

## Dipendenze e matrice locale/hosted fin dall'inizio

Applicare [la matrice unificata](../collaudi/QUALIFICAZIONE-LOCALE-HOSTED.md) per
comando/perimetro/dipendenze/candidato/ambiente/ricevuta/hash/riuso. La qualifica
P05.3 su a80 resta immutabile; non attribuirla automaticamente a futuri HTML.

| Delta potenziale | Evidenze da rivalutare prima della pubblicazione |
|---|---|
| 168/pannello Decisioni,174/176/189/router-tempo | P01.3/P01.4, puro live/raw/RNG, R15/AutoPause pertinenti, accessi compressi e grafica delle sole superfici modificate. Riusare lo stile approvato. |
| 163/policy save,189/export,05-script/API già esistenti | Audit E08 oggi richiede esplicitamente saveAsync(false) rifiutato: aggiungere il positivo D.1 stabile e mantenere i negativi catena/fence/commit, non sopprimere l'oracolo. SAVE-01 rollback/retry/reload e vincoli di revisione secondo gli input effettivamente cambiati. |
| Integrazione ack con pending | D.2/MEM08 e R01–R04, pending/ledger/RNG immutati; riusare AV/EP non invalidati. Se cambia il confine di persistenza, rifare parità same-version integralmente, senza escludere alertEpisodes. |
| Nuovo HTML compilato | Gli otto replay FIX-03 sono vincolati esplicitamente a905f84d2: aggiornare solo la provenienza del nuovo compilato dopo validazione, conservare validatore e proiezioni autorizzate e qualificare i replay richiesti. Niente eccezioni per la stessa versione. I confronti OLD/OLD restano del vecchio perimetro. |
| Eventuale modifica di188 dopo expeditionPhaseText | test_evaporazione_sale confronta il sorgente storico di quel tratto: non modificarne preventivamente l'oracolo. Se il tratto resta intatto, quel contratto non è invalidato dai soli cambi a189. |
| Nuovi binding finali | Build canonica strict/integrità/manifest/sintassi e impronte TEST-01 pertinenti una volta alla fine; completezza dei39 descrittori L4, audit44 e49 invocazioni verificata individualmente, per esecuzione o riuso formalmente ammissibile. Nessun finish/report canonico inventato per un runner che non supporta resume fra HEAD. |

Prima del candidato finale dichiarare esattamente quali test sono invalidati e
quali riusabili, ambiente e sovrapposizioni fra L4/audit/complementi/cumulativa.
I guardrail e il gate che risultano obbligatori restano obbligatori: non modificarli
per risparmiare. Se una cumulativa hosted completa è necessaria, l'overlap canonico
con ricevute locali si dichiara e non si rimuove tramite esclusioni adattive.
Nessun workflow o stanziamento hosted è autorizzato qui: **891s sono soltanto
residuo storico P05.3**, non budget P05.4. Richiedere l'autorizzazione prevista
quando il piano effettivo finale dei job sarà noto; nessuna attesa intermedia
proposta per i normali raccordi implementativi del piano ratificato.

## Esito e punto di arresto

Ricognizione conclusa, piano da ratificare. Zero modifiche applicative, nuovi
collaudi, compilazioni, push o hosted. Baseline/HTML/manifest/test/workflow e main
invariati. Prossima azione: approvazione del piano cumulativo P05.4; non avviare
P05.5/P05.6/Fase6 o riaprire F6/H01. POL01–08 e HANDOVER LITE permanenti.
