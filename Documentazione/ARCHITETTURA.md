# Architettura — Mio Civ — Le Prime Lune

> **Architettura di sviluppo Fase 5 — 2 novembre 2026.** La distribuzione ufficiale resta **un unico HTML standalone Gioco + Atlante**. I sorgenti riproducibili sono `ModularizzazioneFase5/src/` (282 frammenti ordinati), ricomposti da `ModularizzazioneFase5/tools/build.py`; `ModularizzazioneFase5/manifest.json` definisce l'ordine. La build baseline è **identica byte-per-byte** a `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`. La cartella storica `Modularizzazione/` (due HTML) non è la fonte di sviluppo della Fase 5. I frammenti JS **non sono ESM isolati**: mantengono scope condiviso, dipendenze implicite e ordine d'esecuzione. Riferimento delle responsabilità e dei test: `Documentazione/Candidati/CONTRATTI_SEI_MOTORI_FASE5_2026-11-02.md` e `CERTIFICAZIONE_BROWSER_NATIVO_EVENTLAB_2026-11-02.md`. I capitoli sottostanti non aggiornati descrivono anche architetture storiche: questa nota ne chiarisce il contesto, senza cancellarli.


> **Stato architetturale corrente — 2 novembre 2026.** La Fase 5 approvata è distribuita come **un solo HTML standalone** che ospita Gioco e Atlante Studio. La fonte ufficiale è nel percorso `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html` e in `MANIFEST.json`. I capitoli che descrivono la distribuzione a due HTML e `Modularizzazione/src` sono riferimenti storici, non la baseline di sviluppo corrente. Il catalogo eventi dell'Atlante è autorevole; il Gioco applica gli effetti attraverso i suoi motori. Verifiche di sincronizzazione durante prove sospese ancora da completare.


Documento di orientamento **basato sulla versione v1.61 unificata presente nel kit**. Indica dove cercare nel codice: non sostituisce la lettura della sorgente prima di cambiare una funzione.

## A. Forma attuale

Il gioco è **un singolo HTML autonomo** con struttura visiva, CSS e JavaScript integrati. L’Atlante è un **secondo HTML autonomo** che mantiene un proprio archivio editoriale. Non esiste in questo snapshot una struttura modulare `src/` o un sistema di build: non presumere file `.js` separati già presenti.

Nel motore del gioco, la variabile `S` rappresenta lo stato corrente; `ui` conserva lo stato di interfaccia. `baseState()`, `normalizeSave()`, `load()` e `save()` gestiscono creazione, migrazione e persistenza della partita. La chiave locale del gioco è `miociv-v110-social-local`. Il browser conserva dati per origine e profilo: aprire un file su un altro PC **non trasferisce automaticamente i salvataggi**.

## B. Moduli e interdipendenze

| Ambito | Funzioni / oggetti da cercare | Dipendenze da preservare |
|---|---|---|
| Mappa, territori e mondo | `WorldGen`, `RegionEngine`, `EXCEL_REGION_MODEL` | Dati regionali, risorse e stato delle regioni |
| Fauna | `FaunaEngine`, `EXCEL_FAUNA_MODEL` | Consumi reali, popolazioni, pressione predatoria e migrazioni |
| Economia | `EconomicVBA`, `WorkEngine`, `RaccoltaEngine`, `EquipmentEngine` | Lavoratori disponibili, priorità e risorse |
| Consuetudini lavorative | `WorkCustom`, `WorkCohorts` | Attività abilitate, età, sesso, assegnazioni quotidiane |
| Demografia | `DemographyV119`, `DemographySex` | Coorti aggregate, età mensile, natalità e decessi |
| Fame e alimentazione | `HungerEngine`, `NutritionCohorts`, `FoodDistributionEngine`, `RationPolicy` | Cibo reale, precedenze culturali, salute e lavoro |
| Agricoltura / animali | `AgricultureEngine`, `LivestockEngine`, `FishingEngine` | Cicli, risorse, lavoratori e abilità |
| Società | `SocialEngine`, `ExperienceEngine`, `OriginEngine` | Scelte e memorie basate su fatti documentati |
| Incidenti | `PredatorIncidentEngine` | Scelte native e conseguenze reali |
| Nuovi eventi | `EventAdapter` | Esecuzione solo di azioni/condizioni supportate |
| Narrativa originale | `NativeNarratives`, `NativeSlotRegistry`, `NativeSlots` | Testi in uscita, **mai** duplicare meccaniche |
| Interfaccia e avvisi | `pendingEventData()`, `note()`, `showSettings()` | Finestre, cronaca, JSON e blocchi decisionali |

## C. Nutrizione e lavoro: particolare attenzione

