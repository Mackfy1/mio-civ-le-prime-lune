# Mio Civ — Rapporto tecnico candidato Atlante v5.4 / Gioco v1.62.16

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune` / `main`. **Natura:** primo *vertical slice* dell'editor guidato e del motore dichiarativo. **SOLO CANDIDATO; non promosso, non ancora verificato manualmente nel browser.**

## 0. Basi e approvazioni

Partenza dai tre file reali della candidata precedente:
- Atlante v5.3: blob Git `80244957a80f1b5446b29e15e83bbd6de914fc98`.
- Gioco v1.62.15: blob Git `d549aa8618bc95b702e233694adc1cc22bb08530`.
- Catalogo v5.3: blob Git `8533407004195e2c4190c4126f3cb9e122482d73`.

Letti i documenti ufficiali `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, il rapporto v5.3 e i file sorgente delle candidate. L'ultima **coppia confermata manualmente** è **Atlante v5.1 / Gioco v1.62.13**. I sei test manuali della candidata **v5.2/v1.62.14** e quelli della candidata architetturale **v5.3/v1.62.15** non risultano confermati dall'utente. Il presente incremento **non sana** tali mancanze.

**Ufficiali intatti:** Gioco v1.61 e Atlante v3.1. Non sono stati toccati `Documentazione/STATO_PROGETTO.md`, `MANIFEST.json` o i due HTML ufficiali.

## 1. Artefatti completi

