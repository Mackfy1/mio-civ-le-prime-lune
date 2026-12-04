# MIO CIV — BLOCCO 8 / PARTE 2 — Risorse ecologiche regionali
**19 ottobre 2026 — CANDIDATE NON APPROVATE.** Branch `main`.

## Basi e file pubblicati
- Gioco base: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_30_Ambiente_Clima_Stagioni_CANDIDATO.html`, blob `1ea0e5d26bad88d5d2c00f0b4b2d473002e2e636`.
- Atlante base: `Atlante/Candidati/MioCiv_Atlante_v5_21_Ambiente_Clima_Stagioni_CANDIDATO.html`, blob `80c1d0907d95b52d703620fad2cba01a94cd2e42`.
- Gioco nuovo: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_31_Risorse_Ecologiche_CANDIDATO.html`, blob `d2f9934027d49dc5e22f96420a54de341337a351`.
- Atlante nuovo: `Atlante/Candidati/MioCiv_Atlante_v5_22_Risorse_Ecologiche_CANDIDATO.html`, blob `6ebd4a6da2b999ca30adabae003b14a51f65a562`.
- Letti prima dell'intervento: `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, rapporto parte 1 del blocco 8.
- Gli HTML ufficiali (Gioco v1.61, Atlante v3.1), lo stato progetto e il manifest sono invariati.

## Ricognizione reale
`RegionEngine.createState(id)` crea `region.ecology.resources` per `commestibile`, `foraggio`, `legname`, `medicinale`, ognuna con `stock` (quantità naturale disponibile) e `max` (capacità locale).
`RegionEngine.ensure()` può inizializzare lo stato, quindi NON viene chiamata dal reader; `consume()` modifica `stock` e NON viene chiamata. `dailyRegeneration()` calcola incrementi per terreno, area, pioggia, fertilità, clima e stagione (con feedback foraggio); `tickRegion()` li applica e aggiorna `flora`. Entrambe lasciate inalterate.
Le scorte degli abitanti sono invece `r.food`, `r.wood`, `r.forage`, `r.medicinal`: non equivalgono agli stock ecologici.

## Contratto implementato
Aggiunte dodici specifiche `state.check` a `UnifiedConditionBridge511.specs`, identiche nel Gioco e nell'Atlante; tutte numeriche, regionali, gruppo `Ecologia`:
`regione.ecologia_{commestibile|foraggio|legname|medicinale}_{stock|max|percento}`.
La percentuale è `100*stock/max`, definita soltanto per `max>0`. Le altre due letture ammettono anche zero. Tutte le letture richiedono `r.known >= 2`, `r.ecology.resources[key]` già presente, quantità finite con `0 <= stock <= max`, `max >= 0`; altrimenti ritornano `undefined`, che il bridge interpreta come condizione non soddisfatta, anche usando `ne`. Il bridge preesistente seleziona soltanto regioni abitate (`pop>0`).
Nel Gioco, la whitelist regionale di `EventAdapter.regionalParams`, i relativi `paramTypes` e `EventAdapter.readParam()` sono stati estesi. Non sono state introdotte azioni ecologiche.
Nell'Atlante, le specifiche compaiono nel menu guidato con soglie, confronti e scelta della regione, senza JSON manuale; aggiunta spiegazione della conoscenza territoriale e separazione dalle scorte. Il gruppo ecologico usa le UI esistenti.
Conservato `miociv-unified-events/3.4`. Nuova chiave editoriale `miociv-atlante-catalogo-v522` con fallback `v521` e chiavi precedenti, senza cancellazione dei salvataggi. Il flow chart preesistente è mantenuto per intero, senza sostituzione dell'interfaccia.

## Funzioni e strutture modificate
- Gioco: `EventAdapter.readParam`, `EventAdapter.regionalParams`, `EventAdapter.paramTypes`, `UnifiedConditionBridge511.specs`, titolo HTML.
- Atlante: `UnifiedConditionBridge511.specs`, testo descrittivo del selettore `state.check`, chiave di persistenza e fallback, riferimenti di versione.
- Non modificate: `RegionEngine.createState/ensure/dailyRegeneration/tickRegion/consume`, `WorldGen`, `FaunaEngine`, logica di lavoro, nutrizione, salvataggi Gioco, motori sociali, scheduling, applicazione effetti, registro dei nodi.

## Test eseguiti
- Parsing V8 di **13 blocchi script** (4 Gioco, 9 Atlante): **PASS**; blocchi JSON incorporati interpretati come JSON, script eseguibili come JavaScript.
- Confronto completo delle specifiche `UnifiedConditionBridge511.specs`: **PASS** (68 parametri identici).
- Reader estratto e provato in isolamento: disponibilità normale, insufficienza, esaurimento a zero, percentuale, regione con `known=1`, ecologia mancante, valore negativo, capacità zero per percentuale, assenza di mutazioni ai valori originali: **9/9 PASS**.
- Esistenza del filtro delle regioni abitate `pop>0` nel contratto preesistente: **PASS statico**, non test isolato dedicato.
- Presenza dello schema unificato `3.4`, fallback locale `v521`, dei controlli flow/pan/zoom e della formula originale di rigenerazione: **PASS statico di presenza**, non prova integrata.
- Verificati blob SHA dei due nuovi file pubblicati.

## Test NON eseguiti / rischi
- Click effettivi editor, pan, zoom e flow chart nel browser, import/export del vecchio progetto editoriale v5.21 o JSON storici reali.
- Esecuzione integrata di un evento `state.check` in partita e verifica della selezione della regione disabitata mediante prova runtime.
- Simulazione di albe, crescita/consumo di risorse e regressioni integrali del Gioco; salvataggio, ricarica e migrazioni con file personali.
- La percentuale è un indicatore derivato e può non essere una misura nota dagli abitanti; la soglia di conoscenza 2 è una regola minima già esistente, non una stima realistica garantita.
- Le quantità sono valori tecnici ecologici; la narrazione deve evitare di presentarle come inventari misurati precisamente dalla popolazione.
- I campi `max=0` ammettono quantità e capacità a zero, ma NON una percentuale; evita confronti percentuali in quella situazione.
- Nessuna esposizione della rigenerazione giornaliera prevista: richiederebbe una scelta separata sulla conoscenza del territorio e sulla semantica dei valori derivati.

## Rollback
Tornare alle candidate Gioco v1.62.30 e Atlante v5.21 sopra elencate, senza toccare versioni ufficiali. Prima di aprire il vecchio Atlante, esportare l'archivio v5.22: la v5.21 non legge automaticamente la chiave `v522`. Non promuovere le candidate senza collaudo e approvazione manuale.

## Passo seguente
Dopo verifica dell'interfaccia e partita: **Blocco 9 — Raccolta, agricoltura e pesca**.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_21_Ambiente_Clima_Stagioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_21_Ambiente_Clima_Stagioni_CANDIDATO.html)
- [MioCiv_Atlante_v5_22_Risorse_Ecologiche_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_22_Risorse_Ecologiche_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_30_Ambiente_Clima_Stagioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_30_Ambiente_Clima_Stagioni_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_31_Risorse_Ecologiche_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_31_Risorse_Ecologiche_CANDIDATO.html)
