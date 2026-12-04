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

## Cronologia sintetica della pratica

Incremento basato su `08fb2e2`. Il preparatore opera dopo la configurazione, su una copia di una nuova partita DEV predisposta per «Le pelli che non bastano». Usa `CivEngine.workers` e lo stesso fattore morale del lavoro ordinario. Le tre chiavi registrano lo stesso lavoro artigianale, con le due specializzazioni come classificazioni sovrapposte. Ogni coppia alba/chiave è unica, il lavoro è limitato alla capacità disponibile e le righe passano per `NormalizedPracticeEngine.add`. Il lettore di `UnifiedConditionBridge511`, raggiunto tramite `EventLabRules.preview`, verifica tutte le soglie prima di pubblicare la copia.

La cronologia copre le albe 1–30. Lo scenario apre all’alba 30 con meteo allineato tramite il motore originale e ancoraggi iniziali di demografia, osservazioni e lotti allineati. La fixture rappresenta pratica pregressa sintetica. Coorti, scorte, qualità dei lotti e tecnologie non vengono prodotti o consumati da tick retroattivi. Il report `miociv-scenario-preparation/2.0` conserva le righe e le guardie sotto `historicalFixture` e `validation`. L’interfaccia legge anche i report 1.0. Il tentativo iniziale usa ancora EventLab una sola volta. Il calendario ordinario, EventLab e il motore probabilistico della cucitura conservano le proprie regole.

| Prova | Risultato |
| --- | --- |
| Cucitura canonica, fixture esplicita con 10 materiali animali, 10 fibre e le attrezzature ordinarie di 40 abitanti | 30 albe distinte per ciascuna chiave. Storico generale, animale e fibre pari a circa 24,3 ciascuno. Esperienza recente generale circa 24,3. Sei requisiti verificati dal bridge. Popolazione e quantità invariate. |
| Configuratore con scorte standard, attrezzature assenti, alba iniziale diversa da 1, requisito temporale incompatibile | Rifiuti verificati. La cronologia viene scartata e lo scenario conserva la sua data precedente. |
| 30 righe duplicate nella stessa alba | Rifiutate prima della scrittura. Il registro precedente resta identico. |
| Scenario naturale gemello | Avvio all’alba 1 senza cronologia sintetica. |
| Salvataggio e ricarica in Chromium | Cronologia identica, nessun replay. Il tick reale successivo allinea gioco, meteo e controllo della cucitura all’alba 31. |
| Guardia iniziale di cucitura | Materiali presenti nella fixture, tiro non pronto all’avvio. Nessun popup e nessuna occorrenza nel ledger. |
| Depositi | Misura applicata solo nello scenario predisposto con scorte sufficienti. Controlli naturale e scorte insufficienti superati. |
| «Alimenti che cambiano» | Nuova partita ordinaria, seed mondo `MC-MW186KXB-1WDD5`. Popup all’alba 6 dopo cinque avanzamenti reali. |
| Regressioni | Build strict da 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni d’integrazione, 18 controlli Chromium nativi e suite mirata superati. Apertura standalone di Gioco e Atlante, 91 eventi canonici invariati, nessun errore JavaScript. |

**Limiti verificati.** La partenza standard dal configuratore non offre materiali animali e fibre iniziali. Il preparatore segnala la mancanza e il percorso positivo delle sei soglie è dimostrato con una fixture esplicita. Guardia favorevole reale, popup di cucitura dopo un tiro riuscito e confronto del ledger in quel percorso sono `non_eseguito`. Il preparatore non ricostruisce esperienza di costruzione o storia del deterioramento.

Prova mirata riproducibile con `python -B ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py` in un ambiente con Playwright e Chromium.

HTML candidato di 3.138.599 byte. SHA-256 `6c5f36f11cc1482d95e9b609b1d2d8eb068efa14e1c46798d2f964e5cec65645`.

## Registro generale e copertura del catalogo

Base `a111e455112adce0fd6f2365b5f13339953c62bd`. Il catalogo, UnifiedConditionBridge511 ed EventLab corrispondono allo snapshot dell’audit. Il manifest Fase 5 identifica la candidata, mentre il manifest ufficiale resta quello della distribuzione STEP12 consolidata.

| Adattatore | Ingresso e verifica |
| --- | --- |
| Configuratore esistente | Suggerimenti di popolazione e scorte, modificabili e applicati prima degli adattatori. |
| Orologio DEV | Soglie dichiarative di alba fino a 360. Allinea meteo, data dei lotti, osservazioni e ancoraggio demografico della nuova partita. Le altre soglie già vere devono restare vere. |
| Pratica DEV | Soglie storiche, recenti e giorni per artigianato, materiali animali, fibre e costruzione. Quantità normalizzate entro la capacità di lavoro, albe distinte e finestra di 90. La pratica di costruzione rappresenta esperienza, senza aggiungere ripari, occupazione o recuperi. |
| Scorte | Autonomia e quota protetta misurate al giorno risultante attraverso i motori originali, senza modificare le quantità. |

