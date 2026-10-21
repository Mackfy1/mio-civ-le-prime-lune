# Ricognizione al di fuori dei 43 contratti nativi

**Stato: ricerca preliminare, NON censimento esaustivo di tutte le emissioni runtime.** Distinguere «evento decisionale» da «cronaca/avviso prodotto da un motore» e da «evento di laboratorio».

## Risultato certo — catalogo, registro e indice

Da lettura e confronto programmatico dei file main:
- Modularizzazione/src/gioco/dati/unifiedCatalogData.json: 44 record, dei quali 43 mode=native-presentation e 1 mode=registry.
- Il record escluso dai 43 è **laboratorio-fuoco**, titolo «Il consiglio presso il fuoco», esempio dichiarativo/laboratorio. Condizioni giorno>=12 e popolazione>=20; scelte ascoltare (morale.delta +2 e cronaca di laboratorio) o rimandare (morale.delta -1). **Non classificarlo come quarantiquattresimo nativo storico**, né confondere la sua eseguibilità come registry con SocialEngine.
- Modularizzazione/src/gioco/js/23-registro-slot-nativi.js: NativeSlotRegistry contiene esattamente 43 ID, corrispondenti alle 43 voci native.
- INDICE_CENSIMENTO.md sulla branch documentale contiene esattamente gli stessi 43 ID.

**ATTENZIONE:** una corrispondenza di ID non garantisce che tutte le cronache/avvisi emessi dai motori abbiano una scheda dedicata né che il gioco li consideri «eventi» nel senso richiesto all'Atlante.

## Emissioni ulteriori individuate nel codice — da classificare approfonditamente

Questi sono **titoli/azioni di note()**, non nuove decisioni censite e non necessariamente eventi da trasferire. Il punto di emissione è parte del codice dei rispettivi motori.

| Testo o emissione | Dove appare in main | Classificazione preliminare |
|---|---|---|
| «Una consuetudine sul lavoro» | 06-lavoro-consuetudini.js:17 | cronaca associata al motore consuetudini, verificare predecessore e side-effect |
| «Una ferita ha avuto conseguenze fatali» | 12-distribuzione-alimentare.js:195 | avviso sanitario derivato da una conseguenza reale, NON automaticamente una scelta |
| «Le ferite si rimarginano» | 12-distribuzione-alimentare.js:197 | cronaca di guarigione, NON autonomamente una scelta |
| «Avvicinamento rinviato» | 13-civilta.js:57 | avviso per lavoro non disponibile, verificare chiamante |
| «Un accordo di lavoro riveduto» | 20-societa.js:405 | cronaca indiretta da meccanica sociale, NON nuovo trigger autonomo |
| «Spedizione partita» | 34-spedizioni-percorsi.js:182 | cronaca di partenza con variabili dinamiche |
| «La comunità abbandona il campo» | 35-trasporti-migrazioni.js:80 | cronaca di trasferimento/abbandono, persistente tramite motore |
| «Risorse in viaggio» | 35-trasporti-migrazioni.js:121 | cronaca di spedizione di risorse |
| «Le risorse sono arrivate» | 35-trasporti-migrazioni.js:123 | cronaca di consegna, non nuovo evento decisionale |
| «I portatori sono rientrati» | 37-impostazioni-interfaccia.js:53 | cronaca del rientro del trasporto |
| «La caccia non dà risultati: [specie]» | 29-politiche-interfaccia.js:155 | segnale specie-specifico e possibile copertura nel contratto prede-non-trovate |
| «La caccia alla specie [specie] riprende» | 29-politiche-interfaccia.js:146 | cronaca dinamica e possibile copertura nel contratto prede-tornate |

Questa lista nasce da una scansione di invocazioni note() nei moduli interessati. Sono da verificare: il contesto di ogni trigger, la categoria, eventuali altri testi generati con template string e le scritture effettive compiute prima della note(). In particolare, una voce già inclusa in un contratto aggregatore **non va duplicata** come meccanica autonoma: segnare «coperto da», eventuale alias, e mantenere i frammenti nel futuro catalogo narrativo.

## Famiglie già note ma non ancora analizzate completamente

- SocialEngine genera undici contratti sociali ma anche cronache derivate da varie scelte.
- Lavoro/salute/ferite emettono cronache autonome da processi di alba.
- Spedizioni e predatori usano pending e report proprietari.
- Le quattro Origini sono ora documentate individualmente con la separazione tra assegnazione del mondo e presentazione del prologo.
- Tutorial lavoro è ora documentato con i sei passaggi, settimo schermo risultati e funzioni reali WorkTutorial; servono ancora test runtime.
- Cambi stagionali, fame, caccia, rientri e migrazioni producono segnali e cronache.

## Procedura per chiudere il censimento

Per ogni candidata: leggere funzione emittente e suo chiamante, identificare trigger e dati letti; stabilire se è una decisione, un segnale, una cronaca, un report, una variante di contratto esistente o un normale output del motore. Se non coperta, assegnare identificatore documentale nuovo **senza aggiungere codice al Gioco** e preparare scheda A–K. Certificare solo dopo analisi e prove. Nessuna emissione in questa lista è automaticamente dichiarata un «nuovo evento nativo».
