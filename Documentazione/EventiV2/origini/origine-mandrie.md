# Scheda — Le mandrie oltre le colline

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE su main; test runtime NON eseguiti.** Data 2026-10-21. Contratto origine-mandrie; runtime OriginEngine mandrie. Categoria **origin** (prologo e stato iniziale, non decisione ordinaria). Fonte Modularizzazione/src/gioco/js/15-origini.js:41-105; fonte catalogo Modularizzazione/src/gioco/dati/unifiedCatalogData.json, ID origine-mandrie; NativeSlotRegistry in 23-registro-slot-nativi.js:1. Dettagli comuni in [ORIGINI_MECCANICHE_CONDIVISE.md](../ORIGINI_MECCANICHE_CONDIVISE.md).

## A. Identità e collocazione

Titolo originale: **Le mandrie oltre le colline**, da OriginEngine.title (15-origini.js:73). OriginEngine.assign seleziona in creazione mondo (52-72); OriginEngine.activate applica azioni iniziali e memoria (82-101); OriginEngine.show mostra prologo (102-104), richiamati dal bootstrap in 39-laboratorio-regioni.js:53. Gli ID del catalogo sono per binding del testo, non autorizzano a riapplicare azioni.

## B. Narrazione originale e varianti dinamiche

Apertura composita originale in OriginEngine.description (15-origini.js:74-81):

> Da molte stagioni il popolo vive in queste terre di [bioma in minuscolo], sotto un clima [clima in minuscolo]. Conosce i luoghi attorno ai suoi fuochi e ha imparato a trarne sostentamento.

Si sostituiscono le parentesi descrittive con i valori effettivi di def('r1').type e climate, oppure rispettivamente territorio/mutevole in assenza. Il suffisso narrativo **originale** è:

> Nelle ultime stagioni una parte delle mandrie di [specie scelta] si è allontanata lungo un percorso che si perde oltre i confini conosciuti. Gli animali rimasti sono meno numerosi. Dove siano arrivati davvero non è ancora noto agli abitanti.

Nel codice il nome della specie viene interpolato come valore di S.origin.species, senza parentesi quadre e senza identificarne la nuova sede agli abitanti. Il suffisso sopra descrive il segnaposto per chiarezza.

La schermata porta il kicker «LE ORIGINI DEL POPOLO», l'avviso «Il cammino non è obbligatorio. Solo le terre già conosciute compaiono con informazioni attendibili; quelle oltre i confini richiedono esplorazione.» e il pulsante «Comincia il cammino». Il titolo e la descrizione sono anche riutilizzati nella cronaca e nella memoria sociale. Non inserire segnaposto originale al posto di queste stringhe.

## C. Condizioni, contesto e destinatari

Solo mondo procedurale con almeno una specie non carnivora, quotaAnimale <=0, popolazione faunaInitial nella patria >=50, resaCibo>=0.9 e un territorio confinante climaticamente compatibile. La specie e destinazione sono scelte fra coppie eleggibili con RNG deterministico seed|origini|2.

Il prologo è comunitario, si svolge nella regione patria r1; il ramo è deciso a generazione dello scenario, non in una successiva alba. Tutti gli esiti iniziali dipendono da mondo, seed, terreno/fauna/stato, non da una scelta di un individuo.

## D–F. Scelte e conseguenze meccaniche

L'Origine **non offre scelta fra opzioni al giocatore durante il prologo**. Il pulsante «Comincia il cammino» conferma solo la lettura. La scelta dell'Origine è stata eseguita prima tramite OriginEngine.assign. Conseguenze effettive:

L'effetto determinante avviene in OriginEngine.assign **prima** della partita: count=max(1,floor(herd.count*(0.25+r()*0.15))), moved=min(from[species]-1,count). Se moved>0, sottrae realmente fauna dalla patria world.faunaInitial['1'], aggiunge moved alla fauna iniziale della regione target e aggiorna le specie dichiarate nelle definizioni territoriali; registra S.origin.species, transfer e target. Questo non è un effetto di OriginEngine.activate: al successivo bootstrap vengono soltanto emesse cronaca e memoria della storia. Non attribuire la migrazione a un evento di caccia, non duplicare quantità, non esporre alla comunità la destinazione come conoscenza acquisita.

