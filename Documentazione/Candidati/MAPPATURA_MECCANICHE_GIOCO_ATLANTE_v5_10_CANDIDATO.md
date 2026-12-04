# Mappatura delle meccaniche del Gioco verso l'Atlante — v5.10 / v1.62.22

**Data:** 19 ottobre 2026. **Stato:** ANALISI CANDIDATA, non certificazione integrata, nessuna promozione.

## 1. Fonti analizzate

Repository privato `Mackfy1/mio-civ-le-prime-lune` branch `main`. Consultati `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`.

Sorgenti e inventari:
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html` (blob `56ab61e213e46a1d26c811e408c51b2801e47f58`).
- `Atlante/Candidati/MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html`.
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_10_CONCILIAZIONE_CANDIDATO.json`.
- `Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_6_CANDIDATO.json`.
- `Documentazione/Candidati/ARCHITETTURA_ATLANTE_DICHIARATIVO_v0_1_CANDIDATO.md`.
- Audit editoriali `Atlante/Candidati/RAPPORTO_AUDIT_COMPLETO_43_SCHEDE_v3_6.md` e `Atlante/Candidati/RAPPORTO_CONTRATTI_EVENTI_v4_1_CANDIDATO.md`.

Questa mappatura deriva dalla lettura statica del codice e dagli inventari, **non** dalla prova in partita di ciascuna meccanica.

## 2. Distinguere quattro livelli di copertura

**I. Esiste nel Gioco.** Il motore calcola e aggiorna davvero il valore.
**II. Censito dall'Atlante storico.** È descritto nel catalogo documentale `atlasData` ma non necessariamente importabile.
**III. Disponibile nell'EventAdapter storico `miociv-event-pack/2.0`.** Può alimentare nuove condizioni/azioni nel percorso legacy, soggetto a validazione specifica.
**IV. Disponibile nel Catalogo Unificato `miociv-unified-events/2.7`.** È selezionabile direttamente nell'editor guidato attuale con contratti condivisi Gioco/Atlante.

Confondere II, III e IV porta a sovrastimare il completamento.

### Conteggi verificati dalla sorgente

| Oggetto | Conteggio | Precisazione |
|---|---:|---|
| Meccanismi nel `atlasData.mechanisms` | 24 | 17 `attuale`, 2 `parziale`, 5 `futuro` |
| Parametri documentali `atlasData.parameters` | 84 | 77 `attuale`, 7 `futuro` |
| Parametri nelle whitelist `EventAdapter.globalParams` + `regionalParams` | 65 | 45 globali, 20 regionali, tutti inclusi nell'Atlante storico |
| Parametri `attuale` dell'Atlante fuori dalle whitelist di EventAdapter | 12 | Non equivalgono a 12 collegamenti eseguibili |
| Azioni documentate nell'Atlante storico | 14 | 9 supportate dall'insieme `EventAdapter.actions`, 2 ulteriori catalogate `adapter` ma non ammesse da quel set, 3 future |
| Tipi di condizione nel catalogo unificato | 14 | GTE/LTE su alba, popolazione, morale, 4 scorte aggregate |
| Famiglie di effetto nel catalogo unificato | 7 | `morale.delta`, `chronicle.add`, 4 `stock.*.delta`, `population.delta` |
| Schede native storiche | 43 | 20 decisionali, 23 non decisionali |
| Native presenti nel catalogo 2.7 base | 15 | Sono binding di presentazione, NON nuovi effetti importati |
| Native opzionali autorizzate da `NativeContracts53` | 3 | `sped-isolamento`, `predatore-campo`, `predatore-raccolta` |
| Schede native non incluse né autorizzate nel catalogo unificato | 25 | Possono comunque esistere come schede documentali, slot narrativi o runtime nativi |

I **12 parametri dichiarati attuali** ma non ammessi in `EventAdapter.globalParams/regionalParams` sono: `regione.ecologia_commestibile`, `regione.fauna_reale`, `spedizione.sopravvissuti`, `spedizione.provviste`, `spedizione.fase`, `spedizione.feriti`, `civ.razionamento_scelto`, `regione.cibo_protetto`, `civ.sapere_specie`, `civ.allevamento_specie`, `regione.giornate_caccia_infruttuosa`, `civ.prologo_origini`.

## 3. Matrìce per domini

