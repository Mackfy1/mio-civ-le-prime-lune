# Matrice delle dipendenze — 43 contratti nativi censiti

**Stato: COPERTURA DOCUMENTALE/STATICA 43/43, VERIFICA RUNTIME NON ESEGUITA.** Fonte: baseline fissata al commit `e56ade937a42655a6e1d3673a199cedad708067f`, descritta in [SNAPSHOT_FONTI_ORIGINALI.md](SNAPSHOT_FONTI_ORIGINALI.md). La matrice NON è prova di equivalenza e NON autorizza cancellazioni dal Gioco.

Questa matrice distingue **chi decide di generare un fatto**, **chi scrive lo stato** e **chi lo presenta**. Si basa sul tracciamento dei sorgenti e rimanda a una scheda per contratto.

| Contratto originale (scheda) | Owner meccanico / presentazione | Input verificati | Effetti o solo presentazione | Legame e cautela |
|---|---|---|---|---|
| [`prima-voce`](eventi/prima-voce.md) | SocialEngine | giorno, formative.institution, ExperienceEngine.work | social.institution, philosophy.authority / score, memoria, pending successore | criteri-guide immediato |
| [`primo-patto`](eventi/primo-patto.md) | SocialEngine / FoodDistributionEngine / WorkCustom | religion, esperienza fame/caccia/specie sacra | firstPact, customs e opzionale foodCustom oppure caccia locale | primo-boccone se foodCustom non già decided |
| [`uno-molti`](eventi/uno-molti.md) | SocialEngine / FoodDistributionEngine | firstPact, lavoro e scarsità osservati | collectiveChoice.effect garanzia o priorità cacciatori, filosofia | non crea cibo; usa coorti sesso/età |
| [`predatore-caccia`](eventi/predatore-caccia.md) | PredatorIncidentEngine / HealthEngine | fauna reale e lavoro caccia svolto | come predatore-campo con interruption caccia | non attivabile senza caccia reale |
| [`sped-sentiero`](eventi/sped-sentiero.md) | ExpeditionEngine / DangerEngine | esplorabilità terreno, riskPressure | e.delay, ferite/decessi, observations percorsi/pericoli | in ritorno terza opzione cambia testo ed effetto |
| [`un-animale-nei-dintorni`](eventi/un-animale-nei-dintorni.md) | PredatorIncidentEngine | RNG e avvistamento innocuo di predatore vero | faunaKnowledge, log incontro, cronaca | nessuna ferita o scelta |
| [`la-vita-segue-il-suo-corso`](eventi/la-vita-segue-il-suo-corso.md) | tick / note | S.day % 28, popolazione totale | sola cronaca, nessun effetto demografico | popolazione stimata dal vero S |
| [`prelievo-scorte-spedizione`](eventi/prelievo-scorte-spedizione.md) | StockEngine / UI spedizioni | richiesta esplicita e deficit, protectedFood reale | releaseExact riduce protectedFood, cronaca | policy e food totale invariati |
| [`rimedi-insufficienti`](eventi/rimedi-insufficienti.md) | CommunitySignals / HealthEngine | ferite effettive, bisogno medicine vs scorte campo | solo segnale critico/attenzione, nessuna cura diretta | senza carestie sanitarie simulate |
| [`morale-fragile`](eventi/morale-fragile.md) | CommunitySignals / CivEngine | morale reale, fame e decessi ultima alba | solo segnale e descrizione fattori | non crea una ribellione |
| [`spedizione-richiede-attenzione`](eventi/spedizione-richiede-attenzione.md) | CommunitySignals / ExpeditionEngine | feriti, giorni fame, food/need dei superstiti | solo segnale critico/attenzione | non modifica la spedizione |
| [`avvicinarsi-dell-inverno-v1-42`](eventi/avvicinarsi-dell-inverno-v1-42.md) | SeasonalPlanning / StockEngine | giorni al freddo, scorte accessibili, razioni | segnale preventivo senza predizione della produzione | stagione indice 3, soglia configurabile |
| [`fame-cibo-disponibile-ma-protetto`](eventi/fame-cibo-disponibile-ma-protetto.md) | CommunitySignals / StockEngine | c.last.stockRestricted, protectedFood>0, fame | segnale e distinta nota periodica del tick | nessun prelievo automatico |
| [`sped-acqua`](eventi/sped-acqua.md) | ExpeditionEngine / FishingEngine | livello acqua della regione, riskPressure | e.delay, ferite/decessi, obs acqua, requestReturn | in ritorno opzione prudenza |
| [`sped-orientamento`](eventi/sped-orientamento.md) | ExpeditionEngine / SkillsEngine | conoscenza percorsi, esplorabilità, riskPressure | e.delay o expeditionLoss, observations percorsi | navigazione dipende da stato reale |
| [`sped-fauna`](eventi/sped-fauna.md) | ExpeditionEngine / FaunaEngine | fauna aggressiva presente, conoscenza specie | predatorEncounters, e.delay/loss, observations fauna/pericoli | specie non riconosciuta non nominata come certa |
| [`peso-riforma`](eventi/peso-riforma.md) | SocialEngine + proprietari dei patti | traditionContext e stato attuale del patto | traditionChoice e riforma autorizzata di foodCustom, collectiveChoice, WorkCustom, stockPolicy o caccia locale | secondo passaggio del Peso; no doppie riforme |
| [`sped-isolamento`](eventi/sped-isolamento.md) | ExpeditionEngine / ForagingEngine | provviste residue, durata e componente isolamento | ritardi, ricerca di cibo differita, perdite o carico abbandonato | foragingSession con risorse reali |
| [`predatore-campo`](eventi/predatore-campo.md) | PredatorIncidentEngine / HealthEngine | fauna predatrice reale, densità e aggressività | ferita/morte reale, morale, interruption lavoro; memoria incontro | riparo / uscite / respingere |
| [`predatore-raccolta`](eventi/predatore-raccolta.md) | PredatorIncidentEngine / HealthEngine | fauna reale e lavoro raccolta svolto | come predatore-campo con interruption raccolta | non attivabile senza raccolta reale |
| [`memoria-scorte`](eventi/memoria-scorte.md) | StockEngine / SocialEngine | stockTradition.originDone, giorno, popolazione | S.policy, stockTradition, social.memory/customs, feed; mostra Politiche | prioritaria rispetto a Prima Voce |
| [`oltre-visibile`](eventi/oltre-visibile.md) | SocialEngine / FaunaEngine / ExperienceEngine | fauna conosciuta, caccia, clima/territorio; sorteggio ponderato | social.beliefs, religiousOrigin, formative.religion, cronaca | Primo Patto dopo 35 albe |
| [`primo-boccone`](eventi/primo-boccone.md) | FoodDistributionEngine / DemographyV119 | firstPact, formative.customs, scarcityDays | foodCustom.rule, social.customs; distribuzione futura per 6 fasce | salta se Primo Patto ha già deciso il diritto |
| [`confini`](eventi/confini.md) | SocialEngine / ExperienceEngine | viaggi, migrazioni, regioni effettivamente conosciute | foreignChoice, apertura culturale, memoria | non genera altre tribù |
| [`via-forza`](eventi/via-forza.md) | SocialEngine / ExperienceEngine | predatori, feriti, perdite e controversie reali | forceChoice, orientamento culturale e memoria | non modifica rischi fauna o eserciti |
| [`peso-scelta`](eventi/peso-scelta.md) | SocialEngine / WorkCustom / StockEngine | tradizioni realmente in vigore, scarcityDays, pesi | traditionFocus (solo argomento), pending riforma | numero di candidati dinamico può superare choiceIds slot |
| [`criteri-guide`](eventi/criteri-guide.md) | SocialEngine / SkillsEngine | social.institution.id, foundation.criteria | social.institution.selection, philosophyScores, learningFactor; SkillsEngine usa il valore nei giorni futuri | 4 varianti di istituzione × 4 scelte |
| [`campo-abbandonato`](eventi/campo-abbandonato.md) | Return decision / MigrationEngine | gruppo tornato a campo vuoto, route, ageManifest, provviste | ripopolare origine oppure S.migrations forzata, tools, observations | 1 o 2 opzioni secondo route |
| [`origine-esploratori`](origini/origine-esploratori.md) | OriginEngine / ExpeditionEngine | world.seed, dangerous neighb., route, pop/cibo | spedizione reale di 2 adulti al prologo (se possibile) | fase di generazione distinta dal modal |
| [`origine-mandrie`](origini/origine-mandrie.md) | OriginEngine / WorldGen / FaunaEngine | fauna iniziale eleggibile, clima, RNG seed | spostamento fauna iniziale prima di baseState | nessuna migrazione duplicata all'apertura |
| [`origine-nuove-terre`](origini/origine-nuove-terre.md) | OriginEngine / WorldGen | origine scelta/fallback, mondo procedurale o Excel | cronaca e memoria prologo; nessun bonus materiale | anche fallback su esploratori impraticabili |
| [`origine-oltre-orizzonte`](origini/origine-oltre-orizzonte.md) | OriginEngine | opzione procedurale, mondo e bioma | cronaca, memoria e prologo | nessuna regione scoperta automaticamente |
| [`tutorial-lavoro`](tutorial/tutorial-lavoro.md) | WorkTutorial / WorkCustom / WorkCohorts | tutorials.work, priorità e fauna conosciuta | select scrive direttive reali, observe chiama advance(1), finish flag | sei passi + schermata risultati |
| [`condizioni-avverse`](eventi/condizioni-avverse.md) | ExpeditionEngine | pressione di rischio e clima stagionale | ritardo +1, osservazione pericoli; log | evento automatico senza scelta |
| [`tracce-nel-territorio`](eventi/tracce-nel-territorio.md) | ExpeditionEngine / FaunaKnowledgeV138 | fase search e fauna sconosciuta realmente presente | osservazione fauna in e.eventObservations | conoscenza comunicata solo al ritorno |
| [`materiali-superficiali-osservati`](eventi/materiali-superficiali-osservati.md) | ExpeditionEngine / WorldGen | fase search, materiale terreno > .25 | osservazione materiali in e.eventObservations | nessuna nuova scorta materiale |
| [`resoconto-spedizione`](eventi/resoconto-spedizione.md) | ExpeditionReports UI / ExpeditionEngine | report, log, superstiti, conoscenze | finestra di report, nessun effetto addizionale alle scoperte | senza superstiti nessun testimone |
| [`la-fame-si-avvicina`](eventi/la-fame-si-avvicina.md) | CommunitySignals / tick | rapporto available/need, rationShortfall e severe | segnali e nota ogni 12 albe quando severe | non sblocca lavori vietati |
| [`il-cambio-di-stagione`](eventi/il-cambio-di-stagione.md) | SeasonalPlanning / tick | S.day, history metrica, season() | headline dinamico e cronaca inizio stagione | nessuna previsione di produzione |
| [`situazioni-correnti-v1-41`](eventi/situazioni-correnti-v1-41.md) | CommunitySignals / NativeSlots | food, health, morale, spedizioni, hunt, stagioni | aggregazione e patch di presentazione; nessun effetto | binding patch comune dopo quelle specifiche |
| [`arrivi-ritorni-trasferimenti`](eventi/arrivi-ritorni-trasferimenti.md) | MigrationEngine / CivEngine | route, manifest età e salute, carico | delibera trasferimento, consegna persone/scorte, cronaca | rientro portatori se campo abbandonato |
| [`prede-non-trovate`](eventi/prede-non-trovate.md) | HuntingWatch / FaunaKnowledgeV138 | specie selezionata e nota, caccia effettiva, catture | missed, notified, avviso e segnale diagnostico | nessuna disattivazione priorità |
| [`prede-tornate`](eventi/prede-tornate.md) | HuntingWatch | notified precedente e cattura effettiva | reset huntWatch specie, cronaca ripresa | non crea una preda |

