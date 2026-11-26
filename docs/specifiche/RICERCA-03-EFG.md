# MIO CIV — LE PRIME LUNE
# RICERCA-03 — Specifica operativa unificata E–F–G

**Stato:** progettazione definitivamente approvata il 26 novembre 2026; 18/18 decisioni. Implementazione parziale del pacchetto 1, non ancora validata. Questa specifica è il riferimento canonico per completare l'incarico senza consultare la conversazione originaria.

## Regola permanente di sviluppo

Ogni specifica progettuale definitivamente approvata deve essere salvata integralmente su GitHub **prima** di iniziare la relativa implementazione. GitHub è l'unica fonte canonica sia per il codice sia per la documentazione progettuale. Per RICERCA-03 la formalizzazione nel repository avviene dopo i primi due interventi già pubblicati: conservarli, verificarli e completarli secondo questa specifica.

## 1. Obiettivi, riferimenti e perimetro

- E — Narrazione delle ricerche e delle scoperte: esperienza di scoperta, osservazione e apprendimento della comunità.
- F — Motivazioni dell'inattività: comprendere gli impedimenti distinguendoli dalle condizioni sfavorevoli e dai normali tempi di attesa.
- G — Separazione delle informazioni narrative, tecniche e DEV: esperienza del giocatore, osservazione tecnica e strumenti di manipolazione indipendenti.

Repository: Mackfy1/mio-civ-le-prime-lune.
Riferimento storico di progettazione: f645fc5a1554f2aca1a9281fd357203aadb2de00 (99 eventi, 71 tecnologie; SAVE-02 collaudo manuale 8/8 PASS).
Base effettiva di implementazione: 4ed22b76a8c94ea0879bc5efb6827db3778e042d, consolidamento MIGRAZIONE-01 (M01–M06 6/6 PASS; CI positiva come riportato nel commit).
Ramo candidato: candidate/ricerca03-efg.
Interventi già pubblicati:
- 9de8139e31571dca9e0248e595edf216ab23a20c — separazione diagnostica tecnica e strumenti DEV nel ProjectCenter.
- 52bfd92490e6dc974b8ed63420ca8537ddd79ef6 — riepilogo territoriale e distinzione condizioni attuali e storiche.

Questi interventi non costituiscono completamento del pacchetto 1; la compilazione e i collaudi della candidata non risultano ancora eseguiti. Verificare il ramo effettivo prima di operare. Non ripartire dal riferimento storico né sovrascrivere sviluppi successivi.

## 2. Vincoli inderogabili

- Nessun nuovo evento o tecnologia; confrontare il catalogo con la base effettiva aggiornata.
- Nessuna modifica al bilanciamento non autorizzata.
- Nessuna riscrittura dei motori o delle funzionalità già funzionanti.
- Nessuna modifica strutturale alla persistenza, nessun nuovo registro persistente richiesto.
- Atlante fonte canonica dei contenuti progettati; GitHub unica fonte canonica dei sorgenti e delle specifiche.
- Usare il compilatore canonico e il manifest esistente; non modificare soltanto l'HTML generato.
- Preservare MIGRAZIONE-01 e gli interventi già consolidati.
- Collaudi automatici mirati e preferenza per validazione manuale; audit generale del gameplay e revisione generale dell'interfaccia fuori perimetro.
- Pubblicare una candidata collaudabile prima del consolidamento; non consolidare in main prima della validazione.
- Lavorare senza Codex finché non disponibile; non fermarsi per richiedere nuove approvazioni su decisioni già definite. Segnalare le lacune tecniche senza inventare dati o modificare le regole.

## 3. Decisioni approvate — BLOCCO E

### E01 — Narrazione delle ricerche — Opzione C (ibrida)

Adeguare le descrizioni delle ricerche a un modello ibrido, narrativo e funzionale. La descrizione deve comunicare cosa sta cercando di comprendere la comunità, quali esperienze sta maturando e quali attività sta svolgendo. Conservare l'atmosfera di scoperta, evitando testi troppo tecnici o impersonali. Non anticipare il risultato finale della ricerca. Le informazioni operative indispensabili devono rimanere comprensibili.

### E02 — Evoluzione narrativa — Opzione C (dinamica, progresso ed esperienza)

Introdurre descrizioni dinamiche della maturità delle ricerche, utilizzando il progresso effettivamente accumulato, le osservazioni registrate, le esperienze maturate, gli esperimenti effettuati e le conoscenze realmente acquisite. Anche in assenza di osservazioni intermedie specifiche, il giocatore deve percepire un'evoluzione narrativa basata sul progresso reale, senza leggere lo stesso testo per intere stagioni. Le affermazioni su fatti specifici devono essere fondate su osservazioni ed eventi effettivamente registrati. Conservare le esperienze accumulate. Le fasce narrative sono soltanto presentazione: non diventano nuovi prerequisiti, soglie di scoperta o meccaniche di apprendimento. Non promettere una scoperta imminente, soprattutto nei modelli probabilistici.

