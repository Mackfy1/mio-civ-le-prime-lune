# Scheda — A chi dare il primo boccone

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE SU main; TEST RUNTIME NON ESEGUITI.** Data 21/10/2026. ID catalogo **primo-boccone**; runtime **food-rights**; categoria social. Motore proprietario della decisione: FoodDistributionEngine, instradata da SocialEngine. Effetto differito reale: FoodDistributionEngine.plan()/hunterPlan() nelle albe successive, tramite demografia per età/sesso e consumo di cibo reale. **Non implementa un nuovo motore alimentare.**

## A. Riferimenti sorgenti

- Modularizzazione/src/gioco/js/12-distribuzione-alimentare.js:1-104, FoodDistributionEngine (blob a97080de837e3c1e164520f6edde32ea69c4db58).
- 20-societa.js:791-792 (SocialEngine.resolve delega, mappatura catalogo), :803-825 (trigger, ordine e precedenze).
- 33-decisioni-eventi.js:1-8, modalEvent()/resolveEvent() (pending, presentazione, nota e dispatcher), testo spiegazione nel ramo food-rights.
- 25-validatore-catalogo.js:28 (mappatura foodChoiceRules vincolata), 23-registro-slot-nativi.js:1 (ID scelta di presentazione).
- 28-stato-salvataggi.js:2 e :55 (stato iniziale e normalizzazione S.foodCustom), 09-demografia-coorti.js (DemographyV119 e DemographySex).
- 26-eventi-unificati.js:98-171 (dispatcher e prevenzione riapplicazione stessa pending durante sessione).

## B. Narrativa ORIGINALE con varianti

Titolo: «A chi dare il primo boccone». Introduzione condizionale (12-distribuzione-alimentare.js:80-87):

**Se S.social.firstPact presente:**

> Da quando la comunità ha riconosciuto «[nome del Primo Patto]», è diventato più chiaro che conservare o procurare il cibo non basta: bisogna anche decidere come dividerlo.

**Altrimenti:**

> Finora le provviste sono state divise secondo il bisogno di ciascuno, senza una regola ricordata dalle generazioni.

La parentesi nel primo caso rappresenta interpolazione runtime di pact.name. Seconda frase condizionale, se ExperienceEngine.ensure().scarcityDays > 0:

> Alcune albe di scarsità hanno mostrato quanto questo problema possa essere concreto.

Altrimenti:

> Anche se il campo non ha conosciuto una carestia recente, la comunità conosce il rischio di una stagione con poche risorse.

Resto del testo, incluso il paragrafo finale:

> Gli anziani e i bambini non hanno gli stessi bisogni degli adulti. Ma quando le provviste non basteranno per tutti, qualcuno dovrà scegliere a chi dare la prima razione.
>
> Quale impegno dovrà essere ricordato quando il cibo scarseggia?

Cronaca preliminare da SocialEngine.tick (20-societa.js:823-825): «La comunità è chiamata a riconoscere come condividere il cibo quando le provviste non bastano.»

### Testi originali delle quattro scelte

| Payload motore | Etichetta originale | Descrizione originale | Nota tecnica originale |
|---|---|---|---|
| pari | Condividere la scarsità | Tutti riceveranno la stessa parte del proprio fabbisogno, per quanto poco sia. | Razioni proporzionali per ciascuna delle sei fasce. |
| giovani | Dare da mangiare prima ai giovani | I bambini e i ragazzi saranno nutriti prima degli adulti, fino a quindici anni. | Fasce 0–5, 6–11, 12–15 prioritarie; il resto alle altre fasce. |
| adulti | Sostenere prima gli adulti | La comunità privilegerà le persone adulte, sperando che possano continuare a sostenere tutti. | Fasce 16–49 e 50–59 prioritarie; non usa incarichi lavorativi individuali. |
| fragili | Proteggere i più piccoli e gli anziani | I bambini ancora piccoli e le persone più anziane avranno precedenza quando il cibo manca. | Fasce 0–5 e 60+ prioritarie; il resto alle altre fasce. |

**Distinzione tra testi e regola applicata:** il catalogo può definire foodChoiceRules con le quattro chiavi pari/giovani/adulti/fragili, ognuna associata a uno dei quattro valori ammessi. L'evento presentato in FoodDistributionEngine.event() cambia il testo della scelta e la nota tecnica quando la mappatura differisce, annotando il nome della regola effettiva. Il resolver in SocialEngine.resolve legge la stessa mappa e invoca FoodDistributionEngine.choose(ruleEfficace). La quarta colonna della UI visualizza inoltre la regola alimentare realmente applicata, quando disponibile. **Non confondere l'ID originale della scelta con il valore effettivo configurato**.