- Le persone non sono oggetti individuali persistenti: `DemographySex` gestisce conteggi aggregati per sesso e mese di età.
- `WorkCohorts` determina chi è disponibile ogni alba e su quali attività può lavorare, rispettando `WorkCustom`.
- `NutritionCohorts` conserva un **debito nutrizionale medio per mese di età e sesso**: non sono 2.424 personaggi né carriere persistenti. Il ramo è attivo nella presenza della scelta sociale `effect.type === 'priorita_cacciatori'`.
- `FoodDistributionEngine` gestisce le quote alimentari senza inventare provviste. La precedenza ai cacciatori usa quelli **realmente assegnati** e poi distribuisce il resto secondo il diritto alimentare esistente.
- Non spostare in modo implicito lavoratori o cibo a favore della caccia. Il consumo e la distribuzione sono meccaniche separate.

## D. Architettura dell’Atlante e dei JSON

Nel file dell’Atlante:
- I dati degli eventi sono incorporati in `<script id="atlasData" type="application/json">…</script>`.
- L’editor v3.1 salva localmente sotto `miociv_atlante_eventi_v3_1`, con recupero conservativo da `miociv_atlante_eventi_v3_1_candidato` e `miociv_atlante_eventi_v3_0` oltre alle chiavi precedenti. I dati locali non sono incorporati nell’HTML.
- Le **43** schede native sono descritte dal registro `NATIVE_SLOT_REGISTRY`.
- Esportazioni differenti hanno scopi differenti: progetto editoriale, testi collegati, e pacchetto eventi.

Nel file del gioco:
- `NativeSlotRegistry` corrisponde al registro dell’Atlante per questo snapshot.
- `NativeSlots` valida `miociv-native-slots/2.0` e applica i campi usando `slotId`. Dove disponibile, la mappatura delle scelte usa un ID tecnico; in altre parti usa l’indice/posizione, perciò non presumere una corrispondenza semantica garantita dopo modifiche del motore.
- `NativeNarratives` mantiene il formato legacy `miociv-native-texts/1.0`, che cerca frammenti di testo e può non trovare una corrispondenza.
- `EventAdapter` lavora con `miociv-event-pack/2.0`; non convertire gli eventi originali in nuovi pacchetti senza una decisione esplicita.

**Esempio di slot verificato:** `primo-patto/choice/scorte_comuni/description`.  
**Esempio di compatibilità importante:** la terza scelta in `uno-molti` conserva l'ID storico nel registro ma l’editor v3.1 ne documenta il significato v1.61 («Nutrire prima chi va a caccia»). La mappatura resta posizionale, quindi non rinominare ID né cambiare ordine senza una migrazione esplicita. Vedi `STATO_PROGETTO.md`.

### Flusso di personalizzazione

```text
Atlante v3.1 → modifica un campo collegato → esporta JSON miociv-native-slots/2.0
         ↓
Gioco v1.61 → Impostazioni → Testi con ID stabili → importa il JSON
         ↓
NativeSlots applica il testo al momento della visualizzazione dell’evento
```

L’importazione produce **dati salvati nel browser**. Se vuoi che diventino predefiniti del gioco distribuito, occorre un’integrazione esplicita nel codice/nei dati iniziali dell’HTML, conservando la possibilità di aggiornamenti successivi e documentando la precedenza dei profili locali.

## E. Salvataggi e migrazione

Il codice migra partite più vecchie tramite `normalizeSave()`. Il profilo `S.nativeSlots` può essere ricaricato dai dati salvati e dal profilo globale locale. Nelle nuove versioni preservare i campi introdotti dalle v1.60/v1.61, inclusi `workCustom`, debito alimentare e profili narrativi.

**Non confondere:**
- `Esporta partita`: dati correnti della simulazione.
- `Progetto JSON` dell’Atlante: progetto per riprendere il lavoro editoriale.
- `Testi collegati al gioco`: pacchetto di testi applicabili.
- `HTML`: programma e dati predefiniti, non equivalente ai JSON sopra.

## F. Sviluppi architetturali futuri (non implementati nel kit)

In futuro converrebbe dividere il monolite HTML in moduli per economia, demografia, società, eventi e UI, introducendo una build che generi sempre un HTML distribuibile. Questa è una **proposta**, non lo stato attuale. Migrare a moduli dovrebbe avvenire in una versione dedicata con test di regressione, senza modificare contemporaneamente le regole del gioco.


## G. Architettura di sviluppo ufficiale — 20 ottobre 2026