Esempio (illustrativo, non nuovi eventi): Prime abitazioni — «La comunità osserva come migliorare la stabilità dei propri ripari»; «I costruttori stanno acquisendo maggiore familiarità con le possibilità offerte dai materiali disponibili»; «Le esperienze accumulate stanno contribuendo a una comprensione più approfondita delle strutture abitative»; dopo la scoperta «La comunità ha imparato a realizzare abitazioni più solide e resistenti».

### E03 — Narrazione degli esperimenti — Opzione B (narrativa e funzionale)

Rivedere la presentazione delle prove materiali e dei relativi risultati. Ogni resoconto comunica il metodo sperimentato, ciò che è stato osservato, l'esito della prova e le eventuali conoscenze maturate, con un racconto breve, specifico e comprensibile. Anche le prove negative devono essere raccontate, senza inventare cause di insuccesso o attribuire loro avanzamenti non registrati. Conservare il diario espandibile degli esperimenti, il confronto tra le prove, i riferimenti ai campioni e ai lotti, le condizioni ambientali registrate e i risultati negativi. Non anticipare risultati non ancora comunicati nella vista ordinaria.

### E04 — Presentazione delle scoperte — Opzione B (narrazione e accesso funzionale)

Uniformare i popup di acquisizione tecnologica: racconto della scoperta, conoscenza acquisita, nuove possibilità effettivamente sbloccate. Pulsante Continua e, quando pertinente, pulsante diretto alla schermata interessata. Il collegamento apre la schermata pertinente ed evidenzia temporaneamente la funzionalità appena acquisita. Non attivare automaticamente politiche, produzioni o trattamenti. Le tecnologie che non sbloccano funzionalità direttamente accessibili non ricevono collegamenti artificiali. Rispettare il flusso esistente degli eventi, comprese acquisizioni consecutive, e la persistenza.

Esempio salatura: «Dopo numerose osservazioni e sperimentazioni, la comunità ha compreso come utilizzare il sale per preservare più a lungo alcuni alimenti». Conoscenza acquisita: il trattamento con il sale può rallentare il deterioramento. Nuove possibilità: trattamento delle eccedenze mediante salatura. Pulsanti Vai alla Conservazione / Continua. Prime abitazioni: destinazione Costruzione, se pertinente. L'evidenziazione temporanea delle nuove funzionalità è approvata e distinta dalla navigazione degli impedimenti F06, che non prevede evidenziazioni.

### E05 — Cronologia delle conoscenze — Opzione C (cronologia narrativa)

Riorganizzare Progetti → Conclusi → Conoscenze acquisite come cronologia narrativa della civiltà, dalla conoscenza più antica alla più recente. Ogni voce contiene il nome, l'alba di acquisizione se registrata e un testo breve e specifico sulla conoscenza acquisita. Utilizzare il registro esistente technologyProgress.discovered e discoveredDay. Se la data manca non inventarla e non alterare la persistenza. Conservare gli altri contenuti conclusi e il diario delle prove.
Esempio illustrativo: alba 42 Essiccazione — preservare alcuni alimenti attraverso l'asciugatura; alba 76 Affumicatura — osservazioni sul fumo e nuovo metodo di conservazione; alba 117 Fermentazione — sfruttare alcune trasformazioni naturali degli alimenti. Non usare queste date come dati fissi.

### E06 — Integrazione con l'Atlante — Opzione B (fonte canonica narrativa)

L'Atlante rimane la fonte canonica dei contenuti narrativi progettati: descrizione della ricerca, testi delle fasce di maturità, annuncio della scoperta, descrizione della conoscenza acquisita, testo della cronologia e associazione alla schermata sbloccata. Progresso effettivo, campioni e consumi, condizioni ambientali, esiti sperimentali, osservazioni effettive e impedimenti attuali derivano dai motori. Riutilizzare i contenuti esistenti quando adeguati, evitando duplicazioni tra sorgenti del gioco e Atlante. Verificare copertura delle tecnologie, campi dell'editor e compilatore, fasce narrative per modello, associazioni di navigazione e date mancanti. Non creare eventi o tecnologie per completare i testi.

## 4. Decisioni approvate — BLOCCO F

### F01 — Presentazione degli impedimenti — Opzione B con integrazione

Mostrare tutti gli impedimenti effettivi della ricerca, non soltanto il primo individuato, accompagnati da collegamenti diretti ai pannelli attraverso i quali il giocatore può risolverli. Non elencare come problemi i prerequisiti soddisfatti. Distinguere impedimenti effettivi, condizioni sfavorevoli, normali tempi di attesa, sospensioni volontarie e decisioni ancora da prendere. Non confondere assenza di progresso nell'ultima alba con blocco attuale. Le classificazioni sono di presentazione, non nuovi stati persistenti dei motori:

