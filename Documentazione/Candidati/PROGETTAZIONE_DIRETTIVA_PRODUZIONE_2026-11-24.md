# Mio Civ — Nuova direttiva e attività lavorativa Produzione

**Stato:** decisione architetturale APPROVATA dall'utente il 24 novembre 2026; implementazione ancora da progettare nei dettagli e realizzare.
**Ramo di riferimento:** `sviluppo/ricerca02-evaporazione-sale`, PR #92, ancora in bozza. **Non modificare i motori durante il collaudo UI senza richiesta esplicita.**

## Decisione confermata

Introdurre **Produzione** come **nuova professione/attività lavorativa autonoma**, dotata di:
- una propria **priorità generale** come le altre professioni;
- una **quota di lavoro indipendente** da Estrazione e Artigianato;
- una direttiva **Produzione**, contenente priorità delle singole lavorazioni disponibili, metodi, stati dei lotti e diagnosi delle risorse/lavoro;
- integrazione con coorti, consuetudini/restrizioni, contabilità, disponibilità del lavoro e riepiloghi delle attività;
- visibilità delle singole lavorazioni subordinata alla scoperta della corrispondente tecnologia.

**Non è accettabile** spostare soltanto l'interfaccia della produzione del sale continuando a usare la quota di Estrazione. Il sistema deve poter ospitare altre lavorazioni future.

## Confini delle attività

- **Raccolta:** reperire direttamente risorse diffuse, come legname/alimenti.
- **Estrazione:** prelevare risorse territoriali o giacimenti, come pietra, argilla, minerali e sale naturale.
- **Produzione:** trasformare risorse disponibili in materiali, sostanze e semilavorati utilizzabili successivamente (prima applicazione: **sale da evaporazione**).
- **Artigianato:** costruire utensili, attrezzature, oggetti e manufatti.
- **Costruzione:** realizzare strutture/infrastrutture.

Potenziali lavorazioni future, NON automaticamente approvate o da implementare ora: carbone vegetale, calce, riduzione/fusione metalli, macinazione, oli, alcune trasformazioni termiche. Valutare caso per caso, specie per alimenti e ceramica che possono appartenere a sistemi già esistenti. Non duplicare motori o spostare sistemi già funzionanti senza una decisione distinta.

## Primo ambito della migrazione

Trasferire **Produzione del sale per evaporazione** dalla direttiva Estrazione alla nuova direttiva Produzione. Mantenere:
- una sola tecnologia `evaporazione-sale`;
- metodi al sole/fuoco, priorità interne, durate e costi invariati;
- fonte salmastra inesauribile e scorta `r.salt` reale;
- lavoro attivo solo nei momenti previsti, nessun consumo durante semplice attesa;
- estrazione di sale naturale del tutto indipendente.
- nessuna attivazione della priorità generale senza scelta esplicita del giocatore.

## Osservazioni sul codice attuale (PR #92)

- `043-workengine.jsfrag` genera quote a partire da `WORK_NAMES` e `effectivePriorities`, e abilita Estrazione anche in caso di `SaltEvaporationEngine.productionDemand()>0`.
- `087-civengine.jsfrag` calcola `evaporationBudget` da `shares.estrazione` e competizione interna tra estrazione e evaporazione; `WorkEngine.bookSaltProduction` sottrae dalla quota Estrazione e attribuisce a `evaporazioneSale`.
- `086-saltevaporationengine.jsfrag` contiene `productionDemand`, `productionWeight`, `produce`: lavoro della fase iniziale al fuoco 3,0, legna 0,8, durata 2 albe; al sole 1,0 + 0,2 alla raccolta, 10 albe.
- `176-tech_pie_colors.jsfrag` colloca l'evaporazione nella direttiva Estrazione.
- Occorre rintracciare tutte le definizioni/consumatori di `WORK_NAMES`, default e salvataggio delle priorità, `WorkCohorts`, `WorkCustom`, statistiche, grafici, allocazione e preferenze globali/locali **prima** di implementare. Verificare conservazione del totale lavoro e compatibilità degli stati di partita correnti; vecchi salvataggi storici non sono prioritari.

## Criteri minimi da confermare in fase d'implementazione

1. Produzione comparirà come lavoro **autonomo** nel pannello di priorità e nei consuntivi, non sotto Estrazione.
2. Mettere Estrazione inattiva **non** impedirà l'evaporazione, se Produzione ha priorità positiva, lavoro sufficiente e requisiti reali.
3. Mettere Produzione inattiva non fermerà le estrazioni ordinarie.
4. Nessun lavoratore duplicato fra Produzione, Estrazione e altre attività; nessun costo risorsa doppio.
5. I lotti di evaporazione già avviati conservano la corretta progressione temporale.
6. Produzione compare e diventa attivabile secondo la conoscenza tecnologica effettiva, senza anticipazioni.
7. Il Laboratorio regionale DEV e gli eventi di scoperta non cambiano.
8. I test seguono `Documentazione/PROTOCOLLO_COLLAUDO_ESSENZIALE.md`; l'utente esegue i test visuali.

