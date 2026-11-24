# RICERCA-02 — Registro anomalie UI (collaudo manuale)

**Stato attuale:** correzioni UI implementate e verificate tecnicamente; collaudo visivo dell’utente in attesa. Le segnalazioni e gli stati riportati nelle sezioni storiche sottostanti sono conservati; la tabella finale li aggiorna.
**Riferimento:** PR #92, ramo `sviluppo/ricerca02-evaporazione-sale`; HTML candidato 2026-11-24.
**Procedura:** annotare le segnalazioni mentre l'utente prosegue il test, senza ricompilare o modificare la candidata funzionante. Accorpare le correzioni quando il collaudo è terminato, usando `Documentazione/PROTOCOLLO_COLLAUDO_ESSENZIALE.md`.

## UI-01 — Fonte salmastra conosciuta assente dal pannello regione

**Riproduzione confermata visivamente:** Scenario DEV predisposto dall'Atlante per `sale-tracce-acqua`; campo abitato **Il Passo Silenzioso** (regione r6, desertica e arida). Nel Laboratorio regionale DEV: deposito Sale, «Fonte di acqua salata», deposito `750,00`, «scoperto», scorta solida `0,000`. Nel pannello giocatore «Quello che sappiamo» la voce «ACQUA DISPONIBILE» riporta «Assente», senza indicare la fonte salmastra già conosciuta.

**Esito atteso:**
- Separare la disponibilità di **acqua dolce** (per il consumo) dalla presenza di **acque salmastre** conosciute, senza far credere che l'acqua salata sia potabile.
- Visualizzare la fonte salmastra **solo dopo** la sua effettiva scoperta/riconoscimento. Non rivelare fonti non ancora conosciute, né anticipare usi tecnologici.
- Testo narrativo iniziale concordato, da confermare rispetto alle caratteristiche effettive della regione:
  > In questo territorio sono presenti acque dal sapore marcatamente salato. Nei punti in cui affiorano, il terreno circostante appare diverso da quello delle altre zone.
- Conoscenza: «Fonte riconosciuta».
- Dopo l'evento `sale-tracce-acqua`, aggiungere eventualmente una descrizione distinta dei residui **effettivamente osservati**, senza presentarli prima dell'evento.
- Non usare frasi anticipatrici come «potrebbe suscitare curiosità e nuove osservazioni», né anticipare tecniche, esperimenti o produzione.

**Ambito:** solo UI / proiezione dei fatti conosciuti; non alterare motori, regole di scoperta, geologia o consumo di risorse. Attenzione: il testo «Acqua disponibile — Assente» potrebbe essere corretto per l'acqua dolce, ma necessita una distinzione visibile.

## UI-02 — Deposito DEV salmastro presentato come stock esauribile

**Riproduzione confermata visivamente:** Laboratorio regionale DEV, scheda «Giacimenti e materiali», voce «Sale»: scorta solida `0,000`, «Fonte di acqua salata · giacimento 750,00 · scoperto».

**Esito atteso:** per `kind='brine'` mostrare una dicitura tipo «Fonte di acqua salata · scoperta · inesauribile» senza il valore numerico `750,00` che potrebbe sembrare una riserva consumabile. Mantenere scorta solida `r.salt` separata. Per i depositi `rock` e `surface` continuare a mostrare stock geologico finito.

**Ambito:** presentazione DEV; non cancellare o modificare `deposits.sale.stock` e non modificare il motore di evaporazione.


## NAR-03 — Resoconto della prima prova al fuoco anticipa ripetibilità e mostra numero di alba

**Riproduzione confermata visivamente:** al termine della **prima prova al fuoco** appare «Ciò che rimane» con il testo «Dopo la prova presso il fuoco, conclusa all’alba 22. Restano granelli solidi che la comunità riesce a ritrovare ripetendo il gesto. La comunità confronta ciò che rimane nel recipiente.»

**Problemi:**
- «conclusa all'alba 22» è un metadato cronologico superfluo all'interno del racconto; **eliminarlo dal testo narrativo**, senza modificare alcuna registrazione temporale del motore o dello stato DEV.
- «riesce a ritrovare ripetendo il gesto» suggerisce una ripetibilità già verificata alla prima prova; non deve anticipare l'esito di prove future.

**Testo narrativo proposto, da adattare dinamicamente al metodo e al risultato:**
> Dopo la prova presso il fuoco, sul fondo del recipiente sono rimasti piccoli granelli solidi. Alcuni li osservano da vicino, confrontandoli con le tracce viste presso l’acqua salmastra.

Per metodi ed esiti diversi, mantenere formulazioni specifiche e coerenti. Evitare la ripetibilità certa prima di due prove utili dello stesso metodo e numeri di alba all'interno della narrazione. Le date possono rimanere nei registri tecnici/DEV, se previste.

**Ambito:** correzione di narrativa UI; nessuna modifica a durata, condizioni, esiti, acquisizione o bilancio. Da affrontare dopo il collaudo in corso.

## UI-04 — Diario sperimentazione: durata e condizioni dichiarate non registrate

**Riproduzione confermata visivamente:** due prove utili al fuoco, conclusioni albe 22 e 27; nell'archivio Progetti → Diario della prova la seconda presenta «Durata: Informazione non registrata» e «Condizioni osservate: Informazione non registrata» pur registrando inizio alba 25, lavoro 2,00 / 2,00 e legna 1,00. Il motore conosce `startedDay`, `finishDay` e `weather`.