| Stato | Significato |
|---|---|
| Disponibile | Nessun impedimento rilevato |
| In corso | Attività effettivamente avviata |
| Ostacolata | Uno o più impedimenti effettivi |
| Condizioni sfavorevoli | Attività possibile, ma con condizioni poco adatte |
| In osservazione | Normale attesa del risultato |
| In attesa di decisione | È necessaria una scelta del giocatore |
| Sospesa | Interruzione volontaria |

### F02 — Condizioni attuali e Avvisi — Opzione A con integrazione

Privilegiare le condizioni attuali. Le anomalie che impediscono la prosecuzione di una ricerca autorizzata devono essere comunicate anche nella sezione Avvisi già esistente. Un avviso per ricerca, contenente tutti gli impedimenti pertinenti; aggiornamento quando cambiano le cause, senza duplicazioni e senza necessità di avanzare l'alba; rimozione quando risolti. Non generare avvisi per sospensioni volontarie, normali tempi di osservazione, condizioni solamente sfavorevoli, risultati negativi ordinari o ritardi nella scoperta probabilistica. Distinguere i dati correnti dalle registrazioni dell'ultima alba, conservate per la vista tecnica (G). Se mancano dati storici, non affermare che nessun lavoro è stato svolto. Non presentare una vecchia causa come attuale.

| Situazione | Avviso |
|---|---|
| Ricerca autorizzata bloccata dalla mancanza di risorse | Sì |
| Professione necessaria inattiva e bloccante | Sì |
| Assenza delle condizioni indispensabili | Sì |
| Sospensione volontaria | No |
| Normale attesa del risultato | No |
| Condizioni sfavorevoli ma non bloccanti | No |
| Scoperta che tarda ad arrivare | No |

Esempio: ricerca Prime abitazioni ostacolata in tutti i territori; Campo del fiume: legname assente; Campo della foresta: Costruzione inattiva. Avviso unico con accesso ai Progetti.

### F03 — Gestione dei territori — Opzione C (riepilogo e dettagli espandibili)

Le ricerche distribuite mostrano quanti territori possono contribuire e quanti presentano impedimenti, con dettagli territoriali inizialmente chiusi. Gli esperimenti regionali mostrano direttamente il territorio interessato, senza elencare territori irrilevanti. I collegamenti operativi rispettano il territorio selezionato. L'avviso generale compare soltanto quando nessun territorio coinvolto può contribuire; un impedimento locale non è un impedimento dell'intera civiltà. I problemi locali rimangono consultabili nei Progetti. L'idoneità non garantisce lavoro effettivo durante la prossima alba. Esempio: tre territori, uno idoneo, due ostacolati: ricerca non globalmente bloccata.

### F04 — Risorse, lavoratori e priorità — Opzione C (informazioni contestuali e funzionali)

Distinguere quantità concrete utili alle decisioni dalle formule interne. Comunicare quantità mancanti quando determinabili e coerenti con la precisione delle Scorte, senza esporre inutilmente coefficienti o soglie matematiche. Indicare le motivazioni effettive dell'indisponibilità dei lavoratori soltanto quando identificabili.

| Impedimento | Informazione richiesta |
|---|---|
| Materiale assente | Nome del materiale |
| Materiale insufficiente | Quantità mancante, se determinabile |
| Materiale riservato | Limitazione della disponibilità |
| Professione inattiva | Professione interessata |
| Lavoratori indisponibili | Motivazione registrata, ad esempio indisponibilità fisica |
| Consuetudine incompatibile | Consuetudine coinvolta |
| Attrezzature insufficienti | Attrezzatura necessaria |
| Altre attività prioritarie | Assorbimento del lavoro, se verificabile |
| Conoscenze mancanti | Prerequisiti comunicabili senza anticipare scoperte |

Distinguere la mancanza di lavoratori dalla mancata assegnazione del lavoro dovuta a direttive, consuetudini o altre attività. Non promettere che cambiare priorità garantisca lavoro. Non considerare mancanti materiali già consumati all'avvio e non più necessari al completamento. Esempio illustrativo: fibre mancanti 0,3 unità; materiali animali mancanti 0,7 unità; attrezzature da artigiano insufficienti, senza mostrare la soglia interna di copertura nella vista ordinaria.

### F05 — Condizioni ambientali — Opzione C (conoscenza progressiva)

Le condizioni ambientali osservabili sono sempre consultabili. La comprensione delle relazioni tra ambiente e risultati emerge dalle esperienze effettivamente registrate. Le indicazioni diventano più precise quando esistono osservazioni sufficienti; non anticipare esiti né suggerire conoscenze ancora non maturate.

| Esperienza | Presentazione |
|---|---|
| Nessuna osservazione | Descrizione della condizione ambientale osservabile |
| Prime esperienze | Possibile relazione tra ambiente e risultato |
| Esperienze consolidate | Relazione conosciuta dalla comunità |

