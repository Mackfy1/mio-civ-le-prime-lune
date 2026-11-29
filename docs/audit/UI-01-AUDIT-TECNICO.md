# MIO CIV – LE PRIME LUNE

> **Consolidamento del 30 novembre 2026 — APPROVATO.** Il giocatore ha approvato Q01 e Q02 e successivamente l'intero piano. Le formulazioni propositive e le questioni di approvazione presenti nel rapporto originario costituiscono traccia storica; prevale il [registro di approvazione nella specifica canonica](../specifiche/UI-01.md#consolidamento-audit-e-piano--30-novembre-2026). Q01: contabilità aggregata delle strutture realmente costruite e superstiti, distinta da capacità nominale, effettiva e conservazione; usura non equivale a perdita di unità, operazioni reali aggiornano i contatori, nessuna ricostruzione fittizia dei salvataggi legacy. Q02: manutenzione automatica nel lavoro normale dei costruttori, nel rispetto di lavoro, materiali, direttive generali/regionali e preferenze collettive, esclusa nei territori abbandonati; niente lavoro gratuito, riparazioni a distanza o nuovi coefficienti di deterioramento. Le semantiche di dettaglio (zero, precedenza, eredità, lotti, conversioni e rimozioni) sono da specificare e verificare in P03, non decisioni progettuali da riaprire. Q03–Q05 sono verifiche tecniche dei pacchetti pertinenti; Q06 chiuso per acquisizione e indicizzazione statica. Nessun test runtime UI-01 è certificato. Nessuna implementazione avviata da questo commit documentale.

## UI-01 — Rapporto di audit statico e piano implementativo proposto

**Data:** 27 novembre 2026. **Stato:** audit statico consolidato; misurazioni runtime e scelte operative indicate restano aperte. Nessuna modifica al repository, nessuna implementazione, nessuna nuova candidata. Eseguiti soltanto controlli di integrità, ricomposizione e sintassi della base; nessuna regressione funzionale UI-01 dichiarata PASS. Le 66 decisioni restano integralmente vincolanti; questo documento non sostituisce la specifica.

### 1. Baseline e provenienza