**Attenzione:** questa è la decisione di design confermata, non una implementazione. Prima delle modifiche al motore verificare dipendenze e pianificare l'integrazione per evitare regressioni nei sistemi di lavoro esistenti.

## Decisione successiva — nona professione: Costruzione

**Approvazione utente (24 novembre 2026):** introdurre anche **Costruzione** come professione autonoma con propria priorità generale e quota lavorativa, separata da Artigianato e Produzione.

**Responsabilità confermata:** i **Costruttori si occupano sia della realizzazione sia della manutenzione degli edifici**. Non mantenere la manutenzione ordinaria come lavoro «gratuito» o automatico se il motore la esegue oggi senza impiegare lavoro; invece attribuire la manutenzione/riparazione alla quota di lavoro Costruzione secondo regole da verificare e bilanciare. Conservare l'eventuale degrado naturale/passivo delle strutture come processo distinto, senza consumare lavoro.

- Costruzione: ripari, abitazioni, depositi, infrastrutture, ampliamenti, riparazioni e manutenzione ordinaria/straordinaria delle strutture.
- Artigianato: utensili, attrezzature, recipienti e manufatti (incluse eventuali attrezzature utilizzate dai costruttori).
- Produzione: materiali e semilavorati ottenuti trasformando risorse.

**Da verificare nell'audit/implementazione:** percorso esatto del degrado, dell'usura, delle riparazioni automatiche e dei lotti strutturali in `EquipmentEngine`, `InfrastructureTerritorialWear`, `EmergencyShelterEngine`, `ConstructionPlanningEngine`, `CivEngine`. Separare i costi passivi di deterioramento dal lavoro attivo, evitare sottrazione duplicata e identificare le conseguenze quando Costruzione ha priorità 0 o lavoratori insufficienti. Non introdurre per ora una nuova formula di manutenzione senza ricostruire quella esistente.

**Stato:** scelta architetturale approvata, **non implementata**; aggiornare l'audit e il piano Codex prima di modificare il gioco. Le professioni previste diventano 9.

## Decisione successiva — Lavoro per fasi nella produzione del sale

**Approvazione dell'utente (24 novembre 2026):** la quantità totale di lavoro per la produzione di sale per evaporazione **deve essere distribuita tra le fasi del procedimento** anziché richiesta integralmente nell'alba di avvio. La progettazione deve privilegiare la plausibilità delle operazioni effettivamente compiute dagli abitanti.

**Distinguere sempre:** (a) lavoro umano effettivamente prestato in ogni fase, (b) durata fisica/calendario dell'evaporazione, (c) consumo di legna/materiali e (d) eventuali pause/interruzioni. Una quota di lavoro insufficiente in una singola alba non deve essere automaticamente interpretata come impossibilità definitiva di effettuare una produzione.

**Esempio da valutare, NON ancora valore definitivo:** per il fuoco, costo lavorativo totale di 3 unità ripartite in 1 all'avvio e 2 durante il riscaldamento/la raccolta, nell'arco di 2 albe; per il sole 1 all'avvio e 0,2 alla raccolta come oggi. La divisione precisa, il trattamento dell'insufficienza giornaliera, la continuità del fuoco, la sorte di un lotto interrotto, la distribuzione temporale della legna e l'eventuale effetto del clima devono essere definiti prima di alterare il motore. Non presumere che il fuoco possa restare acceso senza cura nei giorni intermedi.

**Vincolo per la nuova professione autonoma Produzione:** non aggiungere al sistema quote una soglia atomica di 3 unità lavorative tutta nella stessa alba; implementare una macchina a stati delle fasi compatibile con la ripartizione lavorativa per coorte, con un ledger non duplicato e diagnosi leggibile al giocatore. Non utilizzare tempo del calendario come sinonimo di lavoro svolto. Conservare la separazione tra prove sperimentali della scoperta e produzione ordinaria.

**Test futuri:** budget giornaliero sufficiente/insufficiente nelle varie fasi; assenza lavoro durante attesa passiva quando pertinente; lotti in corso; manutenzione/rifornimento del fuoco; spesa di legna e lavoro una sola volta; salvataggio/ricaricamento a metà lotto; due regioni e priorità 0/1-4; verifica che le attività non rimangano bloccate per la sola mancanza del lavoro totale in un'unica alba.

**Stato:** scelta concettuale confermata, dettagli numerici e implementazione in attesa; non cambiare l'HTML candidato in collaudo.