Ogni adattatore lavora su una copia, passa per il lettore originale e può essere scartato senza perdere i cambiamenti validati dagli altri. Uno scenario naturale parte con i soli parametri manuali. Il report e il tentativo già registrato si conservano al caricamento. La matrice viene generata da Chromium con `--matrix` e confronta i 91 ID con l’audit e le 176 condizioni con il catalogo. I segnali vengono classificati dal loro `triggerSource`, separatamente dal tentativo EventLab.

### Verifiche

- Calendario con governo all’alba 12 e controllo naturale all’alba 1. Depositi con apertura all’alba 101, storia di costruzione e quota protetta. Verifiche incrociate con scorte insufficienti e legname zero confermano rollback indipendenti.
- Cucitura su fixture dichiarata con 10 materiali animali compresi nei 12 materiali totali, 10 fibre e attrezzi iniziali per 40 abitanti. All’alba 31 il tick originale ha confrontato 0,966212 e 0,000007826 con la soglia originale 0,00165 in due prove separate. Il test usa semi PRNG 123456 e 1 e isola la sola decisione canonica nel catalogo della fixture. Nel caso favorevole la guardia è diventata vera, il dispatcher ha aperto il popup e «Forare i bordi e passarvi una striscia» ha consumato 1,5 materiali animali e 0,5 fibre. Dopo ricarica, tentativo attivo e una sola occorrenza. Questa è una verifica controllata del percorso, distinta da una scoperta naturale.
- Conservazione con partita ordinaria e popup all’alba 6. La cronologia DEV non genera perdite di qualità. Isolamento dei segnali verificato con il predatore presso il campo.
- Build da 282 frammenti, integrità, pipeline locale con mutazione in copia, audit di 10 script, contratti, 27 asserzioni d’integrazione e 18 controlli Chromium nativi. Il runner locale ha escluso le richieste esterne dopo un timeout di navigazione. Verificata la schedulazione originale di un evento edilizio all’8%, con estrazione favorevole e sfavorevole.

### Limiti

Le scorte di cucitura del caso positivo sono esplicite nella fixture di collaudo. Il configuratore standard continua a segnalare l’assenza di materiali animali e fibre. Non è stato aggiunto un adattatore che simuli la loro origine o fabbrichi attrezzature. La pratica di costruzione non costituisce evidenza di strutture realmente costruite. Campi, raccolti, occupazione e smontaggio, osservazioni da deterioramento, salamoia osservata, esiti ed evidenze tecnologiche e catene di decisioni richiedono lo stato prodotto dai rispettivi motori. I 27 segnali richiedono il motore sorgente. Le scoperte esigono conoscenza acquisita o selezionata esplicitamente nel configuratore. Questi casi non sono certificati come attivabili dal solo preparatore.

Il perimetro conserva le scelte narrative e la separazione fra osservazione, esito e conoscenza. Il preparatore non scrive il ledger delle decisioni e non interviene su probabilità o progressione ordinaria. Restano aperti il collaudo manuale e la copertura esaustiva dei salvataggi storici.

HTML candidato di 3.141.742 byte, SHA-256 `c61d258fd425898b244aaa02be449cb53e054a11625940876bf287d7d4f073f8`. Matrice riproducibile con `python -B ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py --matrix Documentazione/Candidati/MATRICE_COPERTURA_PR91.md` in un ambiente con Playwright e Chromium.

## Copertura integrata — base d69c26c e piano b6faa48

L’incremento riusa il registro degli adattatori, lo snapshot canonico di 91 eventi e i lettori originali. La build candidata contiene 282 frammenti. Manifest Fase 5 e dist aggiornati insieme. SHA-256 `07b0d5eddce8a5d5b10c2967cb36101ab6c77a58d5f6dc71737cda65012ff718`, 3.148.526 byte.

| Famiglia | Esito e perimetro |
| --- | --- |
| Inventario | La cucitura può partire dal configuratore standard con una dotazione sintetica dichiarata, calcolata dalla ricetta originale. Il materiale animale è una componente del totale, il materiale comune resta invariato e le fibre sono registrate nell’inventario reale. La dotazione viene esclusa con materiale manuale, risorse incompatibili o attrezzature insufficienti. Il tiro resta necessario. |
| Costruzioni | Conservato l’adattatore della pratica e il collaudo dei depositi. Capacità costruita, occupazione, smontaggio e recupero richiedono un replay coordinato di produzione, usura, uso e recupero. La sola pratica non li certifica. Collaudata la schedulazione edilizia canonica all’8%, separatamente dal popup. |
| Conservazione | Replay di cinque deterioramenti reali dei lotti, con meteo, capienza, qualità e perdite del dominio. Il contatore segue la regola del tick ordinario, un’osservazione per alba con perdita. In assenza di campioni validi può essere aggiunta una piccola scorta DEV dichiarata. Le quantità alimentari esplicite prevalgono sul replay. Le cinque albe non simulano consumi, raccolti o invecchiamento. |
| Agricoltura | Semina e crescita tramite TerritorialCrops su semi identificati e autorizzazione dell’utente, entro i limiti ambientali e stagionali. Il replay registra soltanto ciò che il campo produce senza aggiungere ore di cura o mietitura. Cure, raccolti e cicli completi restano dipendenti dal lavoro reale. |
| Sale | Ricognizione tramite recognizeSaltFromExploration, soltanto presso una salamoia presente con campo abitato e conoscenza dei materiali sufficiente. Positivo su fixture Excel presso la fonte canonica r6. Negativo nella partenza ordinaria senza un campo idoneo. Nessuna fonte spostata. Evaporazione, ripetibilità e procedimento richiedono prove effettive. |
| Tecnologie e società | Provato l’avvio di tentativi reali tramite scelte canoniche. Gli esiti, le evidenze e i passaggi sociali che dipendono da decisioni precedenti restano fuori dalla preparazione automatica: costruirli richiede una scelta esplicita e una sequenza autentica di azioni e lavoro. |
| Segnali nativi | Matrice con ID e riferimenti sorgente statici. Verificata l’esclusione del predatore presso il campo dal dispatcher mirato. Le emissioni dei motori nativi non sono state collaudate una per una. |

