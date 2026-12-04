# Mio Civ — Catalogo Unificato v4.4 / Gioco v1.62.5 — RAPPORTO CANDIDATO

**Data:** 19 ottobre 2026. **Repository ufficiale:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.
**Stato:** candidati, nessuna promozione. **Ufficiali invariati:** Gioco v1.61, Atlante v3.1; `MANIFEST.json`, `STATO_PROGETTO.md` non modificati.

## 1. File e sorgenti reali

Documenti letti prima di modificare:
- `Documentazione/STATO_PROGETTO.md`
- `Documentazione/ISTRUZIONI_IA.md`
- `Documentazione/ARCHITETTURA.md`
- `MANIFEST.json`
- Rapporto v4.3 / v1.62.4.

Base **gioco** esatta: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_4_Registro_Eventi_Atlante_v4_3_CANDIDATO.html`, blob Git `cf718c4d4ea8f62b458efbd8899c628fb6952222`.

Base **Atlante** esatta: `Atlante/Candidati/MioCiv_Atlante_v4_3_Laboratorio_Eventi_Eseguibili_CANDIDATO.html`, blob Git `3ab643edf3d6703c27bc235cc8571c5e46303f98`.

Nuovi artefatti:
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_5_Catalogo_Unificato_v4_4_CANDIDATO.html`, Git blob `c44de88e0d6aca12bceb66758a451e206a7ada86`.
- `Atlante/Candidati/MioCiv_Atlante_v4_4_Catalogo_Unificato_CANDIDATO.html`, Git blob **`be409c13258fda66a14e5ed9a4237f8a78736e8c`**.
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_4_CATALOGO_CANDIDATO.json`, Git blob `22ec7f8e03e5268faf3583e97372031fdd036e9f`.

## 2. Architettura scelta

**Nuovo formato `miociv-unified-events/2.0`:** un JSON con `schema`, `version`, `events`.
I record hanno una di due modalità mutualmente esclusive:

1. `mode: 'native-presentation'`: i cinque originali pilota e relativi ID/ordine/contratti fissi. Il JSON controlla solo testi, scelte descrittive e varianti ammesse. L'attivazione e la risoluzione restano native.
2. `mode: 'registry'`: nuovi eventi con ID distinto da tutti i 43 ID riservati. Le condizioni e le due operazioni tipizzate autorizzate (`morale.delta`, `chronicle.add`) sono interpretate dal registro fidato, mai da JavaScript esterno.

**Unico catalogo canonico nel gioco:** `S.unifiedCatalog`, salvato dentro la partita. `UnifiedEvents.current()` proietta i cinque eventi nativi dal medesimo catalogo, `EventLab.state().pack` è la proiezione dei record registry. `S.eventLab` contiene esclusivamente `enabled` e `ledger`; vecchie copie `eventLab.pack` vengono eliminate dal normalizzatore. Le vecchie componenti `UnifiedEvents` e `EventLab` restano adapter di compatibilità, **non fonti dei dati autonome della nuova linea**.

**Installazione catalogo:** `UnifiedCatalog44.install()` valida tutti i dati, blocca import se c'è una scelta obbligatoria, verifica collisioni con i vecchi pacchetti `EventAdapter`, salva il catalogo e sospende le nuove attivazioni fino alla riconferma. Il ledger degli ID conclusi resta invariato. In caso di errore di scrittura ripristina catalogo e flag precedenti. Il percorso precedente di sola narrativa 1.1 rimane nel codice come fallback ma non è il gestore principale.

**Editor unico nell'Atlante:** nuovo pulsante visibile `Catalogo eventi unificato v4.4`. Un solo elenco per eventi nativi e nuovi; modifica narrativa nativa con ID/contratti protetti, modifica condizioni e azioni whitelist per nuovi eventi, aggiunta/eliminazione dei nuovi, esportazione/importazione del singolo JSON 2.0, salvataggio locale distinto. I due vecchi editor sono conservati per compatibilità, ma i relativi pulsanti sono nascosti. Recupero conservativo, solo all'apertura iniziale, delle personalizzazioni locali delle candidate v4.1 native e v4.3 laboratorio; nessun salvataggio precedente cancellato.

**Registro ID nell'Atlante:** il vecchio `NATIVE_SLOT_REGISTRY` è interno a `AtlasEditor`. La candidata ora espone soltanto `AtlasEditor.nativeSlotIds()` (copia elenco stringhe), così il nuovo editor può rifiutare collisioni con tutti i 43 ID senza rendere modificabile il registro originale.

**Dispatcher** `UnifiedEventDispatcher` e `resolveEvent` invariati, compresa la risoluzione una volta per evento registry e il ledger persistente salvato insieme a conseguenze e decisione. `SocialEngine`, `PredatorIncidentEngine`, `NutritionCohorts`, `FoodDistributionEngine`, `applyExpeditionEventChoice` e `tick` rimangono invariati nella verifica dei rispettivi blocchi.

## 3. Test realmente eseguiti

**46 test isolati/statici positivi, in quattro gruppi:**

- **18/18** verifiche di schema unificato: validatore del catalogo identico in gioco/Atlante; proiezione 5+1, rifiuto contratti nativi alterati, ID scelta cambiato, token sconosciuti, record duplicati, collisioni con ID nativi, campi e operazioni arbitrarie, delta fuori limiti, stringhe numeriche, modalità inattese, record mancanti e campi radice extra. Accettazione tramite validatori precedenti delle sole proiezioni native v1.1 e registry v0.2. Parsing dei JSON incorporati e sintassi V8 script di entrambe le candidate.
- **7/7** prove isolate sul codice effettivo `UnifiedCatalog44` + `UnifiedEvents` + `EventLab` + `UnifiedEventDispatcher` + `resolveEvent`, con motori esterni simulati: proiezione dati native e registry dal medesimo `S.unifiedCatalog`; installazione modifiche testo nativo; preservazione del ledger; attivazione/conseguenza di morale +2 una volta e riapertura senza riattivazione; rollback dell'import per localStorage pieno; blocco import mentre pending; collisione con un ID di `EventAdapter`.
- **15/15** controlli statici di regressione/struttura: campioni o blocchi identici su `SocialEngine`, `PredatorIncidentEngine`, `NutritionCohorts`, `FoodDistributionEngine`, `applyExpeditionEventChoice`, `tick`, `resolveEvent`, `UnifiedEventDispatcher`; conservazione dei 43 ID; differenze attese in Impostazioni, catalogo nel save, editor visibile; compilazione JS.
- **6/6** test dell'ultimo script HTML Atlante con DOM simulato: inizializzazione, apertura della finestra con 6 voci, aggiunta nuovo evento, modifica titolo di un nativo, esportazione, ripristino. Dopo la prima prova è stata corretta l'accessibilità del registro interno: il test finale usa `AtlasEditor.nativeSlotIds()`.

**NON eseguiti**: sessione end-to-end reale in Chromium/browser delle candidate v4.4/v1.62.5, recupero di archivi storici realmente personalizzati dell'utente, import/upload/download attraverso finestre effettive, prova quantitativa dell'effetto del cibo prioritario ai cacciatori, eventuali effetti delle spedizioni/predatori in partita, doppie schede con stesso salvataggio e stress test. La conferma manuale precedente v4.3/v1.62.4 **non equivale** a questi test nuovi.

## 4. Compatibilità e criticità

- Lo schema 2.0 non è retrocompatibile con l'importazione diretta dei vecchi JSON 1.1 e laboratorio 0.2 tramite il nuovo pulsante gioco: **esportare il nuovo JSON dall'Atlante v4.4**. L'Atlante cerca di recuperare dai vecchi salvataggi locali se disponibili, validando il risultato. Se il recupero fallisce torna al catalogo incorporato.
- Si consiglia nuova partita come già concordato; per le vecchie partite la presenza di `S.eventLab.pack` comporta solo recupero conservativo dei ledgers, non la garanzia di migrazione completa dei cataloghi preesistenti.
- Non sono migrati gli altri 38 eventi nativi né i 335 frammenti storici; il catalogo è unico **per le sei definizioni attualmente migrabili**, non è ancora l'unica fonte di tutti gli eventi del simulatore.
- `NativeSlots`, `NativeNarratives` e `EventAdapter` restano disponibili finché serve la compatibilità, ma **non** possono generare un secondo handler dell'evento registry.
- Il registro delle scelte `WeakMap` native è ancora di sessione; l'idempotenza persistente con ledger è implementata solo per registry. La scrittura di una chiave `localStorage` non garantisce protezione cross-tab.
- Solo 3 condizioni e 2 operazioni tipizzate per i nuovi eventi. Nessun codice JavaScript nei JSON. Le varianti native supportate rimangono limitate alle fasi viaggio/ricerca/ritorno.
- Due editor legacy rimangono nel codice HTML ma non visibili sulla barra; si eliminino solo dopo verifiche di recupero dati/compatibilità, per non perdere lavoro storico.

## 5. Checklist pratica della candidata

1. Apri **Atlante v4.4** e scegli `Catalogo eventi unificato v4.4`: devono comparire i 5 nativi e almeno un evento nuovo.
2. Modifica il titolo di **La Prima Voce** senza cambiare ID; crea e modifica un nuovo evento con operazione di morale.
3. Esporta **un solo JSON** `MioCiv_Eventi_Unificati_v4_4_CANDIDATO.json`.
4. Apri **Gioco v1.62.5** → Impostazioni → `Gestisci catalogo unico eventi v4.4` → Importa catalogo unificato. Verifica **5 nativi + 1 o più nuovi**, attivazioni inizialmente sospese.
5. Attiva i nuovi eventi; avanza fino alle condizioni dell'evento. Verifica la decisione obbligatoria, morale +2 applicato una volta, cronaca e ricarica senza riattivazione.
6. Verifica separatamente la visualizzazione del testo modificato di **La Prima Voce** con conseguenze native normali e non duplicate.
7. Se possibile, controlla `L'Uno e i Molti` e una spedizione: per il test pilota non devono cambiare azioni e indici nativi.

**Rollback candidate:** riaprire Atlante v4.3 e Gioco v1.62.4, già conservati. Nessun ufficiale ha subito modifiche.

**Promozione:** non autorizzata; attendere i test manuali e la valutazione dei rischi.

---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_3_Laboratorio_Eventi_Eseguibili_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_3_Laboratorio_Eventi_Eseguibili_CANDIDATO.html)
- [MioCiv_Atlante_v4_4_Catalogo_Unificato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_4_Catalogo_Unificato_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_4_Registro_Eventi_Atlante_v4_3_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_4_Registro_Eventi_Atlante_v4_3_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_5_Catalogo_Unificato_v4_4_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_5_Catalogo_Unificato_v4_4_CANDIDATO.html)