Esempio: «L'aria è umida e le piogge sono frequenti» → «Alcune prove suggeriscono che l'umidità possa influire sull'asciugatura degli alimenti» → «Le esperienze della comunità hanno mostrato che l'umidità ostacola l'essiccazione». Usare tali affermazioni soltanto se sostenute dai dati. Non introdurre nuovi sistemi di apprendimento ambientale. Rispettare la differenza tra condizioni attuali e condizioni registrate all'avvio della prova; non affermare che il meteo successivo modifica necessariamente l'esito già determinato. Condizioni favorevoli o sfavorevoli non sono anomalie; avviso soltanto se impediscono realmente la prosecuzione. Una fonte naturale indispensabile assente può essere un impedimento effettivo. Il risultato negativo si comunica nel resoconto, non negli Avvisi.

### F06 — Collegamenti operativi — Opzione A (navigazione essenziale)

Spiegare il problema e accompagnare il giocatore al pannello pertinente, lasciandogli la responsabilità di individuare la soluzione. Non introdurre suggerimenti strategici, indicazioni prescrittive sulle priorità, evidenziazioni contestuali degli impedimenti o modifiche automatiche alle impostazioni. La temporanea evidenziazione delle funzionalità appena sbloccate rimane prevista da E04, non da F06.

| Problema | Destinazione da verificare |
|---|---|
| Risorse mancanti | Scorte |
| Professione inattiva | Direttive |
| Consuetudine incompatibile | Consuetudini |
| Lavoratori indisponibili | Popolazione / Lavoro |
| Attrezzature insufficienti | Attrezzature |
| Fonte naturale assente | Territorio |

Le destinazioni effettive vanno ricavate dall'interfaccia esistente; selezionare il territorio pertinente senza alterare la partita. Collegamenti ad Ambiente o decisioni se pertinenti e supportati. Non creare pannelli artificiali.

## 5. Decisioni approvate — BLOCCO G

### G01 — Definizione delle modalità informative — Opzione B con precisazione dell'utente

Mantenere tre strumenti distinti. Precisazione dell'utente: «la vista tecnica era sempre per me, ne ho bisogno in fase di sviluppo in cui anche in una partita normale posso vedere dettagli e numeriche più tecniche che un giocatore non dovrebbe vedere, rispecifico che la vista tecnica non è per i giocatori».

- Vista ordinaria: destinata al giocatore; esperienza narrativa, osservazioni della comunità e informazioni necessarie per gestire la civiltà.
- Vista tecnica: destinata esclusivamente allo sviluppatore e al collaudo naturale; osservazione approfondita dei valori numerici e dei motori senza interventi artificiali.
- Modalità DEV: destinata esclusivamente allo sviluppatore e al collaudo controllato; manipolazione delle condizioni della partita.

Non interpretare le modalità come livelli cumulativi obbligatori. G04 e G06 chiariscono definitivamente la separazione fra osservazione e intervento.

### G02 — Vista ordinaria — Opzione B (narrazione e quantità gestionali)

Mantenere l'equilibrio tra narrazione e dati numerici utili alla gestione: quantità delle risorse disponibili, materiali necessari e mancanti, costi e consumi, durata prevista e tempo trascorso, metodo sperimentato, risultato effettivamente comunicato, osservazioni maturate, impedimenti attuali e maturità narrativa. L'avanzamento della ricerca tecnologica è espresso narrativamente. Non mostrare punti interni di ricerca, percentuali di avanzamento della ricerca, probabilità di scoperta, soglie matematiche, qualità numerica interna del campione o risultati predeterminati non ancora osservati. Non eliminare indicatori gestionali esistenti appropriati alle attività materiali estranee alla scoperta.

### G03 — Vista tecnica — Opzione B (diagnostica approfondita e contestuale), integrata da G04

La vista tecnica è uno strumento di osservazione della simulazione durante una partita naturale. Deve mostrare valori effettivi della simulazione, contributi territoriali e motivazioni tecniche disponibili: progresso totale e incremento; soglie e probabilità effettive; lavoro richiesto, disponibile, assegnato e impiegato; abilità dei lavoratori; consumi effettivi; contributi regionali; quantità e qualità dei campioni; temperatura, umidità e altri valori ambientali; esiti e motivazioni tecniche; condizioni attuali e registrazioni dell'ultima alba.

**Precisazione successiva G04:** anche formule, coefficienti, parametri del modello, modificatori, identificativi, registri interni, condizioni di attivazione ed esiti predeterminati appartengono alla vista tecnica, non esclusivamente alla modalità DEV. La specifica finale G01–G04 attribuisce alla vista tecnica gli esiti interni predeterminati; non conservarne l'esclusione proposta prima della precisazione dell'utente.

La consultazione deve essere non mutante: attivare o consultare la vista tecnica non modifica bilanciamento, probabilità, eventi, consumi, avanzamento dell'alba o stato della simulazione. Riferire i dati storici all'alba effettivamente registrata, non mostrare una probabilità passata come attuale. Non inventare dati o registri mancanti. Non introdurre nuovi registri storici o grafici temporali senza necessità verificata e autorizzazione compatibile con i vincoli.

### G04 — Modalità DEV — Soluzione personalizzata (osservazione separata dalla manipolazione)

