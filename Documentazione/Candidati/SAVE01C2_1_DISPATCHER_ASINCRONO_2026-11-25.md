# SAVE-01C.2.1 — Preparazione del dispatcher asincrono

Base: `25568c742ce5cf9d4830da5d96e1181b9de76680`, PR #95,
ramo `candidate/ricerca03-prime-abitazioni`. Solo preparazione del dispatcher:
**localStorage e SAVE-01B restano attivi; IndexedDB non è collegato al Gioco**.

## Modifica

Unico frammento applicativo modificato:
`ModularizzazioneFase5/src/gioco/runtime/149-unifiedeventdispatcher.jsfrag`.

- `resolve()` mantiene il contratto sincrono e i risultati ordinari esistenti.
- `resolveAsync()` attende esplicitamente il risolutore. L'interfaccia del Gioco
  continua a chiamare esclusivamente `resolve()`.
- `prepareResolution`, `finishResolution` e `failResolution` condividono
  validazione, verifica del proprietario, WeakMap dei claim e registrazione del
  ledger. Nessun secondo dispatcher o secondo percorso di applicazione degli effetti.
- `chainResult` conserva la valutazione immediata degli adattatori sincroni,
  attendendo solo eventuali Promise/thenable prima delle operazioni successive.
  Anche i quattro adattatori nativi, quello Atlas e il callback milestone sono
  verificabili con risolutori controllati asincroni, senza convertire i motori.
- Il claim rimane `running` durante l'attesa, quindi `done` dopo il completamento
  e la registrazione. Richieste ripetute sullo stesso oggetto sono respinte anche
  fra il percorso sincrono e quello asincrono.
- Un rifiuto senza effetti rilascia il claim dopo l'esito; eccezioni, Promise
  rifiutate ed errori nella registrazione mantengono `uncertain`, senza rollback
  arbitrario o riesecuzione automatica.
- Una Promise ricevuta erroneamente da `resolve()` non viene più interpretata
  come un rifiuto sicuro: ritorna `asyncRequired`, mantiene il claim protettivo e
  gestisce l'eventuale rejection. Non viene inoltrata automaticamente a resolveAsync.
- `committed` resta vero **soltanto** se il risolutore restituisce `committed === true`.
  Registrare un fatto nativo nel ledger non equivale ad applicare di nuovo gli effetti
  né trasforma quel risultato in un commit di persistenza.

## Test effettivamente eseguiti

`node ModularizzazioneFase5/tools/test_dispatcher_async.cjs`:
**PASS, 9 gruppi mirati e 210 asserzioni**.

1. Contratto sincrono dei quattro proprietari nativi, registry-lab, Atlas e milestone.
2. Successo sul percorso asincrono con risolutori sincroni e Promise.
3. Claim durante Promise pendente; doppio invio e concorrenza fra i due percorsi.
4. Rifiuti espliciti, stato invariato e successivo tentativo legittimo.
5. Throw, rejection e modifica parziale: stato incerto protetto e causa originale.
6. Ledger nativo reale: una sola occorrenza, ID stabile e nessuna registrazione anticipata.
7. Conservazione del significato stretto di committed, senza doppio ledger registry-lab.
8. Promise accidentale nel percorso sincrono, thenable e callback milestone asincrono.
9. Validazione del proprietario e rifiuti senza esecuzione di un motore incompatibile.

Il dispatcher ed EventSchedule59 sono caricati dai **sorgenti reali** in Node/VM;
solo i confini dei risolutori sono fixture controllate. Non è un collaudo completo
dei motori né del browser. Nessun backend modificato, nessuna partita o campagna naturale.

PASS anche: build canonica 282 frammenti, `--strict-release --check`, integrità,
`node --check` dei 10 script della build e `git diff --check`.
Il sorgente del catalogo è confrontato byte per byte con la base: **99 eventi invariati**.
Il test mirato è aggiunto al workflow Fase 5; nessun test preesistente è disabilitato
o indebolito. Le suite cumulative restano demandate a GitHub Actions.

## Build, compatibilità e limiti

Altri file modificati: nuovo test Node, workflow, manifest candidato e HTML
canonico rigenerato nel percorso già esistente, oltre al presente rapporto.

`ModularizzazioneFase5/dist/MioCiv_SAVE01B_PERSISTENZA_CANDIDATO_2026-11-25.html`

- Dimensione: **3.344.107 byte**.
- SHA-256: `cbda9f4ef983cf55b50d60f7033c166d46463db1f4674dd876456d44188b4081`.

Non viene creata una nuova distribuzione da collaudare manualmente. Manifest e
build canonici sono coerenti; baseline e manifest ufficiali restano invariati.

Compatibilità SAVE-01B: `save()`, SaveManager ed EventLab.commit restano sincroni;
backend, formato, avvio, albe, sandbox, backup/ripristino e chiamanti dell'interfaccia
non sono modificati. Nessuna modifica a motori, formule, probabilità o meccaniche.
La verifica locale riguarda il contratto del dispatcher: non si dichiara ripetuto
il collaudo completo SAVE-01B o una migrazione IndexedDB.

Limite intenzionale: la protezione conserva l'identità dell'oggetto `raw` prevista
dal contratto esistente. Non introduce una barriera globale tra decisioni diverse
o una deduplicazione fra schede; sono fuori ambito. Il rifiuto esplicito del
risolutore continua a significare che nessun effetto è stato applicato; dopo
modifiche parziali il risolutore deve lanciare/rifiutare, come nel contratto precedente.

PR #95 in bozza; nessun merge e nessun SAVE-01C.2.2 avviato.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01B_PERSISTENZA_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01B_PERSISTENZA_CANDIDATO_2026-11-25.html)