I nomi/descrizioni meccaniche delle regole (12-distribuzione-alimentare.js:2-7) sono, letteralmente:
- pari: «Condividere la scarsità» / «Ogni fascia d’età riceve la stessa percentuale del proprio fabbisogno. I sacrifici vengono ripartiti proporzionalmente.»
- giovani: «Prima i giovani» / «I giovani fino a 15 anni vengono nutriti per primi. Solo il cibo rimasto raggiunge gli adulti e gli anziani.»
- adulti: «Sostenere gli adulti» / «Le persone fra 16 e 59 anni ricevono il cibo per prime. È una priorità per età, non un conteggio di mestieri o lavoratori effettivi.»
- fragili: «Proteggere i più fragili» / «I bambini da 0 a 5 anni e le persone di 60 anni o più ricevono priorità. Le altre fasce dividono il resto.»

## C. Trigger e precedenze

SocialEngine.tick (20-societa.js:803-825) non avvia alcun evento se c'è S.pending, un rapporto di spedizione in attesa, o populations() <= 0. Il ramo specifico richiede **social.formative.customs=true** (Il Primo Patto già stabilito), **!S.foodCustom.decided**, popolazione positiva e S.day >= max(nativeStartDay(id primo-boccone, default 240), (S.social.firstPact.chosenDay || 180)+35). Non ha un limite superiore dedicato al giorno 3600. Il ramo è subordinato agli altri eventi sociali precedenti nel tick. Nessuna probabilità o cooldown dedicato nel codice. Imposta S.pending={kind:'social',eventId:'food-rights'} e scrive nota Decisioni. Il validatore nativeStartDay per questa voce permette intero 1..3600, ma la precedenza legata al Patto resta applicata.

## D–E. Destinatari e scelte

La decisione è globale, ma la distribuzione materiale nelle albe successive si calcola **in ogni campo** sui presenti e sulle sei fasce di età, con eventuali dati per sesso necessari a chi ha svolto la caccia. Non sceglie singoli individui o regioni. Le quattro scelte, non disabilitate da soglie di risorse nel factory event, esprimono il criterio futuro della scarsità; non regalano cibo né conferiscono capacità.

## F. Funzioni, stato e formule del motore

Percorso: scelta UI → UnifiedEventDispatcher.handlers.social → SocialEngine.resolve(food-rights) → mappatura S.unifiedCatalog[primo-boccone].foodChoiceRules → FoodDistributionEngine.choose(effectiveRule).

choose(rule) verifica presenza della chiave in FoodDistributionEngine.RULES; altrimenti ritorna stringa vuota. Con regola valida scrive S.foodCustom.rule, decided=true, day=S.day, origin={kind:'consuetudine',name:'A chi dare il primo boccone'}; normalizza S.social e aggiunge social.customs con ID ripartizione-cibo-v121, tipo diritto alimentare, status precedente ed effect {type:'ripartizione_alimentare',rule}. Chiama SocialEngine.remember('diritti-alimentari',record) e note('cronaca','Un accordo sulle razioni',record), dove record=nome della regola + descrizione. Ritorna record. **Nessuna quantità di cibo o individuo cambia al momento del commit della scelta.**

### Distribuzione ordinaria nelle albe successive: FoodDistributionEngine.plan

Per coorte c, DemographyV119.summary(c) restituisce sei fasce, da cui needs[i]=max(0,bands[i].food) e total=sum(needs). L'approvvigionamento disponibile viene clamp nell'intervallo 0..total. Se social.collectiveChoice.effect.type è priorita_cacciatori, si usa invece hunterPlan (descritto sotto). Altrimenti, se una scelta collettiva successiva stabilisce garanzia_razione, si determina sharedFloor=clamp(effect.floor,0,1), baseFraction=min(sharedFloor,supply/total), e prima si accantona a ogni fascia needs[i]*baseFraction dalle stesse provviste. Il restante viene distribuito:

- pari: percentuale identica del bisogno residuo per tutte le fasce (received[i]+=needs[i]*remainder/total nel ramo pari);
- giovani: primo tier [0,1,2], poi [3,4,5];
- adulti: primo tier [3,4], poi [0,1,2,5];
- fragili: primo tier [0,5], poi [1,2,3,4].

Per ciascun tier, portion=min(remaining,sum(bisogno non ancora ricevuto)), frazione=portion/bisognoTier e aggiunta proporzionale a ogni fascia; l'output include needs, received, ratios clamp 0..1, required e consumed. Non crea cibo, non altera direttamente il rapporto fra razioni e disponibilità, non impedisce la fame se supply insufficiente.

### Eccezione trasversale da L’Uno e i Molti: precedenza ai cacciatori davvero assegnati