- Repository: [Mackfy1/mio-civ-le-prime-lune](https://github.com/Mackfy1/mio-civ-le-prime-lune).
- [Specifica approvata, f95d9b4](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/f95d9b4993181cf4d18c41b2831be5a4ae884c5d/docs/specifiche/UI-01.md): 104.331 caratteri, 393 righe, 66 decisioni; blob `9aa21a604161bf634cc153498b6aa65aaf0859f7`.
- [Base ufficiale, 7bd8abf](https://github.com/Mackfy1/mio-civ-le-prime-lune/tree/7bd8abf65f88648c9b97aefebe170268668eb05d). Confronto GitHub: design 5 commit avanti, 0 indietro; il riferimento del ramo coincide con il commit approvato. Differenze limitate a specifica, ROADMAP e ISTRUZIONI_IA.
- Manifest principale blob `e1dda008b1a9dc54a68d5552a1a91b1be96f77de`; manifest Fase5 blob `87f33d5a498698510bc465fc44ddf76d01c18ccd`. Albero GitHub non troncato (1.264 voci): 282 frammenti univoci e 8 sorgenti incorporati aggiuntivi, tutti presenti. Verificata anche localmente la ricomposizione in memoria, identica byte per byte a release ufficiale e dist consolidata nello ZIP.
- Release dichiarata: `Gioco/MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html`, 3.578.268 byte; SHA-256 dichiarato `3bb25a4ba2c7f99aa6452ec5a7a367dcb3e9d398e4a2065e8c15c8d78d1f4a00`, blob `0010104e853ebf5763fecdd5894a6e6c3980b7bb`, source commit `f3af186c3e72af091b5b1f264510f558202af26f`. Hash SHA-256 ricalcolato e coincidente, dimensione 3.578.268 byte. Commento ZIP f95d9b4993181cf4d18c41b2831be5a4ae884c5d; test CRC dell’intero archivio senza errori.
- Documenti acquisiti: ROADMAP, ISTRUZIONI_IA, STATO_PROGETTO, REGISTRO_MODIFICHE, README, `Documentazione/README_PRIMA_DI_INIZIARE.md` (il percorso alla radice non esiste), ARCHITETTURA, CHECKLIST_RILASCIO, `Documentazione/Candidati/CONTRATTI_SEI_MOTORI_FASE5_2026-11-02.md`, `docs/specifiche/RICERCA-03-EFG.md`, `docs/specifiche/TEST-01.md`, `docs/collaudi/evidenze/final-polish-01-f3af186.json`, rapporti candidati MIGRAZIONE01_TRASFERIMENTI e SAVE01C2_6_ARCHITETTURA. Ulteriori rapporti SAVE sono presenti nell'albero ma non tutti revisionati analiticamente.
- Evidenze precedenti di rilascio: regressione 39/39, contratti EFG 28, L1 iniziale 3/3; rapporto MIGRAZIONE01 con 51 verifiche positive. Non sono nuovi risultati di UI-01.

### 2. Mappa dei sorgenti e delle responsabilità

Percorsi relativi a `ModularizzazioneFase5/`. Per i riferimenti numerici sotto e nella matrice: `src/gioco/runtime/NNN-*.jsfrag`; il numero identifica il frammento, non una nuova API. Tutti i nomi di funzioni citati come esistenti sono quelli osservati nei sorgenti. I componenti descritti come proposte non esistono necessariamente ancora.

| Frammento / componente | Responsabilità ed evidenza |
|---|---|
| `src/00-style.htmlpart`, `01-script.htmlpart` | Shell esterna Gioco/Atlante; preferenza toolbar esterna in localStorage, 01:4–20. Non confonderla con i pannelli interni della partita. |
| `src/02-script.htmlpart` | `canonicalInitialProject`: catalogo effettivo 99 eventi; 71 tecnologie nella base documentata. |
| `src/05-script.htmlpart` | MioCivOperations, MioCivSaveManager, coordinamento, commitAsync, retryAsync, transazioni, lock e ripristino. |
| `src/gioco/001-part.htmlfrag` | CSS UI, variabili root (2), focus (3), breakpoint 1350/1050/690, scroll pannelli (18), font di sistema/Georgia. |
| `src/gioco/004-part.jsfrag` | App e pannelli, top actions, controlli tempo, drawer, overlay/modal (23–94). |
| `src/gioco/005-part.jsfrag`, `007-part.jsfrag` | Placeholder progetto canonico e catalogo incorporato precedente; verificare il flusso di build, non usare il secondo come inventario canonico. |
| `043-workengine.jsfrag` | `plan`, `actualize`: assegnazione e consuntivo del lavoro. |
| `046-infrastructuretechniqueengine.jsfrag` | `ensure`, `sum`, `sync`, `add`, `convert`: capacità per tecnica, proiezioni aggregate; non sommare aggregato e dettaglio. |
| `047-infrastructureterritorialwear.jsfrag` | `step`: deterioramento territoriale e registrazione danni anche fuori dagli insediamenti. |
| `048-dedicatedstorageengine.jsfrag` | Depositi: `basicCapacity`, `capacity`, `allocate` (048:4–32); max tra capacità domestica e costruita quando sbloccata, non somma; allocazione effettiva lotti e foraggio, `c.lastStorage` 087:305. |
| `050-constructionplanningengine.jsfrag`, `051-constructiontechniqueengine.jsfrag` | Pianificazione, risparmi, scelta tecnica, costi e conversioni. |
| `052-equipmentengine.jsfrag` | Direttive per tipo (2–29), configurazioni (31–70), danni (81–90), riparazioni (91–116), domanda/costruzione (117–135), usura e smontaggio (151–189), esperienza (191–207), `craft` (214–338). |
| `053-skillsengine.jsfrag` | Abilità effettive e `update` (17); variazioni recenti. |
| `055-technologyengine.jsfrag`, `058-technologyattemptengine.jsfrag` | Conoscenza, disponibilità e sperimentazione; `known` (055:116), `available` (115). |
| `069-demographysex.jsfrag`, `070-demographyv119.jsfrag` | Coorti, sesso, summary, total, extract, add, advance, applyVitalCycle. Uso di DemographySex.total confermato nel 188; manifest di età dei viaggi in 178/184, composizione dei sopravvissuti non deducibile automaticamente. |
| `071-hungerengine.jsfrag`, `072-nutritioncohorts.jsfrag`, `073-fooddistributionengine.jsfrag` | Fame, capacità lavorativa nutrizionale, piano distribuzione, esigenze/consumi per coorte, politica cacciatori. |
| `074-healthengine.jsfrag` | Ferite, gravità, origine, recupero, cure, decessi registrati (65–125); `totals` (44) normalizza anche lo stato. |
| `075-emergencyshelterengine.jsfrag`, `076-coldexposureengine.jsfrag` | Ripari temporanei; capacità servita e protezione termica (076:11–35). |
| `077-advancedthermalengine.jsfrag`, `079-fuelengine.jsfrag` | Consumo e disponibilità del combustibile, richiesta/consumo/deficit; funzioni drawHeat, process, status. |
| `081-foodlotengine.jsfrag`, `084-foodcompositionengine.jsfrag` | Lotti e composizione scorte; `consume` (081:103–114), `recordDaily` (084:12), visibilità per categoria e fonte. Composizione del pasto non registrata per genere nel consumo esaminato. |
| `087-civengine.jsfrag` | Stato e ciclo regionale, lavoro potenziale/effettivo, consumi, morale, freddo, produzione, costruzione, `c.last` (342–368). |
| `128-eventadapter.jsfrag`, `134-eventschedule59.jsfrag`, `148-unifiedevents.jsfrag` | Adattamento, programmazione, eventi; Ledger e programmazione: preservare occorrenze, cooldown e condizioni; le dipendenze nominali sono censite nell’allegato JSON, i percorsi dinamici richiedono test. |
| `149-unifiedeventdispatcher.jsfrag` | Claim, proprietari, resolveAsync, commit e gestione esiti incerti; non duplicare il dispatcher. |
| `163-eventlab.jsfrag` | Informazioni pendenti, normalizzazione, `communityGate` (155–174), `OrdinaryCommands.run/listen` (739–765), censimento e accessibilità alimentare (987–1014). |
| `164-seasonalnoticeemitter.jsfrag`, `165-seasonalplanning.jsfrag` | Avvisi stagionali; `dateText` (78), `note` (79), `announce` (80), priorità effettive e override (82–89). |
| `167-communitysignals.jsfrag`, `168-worktutorial.jsfrag` | Segnali salute/cibo/morale, `current` (167:64–104), `renderHeader` (112–142), `renderRight` (168:380–401), politiche e direttive. |
| `171-resourcemetricsengine.jsfrag`, `173-faunametricsengine.jsfrag` | Storici regionali risorse e fauna, 360 albe, capture/normalize. |
| `174-livestockacquisitiond.jsfrag` | Drawer territoriale (153–166), modal e pause (169–190). |
| `176-tech_pie_colors.jsfrag` | Direttive costruzione (88–179), modal eventi (527–582), conferma scoperta (583–605), dispatcher UI. |
| `178-routeengine.jsfrag`, `184-cargo_steps.jsfrag` | Spedizioni, trasferimenti, migrazione, consegna, ordini di partenza; non alterare le semantiche MIGRAZIONE-01. |
| `185-workmetricsengine.jsfrag`, `186-workdashboard.jsfrag` | Consuntivi storici aggregati e UI di lavoro, distinzione piano/assegnato/effettivo. |
| `187-demographyseasonengine.jsfrag` | Censimento, registrazione cause, riconciliazione giornaliera, chiusura e rollover stagionale. |
| `188-metricsengine.jsfrag` | Storico globale 361 albe, grafici, riepiloghi e showInfo (99–123). |
| `189-eventactivationinspectorfix4.jsfrag` | Timer, tick, commit alba, avance, renderAll, navigazione e listener; principale punto di integrazione. |
| `190-atlaspersistentlibrary.jsfrag`, `193–196`, `197-suspendedtrials.jsfrag` | Libreria Atlante, bridge e protezioni; sospensione/ripresa/abbandono prove esistenti, distinti da chiusura visiva. |
| `198-projectcenter.jsfrag` | Progetti, condizioni operative, avvisi ricerca, `navigate` (226–281), registri; riutilizzare i dati reali. |

Sorgenti incorporati fuori dai 282 frammenti: `experimental/save01c2_2/operation-gate.js`, `experimental/save01c1/indexeddb-backend.js`, `experimental/save01c25a/restore-journal.js`, `experimental/save01c25b/restore-runtime.js`, `experimental/save01c24b/migration.js`, `experimental/save01c26/authority.js`, `src/atlante/laboratorio/research-model.mjs`, `src/atlante/laboratorio/atlas-ui.js`. Sono parte del perimetro di regressione anche se non da modificare ordinariamente. Build canonica documentata: `python3 ModularizzazioneFase5/tools/build.py --strict-release --check`.

### 3. Risultanze trasversali e priorità

**R1 — Consultazione non sempre pura (critica).** `CommunitySignals.current()` invoca `EventLab.communityGate` (163:155–174): al primo accesso giornaliero vengono scritti `communityGates` e ledger. `renderRight` richiama current e `renderHeader` accede ai segnali. Il caching giornaliero non rende la lettura pura. Anche `HealthEngine.totals`, `InfrastructureTechniqueEngine.ensure`, `constructionRepairStatus` e `ProjectCenter.rows` possono normalizzare o inizializzare dati durante la lettura. Separare valutazione e registrazione delle occorrenze dalla proiezione UI; trasferire le scritture a un confine canonico autorizzato, preservando RNG, condizioni, ledger e momenti delle attivazioni. Non basta clonare l'intera partita per ogni render, né eliminare i gate. Verificare anche la precedenza dell'espressione ternaria in 167:97 con test dedicato: sospetto statico, non bug certificato.

**R2 — Tempo e decisioni (critica).** `openModal` (174:169) rinvia all'evento se pendente; `closeModal` (181–190) lo riapre e non chiude l'evento. X ed Escape sono bloccati (189:257–258). `advanceFlow` e `setSpeed` già proteggono la progressione. Il wrapper `pause` (196:7–10) gestisce stop e azzera alcune preferenze di ripresa. Serve un coordinatore unico delle cause di pausa e un gate esplicito per tutti i comandi mutanti durante D09, compresi scorciatoie, listener delegati, DEV e bridge; non solo pulsanti disabled. Conservare commit della decisione e claim SAVE-01. Una decisione nascosta resta `pending`; X non costituisce scelta, deferimento, acknowledge o mutazione. Le prove realmente sospese conservano le proprie regole. Ripresa solo senza altre cause di blocco e se consentita dalla volontà precedente del giocatore.

**R3 — Dati demografici (alta).** `populationCensus` somma residenti, sopravvissuti spedizioni, persone in migrazioni non consegnate e portatori non rientrati. `MetricsEngine.capture` somma sesso e decessi da un sottoinsieme di residenti e `c.last`: la composizione non coincide necessariamente col totale e alcune cause (ferite, spedizioni, trasferimenti ecc.) possono non essere rappresentate nello storico. La fonte per gli esiti è il registro causale 187, non la differenza grezza di popolazione. Verificare coorti dei viaggi e confini temporali; non colmare composizione mancante inventandola. Tracciare registrazioni da comandi fuori dall'alba con la stessa transazione causale.

**R4 — Infrastrutture (alta).** La gestione attuale è per capacità aggregate, tipologia e tecnica. Le priorità `infrastructure` e `repairBuildings` usano chiavi di tipo, non un identificativo di ciascun edificio. Non rimuovere indistintamente preferenze collettive valide. Esiste però manutenzione a zero di default (052:4–7) e disattivazione per tipo; `repair` salta gli zero e ordina valori minori prima. B08 richiede revisione esplicita di default, precedenze e allocazione, non sola grafica. Conservare il budget e le formule esistenti, rispettare priorità di Costruzione, materiali, sospensioni e smontaggio. B10: usura di regioni disabitate già chiamata in 189:145–148; preservare strutture nel salvataggio, escluderle dai totali ordinari richiesti.

**R5 — Numero fisico delle infrastrutture (alta).** `craft` (052:294–298) calcola lotti completati e incrementa capacità; `InfrastructureTechniqueEngine.convert` trasferisce capacità fra tecniche. Usura e smontaggio possono ridurre quantità frazionarie. Non è stato identificato un inventario persistente di singole opere: la capacità non è un conteggio. A09/B06 richiedono definire una registrazione osservativa coerente con costruzione, conversione, deterioramento, smontaggio, perdita e trasferimenti. Nessun identificativo individuale per il giocatore, nessun numero retroattivo fittizio. Verificare tutte le semantiche di lotto prima di fissare un modello di conteggio; ove non disponibile, indicare capacità e lacuna, senza presentarle come adempimento di A09.

**R6 — Storici (alta).** Quattro motori con 360/361 albe; normalizzazioni possono troncare o convertire assenza in zero; `note` cap 180 voci condiviso. L'archivio selettivo e A05 multilivello richiedono persistenza e test, non un cambio di renderer. Non alterare contatori di sblocco, storia sperimentale, lotti, log causali o conoscenze.

**R7 — Scorte e lavoro (alta).** `foodAvailabilitySummary` distingue cibo posseduto, abitato, protetto e disponibile; `MetricsEngine` usa definizioni in parte diverse (tutte le regioni per food; abitati meno protetto per accessible). Verificare ulteriori vincoli di consumo, inclusi riserve semi/lotti edibili, senza assimilare accessibilità a consumo. `MetricsEngine.work` misura disponibilità, non lavoro svolto. Riutilizzare consuntivi `WorkEngine.actualize` e `WorkMetricsEngine`; tenere distinti capacità demografica e moltiplicatori morali.

**R8 — Cronaca e avvisi (alta).** La consegna canonica `delivery` non coincide sempre con il valore storico: 46 decision, 26 chronicle, 27 discovery. Il pannello attuale unisce segnali presenti e registrazioni pregresse; `note` non distingue ancora archivio fondamentale. Non modificare attivazioni/probabilità, effetti o conferme per ottenere la nuova tassonomia. Separare classificazione della presentazione, episodio attivo, riconoscimento e archivio.

**R9 — Visibilità e grafica (media/alta).** Esistono controlli conoscenza e vista tecnica, ma non un'unica politica di proiezione verificata per tutti i pannelli. Alcuni storici tecnici contengono specie ignote: non renderle retroattivamente visibili senza rispetto dei vincoli. CSS riutilizzabile ma stili chiari/scuri e breakpoint ereditati richiedono revisione. Non imporre risoluzioni minime prima del collaudo.

### 4. Inventario dei dati: fonti e lacune

| Dominio | Fonte canonica già disponibile | Limite / intervento osservativo |
|---|---|---|
| Popolazione | 163 populationCensus; 070 coorti; 187 cause e riconciliazione | Separare residenti/viaggiatori; composizione di viaggiatori da verificare. |
| Alimentazione | 087 c.last.foodRequired/foodConsumed, rationTarget, rationShortfall, foodDistribution; 081 consumo | Ripartizione per genere alimentare realmente consumato non persistita nel percorso esaminato: registrarla al consumo umano, non dalla scorta. Altri prelievi non sono pasti. |
| Salute | 074 ferite, gravità, origine, cure, recuperi, cause fatali | Sintesi e registro collettivi; non introdurre patologie o salute sintetica fittizie. |
| Ripari/protezione | 052 capacità; 075 temporanei; 076 protezione servita; 087 last | Non confondere capienza, occupazione, capacità effettiva e numero fisico. |
| Calore/vestiario | 076 protezione, 079 richiesta/consumo/deficit, 077 processi | Esprimere protezione e condizioni reali; conservare separazione fattori. |
| Morale | 087:310–320 e 167 moraleFactors | Gli impatti effettivi non risultano tutti persistiti; mostrare condizioni osservate, registrare contributi reali se necessari. Il trend attuale del header è soglia di livello, non differenza storica. |
| Abilità | 053: raccolta, coltivazione, caccia, pesca, materiali, animali, piante, manualita, esplorazione | Abilità vs professioni; valori tecnici e trend solo se osservato, niente nuove soglie arbitrarie. |
| Lavoro | 043 plan/actualize, 087 c.last, 185 e 186 | Piano/assegnazione/svolto/inutilizzato separati, non sommare smontaggio o ricerca già inclusi. |
| Territorio | 163, 174, 178, 184, 189, 187 | Ambito territoriale e accessibilità espliciti; abbandono non cancella dati. |
| Infrastrutture | 046, 047, 050, 051, 052, 087 | Capacità e tecnica, costi e progresso presenti; conteggio fisico e diario persistente delle cause da definire. |
| Comunicazioni | 02 catalogo, 165 note/announce, 167 segnali, 198 condizioni ricerca, 149/163 dispatcher | Classificazione, riconoscimento, episodi e archivio fondamentale; niente duplicazione degli effetti. |

### 5. Registro preliminare delle metriche e conservazione

Ogni riga raggruppa identificatori omogenei osservati. Il censimento AST allegato individua i riferimenti e i mutatori diretti selezionati; le dipendenze dinamiche e gli alias devono essere verificati nel pacchetto interessato prima di rimuovere o compattare qualsiasi dato. Non introdurre 0 per assenza di osservazione.

| Fonte / metriche | Tipo e aggregazione | Ambito e conservazione proposta |
|---|---|---|
| 188 `S.metrics.history`: population, women, men | Stato, min/max/inizio/fine, media solo su campioni con copertura | Globale; fondamentali multistrato, composizione con ambito verificato. |
| 188 food, protected, accessible | Stato; non sommare giorni, distinguere accessibilità | Globale/territoriale da fonte coerente; fondamentali selettivi. |
| 188 produced, consumed, required, decay | Flussi additivi; rapporto consumo/fabbisogno da somme numeratore/denominatore | Oggi globale; mantenere dettaglio recente, aggregazione storica se significativa. |
| 188 births, deaths | Flusso, cause da registro 187, non solo c.last | Globale e territoriale dove osservabile; fondamentale. |
| 188 work, theoretical | Capacità/stato, non equivale a lavoro svolto | Globale; ridefinire esplicitamente le etichette, non cambiare calcolo in silenzio. |
| 185 `S.metrics.workHistory`: available, planned, assigned, lost, unused, act_* (9 professioni) | Quantità di lavoro per alba, flusso o disponibilità secondo campo; somma/medie solo compatibili | Globale, 360; distribuzione recente e lavoro complessivo storico, dettaglio professionale non necessariamente permanente. |
| 171 `S.resourceMetrics.byRegion`: commestibile, foraggio, legname, medicinale × natural/max/regen/gathered/stored | natural/max/stored stati; regen/gathered flussi | Regionale, 360; selezionare metriche realmente utili, non usare stored come sinonimo di accessibile. |
| 173 `S.faunaMetrics.byRegion`: population, births, naturalDeaths, hungerDeaths, predationDeaths, hunted, migration | Stato, flussi, saldo migrazione con segno | Regionale per specie, 360, anche dati tecnici non conosciuti: preservare diagnostica necessaria e filtrare visibilità. |
| 187 registri causali | Flussi con causa e contesto, riconciliazione | Fonte operativa: non compattare senza verifica dei consumatori; derivare statistiche separate. |
| Infrastrutture e altri nuovi dati UI | Stati/capacità e flussi reali, rapporti con denominatore | Registrare soltanto dati approvati e osservabili, con territorio e copertura. Conteggio fisico da risolvere. |

**Architettura proposta A05:** livelli di granularità crescente per dati fondamentali, dettaglio recente, aggregati di periodi chiusi, nessuna cancellazione della serie dalle origini per le metriche designate. Conservare in ogni bucket chiave metrica, ambito, intervallo assoluto disgiunto, copertura e numero di osservazioni; per stati primo/ultimo/min/max e somma/numero se necessaria la media; flussi somma; rapporti componenti e denominatore; saldi con segno. Consolidare solo periodi chiusi, con fusione associativa e identificatori stabili. Intervallo senza copertura = assente. Non promettere dettaglio perduto dopo la compattazione. Non ricostruire periodi inesistenti. Non usare il calendario visuale per l'identità temporale.

Compattazione, cattura e cursori nel medesimo candidato/commit SAVE-01; evitare commit paralleli e doppi conteggi quando il tick o il retry si ripete. Eventi di comando fuori alba richiedono cattura causale idempotente. Il normalizzatore deve riconoscere il nuovo schema senza troncare gli aggregati. Testare confini, periodi incompleti, migrazione, giorno senza dati, riapertura, arresto durante commit, retry e parità aggregati. Le durate dei livelli e le soglie di peso non sono fissate: misurare partite lunghe, più regioni, specie e lotti; rilevare dimensione serializzata per sezione, tempi di render/commit e crescita. Non usare come budget definitivo i numeri illustrativi dei prototipi o vecchie misure.

### 6. Grafica e accessibilità

Riutilizzare i token CSS esistenti, razionalizzarli in un sistema condiviso senza aggiungere dipendenze esterne; font di sistema e serif già presenti. Mantenere distinte shell esterna e gioco, e le superfici Atlante/DEV. Valori della specifica cromatica verificati aritmeticamente per coppie foreground/background (rapporto WCAG, non test del DOM):

| Testo | #192C2B | #263B37 | #40514A |
|---|---:|---:|---:|
| #EAE1CA | 11,22 | 9,14 | 6,46 |
| #AEBDB0 | 7,45 | 6,07 | 4,29 |
| #C6AD7C | 6,73 | 5,48 | 3,88 |
| #859E77 | 4,98 | 4,06 | 2,87 |
| #BD8056 | 4,45 | 3,62 | 2,56 |
| #B66A60 | 3,63 | 2,96 | 2,09 |

Usare testo principale su superfici problematiche, colori semantici come accento con icona/testo e focus leggibile; non dichiarare l'intera UI conforme. Non cambiare arbitrariamente la palette approvata. Testare hover, focus, stato disabled, testi lunghi, overflow, pannelli indipendenti, zoom e tastiera. Preferenze di layout fuori dallo stato della simulazione (modello analogo a 01-script); stato di percorso/espansione temporaneo distinto. Nessuna nuova preferenza permanente oltre quelle approvate. Verificare 1280×720, 1366×768, 1920×1080 e dimensioni maggiori come casi di collaudo, non come certificazione già ottenuta. Catalogo tecnico di componenti proposto in documentazione, non nuova funzione Atlante. Scansione delle risorse: font di sistema/Georgia; nei sorgenti risultano riferimenti SVG xmlns, immagini data URI incorporate. Non è stato reperito un dossier di licenza per tutti gli asset storici; non certificare la titolarità, non aggiungere asset o font esterni senza verifica.

### 7. Regole per attuazione, dipendenze e pacchetti

Le seguenti suddivisioni sono proposte tecniche, non decisioni progettuali sostitutive. Ordine consigliato:

| Pacchetto | Perimetro e prerequisiti | Gate prima del successivo |
|---|---|---|
| P01 Fondazioni informative e sicurezza | E/F trasversali, D09/D11: letture pure, router, pause e gate comandi, contenitori, layout e token; mappare tutte le mutazioni e i lettori prima di modifica | Invarianza stato su consultazione, pause sovrapposte, evento nascosto e ripristinato, nessun bypass; regressioni SAVE/dispatcher. |
| P02 Contratti dei dati e registrazioni | C/A/B/D: fonti uniche, ambito, registro causale, cattura osservativa, fondazione schema A05, identità episodi. Dipende da P01, risolve prima le lacune di conteggio | Parità simulazione e registri, test aggregazione, idempotenza, dati mancanti, peso. |
| P03 Infrastrutture e manutenzione | B05–B10 e C06/A09: adattare direttive collettive, mantenere organico, preservare usura/smontaggio/migrazione; P02 e approvazione dei punti operativi aperti | Bilanci materiali/lavoro, zero/inattività, eredità, danno/riparazione e migrazione; no microgestione. |
| P04 Comunità e risorse | C, E e B informative: schermate, segnali, collegamenti e sintesi territoriali. Dipende da P01/P02/P03 per dati infrastrutturali | Consumo distinto da scorta, coerenza generale/locale, assenza spoiler, dati mancanti espliciti, UI manuale. |
| P05 Memorie, avvisi e decisioni | D: separazione recente/archivio/segnali/pending, classificazione 99 eventi, raggruppamenti, ricerca, riconoscimento; riuso P01/P02 e fonti P04 | TD01–TD12, effetto/attivazione invariati, riconoscimento e persistenza, nessuna doppia notifica. |
| P06 Statistiche, uniformazione e chiusura | A + rifiniture F/E: rappresentazioni essenziali, filtri e periodi, composizione, storici multilivello già fondati in P02; integrare P03–P05 | TA01–TA12, TF01–TF06, controlli incrociati e manuali; regressione canonica obbligatoria sul candidato finale prima di promozione. |

P01 è il primo pacchetto consigliato perché rende affidabile ogni superficie successiva e non richiede ancora scelte sul bilanciamento delle infrastrutture. Non aprire un ramo implementativo o una PR finché il piano non sia approvato. I pacchetti possono essere raffinati dopo chiusura del censimento statico; non fissano nuove tecnologie o quantità.

### 8. Punti aperti e proposte da sottoporre a conferma quando necessario

- Q01: semantica di numero fisico strutture/lotto, inclusi smontaggi, perdite e conversioni. Necessaria soluzione osservativa, non nuova microgestione. Se per soddisfare A09 servisse cambiare il modello di gioco, fermarsi e sottoporla all'utente.
- Q02: B08 manutenzione automatica, precedenza predefinita e compatibilità di valori 0–4 con eredità. Proposta: riutilizzare Costruzione, budget, `EconomicVBA.weight` ove applicabile e condizioni esistenti; definire esplicitamente il significato di zero e la precedenza con test. Non stabilire ora quote o pesi nuovi; l'effetto sul bilanciamento va valutato e approvato se sostanziale.
- Q03: E11/D09, perimetro della pausa nel drawer territoriale e nelle transizioni ibride. Definire nel rispetto della specifica, senza disattivare la consultazione protetta. Chiarire differenza tra X, annullamento, conferma, sospensione prova e uscita dalla schermata.
- Q04: criterio di selezione archivio fondamentale ed eccezioni contestuali. La classificazione allegata è proposta iniziale, non modifica a `delivery` e non criterio definitivo per ogni esito.
- Q05: soglie di conservazione, periodi, dimensioni e prestazioni da misurare; non inventare parametri.
- Q06: censimento esaustivo di accessi mutanti, lettori delle metriche, cause e messaggi diretti, modalità DEV, sorgenti incorporati e licenze. Necessario prima della dichiarazione di audit conclusivo.

### 9. Collaudi e criteri trasversali

La matrice allegata associa tutti i 66 ID a un test di accettazione. TE/TC/TB sono identificativi proposti in questo audit; TD/TA/TF corrispondono agli identificativi canonici (consultare il testo originale per i vincoli integrali). Integrare controlli mirati nel registro TEST-01 osservativo, senza abilitare esclusioni automatiche. Usare il confronto semantico su stato e side effect, non solo screenshot. Le verifiche manuali si concentrano su usabilità, leggibilità, navigazione, coerenza narrativa e scenario reale. Non ripetere tutte le sperimentazioni già certificate per ogni ritocco grafico; mantenere regressione finale obbligatoria.

Famiglie esistenti da associare, in base alle modifiche: `fase5.test_save01c26_paths`, `fase5.test_save01c26_indexeddb`, `fase5.test_save01c26_recovery`, `fase5.test_save01c24b_contract`, `fase5.test_save01c24b_migration`, `fase5.test_save01c25a_contract`, `fase5.test_save01c25a_restore`, `fase5.test_save01c25b_contract`, `fase5.test_save01c25b_browser`, `fase5.test_save01c23b_time`, `fase5.test_save01c23a_async`, `fase5.test_save01c23c_dev`, `fase5.test_dispatcher_async`, `fase5.test_operation_gate`, `fase5.test_operation_gate_browser`, `fase5.test_dev_avanzamento_ordinario_ui`, `fase5.test_dev_ripari_interfaccia`, `fase5.test_territorio_regressioni`, `fase5.test_migrazione01_trasferimenti`, `fase5.test_ricerca03_progressiva`, `fase5.test_ricerca03_efg_p2`, `fase5.test_contratti_motori`, `fase5.test_integrazione_quattro_motori`, `reference.build_strict`, `fase5.test_integrita`, `fase5.audit_dipendenze`. Verifica locale: 25 ID di questa lista sono presenti nel registro corrente; `reference.build_strict` è un controllo di build riportato nell’evidenza di regressione, non un ID autonomo del registro. Il registro conta 133 entry, 58 workflow e 1 controllo generato; tutte le 133 entry hanno `selection_eligible=false`. Nessuna esclusione automatica.

Criteri bloccanti: nessun comando mutante durante lettura protetta; nessuna duplicazione di effetti, consumi o contatori; nessun dato sconosciuto anticipato; nessun doppio conteggio; nessuna perdita di stato territoriale; nessun indebolimento di retry/claim/commit; offline e modalità indipendenti; build strict e regressione finale interamente positiva. I test qui definiti non sono ancora eseguiti. Per ogni nuovo test, registrare fixture, aspettative, livello, dipendenze ed evidenza reale.

### 10. Stato di chiusura dell'audit

**Acquisizione completa; audit statico consolidato per approvazione del piano, con condizioni di avvio esplicite.** Sono stati verificati i 282 frammenti, gli 8 sorgenti incorporati, il catalogo dei 99 eventi e le 66 decisioni. Eseguita la scansione sintattica trasversale delle tre superfici, il censimento dei siti di comunicazione, dei riferimenti di stato e dei listener. La ricomposizione in memoria è identica alla release ufficiale e al dist nello ZIP. La prova Chromium sull'HTML ufficiale con file:// ha restituito `net::ERR_BLOCKED_BY_ADMINISTRATOR`; nessuna misura dinamica inventata. Nessun risultato runtime, suite funzionale, prova di quota, collaudo desktop o certificazione L1 di UI-01 è dichiarato superato. Lo ZIP non contiene una cartella .git utilizzabile per confronti di commit: la corrispondenza è supportata da commento dell'archivio, hash blob dei cinque documenti già acquisiti e hash release ufficiale. La precedente verifica GitHub del diff (soli tre documenti) rimane valida per il riferimento fissato.

Q06 è chiuso per acquisizione e indicizzazione statica dei sorgenti; non per dimostrazione di assenza di mutazioni dinamiche o compatibilità runtime. Le verifiche browser/performance sono gate tecnici della futura candidata, non nuova progettazione. Q01/Q02 sono le uniche questioni che possono richiedere un cambiamento operativo sostanziale: non risolverle implicitamente. Vedere piano consolidato.

### 11. Documenti da proporre su GitHub dopo approvazione

- `docs/audit/UI-01-AUDIT-TECNICO.md`: rapporto consolidato, inclusi riferimenti e verifiche residue chiuse.
- `docs/audit/UI-01-MATRICE-66.md`: matrice con 66 decisioni e 13 campi, aggiornata con evidenze complete.
- `docs/audit/UI-01-INVENTARIO-EVENTI.md`: 99 eventi e censimento dei messaggi diretti.
- `docs/specifiche/UI-01-PIANO-IMPLEMENTATIVO.md`: pacchetti e gate approvati, nessuna sostituzione delle decisioni originali.
- Aggiornare ROADMAP, ISTRUZIONI_IA e STATO_PROGETTO soltanto per riflettere lo stato effettivo dopo approvazione; registro test e documenti tecnici aggiornati durante l'attuazione, non ora. Nomi e cartelle sono proposte da allineare alla struttura effettiva del repository.

Allegati: `UI-01_MATRICE_66_CONSOLIDATA.md`, `UI-01_INVENTARIO_EVENTI_CONSOLIDATO.md`, `UI-01_PIANO_E_COLLAUDI.md`, evidenze statiche JSON e script di audit. I nomi di pubblicazione su GitHub restano proposti; non è stato effettuato alcun commit.

### 12. Esiti aggiuntivi del censimento locale

| Controllo | Evidenza |
|---|---|
| Archivio ZIP | 1.266 voci (file e directory), CRC verificato, commento commit esatto |
| Build | 282 parti univoche; 8 dipendenze incorporate; byte release e SHA-256 identici |
| Audit canonico `tools/audit_dipendenze.py` | PASS: 11 script sintatticamente validi; 1.755 relazioni lessicali indicative |
| Analisi AST (TypeScript, solo parser e risoluzione nominale) | 3 superfici, 11 script non JSON, nessuna diagnostica sintattica; 1.212 coppie fra file con simboli risolti: 1.146 Gioco, 56 Atlante, 10 shell |
| Comunicazioni | 302 siti: 58 note, 9 unshift, 138 announce, altri wrapper/trasformazioni/presentazioni |
| Percorsi comandi | 284 chiamate a listener o coordinatori selezionati (non 284 comandi unici) |
| Stato selezionato | 495 riferimenti, inclusi letture/scritture/mutatori, 156 chiamate dinamiche indicative |
| Browser | Bloccato da politica ambiente prima del caricamento; nessuna misura effettiva di bytes salvataggio, render o commit |

Gli archi AST e quelli lessicali non vanno sommati. Il primo separa i contesti shell/Gioco/Atlante e risolve i simboli disponibili nello scope; il secondo rileva relazioni testuali e può includere falsi positivi, anche fra ambienti diversi. Gli allegati JSON preservano coppie e simboli per ricerca inversa (provider → consumatori). Restano fuori risoluzione certa le chiamate calcolate, bridge cross-frame, stringhe di template e alias dinamici. I 284 siti includono callback UI non mutanti e chiamate a gate; non sono l’elenco certificato di tutte le scritture.

**Ulteriori punti verificati:**

- 056 `StoragePressureHistory` non è un grafico: conserva 30 albe e `needObserved` usa i dati delle ultime 15; 133:67 legge l’evidenza per condizioni dei depositi. Escludere questo buffer dalla compattazione A05; stesso principio per tentativi, conoscenze, ledger, scorte e contatori di sblocco.
- 189:105–119 crea un contesto isolato, lavora su candidata privata e pubblica `S` solo dopo `commitAsync` riuscito. 189:207–215 mostra che la cattura globale avviene a valle di eventi e conseguenze differite; 189:141/175 catturano alcune metriche regionali prima della conclusione dell’alba. Per UI-01 rendere esplicita la fase osservata, senza riordinare motori o cambiare effetti. Le inizializzazioni 189:518/593/627 sono altre chiamate a `MetricsEngine.capture`; lo schema deve distinguere campione iniziale e consuntivo, evitare duplicazione alla stessa alba.
- 081:112 `lastFoodMeal` è sovrascrivibile da altri prelievi (087:274 usa `consume` per gli animali). Non basta aggiungere la categoria a `lastFoodMeal` e leggerla a fine giornata: osservare il prelievo umano nel contesto corretto, mantenendo rischio e quantità del motore; separare prova, animali, trasferimento e pasto.
- 165:79 e 163 applicano indipendentemente il tetto 180; `renderRight` usa uguaglianza del tipo. `avviso` singolare e `successo` sono effettivamente emessi. UI-01 deve unificare destinazione semantica, non riscrivere gli effetti.
- 048:4–32 capacità domestica massima tra alternativa base e deposito costruito, non somma; `lastStorage` in 087:305 distingue protezione di cibo/foraggio, non misura l’occupazione fisica.
- 167:97: la precedenza `||` e `?:` fa sì che un `triggerSource` truthy entri nel primo ramo e venga ricondotto a `community.signal.food-shortage`. È evidenza sintattica, non test del caso in partita. In P01 separare l’identità esplicita del segnale da fallback legacy; testare che l’evento per salute/morale/altro non venga filtrato con le condizioni alimentari.
- 163:748–765 `OrdinaryCommands.run` e `listen` usano operazione protetta e candidata, ma non hanno una guardia universale `S.pending`. Non affidare D09 alla sola disabilitazione DOM. La decisione vera, eventuale presa visione obbligatoria e recovery hanno autorizzazioni distinte.
- 178/184 conservano ageManifest per viaggi: usare il censimento e non sommare gruppi già arrivati, né convertire perdite previste in decessi effettivi.

**Prestazioni / SAVE-01:** `indexeddb-backend.js` 145–176 scrive current, previous e metadata in transazione; solo `oncomplete` conferma. La crescita del payload grava su entrambe le snapshot, copia/clonazione e serializzazione; non si può dedurre un limite dalla quota teorica. Misurare baseline identica e candidata con lo stesso seed e condizioni, byte UTF-8 del payload e chiavi (non lunghezza JS), tempo JSON/clone/commit e render, campioni a partita breve e lunga, più territori/viaggi e molte registrazioni; percentili e crescita per alba, scenario ripetibile, costo separato dell’archivio e storico. Nessun budget numerico arbitrario. Non accedere direttamente a IndexedDB dai nuovi renderer; cache ricostruibili, non nuove copie persistenti. Il controllo file:// fallito è un blocco ambientale: usare il workflow già autorizzato nel futuro collaudo, non aggirare policy locali.
