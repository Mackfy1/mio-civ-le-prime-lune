# Audit — Configurazione iniziale sviluppatore e «Testa evento»

Stato: **analisi statica dei sorgenti ufficiali**, senza modifiche al Gioco, senza collaudo browser del nuovo collegamento. Base `main`: `e833212eda116a99022bcc3b765739f500d1887d`. Scopo: ampliare la schermata sviluppatore come configuratore generale, riutilizzato da Atlante → «Testa evento».

## 1. Flussi verificati

- `src/gioco/runtime/188-metricsengine.jsfrag`: `devDraftFromState()` produce un draft limitato a `population`, `techs`, `skills`, `botany`, `seeds`, `authorize`. `showDeveloperSetup(fromMenu)` **ricrea sempre** il draft e ricostruisce i controlli: così sovrascriverebbe suggerimenti precompilati dall'Atlante. La popolazione nel campo HTML è fissata a 40, le sementi a 0 e le caselle botanica/autorizzazione sono deselezionate, a prescindere dal draft. `collectDeveloperSetup()` legge i controlli; `applyDeveloperSetup()` usa `TechnologyEngine.discover`, `SkillsEngine`, `BotanicalKnowledge.learn`, `FoodLotEngine.add/sync`. `devStartNew` conserva il draft sino a nuova partita; `devStartNormal` lo scarta. `devApplyCurrent` non modifica la popolazione.
- `src/gioco/runtime/189-eventactivationinspectorfix4.jsfrag`: `confirmNewWorld` genera un nuovo `baseState` con popolazione scelta, abilita `S.devMode`, applica il draft con `applyDeveloperSetup(true)` e poi lo azzera. L'importazione della partita sintetica da JSON sostituisce la partita corrente e chiama `MioCivEventTestV5.activateImportedFixture()`.
- `src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`: `MioCivEventTestV5.run(id,'guided')` opera su una **copia** dello stato e produce `scenarioSave`; `seedScenario()` registra esplicitamente interventi sintetici per storia/eventi precedenti, prove tecnologiche, pratica lavorativa, attrezzature e scorte. `activateImportedFixture()` attiva con l'EventLab reale per eventi di tipo `registry`; gli eventi nativi e trigger che richiedono segnali proprietari non sono genericamente attivabili. Lo stesso file estende `showDeveloperSetup` per aggiornare la diagnostica eventi: preservare il wrapper.
- `src/gioco/runtime/081-foodlotengine.jsfrag`: il cibo vive nei lotti ed è sincronizzato dal motore; non scrivere semplicemente `region.food`.
- `src/gioco/runtime/087-civengine.jsfrag`, `069-demographysex.jsfrag`: le coorti età/sesso sono parte del contratto; variare la popolazione attraverso l'inizializzatore di partita, non cambiando un totale isolato.
- `src/gioco/runtime/052-equipmentengine.jsfrag`: `ensure(c)` normalizza `tools` e la configurazione delle attrezzature. Non trattare gli strumenti come semplice flag narrativo.
- `src/gioco/runtime/055-technologyengine.jsfrag`: `discover(id)` aggiorna più campi e sblocchi; usare l'API, non solo `discovered=true`.
- `src/gioco/runtime/098-worldgen.jsfrag`: la generazione del mondo dipende dal seed e da dati compatibili; geologia e ambiente vanno governati prima del `baseState`, non alterati come valori decorativi.

## 2. Matrice dei parametri iniziali

Legenda: **E** = già editabile nella schermata; **A** = API/motore individuato ma UI e applicatore generico da sviluppare; **C** = richiede contratto e verifica approfondita delle dipendenze; **V** = solo visualizzare/verificare in questa fase. `Testa evento` deve proporre soltanto parametri per cui il motore può produrre uno stato valido, indicando i requisiti non supportati.