Se collectiveChoice.effect.type === priorita_cacciatori, FoodDistributionEngine.hunterPlan (12-distribuzione-alimentare.js:42-75) usa DemographySex.ensure(c), calcola needs per sei fasce × m/f, legge workPlan.cohorts e somma solo posti caccia con capacity>0 e jobs.caccia>0. I partecipanti stimati non sono semplicemente le unità lavoro: people=min(g.people, round(g.people*clamp(g.jobs.caccia/g.capacity,0,1))). Crea hunterNeed dal loro reale fabbisogno, concede prima min(supply,hunterNeed), distribuisce il resto secondo la regola di priorità per età di questo evento. Restituisce anche ratiosBySex, hunterNeed/Received/People per la nutrizione e la fertilità. L'eccezione esiste nel motore, non è un secondo bonus da aggiungere al nuovo evento; il dettaglio della sua attivazione verrà esaminato nella scheda uno-molti.

## G. Salvataggi, normalizzazione e idempotenza

baseState() inizializza S.foodCustom = FoodDistributionEngine.initial() = {rule:'pari', decided:false, day:null, origin:null}. normalizeSave (28-stato-salvataggi.js:55) ricostruisce la struttura; normalize limita la regola a RULES e bool deciso. Le proprietà social.customs e social.memory, note feed, e S.pending vengono conservate dal JSON S. La condizione !foodCustom.decided impedisce riattivazione ordinaria del contratto. Il dispatcher usa una WeakMap della pending in sessione: non certifica idempotenza transazionale dopo crash. Il nuovo motore deve gestire i replay senza duplicare costume/cronaca. La compatibilità reale con salvataggi v1.61 e vecchi stati SocialEngine è da testare.

## H. Dipendenze

Il Primo Patto è il predecessore per formative.customs e chosenDay. La fame/scarsità reale precedente influenza il testo ma non il risultato della decisione. L’Uno e i Molti può introdurre sharedFloor o la precedenza ai cacciatori effettivamente presenti **senza cancellare la scelta alimentare precedente**. Conseguenze a lungo termine per salute, fame e nascite derivano dai ratios di FoodDistributionEngine e dai motori demografici, non dall'evento direttamente. Interazione con NutritionCohorts, WorkCohorts e i salvataggi da preservare.

## I. Confini dei componenti

Sostituibili: titolo, intro, descrizioni, testi tecnici e mappatura dichiarativa entro regole valide. Da conservare: FoodDistributionEngine.initial/normalize/plan/hunterPlan/fedBirths/choose o operazioni equivalenti, DemographyV119 e Sex, calcolo disponibilità/consumo, dati sociali, persistenza e dispatcher. Misti: SocialEngine.tick, FoodDistributionEngine.event, resolveEvent; separare dati da azioni senza duplicare l'allocazione delle risorse.

## J. Contratto dichiarativo FUTURO (non implementato)

Trigger globale composto (Patto concluso e distanza di 35 albe, limite giorno configurato, decisa=false, gating pending/report/pop); quattro scelte storiche con mappatura effettiva validata; operazione una tantum che installa foodCustom e registra social.customs/memory/feed. Il servizio distribuzione alimentare rimane proprietà del motore. UI deve dichiarare regola effettiva in caso di rimappatura. Conservare coorti per età/sesso, garanzia collettiva e la precedenza reale dei cacciatori. Non creare una nuova simulazione alimentare JSON.

## K. Test di equivalenza — PROGETTATI, non eseguiti

1. Giorno 239 senza firstPact/flag customs: nessun evento; con Patto chosenDay=200 la soglia è max(240,235)=240, con Patto chosenDay=230 la soglia sale a 265.
2. Quattro scelte isolate: S.foodCustom, custom storico, social.memory, feed, pending, nessun cibo creato né abitanti modificati al commit.
3. Quattro mappature custom foodChoiceRules ammesse, verifica testo UI coerente ed effetto di choose(ruleEfficace); invalidazione di ID/regole fuori dominio.
4. A supply insufficiente, verificare sei ratio ed esatta conservazione delle provviste per pari, giovani, adulti, fragili; per supply completa tutti ratio=1; zero bisogno e zero cibo.
5. Dopo uno-molti, test sharedFloor e priorita_cacciatori con gruppi sesso/età e lavoratori realmente assegnati, per garantire che il nuovo interprete non duplichi cibo o bonus.
6. Reload di salvataggio legacy, dopo scelta, doppio click o interrupted pending: no doppie note o social.customs; test regressione NutritionCohorts, HealthEngine, DemographySex e WorkCohorts.

**Eseguito:** lettura statica di moduli indicati, inclusi formule di distribuzione. **Non eseguiti:** browser, test numerici reali, confronto vecchio/nuovo o regressioni con saves.
