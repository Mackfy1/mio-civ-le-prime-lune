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

## Verifica dei requisiti e limiti dell’esperienza sintetica

Il riepilogo distingue requisiti già soddisfatti, predisposti e mancanti, con dettagli espandibili. Prima dell’avvio descrive la partita corrente, non il futuro scenario. Dopo l’avvio, uno stato è «Predisposto» solo se l’adattatore ha scritto una misura verificata e il lettore originale ora conferma la condizione. L’assenza di un adattatore non rende «Non supportato» un requisito già soddisfatto. Le guardie della cucitura distinguono materiali mancanti e disponibilità da ottenere col tiro.

Adattatore operativo e ricollaudato: misura iniziale delle scorte per autonomia e quota protetta dei depositi. A 1.000 alimenti applicata solo in predisposto, a zero scartata. Nessun cambiamento a popolazione o calendario, nessun nuovo tentativo dopo ricaricamento.

Analizzati e non implementati: pratica storica, recente e albe per artigianato, materiali animali, fibre e costruzione. NormalizedPracticeEngine.add registra quantità di lavoro rispetto al lavoro disponibile e lega la pratica recente al giorno. All’alba 1 non può rappresentare 20–40 albe senza inventare una storia o introdurre un nuovo percorso di calendario e simulazione. L’attrezzatura resta quella prodotta o fornita dall’inizializzazione ordinaria; nessuna creazione artificiale di strumenti o di prove tecnologiche. La guardia della cucitura richiede materiali e il risultato di un tiro del motore durante una pratica pertinente. L’esperienza alimentare deriva invece da perdite di qualità osservate durante il tick. Questi registri non vengono simulati dal preparatore.

Chromium mirato: modalità predisposta e naturale, prova positiva e rifiuto dell’adattatore depositi, requisito booleano falso riconosciuto come soddisfatto, mancanze storiche e guardia cucitura, salvataggio/ricaricamento senza duplicati. Uno scenario predisposto di conservazione è risultato non idoneo all’alba 1. Con cinque avanzamenti ordinari ha prodotto Alimenti che cambiano all’alba 6, popup con cinque opzioni, scelta dell’aria e una sola occorrenza nel ledger dopo ricaricamento. Questo è un successo di progressione reale, non un’attivazione iniziale ottenuta dal preparatore. La cucitura completa in scenario predisposto non è stata ottenuta e il criterio di attivazione iniziale di un evento tecnologico complesso resta aperto.

Build strict dai 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni di integrazione e Chromium persistente 18/18 superati. Il catalogo canonico dei 91 eventi è identico. Nessun errore JS nelle prove mirate. Non eseguita una simulazione naturale lunga della cucitura.

SHA-256 aggiornato: e771fa3eff21a51782b1e788a9d04074f802154fc414b5fe11cf14238733dbbc.