| Dominio del Gioco | Motori / strutture | Livello attuale nel catalogo 2.7 | Collegamenti mancanti |
|---|---|---|---|
| Tempo e stagioni | `S.day`, stagioni, `CivEngine` | Condizioni alba min/max; ricorrenze | Stagione, anno, fase/finestre multiple |
| Scorte | `StockEngine`, `ResourceEventDelta57` | Soglie globali su 4 scorte; delta regionali e controllo cibo protetto | Soglie locali, riserva minima libera, politiche di riparto |
| Morale | `S.morale`, `SocialEngine` | Soglie globali e delta morale | Morale per regione, contesto e memoria |
| Popolazione | `DemographyV119`, `DemographySex`, `DemographyDiscrete`, `DemographicEventDelta58` | Soglia totale, arrivi/partenze per sesso e 6 fasce | Trigger per regione, sesso, età, composizione |
| Nutrizione | `NutritionCohorts`, `FoodDistributionEngine`, `HungerEngine` | Nessuna azione o condizione specifica nel 2.7 | Debito nutrizionale, fabbisogno, razioni e regole culturali protette |
| Lavoro | `WorkCustom`, `WorkCohorts`, `WorkEngine` | Nessun effetto specifico | Disponibilità, assegnazioni, divieti, priorità e affaticamento |
| Società e cultura | `SocialEngine`, memorie, filosofie, istituzioni | Morale e cronaca; alcuni testi nativi | Punteggi filosofia, ricordi semantici, istituzioni, condizioni formative |
| Politiche delle scorte | `StockEngine`, `RationPolicy`, `FoodDistributionEngine` | Lettura parziale attraverso soglie economiche | Sbloccare, applicare o verificare diritti alimentari e politiche |
| Salute | `HealthEngine`, ferite | Nessuna condizione o azione specifica nel 2.7 | Ferite, medicinali necessari, guarigione sicura, vulnerabilità |
| Fauna e predatori | `FaunaEngine`, `PredatorIncidentEngine`, `HuntingWatch` | Presentazione di alcuni eventi nativi | Condizioni contestuali su fauna, specie, predazione; effetti attraverso handler approvati |
| Spedizioni | `EXP_EVENTS`, `RouteEngine`, percorso spedizioni | Quattro contratti nativi presenti, uno opzionale | Condizioni per fase/luogo/equipaggio, effetti coerenti con spedizione |
| Territorio e conoscenze | `RegionEngine`, `FaunaKnowledgeV138` | Solo target degli effetti risorse/abitanti | Condizioni su conoscenze, visibilità, percorsi, clima; azioni conoscenza |
| Produzione | `AgricultureEngine`, `LivestockEngine`, `FishingEngine`, `RaccoltaEngine` | Effetti indiretti su scorte | Eventi su crescita/resa/cicli/specie senza saltare i motori |
| Attrezzature e competenze | `EquipmentEngine`, `SkillsEngine` | Nessun handler specifico | Condizioni e variazioni autorizzate di strumenti e abilità |
| Mobilità e migrazioni | trasferimenti, `DemographicEventDelta58` | Arrivi/partenze esterne, senza identità individuali | Eventi su trasferimenti fra regioni e spedizioni, cause e rischi |
| Avvisi e cronache | `CommunitySignals`, `NativeSlots`, `NativeNarratives` | Alcuni binding nativi; `chronicle.add` e cronaca automatica | Copertura completa dei segnali e delle varianti |
| Catene di eventi | `EventLab`, catalogo, ledger | Probabilità, limiti, intervalli, storico | Condizioni sulle scelte precedenti, conseguenze ritardate, alternative condizionali, sequenze |

Nessun effetto nuovo deve scavalcare `NutritionCohorts`, `WorkCohorts`, `FoodDistributionEngine`, `FaunaEngine`, i gestori di spedizione o `SocialEngine` attraverso scritture JSON arbitrarie.

## 4. Le 25 schede native ancora fuori dal catalogo unificato

**Decisioni sociali (9):**
`memoria-scorte`, `oltre-visibile`, `primo-patto`, `primo-boccone`, `confini`, `via-forza`, `peso-scelta`, `peso-riforma`, `criteri-guide`.

**Altre decisioni (1):**
`campo-abbandonato` (ritorno di spedizione).

**Origini (4):**
`origine-esploratori`, `origine-mandrie`, `origine-nuove-terre`, `origine-oltre-orizzonte`.

**Tutorial (1):**
`tutorial-lavoro`.

**Cronache e osservazioni automatiche delle spedizioni (3):**
`condizioni-avverse`, `tracce-nel-territorio`, `materiali-superficiali-osservati`.

**Resoconto (1):**
`resoconto-spedizione`.

