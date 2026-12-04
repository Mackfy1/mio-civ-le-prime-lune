# MIO CIV — Rapporto tecnico: conseguenze sociali, culturali ed economiche

**19 ottobre 2026 — Atlante v5.12 / Gioco v1.62.24 — candidati, non promossi.**

## Fonte e base

Prima di intervenire sono stati riletti dal repository privato `Mackfy1/mio-civ-le-prime-lune`, branch `main`, i documenti obbligatori `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, e il rapporto della coppia v5.11/v1.62.23.

**Base esatta:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html` (Git blob `a91afde34ddb4258371e793abbec5bccbf23d2a4`) e `Atlante/Candidati/MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html` (Git blob `600671362b665100dfbf969cfded7da706dc65f2`), relativi cataloghi v5.11.

## Funzioni realizzate

### Contratto dichiarativo unificato

Nuovo formato `miociv-unified-events/2.9`. Le azioni preesistenti continuano ad essere supportate. Un evento nuovo può contenere:

```json
{
  "op": "adapter.action",
  "type": "filosofia_varia",
  "args": {"asse": "openness", "delta": 2}
}
```

I valori sono **dati**, non JavaScript. Il validatore `UnifiedCatalogRules44.clean` del Gioco e dell'Atlante accetta `adapter.action` solo in cataloghi **2.9** con struttura rigorosa; nessuna esecuzione di codice dal JSON. I cataloghi precedenti `2.0–2.8` vengono normalizzati senza cambiare l'identità degli eventi o lo storico di partita.

### Sei handler recuperati dal Gioco

| Azione `type` | Motore esistente | Effetto |
|---|---|---|
| `morale_varia` | `EventAdapter.apply` → `SocialEngine.adjustMorale` | Morale dei campi abitati e memoria della motivazione |
| `filosofia_varia` | `EventAdapter.apply` → `SocialEngine.addPhilosophy` | Punti per asse filosofico, rispettando limiti nativi |
| `ricorda` | `EventAdapter.apply` → `SocialEngine.remember` | Memoria culturale datata nello storico sociale |
| `scorte_sblocca` | `EventAdapter.apply` | Sblocca una politica di scorte |
| `scorte_applica` | `EventAdapter.apply` | Imposta una politica **già sbloccata** |
| `razioni_applica` | `EventAdapter.apply` | Cambia il diritto alimentare; la distribuzione rimane affidata a `FoodDistributionEngine` |

Il nuovo `UnifiedActionBridge512` è **identico testualmente** in Gioco e Atlante e non ricodifica gli algoritmi originali. Espone valori guidati, controllo delle proprietà ammesse, range e valori enumerati. In particolare `scorte_applica` è ammesso solo se la politica è già nota, oppure è stata sbloccata in una **operazione precedente nella stessa scelta**. La sequenza inversa fallisce.

**Contratto atomico:** `EventLab.commit` opera già su una copia `next` e scrive su `localStorage` prima di sostituire `S`. Il bridge cambia temporaneamente il riferimento `S` a `next` solo durante la chiamata a uno dei sei handler autorizzati, ripristinandolo con `finally`. Se una scelta fallisce o il salvataggio viene rifiutato, lo stato reale non riceve né gli effetti precedenti né quelli successivi. Non viene scritto alcun record di scelta risolta fino al commit riuscito.

### Interfaccia Atlante

- Menu guidato `Conseguenza sociale, culturale o economica` con sei azioni.
- Campi specifici per orientamento, valore, motivazione, testo del ricordo, tipo di politica e diritto alimentare.
- Nuovo pulsante `Società e cultura`, sempre nel limite preesistente di quattro conseguenze per scelta.
- L'anteprima calcola i soli effetti locali simulabili e **dichiara gli effetti del bridge come da verificare nel Gioco**, senza inventare risultati o eseguirli nell'editor.
- Chiave locale `miociv-atlante-catalogo-v512`, lettura conservativa delle versioni precedenti.
- Nuovo catalogo demo di **35 eventi**, con cinque esempi di azioni: punti filosofici, ricordo, sblocco + applicazione di una politica, priorità alimentare e morale sociale.

### Perché consumi e ferite non sono in questo blocco

Le tre azioni storiche `cibo_consuma`, `medicinali_consuma`, `ferita_aggiungi` richiedono un contesto di regione abitata, precondizioni cumulative, controllo delle scorte accessibili/protette e capienza dei feriti adulti. Eseguire direttamente `EventAdapter.apply` prima di ricreare l'intero controllo `checkChoice` sul nuovo registro rischierebbe risultati incoerenti. Le tre azioni **non sono state abilitate in 2.9** e restano una priorità per il blocco salute/risorse successivo.

## Verifiche realmente eseguite

