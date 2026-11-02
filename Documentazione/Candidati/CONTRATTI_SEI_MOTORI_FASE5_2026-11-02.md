# Contratti dei sei motori principali — Fase 5 candidata

**Fonte analizzata:** `ModularizzazioneFase5/src/gioco/runtime/`, ramo `candidate/modularizzazione-fase5-20261102`. Base: HTML Fase 5 del 2 novembre 2026, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.

Questa mappa descrive le responsabilità **osservate nel codice**, non introduce una nuova architettura e non dichiara che le proprietà dello stato abbiano un proprietario esclusivo. Tutti e sei sono oggetti in script classici, non moduli ES, condividono `S` e altre funzioni globali. La posizione in `manifest.json` determina l'ordine di esecuzione. **Non riordinare arbitrariamente** i frammenti.

| Motore | API principali osservate | Stato letto / modificato | Dipendenze significative | Vincolo da preservare |
|---|---|---|---|---|
| `TechnologyEngine` (`055-technologyengine.jsfrag`) | `ensure`, `available`, `known`, `unlockExperiment`, `authorize`, `progress`, `discover`, `experiment`, `finishDay` | `S.technologyProgress`, `S.unlocked`, `S.day`; risorse della regione `r.material`, `r.animalMaterial`, `r.wood`; quota `shares.artigianato` | `S`, `clamp`, motori del ciclo giornaliero | Non scoprire senza prove pagate e autorizzate; dedurre consumi da scorte reali; niente doppia estrazione nell'alba. |
| `FoodDistributionEngine` (`073-fooddistributionengine.jsfrag`) | `initial`, `normalize`, `current`, `plan`, `hunterPlan`, `fedBirths`, `choose` | `S.foodCustom`, `S.social.collectiveChoice`; dati coorti/sesso e piano lavoro | `DemographyV119`, `DemographySex`, `AGE_BANDS_V119`, `clamp`, `SocialEngine`, `ExperienceEngine` | Le razioni derivano dalla disponibilità reale; precedenza cacciatori solo con scelta sociale e incarichi effettivi; conservare le sei fasce e la distinzione per sesso. |
| `CivEngine` (`087-civengine.jsfrag`) | `createState`, `ensure`, `workers`, `ration`, `takePeople`, `receivePeople`, `workRegion`, `syncGlobalMorale`, `worldMorale` | `r.civ`, `r.pop`, coorti per età/sesso, strutture, attrezzature, risorse regionali, `S.day`, `S.regions` | `NutritionCohorts`, `WorkEngine`, `DemographyV119`, `TechnologyEngine`, `FoodDistributionEngine` e altri motori economici | Preservare migrazioni conservative, lavoro/coorti, produzione, nutrizione e demografia senza inventare dati storici. |
| `SocialEngine` (`126-socialengine.jsfrag`) | `initial`, `normalize`, `remember`, `adoptInstitution`, `adoptFirstPact`, `adoptCollective`, `chooseTraditionFocus` e altre scelte dichiarate | `S.social`, `S.day`, cataloghi sociali, `S.foodCustom`, preferenze del lavoro | `CivEngine`, `FoodDistributionEngine`, cataloghi, motore narrativo | Una decisione deve registrare un solo precedente; le conseguenze economiche sono applicate dai motori competenti, non duplicandole. |
| `EventAdapter` (`128-eventadapter.jsfrag`) | `normalize`, `readParam`, `compare`, `match`, `validateRule`, `validateAction`, `install`, `evaluateNow`, `checkChoice`, `apply`, `resolve` | `S.eventPack`, `S.eventLab`, `S.pending`, `S.eventDone`, dati della partita letti tramite parametri | `CivEngine`, `TechnologyEngine`, `SocialEngine`, registri di operazioni e condizioni | Solo azioni tipizzate validate; niente esecuzione di codice da JSON; applicare gli effetti una sola volta e proteggere le decisioni in sospeso. |
| `ProjectCenter` (`198-projectcenter.jsfrag`) | `rows`, `record`, `valid`, `snapshot`, `show`, `act`, `onActivate`, `persist` | `S.activeProjects`, `S.suspendedTrials`, `S.projectResults`, `S.technologyProgress`, `S.pending`, ledger; persistenza tramite `localStorage` | `EventLab`, `SuspendedTrials`, `renderAll`, `openModal`, `localStorage` | La scheda Progetti è una vista dei registri, non un secondo motore tecnologico. Sospendere non consuma materiali; sincronizzazioni non devono cancellare prove aperte. |

## Confini e criticità

- **Proprietà dello stato condivisa:** `S` è mutabile da molte parti. Quindi “proprietà di un motore” significa oggi responsabilità prevalente, non isolamento reale.
- **Accoppiamento diretto:** `FoodDistributionEngine.choose` aggiorna la memoria sociale; `SocialEngine` richiama sistemi alimentari; `CivEngine.workRegion` coordina motori produttivi. Cambiamenti apparentemente locali vanno accompagnati da prove di regressione trasversali.
- **Patch runtime:** `ProjectCenter` avvolge `EventLab.evaluateNow` e intercetta eventi click nel documento. Il momento in cui viene definito deve restare compatibile con `EventLab`.
- **Test attuali:** compilazione lossless, sintassi di script ricostruiti, controllo di modifica minima; i nuovi test isolati coprono alcuni contratti tecnologici e alimentari. **Non equivalgono** a un test end-to-end delle decisioni, dei salvataggi o delle 100 albe in CI.
- **Rischio del passaggio a API:** un'estrazione in ESM o un'iniezione di dipendenze cambierebbe scope e ordine di inizializzazione. Richiede candidata separata e nuova certificazione funzionale.

## Procedura per una modifica mirata

1. Modificare un frammento sorgente, mai il file `dist/` direttamente.
2. Verificare build, sintassi, test dei contratti e il funzionamento nell'interfaccia reale.
3. Ricompilare un HTML candidato separato dalla baseline, con nuova impronta e relativo rapporto.
4. Non sostituire né la baseline SHA né `main` senza accettazione e test mirati.
