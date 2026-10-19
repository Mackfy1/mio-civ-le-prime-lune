# Mio Civ — Test approfonditi allevamento v1.62.51
Data: 20 ottobre 2026 — **CANDIDATA NON APPROVATA**.
Base GitHub blob SHA: 69d6582e87db36bc15c9ec98d1ae668f1dd74087.

## Test realmente eseguiti
1. HTML integrale recuperato via GitHub. Parsing del codice JavaScript e dei 3 script JSON integrati: 4/4 PASS con parser JavaScript V8.
2. **LivestockEngine reale** estratto dall'HTML ed eseguito con dati simulati espliciti e metodi del motore originale: 68/68 assert PASS. Contatori di animali: 0, 1, 2, 10, 100, 100000. Fattori alimentari: 0, 0.1, 0.5, 1. Verificati output finiti e non negativi, nascite possibili a partire da 2 animali quando alimentati, fame in assenza di alimento, mortalità ridotta da cure e competenza.
3. **SpeciesExperience reale** estratto dall'HTML: 7/7 PASS. Pratica registrata, limitata a 1, esperienza immutata prima del riepilogo dell'alba, crescita con pratica, calo senza pratica, doppia attività regionale aggregata per massimo, nessuna specie inesistente creata.
4. Ispezione statica: beginBreedingDay precede la simulazione delle regioni, finishBreedingDay viene richiamata dopo; presenti moduli WorkCohorts, NutritionCohorts, FoodDistributionEngine, EventAdapter, NativeSlots, NativeNarratives.
5. Dieci ulteriori test aritmetici su generazioni, progresso e competenza riportati nel rapporto precedente NON sono stati conteggiati tra le 75 asserzioni di questa nuova esecuzione.

## Limiti metodologici
- I test isolati richiamano funzioni originali, ma alcuni dati e dipendenze esterne sono simulati; **non** sono test browser o integrazione della partita completa.
- Un primo banco prova senza mortalitaAnnua ha generato NaN: errore nel fixture di prova, risolto aggiungendo il parametro originale alla specie simulata; successivi 68 test tutti superati.
- I valori 0/30/49/50/80 delle soglie non sono ancora collaudati con salvataggio e gestione effettivi dell'interfaccia.
- Non eseguiti: apertura browser, manipolazione UI, simulazione delle 23 specie con mondo reale, save/load reali, eventi e Atlante, regressioni di coorti, multi-regione completa.
- Invarianti importanti da verificare: schema dei salvataggi, incidenza delle nascite sulle generazioni, accumulo crediti dopo estinzione e ricostituzione, coerenza economica delle risorse e produzione.

## Rischi emersi dalla lettura del codice
- Il registro controlledGenerations rappresenta equivalenti di ricambio, NON generazioni biologiche dimostrate.
- L'incremento della domesticazione in v1.62.50 resta formula di progetto non equivalente a una regola VBA verificata.
- La pratica condivisa usa il massimo delle regioni: scelta diversa dal VBA regionale, da collaudare sotto molteplici insediamenti.
- La v1.62.51 aggiorna esperienza alla fine dell'alba; il calcolo riproduttivo di quella stessa alba utilizza lo stato preesistente o corrente a quel punto, da validare contro sequenza VBA.
- Non è presente una prova affidabile di import/export di vecchi salvataggi o bilanciamento delle 23 specie.

## Esito
Pass parsing 4/4, dinamici reali isolati 75/75. Nessuna approvazione ufficiale. Non modificati HTML ufficiali, Atlante, manifest o stato di progetto.
