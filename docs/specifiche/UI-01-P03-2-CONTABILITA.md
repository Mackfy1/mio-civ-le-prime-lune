# UI-01 P03.2 — Contratto attuativo della contabilità aggregata

2 dicembre 2026. Base audit `d0bc7a363553b04482adda1f8e22f4fd11cd58de`; P02.6 certificata. Documento di preparazione, non runtime implementato. Q01 approvata nel principio di conteggio fisico aggregato; questa specifica distingue la parte direttamente implementabile dai dettagli fisici ancora da approvare. Nessuna modifica a formule, ricette, lavoro, usura, capacità, conversioni, recuperi o SAVE-01.

## 1. Modello: separare quantità non equivalenti

Fonte unica per famiglia e tecnica canonica (ripari, abitazioni, consolidate, specializzate, stoccaggio, contenimento; produttive soltanto ove la funzione esista). Non aggiungere categorie future visibili. housing/storage/containment sono dettagli per tecnica, non patrimonio aggiuntivo al totale già aggregato. Specializzazione grano è sottocapacità, non struttura ulteriore. Ripari d'emergenza: capacità temporanea nella fonte 075, esclusi dal numero permanente; esporre in protezione/attività soltanto come dati pertinenti.

| Grandezza | Natura | Fonte |
|---|---|---|
| Lotti completati | Flusso intero, per ricetta/tecnica | 052:295, produttore effettivo |
| Capacità effettiva | Stato, unità della funzione | c.infrastructure e c.infrastructureByTechnique, 046 sync |
| Danno registrato | Stato distinto, stessa capacità | c.infrastructureDamage |
| Capacità nominale documentata | Stato, solo se provenienza e compatibilità certe | Somma delle capacità iniziali dei lotti realmente tracciati, meno rimozioni nominali accertate; non ricetta corrente retroattiva |
| Numero fisico esistente | Stato intero con copertura | Solo a partire da unità fisiche definite e operazioni che ne provino il numero |
| Utilizzo effettivo | Stato/flusso secondo funzione | Produttore canonico, altrimenti mancante |
| Lavoro/materiali | Flussi distinti | Consumi effettivi nei produttori, non costi teorici |

Copertura: measured, missing, unsupported, hidden, not_applicable coerenti con OBS, expired per serie storiche. Un subtotale di lotti conosciuti non è numero di edifici esistenti. Se parte del patrimonio ha quantità ignota, il totale esatto è mancante; non sommare ignoti come zero. Tecnica conosciuta senza strutture consultabile, non mostrare tecniche non conosciute. Totali ordinari solo regioni abitate; aggregare per grandezze omogenee, mai posti abitativi + volume di deposito.

## 2. Contratto fisico Q01 — proposta conservativa

**Decisione attuativa da approvare:** definire un lotto permanente completato come una unità costruttiva aggregata, con capacità nominale della ricetta al completamento. Questo è un significato aggiuntivo del lotto, non una deduzione dai vecchi salvataggi. Se ogni lotto non deve rappresentare una struttura, mantenere distinti i due concetti e definire una fonte fisica esplicita. Per non cambiare le regole di smontaggio e conversione attuali, raccomandazione: numero esatto soltanto quando identificabile, dato mancante/parziale negli altri casi. Non si introduce una simulazione individuale. Non si modifica A09: il grafico di numero strutture usa conteggi provati e lacune dichiarate, non lotti spacciati per edifici.

| Operazione | Numero esistente (dopo approvazione unità/lotto) | Altri valori |
|---|---|---|
| Nuovo campo, inizializzazione certa | 0 | capacità 0 |
| Lotti permanenti realmente completati | + N se baseline certa; altrimenti patrimonio complessivo ancora ignoto | + capacità reale, flusso N registrato |
| Lavoro incompleto | invariato | progresso e consumi |
| Usura, anche fino a capacità nulla | invariato | diminuisce capacità, cresce danno |
| Riparazione | invariato | capacità ripristinata e spesa |
| Conversione interna a stessa famiglia | totale famiglia invariato se non distruzione; per tecnica esatto solo se operazione prova unità intere, altrimenti mancante | trasferimento della capacità effettiva |
| Smontaggio parziale in capacità | mancante se numero rimosso non identificabile | diminuiscono capacità e danno secondo motore; recupero reale |
| Rimozione integrale esplicitamente accertata di tutto il patrimonio della famiglia | 0 | nessun danno residuo o struttura superstite, non semplice capacità 0 per usura |
| Abbandono/rioccupazione | conservato, non dedotto da pop | visibilità e deterioramento canonici |
| Legacy positivo senza conteggio | mancante | capacità e danni conservati |
| DEV altera capacità direttamente | mancante salvo tracciamento di costruzioni reali | nessuna invenzione di eventi reali |

Esempio non canonico: 2 lotti ripari da 4 posti, dopo usura 6 posti. Smontaggio di 3 posti: non è noto se una struttura sia interamente rimossa o entrambe parzialmente interessate. Non scrivere 1 o 1,25 edifici. Se si desidera il numero esatto anche dopo smontaggio/conversione frazionari, serve una regola di assegnazione/rimozione di unità fisiche (anche aggregata per coorti), con impatto da analizzare e approvare; non è inclusa in questa proposta. Non usare Math.round/ceil/floor(capacity/capacityLot) per inventario.

