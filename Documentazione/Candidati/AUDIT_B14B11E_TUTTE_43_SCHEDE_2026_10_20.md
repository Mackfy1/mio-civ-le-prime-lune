# Mio Civ — Blocco 14B/11E: esame individuale delle 43 schede native

**Base ispezionata:** Gioco v1.62.91 / Atlante v5.54; branch `main`, 20 ottobre 2026. **Stato:** audit del sorgente, non collaudo né attestazione di completezza dell'implementazione.

## Lettura corretta
Tutte le **43/43** schede sono state censite individualmente con ID, famiglia, numero scelte, proprietario attivazione, proprietario risoluzione, comportamento nativo e possibile intervento. **20 schede con scelte, 23 senza scelte**. Il motore nativo rimane proprietario delle conseguenze; un campo narrativo non è una meccanica. Non è corretto promettere che ogni scheda offra tutti i valori interni configurabili: segnali, rapporti e cronache possono e spesso devono rimanere descrittivi. I valori indicati come «possibile candidato» sono **ipotesi d'integrazione basate su codice letto, non campi già implementati**.

## Matrice completa

| # | ID | Famiglia | Scelte | Proprietario | Comportamento reale | Configurabilità attuale | Indicazione per eventuale ulteriore sviluppo |
|---:|---|---|---:|---|---|---|---|
| 1 | `prima-voce` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Istituzione e criteri guida; autorità e punteggi | Già configurabile parzialmente: foundation.authorityPoints/criteria | Inventariare ulteriori formule fondative senza toccare ID. |
| 2 | `primo-patto` | social | 6 | `SocialEngine` → `SocialEngine.resolve` | Regole alimentari iniziali e priorità della tutela locale | Già configurabile parzialmente: customRules, tutelaPriority | Verificare tutti gli esiti sociali e condizioni di attivazione. |
| 3 | `uno-molti` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Scelta collettiva e precedenza alimentare ai cacciatori | Solo presentazione; comportamento in SocialEngine.adoptCollective | Configurare punteggi e soglie soltanto se applicati da adoptCollective e FoodDistributionEngine. |
| 4 | `predatore-caccia` | predator | 3 | `PredatorIncidentEngine` → `PredatorIncidentEngine.resolve` | Incontro durante caccia, rischio ferite/decessi e interruzioni lavoro | predatorRiskPercent introdotto in 11C; non collaudato | Separare se utile fattore rischio e durata interruzione con validazione stretta. |
| 5 | `sped-sentiero` | expedition | 3 | `expeditionFlow` → `applyExpeditionEventChoice` | Ritardo, perdita ed esperienza percorsi | expeditionExtraDelay 11D; non collaudato | Valutare valori nativi per singola scelta, senza trasferire conoscenza prima del ritorno. |
| 6 | `un-animale-nei-dintorni` | chronicle | 0 | `note` → `` | Cronaca di avvistamento senza attacco | Titolo/testo via NativeSlots; nessuna scelta | Solo presentazione: il trigger deriva da PredatorIncidentEngine.tick; non creare effetto. |
| 7 | `la-vita-segue-il-suo-corso` | chronicle | 0 | `note` → `` | Cronaca periodica a intervallo di 28 albe | Titolo/testo via NativeSlots/cronaca | Intervallo potenzialmente parametrizzabile nel produttore di note, senza duplicazione. |
| 8 | `prelievo-scorte-spedizione` | chronicle | 0 | `note` → `` | Cronaca di scorte effettivamente prelevate | Testo nativo; consumo avviene nella partenza spedizione | Non rendere modificabile il consumo attraverso la scheda cronaca. |
| 9 | `rimedi-insufficienti` | signal | 0 | `CommunitySignals.current` → `` | Segnale derivato da feriti reali e medicinali disponibili | Testo nativo; trigger in CommunitySignals.health | Parametrizzare solo livello di avviso, non costi di cura. |
| 10 | `morale-fragile` | signal | 0 | `CommunitySignals.current` → `` | Segnale da morale globale e fatti osservati | Testo nativo; CommunitySignals.morale | Soglia morale esistente (<43) possibile candidato sicuro. |
| 11 | `spedizione-richiede-attenzione` | signal | 0 | `CommunitySignals.current` → `` | Segnale da ferite, fame e scorte della spedizione | Testo nativo; CommunitySignals.expedition | Soglia copertura razioni (0.85) possibile candidato. |
| 12 | `avvicinarsi-dell-inverno-v1-42` | signal | 0 | `SeasonalPlanning.signal` → `` | Allerta preinvernale da fabbisogni e scorte | Testo nativo; SeasonalPlanning.signal | Finestra d'allerta (21 albe) potenzialmente configurabile. |
| 13 | `fame-cibo-disponibile-ma-protetto` | signal | 0 | `CommunitySignals.current` → `` | Avviso di cibo presente ma protetto da politica di magazzino | Testo nativo; StockEngine + CommunitySignals | Presentazione soltanto; non autorizzare sblocco scorte come effetto del testo. |
| 14 | `sped-acqua` | expedition | 3 | `expeditionFlow` → `applyExpeditionEventChoice` | Ritardo e rischio scarsità d'acqua | expeditionExtraDelay 11D; non collaudato | Valutare soglie/durata per singola scelta. |
| 15 | `sped-orientamento` | expedition | 3 | `expeditionFlow` → `applyExpeditionEventChoice` | Deviazioni probabilistiche, ritardo, osservazioni percorsi | expeditionExtraDelay 11D; non collaudato | Valutare probabilità della deviazione nel risolutore esistente. |
| 16 | `sped-fauna` | expedition | 3 | `expeditionFlow` → `applyExpeditionEventChoice` | Contatti con animali, perdite, osservazioni e ritorno | expeditionExtraDelay 11D; non collaudato | Valutare probabilità di perdita e progresso fauna per scelta. |
| 17 | `peso-riforma` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Riforma di lavoro, razioni, garanzia, precedenza, scorte, tutela | 6 configurazioni già ammesse nel catalogo | Verificare completezza dei sottocasi nel motore SocialEngine.adoptTradition. |
| 18 | `sped-isolamento` | expedition | 3 | `expeditionFlow` → `applyExpeditionEventChoice` | Ricerca di cibo, rischio, ritorno e perdita attrezzature | expeditionExtraDelay 11D; non collaudato | Valutare durata foraggiamento e quota carico abbandonato. |
| 19 | `predatore-campo` | predator | 3 | `PredatorIncidentEngine` → `PredatorIncidentEngine.resolve` | Incontro al campo, confronto/riparo/uscite | predatorRiskPercent 11C; non collaudato | Considerare durata/riduzione del lavoro tramite unico PredatorIncidentEngine. |
| 20 | `predatore-raccolta` | predator | 3 | `PredatorIncidentEngine` → `PredatorIncidentEngine.resolve` | Incontro durante raccolta e stop lavoro | predatorRiskPercent 11C; non collaudato | Considerare penalità lavoro separata dal rischio. |
| 21 | `memoria-scorte` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Prima politica delle riserve | Solo testi, risoluzione StockEngine.choose | Possibili opzioni vincolate ai quattro valori nativi; non alterare identità delle scelte. |
| 22 | `oltre-visibile` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Credenze e memorie sociali | Solo testi, risoluzione SocialEngine.adoptBelief | Valutare punteggi di credenza se già supportati; non inventare effetti soprannaturali. |
| 23 | `primo-boccone` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Prima consuetudine alimentare | Solo testi, risoluzione FoodDistributionEngine.choose | Regole consentite attraverso motore alimentare, senza generazione di cibo. |
| 24 | `confini` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Orientamento nei contatti con altre comunità | Solo testi, SocialEngine.adoptForeign | Punteggi di apertura e memoria configurabili se vincolati ai precedenti esistenti. |
| 25 | `via-forza` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Orientamento sulla risposta ai pericoli | Solo testi, SocialEngine.adoptForce | Punteggi di forza e legami di memoria configurabili solo tramite ramo nativo. |
| 26 | `peso-scelta` | social | 4 | `SocialEngine` → `SocialEngine.resolve` | Scelta del precedente da discutere | Solo testi, SocialEngine.traditionCandidates | Selezione dei candidati deve restare dipendente da tradizioni realmente registrate. |
| 27 | `criteri-guide` | social | 16 | `SocialEngine` → `SocialEngine.resolve` | Selezione criteri dell'istituzione 16 scelte | Solo testi nella scheda; criteri numerici oggi sul contratto prima-voce | Non duplicare una seconda matrice: riutilizzare foundation.criteria. |
| 28 | `campo-abbandonato` | return | 2 | `abandonedReturnEvent` → `resolveAbandonedReturn` | Ristabilire campo o nuova migrazione con superstiti | returnSurvival.minimumPercent 11B; non collaudato | Altre leve, se richieste, devono rispettare CivEngine, carico e migrazione. |
| 29 | `origine-esploratori` | origin | 0 | `OriginEngine` → `native-owner` | Origine con spedizione effettiva | Testi di origine; esecuzione OriginEngine.activate | Parametri formazione iniziale solo nel motore di origine, senza creazione doppia. |
| 30 | `origine-mandrie` | origin | 0 | `OriginEngine` → `native-owner` | Origine con migrazione animali iniziali | Testi di origine; OriginEngine.assign | Frazione trasferita e requisiti fauna: mondo procedurale, non solo editor evento. |
| 31 | `origine-nuove-terre` | origin | 0 | `OriginEngine` → `native-owner` | Origine basata su ricerca nuove regioni | Testi di origine; OriginEngine.assign | Configurare eventuali criteri di eligibilità senza alterare worldgen storica. |
| 32 | `origine-oltre-orizzonte` | origin | 0 | `OriginEngine` → `native-owner` | Origine esplorazione/curiosità territori | Testi di origine; OriginEngine.assign | Nessun effetto inventato dalla sola scelta narrativa. |
| 33 | `tutorial-lavoro` | tutorial | 0 | `WorkTutorial` → `native-owner` | Tutorial e indicazioni su attività vere | Testi nativi; WorkTutorial.show | Solo testo e guida: mai aggiungere lavoro o risorse dal tutorial. |
| 34 | `condizioni-avverse` | exp-auto | 0 | `expeditionFlow` → `native-owner` | Evento spedizione automatico con ritardo e conoscenza pericoli | Testo nativo; resolveAutomaticExpeditionEvent | Possibile ritardo aggiuntivo configurabile nel risolutore automatico. |
| 35 | `tracce-nel-territorio` | exp-auto | 0 | `expeditionFlow` → `native-owner` | Tracce fauna con progresso conoscenza differito | Testo nativo; resolveAutomaticExpeditionEvent | Possibile progresso fauna, consegnato solo al ritorno. |
| 36 | `materiali-superficiali-osservati` | exp-auto | 0 | `expeditionFlow` → `native-owner` | Osservazione materiali con progresso differito | Testo nativo; resolveAutomaticExpeditionEvent | Possibile progresso materiali, senza generare risorse. |
| 37 | `resoconto-spedizione` | report | 0 | `showExpeditionReport` → `native-owner` | Resoconto dinamico al rientro | Solo testi/slot; showExpeditionReport | Non esporre un nuovo effetto; preservare risultati reali. |
| 38 | `la-fame-si-avvicina` | signal-multi | 0 | `CommunitySignals` → `native-owner` | Avvisi alimentari da fabbisogno e razioni effettive | Solo testo; CommunitySignals.food e sistemi nutrizione | Soglia giorni autonomi (<3) potenzialmente configurabile senza cambiare distribuzione. |
| 39 | `il-cambio-di-stagione` | season | 0 | `SeasonalPlanning` → `native-owner` | Annuncio calendario e confronto con memoria storica | Testo nativo; SeasonalPlanning.headline | Parametri di visualizzazione possibili; la durata reale della stagione è meccanica globale. |
| 40 | `situazioni-correnti-v1-41` | signals-common | 0 | `CommunitySignals` → `native-owner` | Aggregatore di segnali sociali/economici | Testi/presentazione; CommunitySignals.current | Non assegnare effetti a un contenitore di segnali. |
| 41 | `arrivi-ritorni-trasferimenti` | migration-chronicle | 0 | `MigrationEngine` → `native-owner` | Cronaca generata da migrazioni e trasferimenti reali | Testo/cronaca; deliverMigration/deliverTransfer | Non duplicare mutazioni della popolazione o carichi nell'editor. |
| 42 | `prede-non-trovate` | hunt-warning | 0 | `HuntingWatch` → `native-owner` | Avviso dopo tentativi effettivi di caccia infruttuosi | Testo/avviso; HuntingWatch.step/current | Soglia reale HuntingWatch.threshold (4) candidata. |
| 43 | `prede-tornate` | hunt-return | 0 | `HuntingWatch` → `native-owner` | Cronaca ripresa catture dopo avviso | Testo/cronaca; HuntingWatch.step | Usare stessa soglia per coerenza; non creare animali. |

