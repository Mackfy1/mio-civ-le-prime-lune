# SAVE-01C.1 — Backend IndexedDB isolato e compatibilità locale

Base verificata: `04806e479b76aaaf81ab14fde244dad846989137`, PR #95,
ramo `candidate/ricerca03-prime-abitazioni`. Intervento limitato al backend
isolato e alla diagnostica: **non attivato nella simulazione**.

## Consegna e confine architetturale

- `ModularizzazioneFase5/experimental/save01c1/indexeddb-backend.js`: backend
  asincrono basato sulle API native IndexedDB, senza dipendenze.
- `experimental/save01c1/diagnostic.template.html`: shell di collaudo proprietaria
  del backend; l'iframe chiama il gestore della pagina principale e non crea database.
- `tools/build_save01c1.py`: compilazione autonoma, senza rete/CDN.
- `experimental/save01c1/manifest.json`: identità separata della diagnostica.
- `tools/test_save01c1_indexeddb.py`: test mirato Windows/Chromium su veri file locali.
- `reports/save01c1_indexeddb_file.json`: risultati osservati, senza dati di partita
  o percorsi del profilo utente.

I 282 frammenti attivi, `MioCivSaveManager`, il manifest del Gioco, dispatcher,
motori, cataloghi, ciclo temporale, import/export e HTML SAVE-01B sono invariati
rispetto alla base. Nessuna migrazione o cancellazione di salvataggi reali.
Non sono modificate librerie Atlante, statistiche, probabilità o bilanciamento.
Le protezioni SAVE-01B restano integralmente nel codice originale.

Il database della diagnostica è **`MioCiv-SAVE01C1-Collaudo`**; i casi negativi
usano nomi distinti con lo stesso prefisso e solo un profilo temporaneo di test.
Nessun database destinato alla partita è creato o aperto.

## Contratto del backend

`MioCivIndexedDBBackend.create()` va eseguito nella shell principale.

| API | Contratto |
|---|---|
| `open()` | Promise della connessione nativa; apertura bloccata/negata diagnosticata |
| `read()` | Promise di `{revision, current, previous, metadata}`; raw JSON in `current.raw` |
| `write(raw, {expectedRevision, signal})` | Stringa JSON integra, revisione attesa obbligatoria; cancellazione con AbortSignal |
| `recover({expectedRevision, signal})` | Ripristina la copia precedente come **nuova** revisione monotona |
| `status()` | Stato apertura, revisione osservata, ultimo giorno persistito, transazioni attive, ultima scrittura, massimo 12 errori in RAM |
| `close()` | Chiude la connessione e annulla operazioni ancora pendenti |

Lo store `snapshots` conserva `current`, `previous` e `metadata`. Ogni scrittura
aggiorna i tre record nella **stessa transazione readwrite**. Il confronto della
revisione avviene dentro tale transazione, anche fra connessioni differenti:
una revisione obsoleta genera `StaleRevisionError`, senza retry automatico.
La revisione 0 indica archivio vuoto. Il successo viene confermato soltanto da
`transaction.oncomplete`, mai dal successo di un singolo `put`.

Il JSON non viene riserializzato né compresso: stringa, spazi e Unicode sono
preservati integralmente. I metadati sono separati dal JSON e non cambiano il
formato di salvataggio. La copia precedente mantiene il proprio contenuto e la
provenienza; il recupero non riporta indietro il contatore delle revisioni.

Abort, quota, accesso, revisione obsoleta e apertura bloccata conservano causa,
nome e messaggio originali. Il primo errore non viene sostituito dagli AbortError
conseguenti al rollback. Diagnostica compatibile con i campi SAVE-01B:
operazione, alba se presente nel JSON, ultima alba persistita, byte UTF-8 e stato
della scrittura. Nessun registro diagnostico scritto nello storage.
Un'apertura bloccata viene rifiutata esplicitamente; eventuali richieste tardive
non possono effettuare un upgrade dopo il rifiuto. Le connessioni del backend
si chiudono su `versionchange`.

**Non è un sostituto diretto del backend sincrono di SAVE-01B. Non passarlo a
`MioCivSaveManager.useBackend()`.** L'integrazione futura richiederà barriere
asincrone esplicite nei chiamanti: lavoro riservato a SAVE-01C.2, non iniziato.
La revisione in `status()` è l'ultima osservata; soltanto il CAS transazionale
confronta la revisione effettivamente presente nel database.

## Test realmente eseguiti

