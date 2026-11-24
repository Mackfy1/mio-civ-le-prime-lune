# Progettazione operativa — Produzione, Costruzione, lavoro per fasi

**Data:** 24 novembre 2026  
**Ramo:** `sviluppo/ricerca02-evaporazione-sale`, PR #92 (bozza).  
**Stato:** progettazione concreta e proposta di regole di dettaglio; non modifica il gioco.  
**Decisioni già confermate dall'utente:** nuove professioni autonome Produzione e Costruzione con quota lavorativa e priorità proprie; Costruzione comprende manutenzione edifici; produzione del sale per fasi, non pagamento integrale del lavoro all'avvio; scala priorità 0–4 da mantenere salvo future evidenze.

## 1. Verifica sorgenti rilevanti

- `086-saltevaporationengine.jsfrag`: produzione attuale `sole:{days:10,work:1,collection:.2,wood:0}`, `fuoco:{days:2,work:3,collection:0,wood:.8}`. `produce()` esige tutto il `work` al giorno iniziale; legna pagata subito; `step()` completa per solo calendario (per il fuoco), mentre il sole necessita 0,2 alla raccolta. Questo comportamento deve essere sostituito senza alterare la scoperta tramite prove.
- `043-workengine.jsfrag`: quote generali e coorti; attivazione Estrazione oggi comprende la domanda evaporazione, `bookSaltProduction()` consuma da Estrazione. Le due nuove professioni richiedono quote proprie e contabilità non duplicata.
- `052-equipmentengine.jsfrag`: `craft()` gestisce **insieme** attrezzature e opere infrastrutturali impiegando una singola disponibilità di `artigianato`, con `priorityTasks`, progressi e costi. Separare i **budget di lavoro**, non duplicare formule/ricette e non perdere progressi parziali.
- `052-equipmentengine.jsfrag`: `wearHousing()` degrada in modo passivo capacità di ripari e abitazioni; `047-infrastructureterritorialwear.jsfrag` degrada depositi, contenimento e infrastrutture produttive. **La mera usura non è manutenzione gratuita**: lasciarla passiva; usare il lavoro dei costruttori per interventi che contrastano/recuperano l'usura.
- `075-emergencyshelterengine.jsfrag`: ripari d'emergenza sono un flusso distinto da verificare per la migrazione dei costi di lavoro.
- `087-civengine.jsfrag`: `EquipmentEngine.craft` e il ledger di legna `attrezzature-abitazioni` sono unificati; `workByActivity` somma campi di dettaglio `evaporazioneSale` che rischiano duplicazione nelle statistiche.

## 2. Produzione del sale — proposta dettagliata

### Principio approvato

Le fasi consumano **solo il lavoro effettivamente prestato**; il tempo fisico non equivale automaticamente al lavoro. Un lotto non termina per calendario se resta lavoro essenziale da svolgere. Non impiegare gratuitamente lavoro durante l'attesa. La capacità quotidiana può essere inferiore al costo complessivo.

### Meccanica consigliata per prima implementazione (numeri di riferimento da convalidare)

**Al sole:** preparazione 1,0 lavoro; almeno 10 albe di attesa atmosferica dall'avvio, in cui non si impiega lavoro attivo; raccolta 0,2. Totale invariato 1,2. Se la quota di un'alba non basta per il completamento della fase, registrare progresso parziale (non bloccare in modo permanente); durante la sola attesa non trattenere una quota Produzione. Il lotto non si raccoglie finché la fase raccolta non è compiuta. Conservare il fattore climatico esistente fino a eventuale progetto autonomo di revisione del rendimento.

**Con il fuoco:** 3,0 unità complessive **ripartite nell'arco di almeno 2 albe attive** (esempio: 1,0 di predisposizione e 2,0 di riscaldamento/sorveglianza, con conseguente possibile lavoro nella seconda alba). Non richiedere 3,0 alla prima alba. Se giornalmente è disponibile meno lavoro, accumulare il progresso della fase nei giorni successivi; durata effettiva aumenta, e il fuoco non evapora magicamente durante una giornata non presidiata. **Non assumere** che il lotto resti acceso senza lavoro o combustibile.

**Combustibile:** l'attuale `0,8` è il fabbisogno **di base per un lotto fuoco completato secondo le condizioni nominali**. Occorre registrare i consumi per fase e soltanto quando si riscalda effettivamente l'acqua, evitando di bruciare tutta la legna alla preparazione. Il costo dei giorni supplementari di fuoco/spegnimento-riaccensione e le eventuali perdite richiedono una regola esplicita coerente con la durata reale; NON copiare arbitrariamente lo 0,8 per ogni alba e NON promettere costo fisso in caso di interruzione prolungata senza motivazione. Una prima implementazione conservativa può sospendere il progresso del fuoco in assenza di lavoro/legna e consumare combustibile in proporzione al lavoro di riscaldamento effettivamente svolto, facendo corrispondere 0,8 all'intera fase nominale; documentare che questo è un modello semplificato e non una simulazione termodinamica. **Non applicare penalità inventate** senza approvazione distinta.

### Stati del lotto (minimi)

`in_preparazione` → `in_lavorazione` / `in_attesa` → `pronto_da_raccogliere` → `concluso`, con stato `sospeso` esplicito quando requisiti o quota mancano. Memorizzare avanzamento lavoro per fase, albe effettive, consumi effettivi, snapshot climatico, regione e materiale prodotto. Modifica del metodo/priority non deve trasformare un lotto già avviato.

