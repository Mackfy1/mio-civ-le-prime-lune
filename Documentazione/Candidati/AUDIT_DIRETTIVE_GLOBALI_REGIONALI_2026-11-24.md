# Audit mirato — Direttive generali e regionali per nove professioni

**Aggiornamento implementazione:** completata la Fase 1 sul ramo della PR #92. La seguente analisi è conservata come riferimento storico; risultati e limiti in `COLLAUDO_DIRETTIVE_UNIFICATE_2026-11-24.md`.

**Data:** 24 novembre 2026. **Base esaminata:** candidato `d5ece006bf8e2b02c7e60721b7672b61d3862d9f`, PR #92 in bozza. **Stato:** audit documentale/sorgenti; nessuna modifica al codice.  
**Obiettivo:** capire dove basta un'interfaccia coerente (generale + regioni espandibili), dove serve vera ereditarietà dei parametri, dove servono nuove meccaniche di gioco. Non inventare sottopriorità inesistenti.

## Gerarchia concettuale

1. `S.priorities[k]`: priorità **generale della professione** 0–4; `region.local.priorities[k]` può sovrascriverla per regione già oggi via `effectivePriorities(id)`. Tutte e nove le professioni condividono questo livello. Non creare un secondo controllo generale della professione in ogni finestra.
2. **Priorità interne alla professione:** percentuale/distribuzione del *solo* budget lavorativo già assegnato alla professione. Sono categorie diverse dalle priorità generali e, per molte attività, risiedono nel `civ` regionale.
3. **Scelte operative** (metodo sole/fuoco, preferenze di mandria, piani agricoli): non confondere con priorità numeriche; possono avere override solo se la decisione ha un senso e un consumatore nel motore.
4. Per ogni valore interno introducibile come generale: `effectiveSetting(region,key) = override_regionale ?? default_generale`, facendo attenzione che **0 è un override esplicito**, non assenza di scelta. `inherit` elimina la chiave locale; non copia il valore attuale nel campo regionale.

## Matrice per professione

| Professione | Priorità interna già esistente? | Persistenza corrente e consumo dal motore | Classe intervento |
| --- | --- | --- | --- |
| **Raccolta** | Sì, `commestibile/foraggio/legname/medicinali` | `S.harvest`, `region.local.harvest`; `effectiveHarvest(id)` | **A — UI soltanto**, valorizzazione come generale + regioni espandibili (riutilizzare sistema esistente) |
| **Coltivazione** | NO, non come priorità relative globali/per specie paragonabili a Raccolta | `r.fieldCrops`, lavori semina/cura, `TerritorialCrops.step` con quota `coltivazione` realmente svolta; eventuali politiche agricole distinte | **C — Nuova meccanica** se si vuole competizione/priorità per coltura; **A** solo per visualizzare la priorità professione e i dati dei campi |
| **Caccia** | Sì, per specie osservate/conosciute | `S.hunt`, `region.local.hunt`; `effectiveHunt(id)`, consumo in `FaunaEngine.hunt` | **A — UI soltanto**, preservare filtri conoscenza regionale ed evidenze |
| **Pesca** | NO, nel motore consultato | `shares.pesca` va a `FishingEngine.harvest`, che non espone priorità interne per specie/metodi | **A** per mostrare priorità macro e disponibilità locale; **C** per eventuali priorità specie/metodo: non introdurle ora |
| **Allevamento** | NO, non come preferenze numeriche globali per singola mandria | `c.herds` regionale; `LivestockEngine.allocateCare` determina fabbisogno lavorativo delle mandrie, meccaniche `careShare` e gestione specifica non equivalenti a slider di priorità per specie | **A** per presentare priorità macro, stato mandrie e controlli operativi già esistenti; **C** per introdurre competizione e preferenze globali per mandrie |
| **Estrazione** | Sì, per materiali comuni, argilla, pietra, sale solido, metalli solo se conosciuti | `S.extraction`, `region.local.extraction`; `effectiveExtraction(id)` in `CivEngine`, `extractionPriorityHtml(regionId)` già esiste | **A/B minimo — UI** e verifica dei selettori locali/assenza override: il modello generale/regionale esiste; non spostare l'evaporazione qui |
| **Produzione** | Sì, priorità interna evaporazione + metodo operativo | `r.saltProduction.priority/method`; `SaltEvaporationEngine.settings(r)` legge direttamente `r` | **B — Nuovo livello di ereditarietà** per priorità interna/metodo; solo dopo UI generale + regioni espandibili. Lotti attivi mantengono il metodo già impegnato |
| **Artigianato** | Sì, `c.craftGroupPriorities`, `c.equipmentConfig[k].priority`, abiti/configurazioni | `EquipmentEngine.ensure/craft` legge impostazioni specifiche di ciascun `c`; `craftRegionSettings` è regionale, attualmente scelta con selettore insediamento | **B — Nuovo livello di ereditarietà**, mantenere costi/progressi regionali e visibilità per tecnologie |
| **Costruzione** | Sì, `c.constructionPolicy.new/maintenance`, `c.constructionGroups`, `c.infrastructureConfig[k].priority` | `EquipmentEngine.constructionPolicy/construct/repair/craft` legge impostazioni dirette da `c` | **B — Nuovo livello di ereditarietà**, non solo menu; preservare riparazioni/progressi e 0 disattivato |