Dal riferimento 5/6/52/27/1 si passa a **6 completamente predisponibili, 11 parzialmente, 46 dipendenti dalla progressione, 27 da segnale, 1 non supportato**. «Alimenti che cambiano» è ora predisponibile. Germinazione, piante contese, acqua e terra, mietitura e prova salina passano da progressione a predisposizione parziale. La cucitura resta parziale per la guardia. «Tracce nell’acqua» resta parziale per i vincoli geografici e di ricognizione. La matrice distingue predisposizione, guardie e prove effettive.

Chromium ha verificato la dotazione standard e il rifiuto con scorte manuali, lo scenario naturale, rollback indipendenti, germinazione e assenza di semi, salamoia presente e assente, e il flusso di «Alimenti che cambiano» con tutti i 91 eventi, scelta del contenitore, tentativo attivo e ledger unico dopo reload. Il confronto ordinario ha aperto lo stesso evento all’alba 6 attraverso cinque tick completi. Il precedente collaudo della cucitura con PRNG controllato resta riproducibile e distinto dalla partenza standard, che verifica preparazione e guardia iniziale.

Verifiche eseguite: build strict, integrità, audit sintassi, pipeline locale, contratti, 27 asserzioni d’integrazione, 18 controlli Chromium nativi e suite mirata. I browser locali hanno escluso le richieste esterne. La matrice è riproducibile con `python -B ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py --matrix Documentazione/Candidati/MATRICE_COPERTURA_PR91.md`. Il catalogo e i motori ordinari, inclusi probabilità, scheduler e dispatcher, restano quelli della base. Questo incremento non conclude l’automazione delle famiglie che richiedono progressione, decisioni o segnali.

## Replay DEV di costruzione, occupazione, smontaggio e recupero

Base `ec00e2f`, audit `AUDIT_COSTRUZIONI_RIPARI_PR91_2026-11-04.md`. `UnifiedConditionBridge511` delega a `EventAdapter` la lettura della capacità permanente `civ.infrastructure.ripari` e dei sette campi corrispondenti di `civ.technologyExperience`. `EventLabRules.preview` valida i risultati. Il registratore del tick è stato spostato in `EquipmentEngine.recordExperience` mantenendo gli stessi incrementi e il controllo sull’alba, così il replay e il gioco ordinario usano lo stesso registro.

Un solo adattatore seleziona le condizioni regionali di riparo e lavora su clone DEV. Il replay usa capacità effettiva e piano del lavoro, i lotti e i costi di `EquipmentEngine.craft`, l’usura di `wearHousing` e lo smontaggio di `dismantleShelters`. Durante la costruzione concentra l’attività artigiana sui ripari e poi ripristina le priorità. Lo smontaggio usa lavoro comune riservato e capacità esistente. Recupera solo la quota ammessa dalla provenienza registrata, aggiorna entrambi gli inventari e riconcilia nel rapporto giornaliero le entrate e le uscite. I ripari d’emergenza sono estranei al replay.

I valori manuali sono le scorte di apertura. Il replay può consumarle e recuperarle secondo il motore. Senza legname/materiali o senza lavoro artigiano la transazione viene scartata. Il replay è limitato all’alba 360 e rappresenta la storia dei ripari, senza simulare nutrizione, invecchiamento, raccolti o altri eventi. Non sblocca tecnologie. In modalità naturale il preparatore non avanza il calendario.

