# Scheda 03 — La fame alle nostre spalle (memoria delle scorte)

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE SUL CODICE main; test runtime NON eseguiti.** Data 2026-10-21. ID catalogo: **memoria-scorte**; runtime: **stock-first-memory**. Categoria social con funzione tutorial sulle politiche e scelta costitutiva della politica scorte. Motore proprietario StockEngine; evento precedente per priorità a La Prima Voce.

## A. Fonti e identità

- Modularizzazione/src/gioco/js/14-razioni-scorte.js:13-87: StockEngine.initial, normalize, days, plan, event, choose.
- 20-societa.js:791-792 SocialEngine.resolve delega stock-first-memory a StockEngine.choose(ch[2]); :803-808 precondizioni e innesco.
- 33-decisioni-eventi.js:1-90 presentazione, blocco resolveEvent su stock-first-memory che apre showPolicies(true).
- 29-politiche-interfaccia.js:423-453 showPolicies, policy labels e valori effettivi.
- 23-registro-slot-nativi.js:1 e :39-65; 25-validatore-catalogo.js:26,29 (config).
- 28-stato-salvataggi.js:2, :44-56, :91-104.
- Parametri effettivi consumo e scorte: StockEngine.plan()/held()/free()/release(), FoodDistributionEngine, CivEngine: NON ricostruirli come effetto narrativo autonomo.

## B. Narrazione originale (14-razioni-scorte.js:61-76)

Titolo **La fame alle nostre spalle**. Corpo integrale a paragrafi:

> Da molte stagioni il popolo vive in queste terre. Sa che l'abbondanza non dura sempre e che nessuna stagione offre esattamente le stesse possibilità della precedente.
>
> Qualcuno teme che le provviste possano scarseggiare in futuro e vorrebbe custodirne una parte. Altri ricordano che mettere da parte il cibo significa anche rinunciarvi oggi, quando il lavoro per procurarselo è ancora faticoso.
>
> Le possibilità sono quattro: consumare liberamente; mettere progressivamente da parte fino a 15 albe per le stagioni difficili; preparare fino a 45 albe per l'inverno; oppure custodire fino a 30 albe da aprire soltanto per tua decisione. Le riserve crescono soltanto dal cibo realmente risparmiato e possono deteriorarsi. Una riserva stagionale può essere usata quando il cibo ordinario non basta; quella invernale soltanto durante i freddi.
>
> La comunità conosce anche una regola per le cure: Cure per tutti. I feriti ricevono assistenza secondo le piante medicinali realmente disponibili in ciascun campo, con precedenza sull'impiego ordinario. Per ora non esistono altre politiche sanitarie attive.
>
> Con questa prima decisione tutte le politiche delle scorte diventano selezionabili nel pannello Politiche; scegline una per cominciare. Subito dopo potrai decidere anche quanto mangiare: secondo il bisogno, con moderazione, con razioni ridotte oppure con il minimo indispensabile. La fame prolungata indebolisce davvero la popolazione. Potrai anche leggere la regola delle cure, già attiva. Chi riceve prima il cibo quando manca è invece una diversa consuetudine, affrontata in seguito.
>
> Come cominceremo a custodire le provviste?

| ID runtime = ch[2] | Testo pulsante originale | Descrizione originale | Dettaglio tecnico originale |
|---|---|---|---|
| libero | Consumare liberamente | Non separiamo riserve protette: il cibo disponibile resta accessibile al consumo ordinario. | Nessuna scorta protetta. Tutte le politiche resteranno comunque disponibili nelle Politiche. |
| stagionale | Conservare qualcosa per i cambiamenti delle stagioni | Una parte del cibo resterà da parte, anche quando qualcuno vorrebbe consumarla oggi. | Si accantona gradualmente il surplus fino a 15 albe di fabbisogno; utilizzabile in caso di scarsità ordinaria. |
| inverno | Prepararci al prossimo inverno | Cercheremo di arrivare al freddo con provviste da distribuire durante la stagione difficile. | Si accantona gradualmente il surplus fino a 45 albe; si può prelevare durante l’inverno se le provviste ordinarie non bastano. |
| emergenza | Tenere da parte le provviste per una vera emergenza | Custodiremo una scorta da aprire soltanto quando qualcuno prenderà esplicitamente questa decisione. | Si accantona gradualmente il surplus fino a 30 albe; nessun prelievo senza una tua autorizzazione. |