Precisazione dell'utente: «per me la funzione che deve avere la modalità DEV è simulare una partita reale, ma con la possibilità di modificare tutti i parametri, aggiungere risorse, sbloccare tecnologie, mettere e togliere abitanti, ecc ecc. per la visualizzazione di dettagli tecnici c'è appunto la "vista tecnica"».

La vista tecnica serve a osservare; la modalità DEV serve a intervenire. DEV deve utilizzare gli stessi motori della partita ordinaria, non una simulazione semplificata o alternativa. Obiettivo generale degli strumenti: aggiungere, rimuovere e impostare risorse; aggiungere e rimuovere abitanti; sbloccare tecnologie; predisporre e forzare eventi; modificare parametri e condizioni ambientali; predisporre esperimenti e scenari di collaudo. Non aggirare implicitamente le regole: le forzature devono essere intenzionali e distinguibili dalla normale evoluzione della partita. Esempio: aggiungere sale alle scorte deve consentire l'attivazione naturale degli eventi di salatura nel rispetto dei prerequisiti, non farli scattare automaticamente.

Preservare gli strumenti DEV esistenti e la possibilità di utilizzarli senza mostrare dati tecnici. L'inventario degli strumenti mancanti va registrato separatamente: l'ampliamento generale di tutti gli strumenti DEV non costituisce automaticamente un requisito di implementazione di RICERCA-03. Non duplicare o riscrivere gli strumenti già funzionanti.

### G05 — Uniformità delle schermate — Opzione B (sezioni tecniche espandibili)

Inserire sezioni di dati tecnici espandibili, inizialmente chiuse, nei pannelli pertinenti. La struttura ordinaria rimane invariata; non mescolare narrazione e diagnostica. Quando la vista tecnica è disattivata, le sezioni non devono comparire affatto, indipendentemente da DEV. Gli strumenti di manipolazione restano di competenza DEV.

| Schermata | Informazioni tecniche contestuali |
|---|---|
| Progetti | Progresso, probabilità, contributi |
| Popup | Condizioni di attivazione, effetti |
| Direttive | Calcoli e distribuzione effettiva del lavoro |
| Tecnologie | Parametri e prerequisiti |
| Diari delle prove | Campioni, condizioni, risultati interni |
| Conservazione | Efficacia, deterioramento, modificatori |
| Costruzione | Lavoro, consumi, coefficienti |

Verificare il perimetro effettivo delle schermate interessate da RICERCA-03; non trasformare questa specifica in una revisione generale di tutte le interfacce.

### G06 — Attivazione delle modalità — Opzione A (controlli indipendenti)

Vista tecnica e modalità DEV completamente indipendenti, attivabili e disattivabili separatamente o contemporaneamente durante la stessa partita, senza riavvio, avanzamento automatico delle albe o modifiche automatiche alla simulazione. Disattivare DEV nasconde gli strumenti ma non annulla le modifiche già effettuate. Ricordare le preferenze di visualizzazione sfruttando il sistema esistente; non modificare la persistenza. Escludere entrambi i controlli dall'interfaccia della futura versione pubblica: obiettivo futuro, non ampliamento automatico di RICERCA-03.

| Vista tecnica | DEV | Utilizzo |
|---|---|---|
| No | No | Esperienza del giocatore |
| Sì | No | Collaudo naturale |
| No | Sì | Collaudo dell'esperienza ordinaria con condizioni artificiali |
| Sì | Sì | Collaudo approfondito e controllato |

Verificare e uniformare S.settings.technical e S.devMode. Riesaminare le condizioni combinate (S.settings.technical || S.devMode), senza sostituirle indiscriminatamente: classificare ciascun utilizzo secondo la natura dell'informazione o dello strumento.

## 6. Matrice definitiva delle responsabilità

La vista ordinaria permette di giocare. La vista tecnica permette di osservare. La modalità DEV permette di intervenire.

| Informazione o funzione | Ordinaria | Tecnica | DEV |
|---|:---:|:---:|:---:|
| Narrazione | Sì | Sì | Sì |
| Quantità gestionali | Sì | Sì | Sì |
| Costi e durate | Sì | Sì | Sì |
| Impedimenti | Sì | Sì | Sì |
| Progressi interni | No | Sì | No |
| Probabilità di scoperta | No | Sì | No |
| Formule e coefficienti | No | Sì | No |
| Registri diagnostici | No | Sì | No |
| Qualità numerica dei campioni | No | Sì | No |
| Esiti interni predeterminati | No | Sì | No |
| Modifica delle risorse | No | No | Sì |
| Modifica della popolazione | No | No | Sì |
| Sblocco forzato delle tecnologie | No | No | Sì |
| Predisposizione degli eventi | No | No | Sì |
| Modifica artificiale dei parametri | No | No | Sì |

Le colonne Tecnica e DEV descrivono le funzioni attivate separatamente. Se entrambe sono attive le funzionalità si sommano.