| Evento | Alba | Evidenza della fixture con 40 abitanti e 100 legname / 100 materiali iniziali |
| --- | ---: | --- |
| Prime abitazioni · osservazione | 123 | 32 capacità costruita e 120 albe occupate |
| Prime abitazioni · riparo instabile | 63 | 20 costruita e 60 albe occupate |
| Prime abitazioni · giunture | 26 | 40 costruita, 20,73 lavoro e capacità residua positiva |
| Prime abitazioni · prove | 183 | 36 costruita e 180 albe occupate |
| Ripari durevoli · vento | 48 | 20 costruita e 45 albe occupate |
| Ripari durevoli · pioggia | 93 | 28 costruita e 90 albe occupate |
| Ripari durevoli · trasporto | 14 | 12 capacità smontata in 3 albe, 3,72 materiali complessivi recuperati |
| Ripari durevoli · riuso | 17 | 12 capacità smontata, 3,87 materiali complessivi recuperati in 3 albe |

Le soglie degli otto eventi sono state verificate in Chromium con il catalogo completo. Con il seed base nessuno degli otto tentativi ha aperto il popup. Per «Giunture» il dispatcher originale ha respinto `PR91-SHELTER-0` con estrazione 65 e ha accettato `PR91-SHELTER-13`, senza modificare l’8%. La scelta «Osservare quella disposizione» ha aggiunto esattamente un punto di progresso. Dopo ricarica, unica risoluzione nel ledger e storia identica, senza nuovo tentativo. Il primo tick ordinario ha registrato l’alba successiva. I popup degli altri sette eventi non sono stati certificati.

Build strict da 282 frammenti, integrità, audit sintassi, pipeline locale, contratti, 27 asserzioni d’integrazione, 18 controlli Chromium nativi e suite mirata superati. Matrice 91 eventi / 176 condizioni aggiornata. Otto eventi passano da progressione naturale a predisponibilità parziale, perché conservano la guardia probabilistica.

HTML candidato di 3.153.927 byte, SHA-256 `9796adf6c3115ffd8b31350dcab5c7c25127ffb805f4238b9a3e24c9f202534b`.

## MVP catena di conservazione — base 0a5a0b2

Negli strumenti DEV dello scenario predisposto «Alimenti che cambiano», il comando esplicito di avanzamento applica un’alba di prova su clone con TechnologyAttemptEngine.stepRegion. Il replay aggiorna calendario e meteo, conserva il campione e l’esito previsto all’avvio e pubblica il clone solo dopo salvataggio riuscito. L’avanzamento si ferma quando il risultato è pronto. Un secondo comando apre la decisione canonica tramite preview ed EventLab. Il giocatore sceglie l’esame. Il replay è limitato a questa famiglia e richiede un’alba ordinaria se cambierebbe la stagione, se ci sono attività concorrenti o se il tentativo richiede lavoro.

Chromium con tutti i 91 eventi ha verificato popup iniziale, scelta del contenitore, pagamento unico di 0,8 materiali comuni e prelievo del campione, durata canonica di 7 albe, esito utile per fermentazione con osservazioni originali, popup di esame, scelta e occorrenza unica. Verificati Progetti e ricarica nei tre stati attivo, concluso da esaminare e concluso esaminato. Prima alba ordinaria dopo l’esame verificata. I casi con fibre insufficienti, campione mancante, tentativo concorrente, risultato non esaminato, regione non più abitata e durata incompleta hanno bloccato le rispettive operazioni. Verificata l’assenza di replay in Scenario naturale.

Passati build strict da 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni d’integrazione e suite Chromium mirata. Matrice aggiornata con il collaudo di esame. I totali di predisposizione iniziale restano invariati perché l’esame richiede prima una scelta e una prova reale. Conferma, consolidamento e altre famiglie restano fuori da questo MVP.

HTML candidato 3.158.926 byte. SHA-256 `c319ba4b93709cb7934a499cc515c846019ea1d44ef888ef087ccfceac1d7efa`.

## Conferma e consolidamento della conservazione

Base 6077862. Il pannello DEV distingue prova attiva, esito da esaminare, esito esaminato, conferma e scoperta. La ricerca apre soltanto una decisione canonica univoca e idonea tramite EventLab. Restano applicati calendario, decisioni pendenti e rinvii. Il motore originale conserva la responsabilità di conferma e scoperta.

Chromium, con tutti i 91 eventi, ha respinto il consolidamento dopo una sola prova utile esaminata, senza nuove voci nel ledger. Rispettato il cooldown di 15 albe tramite avanzamento ordinario, con risoluzione delle decisioni sociali concorrenti. La seconda scelta del contenitore all’alba 21 ha avviato una prova di sette albe. Il motore ha registrato due prove utili per fermentazione e la conferma. Dopo il secondo popup di esame e la scelta, il consolidamento canonico ha acquisito la fermentazione all’alba 29. Progetti, giorno della scoperta, ricarica e ledger verificati (2 avvii, 2 esami, 1 consolidamento). Essiccazione e affumicatura non sono state collaudate fino alla scoperta.

Superati build strict dai 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni d’integrazione e suite Chromium. Matrice aggiornata per gli eventi collaudati. HTML di 3.159.810 byte, SHA-256 7545d7468cba8fb477e6aa00297264e2023d98b577f375cb23c6fb85de1dee36.

## Checkpoint dei 54 eventi tecnologici — ripari

