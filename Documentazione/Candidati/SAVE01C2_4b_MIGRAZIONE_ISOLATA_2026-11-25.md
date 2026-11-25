# SAVE-01C.2.4b — Protocollo isolato di migrazione e adattatore revisionato

Base certificata: a91f2dd2eb8df9c67b30e84c5cbc6faa48c06408, PR #95 in bozza, ramo candidate/ricerca03-prime-abitazioni. LocalStorage rimane attivo. Nessuna migrazione di dati utente, nessuna installazione dell'adattatore nella shell di produzione, nessun merge.

## Implementazione

Nuovo componente sperimentale `ModularizzazioneFase5/experimental/save01c24b/migration.js`, API `MioCivMigration.create({backend,legacyReader,validate,requireExisting=false})`. Iniezione esplicita di backend C.1 e validatore canonico, nessun accesso autonomo a storage/browser. Facciata read(key)/write(key,raw) compatibile con il seam asincrono del SaveManager; status() e original() per diagnostica e recupero. Non usa un secondo motore di serializzazione.

- La revisione zero è ammessa soltanto con current, previous e metadata tutti null. Solo allora vengono consultate le due chiavi legacy, prima la corrente e poi la storica esclusivamente in caso di null. Errori, undefined, JSON illeggibile o stato invalido non sono assenza.
- Copia esatta della stringa originale, inclusi spazi, Unicode e ledger. Validazione senza riserializzazione o normalizzazione. Scrittura iniziale expectedRevision:0; conferma della revisione e rilettura esatta dopo la transazione. Nessuna modifica o cancellazione di localStorage.
- Un database popolato e valido prevale indipendentemente dal numero di albe. La chiave storica non può reintrodurre dati dopo la selezione autorevole.
- Revisioni fissate alla lettura iniziale e ai commit verificati; una rilettura non adotta revisioni concorrenti. Conflitto o incoerenza bloccano l'istanza fino a recupero/riapertura espliciti. Operazioni sovrapposte rifiutate senza coda.
- Se write ha restituito una ricevuta ma la verifica successiva fallisce, la ricevuta in RAM permette di verificare lo stesso payload senza una nuova scrittura. Una candidata differente durante l'incertezza è rifiutata. Payload identico già verificato non genera una revisione superflua. Un nuovo avvio legge la revisione esistente senza remigrare.
- requireExisting consente al futuro avvio di rifiutare un database scomparso anche su una nuova istanza. È un vincolo di sicurezza, non una prova autonoma dell'avvenuta migrazione.

Il backend C.1, SaveManager, coordinatore, catalogo, motori, sorgenti di prodotto, manifest e HTML C.2.4a non sono modificati.

## Test effettivi

**42/42 PASS** in Node sul componente esatto con backend CAS controllato. I 42 scenari condivisi sono in tools/save01c24b_scenarios.js, eseguiti da tools/test_save01c24b_contract.cjs. Verificati copia esatta, precedenza e assenza, input invalidi, accesso negato, quota iniettata, abort controllato, scomparsa, ricevute non verificate, concorrenza, revisioni obsolete, idempotenza, diagnostica e riapertura. Il validatore checkGame estratto dall'archivio locale coincide con quello del checkpoint (3134 caratteri, FNV-1a ccc7e7a1).

**6/6 PASS** in esecuzione JavaScript separata con SaveManager, MioCivOperations e validatore prelevati direttamente dal checkpoint GitHub, nuovo adattatore e scenari dai blob verificati, backend CAS controllato. Verificati readAsync, readRawAsync della chiave storica, commitAsync, copia di emergenza dopo quota iniettata, retryAsync senza doppia scrittura e blocco della revisione obsoleta. Non si tratta di un test IndexedDB nativo.

Sintassi Node dei sorgenti e sintassi Python del runner PASS. Il backend C.1 locale confrontato con GitHub ha blob SHA d488537a674563e0b959e6040abcab67b2790fdd; sorgente invariato.

**Collaudo nativo non ancora attestato:** Chromium locale ha negato sia file:// sia l'origine HTTP di prova con ERR_BLOCKED_BY_ADMINISTRATOR. Nessun aggiramento. Il runner tools/test_save01c24b_migration.py usa un profilo temporaneo, database di test dedicati, backend C.1 reale, validatore e SaveManager estratti dai sorgenti effettivi. Prevede 42 scenari (inclusa ricarica della pagina) + 6 raccordi SaveManager = 48 controlli. Le due suite sono aggiunte alla CI, senza rimuovere i controlli precedenti. Nessuna campagna naturale o regressione cumulativa locale ripetuta.

## Limiti da chiudere prima dell'attivazione

- Il test con doppio CAS non certifica le transazioni native: attesa CI. Non certificati crash del browser, quota realmente esaurita o piattaforme diverse.
- C.2.5 deve convertire ripristino e sincronizzazione, definire recupero esplicito dei dati corrotti (il backend C.1 può rifiutare una lettura prima di restituire il raw) e riconciliare il journal distribuito. Non alterare localStorage originale.
- C.2.6 deve installare l'adattatore come unica autorità, impedire scritture sincrone e fallback, collegare original()/status() all'esportazione di emergenza (oggi il gestore può consultare localStorage), gestire esplicitamente i retry il cui payload viene modificato dalla preparazione del recupero, e configurare requireExisting con una traccia di autorità durevole che non sostituisca la prova del database. La scomparsa totale del database tra riavvii non è rilevabile dal solo adattatore senza tale informazione.
- Non esiste atomicità fra una vecchia versione che continua a scrivere localStorage e la migrazione IndexedDB: in attivazione occorre assicurare che le vecchie istanze siano chiuse/quiescenti, conservando entrambi gli archivi e impedendo il fallback silenzioso. Il CAS protegge le istanze che partecipano al nuovo protocollo.
- Nessuna normalizzazione applicativa in questo componente: resta proprietà del Gioco C.2.4a.

## Artefatto e stato

Componente isolato, nessun nuovo HTML del Gioco necessario. Rimane il candidato certificato C.2.4a (3.398.083 byte, SHA-256 edb2305370b26aa02e6b8088e28023a7ddff26ee360f06a30ab223e475e4e60f). C.2.5 e C.2.6 non avviati. Checkpoint implementato, certificazione nativa e regressioni finali subordinate all'esito effettivo di GitHub Actions.
