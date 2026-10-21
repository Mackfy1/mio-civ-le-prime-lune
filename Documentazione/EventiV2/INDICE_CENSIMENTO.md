# Mio Civ — Manuale di ricostruzione eventi, indice verificato

**Stato al 21/10/2026:** censimento statico verificato su `main`; **43 schede documentate e verificate staticamente sul codice (nessuna testata in gameplay), 0 solo censite**. Tutti i 43 contratti del censimento hanno una scheda A–K collegata al sorgente. **La certificazione runtime e il censimento delle emissioni fuori catalogo sono ancora incompleti.**
**Fonte:** `Modularizzazione/src/gioco/dati/unifiedCatalogData.json` su `main` (blob aeae9813e9995df267f62c21f9fc8877dcea6951).
**Regola:** nessuna rimozione da Gioco o Atlante prima che ogni contratto e le sue dipendenze siano documentati, provati e sostituiti. Il catalogo è un punto di partenza, non prova che la logica reale sia stata ricostruita.

## Conteggi
43 schede native censite: 38 da classificare e ricostruire e 5 separate (4 Origini + 1 Tutorial). Il numero di schede non corrisponde necessariamente al numero di meccaniche o eventi futuri. Nessuna di queste schede è certificata tramite prove di equivalenza runtime.

## Censimento puntuale

| ID | Classe | Titolo del catalogo | Runtime indicato | Copertura |
|---|---|---|---|---|
| `prima-voce` | social | La Prima Voce | `first-voice` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/prima-voce.md) |
| `primo-patto` | social | Il Primo Patto | `first-pact` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/primo-patto.md) |
| `uno-molti` | social | L’Uno e i Molti | `one-and-many` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/uno-molti.md) |
| `predatore-caccia` | predator | Un pericolo durante la caccia | `caccia` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/predatore-caccia.md) |
| `sped-sentiero` | expedition | Il cammino si fa difficile | `sentiero` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/sped-sentiero.md) |
| `un-animale-nei-dintorni` | chronicle | Un animale nei dintorni | `Un animale nei dintorni` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/un-animale-nei-dintorni.md) |
| `la-vita-segue-il-suo-corso` | chronicle | {{originale}} | `La vita segue il suo corso` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/la-vita-segue-il-suo-corso.md) |
| `prelievo-scorte-spedizione` | chronicle | {{originale}} | `Provviste aperte per un viaggio` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/prelievo-scorte-spedizione.md) |
| `rimedi-insufficienti` | signal | {{originale}} | `Rimedi insufficienti per i feriti` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/rimedi-insufficienti.md) |
| `morale-fragile` | signal | {{originale}} | `Lo spirito della comunità è fragile` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/morale-fragile.md) |
| `spedizione-richiede-attenzione` | signal | {{originale}} | `Una spedizione richiede attenzione` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/spedizione-richiede-attenzione.md) |
| `avvicinarsi-dell-inverno-v1-42` | signal | {{originale}} | `I lunghi freddi si avvicinano` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/avvicinarsi-dell-inverno-v1-42.md) |
| `fame-cibo-disponibile-ma-protetto` | signal | {{originale}} | `Razioni ostacolate dalle riserve` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/fame-cibo-disponibile-ma-protetto.md) |
| `sped-acqua` | expedition | {{originale}} | `acqua` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/sped-acqua.md) |
| `sped-orientamento` | expedition | {{originale}} | `orientamento` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/sped-orientamento.md) |
| `sped-fauna` | expedition | {{originale}} | `fauna` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/sped-fauna.md) |
| `peso-riforma` | social | Il Peso delle Tradizioni | `weight-of-traditions` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/peso-riforma.md) |
| `sped-isolamento` | expedition | {{originale}} | `isolamento` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/sped-isolamento.md) |
| `predatore-campo` | predator | {{originale}} | `campo` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/predatore-campo.md) |
| `predatore-raccolta` | predator | {{originale}} | `raccolta` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/predatore-raccolta.md) |
| `memoria-scorte` | social | {{originale}} | `stock-first-memory` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/memoria-scorte.md) |
| `oltre-visibile` | social | {{originale}} | `beyond-visible` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/oltre-visibile.md) |
| `primo-boccone` | social | {{originale}} | `food-rights` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/primo-boccone.md) |
| `confini` | social | {{originale}} | `beyond-our-borders` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/confini.md) |
| `via-forza` | social | {{originale}} | `the-way-of-force` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/via-forza.md) |
| `peso-scelta` | social | {{originale}} | `tradition-focus` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/peso-scelta.md) |
| `criteri-guide` | social | {{originale}} | `institution-selection` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/criteri-guide.md) |
| `campo-abbandonato` | return | {{originale}} | `abandoned-return` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/campo-abbandonato.md) |
| `origine-esploratori` | origin | {{originale}} | `esploratori` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](origini/origine-esploratori.md) |
| `origine-mandrie` | origin | {{originale}} | `mandrie` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](origini/origine-mandrie.md) |
| `origine-nuove-terre` | origin | {{originale}} | `nuove-terre` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](origini/origine-nuove-terre.md) |
| `origine-oltre-orizzonte` | origin | {{originale}} | `oltre-orizzonte` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](origini/origine-oltre-orizzonte.md) |
| `tutorial-lavoro` | tutorial | {{originale}} | `WorkTutorial.show` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](tutorial/tutorial-lavoro.md) |
| `condizioni-avverse` | exp-auto | {{originale}} | `condizioni` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/condizioni-avverse.md) |
| `tracce-nel-territorio` | exp-auto | {{originale}} | `tracce` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/tracce-nel-territorio.md) |
| `materiali-superficiali-osservati` | exp-auto | {{originale}} | `materiali` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/materiali-superficiali-osservati.md) |
| `resoconto-spedizione` | report | {{originale}} | `showExpeditionReport` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/resoconto-spedizione.md) |
| `la-fame-si-avvicina` | signal-multi | {{originale}} | `Provviste ordinarie limitate / Razioni inferiori alla scelta del popolo` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/la-fame-si-avvicina.md) |
| `il-cambio-di-stagione` | season | {{originale}} | `SeasonalPlanning.headline` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/il-cambio-di-stagione.md) |
| `situazioni-correnti-v1-41` | signals-common | {{originale}} | `CommunitySignals.current` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/situazioni-correnti-v1-41.md) |
| `arrivi-ritorni-trasferimenti` | migration-chronicle | {{originale}} | `deliverMigration / deliverTransfer / abandoned-return` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/arrivi-ritorni-trasferimenti.md) |
| `prede-non-trovate` | hunt-warning | {{originale}} | `HuntingWatch.step / current` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/prede-non-trovate.md) |
| `prede-tornate` | hunt-return | {{originale}} | `HuntingWatch.step` | **Documentato; verificato sul codice; test NON eseguiti** · [scheda](eventi/prede-tornate.md) |