**Diagnosi statica:** `198-projectcenter.jsfrag` usa il renderer generale `diaryFields()`, che cerca `attempt.actualDuration ?? attempt.elapsed` e `attempt.environmentSnapshot`. La proiezione delle prove saline `view(a)` popola invece `duration` e non traduce `weather` in `environmentSnapshot`. Di conseguenza alcuni dati già presenti rimangono invisibili.

**Esito atteso:** nella proiezione/nel diario della famiglia `evaporazione-sale` mostrare durata effettiva `completedDay-startedDay` (2 albe al fuoco) e condizioni climatiche realmente registrate per la prova. Non inventare valori non disponibili, non cambiare la durata del motore né trattare la durata come numero di alba narrativa. Conservare le date esplicite nei dettagli tecnici del diario; la richiesta di rimuovere «conclusa all’alba...» riguarda il **testo narrativo**, non il registro tecnico.

**Ambito:** visualizzazione e mappatura dei campi nel progetto; possibile correzione in `198-projectcenter.jsfrag` senza alterare `086-saltevaporationengine.jsfrag`.

## TEST-05 — Acquisizione tecnologia e comparsa direttiva produzione (esito positivo, non anomalia)

**Confermato con screenshot:** due prove utili fuoco (albe 22 e 27), evento «L'acqua diventa sale» all'alba 28, voce nelle «Conoscenze acquisite», pannello regionale nella direttiva Estrazione con metodo Sole/Fuoco, priorità Inattiva/1–4, scorta iniziale sale 0,000. La produzione effettiva non è ancora verificata manualmente. Nessuna modifica richiesta per questa parte.

## FUN-06 — Produzione del sale al fuoco non si avvia con scorte e priorità locali disponibili (da diagnosticare)

**Riproduzione manuale:** dopo acquisizione `evaporazione-sale` in regione Il Passo Silenzioso, impostare direttiva Estrazione → «Produzione del sale»: «Con il fuoco», priorità 1; «Materiali comuni» prima priorità 1 e successivamente disattivati; «Sale naturale» disattivato. Il giocatore ha lasciato passare almeno cinque albe senza produzione, e poi riprovato senza concorrenza dei materiali comuni. Legname disponibile **16,37**, richiesta combustibile ordinario ultima alba **0,09**, consumo **0,09**. La UI continua a mostrare «Nessun lotto impegnato», «Sale da evaporazione 0,000», scorta 0,000.

**Diagnosi tecnica parziale:** `SaltEvaporationEngine.productionDemand()` richiede tecnologia, fonte, priorità locale e legna >=0,8; `produce()` richiede **3,0 lavoro nello stesso giorno**, altrimenti non avvia nulla. `CivEngine` ricava un budget da `shares.estrazione` ed `EconomicVBA.weight()`; `WorkEngine.plan()` assegna lavoro ad Estrazione secondo priorità generale `effectivePriorities(region.id).estrazione`, che è distinta dalle priorità dei materiali e da `saltProduction.priority`. Il valore di questa priorità generale e il lavoro disponibile **non sono ancora stati verificati nel salvataggio reale**, quindi non attribuire il problema con certezza al motore.

**Da verificare (senza modifiche casuali):**
1. Priorità generale Estrazione nell'allocazione delle professioni, `workPlan.priorities.estrazione`, `workPlan.eligible.estrazione` e `workPlan.planned.estrazione` dell'ultima alba.
2. `SaltEvaporationEngine.productionDemand`, `productionWeight`, budget calcolato, quota consumata, numero di coorti ammissibili e reale disponibilità di legna al momento di `produce`.
3. Se la priorità generale è 0, decidere se la nuova direttiva debba abilitarla automaticamente o mostrare chiaramente il prerequisito, evitando doppie impostazioni fuorvianti. Non concedere lavoro gratuito né aggirare le consuetudini.
4. Se la quota è positiva ma <3,0, aggiungere una spiegazione nella UI «lavoro insufficiente a iniziare il lotto» e valutare consapevolmente l'ergonomia dell'avvio atomico.
5. Appurare perché i test deterministici di Codex sono passati e la partita manuale non avvia il lotto.

**Stato:** problema di produzione **bloccante nel collaudo corrente**, diagnosi da completare; non forzare `sale naturale` (deposito solido separato) né modificare i parametri approvati senza analisi.


### Aggiornamento FUN-06 — 24 novembre 2026: BLOCCO RISOLTO TRAMITE PRIORITÀ GENERALE

**Risultato del collaudo manuale:** la priorità della professione generale **Estrazione** era impostata a **4**. Dopo averla portata a **1**, lasciando «Produzione del sale» su **Con il fuoco**, priorità **1**, e «Materiali comuni» disattivata, il processo è partito e ha prodotto **0,600 unità di sale**, ora presenti nella scorta reale. La schermata mostra contemporaneamente «Lotto in attesa fino all'alba 41», segno che il processo ha avviato un lotto successivo. Il messaggio «Ultima alba: sale da evaporazione 0,600» è relativo all'ultima alba, mentre il lotto in attesa riguarda il successivo: è plausibile, non segnala di per sé un'assegnazione doppia.

**Conclusione:** il blocco funzionale nel caso testato è **risolto tramite configurazione**; non emerge un difetto di produzione dall'osservazione. Rimane una criticità UI/UX: due priorità gerarchiche indipendenti possono essere interpretate come un unico comando e, con lavoro insufficiente, «Nessun lotto impegnato» non spiega la causa.