| Area | Parametro | Stato | Fonte / via corretta | Regola per l'inizializzazione |
|---|---|---|---|---|
| Demografia | Popolazione iniziale | E | `baseState`, `CivEngine.createState` | 1–2000 nell'UI corrente; coorti generate dal motore, solo nuova partita |
| Demografia | Distribuzione età/sesso | C | `DemographySex`, `DemographyV119`, `CivEngine` | Non scrivere direttamente `young/adults` né totali discordanti |
| Tempo | Alba iniziale | A | `S.day`, controlli giorno in `MioCivEventTestV5` | Applicare prima di calcolare storici, finestre eventi e derivati; validare limiti temporali |
| Mondo | Seme e modalità mondo | A | `WorldGen.generate/install`, `showNewWorldDialog` | Riutilizzare schermata/inizializzatore esistente |
| Mondo | Regione iniziale e ambiente | C | `RegionEngine`, `WorldGen` | Validare regione e dati geografici, non forzare le disponibilità inesistenti |
| Mondo | Depositi/geologia | C | `RegionEngine`, `SalineDepositEngine` | Distinguere deposito reale generato da deposito sintetico di test |
| Mondo | Fauna | C | `FaunaEngine` | Evitare modifiche incoerenti agli stock/ecosistemi |
| Economia | Direttive e priorità del lavoro | A | `WorkCustom`, `WorkEngine`, `effectivePriorities` | Valori ammessi dal motore; priorità 0 disattiva, 1 massima; non alterare `WorkCohorts` |
| Economia | Esperienza lavoro storica/recente | A | `NormalizedPracticeEngine.ensure/value` | Predisporre tramite fixture dichiarata, non simulare un'attività realmente eseguita |
| Economia | Giorni di pratica | A | `NormalizedPracticeEngine` | Allineare con alba iniziale; registrare origine artificiale |
| Economia | Scorte alimentari | A | `FoodLotEngine.add/sync` | Scegliere categoria, quantità, metodo e specie ammessa; preservare conservazione/decadimento |
| Economia | Autonomia delle scorte storica | A | `StoragePressureHistory.ensure` | Dato di storico sintetico separato dai lotti realmente disponibili |
| Economia | Materiali non alimentari | C | `CivEngine`, `StockEngine`, motori specifici | Identificare ledger e unità per ogni materiale prima di esporre editor generico |
| Economia | Strumenti di lavoro | A | `EquipmentEngine.ensure`, `CivEngine.ensure` | Verificare chiavi ammesse e normalizzare dopo modifica |
| Economia | Ripari, strutture e depositi | C | `ConstructionPlanningEngine`, `DedicatedStorageEngine`, `EquipmentEngine` | Non marcare completati oggetti senza stati/ledger coerenti |
| Competenze | Abilità della civiltà | E | `SkillsEngine.ensure` | 0–100, con normalizzazione esistente |
| Conoscenze | Tecnologie già acquisite | E | `TechnologyEngine.discover` | Conservare gli sblocchi collaterali, etichettare come concessione sviluppatore |
| Conoscenze | Esperimento disponibile/abilitato | A | `TechnologyEngine.ensure/unlockExperiment/authorize` | Separare disponibilità, abilitazione e scoperta |
| Conoscenze | Botanica e sementi | E | `BotanicalKnowledge.learn`, `FoodLotEngine.add` | Validazione specie/quantità; caselle oggi inizializzate sempre a falso |
| Progetti | Tentativi, evidenza, completamenti | C | `TechnologyAttemptEngine.ensure`, `SuspendedTrials`, `ProjectCenter` | Non inventare risultati motore; se servono antecedenti sintetici, registrarli |
| Eventi | Antecedenti e scelte storiche | A | `EventSchedule59`, `EventLab.ledger` | Predisporre eventi precedenti *solo* come fixture, con scelta/id validi |
| Eventi | Evento selezionato/attivazione | A | `MioCivEventTestV5`, `EventLab` | Solo `registry` senza trigger proprietario supportato in generale; non promettere attivazione di eventi nativi |
| Sociale | Consuetudini, istituzioni, politiche | C | `SocialEngine`, `EventAdapter` e contratti dedicati | Usare le API di decisione o contratto, evitare alterazioni isolate |
| Esplorazione | Conoscenza specie/spedizioni | C | `SpeciesExperience`, motori spedizioni | Distinguere dati scoperti, esperienze e decisioni pendenti |
| Valori calcolati | Morale, consumi, popolazione effettiva, indicatori | V | Motori proprietari | Anteprima diagnostica; non considerare sicura la modifica diretta |

