# Rimozione degli eventi predefiniti — rapporto della candidata

**Data:** 21 ottobre 2026. **Stato:** implementazione candidata nella branch `feat/rimozione-eventi-predefiniti-20261021` (PR #19, bozza). **`main` non modificato.** Origine: sorgenti modulari del Gioco v1.62.101 / Atlante v5.64.

## Obiettivo e risultato della pulizia

La candidata rimuove tutti i 43 eventi nativi predefiniti e i cinque eventi del pacchetto pilota, oltre alle schede di laboratorio preinstallate. Non è più necessario avere almeno cinque eventi per creare o caricare un catalogo. L'Atlante si apre con **zero eventi** e permette di crearne di dichiarativi.

- Cinque JSON eventi azzerati: `src/gioco/dati/unifiedCatalogData.json`, `src/gioco/dati/unifiedEventsData.json`, `src/atlante/dati/unifiedCatalogData.json`, `src/atlante/dati/unifiedV4Data.json`, `src/atlante/dati/atlasData.json`.
- Due JSON laboratorio senza bozze preinstallate: `src/gioco/dati/eventLabData.json`, `src/atlante/dati/eventLabData.json`.
- Le **43 schede storiche** e i **26 collegamenti** dell'Atlante sono stati tolti; rimangono **84 parametri**, **14 definizioni di azioni**, **24 meccaniche**.
- Il registro degli identificatori nativi, i 43 contratti nativi e il vecchio interprete dei cinque pilota non contengono più voci. I nomi `NativeSlots`, `NativeNarratives`, `NativeContracts53` e `UnifiedEvents` persistono come **interfacce di compatibilità inattive**, non come categorie di eventi.
- Le vecchie patch testuali e gli slot contenuti nei salvataggi possono essere conservati ed esportati, ma non applicano più modifiche alla simulazione.

## Le simulazioni rimangono dei loro motori

- `SocialEngine` continua a gestire stato, memoria e audit, senza generare le vecchie decisioni formative.
- `StockEngine` rende disponibili tutte le politiche di conservazione senza il prologo nativo; la politica scelta e le scorte effettive rimangono dati di partita.
- `PredatorIncidentEngine` continua a stimare ed eseguire gli incidenti reali con una reazione prudente automatica (riparo al campo, ritirata durante le attività esterne).
- `ExpeditionEngine` conserva osservazioni, perdite, ritardi e rischi, e risolve le vecchie difficoltà con la prima opzione prudente meccanica, senza mostrare eventi obbligatori.
- Per un ritorno a campo abbandonato il motore recupera automaticamente il campo, le persone e il carico.
- `OriginEngine.assign/activate` continua a generare mondo, fauna ed eventuale spedizione originaria senza prologo narrativo obbligatorio. Il Tutorial lavoro rimane avviabile manualmente, non in automatico.
- `EventAdapter` e i contratti dichiarativi per nuovi eventi restano attivi; non viene eseguito codice contenuto nei JSON.

**Differenza rispetto alla versione precedente:** per predatori, ostacoli delle spedizioni e rientri non è più l'utente a scegliere la risposta. È una nuova politica automatica di fallback costruita con le funzioni originali, **non equivalenza comportamentale per ogni possibile scelta storica**. Questo va tenuto presente prima della promozione.

## Salvataggi precedenti

`normalizeSave` separa vecchi `S.pending` nativi dalla simulazione e li trasferisce temporaneamente a `legacyPendingToResolve`. Prima della prima alba utile il motore gestisce gli effetti meccanici residui di predatori, spedizioni o rientri; non applica scelte sociali mai confermate. I cataloghi salvati sono ripuliti dagli eventi `native-presentation` preservando gli eventi `registry` creati dall'utente. L'Atlante applica analoga filtratura ai propri salvataggi locali; il vecchio esempio `laboratorio-fuoco` non è ripristinato dal Laboratorio.

**Limite:** i test con salvataggi costruiti artificialmente NON sostituiscono una matrice di veri salvataggi storici con coorti, nutrizione, spedizioni, salute e scelte in diverse fasi. Non è corretto dichiarare tali migrazioni completamente certificate.

## Build e verifiche

La PR #19 attiva il workflow `.github/workflows/candidata-eventi-vuoti.yml`. Ricostruisce i due HTML standalone dai sorgenti, aggiorna gli hash dei file candidati, esegue `test_static.mjs` e `browser_probe.py` con Chromium, pubblica le versioni generate come artefatti GitHub Actions e committa il risultato sulla branch solo dopo esito favorevole. **Usare esclusivamente risultati CI e commit verificati** per dichiarare una build funzionante.

Prove implementate:
- Tutti e sette i pacchetti dati iniziali vuoti (cinque cataloghi e due laboratori).
- Parsing JavaScript, JSON, nessuna dipendenza esterna e presenza dei motori essenziali.
- Apertura del Gioco e dell'Atlante offline in Chromium.
- Avanzamento di 15 albe senza pending nativi.
- Sblocco politiche scorte, caricamento vecchia partita, esportazione partita.
- Migrazione di pending sociale e predatore sintetici.
- Creazione di evento `registry` dall'Atlante vuoto e validazione dell'evento nel catalogo del Gioco.

**Non ancora certificati in modo esaustivo:** simulazione di migliaia di albe, ciclo di ogni sottosistema, salvataggi reali legacy, confronto differenziale delle coorti e carichi ecologici complessi, tutte le modalità dell'editor.

## Tracciabilità e rollback

- PR candidata: https://github.com/Mackfy1/mio-civ-le-prime-lune/pull/19
- Branch codice: https://github.com/Mackfy1/mio-civ-le-prime-lune/tree/feat/rimozione-eventi-predefiniti-20261021
- Archivio eventi originali: branch `feat/eventi-v2-documentazione-20261021`, `Documentazione/EventiV2/`.
- Rollback sicuro: continuare ad usare `main` finché la candidata non è approvata. Non promuovere automaticamente la PR.
