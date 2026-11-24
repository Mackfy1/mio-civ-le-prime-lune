# Audit mirato — catalogo canonico completo e acquisizione tecnologie edilizie

**24 novembre 2026** · Base eseguibile ispezionata `346b45545982d5d7ab1856f22a850fc53fc66045` · PR #92 in bozza  
**Esito:** verifica dichiarativa delle **95 definizioni evento** e delle **71 tecnologie** del progetto canonico realmente incorporato. Non è stato modificato il codice di gioco, né si è eseguita una simulazione naturale end-to-end.

## Fonte di verità utilizzata

`ModularizzazioneFase5/src/02-script.htmlpart` contiene `<script id="canonicalInitialProject">...`; JSON `miociv-atlas-html-project/1.0` con `catalog.events` (95 eventi) e `technologies.technologies` (71 schede). `ModularizzazioneFase5/src/gioco/005-part.jsfrag` ospita il segnaposto `__MIOCIV_CANONICAL_PROJECT_JSON__`; `UnifiedCatalog44.default()` in `151-unifiedcatalog44.jsfrag` legge `officialAtlasProjectData` e usa `project.catalog`. In questo audit sono quindi stati esaminati **gli eventi canonici**, non soltanto il sottoinsieme di `src/atlante/015-part.jsfrag` o `019-part.jsfrag`.

Altre fonti: `055-technologyengine.jsfrag`, `052-equipmentengine.jsfrag`, `051-constructiontechniqueengine.jsfrag`, `050-constructionplanningengine.jsfrag`, `048-dedicatedstorageengine.jsfrag`, `046-infrastructuretechniqueengine.jsfrag`, `087-civengine.jsfrag`, `058-technologyattemptengine.jsfrag`, `133-unifiedconditionbridge511.jsfrag`, `147-unifiedcatalogrules44.jsfrag`, `163-eventlab.jsfrag`, `176-tech_pie_colors.jsfrag`.

## 1. Matrice delle tecnologie edilizie: prerequisito, innesco, acquisizione, effetto

| Tecnologia ID | Prerequisiti dichiarati nelle schede | Stato Atlante | Innesco causale nel catalogo canonico | Effetto motoristico | Verdetto |
| --- | --- | --- | --- | --- | --- |
| `prime-abitazioni` | `riparo`, `legno` | **giocabile** | 4 eventi `prime-abitazioni-*`, due vie di `technology.experiment.unlock`, tre scelte di `technology.progress.gain`; prove Artigianato autorizzate e scoperta probabilistica `TechnologyEngine.finishDay` | `TechnologyEngine.known('prime-abitazioni')` rende costruibili le abitazioni rudimentali | **Percorso dichiarativo presente**; resta da provarne successo naturale |
| `ripari-durevoli` | `riparo`, `legno`, `fibre` | **giocabile** | 4 eventi `ripari-durevoli-*`: esperienza da 3 scelte, un `technology.experiment.unlock`; prove e scoperta probabilistica | Usura dei ripari ridotta, smontaggio/recupero più efficiente | **Percorso dichiarativo presente** |
| `depositi-dedicati` | `riparo`, `trasporto`, `fibre` | **in-attesa-eventi** (metadato non aggiornato) | 4 eventi decisionali `depositi-dedicati-*` che iniziano/rivedono prove e conducono a `technology.discover`; 2 risultati utili + prova dello spazio dedicato rialzato/coperto | `DedicatedStorageEngine.unlocked()` rende utilizzabile capacità di deposito e sblocca `stoccaggio` | **Percorso dichiarativo ora presente, sebbene scheda ancora indicata in attesa di eventi** |
| `costruzione-terra-cruda` | `prime-abitazioni` | **in-attesa-eventi** | Unico evento `scoperta-costruzione-terra-cruda` con condizione `known=true`, nessuna azione di acquisizione o unlock | `ConstructionTechniqueEngine.choose()` può scegliere `rawEarth` | **Innesco naturale assente nel catalogo** |
| `mattoni-crudi-standardizzati` | `costruzione-terra-cruda` | **in-attesa-eventi** | Unico evento `scoperta-mattoni-crudi-standardizzati`, solo notifica `known=true` | Tecnica `standardizedEarthBrick`, conversioni | **Innesco naturale assente** |
| `progettazione-edilizia` | `mattoni-crudi-standardizzati` | **in-attesa-eventi** | Unico evento `scoperta-progettazione-edilizia`, solo notifica `known=true` | `ConstructionPlanningEngine.apply()` riduce costi e lavoro | **Innesco naturale assente** |
| `muratura-pietra` | `prime-abitazioni`, `progettazione-edilizia` | **in-attesa-eventi** | Unico evento `scoperta-muratura-pietra`, solo notifica `known=true` | `ConstructionTechniqueEngine.choose()` può selezionare `stone` con pietra nota e risorse | **Innesco naturale assente** |

