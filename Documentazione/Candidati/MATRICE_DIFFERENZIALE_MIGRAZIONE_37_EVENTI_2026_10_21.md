# Matrice differenziale dei 37 eventi nativi da migrare

**Origine:** confronto su branch `feat/atlante-studio-ui-20261021` tra `Modularizzazione/src/atlante/dati/unifiedCatalogData.json`, `src/gioco/js/24-contratti-nativi.js`, `src/gioco/js/20-societa.js`, `src/gioco/js/27-laboratorio-eventi.js`, `src/condivisi/registro-universale.json` e `Documentazione/Candidati/RAPPORTO_ATLANTE_STUDIO_2026_10_21.md`.

## Perimetro verificato

- 45 eventi nel catalogo: 43 `native-presentation` e 2 `registry`.
- 26 contratti sono nell'elenco `NativeContracts53.approved`: tale elenco NON copre da solo tutti i 43 nativi. I restanti passano per altri contratti/slot o percorsi di presentazione da tracciare per ID.
- Protetti provvisori: `memoria-scorte`, `tutorial-lavoro`, `origine-esploratori`, `origine-mandrie`, `origine-nuove-terre`, `origine-oltre-orizzonte` (6).
- Da migrare: 37, censiti per ID nella tabella seguente.
- Infrastruttura riusabile: 125 parametri dichiarati, 22 operazioni; `decision` / `chronicle`, condizioni AND/OR piatte, `state.check` e sei condizioni specialistiche, chance/ricorrenza/cooldown, fino a 4 scelte/4 azioni, requisiti scelta, ledger, prerequisiti evento/scelta, esportazione e verifiche.
- Differimenti solo su morale e scorte, fino a 720 albe. La presenza dell'operazione non equivale a equivalenza con una risoluzione nativa.

## Confronto per gruppo — inventario esatto

