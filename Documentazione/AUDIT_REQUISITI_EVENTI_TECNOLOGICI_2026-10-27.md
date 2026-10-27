# Audit tecnico e proposta requisiti — 12 eventi tecnologici (27 ottobre 2026)

**Stato:** proposta tecnica **non implementata**; nessun evento nel catalogo è stato alterato. Base: `main`, `Modularizzazione/src/atlante/dati/atlasEmbeddedProjectData.json`, `src/gioco/js/07-lavoro-produzione.js`, `24-contratti-nativi.js`, `25-validatore-catalogo.js`, `26-eventi-unificati.js`, `src/condivisi/registro-universale.json`.

## Risultato dell'audit

- I 12 eventi esistenti impiegano `day.gte` e `work.observed` (soglia `0.01`), valutati quando il motore verifica le condizioni. La probabilità per alba resta elevata quando le condizioni persistono.
- `UnifiedWorkContract514`: `work.observed` legge solamente `r.civ.last` dell'alba corrente, con metriche `planned`, `performed`, `unused`; non è uno storico cumulativo.
- `UnifiedConditionBridge511` espone `state.check` sui parametri registrati. Fra quelli pertinenti già registrati: `regione.costruzione_alba`, `regione.lavoro_artigianato`, `regione.materiali`, `regione.legname`, `regione.infrastruttura_abitazioni`, `civ.esperienza_caccia`. **Quest'ultimo non prova da solo il recupero delle pelli.**
- `UnifiedSettlementContract517` espone alcune evidenze di insediamento e migrazione, **non** uno storico degli smontaggi dei ripari o dei materiali recuperati.
- `TechnologyEngine` possiede `progress`, `experimentAvailable`, `experimentEnabled`, `discovered`, ma questi stati **non risultano esposti nel registro attuale dei lettori per condizioni degli eventi**.
- `07-lavoro-produzione.js` dispone dei dati reali `r.animalMaterial`, `c.clothing.rudimentary`, `c.infrastructure.ripari`, `c.shelterRecovery`, risultati `constructionWork` / `construction` e risultati di `dismantleShelters` (`removed`, `wood`, `material`). Non dedurre che il loro valore corrente provi una quantità prodotta/recuperata in passato.
- Il validatore delle condizioni supporta al massimo **cinque condizioni per evento**. Lo schema usa `conditionMode: and|or` globale: non è possibile esprimere arbitrariamente `(A e B) oppure (C e D)` senza un indicatore derivato apposito.
- Non confondere `regione.infrastruttura_abitazioni` con `c.infrastructure.ripari`: sono tipi diversi; usare un lettore specifico dei ripari.

## Requisiti progettuali, riutilizzando dati reali

### Indicatori storici da derivare dai risultati del motore