**26 controlli mirati PASS**, Windows, Chromium completo **156.0.8078.4**, modalità
headless e profilo persistente temporaneo. Nessun server HTTP. Rete disattivata
durante le prove. Il test evita anche i flag predefiniti di Playwright e verifica
la riga di comando effettiva: niente `--no-sandbox`, `--disable-web-security`,
`--allow-file-access-from-files`, disattivazione dell'isolamento, dei controlli
di origine o della cifratura dei cookie.

| Compatibilità richiesta | Risultato osservato |
|---|---|
| Apertura HTML locale e creazione database | PASS, `file://` effettivo |
| Documento JSON di almeno 6 MiB | PASS, **6.291.637 byte UTF-8**, fixture sintetica |
| Rilettura esatta | PASS, confronto dell'intera stringa, inclusi spazi e Unicode |
| Corrente, precedente e metadati | PASS, revisioni 2/1 e contenuti esatti |
| Ricaricamento pagina | PASS |
| Chiusura/riapertura del browser con lo stesso profilo | PASS, nuovo processo |
| Secondo HTML nella stessa cartella | PASS, stesso documento/revisione accessibili |
| Iframe tramite gestore della shell | PASS con clic effettivo; nessun backend proprio |
| Transazione interrotta dopo `put(current)` | PASS, nessun successo anticipato; corrente, precedente e metadati invariati |
| Scritture concorrenti / revisione obsoleta | PASS, un solo commit; altro writer rifiutato, anche dal secondo HTML |

PASS anche recupero precedente con nuova revisione, JSON invalido, revisione
obbligatoria, abort preventivo, precedente assente, apertura bloccata da una
connessione nativa mantenuta aperta, chiusura su versionchange e mancato upgrade
tardivo. Errori di quota/accesso iniettati nel punto di apertura e quota al put
dei metadati: verificati rollback nativo e conservazione della causa originale.
Il caso di mancata risposta all'apertura usa una fixture con attesa limitata.
Nessun errore JavaScript; localStorage della partita assente e non modificato
nel profilo di test. L'alba 629 nella fixture è un'etichetta sintetica: **non**
è stato usato il salvataggio reale dell'utente.

Altri controlli eseguiti: build/check e manifest della diagnostica PASS;
`node --check` dei due script incorporati PASS; build `--strict-release --check`
e integrità del Gioco invariato PASS (282 frammenti, hash SAVE-01B invariato).
Nessuna simulazione naturale o suite cumulativa locale. La pipeline preesistente
non è modificata o indebolita; il test file locale è riproducibile separatamente
con `python ModularizzazioneFase5/tools/test_save01c1_indexeddb.py`.

## Origini, isolamento e limiti

Nei due HTML locali testati `location.origin` risulta `file://`, mentre
`globalThis.origin` è serializzato come `null`; nell'iframe srcdoc entrambi
risultano `null`. Nonostante queste rappresentazioni, l'accesso al gestore del
padre e al medesimo database dai due file è stato **osservato**, non dedotto
dalle sole stringhe di origine. Non assumere isolamento dei dati per nome del
file o cartella: usare sempre un database dedicato e non dati di altri programmi.

Il comportamento non certifica altri browser, versioni, cartelle o profili.
Non eseguiti: saturazione reale della quota disco, crash/alimentazione interrotta
durante un commit, migrazione di dati reali e integrazione con la simulazione.
I guasti quota/accesso sono esplicitamente sintetici; abort, concorrenza,
persistenza e apertura bloccata usano invece IndexedDB nativo reale.

## Artefatto e collaudo manuale

`ModularizzazioneFase5/dist/MioCiv_SAVE01C1_INDEXEDDB_DIAGNOSTICA_2026-11-25.html`

- **20.646 byte**.
- SHA-256 `9afc8f5f3286f241abfa86a2d3b1f541e09e1bc9241a9e9b88605a8bff7183b2`.
- Unico HTML autonomo con backend incorporato; non è una nuova build del Gioco.

Scaricare il file, aprirlo direttamente, premere «Scrivi JSON di prova», quindi
«Verifica lettura esatta». Ricaricare e chiudere/riaprire il browser con lo stesso
profilo; verificare nuovamente. Aprire una seconda copia con altro nome nella
stessa cartella e usare «Leggi tramite la shell» nell'iframe. Gli altri pulsanti
collaudano abort, concorrenza e recupero; «Esporta rapporto» scarica solo la
diagnostica. Tutte le scritture restano nel database di collaudo.

PR #95 mantenuta in bozza; nessun merge, nessuna promozione e nessun SAVE-01C.2.