| Gruppo | ID (conteggio) | Già disponibile nell'editor (da riusare) | Esiste nel motore ma non è completamente esposto nell'editor | Capacità da implementare o certificare prima della migrazione |
|---|---|---|---|---|
| Sociali | `prima-voce`, `primo-patto`, `uno-molti`, `peso-riforma`, `oltre-visibile`, `primo-boccone`, `confini`, `via-forza`, `peso-scelta`, `criteri-guide` (10) | social.philosophy; social.remember; food.rights.apply; stock.policy.apply; work.access.set; work.priority.set | SocialEngine.adoptInstitution / adoptInstitutionSelection / adoptBelief / adoptFirstPact / adoptCollective / adoptForce e riforme; politiche formative e memoria strutturata | Operazioni tipizzate per istituzioni, credenze, norme, criteri e riforme; trigger formativi e varianti di testo; controlli di coerenza |
| Predatori | `predatore-caccia`, `predatore-campo`, `predatore-raccolta` (3) | health.wound.add; population.delta; morale.delta; state.check e fauna.evidence | PredatorIncidentEngine e logica incidenti durante lavoro/caccia | Contesto incidente, rischio/risoluzione, effetti contestuali sull'attività, trigger atomico al posto del percorso nativo |
| Spedizioni con scelte | `sped-sentiero`, `sped-acqua`, `sped-orientamento`, `sped-fauna`, `sped-isolamento` (5) | stock.*.delta; health.*; chronicle.add; expedition.evidence | expeditionFlow / applyExpeditionEventChoice; rapporto, morale, gruppo in viaggio | Risoluzione tipizzata sullo stato della spedizione e scelta context-aware senza applicazione doppia |
| Cronache | `un-animale-nei-dintorni`, `la-vita-segue-il-suo-corso`, `prelievo-scorte-spedizione` (3) | delivery chronicle; chronicle.add; lettori condivisi | Generazione contestuale/aggregata di notizie, mutazioni originate da altri motori | Template con campi reali e comunicazione agganciata al commit di origine; evitare doppio consumo |
| Segnali | `rimedi-insufficienti`, `morale-fragile`, `spedizione-richiede-attenzione`, `avvicinarsi-dell-inverno-v1-42`, `fame-cibo-disponibile-ma-protetto` (5) | state.check / soglie; chronicle.add; cooldown | HuntingWatch/CommunitySignals o adattatori specializzati nei rispettivi runtime | Eventi persistenti, deduplicazione/precedenza degli avvisi, dinamiche stagionali come trigger |
| Osservazioni spedizioni | `condizioni-avverse`, `tracce-nel-territorio`, `materiali-superficiali-osservati` (3) | delivery chronicle; expedition.evidence; species.knowledge.gain | expeditionFlow genera osservazioni e scoperte durante viaggio | Esposizione di risultati strutturati, templating contestuale e connessione ai report |
| Resoconti | `resoconto-spedizione` (1) | delivery chronicle; testo statico | showExpeditionReport compone il resoconto reale | Report dinamico con elenchi e valori del viaggio: non ridurlo a una frase statica |
| Segnali comunitari | `la-fame-si-avvicina`, `situazioni-correnti-v1-41` (2) | state.check e OR piatto; chronicle.add | CommunitySignals aggrega più segnali | Condizioni composite/aggregazione e ordinamento per priorità di notifica |
| Stagioni | `il-cambio-di-stagione` (1) | civ.* lettori e chronicle.add | SeasonalPlanning.headline, calendario stagionale | Trigger transizione e dati strutturati sul cambio di stagione |
| Migrazioni | `arrivi-ritorni-trasferimenti` (1) | population.delta; chronicle.add | MigrationEngine deliverMigration/deliverTransfer; owner della mutazione | Evento osservatore a valle del movimento, dati della coorte e provenienza; impedire una seconda mutazione |
| Caccia | `prede-non-trovate`, `prede-tornate` (2) | fauna.hunt.priority; fauna.evidence; chronicle.add | HuntingWatch.step/current; serie di risultati | Trigger stato/cambiamento battute e segnali reali, senza alterare la caccia |
| Ritorni | `campo-abbandonato` (1) | settlement.evidence; morale.delta; chronicle.add | abandonedReturnEvent / resolveAbandonedReturn | Scelta sul recupero dell'insediamento e operazioni di stato dell'insediamento |

## Risultato differenziale

**Classe A — già riusabile:** rappresentazione narrativa di base, condizioni semplici, 22 operazioni dichiarate, collegamenti ledger, verifica ed esecuzione del catalogo. Queste parti non vanno riscritte.
**Classe B — meccanismo esistente, binding editor mancante o parziale:** scelta istituzione/credenza/tradizione e riforme; risoluzione contestuale di spedizioni, predatori e insediamenti; osservazioni e report dinamici; calendario, migrazioni e avvisi strutturati. Implementare *adapter/operation* espliciti, non trasporre codice nel JSON.
**Classe C — capacità editor/runtime non certificata oppure realmente da sviluppare:** trigger su transizioni/edge, templating di risultati strutturati, composizione di report e messaggi, priorità/dedup degli avvisi, scope contestuale per eventi generati da altri motori, migrazione atomica senza doppia risoluzione. Prima di dichiararle totalmente assenti dal Gioco, effettuare audit dell'engine proprietario.

## Regola di esecuzione

Per ogni ID: individuare il vero proprietario di trigger e risoluzione; confrontare input/effetti osservabili; registrare il binding nuovo; testare con stesso scenario; togliere soltanto il vecchio trigger/risolutore dell'evento migrato; verificare che rimanga **un solo percorso**. Niente compatibilità obbligatoria con salvataggi precedenti, ma test obbligatori su nuove partite/salvataggi.

**Limite del presente censimento:** confronto a livello di contratti e famiglie di comportamento, non ancora certificazione evento-per-evento delle condizioni interne e di tutti gli effetti. Le nuove operazioni nelle colonne sono necessità progettuali, non prova che ciascuna manchi dal motore.

**Controllo completezza:** 37 ID censiti, 37 ID distinti.