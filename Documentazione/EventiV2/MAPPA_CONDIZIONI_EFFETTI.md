# Mappa condizioni ed effetti — 43 contratti

**Stato:** CENSIMENTO DOCUMENTALE 43/43, NON CERTIFICAZIONE RUNTIME. Questa mappa separa decisioni, eventi automatici, avvisi e cronache, perché non ogni voce dell'Atlante applica una scelta.

## Famiglie di trigger e conseguenze

| Contratto | Condizione / origine del trigger | Risoluzione o dato presentato | Modifica diretta? |
|---|---|---|---|
| [`prima-voce`](eventi/prima-voce.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`primo-patto`](eventi/primo-patto.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`uno-molti`](eventi/uno-molti.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`predatore-caccia`](eventi/predatore-caccia.md) | PredatorIncidentEngine.tick su fauna reale, RNG e attività svolte | PredatorIncidentEngine.resolve → CivEngine/HealthEngine/ExperienceEngine, slowdown lavoro | Sì, solo tramite proprietario nativo |
| [`sped-sentiero`](eventi/sped-sentiero.md) | triggerExpeditionEvent su fase/regione/pressione/condizione e max 3 decisioni | applyExpeditionEventChoice → delay/return/ferite/osservazioni, senza comunicazione prematura | Sì, solo tramite proprietario nativo |
| [`un-animale-nei-dintorni`](eventi/un-animale-nei-dintorni.md) | motore note() al verificarsi del fatto osservato | solo note/feed su fatto già eseguito (salvo il proprietario originario) | Solo presentazione o feed del fatto |
| [`la-vita-segue-il-suo-corso`](eventi/la-vita-segue-il-suo-corso.md) | motore note() al verificarsi del fatto osservato | solo note/feed su fatto già eseguito (salvo il proprietario originario) | Solo presentazione o feed del fatto |
| [`prelievo-scorte-spedizione`](eventi/prelievo-scorte-spedizione.md) | motore note() al verificarsi del fatto osservato | solo note/feed su fatto già eseguito (salvo il proprietario originario) | Solo presentazione o feed del fatto |
| [`rimedi-insufficienti`](eventi/rimedi-insufficienti.md) | CommunitySignals.current / SeasonalPlanning.signal da misure attuali | presentazione del valore attuale; nessuna decisione | Solo presentazione o feed del fatto |
| [`morale-fragile`](eventi/morale-fragile.md) | CommunitySignals.current / SeasonalPlanning.signal da misure attuali | presentazione del valore attuale; nessuna decisione | Solo presentazione o feed del fatto |
| [`spedizione-richiede-attenzione`](eventi/spedizione-richiede-attenzione.md) | CommunitySignals.current / SeasonalPlanning.signal da misure attuali | presentazione del valore attuale; nessuna decisione | Solo presentazione o feed del fatto |
| [`avvicinarsi-dell-inverno-v1-42`](eventi/avvicinarsi-dell-inverno-v1-42.md) | CommunitySignals.current / SeasonalPlanning.signal da misure attuali | presentazione del valore attuale; nessuna decisione | Solo presentazione o feed del fatto |
| [`fame-cibo-disponibile-ma-protetto`](eventi/fame-cibo-disponibile-ma-protetto.md) | CommunitySignals.current / SeasonalPlanning.signal da misure attuali | presentazione del valore attuale; nessuna decisione | Solo presentazione o feed del fatto |
| [`sped-acqua`](eventi/sped-acqua.md) | triggerExpeditionEvent su fase/regione/pressione/condizione e max 3 decisioni | applyExpeditionEventChoice → delay/return/ferite/osservazioni, senza comunicazione prematura | Sì, solo tramite proprietario nativo |
| [`sped-orientamento`](eventi/sped-orientamento.md) | triggerExpeditionEvent su fase/regione/pressione/condizione e max 3 decisioni | applyExpeditionEventChoice → delay/return/ferite/osservazioni, senza comunicazione prematura | Sì, solo tramite proprietario nativo |
| [`sped-fauna`](eventi/sped-fauna.md) | triggerExpeditionEvent su fase/regione/pressione/condizione e max 3 decisioni | applyExpeditionEventChoice → delay/return/ferite/osservazioni, senza comunicazione prematura | Sì, solo tramite proprietario nativo |
| [`peso-riforma`](eventi/peso-riforma.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`sped-isolamento`](eventi/sped-isolamento.md) | triggerExpeditionEvent su fase/regione/pressione/condizione e max 3 decisioni | applyExpeditionEventChoice → delay/return/ferite/osservazioni, senza comunicazione prematura | Sì, solo tramite proprietario nativo |
| [`predatore-campo`](eventi/predatore-campo.md) | PredatorIncidentEngine.tick su fauna reale, RNG e attività svolte | PredatorIncidentEngine.resolve → CivEngine/HealthEngine/ExperienceEngine, slowdown lavoro | Sì, solo tramite proprietario nativo |
| [`predatore-raccolta`](eventi/predatore-raccolta.md) | PredatorIncidentEngine.tick su fauna reale, RNG e attività svolte | PredatorIncidentEngine.resolve → CivEngine/HealthEngine/ExperienceEngine, slowdown lavoro | Sì, solo tramite proprietario nativo |
| [`memoria-scorte`](eventi/memoria-scorte.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`oltre-visibile`](eventi/oltre-visibile.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`primo-boccone`](eventi/primo-boccone.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`confini`](eventi/confini.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`via-forza`](eventi/via-forza.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`peso-scelta`](eventi/peso-scelta.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`criteri-guide`](eventi/criteri-guide.md) | SocialEngine.tick con flags formative, giorno, precedenze e contesto osservato | SocialEngine.resolve → StockEngine/FoodDistributionEngine/adopt* e memory/feed | Sì, solo tramite proprietario nativo |
| [`campo-abbandonato`](eventi/campo-abbandonato.md) | gruppo reale ritorna a campo vuoto (queueAbandonedReturn) | resolveAbandonedReturn → ricostruire campo o migrazione con ageManifest | Sì, solo tramite proprietario nativo |
| [`origine-esploratori`](origini/origine-esploratori.md) | OriginEngine.assign al WorldGen e activate una sola volta; show prologo | OriginEngine.assign/activate → fauna iniziale o spedizione; cronaca e memoria | Sì, solo tramite proprietario nativo |
| [`origine-mandrie`](origini/origine-mandrie.md) | OriginEngine.assign al WorldGen e activate una sola volta; show prologo | OriginEngine.assign/activate → fauna iniziale o spedizione; cronaca e memoria | Sì, solo tramite proprietario nativo |
| [`origine-nuove-terre`](origini/origine-nuove-terre.md) | OriginEngine.assign al WorldGen e activate una sola volta; show prologo | OriginEngine.assign/activate → fauna iniziale o spedizione; cronaca e memoria | Sì, solo tramite proprietario nativo |
| [`origine-oltre-orizzonte`](origini/origine-oltre-orizzonte.md) | OriginEngine.assign al WorldGen e activate una sola volta; show prologo | OriginEngine.assign/activate → fauna iniziale o spedizione; cronaca e memoria | Sì, solo tramite proprietario nativo |
| [`tutorial-lavoro`](tutorial/tutorial-lavoro.md) | giorno iniziale, Origine vista e tutorial non seen; avvio anche UI | WorkTutorial.select/observe/finish → direttive e 1 alba reale facoltativa | Sì, solo tramite proprietario nativo |
| [`condizioni-avverse`](eventi/condizioni-avverse.md) | triggerExpeditionEvent su condizioni reali di fase/territorio (senza decisione) | resolveAutomaticExpeditionEvent → e.delay/e.eventObservations/e.log | Sì, solo tramite proprietario nativo |
| [`tracce-nel-territorio`](eventi/tracce-nel-territorio.md) | triggerExpeditionEvent su condizioni reali di fase/territorio (senza decisione) | resolveAutomaticExpeditionEvent → e.delay/e.eventObservations/e.log | Sì, solo tramite proprietario nativo |
| [`materiali-superficiali-osservati`](eventi/materiali-superficiali-osservati.md) | triggerExpeditionEvent su condizioni reali di fase/territorio (senza decisione) | resolveAutomaticExpeditionEvent → e.delay/e.eventObservations/e.log | Sì, solo tramite proprietario nativo |
| [`resoconto-spedizione`](eventi/resoconto-spedizione.md) | S.expeditionReports non vuoto e precedenze modal | modal basato su S.expeditionReports e dati storici, senza nuova simulazione | Solo presentazione o feed del fatto |
| [`la-fame-si-avvicina`](eventi/la-fame-si-avvicina.md) | CommunitySignals.food e cronaca tick ogni 12 giorni se severe | presentazione/nota feed, scorte e fame calcolate altrove | Solo presentazione o feed del fatto |
| [`il-cambio-di-stagione`](eventi/il-cambio-di-stagione.md) | S.day e stagione / giorno 1 della stagione per note() | headline/cronaca, nessuna nuova stagione prodotta dal testo | Solo presentazione o feed del fatto |
| [`situazioni-correnti-v1-41`](eventi/situazioni-correnti-v1-41.md) | aggregazione a ogni render di segnali reali | NativeSlots/UnifiedEvents.bulletin per le varie voci, senza mutazione | Solo presentazione o feed del fatto |
| [`arrivi-ritorni-trasferimenti`](eventi/arrivi-ritorni-trasferimenti.md) | confirm/deliver Migration/Transfer con route, manifest e giorno | movimenti reali di persone/cargo, cronaca soltanto dopo owner | Sì, solo tramite proprietario nativo |
| [`prede-non-trovate`](eventi/prede-non-trovate.md) | HuntingWatch.step quando missed raggiunge soglia dopo caccia vera | aggiorna r.huntWatch e note, mai priorità caccia | Sì, solo tramite proprietario nativo |
| [`prede-tornate`](eventi/prede-tornate.md) | HuntingWatch.step dopo cattura vera con notified pregresso | cancella huntWatch per la specie e note, non crea preda | Sì, solo tramite proprietario nativo |