**Legenda:** **A** solo organizzazione/controlli UI su meccaniche esistenti; **B** nuovo sistema reale generale + override regionale per una meccanica già funzionante; **C** nuova meccanica di priorità che oggi non esiste.

## Evidenze di codice principali

- `165-seasonalplanning.jsfrag`: `effectiveMap(id,kind,global)`, `effectivePriorities`, `effectiveHarvest`, `effectiveHunt`, `effectiveExtraction`; `localOptions` conserva `inherit` distinto da `0`; `localDirectivesHtml` espone già priorità lavorative, raccolta, estrazione, caccia e politica scorte con override.
- `176-tech_pie_colors.jsfrag`: `extractionPriorityHtml(regionId=null)` prevede visualizzazione generale/regionale; `showExtractionDirective()` presenta oggi solo la vista generale; `showProductionDirective()` usa `saltProductionPanel()` per regioni; `showConstructionDirective()` crea solo `<details>` per ciascun insediamento; `showCraftDirective()` usa selettore di una regione per volta. Modalità differenti, da unificare.
- `086-saltevaporationengine.jsfrag`: `settings(r)` legge `r.saltProduction`; il lotto attivo ha snapshot del metodo, da preservare quando cambia il valore ereditato.
- `052-equipmentengine.jsfrag`: `ensure(c)`, `constructionPolicy(c)`, `repair`, `construct`, `craft` usano direttamente `c`. Costi e progressi appartengono alla regione; solo priorità/configurazioni selezionate devono ereditare.
- `087-civengine.jsfrag`: `FaunaEngine.hunt(r,effectiveHunt(id),...)`, `FishingEngine.harvest(r,id,shares.pesca,...)`, `effectiveExtraction(id)`; `TerritorialCrops` e `LivestockEngine` dispongono di logiche regionali specifiche, senza generalizzazione di preferenze per specie.
- `039-territorialcrops.jsfrag`: lavori su `r.fieldCrops` e quota di coltivazione realmente usata.
- `031-livestockengine.jsfrag`: `allocateCare` calcola richieste regionali dalle mandrie; non trasferire il concetto a una nuova priorità globale per ogni animale senza progetto separato.
- `061-fishingengine.jsfrag`: la pesca prende la quota professionale, senza mappa di sottopriorità.

## Schema UI raccomandato (comune a tutte)

**Generale**, visibile per primo con campi conosciuti e controlli realmente operativi. Segue **Regioni**, ciascuna in `details` inizialmente chiuso. Ogni campo regionale ha menu `↳ Generale (valore)`, `0 (inattiva)`, `1..4`; i campi non applicabili sono assenti o descritti come non disponibili, senza inventare priorità.

