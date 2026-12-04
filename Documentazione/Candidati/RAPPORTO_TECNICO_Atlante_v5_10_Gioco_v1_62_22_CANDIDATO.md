# Mio Civ — Rapporto tecnico candidato Atlante v5.10 / Gioco v1.62.22

**19 ottobre 2026 — Branch `main` — CANDIDATI, NON PROMOSSI.**

## 1. Origine e riconciliazione

Consultati su GitHub prima delle modifiche: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json` e i due rapporti tecnici concorrenti v5.9/v1.62.21.

**Base di implementazione scelta** (per la struttura più robusta dello storico e per i test runtime documentati):
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Ricorrenze_Atlante_v5_9_CANDIDATO.html` (blob `473fdd842348e8683ea290f0c4705cc5ca136b33`).
- `Atlante/Candidati/MioCiv_Atlante_v5_9_Ricorrenze_CANDIDATO.html` (blob `939f3fe5fb5c9966a6192172866416bbbd8ac927`).
- Cataloghi `v5_9_RICORRENZE_CANDIDATO.json`.

**Seconda variante concorrente da migrare, non da sovrascrivere**:
- `Atlante/Candidati/MioCiv_Atlante_v5_9_Attivazioni_CANDIDATO.html` e gioco `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Attivazioni_Atlante_v5_9_CANDIDATO.html`.
- La versione v5.9 "Ricorrenze" aveva `activation`, massimo 50, intervallo dalla risoluzione e ledger per ID; la versione v5.9 "Attivazioni" aveva `activationPolicy`, massimo illimitato e ledger per occorrenza. Entrambe si presentavano come schema 2.6, pur essendo incompatibili.
- Per eliminare l'ambiguità, questo incremento introduce **schema 2.7** e nomi file nuovi. Nessuna delle due precedenti candidate viene cancellata o sovrascritta.

## 2. Nuovo contratto dichiarativo

Solo per `mode=registry`:

```json
{
  "activation": {
    "mode": "repeat",
    "chance": 25,
    "cooldownDays": 3,
    "maxOccurrences": null,
    "cooldownFrom": "resolved"
  }
}
```