| Artefatto | Repository | Git blob SHA |
|---|---|---|
| Atlante v5.4 candidato | `Atlante/Candidati/MioCiv_Atlante_v5_4_Editor_Guidato_CANDIDATO.html` | `aec2e46dc3375c50fcfa08bbfc2ed7ab034f789d` |
| Gioco v1.62.16 candidato | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_16_Editor_Guidato_Atlante_v5_4_CANDIDATO.html` | `b70e99f3709d5f66eb96200347db9c9eea72a63e` |
| Catalogo predefinito v5.4 | `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_4_EDITOR_GUIDATO_CANDIDATO.json` | `a6d12d7df6042cdb7f3943a41368660603fd957c` |
| Esempio di decisione e cronaca | `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_4_DECISIONE_CRONACA_CANDIDATO.json` | `559e52b3f8e1d9e4b7a9ed5a20e35cd884073f87` |

Il catalogo predefinito mantiene **15 eventi `native-presentation` e 1 evento `registry`**. L'esempio dimostrativo aggiunge **1 nuova decisione e 1 cronaca automatica**: in totale 15 nativi + 3 registry.

## 2. Contratto di dati e nuove tipologie

Nuovo schema: **`miociv-unified-events/2.1`**. I `native-presentation` restano invariati. Le definizioni `registry` devono ora specificare `delivery`:
- `decision`: 1–4 scelte, ciascuna con operazioni esplicitamente autorizzate; attivazione mediante `EventLab.evaluateNow`, pending obbligatorio, risoluzione atomica tramite `EventLab.commit` e `UnifiedEventDispatcher`.
- `chronicle`: **zero** scelte; quando le condizioni sono vere e i nuovi eventi risultano attivati nel Gioco, produce **una sola** voce di cronaca. Nessuna `actions` a livello evento, nessuna conseguenza meccanica, nessun `pending`.

**Condizioni supportate nella v5.4:** `day.gte`, `population.gte`, `morale.lte`, **`morale.gte`** (nuova). **Operazioni supportate per le decisioni:** soltanto `morale.delta` (intero tra -5 e +5) e `chronicle.add` (testo limitato). Il gioco non esegue codice importato; condizioni/azioni sconosciute sono respinte. I nuovi eventi richiedono l'attivazione esplicita dal pannello del Gioco. Ogni ID è consumato una sola volta, anche dopo il riavvio.

**Migrazione:** i cataloghi `miociv-unified-events/2.0` vengono validati e normalizzati al formato v2.1 con `delivery:'decision'` per gli eventi `registry` precedenti; le definizioni native, gli ID, gli effetti consentiti e il ledger storico rimangono. `UnifiedCatalog44.importable` accetta esplicitamente v2.0 e v2.1; le precedenti rotte per JSON nativi 1.x e laboratorio 0.2 rimangono.

## 3. Modifiche precise

**Gioco**
- `UnifiedCatalogRules44.clean`: schema 2.1, validazione differenziata per `delivery`, migrazione v2.0, condizione `morale.gte`, rifiuto di scelte in cronache automatiche.
- `UnifiedCatalog44.importable`: riconosce schema v2.0 e lo migra attraverso `clean`.
- `EventLab.evaluateNow`: ramo per `chronicle`, con copia di `S`, append di cronaca e marcatura definitiva nel ledger **nello stesso salvataggio locale**. In caso di salvataggio fallito, nessun effetto viene applicato alla partita viva; il ramo `decision` resta distinto.
- `EventLab.event` e `EventLab.commit`: impediscono di trattare una cronaca come una decisione; il dispatcher originale rimane proprietario delle decisioni.
- JSON iniziale `unifiedCatalogData` aggiornato al v2.1 e soli riferimenti versione/editor.

**Atlante**
- Validatore `UnifiedCatalogRules44.clean` identico alla versione nel Gioco.
- Selettore guidato per **decisione con scelte** oppure **cronaca automatica**; creazione della struttura giusta per ciascun tipo, senza inventare handler.
- Condizione guidata `morale.gte`, sezioni esplicative e anteprima interattiva su alba, popolazione e morale **senza modificare lo stato della partita**; quando si sceglie cronaca, l'editor non propone di aggiungere scelte.
- JSON esterno e JSON incorporato allineati; titolo e nome esportazione aggiornati.

**Codice verificato identico rispetto alla base v5.3:** `NativeSlotRegistry`, `NativeSlots`, `NativeNarratives`, `NativeContracts53`, `UnifiedEvents`, `UnifiedEventDispatcher`, `EXP_EVENTS`, `NutritionCohorts`, `WorkCustom`, `WorkCohorts`, `FoodDistributionEngine`, `SocialEngine`, `EventAdapter`, `EventLabRules`, oltre a `expeditionEventPresentation`, `triggerExpeditionEvent`, `applyExpeditionEventChoice`, `normalizeSave`, `baseState`, `tick` e `save`. Questo prova uguaglianza dei blocchi confrontati, non regressione di tutta la simulazione.

## 4. Test tecnici REALMENTE eseguiti

| Controllo | Esito | Precisazione |
|---|---|---|
| Parser JS degli HTML e JSON embedded | **SUPERATO** | Gioco 1 JS + 3 JSON; Atlante 5 JS + 4 JSON; non equivale a prova browser |
| Validatore identico Gioco/Atlante | **SUPERATO** | Input: base v5.4, esempio v5.4 e catalogo storico v5.3/v2.0 |
| Migrazione schema v2.0 → v2.1 | **SUPERATO in isolamento** | Tutti i 16 record standard conservati, nuova proprietà tipizzata `delivery` |
| Validazione del nuovo esempio | **SUPERATO** | 15 nativi + 3 `registry` |
| Quattro payload non ammessi | **RESPINTI 4/4** | Cronaca con scelte, codice aggiunto, tipologia illegale, condizione non autorizzata |
| Runtime cronaca automatica in harness isolato con salvataggio simulato | **SUPERATO** | Prima emissione true, secondo tentativo false, una cronaca, ledger done, nessun pending |
| Errore salvataggio simulato e condizioni non soddisfatte | **SUPERATO** | Nessuna cronaca né ledger nell'oggetto `S` vivo |
| Runtime decisione in harness con dipendenze simulate | **SUPERATO** | Pending, due scelte, commit morale 50→51, cronaca aggiunta, secondo commit respinto |
| Confronto blocchi nativi e meccaniche di base | **SUPERATO** | Tutte le sezioni citate nel §3 identiche |
| Parsing dell'Atlante dopo anteprima interattiva | **SUPERATO** | Non è stato aperto il DOM in browser reale |

**NON ESEGUITI:** apertura HTML nel browser reale, import/export cliccati, evento generato da una vera successione di albe, test reale persistente tra sessioni, simulazione economica lunga e verifica dei vecchi JSON personali reali. I mock del salvataggio non dimostrano la persistibilità su ogni dispositivo.

## 5. Sei prove manuali richieste

1. **Creazione Atlante:** aprire v5.4, creare una decisione guidata e una cronaca automatica, verificare che la seconda non mostri scelte, e modificare le condizioni `morale.gte`.
2. **Anteprima:** modificare alba, popolazione e morale negli input dell'anteprima; verificare esiti coerenti delle condizioni e assenza di modifiche alla partita.
3. **Esportazione/importazione:** esportare catalogo 2.1 e importarlo nel Gioco v1.62.16 dopo backup della partita; confrontare con il file di esempio e verificare che il gioco rifiuti forme illegali.
4. **Cronaca vera:** attivare i nuovi eventi, far avanzare la partita oltre la soglia (o usare un salvataggio di prova), verificare UNA cronaca senza blocco decisionale e nessuna ripetizione dopo avanzamento/ricarica.
5. **Decisione vera:** raggiungere i requisiti dell'evento guidato, risolvere una scelta una volta, verificare morale/cronaca/ledger, salvataggio e ricarica. Non deve esistere doppia applicazione.
6. **Compatibilità/regressione:** importare un catalogo v5.3/v2.0 con personalizzazioni salvate e controllare gli ID precedenti e `laboratorio-fuoco`; verificare lavoro, demografia, coorti, nutrizione, alimentazione, predatori, spedizioni e altre decisioni su più albe. Completare **anche** la verifica ancora pendente delle precedenti candidate v5.2 e v5.3.

## 6. Limitazioni e rollback

La v5.4 non è ancora un interprete per ogni tipo di evento. Sono implementate **due** tipologie programmabili (decisione e cronaca automatica) con un primo set rigoroso di condizioni/operazioni; le tipologie di avviso, spedizione nuova, incontro, prologo, resoconto e tutorial avranno espansioni separate, con handler e fixture di regressione dedicati. Il registro v5.3 continua a vincolare l'aggiunta di nuovi `native-presentation` ai contratti approvati. Le cronache automatiche sono globali e uniche per ID, non hanno ricorrenza e non alterano risorse o morale.

Un catalogo vecchio importato può sovrascrivere personalizzazioni più recenti non incluse nell'import: effettuare sempre backup. Non è eseguita una prova automatizzata di regressione generale. Il test di persistenza nel browser è ancora necessario.

**Rollback:** Atlante v5.3, Gioco v1.62.15 e catalogo v5.3, tutti conservati nel repository. **Versioni ufficiali invariate: Gioco v1.61, Atlante v3.1**. Nessuna promozione.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_4_Editor_Guidato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_4_Editor_Guidato_CANDIDATO.html)