**Avvisi e comunicazioni (6):**
`la-fame-si-avvicina`, `il-cambio-di-stagione`, `situazioni-correnti-v1-41`, `arrivi-ritorni-trasferimenti`, `prede-non-trovate`, `prede-tornate`.

I tre contratti opzionali già autorizzati sono `sped-isolamento`, `predatore-campo`, `predatore-raccolta`; vanno distinti dai 25 non autorizzati. **Non interpretare le 43 schede come 43 eventi autonomi attivabili**: origin, report, tutorial, segnale e cronaca rimangono di competenza dei rispettivi motori.

## 5. Due editor e due percorsi eseguibili da unificare

Il codice contiene contemporaneamente:

**Percorso storico `miociv-event-pack/2.0` → `EventAdapter`:** dispone di 65 parametri autorizzati e nove azioni tipizzate: `morale_varia`, `filosofia_varia`, `ricorda`, `scorte_sblocca`, `scorte_applica`, `razioni_applica`, `cibo_consuma`, `medicinali_consuma`, `ferita_aggiungi`. L'editor storico distingue gli eventi pronti da quelli documentali. Non equivale a completo supporto da parte del nuovo catalogo unificato.

**Percorso nuovo `miociv-unified-events/2.7` → `UnifiedCatalog44` / `EventLab`:** offre un editor più semplice e idempotenza per occorrenza, ma solo 14 operatori e sette famiglie di effetti. I due cataloghi mantengono registri distinti e controlli diversi: vietato creare doppioni attribuendo lo stesso ID a due runtime.

Il catalogo storico delle azioni ne elenca **14**, ma `priorita_caccia_locale` e `registrazione_cultura` non compaiono nel set operativo `EventAdapter.actions`; altre tre azioni sono esplicitamente future. Non presentare tali azioni come eseguibili senza nuovo handler e validazione.

## 6. Backlog consigliato

| Fase | Priorità | Incremento controllato | Verifica necessaria |
|---|---|---|---|
| A | P0 | Browser e F5 su 2.7, import/export, schema e storici | End-to-end e vecchi salvataggi reali |
| B | P1 | Condizioni globali e locali avanzate: stagioni, scorte regionali, salute, coorti, politiche, conoscenze | Positivi/negativi, regioni disabitate, dati nascosti |
| C | P1 | Portare nel 2.7 in modo atomico e whitelist le nove azioni già note a EventAdapter, una famiglia per volta | Idempotenza, precondizioni, compatibilità col percorso legacy |
| D | P1 | Nutrizione, diritto alimentare, salute, memorie sociali e lavoro | Invarianti `WorkCohorts`, `NutritionCohorts`, priorità cacciatori |
| E | P2 | Fauna, predatori, caccia, esplorazioni, conoscenze del territorio | Non duplicare la sequenza nativa e rispettare l'informazione disponibile |
| F | P2 | Cicli di produzione, attrezzature, abilità e trasferimenti | Coerenza di economie, coorti, regioni e unità |
| G | P2 | Connettere il restante inventario delle 25 schede native, solo a contratti sicuri | Per ogni owner: testo/slot emesso, fase, contesto, ID e scelta |
| H | P3 | Catene di eventi, scelta condizionale, effetti ritardati, editor per tipo e anteprima contestuale | Persistenza, fairness, side-effect una sola volta |
| I | P3 | Documentazione, test multi-browser, migrazioni e promozione su approvazione | Nessuna versione ufficiale modificata prima dell'ok |

**Non nell'obiettivo di adattamento dell'Atlante al Gioco attuale:** cinque meccanismi contrassegnati `futuro` (`infrastrutture`, `tecnologie`, `gruppi-sociali`, `popolazioni-esterne`, `malattie-evento`). Non vanno marcati come regressioni o funzionalità già pronte; servono prima contratti e, dove assenti, meccaniche implementate nel Gioco.

## 7. Conclusione

La precedente valutazione informale «85% versione base / 40% universale» non proveniva da una misura verificabile, dunque **non deve essere usata per pianificare il completamento**.

Il catalogo documentale è ampio; il percorso eseguibile unificato è ancora ristretto. La strategia più efficiente è **riutilizzare le whitelist e gli handler dell'EventAdapter**, portandoli progressivamente nel catalogo unificato e isolando i contratti nativi. Evitare un doppio interprete con effetti duplicati.

**Nessun cambiamento di codice incluso in questa mappatura.** File ufficiali, candidati precedenti, `MANIFEST.json` e `STATO_PROGETTO.md` restano invariati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html)