**Miglioramento proposto:** nel pannello «Produzione del sale» indicare chiaramente che la priorità locale usa il lavoro della professione **Estrazione** e, se possibile, mostrare priorità generale corrente, quota lavorativa dell'ultima alba, lavoro necessario per il metodo scelto e motivo del mancato avvio (professione inattiva, quota insufficiente, legna insufficiente o fonte/tecnologia mancanti). Non cambiare automaticamente le priorità generali senza una decisione progettuale esplicita. Verificare i casi senza lavoro e con lavoro insufficiente, oltre al caso produttivo positivo. **Non ritoccare i parametri 3 lavoro/0,8 legna/2 albe.**

## UI-07 — Metalli visibili prematuramente nella direttiva Estrazione in modalità collaudo DEV

**Segnalazione dell'utente:** nella direttiva «Materiali da estrarre» della partita preparata dall'Atlante compaiono **Rame, Stagno e Ferro**, nonostante la comunità non abbia ancora scoperto le tecnologie o un uso equivalente che ne giustifichi riconoscimento e selezione.

**Causa individuata nel codice:** `ModularizzazioneFase5/src/gioco/runtime/176-tech_pie_colors.jsfrag`, funzione `extractionPriorityHtml()`, contiene la condizione `if(S.devMode||technologyKnownForExtraction(m.tech))`. In pratica la modalità DEV mostra sempre i metalli **nella normale direttiva del giocatore**, anche se la conoscenza manca. Il loro testo descrittivo anticipa inoltre lavorazioni/metallurgia.

**Correzione richiesta:**
- Nascondere Rame, Stagno e Ferro dalla **direttiva Estrazione del giocatore**, inclusa la partita DEV/sintetica, finché la comunità non dispone di una conoscenza valida che ne autorizzi la disponibilità (tecnologia pertinente oppure conoscenza/uso equivalente già effettivamente registrato dal gioco).
- Non equiparare la modalità sviluppatore alla conoscenza della comunità: `S.devMode` non deve bypassare il filtro nella UI ordinaria.
- Lasciare invece inalterato il **Laboratorio regionale DEV**, che per requisito progettuale mostra tutti i materiali e giacimenti, anche sconosciuti.
- Verificare il contratto esatto di riconoscimento e utilizzo prima di modificare i criteri: non basta trovare fisicamente un minerale per renderlo estraibile e selezionabile; preservare tecnologie distinte rame/stagno/ferro e compatibilità con i metodi già implementati.
- Controllare che non siano presenti bypass analoghi per altri materiali ancora sconosciuti nella stessa direttiva, senza allargare la modifica a sistemi non pertinenti.
- **Ambito:** correzione di filtro/visibilità UI; non sbloccare tecnologie, non concedere risorse, non modificare il motore estrattivo se non si trova un errore funzionale autonomo.

**Test mirati:** (1) modalità DEV, nessuna conoscenza metalli: tre voci assenti dalla direttiva Estrazione ma visibili nel Laboratorio regionale; (2) partita ordinaria senza conoscenze: assenti; (3) conoscenza pertinente acquisita: compare solo il metallo autorizzato; (4) nessuna regressione di estrazione dei materiali già noti.

**Stato:** da correggere dopo il collaudo manuale in corso; non modificare ora l'HTML della candidata.

## UI-08 — Produzione del sale in riquadro espandibile nella direttiva Estrazione

**Richiesta dell'utente:** nella direttiva «Materiali da estrarre», spostare il blocco «Produzione del sale» in un **riquadro espandibile** collocato subito dopo la voce «Sale naturale», invece di mostrarlo come sezione aperta in fondo all'elenco. Obiettivo: migliore riconoscibilità, ordine e chiarezza della distinta lavorazione.

**Proposta UX da implementare:**
- Riga/riquadro con titolo **«Produzione del sale per evaporazione»**, icona discreta ▸/▾ e stato sintetico («Inattiva», «Lotto in lavorazione», «Pronta per la raccolta», oppure «Prodotte X unità» se attestabile).
- Di norma **chiuso all'apertura** della direttiva, senza perdere le impostazioni già memorizzate; quando espanso, contiene **Metodo (Al sole/Con il fuoco)**, **Priorità produttiva 0–4**, stato del lotto, motivazione di mancato avvio e dati sintetici di sale/legna/lavoro.
- Collocarlo immediatamente dopo **Sale naturale**. Importante: la voce «Sale naturale» può essere nascosta se non è conosciuta o accessibile: in quel caso il riquadro per evaporazione deve comunque essere collocato nel gruppo sale, **senza dipendere dalla visibilità di Sale naturale**. I due processi restano completamente indipendenti.
- Il riquadro di evaporazione **compare soltanto dopo la scoperta della relativa tecnologia** e soltanto per campi con fonte salmastra idonea; non anticipare conoscenze.
- Evidenziare brevemente che la sua priorità **ripartisce la quota generale di Estrazione**, senza sostituirla. Mostrare un messaggio concreto se non parte per mancanza di quota lavoro, legna o professione generale inattiva; non automatizzare o cambiare priorità generali senza autorizzazione.
- Mantenere l'aspetto coerente con gli altri riquadri espandibili del Gioco e accessibilità da tastiera; non creare doppioni di produzione o cambiare logica di gestione.
- Evitare il riferimento «priorità 1 = precedenza maggiore» se può confondersi con la priorità generale: specificare esplicitamente **«priorità all'interno di Estrazione»**.

