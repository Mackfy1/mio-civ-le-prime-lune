# Mio Civ — modularizzazione Fase 5, candidata v4 (2 novembre 2026)

La baseline ufficiale di `main` non cambia: `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`, 3.072.645 byte, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.

## Sviluppo eseguito

Nella conversazione ChatGPT è disponibile l'archivio `MioCiv_Fase5_SORGENTI_EDITABILI_CANDIDATA_2026-11-02.zip`. Rispetto alla v3, **261 frammenti JSON serializzati** sono stati trasformati in file `.jsfrag` e `.htmlfrag` **in chiaro**, organizzati nel manifest ordinato da 276 parti. Il compilatore `tools/build.py` codifica i frammenti secondo il formato preesistente del Gioco e dell'Atlante, e genera il singolo HTML standalone. Non vengono modificati codice/runtime/dati dell'HTML originario.

Un nuovo `DIPENDENZE.md` documenta aree di responsabilità e vincoli, ma **non certifica API isolate**: gli script classici condividono scope, non usano `import/export` e dipendono dall'ordine di compilazione. Questa iterazione migliora la manutenibilità dei sorgenti e non completa la migrazione a moduli autonomi.

## Verifiche effettuate

- Build `--strict-baseline --check`: PASS.
- `test_integrita.py` adattato al nuovo builder: PASS.
- Dimensione e SHA-256 del file compilato: identici a `main`.
- Chromium: Gioco e Atlante si aprono, nessun `pageerror` all'avvio.
- Nuova partita: menu e generazione disponibili.
- Test 100 albe: NON COMPLETATO. Il pulsante di avanzamento è intercettato dalla guida/overlay iniziale nell'automazione.
- Non eseguiti: eventi/decisioni, save/load, import/export, sincronizzazione progetti tecnologici sospesi.

## Pubblicazione

L'archivio completo è stato generato nel container della conversazione ChatGPT e **non è stato caricato nel repository GitHub**: il collegamento attualmente usato non dispone di un'azione per caricare direttamente l'archivio locale. Questo ramo conserva soltanto la documentazione. Prima di una PR/merge bisogna trasferire i sorgenti e rieseguire i collaudi. **Non promuovere a `main`**.

## Collaudo regressivo ripetibile — 2 novembre 2026 (test v5)

Creato archivio conversazionale `MioCiv_Fase5_TEST_REGRESSIONE_CANDIDATA_2026-11-02.zip`: script `tools/test_regressione_browser.py` e risultato `COLLAUDO_AUTOMATICO.json`. Esecuzione Chromium UI effettiva: nuova partita, guida saltata correttamente, **100 clic reali** da alba 1 a 101, **zero pageerror**. Catalogo di 91 eventi e 30 regioni presenti, esportazione JSON effettuata e parsata correttamente. Nessuna decisione narrativa incontrata, quindi **scelte e blocco pending non certificati**. Persistenza `localStorage` e import JSON **non testati** per restrizioni dell'origine browser sandbox. Sincronizzazione progetti tecnologici non testata. Build e SHA-256 identici alla Fase 5 ufficiale. Nessuna modifica al runtime o a `main`. I sorgenti e test rimangono nel ZIP allegato alla conversazione, non ancora su GitHub.

## Collaudo mirato decisioni, importazioni e Progetti — 2 novembre 2026

L'archivio creato in ChatGPT è `MioCiv_Fase5_REGRESSIONE_DECISIONI_PROGETTI_2026-11-02.zip`, con script Playwright, risultati JSON e rapporto. Il test usa l'HTML byte-identico alla Fase 5 ufficiale e non modifica il motore.

PASS su **fixture sintetiche esplicitamente dichiarate**: una decisione obbligatoria arresta l'avanzamento, non permette salvataggi normali, viene risolta via UI e registrata una volta; save/load in memoria browser simulata; importazione JSON tramite input file reale; attivazione di un progetto tecnologico pianificabile, sospensione senza effetti, roundtrip save/load simulato, sincronizzazione negativa Atlante→Gioco che preserva la prova sospesa quando l'evento protetto non coincide, ripresa e risoluzione una sola volta; zero pageerror.

