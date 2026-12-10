# TEST-01 CORE-COMPLETION-01 — candidata locale

Base eseguibile: `99f904212dca1a9bbfcdc9bf9e254e3632cc4a91`.
Protocollo: `9b56a23106d7937e0c5411d61d3d5e876a8ccba6`.
Solo F0, F1, F2 e F4-A documentale. F3, F5, F6, attivazione e UI sospese.

## Modifiche

F0: entrambi gli hash di `test_evaporazione_sale` sono stati riallineati a `c5003145fb4cb0a0d38f16b088b28574fbc80af800fc4d8af838c51a6bb28512`, blob `69512188b9207aae5ec7cba4f75ad33a987f5ac8`, ultima modifica `b3a067899eee60a4c5af0baf1fd6a235f9e7d6b8`. Gli hash precedenti restano nei metadati di provenienza; non sono evidenza di una nuova esecuzione. Verificati tutti i 24 comandi iniziali. Il numero 73 conta workflow, 167 conta test con evidenza rilevata dall’analyzer; non sono lo stesso denominatore. Le fonti INVENTORY originali restano immutate.

F1: guardie tracked/index/untracked e modi/tipi Git, base accettata legata a commit/tree/blob documentale, strict-check dei derivati. Booleani del chiamante non bastano. Conservate 37 asserzioni storiche; aggiunti otto casi alla stessa famiglia Git.

F2: helper condiviso `core-inputs.py`, registrato come strumento infrastrutturale senza workflow inventati. Snapshot conservativo di tutti gli input tracciati, inclusi helper, manifest, workflow e ambiente. L’esecutore verifica il binding prima dell’uso e prima/dopo ciascun comando; drift e liste alterate bloccano l’operazione. Le classificazioni esterne sono ricontrollate contro Git. Inventario dei gate con source, condizioni, env, uses, cwd e ordine; nessuna deduplicazione per basename o esecuzione automatica dell’unione.

Otto casi F2 mappati: sette aggiunte e un riuso dell’asserzione storica sulla base mancante. Conservate le 22 asserzioni storiche C.3. Un FAIL intermedio ha rivelato tre dipendenze dirette del catalogo già canoniche ma non mappate: completati i soli descrittori shadow e i relativi fingerprint, senza eseguirle. Policy da 24 a 27 descrittori; non sono 27 certificazioni né una copertura completa dei 193 test.

Le fixture narrative storiche verificano un piano sintetico chiuso. C.5 verifica separatamente il checkout effettivo e pretende fallback L4/shadow. Le asserzioni storiche di non autorizzazione e dei 39 descrittori restano; nessun comando di gioco è eseguito dal validatore bounded. Sono stati verificati anche i blocchi dell’esecutore reale mediante soli comandi Python innocui in Git temporaneo: lista alterata, drift prima dell’uso e drift durante l’operazione; il caso negativo conserva il record FAIL atteso.

## Evidenze e limiti

C.2 PASS 45 asserzioni, C.3 PASS 29, contratti C.4 PASS, C.5 bounded PASS nel proprio perimetro. I componenti già PASS sono stati riusati con hash identici, non ripetuti. Log, tempi, diff, fonti, piano, F0 e matrice F4-A sono nel pacchetto locale; analyzer e strict-check finali registrati separatamente. Il FAIL iniziale è conservato.

F4-A: localizzati gli oracoli storici delle nove riserve con commit, righe e hash, senza nuovi test EFG. Matrice originaria 12 PASS / 9 PARTIAL e accettazione complessiva PR #99 preservate. Nessun nuovo PASS granulare derivato dal solo aggregate 28/28. Residui documentati per eventuale fase successiva autorizzata.

Tutti i livelli restano shadow: `execution_authorized=false`, `exclusion_authorized=false`, `selection_eligible=false`. L2/L3 hanno gruppi estensibili ma nessuna esclusione anticipata; L4 e consolidamento invariati. CI-OPT-01 riuso esatto resta separato. Nessuna modifica runtime, dist/manifest, test funzionali storici, workflow, CI-OPT-01, main o rami candidati. Zero browser e tick, nessun push o merge. Questa candidata locale non certifica definitivamente TEST-01 e non autorizza F3/F5/F6.