**40/40 test statici, dichiarativi e di integrità — PASS:**
- Cataloghi base e demo 2.9 validati.
- Migrazione di ognuno dei formati da 2.0 a 2.8.
- Validazione dei sei nuovi tipi.
- Rifiuto di assi fuori whitelist, delta fuori limiti, testo vuoto, attributi supplementari e politiche sconosciute.
- Precondizioni di sblocco delle politiche.
- **16 moduli preservati identici** alla v1.62.23: `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `HungerEngine`, `SocialEngine`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `CivEngine`, `DemographyV119`, `DemographySex`, `DemographyDiscrete`, `ResourceEventDelta57`, `DemographicEventDelta58`, `PredatorIncidentEngine`.

**15/15 test runtime isolati del nuovo bridge nel `EventLab.commit` — PASS:**
- Prima scelta, recupero pending da salvataggio serializzato, rifiuto di dati extra.
- Applicazione della filosofia una sola volta, seconda occorrenza e conservazione storico dopo ricaricamento.
- Sblocco e applicazione scorte nella stessa scelta; ordine errato e politica bloccata rifiutati senza applicazione parziale.
- Memoria e diritto alimentare associati alla scelta.
- Morale sociale e relativa memoria.
- Fallimento simulato del salvataggio: **nessuna** conseguenza conservata; retry valido eseguito una sola volta.
- Rifiuto di testo contenente template non autorizzati.

Queste prove hanno estratto `EventAdapter`, `UnifiedActionBridge512`, `EventSchedule59` ed `EventLab` dall'**HTML pubblicato**, con servizi esterni simulati e stato sintetico; non equivalgono a un test end-to-end in browser.

**6/6 test runtime degli handler reali `SocialEngine` + `EventAdapter` — PASS:** applicazione su clone di orientamento filosofico, memoria, morale di due campi, sblocco/applicazione scorte, diritto alimentare e conservazione dello stato originale. In questo gruppo sono stati estratti i moduli reali, con simulazione mirata di `CivEngine.worldMorale`.

**Parsing JavaScript e JSON dei due HTML — PASS.** I JSON incorporati e tutti gli script hanno superato la compilazione/parsing preliminare.

**Totale: 61/61 controlli mirati**, con i limiti degli ambienti isolati sopra dichiarati.

### Non eseguiti

- Apertura dei due HTML in browser reale, navigazione dell'editor e relativo controllo dei form.
- Prova F5 reale dopo scelta di più conseguenze e confronto cronache.
- Test end-to-end con salvataggio personale, import/export e comportamento social/economia per più albe.
- Test contro modifiche concorrenti da schede browser differenti.
- Simulazioni di 100 e 360 albe, già sospese.

## Rischi residui

1. La chiamata agli handler utilizza la sostituzione temporanea di `S` durante la **copia di stato**: è stata provata nei sei percorsi attuali, ma future modifiche agli handler potrebbero introdurre effetti collaterali esterni al salvataggio (log browser, chiamate UI). Prima di abilitarne altri ricontrollare purezza e dipendenze.
2. Le conseguenze `morale.delta` e `morale_varia` sono **semanticamente differenti**: la prima è la variazione base preesistente; la seconda usa `SocialEngine.adjustMorale` e aggiorna effettivamente il morale regionale. Evitare di selezionarle entrambe inconsapevolmente per lo stesso risultato.
3. Cambiare il diritto alimentare **non** riscrive i debiti nutrizionali: la futura distribuzione è calcolata da `FoodDistributionEngine`, inclusa la precedenza ai cacciatori quando già prevista dalle decisioni native.
4. Eventi dello stesso ID nei due sistemi `EventAdapter` e `EventLab` restano separati dalla protezione esistente, ma serve ancora verifica browser integrata.
5. La preview offline dell'Atlante non simula in modo completo i sei handler e lo dichiara esplicitamente. Non interpretarla come esecuzione reale.

## Prova manuale sintetica

1. Aprire `Atlante v5.12` e importare il catalogo demo 2.9.
2. Aprire **Un accordo sulle scorte**: controllare **Sblocca politica scorte → Applica politica scorte** nello stesso ordine.
3. Modificare o esportare il catalogo e importarlo nel Gioco v1.62.24 in una **copia** della partita.
4. Attivare gli eventi nuovi. Quando appare la decisione, premere **F5** prima di scegliere; verificare che non si duplichi.
5. Scegliere, premere nuovamente **F5**, controllare che la politica sia impostata **una volta sola** e la scelta sia nello storico.

## Artefatti candidati

- `Atlante/Candidati/MioCiv_Atlante_v5_12_Conseguenze_Guidate_CANDIDATO.html`
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_24_Conseguenze_Atlante_v5_12_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_12_CONSEGUENZE_CANDIDATO.json`
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_12_CONSEGUENZE_CANDIDATO.json`
- `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_12_Gioco_v1_62_24_CONSEGUENZE_CANDIDATO.md`

**Rollback:** tornare alla coppia v5.11/v1.62.23 e al catalogo 2.8 (previa copia salvataggio). Versioni ufficiali Gioco v1.61, Atlante v3.1, `MANIFEST.json`, `STATO_PROGETTO.md` e tutte le candidate antecedenti restano invariati. Nessuna promozione senza approvazione.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html)
- [MioCiv_Atlante_v5_12_Conseguenze_Guidate_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_12_Conseguenze_Guidate_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_24_Conseguenze_Atlante_v5_12_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_24_Conseguenze_Atlante_v5_12_CANDIDATO.html)