**Attenzione al significato di «in-attesa-eventi»:** `depositi-dedicati` presenta ormai eventi funzionali ma il metadato del catalogo tecnologico non è stato aggiornato. Questo è un disallineamento documentale, **non** dimostrazione di blocco del motore.

**Importante sui prerequisiti:** il campo `technologies.technologies[].prerequisites` esprime la dipendenza di **progettazione** nell'Atlante. `TechnologyEngine.definitions` e `TechnologyEngine.finishDay()` non attuano direttamente una scansione di questa lista. Quando si completeranno gli eventi, i prerequisiti dovranno essere tradotti in condizioni e rispettati dalle azioni, non considerati vincoli automaticamente applicati.

## 2. Condizioni effettive dei primi eventi edilizi

Tutti gli otto eventi iniziali `prime-abitazioni-*` e `ripari-durevoli-*` sono di tipo decisionale, monouso e con **8% di chance per alba ammissibile**, non 100%. Le condizioni usano esperienza documentata e ripari realmente esistenti. Sono **occasioni naturali**, non scorciatoie DEV.

**Prime abitazioni:**
- `prime-abitazioni-osservazione-ripari`: 30 capacità di ripari costruiti, 120 albe di occupazione, capacità ripari >=1; scelta `esaminare` aggiunge progresso 1 e apre esperimenti;
- `prime-abitazioni-riparo-instabile`: 20 costruiti, 60 albe di occupazione, capacità >=1; scelta `osservare` aggiunge progresso;
- `prime-abitazioni-giunture`: 40 costruiti, 6 lavoro ripari, capacità >=1; scelta `studiare` aggiunge progresso;
- `prime-abitazioni-prove`: 35 costruiti, 180 albe occupazione, capacità >=1; scelta `apertura` abilita esperimenti.

**Ripari durevoli:**
- `ripari-durevoli-vento`: 20 costruiti, 45 albe occupazione, capacità >=1; progresso;
- `ripari-durevoli-pioggia`: 25 costruiti, 90 albe occupazione, capacità >=1; progresso;
- `ripari-durevoli-trasporto`: 10 ripari smontati, 2 albe smontaggio; progresso;
- `ripari-durevoli-riuso`: 1 unità materiali recuperati, 3 albe recupero; abilita esperimento.

Le azioni esistono realmente nel catalogo. `UnifiedCatalogRules44` ammette gli ID per `technology.experiment.unlock` e `technology.progress.gain`; `EventLab` le applica; il motore sperimentale richiede autorizzazione, lavoro Artigianato reale, esperienza e probabilità di scoperta. Il controllo statico **non** equivale a eseguire la catena fino all'acquisizione.

## 3. Acquisizione «Depositi dedicati»

Nel catalogo canonico:
1. `depositi-dedicati-osservazione` («Provviste esposte») richiede esperienza Artigianato storica >=16 e recente >=3, almeno 40 albe pratica Artigianato; esperienza Costruzione >=10, 25 albe pratica Costruzione; >=30 albe autonomia alimentare, quota protetta <40%, tecnologia sconosciuta e nessun tentativo già avviato.
2. `depositi-dedicati-secondo-tentativo` offre nuove prove dopo revisione dell'esito precedente.
3. `depositi-dedicati-terzo-tentativo` permette `dedicated-raised-covered-space` dopo almeno 2 tentativi, senza evidenza confermata.
4. `TechnologyAttemptEngine.ensure` richiede >=2 risultati utili **e** almeno una prova utile `dedicated-raised-covered-space` per `confirmed`.
5. `depositi-dedicati-consolidamento` («Un luogo per le scorte») effettua `technology.discover`; `EventLab.consolidationBlock` impedisce adozioni prima della conferma e della revisione.
6. `TechnologyEngine.known('depositi-dedicati')` guida l'apparizione nelle direttive e l'uso della capacità in `DedicatedStorageEngine`.

Questa catena causale è presente. Resta un test naturale con scorte, attrezzature, popolazione, lavoro e materiali reali per certificare che tutte le soglie siano effettivamente raggiungibili.

## 4. Sei infrastrutture — corrispondenza con il catalogo