## 7. Architettura logica, requisiti tecnici e dipendenze

Atlante (contenuti progettati) e motori (stato e registrazioni effettivi) alimentano la preparazione delle informazioni: narrazione, condizioni e diagnostica. Da questa derivano vista ordinaria e vista tecnica; DEV interviene esplicitamente sullo stato dei medesimi motori. Questo schema logico non impone un nuovo motore o modulo.

- Progetti, Avvisi e diagnostica devono derivare, quando possibile, dalla stessa valutazione condivisa delle condizioni, senza risultati contraddittori e senza mutare lo stato durante la consultazione.
- E01/E02/E03/E04/E05 dipendono da E06 per i testi progettati e dai motori per i dati dinamici; predisporre il contratto Atlante fin dall'inizio, evitando testi provvisori hardcoded da rimuovere.
- F02 dipende da F01/F03/F04: la valutazione distingue impedimenti reali, ambito territoriale, disponibilità e fase della prova; F05 separa ambiente osservato, sfavorevole e realmente bloccante.
- F06 dipende dalla classificazione F01/F04 e dalla navigazione esistente; E04 usa la navigazione ma aggiunge l'evidenziazione temporanea delle funzionalità appena acquisite, esclusa per F06.
- G01–G04/G06 definiscono la classificazione dei dati e dei controlli prima della presentazione G05; i dati storici di F02 sono consultabili nella vista tecnica. G04 e G06 prevalgono sulla precedente proposta di subordinare i dati tecnici a DEV.
- Le date della cronologia E05 e i dati tecnici devono usare registri esistenti. I dati non registrati sono dichiarati non disponibili; non creare valori fittizi.
- Aggiornare le condizioni e gli Avvisi anche senza avanzamento dell'alba, incluse modifiche DEV pertinenti.
- Verificare il flusso dei popup consecutivi, la selezione del territorio corretto, l'assenza di mutazioni durante la consultazione, la conservazione delle preferenze e la compatibilità con il salvataggio.
- Le quattro configurazioni Tecnica/DEV non modificano i motori per la sola attivazione.

### Sorgenti e componenti interessati

Percorsi già esaminati al riferimento storico (verificare le versioni aggiornate):
- ModularizzazioneFase5/src/gioco/runtime/198-projectcenter.jsfrag — integrazione principale: snapshot, ricerca progressiva, condizioni, storia, diari, costi, Progetti.
- ModularizzazioneFase5/src/gioco/runtime/055-technologyengine.jsfrag — progresso e contributi territoriali; consultazione non mutante.
- ModularizzazioneFase5/src/gioco/runtime/058-technologyattemptengine.jsfrag — esperimenti e campioni.
- ModularizzazioneFase5/src/gioco/runtime/086-saltevaporationengine.jsfrag — prove saline.
- Atlante, editor e catalogo: contenuti narrativi e associazioni.
- Sistema Avvisi, dispatcher degli eventi e popup, navigazione, impostazioni, compilatore canonico e manifest: punti esatti da individuare nell'audit aggiornato.

### Evidenze tecniche di progettazione (da riverificare sulla candidata)

- ProjectCenter: researchCurrentConditions valuta legname, materiali non animali, priorità Costruzione, consuetudini e disponibilità di lavoratori. researchHistory consulta il registro dell'ultima alba; non equivale alle condizioni correnti. researchCard contiene dati storici e diagnostica. discoveryCard usa alcuni testi hardcoded e fallback generico. Diari: preservare confronto e campione; esito non comunicato non visibile al giocatore. Progetti conserva In corso, In attesa, Conclusi.
- TechnologyEngine.progressive: Prime abitazioni; contributi regionali da lavoro e materiali effettivi; aggregazione, incremento e probabilità registrati; soglie e coefficienti esistenti non vanno modificati. Il registro last contiene giorno, lavoro, abilità, incremento, probabilità e indicazione di verifica; leggere la data reale. Non inferire specifiche osservazioni da una tappa soppressa.
- TechnologyAttemptEngine: famiglie conservazione-alimenti, salatura-alimenti, cucitura-pelli, depositi-dedicati; molti materiali sono pagati all'avvio; prove con lavoro residuo e durata minima, alcune con risultato determinato dal profilo ambientale iniziale. I campioni alimentari e le prove regionali mantengono il territorio effettivo; non spostare arbitrariamente la prova in un altro campo. Le osservazioni e i risultati già registrati sono fonte per la narrazione.
- SaltEvaporationEngine: distinguere prenotazione in attesa di lavoro/materiali dall'esperimento effettivamente avviato e in osservazione. Fonte di acqua salmastra scoperta e campo abitato; meteo e metodo influenzano esito; il meteo iniziale può essere registrato. Non considerare ogni condizione sfavorevole un blocco.
- Le condizioni combinate technical/devMode già osservate nel ProjectCenter vanno auditate anche altrove; preservare i controlli strettamente necessari agli strumenti di intervento DEV.

## 8. Quattro pacchetti operativi