Eccezioni:
- Professioni **senza** sottopriorità (Pesca) mostrano solo stato, la priorità macro globale/locale e le informazioni sul rendimento; nessun selettore decorativo.
- **Coltivazione e Allevamento** mostrano lo stato delle colture/mandrie e gli attuali controlli operativi, senza nuove competizioni fittizie.
- Metodi produttivi (sole/fuoco) sono scelte operative *ereditabili* ma non lavoro aggiuntivo; i lotti avviati conservano metodo originale.
- Le priorità della professione rimangono nel pannello Lavori (globale o locale). Nelle direttive dedicate basta mostrare valore effettivo e rimandare al controllo canonico.

## Regole dati per la classe B

1. Aggiungere un namespace generale stabile per le priorità interne necessarie di Produzione, Artigianato e Costruzione; introdurre override regionali **sparsi** per chiave, senza clonare tutti i valori generali.
2. **Separare configurazione** (priority, method) da **stato fisico** (risorse, lotti, durate, progressi, danni e capacità). Quest'ultimo rimane sempre regionale.
3. Leggere **valori effettivi** in tutti i punti che fanno lavoro e diagnosticano carenza, senza mutare il valore base a ogni lettura. 0 regionale prevale sempre.
4. Valori generali cambiano solo insediamenti che ereditano; override locali persistono. Resettare eccezioni alla voce `Generale` rimuove un solo override.
5. Maneggiare eventuale passaggio dai valori regionali già presenti al nuovo modello senza inventare valori: i vecchi salvataggi non sono priorità di progetto, ma preservare le partite candidate e non duplicare campi.
6. Regole di conoscenza/sblocco: specie non conosciute, materiali non accessibili, ricette non scoperte non appaiono solo perché esistono nel catalogo.

## Controlli richiesti per implementazione

- [ ] 2 regioni in eredità: cambia generale, risultato in entrambe.
- [ ] Override di un solo campo in una regione: generale cambia, override resta; altri campi ereditano.
- [ ] Override esplicito 0 distinto da eredità 0; reset su Generale.
- [ ] Salvataggio/ricaricamento e nuova partita; nessun stato persistente ricreato in modo distruttivo.
- [ ] Produzione: metodo ereditato vale sui nuovi lotti, non cambia lotto in corso; conta il lavoro una sola volta.
- [ ] Artigianato: attrezzature e indumenti coerenti con priorità effettive, senza toccare l'infrastruttura.
- [ ] Costruzione: priorità nuove opere/manutenzione/gruppi/edifici effettive, nessuna manutenzione gratuita, 0 disattiva solo il compito.
- [ ] Caccia/Estrazione/Raccolta: riconoscimento regionale, categorie veramente disponibili, consuetudini e priorità macro invariati.
- [ ] Coltivazione/Pesca/Allevamento: nessun nuovo controllo senza effetto o consumo errato.
- [ ] UI regioni inizialmente chiuse, contenuti narrativi in modalità giocatore, misure precise in DEV.
- [ ] Protocollo test essenziale, nessuna campagna lunga salvo necessità.

## Proposta di perimetro per prossima candidata

**FASE 1 (consigliata):** standardizzare l'interfaccia di tutte e nove le professioni, riusare l'eredità A già disponibile, introdurre eredità B per Produzione/Artigianato/Costruzione senza modificare le formule; nei settori C solo mostrare stato e priorità macro esistenti.  
**FASE 2 eventuale, da progettare separatamente:** priorità per colture, per mandrie o per tecniche/specie di pesca, se emergono esigenze di gameplay concrete.

**Nessuna implementazione in questo commit documentale.** PR #92 resta in bozza.


## Esito dell’intervento successivo

Implementati livelli A e B della matrice: nove finestre coordinate, mappe native riusate, namespace generale interno e override sparsi per Produzione/Artigianato/Costruzione. Verificati cambi generali, override 0, reset singolo, persistenza, lettura nei motori, metodi dei lotti invariati e regioni inizialmente chiuse. Nessuna priorità nuova per colture, pesci o mandrie. Stato: PASS tecnico; collaudo visivo manuale in attesa. Nessun merge.