Base 1736902. Il replay infrastrutturale condiviso già in uso è stato riutilizzato per tutti gli otto eventi di Prime abitazioni e Ripari durevoli. Per ciascuno la suite Chromium sceglie, con il calcolo originale, un seed favorevole e uno sfavorevole allo scheduler all’8%. Il rifiuto non aggiunge voci al ledger. Il successo apre il popup con il catalogo completo. Il test sceglie l’opzione canonica con effetti e verifica l’incremento di progresso e/o l’abilitazione dell’esperimento previsti, senza conoscenza acquisita. Verificati una sola occorrenza, salvataggio, reload, assenza di replay duplicato e primo tick ordinario per ciascuno.

La matrice separa i 54 eventi per motore e distingue il collaudo con popup, scelta, effetto, ledger e reload. Con questo criterio e catalogo completo, il perimetro certificato sale da 4 a 11 eventi. Ai tre eventi della catena di fermentazione si aggiungono tutti gli otto dei ripari, dei quali solo Giunture era già certificato. Gli altri 43 mantengono le evidenze parziali o i blocchi indicati in matrice. Restano da verificare in particolare gli annunci di scoperta dopo acquisizione autentica, le catene di cucitura e depositi, le fasi agricole e saline e i rami essiccazione e affumicatura.

Superata la suite Chromium, inclusa la generazione della matrice 91/176 e il riepilogo dei 54 eventi. Incremento di test e documentazione. Nessuna modifica applicativa e nessuna nuova build.

## Annunci di scoperta — primo collaudo con producer autentico

Riferimento: checkpoint `f597061` (11/54). La suite mirata del preparatore è ora eseguita dal workflow CI Fase 5 dopo i controlli nativi. Il primo collegamento al CI non era valido per un percorso errato; corretto nel commit `9c488cf`. Il run `41859205838` ha terminato con **success** e comprende il nuovo test.

La suite estende il percorso reale di fermentazione già esistente: dopo due tentativi utili, due esami e consolidamento canonico, verifica la comparsa dell'evento `scoperta-fermentazione`, il popup di sola presa visione (`registry-discovery`), l'acknowledgement tramite controllo UI, il ledger `done` con una sola occorrenza, salvataggio/ricaricamento e assenza di nuova mutazione dello stato `technologyProgress`. La conoscenza iniziale non è inserita da una fixture né assegnata come flag: proviene da `TechnologyEngine.discover` chiamato nella scelta di consolidamento. Non sono stati modificati motori, eventi o probabilità. **Il totale E2E sale da 11 a 12 / 54**; gli altri 17 annunci non sono certificati per analogia.

La matrice 91/176 mantiene invariati i conteggi di predisponibilità (6 completi / 19 parziali): l'annuncio di una scoperta richiede conoscenza vera e non costituisce un nuovo adattatore di predisposizione iniziale. I due commit di codice test/CI e gli aggiornamenti documentali non richiedono nuova build dell'HTML candidato.

## Blocco A — esperimenti materiali

Base b38ecdc. Il controller DEV riconosce la famiglia dalle azioni canoniche del bersaglio, prepara l’ingresso della catena anche se dall’Atlante si sceglie un evento successivo e mantiene distinto il bersaglio richiesto dal popup iniziale. Da lì ricerca soltanto decisioni compatibili con la fase e confermate da preview e dispatcher. Il replay di una singola alba, su copia, usa la quota artigiana ottenuta da WorkEngine e consegna il lavoro a TechnologyAttemptEngine. Con lavoro assente, movimenti, interruzioni, altri tentativi o cambio di stagione viene richiesto l’avanzamento ordinario. Le scelte restano manuali. Nessun nuovo stato artificiale di successo, conferma, scoperta o ledger.

| Catena | Evidenza con catalogo completo |
| --- | --- |
| Conservazione | Fermentazione ricollaudata. Essiccazione con aria e ripetizione rialzata in ambiente idoneo. Affumicatura con focolare e prova a distanza, usando un lotto esplicito di 20 carne inserito nel banco prova via FoodLotEngine prima della prima scelta. Due esami e consolidamento verificati per ramo. |
| Cucitura | Tiro originale con PRNG controllato esclusivamente nel test. Scelte di foratura, distanza e regolarità. Una prova parziale, poi due utili con osservazioni canoniche. Tre esami e scoperta all’alba 52. |
| Depositi | Selezione del consolidamento dall’Atlante simulata passando l’ID al preparatore, che ha aperto l’osservazione iniziale. Scorte alimentari e 8 fibre dichiarate nel banco prova. Due risultati utili generici senza conferma. Terza prova nello spazio dedicato, esame e scoperta all’alba 136. |

Progetti, effetti e ledger controllati con ricariche lungo le catene. I percorsi di prova usano dotazioni esplicite. Nel configuratore standard, eventuali fibre mancanti per depositi o conservazione vanno ottenute giocando; il replay non le crea. Il tiro della cucitura resta affidato al gioco e i cooldown richiedono albe ordinarie. I risultati non implicano attivazione immediata di ogni evento a partire da qualsiasi configurazione.