### Pacchetto 1 — Fondamenta informative
F01, F03, F04, G01–G04, G06.
Audit dei sorgenti, classificazione delle informazioni, valutazione delle condizioni, distinzione fra dati attuali e storici, separazione dei controlli Tecnica e DEV. Verificare gli interventi già pubblicati: separazione nel ProjectCenter, riepilogo territoriale espandibile e distinzione corrente/storico. Restano da completare la valutazione uniforme degli impedimenti, l'audit delle altre schermate, la compilazione e i collaudi mirati. Non dichiarare PASS senza esecuzione.

### Pacchetto 2 — Progetti, narrazione e diagnostica
E01, E02, E03, E05, F05, G05.
Presentazione delle ricerche, maturità narrativa, diari, cronologia, conoscenza ambientale e sezioni tecniche. Dipende dalle fondamenta informative e dal contratto narrativo Atlante predisposto sin dai primi pacchetti.

### Pacchetto 3 — Scoperte, Avvisi e navigazione
E04, F02, F06.
Popup di acquisizione, notifiche degli impedimenti, collegamenti diretti e apertura delle funzionalità appena sbloccate. Dipende dalla valutazione condivisa del pacchetto 1 e dai contenuti narrativi e dalla classificazione dei dati; verificare navigazione e flusso degli eventi.

### Pacchetto 4 — Consolidamento dell'Atlante e validazione
E06 e verifica trasversale.
Controllo della copertura dei contenuti, compilazione canonica, verifica delle regressioni e pubblicazione della candidata. L'integrazione con l'Atlante va predisposta già nei primi pacchetti: non creare testi provvisori hardcoded. Dipende dai tre pacchetti precedenti.

Ordine operativo approvato nella specifica unificata per ridurre modifiche ripetute agli stessi sorgenti; non eseguire E, F e G come tre riscritture separate.

## 9. Piano di collaudo — 21 verifiche

Gli identificativi di questa sezione sono identificativi di collaudo (distinti dalle 18 decisioni). Tutti inizialmente DA VERIFICARE. I controlli automatici si concentrano sulle regressioni essenziali, compilatore, contratti e funzionalità direttamente interessate. Registrare esito PASS/FAIL e osservazioni per ogni verifica; non confondere la checklist con un esito già ottenuto.

### Narrazione e scoperte (5)

- [ ] E01 — Evoluzione narrativa di una ricerca progressiva. Verificare variazione coerente con progresso ed esperienze, senza soglie nuove o anticipazioni.
- [ ] E02 — Resoconto di una prova riuscita e di una fallita. Verificare metodo, osservazioni, esito, conoscenza effettiva, diario e confronto conservati.
- [ ] E03 — Popup e collegamento della scoperta. Verificare narrazione, conoscenza acquisita, possibilità sbloccate, Continua, destinazione pertinente, evidenziazione temporanea, nessuna attivazione automatica e flusso di acquisizioni consecutive.
- [ ] E04 — Cronologia delle conoscenze acquisite. Verificare ordinamento dalla più antica alla più recente, data reale, nessuna data inventata.
- [ ] E05 — Coerenza dei testi con l’Atlante. Verificare fonte canonica, copertura e assenza di duplicazioni hardcoded.

### Impedimenti e Avvisi (6)

- [ ] F01 — Impedimenti multipli e aggiornamento immediato. Verificare tutte le cause effettive, condizioni correnti aggiornate senza avanzare l'alba.
- [ ] F02 — Comparsa e rimozione dell’avviso. Verificare avviso unico per ricerca autorizzata bloccata, aggiornamento delle cause e scomparsa alla risoluzione.
- [ ] F03 — Ricerca distribuita su più territori. Verificare riepilogo, dettagli inizialmente chiusi, blocco globale soltanto se nessun territorio può contribuire; prova regionale legata al territorio corretto.
- [ ] F04 — Materiali mancanti e collegamenti contestuali. Verificare quantità attendibili e destinazioni corrette con selezione territoriale; nessuna modifica automatica o evidenziazione degli impedimenti.
- [ ] F05 — Risorse già consumate, attese e sospensioni. Verificare assenza di falsi impedimenti e Avvisi per attesa normale o sospensione volontaria.
- [ ] F06 — Condizioni ambientali e conoscenze maturate. Verificare progressione informativa fondata sulle osservazioni, distinzione meteo iniziale/corrente e nessun avviso per condizioni non bloccanti.

### Vista tecnica e DEV (6)

- [ ] G01 — Partita ordinaria senza dati interni. Verificare informazioni gestionali disponibili e nessuna anticipazione delle scoperte.
- [ ] G02 — Vista tecnica senza strumenti DEV. Verificare diagnostica approfondita coerente con i motori e consultazione non mutante.
- [ ] G03 — DEV senza dati tecnici aggiuntivi. Verificare strumenti funzionanti con interfaccia ordinaria e stessi motori.
- [ ] G04 — Attivazione contemporanea. Verificare le quattro configurazioni, attivazione/disattivazione nella stessa partita senza avanzamento automatico o effetti impliciti.
- [ ] G05 — Sezioni tecniche espandibili e dati storici. Verificare sezioni inizialmente chiuse, visibili solo in Tecnica, data effettiva delle registrazioni, dati mancanti dichiarati.
- [ ] G06 — Conservazione delle modifiche DEV dopo la disattivazione. Verificare che gli strumenti siano nascosti, le modifiche restino e non vi siano regressioni degli strumenti esistenti.