## Scheda obbligatoria per ciascun comportamento
1. Provenienza esatta: file, funzione, posizione, trigger e motore proprietario.
2. Testi: fonte originale in codice, varianti, interpolazioni e alternative; non sostituire mai con `{{originale}}`.
3. Condizioni: predicati, precedenze, priorità, cooldown, blocchi e default.
4. Destinatari: coorti, stato sociale, regioni, popolazione, spedizione, fauna.
5. Scelte: ID semantici, guardie e conseguenze immediate/differite.
6. Scritture: tutte le proprietà dello stato, formule e funzioni chiamate.
7. Salvataggio: flag storici, chiavi persistenti, migrazione e idempotenza.
8. Natura del comportamento: decisione, segnale, cronaca, automazione o meccanica ordinaria.
9. Dipendenze: altri motori, eventi precedenti e successivi, gestione rollback.
10. Test equivalenza: input, esito originario, esito sostitutivo e prova su salvataggi preesistenti.

## Vincoli della ricostruzione
- Non cambiare `main` né promuovere la PR #18.
- La nuova soluzione parte dalla base modulare corrente di `main`, NON dai patch di PR #18.
- Non duplicare SocialEngine, NutritionCohorts, WorkCohorts, FoodDistributionEngine, salute, coorti e salvataggi.
- Il nuovo schema degli eventi e l'interprete saranno definiti **dopo** l'analisi delle operazioni necessarie, non come facciata UI.
- La prima prova sarà `prima-voce` + `criteri-guide`, ma la documentazione comprenderà tutti i 43 contratti prima della bonifica generalizzata.
- Un test browser passato non implica equivalenza funzionale; misurare sempre conseguenze reali, duplicati, persistenza e regressioni.


## Avanzamento e documenti collegati (21 ottobre 2026)

