# RICERCA-02 — Specifica di implementazione: produzione del sale per evaporazione

**Stato:** pronta per sviluppo; NON implementata né collaudata.  
**Base verificata:** ramo `candidate/ricerca02-scorte-visibili`, commit `1933b799f0e2f4e1b3662ca70520fe6f7a77dff0`.  
**Vincoli:** nessun merge in `main`; salvaguardare salatura alimentare, scorte regionali, priorità economiche, `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `EventLab`, `ProjectCenter` e Atlante. Gli eventi restano dichiarativi; solo i motori applicano conseguenze.

## 1. Decisioni approvate
- Unica tecnologia: **Produzione del sale per evaporazione**.
- Dopo la scoperta due metodi produttivi: **sole** e **fuoco**, selezionabili dal giocatore; stessa scorta regionale `r.salt`.
- Una fonte salmastra è condizione territoriale, non un magazzino d'acqua: non consumare quantità della fonte, non ridurre `deposits.sale.stock` per evaporazione.
- I depositi di sale **solido** continuano a essere risorse esauribili secondo il motore di estrazione esistente. Conservare l'indipendenza tra raccolta di sale solido ed evaporazione.
- Durate **fisse**, senza allungamenti meteorologici. Le condizioni ambientali influenzano *risultato delle prove* e *resa dei lotti*; non la durata.
- Sole lento e poco laborioso; fuoco più veloce e più laborioso con consumo di legna.
- Nessun lavoro continuativo nelle albe di semplice attesa del sole. Nessuna scelta che permetta di saltare direttamente all'acquisizione.
- Le prove poco sensate scientificamente restano eseguibili; i fallimenti devono fornire indizi senza rivelare la formula.

## 2. Parametri approvati

| Metodo | Sperimentazione: durata | Sperimentazione: lavoro | Legna della sperimentazione | Produzione: durata | Produzione: lavoro | Produzione: legna | Produzione: sale base/lotto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Sole | 5 albe | 1,0 | 0 | 10 albe | 1,2 | 0 | 0,60 |
| Fuoco | 2 albe | 2,0 | 1,0 | 2 albe | 3,0 | 0,8 | 0,60 |
| Ombra | 8 albe | 0,8 | 0 | Non disponibile | — | — | — |
| Terra | 3 albe | 1,0 | 0 | Non disponibile | — | — | — |

Per la sperimentazione nella terra mantenere il costo di **1 argilla** già esistente. Gli altri eventuali requisiti infrastrutturali devono derivare dalle attrezzature realmente disponibili: non introdurre implicitamente ceramica o manufatti non scoperti. Le quantità di sale sono unità del gioco, non massa in kg.

## 3. Catena di quattro eventi nell'Atlante

1. `sale-tracce-acqua` — **Le tracce lasciate dall'acqua**. Osservazione, una sola volta, senza acquisizione. Fonte salmastra scoperta in regione abitata, almeno **5 albe cumulative** di familiarità dalla scoperta, tecnica sconosciuta. Probabilità **15% per alba idonea**. Ambienti freddi/umidi non esclusi a priori. La soglia di familiarità deve essere persistente e calcolata dal Gioco, non da un semplice `day.gte`.
2. `sale-prove-acqua` — **Dove finisce l'acqua?**. Decisione ripetibile: sole, terra, ombra, fuoco; 100% se fonte accessibile, evento 1 completato, tecnica sconosciuta, nessun tentativo attivo e nessun resoconto da esaminare; cooldown **5 albe** dalla risoluzione precedente. Consentire il rinvio se materiali/lavoro non disponibili. La scelta *avvia* la prova, non ne determina l'esito.
3. `sale-residuo-prove` — **Ciò che rimane**. Resoconto ripetibile 100% per ogni prova terminata non ancora esaminata, senza cooldown; nessuna scelta per avviare un altro esperimento. Registra presa visione, evidenze, esito e chiude precisamente quella prova. Testi specifici a metodo/esito/meteo; nessun duplicato narrativa/titolo. Un fallimento chiude ugualmente la prova.
4. `sale-procedimento` (ID tecnico mantenuto, titolo aggiornato) — **L'acqua diventa sale**. Scoperta una sola volta al verificarsi di **due prove utili con il medesimo metodo**, in occasioni distinte e già esaminate, senza tentativi attivi né resoconti pendenti. Acquisizione automatica e atomica da un unico punto del motore; non chiedere «Organizzare il procedimento». Nessun duplicato della tecnologia, nessuna produzione dallo stesso evento.

Rimuovere `sale-nuova-pratica` dal catalogo corrente soltanto dopo aver verificato riferimenti interni/salvataggi; preferire migrazione esplicita o disattivazione conservativa piuttosto che lasciare un evento fantasma. Conservare gli ID tecnici delle altre quattro schede per compatibilità. **Non** modificare gli eventi di conservazione mediante salatura.

## 4. Motore delle prove — separazione lavoro e tempo

File principale: `ModularizzazioneFase5/src/gioco/runtime/086-saltevaporationengine.jsfrag`.

- Lo stato persistente di ogni prova deve registrare `startedDay`, `finishDay` calcolato all'avvio, metodo, costi prenotati/consumati, esito, `reviewed`. L'ora di conclusione è deterministica e non dipende dall'assegnazione di lavoratori durante le albe successive.
- Impegnare lavoro e materiali effettivamente disponibili **all'avvio**, attraverso il sistema di riserva integrato con `CivEngine` e le coorti; non duplicare lavoro già attribuito ad altre attività. Se il motore di eventi non può riservarlo nello stesso istante, introdurre una prenotazione operativa con applicazione prima della ripartizione dell'alba e prove di rollback, senza concedere lavoro gratuito.
- Le prove al sole e all'ombra attendono senza lavoratori assegnati nelle albe intermedie. Le prove al fuoco restano di durata 2 albe fisse; costi consumati una volta sola, senza rendere il calendario dipendente da nuove assunzioni.
- Il risultato usa condizioni ambientali osservate e può essere utile, parziale, nullo. Valutare **solo** metodi validi `sole` e `fuoco` per il consolidamento, stesso metodo, almeno due esiti utili.
- **Fonte salmastra:** verificare `kind==='brine'` e `scoperto` e territorio occupato; nessuna sottrazione da `deposits.sale.stock`. La condizione vigente `stock>0` deve essere trattata come dato legacy e non come consumo della fonte.

File dipendente: `ModularizzazioneFase5/src/gioco/runtime/087-civengine.jsfrag`. Verificare e sostituire la riserva di lavoro per prova oggi limitata al **12%** del lavoro regionale, incompatibile con un costo impegnato una volta sola; ogni modifica deve passare da `WorkEngine` e preservare `WorkCustom`/`WorkCohorts`. Aggiungere contabilità distinta dei costi di legna negli appositi ledger.

## 5. Produzione ordinaria

- Dopo scoperta, opzione regionale `method='sole'|'fuoco'` e priorità produttiva (0 = inattiva) visibile soltanto se tecnologia conosciuta, fonte idonea.
- Usare quote di lavoro **realmente disponibili** dalla ripartizione economica: non fabbricare capacità di lavoro. Distinguere lavoro operativo dal semplice trascorrere dei giorni di evaporazione.
- Per lotto al sole: impiegare complessivamente 1,2 lavoro, ripartito in **1,0 preparazione** e **0,2 raccolta**, attesa a durata fissa di 10 albe senza lavoro continuativo.
- Per lotto al fuoco: 3,0 lavoro e 0,8 legna nell'arco fisso di 2 albe. Definire chiaramente la prenotazione di lavoro/combustibile all'avvio in modo che albe prive di risorse non producano sale gratis; eventuale rinvio deve avvenire *prima* di impegnare il lotto.
- Resa base **0,60** `r.salt` per lotto, modulata dalle condizioni applicabili (sole più influenzato dal meteo). Durata sempre fissa, persino se la resa è scarsa o nulla. La stessa scorta `r.salt` alimenta pasti e sperimentazioni sulla conservazione.
- La mancanza di legna per il fuoco **non provoca passaggio automatico al sole**. Non introdurre produzione mista nella prima versione.
- Distinguere nell'interfaccia e nel registro: **sale solido estratto**, **sale per evaporazione**, **sale consumato**. Non modificare il percorso esistente di estrazione da `surface`/`rock`, né conteggiarlo due volte.
- Priorità produttive, algoritmo di `EconomicVBA.weight` (priorità più bassa = peso maggiore), contabilità del legname `WoodAllocationEngine` e `FuelEngine` devono essere rispettati.

## 6. Contratti e possibili punti d'intervento

- Atlante canonico: `ModularizzazioneFase5/src/02-script.htmlpart`, con le cinque schede originali `sale-*`. Gli eventi devono rimanere dati JSON, nessuna funzione JS in testo.
- Condizioni/registro delle condizioni: `ModularizzazioneFase5/src/gioco/runtime/133-unifiedconditionbridge511.jsfrag` — oggi espone `civ.sale_source_known`, `civ.sale_trial_active`, `civ.sale_trial_done`, `civ.sale_repeated`, `civ.sale_technique_known`. Richiesti predicati ulteriori per familiarità, revisione pendente, disponibilità di nuove prove e conferma con stesso metodo.
- Commit eventi: `ModularizzazioneFase5/src/gioco/runtime/163-eventlab.jsfrag` — oggi le azioni tipizzate sono `salt.experiment.start` e `salt.technique.adopt`. Rivedere/aggiungere un'azione di `review` validata e un punto unico di scoperta senza saltare `TechnologyEngine`.
- Motore: `086-saltevaporationengine.jsfrag`. Allo stato attuale `repeated(state)` conta due prove utili anche con **metodi diversi** e `adopt(state)` marca `saltResearch.known`. Questo va corretto.
- Lavoro: `043-workengine.jsfrag`, `087-civengine.jsfrag`; quantità disponibili e coorti.
- Scorte: `r.salt`, visibilità scorte in `188-metricsengine.jsfrag`; il Laboratorio regionale DEV deve continuare a mostrare **tutti** i materiali anche se sconosciuti.
- Costi legna: `078-woodallocationengine.jsfrag`, `079-fuelengine.jsfrag`; devono essere riconciliabili e non duplicati.
- Il metodo per registrare la **tecnologia unica** va riconciliato con l'attuale `saltResearch.known` e i registri tecnologici: nessuno stato discordante tra schermata delle tecnologie e possibilità di produrre.
- Compatibilità: non modificare i salvataggi ufficiali senza migrazione; se la migrazione è fuori ambito, dichiarare esplicitamente che i salvataggi legacy con prove attive non sono coperti.

## 7. Criteri di accettazione

1. Una fonte salmastra scoperta consente le osservazioni; la sua disponibilità non si riduce neppure dopo 100 prove/lotti.
2. Evento osservazione non si attiva prima delle 5 albe di familiarità; può attivarsi anche in clima freddo, con probabilità corretta.
3. Le quattro prove durano **esattamente** 5/2/8/3 albe di calendario, salvo eventuale rinvio **prima dell'avvio**; non sottraggono lavoro quotidiano durante l'attesa.
4. Ogni prova consuma **una volta** lavoro e materiali richiesti; un tentativo con risorse insufficienti non parte e non consuma nulla.
5. Il giocatore riceve **un solo resoconto** per prova; può esaminare risultati utili, parziali e falliti; nessun nuovo tentativo prima della revisione.
6. Due prove utili `sole+fuoco` non sbloccano la tecnologia; due `sole+sole` o `fuoco+fuoco` sì, in occasioni diverse.
7. Evento di scoperta unico e obbligatorio, senza scelta di adozione; tecnologia appare nel pannello tecnico e abilita la produzione una sola volta.
8. Lotti ordinari: 10 albe sole, 2 albe fuoco; resa nominale 0,60 per lotto; costi 1,2/3,0 lavoro e 0/0,8 legna. Scorte reali aggiornate correttamente.
9. Scarse risorse, stagioni e meteo influenzano resa o bloccano l'avvio secondo regole note, **mai durata**. Il fuoco non passa al sole automaticamente.
10. Non-regressione: raccolta sale solido, consumi sale nei pasti (0,005 per cibo), salatura degli alimenti, salvataggi supportati, coorti e priorità, Laboratorio regionale DEV sempre completo.

## 8. Rilascio e test richiesti
Modificare solo i sorgenti `ModularizzazioneFase5/src/`, ricompilare con `python3 ModularizzazioneFase5/tools/build.py`, aggiornare correttamente il manifest `--strict-release --check`, eseguire `tools/test_integrita.py`, `tools/test_contratti_motori.cjs` e test deterministici nuovi per ciascuno dei dieci criteri. Eseguire collaudo Chromium Gioco+Atlante, prova in partita naturale e controllo save/reload. La workflow della branch può ricompilare l'HTML ma NON sostituisce i test naturalistici. Tenere PR candidata e nessun merge in `main` fino all'approvazione.

**Nota:** documento di preparazione. Non attestare implementazione, test o disponibilità di HTML nuovo finché il codice non è stato realmente compilato e verificato.


## 9. Protocollo di esecuzione ottimizzato — decisione successiva del 24 novembre 2026

Per la fase di **sviluppo candidato**, i test previsti nella sezione 8 si eseguono secondo [`../PROTOCOLLO_COLLAUDO_ESSENZIALE.md`](../PROTOCOLLO_COLLAUDO_ESSENZIALE.md), approvato successivamente. La suite obbligatoria consiste in build, integrità, contratti esistenti, test deterministici parametrizzati dei punti critici e almeno un test di integrazione Atlante → motore → tecnologia → scorte. **Rinviare** le simulazioni lunghe e i collaudi browser/Chromium estesi: l'utente verificherà personalmente l'HTML. I dieci criteri della sezione 7 restano requisiti funzionali e non sono cancellati; l'approvazione finale di un rilascio ufficiale resta separata.
