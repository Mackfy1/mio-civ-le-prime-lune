# PR #91 — Audit tecnico costruzioni e ripari (analisi indipendente)

**Snapshot esaminato:** `dd121f7e37d234bd9df8a6fb874ae56025999456`. Documento di analisi, **non modifica il codice, non costituisce un collaudo Chromium**. PR #91 resta draft; main non modificata.

## Risultato operativo

La famiglia degli 8 eventi relativi a **Prime abitazioni** (4) e **Ripari durevoli** (4) dipende da **un'unica catena di simulazione**, non da 8 adattatori separati: **lavoro e materiali → costruzione → capacità dei ripari → usura e permanenza → smontaggio → recupero → esperienza tecnologica**. Suggerimento: un adapter DEV di *storia infrastrutturale* con sottoscenari costruzione/occupazione/smontaggio, pubblicato solo dopo validazione con EventLabRules/UnifiedConditionBridge511.

## Fonti codice ispezionate

- `ModularizzazioneFase5/src/gioco/runtime/087-civengine.jsfrag` — ordine del tick e accumulo `c.technologyExperience`.
- `052-equipmentengine.jsfrag` — `craft`, `wearHousing`, `dismantleShelters`, costo e contabilizzazione infrastrutture.
- `051-constructiontechniqueengine.jsfrag` — ricette e criteri per tecniche edilizie.
- `046-infrastructuretechniqueengine.jsfrag` — ripartizione capacità per tecnica e sincronizzazione.
- `075-emergencyshelterengine.jsfrag` — ricoveri temporanei e relativa scadenza.
- `057-normalizedpracticeengine.jsfrag` — esperienza lavorativa normalizzata, già trattata in #91.
- `133-unifiedconditionbridge511.jsfrag` e `150-eventlabrules.jsfrag` — specifiche delle condizioni e loro valutazione con `EventLabRules.preview`.
- `Documentazione/Candidati/MATRICE_COPERTURA_PR91.md` — condizioni degli 8 eventi.
- `196-mio_civ_save_before_restore.jsfrag` — registro DEV `scenarioAdapters` attuale.

## Contratto dei contatori effettivi

Durante il tick di `CivEngine`:
1. `EmergencyShelterEngine.step` usa per primo parte della forza lavoro, e i ricoveri temporanei **non equivalgono a capacità permanente** `c.infrastructure.ripari`.
2. Il lavoro di smontaggio è riservato separatamente da quello artigiano e riduce il budget disponibile; `EquipmentEngine.dismantleShelters(r,c,commonWork)` rimuove capacità esistente, aggiorna il target e restituisce materiali **solo dalla provenienza registrata in `c.shelterRecovery`**, con un tasso di recupero definito dal motore (30% senza la tecnologia `ripari-durevoli`, 65% con essa).
3. `EquipmentEngine.wearHousing` riduce la capacità `ripari` e degrada proporzionalmente `c.shelterRecovery`. Per i ripari l'usura base ordinaria nel codice è 0,004/alba, ridotta a 0,002 con `ripari-durevoli`; modalità abbandonata triplica il tasso.
4. `EquipmentEngine.craft` assegna la capacità produttiva artigiana ai task per priorità e risorse; costruisce `ripari` tramite lotti/costi e `buildProgress`, aumenta `c.infrastructure.ripari`, contabilizza i consumi e alimenta `c.shelterRecovery.wood/material`. La lavorazione può essere parziale; non trattare `workSpent` come struttura completata finché non è raggiunto il lotto.
5. Il tick accumula una sola volta per alba, protetto da `hx.lastDayRecorded!==S.day`, nel registro `c.technologyExperience`:
   - `shelterBuilt` = incremento positivo di capacità `ripari` dopo usura e costruzione;
   - `shelterWork` = `craft.infrastructureWork.ripari`;
   - `shelterDismantled` = `dismantling.removed`;
   - `dismantleDays` = +1 se smontaggio positivo;
   - `recoveredMaterials` = legna + materiale effettivamente ritornati da smontaggio;
   - `recoveryDays` = +1 se recupero positivo;
   - `shelterWear` = usura dei ripari registrata nel giorno;
   - `shelterOccupiedDays` = +1 se popolazione positiva e capacità `ripari` positiva a quel punto del tick.
   - Il progresso tecnologico su `prime-abitazioni` e `ripari-durevoli` può essere influenzato da lavori e smontaggi; **non attribuire automaticamente tecnologie scoperte** nella fixture.

**Rischio importante:** con tecnologia `ripari-durevoli` cambia anche la velocità di smontaggio (costo del lavoro per capacità .14 invece di .28) e la percentuale recuperata. In scenari per scoprire la tecnologia non assumere che sia già conosciuta.

**Rischio importante:** `shelterOccupiedDays` conta giorni di presenza, non capacità-per-giorno. La soglia 180 richiede una cronologia di almeno 180 albe distinte, non 180 capacità costruite in una sola alba.

## Eventi e condizioni canoniche

Dalla matrice PR #91:

| Evento | Requisiti edilizi | Ulteriore guardia |
| --- | --- | --- |
| `prime-abitazioni-osservazione-ripari` | costruiti >=30; occupazione >=120 albe; capacità >=1 | scheduler 8% |
| `prime-abitazioni-riparo-instabile` | costruiti >=20; occupazione >=60 albe; capacità >=1 | scheduler 8% |
| `prime-abitazioni-giunture` | costruiti >=40; lavoro >=6; capacità >=1 | scheduler 8% |
| `prime-abitazioni-prove` | costruiti >=35; occupazione >=180 albe; capacità >=1 | scheduler 8% |
| `ripari-durevoli-vento` | costruiti >=20; occupazione >=45 albe; capacità >=1 | scheduler 8% |
| `ripari-durevoli-trasporto` | smontati >=10; smontaggio >=2 albe | scheduler 8% |
| `ripari-durevoli-pioggia` | costruiti >=25; occupazione >=90 albe; capacità >=1 | scheduler 8% |
| `ripari-durevoli-riuso` | materiali recuperati >=1; recupero >=3 albe | scheduler 8% |

Queste soglie **non devono essere modificate**. Gli eventi sono stati etichettati `Dipendente da progressione naturale` nella matrice `dd121f7`, non collaudati come preparabili.

## Approccio di implementazione raccomandato

**Non** scrivere direttamente `technologyExperience.shelterBuilt=40` o `shelterOccupiedDays=180`, né aggiungere `c.infrastructure.ripari` senza registrarne lavoro/materiali. Due alternative tecniche, in ordine di preferenza:

**A. Replay in isolamento del sottosistema ripari (preferita se il contratto consente isolare le transizioni):** per ciascuna alba sintetica, usare una transizione controllata che rispetti priorità di lavoro, costi, materiali e lotti; registrare usura, capacità, occupazione, smontaggio e recupero. Attraversare le API `EquipmentEngine` e i registri originali. Se la logica di accumulo è annidata nel tick CivEngine, evitare copia fragile del suo codice: progettare un helper riutilizzabile, senza cambiare l'ordine o gli esiti nel gioco normale, o preferire alternativa B.

**B. Replay di tick ordinari su clone DEV:** configurare popolazione, risorse e direttive, avanzare realmente le albe in un clone sino al raggiungimento delle soglie con i motori originali; pubblicare la fixture solo se convalida tutti gli invarianti e non trascina nel risultato eventi/decisioni non richieste. Questa opzione *non* equivale a una storia sintetica senza conseguenze: ogni tick simula anche nutrizione, demografia, ambiente e altri motori. Occorre quindi governare gli effetti secondari e non mascherarli.

La specifica attuale del preparatore usa clone e rollback per adapter; sfruttare lo stesso percorso. Catalogo completo e input manuali sono vincoli prioritari; nessun popup anticipato artificialmente.

### Piano di test minimo

1. **Build:** scena DEV con risorse sufficienti e nessuna tecnologia edilizia avanzata; vedere produzione effettiva di ripari, consumo di legname/materiali, `shelterRecovery` e `shelterBuilt` coerenti; scenario negativo per risorse/lavoro insufficienti con rollback completo.
2. **Occupazione:** 45/60/90/120/180 giorni distinti, capacità residua positiva nonostante usura; 180 chiamate di registrazione sulla stessa alba devono essere rifiutate.
3. **Smontaggio:** minimo 10 capacità rimosse in >=2 giorni reali/sintetici validati; non smontare più capacità di quella disponibile; lavoro comune riservato.
4. **Recupero:** >=1 unità realmente recuperata in >=3 giorni; il recupero non può superare il valore derivato dal `shelterRecovery` e dal tasso della tecnologia; magazzini aggiornati correttamente.
5. **Eventi:** verificare mediante `EventLabRules.preview` tutte le condizioni degli 8 eventi; scheduler 8% favorevole/sfavorevole con PRNG controllato solo nei test e via dispatcher; un popup con scelta/ledger/persistenza e catalogo completo se ottenibile.
6. **Integrità:** confronto DEV predisposto/naturale, no duplicazione al reload, primo tick reale dopo replay, coorti, scorte, legname, tecnologie, cronologia e metriche.
7. **Rapporto:** per ciascun evento distinguere `soglie predisposte`, `guardia probabilistica superata`, `popup realmente verificato` e `non eseguito`.

## Questioni da chiarire con ulteriori ispezioni prima di scrivere codice

- Individuare la mappatura **esatta** nei lettori di `UnifiedConditionBridge511.readGame` (o estensioni collegate) per `regione.esperienza_ripari_*`, e testarla contro `c.technologyExperience`. Il file 133 contiene le specifiche dei parametri ma, in questa ispezione, non è stata ancora verificata la mappatura applicativa completa; **non darla per scontata**.
- Verificare le soglie effettive e le priorità di `EquipmentEngine.craft` con l'attuale configurazione iniziale, compresi `S.unlocked` e `c.craftGroupPriorities`.
- Verificare eventuali differenze fra `ripari`, `abitazioni` e ricoveri provvisori del motore EmergencyShelter.
- Controllare se il salvataggio e il reloading normalizzano `technologyExperience` e le capacità infrastrutturali come atteso.

## Conclusione

Le 8 schede dei ripari hanno **una catena comune**. Il primo adattatore DEV dovrebbe puntare a **costruzione + occupazione** (6 eventi interessati), poi **smontaggio + recupero** (2 eventi). Un solo dominio con due percorsi di scenario, non 8 implementazioni indipendenti. **Questo report è analisi statica, non prova di fattibilità completa o test di esecuzione.**

Nessun merge su main.