**Ambito:** solo interfaccia e lettura degli stati diagnostici del motore; durata, resa, risorse, regole di scoperta e attribuzione lavoro **non devono cambiare**.

**Test mirati:** fonte conosciuta con e senza deposito solido visibile; tecnologia sconosciuta; espandi/richiudi; impostazioni persistenti; casi inattivo/lavoro insufficiente/in produzione/prodotto; nessuna regressione dell'estrazione del sale naturale.

**Stato:** miglioramento richiesto, ancora non implementato; da accorpare agli altri interventi UX dopo il collaudo.

## UI-09 — Rimuovere frase anticipatrice nella descrizione «Sale naturale»

**Richiesta utente:** nella direttiva «Materiali da estrarre» la descrizione attuale recita «Incrostazioni e cristalli lasciati dall'acqua o affiorati nel terreno, utili quando la comunità ne riconosce il valore.» Eliminare soltanto la parte **«utili quando la comunità ne riconosce il valore.»**

**Testo atteso:** «Incrostazioni e cristalli lasciati dall'acqua o affiorati nel terreno.»

**Punto individuato:** `ModularizzazioneFase5/src/gioco/runtime/176-tech_pie_colors.jsfrag`, funzione `extractionPriorityHtml()`. Nessuna variazione delle condizioni di visibilità né della meccanica produttiva. Da correggere con UI-08.

## UI-10 — Aggiungere «Legname» nelle «Scorte di materiali» come risorsa distinta

**Richiesta utente:** il legname è un materiale a tutti gli effetti, anche se raccolto e non estratto; deve comparire anche nella sezione **Scorte di materiali**.

**Punto individuato:** `ModularizzazioneFase5/src/gioco/runtime/188-metricsengine.jsfrag`, ramo `kind==='materials'` del pannello «Scorte di materiali»: attualmente totalizza `r.material` (materiali comuni e quota animale) e separatamente `r.salt`, `r.clay`, `r.stone`, ma non include `r.wood`. Il legname è già riportato come combustibile nella sezione relativa ai processi termici.

**Comportamento richiesto:**
- Aggiungere riga/indicatore **«Legname»** con scorta reale `r.wood`, sia nel riepilogo complessivo dei territori sia nel dettaglio della singola regione.
- Mantenere il legname visibile anche nella pagina del combustibile: è **una sola scorta**, presentata in due viste per funzioni differenti, **non una nuova risorsa** e non una duplicazione contabile.
- Il legname **non è compreso** nell'attuale `r.material`: non sommarlo al totale preesistente «Materiali complessivi» senza prima cambiare esplicitamente la definizione e tutte le etichette che descrivono la composizione. Nel primo intervento preferire indicatore **separato** e lasciare invariata la semantica del totale storico.
- La regione dev'essere inclusa nell'elenco anche qualora l'unica scorta positiva sia `r.wood`, evitando che un deposito di legname in campo momentaneamente disabitato scompaia dal riepilogo.
- Non spostare il legname nelle estrazioni, non modificarne la raccolta né i consumi per fuoco, cucinare o riscaldamento.

**Test mirati:** (1) somma di `r.wood` da più regioni corretta; (2) valori regionali e aggregati coerenti con il pannello Combustibile; (3) nessuna doppia somma nei «Materiali complessivi»; (4) aggiornamento della scorta in entrambe le viste dopo consumo/raccolta; (5) nessun cambiamento ai motori.

**Stato:** miglioramento UI da implementare dopo il collaudo in corso.

## UI-11 — Scorte di materiali: gerarchia visiva e totale non ambiguo

**Segnalazione manuale:** nel pannello «Scorte di materiali» del Passo Silenzioso appaiono come righe allo stesso livello «Materiali complessivi 0,26», «Materiali animali 0,00», «Materiali comuni 0,26», «Sale 0,600», «Pietra 0,00». L'utente nota giustamente che «Materiali complessivi» è in realtà **il totale di soli materiali animali e comuni**, non la somma di tutte le voci elencate. La resa grafica attuale lo fa sembrare una risorsa separata o il totale dell'intero pannello.

**Conferma da codice:** `ModularizzazioneFase5/src/gioco/runtime/188-metricsengine.jsfrag`, ramo `kind==='materials'`: `total = r.material`, `animal = Math.min(total,r.animalMaterial)`, `ordinary=total-animal`. `r.salt`, `r.clay` e `r.stone` sono scorte distinte, non comprese in `r.material`.