## 3. Implementazione separata in P03.2

**P03.2A — base certa, implementabile senza decisioni di bilanciamento:** acquisire il numero intero di lotti completati e la capacità alla fonte, classificati per famiglia/tecnica; riusare observations.protectionStock e il contratto OBS, aggiungere campi minimi opzionali e versionati, non un nuovo diario illimitato. I writer si agganciano all'esecuzione effettiva di craft (non preview) e alla fonte comune anche per replay DEV nativi. Storico recente entro 360 albe, separato dal patrimonio corrente. Lettori puri, esplicitare non misurato prima dell'adozione; nessun completamento ricostruito dal delta di capacità. Contabilità materiale e lavoro: riutilizzare i consuntivi effettivi, acquisire eventuali campi mancanti al produttore, distinguere costruzione, conversione, riparazione, smontaggio, recupero. Non sommare due volte spese già incluse nei totali di craft. Q01 fisico non certificato in 2A.

**P03.2B — patrimonio fisico:** dopo approvazione della semantica precedente, un registro compatto e versionato per regione e famiglia, con conteggio aggregato e copertura, dettagli per tecnica soltanto quando dimostrati. Nome e schema fisico esatti da fissare nell'implementazione dopo misura dei salvataggi e verifica dei versionamenti. Evitare duplicazione di capacità correnti; nessun array per edificio o storico permanente di ogni lotto. Usura e riparazione non richiedono scritture del numero; conversione/rimozione operano soltanto sul candidato autorizzato nel punto di effettiva esecuzione. Riconciliare lettori, normalizzazione, nuova partita e DEV. Una versione sconosciuta resta intatta. Nessuna migrazione di capacità legacy in inventario inventato.

Non introdurre writer nel render, nel router, nei lettori o nelle preview; nessun salvataggio aggiuntivo, nessuna nuova chiave IndexedDB, stesso commit autorizzato e retry della stessa candidata. Il patrimonio corrente non scade dopo 360 albe; solo le osservazioni giornaliere seguono la retention P02. Preservare dati operativi esistenti e fatti fondamentali.

## 4. Piano delle prove P03.2

| ID | Scenario e asserzione obbligatoria |
|---|---|
| INF-C01 | Nuova partita senza patrimonio, legacy senza evidenza, versione futura: zero/missing/unsupported distinti; letture pure. |
| INF-C02 | Lavoro insufficiente e scorte nulle: nessun lotto completato; consumo e avanzamento effettivi coerenti. |
| INF-C03 | Progresso precedente e più lotti in un'alba, ricetta modificata, tecniche con capacità diverse: numero di lotti nel produttore e capacità reale riconciliati. |
| INF-C04 | Usura ripari/abitazioni/depositi/contenimento, abitato e abbandonato: contatore non diminuisce per usura. |
| INF-C05 | Riparazione parziale o totale: capacità e materiali/lavoro reali, nessun nuovo lotto. |
| INF-C06 | Conversioni frazionarie e intere, specializzazione grano: nessun doppio conteggio, copertura corretta. |
| INF-C07 | Smontaggio frazionario e completo, recuperi e lavoro: nessuna deduzione fisica arbitraria, assenza certa solo se provata. |
| INF-C08 | Migrazione totale e rioccupazione, due territori: patrimonio conservato, nessuna esposizione in gestione ordinaria dei non abitati. |
| INF-C09 | Ripari provvisori e scadenza: non contaminano opere permanenti. |
| INF-C10 | Preview, lettura, DEV nativo e artificiale: non scrivere durante consultazione; classificazione corretta dell'evidenza. |
| INF-C11 | Salvataggio nativo, reload, fallimento commit e retry: nessuna duplicazione, stesso candidato staged, rollback esatto. |
| INF-C12 | Differenziale contro P02.6 con identico stato e sequenza casuale, esclusi soltanto nuovi campi contabili autorizzati; identità completa del resto, compreso social/feed. |
| INF-C13 | Finestra 359/360/361 e lunga 818, persistenza patrimonio e dati fondamentali, misura byte e tempi. |
| INF-C14 | Canonici, UI-01 cumulativa, TEST-01 impronte e [cert-full], nessuna esclusione, timeout invariati. |

Primo gate locale: VM isolati con dipendenze canoniche, test produttori e lettori, differenziale, build stretta e verifica manifest. Browser nativo e L4 su GitHub prima di dichiarare PASS. Misurare stato iniziale, delta per alba e limite 360, evitare copie o scansioni integrali in ogni tick. Includere al prossimo replay pertinente il debito diagnostico P02: sequenza pseudocasuale riproducibile anche attraverso reload; non modificare SacredContext20 e non escludere social/feed. Eventuale Q02 successiva deve confrontare l'effetto reale del nuovo default, rispettare zero esplicito e legacy, mantenere regole precedenti. P03.3–P03.5 e A09 finale restano da realizzare.

## 5. Stato

Specifiche e matrice preparate; nessun test eseguito per P03.2. P03.2A pronta per implementazione osservativa, P03.2B richiede definizione operativa della semantica fisica proposta. Non dichiarare Q01 risolta né P03 certificata. Candidata di gioco invariata, main protetto.