**Non certificati**: progressione naturale degli eventi, sincronizzazione positiva di cataloghi reali, persistenza localStorage nativa tra sessioni, migrazione salvataggi legacy, costi e prerequisiti reali di prove tecnologiche. Il browser sandbox impedisce l'origine HTTP/file; per save/load è stato usato un localStorage in memoria **solo nel test**. La sincronizzazione negativa protetta non equivale a un bug.

I sorgenti e i test completi sono nell'archivio della conversazione, non in questo ramo GitHub. `main` non è stato aggiornato e la modularizzazione non è promossa.

## Collaudo editor Atlante reale + Progetti attivi/sospesi (2 novembre 2026)

Nella conversazione è stato creato il pacchetto `MioCiv_COLLAUDO_SYNC_EDITOR_REALE_2026-11-02.zip` con codice Playwright, risultati JSON e rapporto dettagliato. Baseline Fase 5 byte-identica allo SHA-256 ufficiale. PASS: modifica title di evento ufficiale con campo reale nell'editor e sincronizzazione sul Gioco; modifica di un evento non correlato anche con Progetto attivo; tutela dell'evento collegato a prova attiva e sospesa (rifiuto/rinvio della sincronizzazione, conservazione del nuovo titolo nell'editor, del vecchio nel Gioco e dei registri della prova), zero errori JS. Progetto attivo generato con fixture sintetica e motore reale, non da attivazione naturale. Storage simulato in memoria; persistenza fra sessioni e applicazione post-risoluzione non certificate. Sorgenti e script ancora solo nello ZIP conversazionale; `main` invariato.

## Collaudo successivo: risoluzione, persistenza e attivazione naturale (2 novembre 2026)

Rapporto e script prodotti nell'archivio ChatGPT `MioCiv_Fase5_COLLAUDO_TRE_CONTROLLI_2026-11-02.zip`. Il test usa la baseline byte-identica a `main` (SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`).

1. **PASS (fixture sintetica):** prova tecnologica attiva e sospesa, modifica del titolo nell'editor Atlante, sincronizzazione rinviata, ripresa e risoluzione via UI/commit. Al successivo passaggio Atlante → Gioco la modifica viene applicata; ledger 1 conclusione, risultati 1, nessuna duplicazione né errore JS. La fixture rimane valida fino al commit; un precedente tentativo di ripristinare le scelte originarie prima della ripresa non era un test valido.
2. **NON CERTIFICATO:** chiusura/riapertura reale con `localStorage` nativo. Chromium blocca la navigazione verso un'origine HTTPS anche quando Playwright fornisce i contenuti senza rete (`ERR_BLOCKED_BY_ADMINISTRATOR`). I test save/load con shim di memoria o import JSON non sostituiscono questa verifica.
3. **NON CERTIFICATO:** attivazione naturale della cucitura. All'alba iniziale gli strumenti risultano presenti, ma l'esperienza di artigianato/pelli/fibre e le giornate di pratica sono a zero; il motore segnala correttamente prerequisiti non soddisfatti. Non è stata forzata esperienza, spesa di materiali o attivazione.

Nessuna modifica al codice del gioco o a `main`. I test sono in ZIP conversazionale e non ancora disponibili come sorgenti GitHub. Non autorizza merge.

## Verifiche integrative del 2 novembre 2026 — test automatizzati eseguiti

Archivi e risultati nella conversazione: `MioCiv_Fase5_Verifiche_Integrative_2026-11-02.zip` (rapporti, scripts, JSON). Baseline SHA256 confermata `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.

- PASS build `--strict-baseline --check` identica byte per byte alla Fase 5 ufficiale.
- PASS **limitato** serializzazione/importazione JSON fra due distinti browser context Chromium, il primo chiuso prima di aprire il secondo. Campi confrontati: alba 1, popolazione 40, 30 regioni, 91 eventi, progressi tecnologici. JSON ~474 KB, zero JS pageerror. Shim in-memory di localStorage necessaria per il bootstrap, **non** prova di persistenza nativa.
- PASS **parziale** partita naturale fino all'alba 386 via pulsante UI +7 albe, zero JS pageerror, progresso Cucitura delle pelli da 0 a ~39.66; sperimentazione non sbloccata, popolazione da 40 a 6. Nessun evento obbligatorio incontrato. Non introdotti dati artificiali né chiamate a `advance`.
- BLOCCATO test persistenza browser nativa: accesso via `file://` e via HTTPS Playwright intercettato respinto dall'amministratore del browser.
- NON CERTIFICATA sperimentazione naturale con requisiti, materiali, lavoratori e scoperta.
- Sorgenti della candidata **non pubblicati su GitHub**; questo ramo resta documentale, main invariato. Necessari caricamento sorgenti + CI + collaudi mancanti prima di qualunque merge.

## Preparazione CI + prova di modifica minima (2 novembre, sera)

- Build locale con 276 sorgenti della candidata v4: PASS, 3.072.645 byte, SHA-256 uguale alla Fase 5 ufficiale.
- Test locale su copia temporanea: aggiunto commento tecnico a `src/01-interfaccia-contenitore.htmlpart`, compilazione modifica il solo output candidato, controllo `--check` PASS e `--strict-baseline` rigetta correttamente la modifica: PASS. Sorgente ufficiale immutato.
- Workflow `.github/workflows/verifica-fase5-modulare.yml` aggiunto su questo ramo candidato. **Non eseguito in GitHub Actions**. Fallirà il preflight finché la cartella `ModularizzazioneFase5/` non sarà pubblicata.
- Preparato pacchetto conversazionale `MioCiv_Fase5_MODULI_CI_PRONTI_DA_PUBBLICARE_2026-11-02.zip`, comprendente sorgenti, manifest, build, test integrità, test modifica minima e output riproducibile. Cartella prevista sul repository: `ModularizzazioneFase5/`.
- Il collegamento GitHub disponibile accetta solo testo per la creazione di singoli file e non importa direttamente lo ZIP dal container. I 276 sorgenti **non sono ancora sul ramo remoto**. Nessuna PR/merge e nessuna modifica a `main`.

**Blocco concreto per il passaggio successivo:** trasferire tutti i file dello ZIP nella cartella `ModularizzazioneFase5/` sul branch candidato, far girare la CI e verificare dipendenze e semantica. Non proclamare la modularizzazione completa solo per la build lossless.

## Pubblicazione GitHub completata — 2 novembre 2026

Sono stati **pubblicati davvero** i sorgenti modulari in `ModularizzazioneFase5/` nel ramo `candidate/modularizzazione-fase5-20261102`, commit GitHub Actions `b05efaec2a355b957a7c1c4e2efe16428acc3845`. Il nuovo bootstrap deriva direttamente dalla Fase 5 ufficiale controllata con SHA-256: `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`, **3.072.645 byte**.

Il generatore remoto ha creato **282 parti ordinate**, leggibili, con confini parzialmente differenti dai 276 frammenti del precedente ZIP locale: non sono identici nel numero/file, ma producono un HTML identico byte per byte alla versione ufficiale. I test GitHub Actions di bootstrap, build strict-baseline, integrità e modifica minima hanno superato tutti gli step.

Pipeline persistente: `.github/workflows/verifica-fase5-modulare.yml` attiva su push nel ramo candidato e PR che coinvolgono i sorgenti; controlla il manifest, il build lossless e la propagazione di una modifica minima.

**Non promuovere automaticamente a `main`:** mancano la revisione delle dipendenze, il collaudo funzionale dei moduli in una nuova release e la scelta esplicita di adottare questa cartella come fonte di verità. Gli script sono classici frammentati, non vere API isolate.
