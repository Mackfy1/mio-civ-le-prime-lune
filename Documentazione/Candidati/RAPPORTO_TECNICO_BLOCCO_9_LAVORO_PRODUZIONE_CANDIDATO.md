# Mio Civ — Blocco 9, parte 2 — Lavoro effettivo e risultati produttivi
**19 ottobre 2026 — candidate non approvate.**

## Sorgenti e pubblicazione
- Gioco base v1.62.32: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_32_Colture_Pesca_CANDIDATO.html` (blob `bd9b3a44ab18c68716e2e6d3c4788a6a147789ce`).
- Atlante base v5.23: `Atlante/Candidati/MioCiv_Atlante_v5_23_Colture_Pesca_CANDIDATO.html` (blob `ca2e4713531d0523e7456791e285d36bbdb34260`).
- Gioco candidato v1.62.33: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_33_Lavoro_Produzione_CANDIDATO.html` (blob `89f89fce86a2a482bab9a23213860e639aec8a00`).
- Atlante candidato v5.24: `Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html` (blob `be11fab154dccc8e227442fadc2ecda45f2b51f3`).
- `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json` e i rapporti precedenti restano riferimenti. Ufficiali, manifest e stato progetto NON modificati.

## Ricognizione
`WorkEngine.plan()` determina le assegnazioni effettive e `WorkCohorts` i gruppi coinvolti; una copia del piano viene conservata in `r.civ.last.workPlan.planned`. Nel report dell'ultima alba `r.civ.last` il Gioco conserva inoltre `harvestByType` (risultati di `RaccoltaEngine`), `harvested` (commestibile raccolto), `fish` (pescato), `farming.harvest` (raccolto agricolo), `lastAlba`. Nessun motore deve essere richiamato per leggere questi valori.

## Modifiche
Contratto `state.check`, 10 condizioni regionali nuove:
- `regione.lavoro_raccolta`, `regione.lavoro_coltivazione`, `regione.lavoro_pesca` → `r.civ.last.workPlan.planned.{raccolta,coltivazione,pesca}`.
- `regione.produzione_commestibile`, `regione.produzione_foraggio`, `regione.produzione_legname`, `regione.produzione_medicinali` → `r.civ.last.harvestByType`.
- `regione.raccolta_alba`, `regione.pescato_alba`, `regione.raccolto_agricolo_alba` → `r.civ.last.harvested`, `r.civ.last.fish`, `r.civ.last.farming.harvest`.
Valori numerici finiti e >=0; richiedono regione abitata, `known>=2` e `lastAlba===S.day-1`. Un dato assente o storico non attiva la condizione. Solo letture: nessuna modifica a produzione, consumo, scorte, fauna o rigenerazione.
Gioco: aggiornati `EventAdapter.readParam`, `regionalParams`, `paramTypes`, `UnifiedConditionBridge511.specs`, titolo HTML.
Atlante: aggiornati `UnifiedConditionBridge511.specs`, nota dell'editor guidato, chiave di persistenza `miociv-atlante-catalogo-v524` con recupero dalla `v523`, titoli. Flow chart, pan/zoom e archivio conservati nel sorgente; non ridisegnati. Schema `miociv-unified-events/3.4` invariato.

## Test effettuati
- Parsing V8 di 4 blocchi Gioco e 9 Atlante, inclusi i JSON incorporati: **PASS 13/13**.
- Contratto delle specifiche identico Gioco/Atlante: **PASS 84 parametri**.
- Mock isolati: assegnazione 4, pescato 3, raccolto 8, zero lavoratori, report vecchio respinto, regione non conosciuta respinta, oggetto di prova non modificato: **PASS 7/7**.
- Due candidate create su `main` e relativi blob riletti: **PASS**.

## Test ancora da svolgere e rischi
- Non eseguiti: prova nel browser del flow chart, pan/zoom, editor, salvataggio cataloghi storici, JSON di import/export, simulazione reale delle albe, test integrati della valutazione di `state.check` in Gioco, migrazione salvataggi e regressione generale.
- **Rischio da validare prioritariamente**: la condizione esige `lastAlba===S.day-1`; verificare in runtime il momento di incremento di `S.day` e della valutazione degli eventi. Se la valutazione avviene prima/dopo rispetto a quanto ipotizzato, le condizioni potrebbero non risultare disponibili. Non ampliare indiscriminatamente la finestra: prima stabilire la semantica dell'alba.
- `planned` indica l'assegnazione conservata nel piano, non il numero di persone identificabili individualmente. `harvestByType` non equivale alle scorte rimanenti; `fish` e `farming.harvest` sono quantità prodotte, non previsioni.

## Compatibilità e rollback
`RegionEngine`, `RaccoltaEngine`, `AgricultureEngine`, `FishingEngine`, `WorkEngine`, `WorkCohorts`, `WorkCustom`, `NutritionCohorts`, `FoodDistributionEngine`, `FaunaEngine`, `NativeSlots`, `NativeNarratives`, `EventSchedule59` e le regole economiche non sono stati modificati.
Rollback alle candidate Gioco v1.62.32 / Atlante v5.23. Prima esportare JSON dell'archivio v5.24 perché la v5.23 non legge la nuova chiave di salvataggio. Nessuna promozione automatica.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_23_Colture_Pesca_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_23_Colture_Pesca_CANDIDATO.html)
- [MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_32_Colture_Pesca_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_32_Colture_Pesca_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_33_Lavoro_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_33_Lavoro_Produzione_CANDIDATO.html)