### Gestione dell'insufficienza

- Priorità generale Produzione **0**: nessun nuovo lavoro, nessun consumo; lotti esistenti sospesi senza completamenti gratuiti (resta lecito il passaggio di calendario di una vasca solare già preparata, purché nessun raccolto gratuito).
- Quota giornaliera positiva ma inferiore alla fase: **progresso parziale** contabilizzato; non usare una soglia atomica di 3.
- Legna esaurita: il fuoco si arresta, progressi/consumi già contabilizzati conservati; nessun avanzamento termico senza combustibile. Ripresa quando torna disponibilità.
- Fonte non più accessibile, insediamento abbandonato o risorsa mancante: sospensione motivata; nessuna produzione senza requisiti.
- Nessun completamento produttivo senza il lavoro di raccolta previsto. I lotti non si duplicano al salvataggio o dopo un cambio di alba.
- Riservare possibilità di future conseguenze realistiche delle interruzioni, ma **non introdurre perdita di lotto automatica senza design separato**.

## 3. Costruzione e manutenzione

**Professione autonoma `costruzione`**: costruzione nuova, ampliamenti, riparazioni, manutenzione ordinaria; Artigianato fabbrica attrezzature e manufatti. I costi di lavoro di ricette edilizie passano al budget Costruzione, ma i materiali e i progressi esistenti devono restare coerenti.

**Distinzione obbligatoria:**
- **Usura passiva:** continua a ridurre la capacità strutturale in base alle condizioni; non usa lavoratori.
- **Manutenzione:** intervento attivo con lavoro dei costruttori (ed eventualmente materiali), che preserva o ripristina la capacità; nessuna riparazione gratuita.
- **Nuove opere:** impiegano la restante quota Costruzione dopo l'allocazione alle attività abilitate secondo le preferenze del giocatore.

**Questione di gameplay da risolvere nel piano d'implementazione:** come distinguere la precedenza fra manutenzione e nuove costruzioni all'interno di Costruzione. Raccomandazione: impostazione comprensibile e conservativa (priorità interna per manutenzione e progetti, senza sovrascrivere la priorità generale), non manutenzione occulta che prosciuga sempre tutti i costruttori; visibilità del danno e dei lavori arretrati. Le riparazioni non devono creare capacità superiore all'originale senza nuovi materiali/lavoro.

## 4. Prestazioni del sistema a nove professioni

- Mantenere i livelli generali **0–4**, peso `1/p`, con quota dedicata a ciascuna professione attiva.
- Le professioni senza richiesta di lavoro **effettivamente eseguibile** non trattengono quota nominale; distinguere lavoro attivo vs attesa passiva (sole).
- Se un lotto richiede lavoro maggiore della quota giornaliera, mantenere progressi parziali secondo fase; nessuna deviazione automatica a danno di altre professioni.
- Restrizioni coorti/consuetudini, riserve per esperimenti, pericoli e risorse disponibili rimangono vincoli reali.
- Mostrare quantità stimate e consuntivi tecnici senza duplicare `produzione`/`evaporazioneSale` o `costruzione`/`constructionWork`. Il giocatore vede stati comprensibili, non pseudo-misure preistoriche.

## 5. Piano di intervento consigliato (codice non ancora modificato)

1. Localizzare e testare baseState, sblocco attività, inizializzazione priorità, selettori globali/regionali, persistenza, elenco `WORK_NAMES`, contratti Atlante.
2. Aggiungere Produzione e Costruzione alle priorità generali/locali e alle coorti, senza generare lavoro gratis o duplicato.
3. Refactor controllato dell'edilizia dentro EquipmentEngine per budget separati, evitando duplicazione dei motori; gestire manutenzione come lavoro effettivo.
4. Macchina a stati di evaporazione per fasi con lavoro giornaliero, combustibile e sospensioni.
5. Portare evaporazione in Direttiva Produzione; costruzioni/manutenzione nella Direttiva Costruzione; aggiornare diagnostica, consuetudini, dashboard, grafici, guida ed eventi.
6. Test deterministici mirati per nove professioni, quote limitate, lavoro parziale, mesi di attesa, clima, interruzioni, degrado/manutenzione, salvataggio/ricaricamento, più regioni, salatura e scoperte. Non eseguire simulazioni naturali lunghe; collaudo visivo all'utente.

## 6. Confini tra decisioni e ipotesi

**Confermato dal giocatore:** due nuove professioni, quote proprie, manutenzione a Costruzione, lavoro sale distribuito sulle fasi, progettazione coerente con realismo.  
**Confermato dal codice attuale:** 3 unità lavoro e 0,8 legna (fuoco), 1+0,2 lavoro e 10 albe (sole), 2 albe fuoco, effetto climatico via fattore, quote relative.  
**Proposte tecniche da consolidare durante l'implementazione:** ripartizione 1+2 al fuoco; quota parziale cumulativa; costo carburante proporzionale al lavoro di riscaldamento come prima approssimazione; eventuali priorità interne di manutenzione, regole dettagliate di sospensione e ripresa.

Questa specifica è pensata per rendere espliciti i nodi senza presentare come implementate meccaniche ancora da sviluppare. 
