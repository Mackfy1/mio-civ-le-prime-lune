# SAVE-01C.2.6 — rapporto della candidata

Commit iniziale: `95aad9e3834b4c87e85a240fba3d56826fa6dec7`. PR #95 in bozza, ramo `candidate/ricerca03-prime-abitazioni`. **Checkpoint implementativo: certificazione cumulativa non ancora conclusa.** Non effettuare merge e non dichiarare la lavorazione completata finché la pipeline finale non è verde.

## Implementato

IndexedDB è realmente il backend predefinito autorevole, database `MioCiv-Game-State`, non un adattatore installato soltanto nei test. Riutilizzati backend nativo C.1, Migration C.2.4b, SaveManager, coordinatore, Web Locks e journal C.2.5. localStorage conserva originali pre-transizione in sola lettura e metadati/editoria; nessuna doppia scrittura della partita.

Percorsi e motivazioni: [matrice dell'audit](SAVE01C2_6_MATRICE_PERSISTENZA_2026-11-25.md). Raccordo e limiti: [architettura](SAVE01C2_6_ARCHITETTURA_2026-11-25.md).

Correzioni applicative dimostrate durante l'integrazione:

1. Il tick precedente poteva mostrare un'alba nuova in RAM anche dopo il rifiuto della revisione: eseguito il medesimo corpo su contesto RAM privato e pubblicazione dopo il commit completo. Il confronto deterministico conferma stato e numero di estrazioni identici fra motore sync isolato e percorso IDB async.
2. La direttiva temporanea agricola doveva essere ripristinata anche sul live prima delle nuove attese del tick candidato, non solo sulla candidata: preservate entrambe e verificati pausa, fallimento, retry ed eccezione.
3. Il recupero della copia precedente richiede il riavvio dell'intera shell, non soltanto dell'iframe; la vecchia sessione revisionata non viene riutilizzata.
4. Durante il riavvio, lo status della shell deve tollerare l'API dell'iframe momentaneamente assente.
5. Il validatore rifiutava una singola ipotesi non tecnologica che il motore delle prove sospese già supportava. Allineata la validazione mantenendo deferrable, scelta, pending e ledger; Progetti attivi sempre tecnologici.
6. Le differenze del normalizzatore devono essere confrontate col documento originale letto, non con una candidata già normalizzata. Le nuove partite sono normalizzate prima del primo commit, evitando una scrittura tardiva alla prima riapertura.

Nessuna formula, probabilità, costo, durata, tecnica, evento o contenuto narrativo modificato. Catalogo sorgente sempre 99 eventi e 71 tecnologie.

## Test specifici eseguiti

- `test_save01c26_paths.py`: **14 PASS**, ingressi residui, copie fino al commit, toggle, archivi storici, tutorial, errore e retry senza ripetizione.
- `test_save01c26_indexeddb.py`: **28 PASS**, Chromium nativo HTTP e file://, avvio vuoto, migrazione byte-esatta, ricevuta, idempotenza, divergenza legacy, due sessioni, CAS obsoleto e retry rifiutato, scelta con costo reale, quota simulata, ritardo controllato, singolo consumo, ripristino revisionato, corruzione, export esatto, recupero precedente esplicito, nuova partita UI, nuovo DEV con replay originale e solo commit finale, DB scomparso, cataloghi e assenza di errori JS.
- `test_save01c26_recovery.py`: **20 PASS**, IDB assente/accesso negato, migrazione interrotta dopo commit, originale intatto, metadati invalidi, abort nativo dopo put, ripristino interrotto e ripreso, verifica fallita dopo commit durevole, retry idempotente, lettura fallita e recupero, chiusura effettiva della pagina con transazione attiva e riapertura coerente. Include **20 contese CAS native**, un solo vincitore per ogni coppia.

Totale specifico: **62 controlli PASS**, oltre alle 20 contese. Le scritture valide e le transazioni sono IndexedDB nativo. Quota/accesso/verifica sono guasti espliciti dei seam; non si dichiara di aver esaurito fisicamente il disco. La chiusura durante transazione attiva accetta soltanto il documento precedente o la candidata intera, mai una conferma di successo inventata.

HTTP: **PASS**, backend autorevole e nessuna chiave partita scritta in localStorage. file://: **PASS su Chromium Windows**, con Web Locks, profilo persistente e dato riletto dopo chiusura/riapertura del browser. Nessun server imposto al prodotto, nessun flag aggiunto per aggirare la sicurezza dell'origine. Altri browser non certificati.

## Regressioni mirate e adattamento dei contratti

PASS locali: SAVE-01B **40**, C.2.3a **41**, C.2.3b **40**, C.2.3c **42**, C.2.4a **27**, suite browser C.2.5b, Migration **42** e raccordo ripristino **20** controlli contrattuali, contratti dei motori. Le facciate sync vengono collaudate ora in RAM isolata; il prodotto IDB le rifiuta. Le fixture dei browser attendono le varianti Async e le Promise di lettura/scrittura.

Le asserzioni sulla persistenza rimangono sostanziali: RAM e documento autorevole confrontati dopo il lease, costi e ledger unici, originali esportabili, stato precedente durante la scrittura. Le attese su una RAM già avanzata prima del commit sono aggiornate per pretendere invece la **non pubblicazione**; il retry deve applicare precisamente la candidata già elaborata. Il journal è roll-forward: al posto di un rollback localStorage non più pertinente si verificano piano durevole, originale, fence e ripresa idempotente.

Nessuna suite della pipeline disattivata. I collaudi cumulativi e le lunghe campagne esistenti sono demandati a GitHub Actions, non ripetuti localmente per questo checkpoint. L'adeguamento finale dei collaudi storici e l'esito CI rimangono aperti fino alla conclusione della lavorazione.

## Matrice dei recuperi

| Scenario richiesto | Evidenza attuale |
| --- | --- |
| IDB indisponibile / apertura fallita | C.2.6c: avvio fermato prima delle iframe, nessuna nuova partita |
| Lettura fallita | C.2.6c: stato invariato, non missing, retry stessa partita |
| Scrittura fallita / quota simulata | C.2.6b e SAVE-01B: candidata esportabile, live precedente |
| Transazione interrotta | abort nativo dopo put, revisione e JSON precedenti |
| Corrente corrotto | nessun fallback, export IDB esatto, precedente solo dopo conferma |
| Revisione non valida | recovery e payload esportabile; nessuna revisione inventata |
| Conflitto fra sessioni | due pagine + 20 contese native; retry obsoleto non sovrascrive |
| Migrazione interrotta | commit durevole prima della ricevuta, ripresa senza secondo trasferimento |
| Ripristino interrotto | piano pending/fence, partita esportabile, resume al boot |
| Chiusura durante scrittura | pagina chiusa con transazione attiva; documento precedente o nuovo intero |
| Retry candidata non pubblicata | scelta: pending/20 prima, null/19 dopo; ledger uno |
| Retry dopo conflitto | rifiutato; riapertura/reconciliazione esplicita necessaria |
| Riapertura sessione interrotta | journal nativo e profilo file persistente |

## Artefatto del checkpoint

`ModularizzazioneFase5/dist/MioCiv_SAVE01C2_6_INDEXEDDB_CANDIDATO_2026-11-25.html`

**3.455.810 byte**, SHA-256 `b6277a99d719fc33e51ba0972e18d2d8987ed6bee81eab226dfe8decdcd94427`.

Build strict-release/check, integrità dei 282 frammenti e sintassi dei 10 script: **PASS**. Precedenti HTML, baseline definitiva e manifest ufficiale preservati. Commit conclusivo ed esito della GitHub Actions saranno riportati nella PR e nella consegna; questo checkpoint non li anticipa.

Ripetizione aggiuntiva: diagnostica del retry aggiornata alle API autorevoli, **20 retry IDB nativi con barriera controllata PASS** (0 errori dopo completamento, 20 letture immediate ancora premature). Verificati documento IDB finale e ledger unico in ogni ripetizione. Evidenza `ModularizzazioneFase5/reports/save01c26_retry_native.json`; le quattro evidenze storiche del commit 95aad9e restano invariate.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_6_INDEXEDDB_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_6_INDEXEDDB_CANDIDATO_2026-11-25.html)