## Catena delle decisioni formative

`stock-first-memory` (precedenza) → `first-voice` → `institution-selection` (subito) → `beyond-visible` → `first-pact` → eventualmente `food-rights` (soltanto con foodCustom.decided=false) → `one-and-many` → `beyond-our-borders` → `the-way-of-force` → eventualmente `tradition-focus` (solo con più candidati attivi) → `weight-of-traditions`. Ogni tratto ha le condizioni cronologiche, i flag formative, i controlli di popolazione e le precedenze precisi nelle schede, **non** è una sequenza automatica sempre eseguita tutta.

## Proprietari trasversali NON da cancellare

- **Stato / coorti / salute:** baseState, normalizeSave, DemographyV119, DemographySex, HealthEngine, CivEngine.receivePeople/takePeople.
- **Lavoro e cibo:** WorkCustom/WorkCohorts, SkillsEngine, StockEngine, FoodDistributionEngine incl. hunterPlan, NutritionCohorts. Le decisioni sociali configurano questi motori: non li sostituiscono.
- **Esplorazioni e ambiente:** WorldGen, OriginEngine, ExperienceEngine, RiskPressureEngine, DangerEngine, FaunaEngine, FaunaKnowledgeV138, Spedizioni, MigrationEngine, HuntingWatch. I log e le osservazioni non diventano automaticamente conoscenze comunitarie.
- **Presentazione/adapter/compatibilità:** NativeSlotRegistry, NativeSlots, NativeNarratives, UnifiedEvents, UnifiedEventDispatcher, EventAdapter, scheduler del Laboratorio (record `laboratorio-fuoco` separato), cronaca S.feed e save/load.
- **Emissioni fuori catalogo:** il censimento 43/43 è degli ID in NativeSlotRegistry e `unifiedCatalogData.json` di tipo `native-presentation`; le ulteriori note() vanno classificate separatamente in [RICOGNIZIONE_EXTRA_CATALOGO.md](RICOGNIZIONE_EXTRA_CATALOGO.md).

## Anomalie documentate / rischi da testare

1. `peso-scelta`: fino a 15 candidati nel runtime contro quattro choiceIds storici e traduzioni per indice.
2. `campo-abbandonato`: una o due opzioni in funzione del percorso, contro registro storico statico a due.
3. `memoria-scorte`: parametri di durata riserva modificabili, testi originali del tutorial con valori predefiniti fissi.
4. `peso-riforma`: un esito narrativo con `${...}` letterale, non interpolato, nel ramo policy globale.
5. Gli eventi automatici e le cronache non sono decisioni e non richiedono un pending; duplicare un handler su un record dichiarativo danneggerebbe la partita.
6. Il dispatcher blocca doppio invio della stessa pending con WeakMap, ma non certifica ripetibilità dopo crash o interazioni tra schede.

**Test realmente eseguiti:** censimento e ispezione statica, confronto degli ID, verifica dei file collegati; non test funzionali sulla partita. Vedere [REGISTRO_TEST_EQUIVALENZA.md](REGISTRO_TEST_EQUIVALENZA.md).