- **43/43** contratti documentati e verificati staticamente: [La fame alle nostre spalle](eventi/memoria-scorte.md), [La Prima Voce](eventi/prima-voce.md), [Il riconoscimento delle guide](eventi/criteri-guide.md), [quattro Origini](ORIGINI_MECCANICHE_CONDIVISE.md) con schede individuali, [Tutorial lavoro](tutorial/tutorial-lavoro.md). Per tutte le ventisette schede, test di gameplay **non eseguiti**.
- **0/43** contratti rimangono solo censiti: occorre scheda completa A–K e verifica sul codice. Non considerarli documentati solo perché elencati.
- **Censimento ID validato:** 43 native-presentation nel JSON su main, 43 chiavi in NativeSlotRegistry, 43 righe nell'indice; 0 ID mancanti fra i tre gruppi. Il catalogo include anche 1 record registry distinto (laboratorio-fuoco), quindi 44 record totali, NON 44 nativi.
- [Manuale operativo](MANUALE_RICOSTRUZIONE.md), [Matrice delle dipendenze](MATRICE_DIPENDENZE.md), [Meccaniche condivise](MECCANICHE_CONDIVISE.md), [Catalogo narrativo](CATALOGO_NARRATIVO_ORIGINALI.md), [Mappa condizioni/effetti](MAPPA_CONDIZIONI_EFFETTI.md), [Registro test](REGISTRO_TEST_EQUIVALENZA.md), [Ricognizione extra catalogo](RICOGNIZIONE_EXTRA_CATALOGO.md).
- Il censimento delle emissioni non mappate non è concluso: le note automatiche vengono classificate in [RICOGNIZIONE_EXTRA_CATALOGO.md](RICOGNIZIONE_EXTRA_CATALOGO.md) **senza trasformarle prematuramente in decisioni native**.
- Non è stato modificato alcun modulo del Gioco, dell'Atlante o del branch main; non è stata integrata la PR #18.

- La meccanica trasversale di assegnazione Origini è in [ORIGINI_MECCANICHE_CONDIVISE.md](ORIGINI_MECCANICHE_CONDIVISE.md); le quattro schede individuali conservano i testi originali e distinguono worldGen/assign da prologo/show. Il Tutorial conserva nell'appendice i testi sorgenti completi di tutte le sei schermate e del risultato.

- [Il Primo Patto](eventi/primo-patto.md) e [A chi dare il primo boccone](eventi/primo-boccone.md) sono ora documentati con effetti reali su FoodDistributionEngine, condizioni d'attivazione, scelte, testi originali e salvataggi; mancano test effettivi.

- Documentate anche [Oltre il Visibile](eventi/oltre-visibile.md), [L’Uno e i Molti](eventi/uno-molti.md), [Oltre i Nostri Confini](eventi/confini.md), [La Via della Forza](eventi/via-forza.md), [Scelta delle tradizioni](eventi/peso-scelta.md) e [Riforma delle tradizioni](eventi/peso-riforma.md). Il registro storico delle 4 scelte di `peso-scelta` non rappresenta tutte le opzioni generate dinamicamente: rischio di compatibilità dei testi, da testare.

- Analizzati anche 3 eventi decisionali [PredatorIncidentEngine](eventi/predatore-campo.md), 5 eventi decisionali delle [spedizioni](eventi/sped-sentiero.md) e 3 eventi automatici della [spedizione](eventi/condizioni-avverse.md), con calcoli di rischio, ferite/coorti, ritardi e osservazioni differite. **I 43 contratti sono ora documentati staticamente**, principalmente cronache, avvisi e un ritorno obbligatorio.


## Chiusura del censimento documentale di base — 21 ottobre 2026

- **43/43** voci `native-presentation` con scheda individuale A–K e rimandi al codice sorgente originale; le **4 Origini** e il **Tutorial** sono inclusi e rimangono distinti dagli eventi del gioco ordinari.
- **0/43** voci ancora solo censite. La voce `laboratorio-fuoco` è un evento `registry` separato dal censimento di 43 nativi; non viene promossa a nativo.
- **Nessuna scheda certificata con gameplay o equivalenza vecchio→nuovo**: la copertura è documentale/statica, non è una garanzia che tutte le varianti funzionino. Lo stato dei test di esecuzione deve essere aggiornato tramite REGISTRO_TEST_EQUIVALENZA.md dopo prove reali.
- Restano da approfondire/certificare le **emissioni fuori catalogo**, le interazioni tra motori e la compatibilità pratica dei salvataggi. Il codice originale è pin a commit immutabile in [SNAPSHOT_FONTI_ORIGINALI.md](SNAPSHOT_FONTI_ORIGINALI.md).
- Prima di eliminare l'architettura nativa occorrono una nuova architettura dichiarativa, i relativi test, la migrazione dei salvataggi e la prova di equivalenza. La sola documentazione NON autorizza eliminazioni.