## Invarianti globali

- Non cambiare gli effettivi owner `FoodDistributionEngine`, `NutritionCohorts`, `WorkCohorts`, `HealthEngine`, `SkillsEngine`, `WorldGen`, `OriginEngine`, `PredatorIncidentEngine`, `RiskPressureEngine`, `HuntingWatch`, `EventAdapter`, `NativeSlots`, `UnifiedEvents` e le routine di normalizzazione salvataggi per estrarre i testi.
- Le azioni native in 43 contratti sono eterogenee. Le 43 schede non devono essere trasformate in **43 copie** di motori esistenti.
- Conservare l'ID persistente del pending, gli indici/ID scelta e i rami fase/istituzione/numero di candidati. Un'azione può essere valida solo per regione, genere di risorsa e categoria.
- I test equivalenza devono confrontare vecchio Gioco (riferimento pin) e nuova architettura con **identico stato iniziale e stesso RNG**, inclusa documentazione delle eccezioni `Math.random` (contesto culturale) rispetto ai PRNG deterministici di spedizione/world.

## Limiti verificati staticamente

Eventi extra catalogo, varianti in salvataggi personalizzati e migrazioni fra versioni restano fuori dalla prova runtime. Consultare [MATRICE_DIPENDENZE.md](MATRICE_DIPENDENZE.md), [REGISTRO_TEST_EQUIVALENZA.md](REGISTRO_TEST_EQUIVALENZA.md) e [RICOGNIZIONE_EXTRA_CATALOGO.md](RICOGNIZIONE_EXTRA_CATALOGO.md). Nessuna prova funzionale è stata eseguita.