| Tipo interno | Gate nel Gioco | Stato |
| --- | --- | --- |
| `ripari` | Sempre ammessi | Disponibile dall'inizio |
| `abitazioni` | `TechnologyEngine.known('prime-abitazioni')` | Dipendenza valida da tecnologia con catena dichiarativa |
| `consolidate` | `S.unlocked.abitazioniConsolidate` | **Predisposto nel motore; tecnologia Atlante `abitazioni-consolidate` marcata `non-progettata`, nessun evento relativo nelle 95 definizioni** |
| `specializzate` | `S.unlocked.abitazioniSpecializzate` | **Predisposto; tecnologia `abitazioni-specializzate` `non-progettata`; nessun evento relativo** |
| `stoccaggio` | `TechnologyEngine.known('depositi-dedicati')` | Dipendenza valida, catena dichiarativa presente |
| `contenimento` | `S.unlocked.infrastrutture` | **Predisposto; nessun evento canonico individuato che assegni il flag** |

Non associare automaticamente `contenimento` a `aree-produttive-dedicate` o `granai`: sono schede diverse, e il loro significato tecnico deve essere progettato separatamente. **La semplice presenza di una tipologia nel motore non autorizza la scoperta anticipata.**

## 5. Errori interpretativi che l'audit evita

- Gli eventi `scoperta-*` per le quattro tecniche edilizie hanno `delivery:'discovery'`, `choices:[]`, condizione `civ.tecnologia_conosciuta=true`: sono una **notifica successiva**, non un evento che rende la tecnologia conosciuta.
- Le schede tecnologie `in-attesa-eventi` possono descrivere un lavoro progettuale pendente, mentre il runtime ha già ricette. Non attribuire lo status di giocabilità al solo motore.
- `UnifiedCatalogRules44` limita gli ID accettati da `technology.experiment.unlock` e `technology.progress.gain`; attualmente esclude `costruzione-terra-cruda`, `mattoni-crudi-standardizzati`, `progettazione-edilizia`, `muratura-pietra`. Non basta scrivere nuovi eventi: serve adeguare coerentemente contratto ed engine, senza bypassare la validazione.
- Il meccanismo probabilistico `TechnologyEngine.finishDay` **non** acquisisce tecnologie senza prova abilitata e lavoro registrato.
- In `ConstructionTechniqueEngine`, le tecniche `rawEarth`, `standardizedEarthBrick`, `stone` sono metodi delle abitazioni/depositi, **non tre edifici supplementari da aggiungere al menu**.
- L'assenza di un edificio dalla direttiva può dipendere da mancanza di scoperta, mentre la mancata attività lavorativa può dipendere da priorità professionale -, policy nuove opere -, gruppo -, edificio -, consuetudini, domanda o materiali. Sono problemi distinti.

## 6. Raccomandazioni ordinate e senza implementazione

**A. Completare percorsi tecnologici già previsti, senza nuove tecnologie:** progettare i quattro inneschi per terra cruda, mattoni, progettazione edilizia e muratura, partendo dai prerequisiti delle schede. Servono osservazioni/prove, condizioni ambientali credibili, consumi reali, possibilità di sperimentare anche con esito negativo, scoperta e notifica già esistente. Aggiornare whitelist del contratto solo per gli ID effettivamente implementati. Non acquisire per semplice decorrenza dell'alba né tramite «scoperta-*» retroattiva.

**B. Tenere separati tre tipi non progettati:** `abitazioni-consolidate`, `abitazioni-specializzate` e `contenimento` non devono essere resi automaticamente disponibili. Prima definire caratteristiche, prerequisiti e percorsi; progettare uno per volta solo quando richiesto.

**C. Allineare metadati:** `depositi-dedicati` nel catalogo tecnologico è ancora `in-attesa-eventi` nonostante la catena causale ora presente; aggiornarlo solo dopo collaudo naturale completo. Preservare la distinzione «catena presente» / «certificata in partita».

**D. Collaudare miratamente:** due campagne corte o fixture controllate per `prime-abitazioni` e `ripari-durevoli`; una prova naturale per `depositi-dedicati`; quando si implementeranno gli inneschi mancanti, prove reali su argilla/pietra e verifica di conversioni e salvaguardia dei costi. Non utilizzare sblocchi DEV per certificare raggiungibilità naturale.

## Conclusione

Su **sette** tecnologie edilizie esaminate nel dettaglio: **3** hanno una catena causale canonica identificata (`prime-abitazioni`, `ripari-durevoli`, `depositi-dedicati`), mentre **4** hanno soltanto effetti tecnologici e notifiche post-scoperta, senza innesco naturale nel catalogo canonico. Delle **sei** categorie di infrastrutture, tre sono disponibili o hanno un percorso tecnologico dichiarato (`ripari`, `abitazioni`, `stoccaggio`); tre (`consolidate`, `specializzate`, `contenimento`) sono ancora predisposizioni di motore senza catena canonica dimostrata.

**Nessuna correzione implementata.** PR #92 deve rimanere in bozza e `main` invariato.
