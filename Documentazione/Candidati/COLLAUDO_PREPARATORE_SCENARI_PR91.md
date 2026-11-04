# PR #91 — Preparatore scenari DEV, fase 1

Il configuratore da Atlante offre Scenario predisposto, predefinito, e Scenario naturale. Il nuovo scenario applica prima il draft confermato. Il preparatore registra piano, origine, operazioni, esito dichiarativo, guardie note e tentativo con eventuale riferimento al ledger in scenarioPreparation v1. La modalità naturale salta gli adattatori. La preparazione non opera su partite ordinarie o sulla partita corrente. EventLab resta l'autorità finale e riceve un solo tentativo mirato, senza alterazione di calendario o probabilità.

## Adattatori e limiti

- Depositi dedicati, autonomia alimentare e quota protetta. Una misura delle scorte all'alba iniziale usa DedicatedStorageEngine.allocate, CivEngine.ration e StoragePressureHistory.record. Non crea capienza, scorte, perdita osservata o giorni trascorsi. Se la quantità scelta non rispetta le soglie, scarta la misura e spiega il conflitto. La preparazione e i controlli si svolgono su una copia, con pubblicazione della sola misura verificata e ripristino del riferimento allo stato anche in caso di errore.
- Conservazione. Le albe di esperienza sono registrate durante il deterioramento reale. Non si scrivono contatori storici né si attribuiscono tecnologie. I requisiti vengono diagnosticati sullo stato iniziale.
- Cucitura. NormalizedPracticeEngine registra albe effettive e SewingProbabilityEngine applica una guardia ulteriore. Il preparatore espone il limite, senza generare lavoro, attrezzi o un tiro riuscito.
- Depositi, esperienza e giorni di pratica, calendario, eventi storici e segnali proprietari rimangono fuori dal perimetro. Nessuna simulazione nascosta. Lo stato del tentativo impedisce una ripetizione dopo ricaricamento. I profili JSON mantengono il loro schema.

## Collaudo

Build strict da 282 frammenti, integrità, contratti, pipeline locale con mutazione, 27 asserzioni di integrazione e Chromium 18/18 superati. Catalogo canonico di 91 eventi identico alla base.

Prove mirate in Chromium: depositi con 1.000 alimenti in predisposto, misura verificata senza modifica del cibo o della popolazione. Stesso evento e scorte in naturale senza misura. Predisposto con zero alimenti, nessun aumento e misura scartata. Verificati alba 1, coorti, ledger vuoto, conferma/modifica, salvataggio, ricaricamento e assenza di nuovo tentativo. Conservazione, cucitura ed evento sociale con soglia temporale mostrano le mancanze senza forzarle. Una fixture editoriale separata verifica l'attivazione unica di un bersaglio idoneo, popup, risoluzione, ricaricamento, estrazione deterministica sfavorevole, ID assente e categoria non supportata. Apertura file HTML standalone e round-trip di un profilo DEV verificati. Nessun errore JS nelle prove mirate.

La misura dei depositi soddisfa solo i requisiti di scorta. L'evento canonico può rimanere inattivo perché le condizioni di esperienza restano mancanti. Restano collaudo manuale e copertura esaustiva dei salvataggi storici.

HTML candidato: ModularizzazioneFase5/dist/MioCiv_Fase5_PREPARATORE_SCENARI_DEV_CANDIDATO.html.
SHA-256: 4c46f4583537007876315eb2d8f3b7fada7b4b4f45ecdc93f9f50b2ed47285a7.
