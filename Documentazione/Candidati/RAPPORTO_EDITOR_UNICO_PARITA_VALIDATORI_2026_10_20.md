# Finalizzazione editor unico e parità dei validatori — 20 ottobre 2026

## Base e obiettivo
- Base candidata effettiva: `candidata/prova-evento-e2e-20261020`, commit `e4eaad362fba55c5a49ac16135c22b94cf272c26` (PR #11), che incorpora PR #10 e la parametrizzazione canonica delle 43 schede native.
- Interventi richiesti: (1) un solo pulsante editor operativo **Gestisci eventi** nell'Atlante; (2) validatori catalogo Atlante/Gioco allineati.
- Branch proposta: `candidata/atlante-gestisci-eventi-validator-20261020`, PR #12; non approvata e non promossa a `main`.
- Stato ufficiale e `MANIFEST.json` su `main` non modificati.

## 1. Interfaccia Atlante
Modificato `Modularizzazione/src/atlante/template.html`:
- la barra degli strumenti presenta soltanto `Gestisci eventi` (`#openCatalog44`), che apre il catalogo unico esistente;
- le vecchie azioni `createEvent`, `openUnifiedV4`, `openEventLab`, esportazioni e importazioni editoriali separate sono conservate sotto un contenitore non visualizzato `#atlasLegacyControls`, con `hidden`, `aria-hidden=true` e `display:none!important`;
- le relative funzioni e gli ID restano nel DOM per compatibilità con i binding esistenti, senza altri percorsi editoriali esposti agli utenti;
- dentro `Gestisci eventi` restano `Nuovo evento`, catalogo nativo, condizioni, scelte, conseguenze, import ed export JSON unificato.

Non sono stati eliminati dataset legacy, localStorage storico, file JSON narrativi, migrazioni o adapter.

## 2. Validatori
Modificati `Modularizzazione/src/atlante/js/12-validatore-catalogo.js` e `Modularizzazione/src/gioco/js/25-validatore-catalogo.js`:
- blocco `UnifiedCatalogRules44` identico byte per byte nei due ambienti, verificato staticamente;
- entrambi vietano che uno stesso evento tenti più di una via biologica `breeding.unlock`;
- entrambi verificano che le conseguenze siano compatibili con una specie specifica `species.match`;
- nessuna nuova operazione o meccanica eseguibile da JSON.

Questa parità delle regole del validatore non costituisce una certificazione esaustiva di ogni operazione runtime: gli esecutori e alcuni provider di condizioni restano specifici dei due ambienti.

## 3. Due HTML autonomi
Aggiornati gli HTML compilati `Modularizzazione/dist/MioCiv_Atlante_Catalogo_Canonico_CANDIDATO.html` e `Modularizzazione/dist/MioCiv_Gioco_Catalogo_Canonico_CANDIDATO.html` e i blob/dimensioni congelati in `Modularizzazione/config/atlante.json` e `Modularizzazione/config/gioco.json`. Entrambi conservano codice, CSS e dati incorporati, offline; la pipeline conferma che i due output coincidono con la ricostruzione effettuata da `tools/build.py`.

## 4. Test realmente eseguiti
CI GitHub Actions **SUCCESS**: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39502064608

- `python3 Modularizzazione/tools/build.py --check`: PASS (corrispondenza sorgente→HTML).
- `node Modularizzazione/tools/test_static.mjs`: PASS (parsing, catalogo canonico, invarianti, identità dei due validatori, UI).
- Build riproducibile in directory temporanea: PASS.
- Chromium smoke offline per entrambi i file: PASS.
- `browser_probe.py`: PASS, inclusa `atlante_ingresso_unico_gestisci_eventi`.
- `test_evento_end_to_end.py`: PASS, 34/34 verifiche. Evento «La scelta del focolare»: creazione dall'editor, esportazione JSON, importazione nel Gioco, trigger durante un'alba reale, decisione visualizzata, conseguenze su cibo e morale, una sola applicazione, save/load, modifica/reimportazione, rifiuto operazioni illegali.

## 5. Limiti e criteri non ancora certificati
- Il test automatizza le API `File` anziché utilizzare la finestra file nativa del sistema operativo.
- La partita è ricaricata attraverso la funzione `load()` nello stesso browser, non importando un autentico vecchio file utente.
- Non è stata simulata ogni possibile combinazione di condizioni, azioni, ambienti, salvataggi o origini; le quattro schede origine restano inalterate.
- Il catalogo supporta fino a 95 eventi nuovi e un file di importazione fino a 400 KB (nessuna modifica di capienza).
- I comandi storici sono **nascosti, non rimossi dal DOM**, per evitare di perdere binding utili alle migrazioni.
- Per eventuale rilascio ufficiale resta necessaria una decisione esplicita sulla promozione e la verifica con salvataggi storici reali. Nessun aggiornamento di `main`, `STATO_PROGETTO.md` o `MANIFEST.json`.

## 6. Ripristino
La candidata PR #11 non è stata modificata; per tornare alla base precedente usare i suoi HTML e sorgenti. Non eliminare chiavi locali dell'Atlante o salvataggi del Gioco durante la sostituzione.