Definire un registro storico **persistente** per comunità/regione, incrementato **una sola volta per alba** dopo aver completato il lavoro, non dall'Atlante. Suggeriti:
- `hidesRecovered`: materiale animale effettivamente recuperato (se il risultato dell'attività lo distingue; altrimenti dichiarare la metrica non disponibile).
- `rudimentaryClothingProduced`: quantità *prodotta*, non stock residuo.
- `skinWorkDays`: albe distinte con produzione pertinente >0.
- `shelterCapacityBuilt`: incremento effettivo di capacità `ripari` (non il valore attuale).
- `shelterConstructionWork`: lavoro effettivamente speso per `ripari`, senza conteggiare altri edifici.
- `shelterCapacityDismantled`: totale `removed` da `dismantleShelters`.
- `shelterDismantleEpisodes`: albe distinte con `removed>0`.
- `shelterRecoveredWood`, `shelterRecoveredMaterial`, `shelterRecoveryEpisodes`: risorse effettivamente recuperate, non semplicemente potenzialmente recuperabili.
- `shelterWearLost`: decremento attribuibile all'usura, distinto dallo smontaggio.
- `shelterExposureEpisodes`: solo se un segnale climatico effettivo è già prodotto; non derivare una tempesta dall'etichetta del clima.
- `settlementOccupiedDays`: albe distinte durante le quali un campo abitato possiede ripari; azzerare la sequenza di permanenza alla partenza, conservando separatamente il cumulato.

Specificare aggiornamento/salvataggio e ripristino senza duplicare dati; mai ricostruire in modo fittizio gli storici di vecchi salvataggi. Conservare unità frazionarie dove il motore le impiega. Non registrare quantità non prodotte/recuperate.

### Requisiti candidati per ciascun evento

**Tutti**: tecnologia relativa non ancora `discovered`; evento non già risolto. Rimuovere `day.gte` artificiale; le osservazioni rimangono possibili senza calendario culturale e senza ordine obbligatorio.

| Evento | Condizioni di plausibilità e maturazione | Nota |
|---|---|---|
| `cucitura-pelli-caccia` | `hidesRecovered` positivo, esperienza venatoria registrata e `rudimentaryClothingProduced >= 5` | La caccia non deve essere l'unica via futura per procurarsi pelli; se la provenienza non è provata, non inventarla. |
| `cucitura-pelli-artigianato` | `skinWorkDays >= 30`, `rudimentaryClothingProduced > 0`, manualità >=20 **se la scala 0–100 è confermata** | Attività realmente pertinente, non generico artigianato. |
| `cucitura-pelli-fibre` | `skinWorkDays >= 50`, `rudimentaryClothingProduced >= 15` | L'estrazione di fibre dal materiale rimane astrazione narrativa. |
| `cucitura-pelli-lembi` | `skinWorkDays >= 80`, `rudimentaryClothingProduced >= 25`; in futuro alternativa documentata di riparazioni | Non richiedere altri eventi. |
| `prime-abitazioni-riparo-instabile` | `shelterCapacityBuilt >= 20`, `shelterWearLost / shelterCapacityBuilt >= .15`, ripari attuali >0 | Per l'usura usare perdita realmente prodotta; 15% è ipotesi da simulare. |
| `prime-abitazioni-giunture` | `shelterCapacityBuilt >= 40`, lavoro di costruzione di ripari significativo, manualità >=25 | Calibrare `work` sulla scala reale. |
| `prime-abitazioni-osservazione-ripari` | ripari >0, deficit abitativo osservabile, capacità costruita storica significativa | Definire deficit come fabbisogno calcolato meno capacità accessibile, senza doppio conteggio. |
| `prime-abitazioni-prove` | ripari utilizzati almeno per due cicli stagionali, più costruzioni/manutenzioni effettive | Evitare di assimilare il solo trascorrere del tempo all'esperienza. |
| `ripari-durevoli-vento` | ripari >0, `shelterCapacityBuilt >= 20`, esposizione ambientale documentabile | Non richiedere evento meteorologico che il motore non simula. |
| `ripari-durevoli-pioggia` | ripari >0, almeno due esposizioni pertinenti effettivamente registrate, lavoro costruttivo >0 | Se non esiste il segnale di pioggia, scegliere un criterio di esposizione stagionale più generale o rinviare. |
| `ripari-durevoli-trasporto` | `shelterCapacityDismantled >= 10`, `shelterDismantleEpisodes >= 2` | Non basta avere una migrazione attiva: la narrazione parla di vecchi ripari. |
| `ripari-durevoli-riuso` | `shelterRecoveryEpisodes >= 3`, materiali davvero recuperati >0 | Prevedere percorso alternativo basato su manutenzione/riuso, **solo se registrabile**. |

I valori (5, 15, 20, 25, 30, 40, 50, 80, .15, due stagioni) **non sono ancora coefficienti validati**. Il loro dimensionamento dipende dall'unità effettiva di lavoro e di capacità del motore e dall'esito di simulazioni. Non trasformarli in parametri pubblici dell'Atlante prima di verificare unità e disponibilità.

## Interfaccia evento–motore proposta

Esporre gli indicatori derivati come parametri `state.check` tipizzati, con lo stesso percorso ufficiale `EventAdapter.readParam` -> `UnifiedConditionBridge511` e il registro condiviso, **non un secondo interprete JSON**. Preferire parametri come `regione.esperienza_ripari_costruiti`, `regione.esperienza_ripari_smontati`, `regione.esperienza_pelli_lavorate`, `regione.ripari_capacita`, `civ.tecnologia_<id>_conosciuta` o una condizione tecnologica dedicata con ID validato. Stabilire prima nomi e ambito regione/civiltà evitando ambiguità del campo più popoloso (`main`) durante le migrazioni.

Nessuna condizione può basarsi soltanto su un incremento permanente e una probabilità giornaliera alta: servono verifiche su episodi significativi, finestre di nuova esperienza o controllo esplicito della frequenza. `EventSchedule59` applica oggi il controllo per alba e per evento; un cooldown per evento non limita altri eventi diversi.

## Ordine di implementazione sicuro

1. Verificare produttori dei risultati, ordine dei tick, dati climatici, salvataggio, rilettura e condizioni di migrazione. Fissare le unità di misura.
2. Introdurre e testare la registrazione storica strettamente necessaria, includendo casi senza lavoro, smontaggi parziali, cambi regione, vecchi salvataggi, rollback/caricamento.
3. Esportare lettori ufficiali tipizzati e verificare che ciascuno legga dati effettivamente conservati.
4. Solo dopo modificare **esclusivamente i requisiti e la pianificazione** dei 12 eventi del catalogo originale; preservare `title`, `text`, `choices`, `actions` e gli ID.
5. Testare validazione Atlante/gioco, import/export JSON, eventi che restano attivabili in percorsi differenti, assenza dopo la scoperta, carichi lunghi e tasso di eventi decisionali. Misurare tempi reali di scoperta prima di promuovere valori.
6. La durata assoluta di 300 anni e il calendario culturale non diventano requisiti per questi eventi.

**Nessuna modifica al runtime o ai 12 eventi è autorizzata da questo documento da sola senza test: è una specifica candidata per l'implementazione.**