Il Blocco A passa da 3 a 12 eventi certificati con catalogo completo. La matrice documenta separatamente le evidenze dei 54 eventi; i conteggi della predisposizione iniziale restano invariati. Nessun lavoro sui produttori dei Blocchi B e C.

Verificati build strict dai 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni di integrazione e suite Chromium con matrice 91/176. HTML candidato 3.162.625 byte, SHA-256 c4355120fc7df3100c308c9887f4253c9b0b2fe63790f4e56904781db8e4054f.

## Blocco B — checkpoint agricolo e catena salina

Base 13d86b4, Actions del Blocco A verde. Il controller DEV riconosce le due famiglie dalle condizioni canoniche. Se il bersaglio è avanzato, conserva il suo ID e seleziona l’ingresso botanico o salino. Le decisioni idonee passano da preview, scheduler e dispatcher. Il pannello mostra campo, progressione e motivo di blocco. L’avanzamento agricolo usa tick ordinari quando servono osservazione, lavoro, cure e raccolta. L’esperimento salino può avanzare una singola alba su clone tramite SaltEvaporationEngine.reserve con la quota canonica del 12%. Se manca il lavoro o il materiale, il clone viene scartato.

Scenario salino predisposto: il generatore può collocare il campo iniziale presso una salamoia già prevista. Il motore usa la ricognizione ordinaria sulla geologia esistente. Con mondo Excel è stato selezionato il campo r6. Chromium ha certificato i cinque eventi fino a sale-nuova-pratica, con due prove canoniche al fuoco, residuo sufficiente in entrambe, due unità di legname spese per prova, acquisizione della tecnica, ledger unico per evento e reload all’alba 11.

Agricoltura: certificati agri-germogli, semi-dimenticati e agri-germinazione-osservata con tutti i 91 eventi. Il test ha osservato le piante attraverso raccolta ordinaria fino all’alba 14, ha selezionato il riconoscimento e l’autorizzazione, ha seminato con semi identificati prodotti dalla raccolta e ha verificato la germinazione e il reload. Gli otto passaggi rimanenti (competizione, acqua e terra, evidenza e politiche di cura, sapere coltivare, mietitura, uso del raccolto e cicli ripetuti) hanno diagnostica e accesso ai tick ordinari. Non sono certificati end-to-end in questo checkpoint. Nessuna evidenza agricola o conoscenza viene inventata per prepararli.

Superati build strict da 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni d’integrazione e suite Chromium cumulativa. HTML candidato 3.168.951 byte, SHA-256 4fc25bf848501de38024186e38a3b06cc492bf0c6c7e77baa43253d1f58b2511.

## Blocco B — progressione agricola completa

Base 1900812. Il produttore agricolo mostra semi e conoscenza di riproduzione, meteo, crescita, pressione, lavoro di cura, interventi in attesa, raccolto e cicli. Rilegge sul clone i requisiti correnti dell’evento bersaglio con EventLabRules.preview. Il comando comune esegue fino a sette tick ordinari e si ferma su decisioni, rapporti, vigilia della maturazione o conclusione di un campo. La semina resta una scelta con i semi reali del campo.

La prima prova ha mostrato che un campo piccolo può maturare ed essere mietuto nello stesso tick, prima che EventLab legga la maturità. Il comando contestuale «Lascia maturare senza mietere per un’alba» esegue un tick ordinario con priorità locale di coltivazione zero, poi ripristina la direttiva. Così la scelta di mietitura può comparire nel dispatcher senza anticipare raccolto o maturazione. Le altre attività continuano normalmente. Nessuna modifica a motori, soglie o durate.

La suite Chromium segue una sola partita DEV con tutti i 91 eventi, dall’osservazione botanica ai cicli ripetuti. Registra irrigazione e diserbo realmente lavorati, presa visione delle cure, politica regolare, scelta di mietitura, riserva delle sementi, raccolti e conoscenza della coltivazione. Dopo il terzo ciclo, verifica l’annuncio e il consolidamento, l’occorrenza unica degli otto eventi aggiuntivi e la persistenza di storia e ledger. I semi dei cicli successivi provengono dalle scorte della partita. Il percorso richiede stagioni adatte e sopravvivenza della comunità, quindi una configurazione o un seed diverso possono allungarlo.

HTML candidato 3.173.620 byte, SHA-256 6806c4ce63a3cd58fd2f234df31dc297d69daa914faafec5bba604c48bd7a4c4.

Risultato finale: 11/11 agricoli e 5/5 salini collaudati. Mietitura all’alba 105, scelta delle sementi alla 106, coltivazione acquisita dal motore alla 814 e pratica consolidata alla 815. Passati build strict, integrità, pipeline locale, contratti, 27 asserzioni d’integrazione, 18 controlli Chromium nativi e suite Chromium cumulativa con matrice 91/176.

## Certificazione degli annunci di scoperta