**Proposta UX coerente con l'aggiunta UI-10 (legname):**
- Presentare **«Materiali di base»** (o altra etichetta esplicita, approvata dall'utente) come **totale evidenziato**, immediatamente seguito da due **sottovoci visivamente rientrate** «di origine animale» e «comuni», la cui somma costituisce quel totale. Evitare la ripetizione di una voce «Materiali complessivi» sullo stesso piano delle sottocategorie.
- Separare con un piccolo stacco o sottotitolo le **«Altre scorte»**: **Legname**, Sale, Pietra, Argilla, e future risorse note. Ogni valore è indipendente dal subtotale dei materiali di base.
- Applicare la medesima gerarchia sia al riepilogo di tutte le regioni sia ai dettagli regionali. Le scorte regionali non devono essere sommate due volte.
- Se in futuro si vuole un unico **totale di tutti i materiali**, definirlo come nuova metrica con unità/comparabilità esplicite e copertura completa; non rinominare semplicemente `r.material` «totale di tutto». Per questa correzione **nessun cambiamento alla contabilità**.
- Conservare la distinzione fra scorte effettive e depositi geologici, evitando l'esposizione di materiali sconosciuti al giocatore.

**Bozza del layout in una regione:**
```
MATERIALI DI BASE                         0,26
  ├─ Materiali comuni                    0,26
  └─ Materiali di origine animale         0,00

ALTRE SCORTE
  Legname                                [scorta r.wood]
  Sale                                    0,600
  Pietra                                  0,00
```

**Test mirati:** verificare `r.material = animal + ordinary` nel riepilogo e nel dettaglio, legname e sale mostrati senza doppio conteggio, valori e denominazioni corretti e leggibili. Nessuna modifica ai calcoli o ai motori.

**Stato:** miglioramento UI da correggere con UI-10 al termine del collaudo.

## UI-12 — Riquadri regionali espandibili nelle sezioni delle risorse

**Richiesta utente:** nel pannello **Scorte di materiali**, i riquadri superiori devono continuare a rappresentare **i totali aggregati di tutte le regioni**, come oggi; la lista sottostante deve presentare **ogni regione come un riquadro espandibile**, inizialmente chiuso, che quando aperto mostri tutte le scorte e la gerarchia prevista da UI-10 e UI-11. Questa regola è estesa alle **altre sezioni che visualizzano risorse suddivise per regione**, non solo ai materiali.

**Schema comportamentale:**
- **Indicatori superiori:** sempre visibili, con totali di tutta la civiltà, senza spostare o confondere le quantità. Materiali di base = comune + animale; legname/sale/pietra/argilla sono scorte distinte.
- **Riquadri regionali:** intestazione con nome della regione, piccola icona ▸/▾, stato chiuso all'apertura della schermata; apertura indipendente per ciascuna regione, elenco dettagli leggibile e organizzato. Conservare navigazione da tastiera e attributi di accessibilità (preferibilmente `details/summary` HTML), senza clic inattivi.
- **Altre sezioni da ricognire e adeguare coerentemente**: altre scorte e risorse per regione, incluse le riserve di combustibile/legna e eventuali sezioni territoriali di provviste o materiali lavorati. Non convertire indiscriminatamente pannelli narrativi, demografici o di monitoraggio tecnico che non rappresentano scorte regionali; delimitare il perimetro dopo verifica.
- **Visibilità:** la chiusura dei dettagli non deve nascondere i totali; la modalità DEV non deve rivelare risorse non conosciute nella UI ordinaria. Il Laboratorio regionale DEV conserva i propri strumenti completi.
- **Integrità:** sola presentazione; valori di `r.material`, `r.animalMaterial`, `r.wood`, `r.salt`, `r.clay`, `r.stone`, alimenti e registri rimangono invariati. Mantenere una sola scorta reale per risorsa anche se appare in più pannelli.

**Verifica codice preliminare:** `ModularizzazioneFase5/src/gioco/runtime/188-metricsengine.jsfrag` ramo `kind==='materials'` presenta già `mc-metrics` aggregato in alto e successivi `div.region-block` piatti; ramo dei processi termici include `Combustibile ordinario` con `div.region-block` per regione; la sezione cibo presenta indicatori e informazioni regionali da valutare. Riutilizzare stile e componenti comuni ove possibile, evitando implementazioni duplicate per ogni sezione.

**Test mirati:** (1) numeri dei totali superiori invariati e corretti; (2) regioni inizialmente chiuse, espandibili singolarmente e azionabili anche da tastiera; (3) contenuto corretto in ciascuna regione; (4) nessuna regressione in sezioni di scorte analoghe; (5) nessuna modifica ai motori/consumi e nessuna rivelazione anticipata.

**Stato:** proposta UX registrata, non implementata; correggere insieme a UI-10/UI-11 dopo completamento collaudo manuale.

## UI-13 — «La comunità»: dettagli di ogni insediamento espandibili

**Richiesta dell'utente:** applicare la stessa gerarchia prevista per i pannelli delle scorte anche alla sezione **«La comunità»**. Nello screenshot del collaudo i sei indicatori superiori mostrano popolazione complessiva, donne, uomini, forze della comunità, nati e morti; sotto seguono sezioni dettagliate dei singoli insediamenti («Silenzio Bianco», «Il Passo Silenzioso») aperte e lunghe.

**Comportamento atteso:**
- Lasciare **sempre visibili e invariati i sei riquadri riepilogativi superiori**, con i valori aggregati già previsti e senza mutare la contabilità demografica o le definizioni dei KPI.
- Trasformare il **dettaglio di ogni insediamento** in un riquadro espandibile indipendente, **inizialmente chiuso**.
- Nell'intestazione chiusa mostrare **nome dell'insediamento e numero abitanti** (es. «Silenzio Bianco · 10 abitanti»), con icona discreta ▸/▾; l'apertura rivela gli attuali dettagli della regione: composizione donne/uomini, direttiva o stato di distribuzione del cibo, giovani, adulti, anziani e gli altri eventuali dati regionali già presenti.
- Utilizzare stile comune con UI-12 (scorte regionali), possibilmente elementi `details/summary` accessibili da tastiera, senza duplicare contenuto o aggiungere pulsanti fittizi.
- Preservare i dati e la visualizzazione di campi con popolazione zero o temporaneamente assente secondo i filtri **già presenti**, senza inventare visibilità aggiuntiva.
- Non trasformare i sei riquadri aggregati in sezioni richiudibili e non convertire indiscriminatamente altre sottosezioni tecniche se non riguardano il dettaglio regionale.

**Ambito:** sola presentazione della sezione «La comunità»; niente modifiche a popolazione, coorti, distribuzione alimentare, natalità/mortalità, viaggi o simulazione. Coordinare con UI-12 perché lo stile dell'espansione rimanga coerente.

**Test mirati:** indicatori superiori identici a prima; elenco delle regioni inizialmente chiuso; apertura/chiusura indipendente e accessibile; dati regionali integri e coerenti; nessuna regressione degli altri pannelli.

**Stato:** miglioramento UI da implementare insieme alle altre correzioni dopo il collaudo manuale in corso.

## Verifiche dopo la correzione (solo mirate)

1. Nuova partita con fonte `brine` sconosciuta: niente rivelazioni premature nel pannello ordinario.
2. Fonte `brine` riconosciuta e `sale-tracce-acqua` non ancora concluso: appare l'acqua salmastra, non il residuo; acqua dolce resta distinta.
3. Dopo `sale-tracce-acqua`: eventuale conoscenza dei residui appare solo dopo l'osservazione.
4. Laboratorio DEV: `brine` mostra inesauribile e sale solido nelle scorte; `rock`/`surface` mantengono stock numerici.
5. Nessuna regressione di visualizzazione nelle altre regioni. Collaudo grafico finale dell'utente.

**Non ancora implementato:** queste sono segnalazioni da correggere *dopo* il collaudo manuale in corso; la PR #92 resta candidata, senza merge in main.


## Aggiornamento implementazione — 24 novembre 2026

Base effettiva dell’intervento: `e90d1c0`, contenente l’incarico e questo registro. Nessuna modifica alle meccaniche; PR #92 ancora candidata in bozza.

| Voce | Stato attuale | Implementazione e verifica |
| --- | --- | --- |
| UI-01 | Implementata / test mirato PASS / visivo in attesa | Acqua dolce distinta; fonte salmastra soltanto se riconosciuta. Residui subordinati all’osservazione registrata e alla familiarità locale. |
| UI-02 | Implementata / test mirato PASS / visivo in attesa | Fonte DEV inesauribile, senza quantità geologica; quantità mantenute per sale solido. Scorta reale separata. |
| NAR-03 | Implementata / test mirato PASS / visivo in attesa | Nessun numero di alba nella prosa e nessuna ripetibilità anticipata; esiti, metodo e indizi climatici conservati. |
| UI-04 | Implementata / test mirato PASS / visivo in attesa | Proiezione dei dati reali in durata effettiva e snapshot ambientale; diario con date, clima e costi registrati. |
| TEST-05 | Esito positivo conservato | Confermato nel percorso integrato ridotto; nessuna modifica alla scoperta. |
| FUN-06 | Risolto tramite configurazione, come già registrato | Nessun intervento sull’allocazione. Aggiunta diagnosi UI delle priorità distinte, della legna e della quota stimata insufficiente. |
| UI-07 | Implementata / test mirato PASS / visivo in attesa | Rimossi i bypass DEV dai materiali della direttiva ordinaria; laboratorio completo, tecnologie metallurgiche distinte. |
| UI-08 | Implementata / test mirato PASS / visivo in attesa | Riquadro nativo chiuso nel gruppo sale, anche senza sale solido visibile; controlli conservati all’espansione, diagnosi e stati. Tastiera Enter/Spazio verificata. |
| UI-09 | Implementata / test mirato PASS / visivo in attesa | Descrizione di Sale naturale sostituita esattamente con il testo approvato. |
| UI-10 | Implementata / test mirato PASS / visivo in attesa | Legname aggregato e regionale, inclusi campi disabitati con solo legname; stessa scorta presente in Combustibile. |
| UI-11 | Implementata / test mirato PASS / visivo in attesa | Materiali di base con sottovoci comuni/animali; altre scorte distinte, senza nuove somme contabili. |
| UI-12 | Implementata / test mirato PASS / visivo in attesa | Schede regionali native inizialmente chiuse per materiali, provviste, conservazione, processi e combustibile. Aggregati visibili; esclusi pannelli narrativi e modello demografico tecnico. |
| UI-13 | Implementata / test mirato PASS / visivo in attesa | Sei KPI conservati, dettagli dei residenti in riquadri indipendenti con nome e abitanti. |

Dettagli, comandi, perimetro e identità dell’HTML: [rapporto tecnico UI](RICERCA_02_UI_COLLAUDO_2026-11-24.md). Nessuna voce dichiarata approvata visivamente in assenza del collaudo manuale dell’utente.

## UI-14 — Assenza di «Sale naturale» nel pannello Estrazione (chiarimento, non regressione accertata)

**Segnalazione visiva dopo commit `d8b0ac4`:** nella direttiva Estrazione della partita di collaudo in «Il Passo Silenzioso» non compare più «Sale naturale», ma compare «Produzione del sale per evaporazione».

**Verifica statica:** `176-tech_pie_colors.jsfrag`, `extractionPriorityHtml`, rende «Sale naturale» solo in presenza di almeno una regione abitata con deposito **solido** `kind !== 'brine'`, `scoperto`, `stock>0` e `accessibilita>0`. Il Passo Silenzioso ha soltanto fonte `brine`, quindi l'assenza dell'estrazione di sale solido è **coerente**. Prima del fix il bypass `S.devMode` mostrava impropriamente la voce anche senza deposito solido.

**Decisione provvisoria:** nessun ripristino del bypass DEV e nessuna estrazione da `brine`; verificare che «Sale naturale» compaia in una partita con giacimento solido effettivamente scoperto e accessibile. Il riquadro evaporazione deve apparire autonomamente. Valutare una descrizione contestuale discreta nel gruppo sale se il giocatore confonde le due vie, senza mostrare una direttiva inutilizzabile.

## NAR-15 — Diario delle prove troppo tecnico per conoscenze preistoriche

**Segnalazione visiva dopo commit `d8b0ac4`:** diario di «Produzione del sale per evaporazione» con Metodo, Inizio alba 25, Campione «Materiali della prova», Durata «2 albe», Lavoro svolto/richiesto «2,00 / 2,00», Condizioni osservate «21,2 °C · 10% umidità · 0,0 mm di pioggia», Materiali consumati «Legname 1,00». Il diario appare come una scheda contabile strumentale, incompatibile con ciò che i membri di una comunità preistorica possono misurare e sapere.

**Correzione richiesta:** separare rigorosamente **diario narrativo leggibile dal giocatore** da **diagnostica tecnica disponibile nel Laboratorio/Strumenti sviluppatore**, mantenendo i dati reali nel motore. Per il giocatore usare descrizioni ricavate da fatti osservabili e già conosciuti: metodo (es. «L'acqua è stata scaldata vicino al fuoco»), campione comprensibile (acqua salmastra, non «Materiali della prova»), durata raccontata in modo naturale («Dopo alcuni giorni» se rilevante), condizioni qualitative («aria calda e asciutta», «pioggia», «freddo»), consumo materiali descritto senza precisioni inventate («è stata usata legna»), esito e osservazioni coerenti con prova effettiva. Mai mostrare misurazioni moderne `°C`, `% umidità`, `mm pioggia`, «lavoro 2,00 / 2,00» nel diario del giocatore. Consentire al DEV di consultare quantità, snapshot e contabilità in uno spazio separato chiaramente tecnico, senza mescolarlo alla narrazione.

**Perimetro:** analizzare anche il diario delle altre sperimentazioni tecnologiche che usano `ProjectCenter.diaryFields`, per evitare che il solo trattamento di evaporazione lasci un'incoerenza. Non rimuovere lo storico o i valori tecnici e non modificare metodi/esiti/durate reali. Evitare testi generici che falsino le condizioni: produrre descrizioni qualitative dal vero snapshot ambientale. Non anticipare la ripetibilità prima della seconda prova confermante.

**Test mirati:** render del diario giocatore non contiene misurazioni tecniche; snapshot meteorologico è preservato; DEV conserva una vista tecnica esplicita; descrizioni coerenti per fuoco/sole e diversi climi/esiti; nessuna regressione salatura/conservazione alimentare. Da implementare dopo approvazione del design.


## Aggiornamento — Produzione e Costruzione autonome

Intervento successivo a UI-01–UI-13, come da incarico dedicato del 24 novembre. La cronologia precedente resta conservata.

- **UI-08 aggiornata / PASS tecnico:** evaporazione trasferita nella nuova direttiva Produzione, con quota autonoma e progressi per fasi. Il riquadro non è più collocato in Estrazione; questa è una modifica progettuale approvata, non una regressione della correzione precedente.
- **UI-14 / PASS non-regressione:** sale solido resta in Estrazione e non compare per una semplice fonte salmastra; il percorso indipendente è verificato dall’integrazione ridotta.
- **NAR-15 implementata / PASS tecnico:** diario qualitativo per il giocatore e confronto narrativo; quantità e misure climatiche restano negli snapshot e nella sezione esplicita «Diagnostica DEV · registrazioni tecniche», inizialmente chiusa. Nessun dato del motore rimosso. Il test verifica assenza di °C, percentuali di umidità, mm di pioggia e rapporti di lavoro nella vista ordinaria.
- **FUN-06 superata dalla nuova progettazione:** non esiste più la soglia atomica di tre unità lavorative all’avvio. Il fuoco accumula lavoro effettivo in preparazione e riscaldamento, con consumo proporzionale di legna. Le prove di scoperta restano distinte e invariate.

Rapporto: [collaudo Produzione/Costruzione](COLLAUDO_PRODUZIONE_COSTRUZIONE_2026-11-24.md). Tutte le viste nuove e NAR-15 attendono il collaudo manuale dell’utente. Nessun merge o promozione.

## UI — Direttive generali di Costruzione ed eredità regionale (richiesta utente del 24 novembre 2026)

**Stato: modifica approvata, non ancora implementata.** Nel collaudo della candidata `d5ece00` la finestra **Direttiva · Costruzione → Opere e manutenzione** espone soltanto sezioni per regione. L'utente chiede anche le **direttive generali** nella stessa finestra, con i controlli regionali subordinati.

**Comportamento desiderato:**
- Prima sezione generale per tutta la civiltà: priorità di **Nuove opere e ampliamenti** e **Manutenzione e riparazioni** (0–4), gruppi **Ripari / Abitazioni / Depositi e contenimento**, priorità dei singoli edifici/ricette già disponibili. Non mostrare tecnologie/edifici non conosciuti.
- Sotto sezioni regionali espandibili, inizialmente chiuse. Ogni singolo controllo può indicare **«↳ Generale (N)»** o un override regionale indipendente 0–4; *eredita* non equivale a *0, inattiva*.
- Valori generali modificati aggiornano automaticamente **solo** le regioni in eredità; gli override regionali rimangono invariati. Deve essere possibile ripristinare ogni eccezione su «Generale».
- La priorità macro della professione `costruzione` resta nel pannello di distribuzione lavoro generale/locale (non duplicare due fonti di verità). Nella direttiva Costruzione si possono mostrare lo stato e un riferimento esplicativo.
- Persistenza dopo salvataggio/ricarica, lavoro effettivo, manutenzione e progetti devono usare il **valore effettivo** (eredità/override). Il lavoro non deve duplicarsi. Salvaguardare i progressi edilizi, registri d'usura e ricette.
- Interfaccia Produzione: uniformare la presentazione per regione come già rilevato nel precedente collaudo; distinguere «Professione inattiva» da «In attesa di lavoro», evitare duplicazione del messaggio.

**Nota d'audit del codice in `d5ece00`:** `176-tech_pie_colors.jsfrag` `showConstructionDirective()` attualmente crea solo `<details>` per regione e scrive in `c.constructionPolicy` / `c.constructionGroups` e nella priorità di `c.infrastructureConfig[k]`. `052-equipmentengine.jsfrag` legge i valori da `c` per ogni regione. `165-seasonalplanning.jsfrag` ha già il modello generale + override regionale con scelta `inherit` per le priorità lavorative; estendere lo stesso principio alle direttive edilizie, senza usare il semplice copia-incolla dei valori generali sulle regioni.

**Test mirati:** nuova partita, due regioni entrambe in eredità; cambia solo generale e verifica effetto in entrambe; override un campo di una regione e modifica il generale lasciando stabile l'override; reset eredità; esplicito 0 regionale prevale su 1 generale; lavoro per manutenzione ed edifici, persistenza, nessuna regressione per Artigianato/Produzione. No collaudi naturali lunghi.


## Aggiornamento — Direttive generali e regionali unificate

**Richiesta generale/Costruzione implementata e verificata tecnicamente.** Le segnalazioni precedenti sono conservate; questa nota ne aggiorna lo stato corrente.

- Tutte le nove professioni hanno una sezione generale superiore e insediamenti in riquadri inizialmente chiusi.
- Produzione: metodo e priorità generale ereditabili; una regione può imporre 0 o un altro metodo. Un lotto già avviato conserva metodo e progresso. «Professione inattiva», «Lavorazione inattiva», attesa di lavoro e assenza di legna sono stati distinti.
- Artigianato/Costruzione: impostazioni generali lette dai motori con override sparsi, senza copiare i default nelle regioni. Nuove opere, manutenzione, gruppi e singoli edifici rispondono ai valori effettivi.
- Raccolta/Caccia/Estrazione: stesse mappe e gestori territoriali; nessuna seconda fonte delle priorità lavorative. Selezione Generale elimina una sola eccezione, 0 resta esplicito.
- Coltivazione/Pesca/Allevamento: informazioni e comandi operativi esistenti; nessuna nuova competizione fittizia fra colture, specie o mandrie.
- PASS: sei gruppi di ereditarietà, persistenza e verifica DOM, regressioni mirate delle professioni/UI e integrazione salina. Report: [direttive unificate](COLLAUDO_DIRETTIVE_UNIFICATE_2026-11-24.md).

Approvazione visiva ancora in attesa dell’utente. PR #92 in bozza, nessuna promozione o merge.


## Aggiornamento — Rifiniture UI delle direttive unificate

Implementate le quattro correzioni richieste dopo `069c23a`: menu compatti con `-` per 0 e `↳` per inherit, legenda e larghezze adeguate anche nei controlli territoriali; intestazione «Sale per evaporazione»; tre sezioni edilizie con spiegazioni aderenti ai diversi ordinamenti realmente usati dal motore. Metodi e politiche restano distinguibili dalle priorità.

**PASS tecnico:** quattro gruppi UI mirati, nove finestre, dimensioni DOM 1024/480, persistenza, non duplicazione, ereditarietà, build/integrità e contratti. **Visivo in attesa:** l’utente deve verificare la resa finale. La differenza fra ordine delle nuove opere, ordine delle riparazioni e conversioni tecniche è documentata, senza modificare il comportamento.

Rapporto e identità corrente: [rifiniture direttive](COLLAUDO_UI_DIRETTIVE_RIFINITURE_2026-11-24.md). Cronologia precedente conservata; PR #92 sempre candidata in bozza, nessun merge.


## Aggiornamento — Costruzione e manutenzione indipendenti

Implementata la progettazione successiva a `4abbfbc`: `repairBuildings` separa le priorità di riparazione da quelle delle nuove opere. Migrazione una tantum delle preferenze precedenti, inclusi gli override 0; tre sezioni con gruppi annidati e danni regionali reali. Conversioni, smontaggio, ricette, usura e budget conservati.

PASS: sei gruppi nuovi, regressioni mirate di professioni/ereditarietà/UI (6+6+4 gruppi), misure DOM 1024/480, contratti, sintassi, build e integrità. Collaudo visivo all'utente, PR #92 in bozza. Identità dell'HTML e limiti: [rapporto](COLLAUDO_COSTRUZIONE_DUE_PERCORSI_2026-11-24.md).
