# Meccaniche condivise — inventario di preservazione

**Stato della verifica: PARZIALE.** Non è una descrizione certificata di tutti i motori; sono indicati owner, punti di lettura e aspetti osservati. Non si modifica nessun motore in questa fase.

## Sistemi seguiti fino alla scrittura dello stato

### SocialEngine — 20-societa.js
- initial(): istituzione e filosofie iniziali, punteggi cinque assi a 0, flag formative, memoria.
- normalize(): ricostruzione campi legacy, limite punteggi [-9,+9], recupero formative.institutionSelection dalla selezione persistita; per vecchi salvataggi senza scores ricava authority dalla tabella default.
- tick(): seleziona eventi sociali in ordine, rispettando pending, expeditionReports e popolazione; primi tre passaggi analizzati in schede individuali.
- adoptInstitution(): crea istituzione e memoria; adoptInstitutionSelection(): definisce criteri e applica delta ai punteggi.
- remember(): aggiunge memoria sociale con day,kind,text; lista limitata a 100.
- leadershipLearningMultiplier(): legge il fattore della selezione persistita, limitato a 1.05.
- NON eliminare questo motore solo perché la futura narrazione userà un formato dichiarativo. Gli altri eventi sociali richiedono ancora analisi completa.

### StockEngine — 14-razioni-scorte.js:13-87
- Politiche libero, stagionale, inverno, emergenza: choose() sblocca la conoscenza e sceglie la politica, non crea provviste.
- protectedFood rimane quota reale riservata nella regione; plan() usa quantità realmente accantonate e target need*days.
- canSpend/canAccumulate determinano l'accessibilità in funzione della stagione e politica; releaseExact gestisce autorizzazioni dedicate senza creare cibo.
- normalize preserva scelte generali/regionali legacy; senza stockTradition marcatura «partita-precedente».
- Altri collegamenti con FoodDistributionEngine, RationPolicy, HungerEngine, NutritionCohorts da analizzare in schede dedicate.

### SkillsEngine — 07-lavoro-produzione.js:207-260
- La pratica e l'esposizione sono misurate da lavoro reale; abilità per attività, con manualità come formula specifica.
- Un criterio di guida può moltiplicare **solo delta positivi netti**, non i guadagni ipotetici o le perdite. moraleFactor e leadershipLearningFactor sono combinati; valori delle abilità fra 0 e 100.
- Gli esploratori non sono aggiunti alla forza lavoro del campo per le altre abilità, pur contribuendo alla normalizzazione della pratica di esplorazione.
- Il sistema futuro può configurare il criterio, ma non deve ricreare una seconda formula di apprendimento parallela.

### UI, cronache e dispatch — 33-decisioni-eventi.js, 26-eventi-unificati.js, 29-politiche-interfaccia.js:79
- pendingEventData() ottiene l'evento reale dal proprietario; NativeNarratives, NativeSlots e UnifiedEvents ne possono sostituire i testi senza eseguire nuovi effetti.
- UnifiedEventDispatcher mantiene una WeakMap dei pending in sessione: blocca doppia elaborazione dello stesso oggetto, ma non garantisce un commit distribuito o idempotenza storica.
- note() registra un feed fino a 180 voci; SocialEngine.remember conserva al più 100 memorie.
- resolveEvent annota la scelta, cambia pending, salva; gestisce immediatamente il passaggio La Prima Voce → criteri-guide.

### Stato e salvataggi — 28-stato-salvataggi.js
- baseState() crea S.social, S.stockTradition, S.nativeSlots, S.nativeNarratives, S.unifiedCatalog, S.eventLab, S.pending, regioni, coorti, lavoro e nutrizione.
- normalizeSave() mantiene i campi preesistenti e normalizza salute, coorti, tradizioni, scorte, catalogo, slot, pacchetti e pendenti.
- load() tenta miociv-v162-unified-pilot-local, poi legge in fallback miociv-v110-social-local; save(true) scrive sulla prima senza sovrascrivere la chiave storica.
- Mai trattare l'archivio narrativo JSON come equivalente alla partita.

## Sistemi da approfondire PRIMA della ricostruzione

| Sistema | Sorgente primaria da seguire | Stato |
|---|---|---|
| ExperienceEngine | 19-esperienza.js e chiamanti effettivi | parziale (work letto da prima-voce) |
| EventAdapter | 21-eventi-adattatore.js | da analizzare |
| NativeSlots, NativeSlotRegistry, NativeNarratives | 22-narrative-native.js, 23-registro-slot-nativi.js | parziale (binding testi primi eventi) |
| UnifiedCatalogRules44, UnifiedEvents | 25-validatore-catalogo.js, 26-eventi-unificati.js | parziale (nativeStartDay, foundation, presentations) |
| FoodDistributionEngine, NutritionCohorts | 12-distribuzione-alimentare.js, 11-nutrizione-coorti.js | da approfondire |
| WorkCustom, WorkCohorts | 06-lavoro-consuetudini.js, 07-lavoro-produzione.js | da approfondire |
| DemographyV119, DemographySex | 09-demografia-coorti.js | da approfondire |
| HealthEngine e ferite | 12-distribuzione-alimentare.js e motori chiamati | da approfondire |
| OriginEngine | 15-origini.js | **analizzato staticamente**: ORIGINI_MECCANICHE_CONDIVISE.md e quattro schede individuali; test runtime mancanti |
| WorkTutorial | 29-politiche-interfaccia.js | **analizzato staticamente**: tutorial/tutorial-lavoro.md, sei passi + risultati, con trascrizione sorgente; test runtime mancanti |
| PredatorIncidentEngine | 18-incidenti-predatori.js | da approfondire |
| Spedizioni/rischi/rapporti | 16,17,34-spedizioni-percorsi.js | da approfondire |
| Fauna | 02-fauna-ecosistema.js | da approfondire |
| MigrationEngine/trasferimenti/ritorni | 35-trasporti-migrazioni.js | da approfondire |
| CommunitySignals, SeasonalPlanning, HuntingWatch | 29,37 e proprietari | da approfondire |

L'indicazione «da approfondire» è una salvaguardia: la sola localizzazione non certifica formule, callback, persistenza o equivalenza. Il documento va esteso durante l'analisi di ciascuna scheda.