Base 0f32c3d. Il preparatore legge la condizione canonica di conoscenza dell’annuncio e riconduce il bersaglio al produttore esistente. Per i tentativi materiali e l’agricoltura usa la catena già disponibile. Per le sperimentazioni dei ripari individua la scelta di sblocco nel catalogo. Segnala l’assenza di un percorso quando non trova un produttore. La presa visione resta una decisione distinta dall’acquisizione, verificata senza modifica dello stato della conoscenza.

La matrice conta gli ID univoci. Al checkpoint 37/54, l’unico annuncio già certificato era scoperta-fermentazione. Le verifiche aggiunte riguardano scoperta-essiccazione, scoperta-affumicatura, scoperta-cucitura-pelli, scoperta-depositi-dedicati, scoperta-prime-abitazioni, scoperta-ripari-durevoli, scoperta-semina-intenzionale e scoperta-coltivazione-semplice. Le prove riusano le catene canoniche, conservano il catalogo intero e controllano popup, presa visione, ledger e ricarica. Le prove di cucitura e ripari impiegano casualità controllata solo nel banco prova, con guardie e soglie originali.

Restano aperti nove annunci. Per scoperta-salatura la tecnica di evaporazione acquisita da SaltEvaporationEngine non sblocca la conoscenza TechnologyEngine richiesta da FoodLotEngine e dall’annuncio. Per scoperta-costruzione-terra-cruda, scoperta-mattoni-crudi-standardizzati, scoperta-muratura-pietra, scoperta-progettazione-edilizia, scoperta-forni, scoperta-carbone-vegetale, scoperta-ceramica e scoperta-metallurgia-rame non è stato individuato uno sblocco raggiungibile nel catalogo o nei produttori ordinari. TechnologyEngine.experiment richiede comunque disponibilità e autorizzazione. Impostarle nella fixture certificherebbe solo l’annuncio a valle di uno sblocco artificiale, perciò questi nove casi rimangono fuori dalla certificazione.

HTML candidato 3.175.475 byte, SHA-256 469f25895c45ab0772b577e594360f982fcf145a1f1313ed99190fce5b9ebf2c.

Risultato: 45/54 ID univoci certificati, 9 aperti. Superati build strict da 282 frammenti, integrità, audit sintattico, pipeline locale, contratti, 27 asserzioni di integrazione, 18 controlli Chromium nativi e suite Chromium cumulativa. Catalogo sorgente invariato e matrice verificata su 91 eventi e 176 condizioni.

## BUG-02 — consolidamento con una prova ancora attiva

Il catalogo poteva rendere eleggibile il consolidamento dopo conferma e ultimo esito esaminato, mentre technology.discover rifiutava anche qualsiasi tentativo attivo della stessa famiglia. EventLab ora usa il medesimo controllo sia prima di aprire le decisioni dedicate al consolidamento sia al commit della scelta. La modifica vale per essiccazione, affumicatura, fermentazione, cucitura e depositi. Catalogo, probabilità e costi invariati.

Durante la normalizzazione del salvataggio, se un popup dedicato al consolidamento risulta bloccato e il suo ledger coincide, viene ritirata soltanto l’occorrenza mai risolta. La storia delle scelte precedenti e il relativo cooldown vengono mantenuti. Nessuna scelta automatica e nessuna modifica al tentativo attivo.

Chromium, backup reale MioCiv_BACKUP_COMPLETO_alba_147.json importato dal comando di ripristino completo. A 147 il tentativo iniziato a 145 era identico, comprese durata, campione, costi e scorte. Concluso ed esaminato a 152. Consolidamento effettivo a 153, annuncio canonico preso in visione a 154. Selezionata e salvata l’affumicatura per la carne nelle politiche alimentari. Conoscenza, data di acquisizione e politica verificate dopo reload. Il backup reale è rimasto fuori dal repository.

Superati anche fixture legacy riproducibile, suite Chromium cumulativa con regressioni sui cinque consolidamenti, build strict da 282 frammenti, integrità, pipeline locale, contratti e 27 asserzioni d’integrazione. HTML candidato 3.177.286 byte, SHA-256 2e005c45073e6e880d69e4c6ece3a4ae3174e0e9994e568b0a96cb2fc37d1022.

## Scelta dei campioni, diario e strumenti DEV

Ripresa dal commit a38eae2 e dalle modifiche locali già avviate. La candidata contiene 282 frammenti, misura 3.194.313 byte e ha SHA-256 `c97aebf090365e12170b8a2e41994433d7ab9bb5d7b191d625d254e04995f0c8`.