I paragrafi A-F descrivono l'architettura storica v1.61. Da ora la fonte tecnica e `Modularizzazione/src/`: 40 frammenti JavaScript Gioco, 13 Atlante, CSS, JSON e template distinti; `Modularizzazione/config/` conserva l'ordine delle inserzioni, `Modularizzazione/tools/build.py` genera due HTML autonomi offline in `Modularizzazione/dist/`. I frammenti JS non sono ESM e non sono eseguiti individualmente. Alcune macrosezioni restano intenzionalmente contigue. Distinguere la promozione dell'architettura dal collaudo funzionale incompleto delle candidate v1.62.101/v5.64. Rapporto in `Documentazione/Candidati/RAPPORTO_MODULARIZZAZIONE_LOSSLESS_2026_10_20.md`.

## H. Vincoli architetturali sulla scoperta e sulla conoscenza — 27 ottobre 2026

Riferimento normativo del progetto: [Principi fondamentali — Scoperta e conoscenza](MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md). Questa sezione è **vincolante per gli sviluppi futuri**; i paragrafi storici A–F descrivono versioni precedenti e non autorizzano una UI onnisciente.

1. **Verità simulata vs conoscenza percepita.** I motori conservano stato fisico e regole indipendenti dal sapere dei gruppi. La presentazione al giocatore usa soltanto osservazioni, ipotesi, esperienze e conoscenze disponibili alla comunità; non leggere direttamente variabili nascoste per rivelarne spiegazioni o probabilità.
2. **Modello concettuale distinto.** Osservazione, ipotesi (anche errata), esperienza accumulata, conoscenza e tecnologia sono stati/concetti differenti. Non trattare un evento come sinonimo di tecnologia scoperta o un livello numerico come verità nota.
3. **Scoperta emergente.** Le tecnologie possono avere più percorsi di apprendimento, prove fallite e risultati differiti. Lo sblocco deve derivare da condizioni ed esperimenti realmente risolti dal Gioco; nessuna risposta editoriale garantisce da sola una tecnologia, salvo un meccanismo esplicitamente progettato e approvato.
4. **Confine Atlante–Gioco.** L'Atlante possiede testi, eventi, condizioni, scelte, concatenamenti e dichiarazioni tecnologiche editabili; gli adattatori validano operazioni tipizzate e i motori competenti applicano gli effetti una sola volta. Nessuna formula concorrente per consumo, crescita, deterioramento o altre conseguenze già governate dal Gioco.
5. **Diversità delle civiltà.** Ambiente, conoscenze e risorse governano le possibilità: agricoltura e sedentarietà non sono requisiti universali o percorsi obbligati. Le comunità nomadi conservano saperi; i terreni e le infrastrutture restano legati alle regioni secondo le regole dei motori.
6. **Informazione progressiva e verificabile.** Le interfacce non devono rivelare tecnologie ignote, percentuali reali di successo o cause nascoste. Devono però offrire riscontri osservabili dei tentativi, così da consentire apprendimento invece di casualità incomprensibile.
7. **Evoluzione controllata.** Una nuova meccanica richiede intervento esplicito nei motori e nei contratti condivisi, non codice nei cataloghi narrativi. Per ciascuna tecnologia usare matrice prerequisiti → operazioni → adattatore → motore → effetto, con test di mancata doppia applicazione.

Questi sono **vincoli di design e implementazione**, non un'affermazione che tutti i motori correnti li soddisfino già. Ogni scostamento osservato va registrato e corretto in una candidata verificata; non riscrivere retroattivamente la cronologia tecnica.

### Tempo assoluto e calendario conosciuto — integrazione del 27 ottobre 2026

- **Tempo assoluto del motore:** dalla prima alba fino al massimo di **300 anni complessivi**, conteggiati secondo il calendario interno reale del Gioco. Questo limite non dipende da tecnologie, eventi, calendari adottati o perdita delle conoscenze; non va azzerato o posticipato.
- **Percezione della comunità:** inizialmente il giocatore vede soltanto riferimenti temporali effettivamente conosciuti (albe, stagioni, ricorrenze). Non esporre un anno assoluto onnisciente nell'interfaccia ordinaria.
- **Misurazione degli anni:** il conteggio calendariale esplicito emerge da una o più conoscenze/tecnologie da progettare nell'Atlante con osservazioni, prove e condizioni coerenti; non rappresenta uno sblocco automatico a data fissa.
- **Epoca del calendario:** quando la comunità adotta una datazione, il calendario visibile può partire da un nuovo riferimento (es. Anno 1 della prima datazione), senza rivelare retroattivamente i decenni assoluti trascorsi. Eventuali revisioni o calendari alternativi non mutano il tempo simulato.
- **Fine partita:** raggiunti 300 anni assoluti, il Gioco conclude e genera l'epilogo; non è necessario che la comunità abbia imparato a contare gli anni. L'epilogo può utilizzare i dati storici interni, distinguendo la ricostruzione finale dal sapere posseduto durante la partita.

**Stato:** principio progettuale vincolante; il calendario culturale e il blocco automatico a 300 anni non sono per questo dichiarati implementati o testati.