### Regressioni (4)

- [ ] R01 — Nessuna alterazione del bilanciamento. Verificare invariati formule, soglie, probabilità, consumi e regole; nessuna mutazione durante consultazione.
- [ ] R02 — Salvataggio e riapertura della partita. Verificare persistenza esistente, stato, preferenze secondo sistema corrente.
- [ ] R03 — Funzionamento delle migrazioni. Preservare MIGRAZIONE-01: partenza immediata, recupero essenziale e accurato, riapertura durante preparazione, annullamento, correttezza destinazione/risorse/popolazione.
- [ ] R04 — Compilazione canonica e catalogo invariato. Verificare manifest, contratti, catalogo rispetto alla base, build e CI pertinenti.

I controlli dettagliati G01–G12 proposti nella specifica di blocco G sono ricompresi nei sei collaudi G e nelle regressioni: assenza dati interni; informazioni gestionali; completezza tecnica; non mutazione; DEV senza Tecnica; Tecnica senza DEV; contemporaneità; sezioni chiuse; conservazione modifiche; assenza anticipazioni ordinarie; assenza regressioni DEV; separazione dati attuali/storici. Non costituiscono ulteriori verifiche numerate oltre le 21 unificate.

## 10. Criteri di accettazione e completamento

- Tutte le 18 decisioni E01–E06, F01–F06, G01–G06 rispettate, incluse le precisazioni successive.
- Audit dei sorgenti aggiornati completato; quattro pacchetti implementati senza sovrapposizioni contraddittorie.
- Narrazione coerente con esperienze reali, cronologia corretta, popup e destinazioni funzionanti, testi progettati canonici nell'Atlante.
- Impedimenti attendibili, aggiornati, territorialmente corretti; Avvisi senza duplicazioni e falsi blocchi; navigazione essenziale.
- Vista ordinaria priva di dati interni; vista tecnica indipendente, approfondita e non mutante; DEV indipendente, stessi motori e manipolazioni esplicite; quattro configurazioni funzionanti.
- Nessuna regressione di strumenti, motori, bilanciamento, catalogo, persistenza o migrazioni.
- Compilazione canonica riuscita, manifest e contratti coerenti; GitHub Actions pertinenti positive.
- Candidata HTML pubblicata sul ramo candidato e consegnata per il collaudo.
- Tutte le 21 verifiche eseguite e superate prima del consolidamento in main. Non dichiarare completato il lavoro sulla base della sola compilazione o dell'approvazione progettuale.

## 11. Verifiche tecniche aperte e limiti

Non sono nuovi argomenti da riprogettare: affrontarli durante l'implementazione.

| Questione | Gestione |
|---|---|
| Copertura narrativa delle 71 tecnologie del riferimento storico | Verificare catalogo aggiornato |
| Campi editor Atlante e fasce narrative per modello | Verificare supporto e integrazione canonica |
| Dati diagnostici non registrati | Non inventare valori |
| Cause di inattività non distinguibili | Utilizzare spiegazioni attendibili |
| Osservazioni ambientali effettivamente conservate | Verificare prima di attribuire conoscenze |
| Collegamenti alle schermate e popup consecutivi | Verificare navigazione e flusso esistenti |
| Date di scoperta mancanti | Non inventare né modificare la persistenza |
| Preferenze Tecnica e DEV | Riutilizzare memorizzazione esistente |
| Dipendenze fra Tecnica e DEV | Audit per natura del dato o controllo |
| Strumenti DEV mancanti | Registrare separatamente eventuali interventi futuri |
| Versione pubblica senza strumenti di sviluppo | Obiettivo futuro |
| Modifiche successive alla base storica | Preservare integralmente il main aggiornato |

La specifica non amplia l'incarico a una revisione generale di tutti gli strumenti DEV o dell'intera interfaccia. Le anteprime e i numeri illustrativi utilizzati durante la progettazione non sono parametri obbligatori del gioco. La suddivisione in pacchetti e le verifiche di collaudo sono quelle della specifica operativa unificata; i punti tecnici non ancora accertati devono essere verificati senza reinterpretare le decisioni approvate.

## 12. Stato iniziale della lavorazione

Progettazione 18/18 approvata. Specifica operativa unificata approvata e formalizzata nel presente documento. Pacchetto 1 parzialmente implementato nei due commit indicati; pacchetti 2–4 da implementare. Compilazione, CI e collaudi della nuova candidata da eseguire. Nessun consolidamento in main autorizzato prima della validazione.