| Area | Modifica | File di riferimento |
| --- | --- | --- |
| Campione e diagnosi | Le scelte alimentari propongono i lotti reali della regione. Il commit ricontrolla il lotto specifico, anche fra lotti della stessa categoria. Un lotto esaurito o cambiato richiede una nuova selezione. L'interfaccia distingue quantità, qualità, riserva, trattamento, compatibilità e disponibilità nel campo. | TechnologyAttemptEngine, ProjectCenter, EventLab e risoluzione popup |
| Diario | Le prove esaminate espongono campione, metodo, tempi, lavoro, consumi, condizioni registrate ed esito. Il confronto evidenzia le osservazioni esclusive di ciascuna prova. I dati storici mancanti restano espliciti. | ProjectCenter |
| Scorte DEV | Il pannello gestisce le scorte regionali e consente di creare lotti indipendenti, modificare un lotto senza cambiarne la qualità se omessa e impostare il totale preservando le riserve. Conferma e log delle operazioni sono separati dalla cronologia di gioco. | FoodLotEngine, MetricsEngine e collegamenti UI |
| Rinuncia | La scelta canonica «Non rischiare altre provviste» registra un'attesa di 20 albe per l'evento iniziale della conservazione. Il calendario canonico continua ad applicarsi. Prove attive e consolidamenti restano operativi. | EventLab |

Build strict, integrità, pipeline locale, audit sintattico, contratti e 27 asserzioni d'integrazione superati. Chromium nativo ha superato 18 controlli, compresi rinvio, ripresa, persistenza, sincronizzazione e commit unico. Il backup reale dell'alba 147 è stato importato e rigiocato. La prova preesistente si è conclusa ed è stata esaminata all'alba 152, l'affumicatura è stata acquisita alla 153 e l'annuncio è stato preso in visione alla 154. Dopo il ricaricamento sono rimaste disponibili conoscenza e politica alimentare. Il backup è rimasto fuori dal repository.

La matrice di copertura rimane valida perché gli ID e i requisiti dichiarativi dei 91 eventi sono invariati. I collaudi non estendono la certificazione ai nove eventi tecnologici già aperti.

I test mirati hanno verificato il rifiuto di un lotto esaurito senza sostituzione implicita, il consumo del lotto scelto fra due lotti della stessa categoria, il confronto di due prove esaminate e la pausa dalla 13ª alla 33ª alba. Le due prove di fermentazione della fixture hanno consolidato il metodo attraverso le scelte canoniche. La suite ha verificato anche essiccazione e affumicatura. Il test DEV ha aggiunto due lotti distinti, preservato la qualità del lotto deteriorato durante la modifica della quantità, verificato aggiunta e rimozione di legname e ricaricato l'inventario con il log.

## DIARIO-01 e rifinitura delle interfacce

Base verificata `5266fa2`, HTML `MioCiv_Fase5_PREPARATORE_SCENARI_DEV_CANDIDATO.html`. Candidata di 3.200.872 byte, SHA-256 `563f886a3c2ee1eceafe73a07a5704ee263da7a03b8297f02880fff90467c4dc`.

- `198-projectcenter.jsfrag` legge il record `attempt` in entrambe le viste e condivide i campi del diario con la tabella. Ogni colonna mostra una prova. Le intestazioni rendono riconoscibili metodo, campione e alba. L'esito compare dopo la revisione. I campi storici mancanti rimangono espliciti.
- `198-projectcenter.jsfrag` e `176-tech_pie_colors.jsfrag` semplificano le etichette e gli avvisi ordinari dei campioni. La distinzione usa stato, provenienza, età relativa e dimensione della porzione quando disponibili. Le lettere distinguono porzioni altrimenti omonime. Il valore selezionato resta il riferimento esatto al lotto esistente. La diagnostica DEV mantiene quantità e qualità.
- `188-metricsengine.jsfrag`, `189-eventactivationinspectorfix4.jsfrag` e `001-part.htmlfrag` mostrano i campi pertinenti alla singola operazione DEV. La modalità di prova usa i controlli esistenti. La diagnostica distingue requisiti soddisfatti, mancanti e non verificabili e mantiene consultabili i dettagli tecnici.
- La modifica riguarda la presentazione. Le osservazioni e gli esiti esposti provengono dai record già esaminati. Catalogo, condizioni, motori, consumo dei campioni e schema dei salvataggi mantengono la stessa implementazione.

Build strict da 282 frammenti, integrità, pipeline locale, audit JavaScript, contratti, 27 asserzioni di integrazione e 18 controlli Chromium nativi superati. Superato anche il ripristino del backup reale dell'alba 147 con consolidamento e persistenza dell'affumicatura. Il test visivo delle albe 23 e 30 usa due record ricostruiti come fixture a partire dalla segnalazione, con un terzo record incompleto per verificare il comportamento dei dati storici. Tabella e intestazioni controllate a 1280 e 390 px dopo ricaricamento.

La suite cumulativa ha verificato scelta fra lotti della stessa categoria, campione deteriorato, rifiuto del lotto esaurito, ricarica della decisione sospesa e consumo esatto alla ripresa. Sono passati i consolidamenti di fermentazione, essiccazione e affumicatura e la regressione BUG-02. La prova mirata Chromium ha verificato il cambio fra tutte le operazioni del pannello scorte, le modifiche effettive ai lotti e al legname e la persistenza del log.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_Fase5_PREPARATORE_SCENARI_DEV_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_Fase5_PREPARATORE_SCENARI_DEV_CANDIDATO.html)
