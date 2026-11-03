# Pulizia strutturale Fase 5 — Editor storico Atlante

Base: `95b04e29b23bf9477e8c5aae043eb8e3a0ebccc3`. Gruppo 1, rimozione del renderer storico. Build candidata da 282 frammenti, 3.103.110 byte, SHA-256 `3eba8c6880366020cd62ca5ae856b0c39d8dddb4ab729114924619260fc31084`.

## Audit e rimozione

Nel frammento `src/atlante/runtime/042-unifiedcatalogrules44.jsfrag`, la closure contiene due sottosistemi. L'inizializzazione attiva costruisce e valida il catalogo, espone `AtlasCatalogAPI`, i contratti Studio e il reset delle bozze. Il vecchio renderer `display` costruiva controlli DOM per `catalog44List`, `catalog44Editor`, il selettore delle presentazioni native e il simulatore storico. Le funzioni `eNode`, `field`, `picker`, `button` e `commit` erano private. Le invocazioni di `display` provenivano da `commit`, a sua volta collegato solo ai callback che il renderer avrebbe installato. L'avvio non chiama il renderer e nessuna funzione del gruppo è esportata. Le destinazioni DOM storiche del renderer non sono presenti nella shell attiva. Le letture di catalogo, le scritture localStorage e le mutazioni delle fixture dentro quel gruppo erano raggiungibili solo attraverso quei callback.

Rimossi il gruppo chiuso, la selezione privata `chosen`, la fase di simulazione e un array locale inutilizzato. Il renderer corrente usa l'API esposta, con consumatori nel registro Atlante, nell'editor Studio, nell'importazione progetto e nell'intercettazione di `apply`. Conservati `snapshot`, `validate`, `apply`, `reset`, le rispettive scritture, il messaggio di inizializzazione, i contratti esposti e il reset delle bozze.

La rimozione riduce il sorgente di **492 righe nette e 55.368 byte**. L'HTML candidato si riduce di **57.312 byte**. Il confronto dei template decodificati conferma che il Gioco è identico e che l'Atlante differisce esclusivamente per il frammento descritto. Il JSON canonico è identico, con 91 eventi.

## Elementi conservati

- Validatori, convertitori e contratti dei cataloghi. L'assenza di chiamate testuali per un metodo non esclude un accesso dinamico o un uso durante importazione.
- Chiavi di salvataggio, recupero del catalogo illeggibile, fallback di avvio, importazione e backup portatile. Sono percorsi esposti o coinvolti nella lettura di stati supportati.
- Diagnostica accessibile, dispatcher, listener e implementazioni parallele di Gioco e Atlante. Con template eseguiti in frame separati, la somiglianza tra due implementazioni non dimostra che una sia ridondante.
- Motori, STEP12, testi, catalogo e CSS. La pulizia non comprende una certificazione globale di irraggiungibilità di tutti i simboli. Le aree senza prova sufficiente restano in sede.

## Verifiche

- Build strict, integrità, pipeline con mutazione in copia, contratti dei motori e integrazione con 27 asserzioni superati.
- Chromium con Playwright in profilo isolato, **18/18 prima e dopo**. Nuova partita, editor Atlante, applicazione al Gioco, sospensione, protezione della sincronizzazione durante la sospensione, persistenza, riapertura, ripresa, commit reale unico e sincronizzazione dopo la ripresa.
- Smoke test aggiuntivo. Avanzamento all'alba 6, ricaricamento, apertura Gioco e Atlante, espansione della barra, sincronizzazione e download di Contratto, Atlante e Backup completo. Ripristino dall'alba 7 all'alba 6, nuovo avanzamento alla 7 e catalogo con 91 eventi. Nessun errore JavaScript.
- Compatibilità verificata per il salvataggio unificato nella riapertura del profilo e nel round-trip portatile. Restano fuori copertura tutti i formati storici, ogni variante del flusso Gioco → Atlante e i percorsi di errore dei comandi condizionali. Nessuna simulazione naturale lunga.

Il manifest Fase 5 registra l'impronta della build candidata. Il manifest ufficiale e la release ufficiale sono invariati. La PR è una bozza dipendente dalla #82.