ID slot catalogo nelle stesse posizioni: consumare-liberamente, stagioni, inverno, emergenza (23-registro-slot-nativi.js:1). Sono mappati per posizione, non tramite confronto semantico con gli ID runtime: conservarne ordine e collegamento. Testo della nota decisionale di apertura (20-societa.js:806): «La comunità impara a confrontare le politiche delle scorte e delle cure: tutte le riserve saranno selezionabili dopo la decisione.»

## C. Attivazione e precedenza

Prerequisiti globali SocialEngine.tick: !S.pending, nessun expeditionReport da mostrare, populations()>0. La condizione specifica è !S.stockTradition.originDone e S.day>=nativeStartDay di memoria-scorte se presente, altrimenti **3**. Questo test è **prima di La Prima Voce** e di ogni altra scelta formativa sociale nello stesso tick: può ritardarle. Nessun upper bound della data, probabilità o cooldown nel ramo. Imposta S.pending={kind:'social',eventId:'stock-first-memory'} e genera una nota di tipo decisioni. Il validatore accetta nativeStartDay intero 1..3600 (25-validatore-catalogo.js:26), ma la condizione runtime si limita alla soglia inferiore.

## D. Destinatari

Tutta la comunità, tramite S.policy e S.stockTradition. Le riserve concrete sono regionali in region.protectedFood; la scelta **non sceglie una regione**, non immette cibo e non cambia età, sesso, salute o quantità nel momento dell'adozione.

## E–F. Risoluzione e conseguenze dirette/indirette

Scelta → resolveEvent → UnifiedEventDispatcher social → SocialEngine.resolve → StockEngine.choose(policy) in 14-razioni-scorte.js:77-85. Guardia: l'ID deve comparire in POLICY. StockEngine.normalize aggiorna la struttura; poi:
- S.stockTradition.known = tutti i quattro ID di POLICY;
- S.stockTradition.originDone = true;
- S.stockTradition.originChoice = policy;
- S.stockTradition.originDay = S.day;
- S.policy = policy selezionata (default precedente libero);
- aggiunge S.social.customs.push({id:'stock-memory-v120',day:S.day,name:label,kind:'consuetudine alimentare',origin:'riflessione sulle scorte nella patria del popolo',status:'precedente'});
- scrive SocialEngine.remember('scorte', memory + learned), quindi note('cronaca','Il ricordo della fame',memory+learned), e restituisce lo stesso esito.

Con libero, il messaggio di memoria è «Il popolo ha deciso di non imporre ancora una riserva protetta.»; con ogni altra scelta «Il popolo ha riconosciuto la pratica: [nome politica minuscolo].». In entrambi i casi viene aggiunto **letteralmente** «Le quattro politiche delle scorte sono ora disponibili nelle Politiche. È stata illustrata anche la regola Cure per tutti, già in vigore.»

L'effetto indiretto non è una creazione di riserva nell'evento: StockEngine.plan(id,need,foodStart,seasonName) esamina effectivePolicy(id), calcola target=max(0,need*days(policy)), e protectedStart=min(max(0,foodStart),max(0,region.protectedFood),target), **solo per politiche diverse da libero**. Le quote protette provengono da surplus reale, non dal blocco retroattivo del magazzino. Per policy libero nessuna riserva protetta viene considerata nel piano; per stagionale la riserva può essere usata con scarsità ordinaria; per inverno solo in Inverno; per emergenza non viene spesa automaticamente: release/releaseExact richiedono apposita azione autorizzata (14-razioni-scorte.js:29-59). Il motore dei consumi/razioni rimane proprietario del consumo materiale.

Dopo la decisione, resolveEvent riconosce stock-first-memory, salva con save(true), mostra il pannello **showPolicies(true)** e mantiene la pausa, così che il giocatore possa esplorare le politiche e la già vigente cura dei feriti. Non è una seconda scelta costitutiva automatica né un avanzamento di alba.

### Parametri configurabili e discrepanza narrativa