**Evidenza:** la matrice non certifica ancora che tutte le righe A o C siano applicabili: identifica l'integrazione da progettare e i contratti da controllare nei motori. Le righe E sono quelle già implementate nell'attuale `devDraft`.

## 3. Contratto proposto Atlante → Gioco

Creare uno schema versionato (ad es. `miociv-developer-scenario/1.0`) con:
- `source: 'atlas-event-test'`, `eventId`, `mode`, `base` (`new` o `current`);
- `suggested` (solo campi supportati e tipizzati), `unsupportedRequirements` (nome, motivo);
- `syntheticAdjustments` / tracciamento delle differenze, da conservare nel salvataggio di prova;
- parametri già esistenti nelle sezioni sviluppatore più eventuali campi nuovi dopo validazione.

Sequenza prevista: Atlante seleziona evento → ottiene inventario condizioni e suggerimenti → shell consegna il payload tipizzato al Gioco → `showDeveloperSetup` accetta un draft precompilato validato, senza richiamare i default *dopo* il merge → controlli HTML usano esclusivamente i valori del draft → l'utente modifica → `collectDeveloperSetup()` → anteprima requisiti → `devStartNew` genera il mondo e applica il draft nello stesso percorso del motore → eventuale attivazione tramite dispatcher originale → gioco manuale. La partita può essere sostituita dopo avviso; l'utente sceglie se esportare prima il backup.

**Importante:** per fixture sintetiche con data/storia, non usare `showDeveloperSetup()` come scorciatoia per importare la partita già simulata. Distinguere il *profilo di configurazione* (parametri da applicare) dallo *stato salvato* (snapshot di partita). Se il profilo richiede proprietà che l'applicatore sviluppatore non sa gestire, mostrare requisiti non preparati invece di spacciarli come soddisfatti.

## 4. Ordine di implementazione consigliato

1. Rifattorizzare in modo minimo `devDraftFromState` / `showDeveloperSetup` / HTML fields: merge con suggerimenti espliciti, rendering dei valori, validazione, chiusura/riapertura e edit senza perdita. Preservare wrapper diagnostico in frammento 196. Test: prefill → modifica utente → conferma → modifica ancora → nuova partita → stato effettivo.
2. Espandere la schermata in sezioni progressive: mondo/tempo, popolazione, lavoro, lotti alimentari, strumenti, esperienza storica, tecnologie e sperimentazioni. Le sezioni C entrano solo dopo verifica API per ciascun motore.
3. Collegare «Testa evento» tramite shell `MioCivShell`; visualizzare prerequisiti soddisfatti, mancanti, sintetici e non preparabili; supportare lo stato naturale e i test guidati. Conservare export JSON già esistente.
4. Collaudo automatico **breve e mirato**: build, validità, regressioni dei salvataggi, 91 eventi, roundtrip dei campi configurati, requisiti dopo editing e avvio; niente simulazioni lunghe affidate a un bot. Il collaudo gameplay/feedback rimane manuale dell'utente.

## 5. Vincoli di sviluppo

- Sorgenti: `ModularizzazioneFase5/src/`; output HTML standalone solo tramite build; non modificare `main` senza approvazione.
- Conservare i motori demografici, lavoro, cibo, società, eventi, progetti, persistente e catalogo canonico.
- Nessun parametro fittizio privo di effetto reale; nessuna modifica diretta a indicatori derivati.
- Ogni parametro deve avere una coppia **lettura iniziale/applicazione verificabile**, unità, limiti, errore esplicito e traccia dell'intervento.
- Non certificare come naturale una catena preparata artificialmente.
- Questa PR è **solo un audit**: non dichiara implementata l'interfaccia o superati nuovi test browser.