## Riepilogo architetturale

- **11 sociali:** SocialEngine, StockEngine e FoodDistributionEngine sono i veri proprietari. Contratti meccanici preesistenti solamente su `prima-voce`, `primo-patto`, `peso-riforma`; `criteri-guide` si appoggia a criteri definiti in `prima-voce`.
- **3 predatori:** motore `PredatorIncidentEngine`; 11C aggiunge `predatorRiskPercent` ma non rende configurabili tutti i tassi, penalità e momenti di attivazione.
- **5 decisioni di spedizione:** 11D aggiunge un ritardo extra uniforme per evento; il motore ha comunque rami distinti per scelta, osservazioni e perdite.
- **1 ritorno:** 11B aggiunge la quota minima di sopravvivenza al ricongiungimento; carico e persone restano in `CivEngine` e nel sistema migrazioni.
- **23 senza scelte:** si dividono in cronache (3), segnali semplici (5), origini (4), tutorial (1), eventi automatici spedizione (3), resoconto (1), segnale multiplo (1), stagione (1), aggregatore segnali (1), cronaca migrazioni (1), avvisi caccia (2). Alcuni hanno soglie native opportunamente configurabili; altri **nessuna meccanica indipendente da esporre**.

## Condizioni per implementare i parametri proposti
1. Identificare consumatore e formula esatti, valore di default e limiti ammissibili, condizioni di attivazione e invarianti da preservare.
2. Aggiornare simmetricamente schema del Gioco, schema Atlante, editor/export e motore proprietario; nessun campo che venga ignorato silenziosamente.
3. Mantenere gli ID, il numero e l'ordine delle scelte, e gli owner nativi; nessun effetto duplicato né esecuzione di codice da JSON.
4. Salvare come candidate HTML complete; provare *in una fase successiva* secondo richiesta dell'utente.

## Integrità e limiti dell'audit
La classificazione dei 43 record è tratta dal JSON incorporato del Gioco e dai simboli motore. L'audit verifica le principali vie di esecuzione nel sorgente, non ogni ramo di ogni API né esaustivamente tutte le costanti. I controlli 11B–11D non sono ancora stati collaudati in Chromium. **Nessun file ufficiale o `MANIFEST.json` modificato.**