StockEngine.days(id) legge eventualmente S.unifiedCatalog.eventi[memoria-scorte].reserveDays[id] o applica stagionale=15, inverno=45, emergenza=30 (14-razioni-scorte.js:29). Il validatore ammette override di tre interi tra 1 e 90 (25-validatore-catalogo.js:29). **Il testo nativo dell'evento e i dettagli delle scelte sono invece hardcoded a 15/45/30**, anche quando reserveDays viene cambiato: discrepanza da conservare come problema di presentazione, non da correggere nascostamente durante la ricostruzione.

## G. Persistenza e compatibilità

S.stockTradition è inizializzato da StockEngine.initial: known=['libero'], originDone=false, originChoice=null, originDay=null. normalize(raw,policy,regions) riunisce scelte già note, policy generale e regionali. Se **non esiste alcun oggetto stockTradition nel vecchio save**, normalize imposta originDone=true e originChoice='partita-precedente', per evitare di forzare retroattivamente il tutorial sulle vecchie partite; le politiche storicamente in uso restano note. Se l'evento è stato completato con una scelta attuale, le quattro politiche vengono tutte aggiunte alla lista known. Tutto è salvato in S attraverso normalizeSave() e save(true), con la storia in social.memory e in S.feed.

Questo flag è il requisito di non-ripetizione in SocialEngine.tick; la WeakMap del dispatcher evita la doppia pressione della stessa pending nel ciclo UI, ma non sostituisce la persistenza. Salvataggi chiavi pilota e v1.61: 28-stato-salvataggi.js:91-104. Distinguere dal filtro dei legacy feed IDs nel normalizzatore.

## H. Collegamenti e responsabilità

Successore per **precedenza** La Prima Voce, che può scattare dal giorno 12; nessuna creazione diretta di pending first-voice nell'handler della memoria-scorte. Collegamenti ai sistemi StockEngine, RationPolicy, FoodDistributionEngine, CarePolicy/HealthEngine, UI Politiche. **Sostituibili** in futuro: domanda, titolo, varianti e descrizioni, condizioni e scelta di politica configurabili senza cambiare i motori. **Da mantenere:** motore di accumulo/uso delle riserve, StockEngine.normalize/plan/release, logiche di nutrizione/cure, policy, gestione pending, save/load, social memory. **Funzioni miste:** StockEngine.event e il ramo di SocialEngine.tick, UI resolveEvent/showPolicies.

## I–J. Specifica futura di ricostruzione (NON implementata)

Definizione globale a esecuzione singola con trigger giorno>=soglia, stockTradition.originDone falso, nessuna decisione/rapporto pendente e popolazione; quattro scelte con ID storico e valore di policy; operazione consentita che modifica insieme policy, conoscenze, memoria e flag, delegando i consumi al vecchio motore; apertura del pannello delle politiche e mantenimento della pausa; conservazione della migrazione salvataggi senza stockTradition. Esporre eventuali giorni configurati nel testo soltanto previa decisione progettuale futura: non confondere miglioramento narrativo con equivalenza originale.

## K. Test equivalenza futuri — SOLO PROGETTATI

1. S.day=2 non genera l'evento; day=3 con pop>0, no pending, originDone=false sì; un pending/report o popolazione zero lo bloccano.
2. Verificare priorità su La Prima Voce se stockTradition non conclusa e day>=12.
3. Quattro scelte: S.policy, known, originDone, originChoice, originDay, social.customs, social.memory, feed, titolo e testo esito esatti.
4. Riserva iniziale nulla, scelta emergenza: il magazzino non viene protetto istantaneamente. Testare successiva accumulazione da surplus, deterioramento, soglie e autorizzazione esplicita, confrontando il motore nativo.
5. Controllare l'apertura di showPolicies(true) con pausa, senza nuova pending e senza cambiare rationPolicy o carePolicy.
6. Vecchio salvataggio privo di stockTradition: migrazione marcata partita-precedente e non riapertura del tutorial; save con scelta già fatta: persistenza e assenza duplicati.
7. Modifica di reserveDays: calcolo target usa nuovi valori, ma testo resta quello fisso originale (test di discrepanza documentata). Invalidazione dei valori fuori [1..90].
8. Nessun cambiamento non richiesto a coorti, NutritionCohorts, FoodDistributionEngine o priorità di lavoro.

**Eseguiti qui:** lettura statica dei sorgenti. **NON eseguiti:** runtime/browser, test con salvataggi reali, equivalenza con un ipotetico nuovo sistema.