Tutte le Origini scrivono, con OriginEngine.activate, flag S.origin.activated=true, nota nel feed di tipo cronaca nella r1, memoria SocialEngine.remember('origine', title+'. '+description). Nella UI, la chiusura da closeModal() scrive S.origin.seen=true e salva. Nessun doppio effetto deve nascere da NativeSlots, NativeNarratives o nuovo catalogo. La modalità dati del catalogo è native-presentation; la proprietà di esecuzione resta OriginEngine.

## G. Persistenza e salvataggi

I dati includono S.origin, S.world.origin, seed, campi territoriali e faunistici, activated, seen, social.memory, S.feed e gli eventuali dati aggiuntivi specifici sopra. baseState() in 28-stato-salvataggi.js:2 crea il mondo e assegna l'Origine. load/normalizeSave (28-stato-salvataggi.js:6-104) mantiene i dati della partita; bootstrap in 39-laboratorio-regioni.js:53 richiama activate e show con guardie. Segnare **activated** non equivale a **seen**: il secondo si aggiorna solo chiudendo il prologo. Non è stata verificata una transazione di recupero da crash fra le due fasi. La compatibilità con veri salvataggi legacy richiede test.

## H. Collegamenti e dipendenze

Predecessore tecnico: WorldGen e baseState. Segue il prologo OriginEngine.show (se visto=false), poi WorkTutorial.start al giorno 1 se ancora non visto. Le emissioni cronaca/memoria dipendono da note e SocialEngine, non trasformano l'Origine in un'altra decisione. Sistemi da preservare: OriginEngine, WorldGen, regioni, fauna, eventuali spedizioni, coorti, UI prologo, feed, normalizzatori del save.

## I. Separazione fra narrativa e meccanica

**Sostituibili in futuro:** titolo, apertura/bioma, suffisso narrativo, notifica e testi dell'interfaccia. **Meccaniche del Gioco, da non eliminare:** selezione e assegnazione del mondo, guardie di eleggibilità, persistenza, mutazioni del territorio/coorti/spedizioni appartenenti ai motori originali, caricamento e normalizzazione. **Miste:** OriginEngine.assign/activate combinano configurazione e conseguenze; la futura migrazione dovrà astrarre senza eseguirle due volte. **Legacy:** identificatore origine-mandrie, runtime mandrie, S.origin e seen/activated, testi sostituiti via slot.

## J. Specifica futura NON implementata

Un nuovo formato dichiarativo dovrà collegare il prologo all'origine già selezionata, interpolare bioma/clima/specie da lettori reali, mostrare un solo comando di conferma, e conservare l'esecuzione iniziale del proprietario originario separata dall'apertura della finestra. Dovrà mantenere i dati persistenti, flags e fallback, impedire duplicati al reload e non creare una seconda simulazione geografica, demografica o faunistica.

## K. Test di equivalenza (PROGETTATI, NON ESEGUITI)

Seed+stato iniziale fauna prima/dopo assign: stessa specie, target e moved; quantità conservata per la specie nei due territori; from>=1. Vincoli count>=50 e compatibilità climatica. All'avvio activated/seen confermare sola narrativa/memoria, nessuna seconda sottrazione alla fauna. Dopo salvataggio verificare world.faunaInitial, reg.faunaState, S.origin.species/transfer/target, conoscenza territoriale ancora coerente.

Confrontare intero stato JSON iniziale, stato dopo prologo e stato dopo salvataggio/ricaricamento, riferimenti a cronaca, sistema tutorial e dati critici delle coorti. Il valore della narrativa deve poter cambiare senza cambiare il motore. **Eseguita solo ispezione statica del codice originale; test nel browser e regressioni reali restano mancanti.**