- `mode`: `once` / `repeat`.
- `chance`: numero intero 0–100, tirato **solo se condizioni e cooldown sono soddisfatti**.
- `cooldownDays`: numero intero 0–7200.
- `maxOccurrences`: intero 1–1000 oppure **`null` per illimitato**; per gli eventi singoli il massimo è 1.
- `cooldownFrom`: `resolved` (dalla risoluzione) o `triggered` (dall'attivazione). Una decisione pendente blocca sempre ulteriori attivazioni. Un evento del laboratorio non viene attivato due volte nella stessa alba, indipendentemente dal cooldown impostato.
- Eventi nativi e loro contratti di attivazione originali invariati. Il JSON resta dichiarativo, senza codice eseguibile.

**Migrazione cataloghi:**
- Da `2.0` fino a `2.5`: politica `once`, 100%, intervallo zero, massimo 1.
- `2.6` Ricorrenze: converte `activation` con `cooldownFrom='resolved'`.
- `2.6` Attivazioni: converte `activationPolicy` con `cooldownFrom='triggered'`, preservando anche il valore illimitato.
- `2.7`: campo `activation` con cinque attributi precisi. Attributi imprevisti o valori fuori limite sono rifiutati.

## 3. Implementazione

**Motore Gioco**
- `EventSchedule59`: contratto condiviso aggiornato, senza superare il vecchio limite 50; `history` mantiene tutte le occorrenze memorizzate anziché troncarle a 50. I salvataggi illimitati possono crescere fino alla capacità locale del browser.
- `EventSchedule59.roll`: PRNG Mulberry32 coerente con `WorldGen.rng`, alimentato da sottoseme mondo/ID/alba, senza alterare la sequenza di casualità di fauna/demografia.
- `EventSchedule59.assess`: sceglie la corretta origine del cooldown, tratta `null` come limite illimitato; nessun evento pending duplicabile.
- `EventSchedule59.migrateLedger`: consolida le occorrenze salvate come `ledger[eventId]` e `ledger[registry:eventId:N]` nello storico per ID. La migrazione è idempotente e mantiene `choiceId`, `resourceChanges`, `demographicChanges` e una eventuale scelta pendente.
- `normalizeSave`: usa `migrateLedger` prima di verificare l'eventuale decisione pendente.
- `EventLab.evaluateNow`: guardia `lastActivationDay` persistita nello stesso salvataggio dell'attivazione; impedisce più eventi nuovi del laboratorio nella stessa alba. Effetti/decisioni sono registrati su copia con salvataggio prima dell'assegnazione a `S`.
- `EventLab.commit`: limita il fallback alle vecchie cronache prive di chiave di occorrenza alla prima occorrenza, evitando il collegamento a scelte storiche sbagliate.
- `UnifiedCatalogRules44` e `UnifiedCatalog44.importable`: supporto retrocompatibile e normalizzazione per cataloghi 2.0–2.7.

**Atlante**
- Editor guidato per probabilità, ripetibilità, intervallo, punto iniziale dell'intervallo, numero massimo e illimitato.
- Nuova chiave editoriale `miociv-atlante-catalogo-v510`, recupero non distruttivo da v59/v58 e chiavi storiche precedenti.
- Validatore e scheduler identici testualmente a quelli incorporati nel Gioco.

**Cataloghi**
- Base: 16 eventi.
- Dimostrativo: 25 eventi. Includono singoli, rari, ricorrenti con limite e `braci-senza-fine-v510` (cronaca ricorrente 100%, intervallo 4 albe dall'attivazione, senza massimo).

## 4. Test svolti

**Controlli preliminari — 17/17 PASS:** validazione cataloghi base/demo; sei formati storici 2.0–2.5; conversioni indipendenti dei due formati 2.6; ricorrenza illimitata; differenza tra cooldown dall'attivazione e dalla risoluzione; consolidamento di tre record legacy (di cui uno pending); idempotenza del consolidamento; riproducibilità del sorteggio; identità dello scheduler e del validatore fra gli HTML.

**Parsing dei file pubblicati — PASS:** script JavaScript e JSON incorporati nei due HTML analizzati con V8.

**Test runtime con codice EventLab estratto dall'HTML Gioco pubblicato — 22/22 PASS**, con mock espliciti per browser e servizi esterni:
- Prima decisione e relativo pending; secondo tentativo nell'identica alba impedito.
- Simulazione F5 con serializzazione e recupero da localStorage: decisione ancora presente.
- Prima scelta: legname 10→12, doppio commit rifiutato, ricaricamento senza nuovi effetti.
- Cooldown; seconda scelta: legname 12→14, seconda scelta recuperata dopo ricaricamento e primo storico conservato.
- Terza scelta: legname 14→16, limite 3 rispettato.
- Cronaca 100% ripetuta tre volte rispettando il cooldown, senza decisioni pendenti.
- Due eventi eleggibili: massimo un evento per alba e opportunità al secondo nell'alba seguente dopo risoluzione.
- Simulazione fallimento localStorage sia all'attivazione sia al commit: copia dello stato non confermata; secondo tentativo corretto dopo rimozione del guasto.
- 60 occorrenze automatiche illimitate, con **60 voci storiche**; migrazione idempotente dello storico della stessa partita.
- Estrazione casuale invariabile a parità di seed, evento e alba.

**Confronto statico — 22/22 moduli preservati IDENTICI** alla base Gioco v1.62.21 Ricorrenze: `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `HungerEngine`, `SocialEngine`, `PredatorIncidentEngine`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `UnifiedEventDispatcher`, `CivEngine`, `DemographyV119`, `DemographySex`, `FaunaEngine`, `WorkEngine`, `RegionEngine`, `OriginEngine`, `NativeContracts53`, `DemographyDiscrete`, `ResourceEventDelta57`, `DemographicEventDelta58`.

I test sono **isolati**, con servizi esterni simulati. Non confondere PASS con un ciclo integrato dell'intera simulazione.

**Non eseguiti:**
- Apertura reale e navigazione completa dei due HTML nel browser.
- F5 reale tramite browser in presenza di decisione pendente, cronaca, importazione ed esportazione.
- Recupero di salvataggi reali personalizzati o migrazione di dati da browser diversi.
- Regressione integrata dei sistemi di lavoro, nutrizione, fauna, spedizioni ed eventi nativi.
- Concorrenza fra schede browser e perdita di accesso localStorage.
- Test 100/360 albe, sospesi per decisione dell'utente.

## 5. Limiti e rischi

1. `maxOccurrences=null` permette uno storico non limitato: può diventare grande e raggiungere la quota localStorage. Un errore di persistenza impedisce il commit, senza dichiarare il successo.
2. L'attivazione è transazionale su **una sola scheda**. Non protegge aggiornamenti concorrenti da altre finestre.
3. Eventi con probabilità bassa possono non apparire per lungo tempo, anche se eleggibili.
4. Dopo il cambio dei cataloghi la precedente storia resta associata all'ID evento; rinominare l'ID crea un evento diverso.
5. Se si passa da un cooldown dall'attivazione a uno dalla risoluzione, la prossima alba eleggibile può variare: ora la scelta è dichiarata espressamente.
6. Il controllo di integrità statico non prova tutte le interazioni fra moduli invariati.
7. La coesistenza storica di due varianti 2.6 impone di **non usare il vecchio schema per nuovi cataloghi**: importare gli archivi nell'Atlante v5.10 e riesportare nel formato 2.7.

## 6. Prova manuale breve

Utilizzare una **copia** del salvataggio.
1. Scaricare l'Atlante v5.10 e importare `ESEMPIO_CATALOGO_v5_10_CONCILIAZIONE_CANDIDATO.json`.
2. Aprire la scheda `La custodia continua delle braci`: controllare `100%`, ripetibilità, intervallo `4`, decorrenza dall'attivazione e limite `Senza limite`. Verificare un evento a massimo limitato e uno raro.
3. Esportare il JSON dall'Atlante e importarlo nel Gioco v1.62.22; attivare gli eventi nuovi nel pannello dedicato.
4. Quando appare una decisione nuova, premere F5, verificare che la scelta sia ancora pendente, risolverla; premere nuovamente F5 e verificare che gli effetti non siano raddoppiati.
5. Proseguire alcune albe e verificare la cronaca ricorrente; non devono apparire due attivazioni del laboratorio nella medesima alba.

## 7. Artefatti

- `Atlante/Candidati/MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html`
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_10_CONCILIAZIONE_CANDIDATO.json`
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_10_CONCILIAZIONE_CANDIDATO.json`
- `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_10_Gioco_v1_62_22_CANDIDATO.md`

**Rollback:** conservare e usare la coppia v5.8 / v1.62.20 con cataloghi 2.5. Non importare il formato 2.7 nelle candidate precedenti. File ufficiali Gioco v1.61 e Atlante v3.1, `STATO_PROGETTO.md`, `MANIFEST.json` e tutte le candidate precedenti rimasti invariati. Nessuna promozione.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html)
- [MioCiv_Atlante_v5_9_Attivazioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_9_Attivazioni_CANDIDATO.html)
- [MioCiv_Atlante_v5_9_Ricorrenze_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_9_Ricorrenze_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_21_Attivazioni_Atlante_v5_9_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Attivazioni_Atlante_v5_9_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_21_Ricorrenze_Atlante_v5_9_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Ricorrenze_Atlante_v5_9_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html)
