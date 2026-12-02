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

## 6. Consolidamento vincolante — Q01.1–Q01.8 approvate il 2 dicembre 2026

P03.2A è certificata: [rapporto finale](../../Documentazione/Candidati/UI01_P03_2A_CERTIFICAZIONE_2026-12-02.md), codice `c5180af840fb21b23fa273379b8a6ddc3078cb3d`, [cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46870392205) e [L4 39/39 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46870392307). Le otto decisioni approvate sono registrate in [UI-01.md](UI-01.md#q01--risoluzione-attuativa-p032b-2-dicembre-2026). Prevalgono sulle proposte condizionali delle sezioni 2, 3 e 5. P03.2B autorizzata; Q02 e interfaccia P03.4 non avviate.

### 6.1 Contabilità corrente e convenzione dello smontaggio

Un lotto permanente completato equivale a una struttura a partire dall'adozione del contratto. Fonte: completamento reale in EquipmentEngine.craft, variabili lots e increase; non il registro giornaliero soggetto a scadenza, non il delta netto di capacità. Conservare stato compatto versionato per regione e famiglia, indipendente dalle osservazioni statistiche, senza duplicare capacità effettiva o danno canonici. Numero intero di strutture contabili, capacità nominale residua, copertura e residuo di smontaggio sono quantità distinte. Tecniche con capacità diverse possono coesistere senza che la somma delle capacità diventi un numero di edifici.

**Precisazione tecnica per l'implementazione (non ulteriore regola di gioco):** usare una convenzione proporzionale di smontaggio sul patrimonio aggregato noto, coerente con Q01.3/Q01.5 e con l'attuale rimozione proporzionale di danni e recuperi. Una possibile rappresentazione compatta è E = unità costruttive equivalenti residue (intero per patrimonio non parzialmente smontato; frazione altrimenti) e N = capacità nominale residua. Il numero intero di strutture superstiti è ceil(E), con gestione documentata degli errori floating-point presso gli interi e senza cancellare residui reali positivi. E non è una capacità abitativa o un numero frazionario da mostrare come edifici; equivale a un conteggio intero più residuo di smontaggio persistente. All'inizio di una costruzione completata aggiungere lots a E e increase a N, senza perdere il residuo precedente. Usura, riparazione e conversione attuale non modificano E o N della famiglia.

Per uno smontaggio realmente eseguito con capacità effettiva C immediatamente prima dell'operazione e quantità effettiva R rimossa (C>0, 0<R<=C), f=R/C; ridurre E e N del fattore (1-f). Il numero diminuisce al superamento delle unità complete, mentre N diminuisce progressivamente; non usare il rapporto C/capacityLot corrente. C e R devono provenire dal produttore nativo; non ricalcolare lavoro o recuperi. La formula è una convenzione contabile aggregata di allocazione delle rimozioni, non una deduzione del danno di singoli edifici. Se si usa un'altra rappresentazione interna, dimostrare risultati equivalenti e motivarla. Nessuna rimozione se non c'è R positiva. Uno smontaggio realmente integrale (f=1, verificata rimozione di tutto il patrimonio secondo l'operazione canonica e assenza di residui non rimossi) azzera E/N; semplice C=0 da usura o DEV non prova rimozione. In caso di dati incompatibili o copertura non certa non inventare unità rimosse. Non introdurre demolizioni o modificare la capacità canonica per far coincidere il contatore.

Esempi di collaudo, non ricette nuove:
- 10 ripari nominali da 4, C=40, R=7: E=8,25, numero=9, N=33; 1 unità rimossa, residuo in smontaggio. R ulteriore 1 senza altre operazioni: E=8, numero=8, N=32.
- 2 ripari nominali da 4, C=6 dopo usura, R=3: E=1, numero=1, N=4. Usare la frazione del patrimonio attuale, non i 4 posti nuovi come divisore di C.
- Dopo il primo esempio, nuova costruzione reale da 4: E=9,25, numero=10, N=37. Usura o riparazione successive lasciano E/N immutati.
- A parità di condizioni e senza operazioni intermedie, rimozioni in più albe equivalgono a una rimozione della stessa capacità complessiva; verificare boundary, precisione, salvataggio, ripresa, usura/riparazione e costruzione intermedie. Non arrotondare E a ogni alba.
- Per famiglie con ricette nominali eterogenee, N ed E rimangono aggregati; la rimozione proporzionale è una convenzione contabile, non selezione di un edificio o ricetta specifica. Non dedurre numeri esatti per tecnica da distribuzioni frazionarie.

### 6.2 Inizializzazione, copertura, tecniche, DEV e territorialità

Nuovo stato/insediamento realmente vergine: zero certo, non ottenuto da una normalizzazione indiscriminata dei legacy. Salvataggi precedenti senza inventario: missing per quantità non dimostrabili anche se la capacità attuale è nulla per cause ignote. Le nuove costruzioni sono osservate e tracciate, ma non rendono automaticamente completo il totale misto; nessun conteggio superstite della parte nuova se uno smontaggio non ne identifica la provenienza. Rimozione integrale accertata può ristabilire copertura. Versioni sconosciute non mutate. Manipolazioni artificiali DEV senza provenienza invalidano la copertura pertinente, mai generano lotti; replay nativi DEV registrano gli stessi produttori reali. Individuare percorsi di inizializzazione/import/migrazione e tutte le mutazioni rilevanti prima del writer.

Per tecnica: mantenere numero soltanto dove provato dalla provenienza e dalla convenzione approvata; dopo conversioni parziali o allocazione ignota, esporre conteggio non determinabile e capacità canonica. Il numero totale della famiglia non cambia per conversione. Non inferire unità intere dalla capacità a zero di una tecnica per deterioramento. Non contare due volte famiglia e dettaglio tecnico. Escludere ripari temporanei e sottocapacità di specializzazione. Visibilità E05/B10: conoscenze pertinenti e solo territori abitati nella vista ordinaria, patrimonio disabitato interno conservato; nessun nuovo controllo individuale, nessun accesso spoiler. Totali del numero solo con copertura esplicita; non sommare ignoti come zero, non sommare capacità incompatibili.

### 6.3 Persistenza e storico

Registro corrente permanente, compatto, sul candidato nella stessa transazione SAVE-01. I lettori sono puri; preview non scrivono. Nessun salvataggio parallelo, nuova chiave IndexedDB, replay del tick al retry o clonazione integrale aggiuntiva. Non ricostruire il patrimonio leggendo i lotti recenti di P03.2A. Registrare lo storico del numero aggregato e della copertura alla fase finale autorizzata dell'alba, con scope territoriale e visibilità, riusando la struttura OBS e la finestra 360; non estendere senza necessità i payload e non memorizzare una copia dell'inventario completo per giorno. Usare source/phase/version e unità dichiarate, distinguere stato da flusso. Garantire per i territori abbandonati persistenza operativa oltre 360 anche senza nuove righe statistiche. Non cancellare dati fondamentali.

### 6.4 Collaudo e accettazione P03.2B

Attuare INF-C01–INF-C14 per il perimetro fisico, mantenendo tutti i test P03.2A (29 VM/57 browser) e precedenti. Ulteriori asserzioni: inizializzazione nuova vs legacy, più lotti e ricette diverse, E/N/count conservativi, smontaggio progressivo omogeneo e dopo usura, residui attraverso reload/retry e nuove costruzioni, integrale accertato vs capacità zero, conversione mista senza nuovi edifici e copertura per tecnica, nessun doppio conteggio, emergency esclusa, DEV reale/artificiale, migrazione e rioccupazione, 360/361/818 con patrimonio permanente. Differenziale contro P03.2A a identico stato e RNG attraverso reload, sola proiezione esplicita dei nuovi campi contabili autorizzati, nessuna modifica a capacità/danni/lavoro/materiali/recuperi/tecnologie o ai campi preesistenti di P03.2A. Non escludere social/feed. Il debito storico B/C è chiuso nel replay controllato pubblicato da Codex; non ripeterlo inutilmente e non dichiarare equivalenza tra estrazioni differenti. Misure byte, costo e crescita a lungo termine; no nuovi timeout, esclusioni o asserzioni attenuate.

Build strict, manifest coerente, HTML `ModularizzazioneFase5/dist/MioCiv_UI01_P03_2B_CANDIDATO.html`, registro TEST-01 e workflow cumulativa/L4 obbligatori, commit atomico sul solo candidate/ui-01 con [cert-full]. Codex incaricato di implementare soltanto P03.2B, non Q02 o UI futura. Se l'implementazione richiedesse una nuova regola operativa o emergesse un'incompatibilità con le meccaniche approvate, esplicitare il blocco e non alterare il motore per soddisfare un contatore. Non dichiarare PASS prima di collaudi effettivi. Stato attuale: specifica approvata, nessuna modifica runtime.

## 7. Gate conclusivo P03.2

**P03.2B — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime pubblicato `1880f01d087bdf1a0b3e347f570b80a1dc2f5681`, certificato su FIX-01 `0e7b1fa45b50f4df59b9db3fda0fe79b39a6f74d`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530506), [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530564), entrambi tentativo 1; P03.2B 38 VM/67 browser, P03.2A 29/57 e precedenti superati. L4 1131,909 s netti; cronologia 707,145 s entro 900 s, SAVE-01 DEV 10,015 s PASS. HTML 3735933 byte SHA-256 `2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5` invariato in FIX-01. Registro permanente infrastructureInventory v1, storico 360 albe; fixture 818: 360 righe 110902 byte, patrimonio immutato count 10; differenziale browser alba 16 +1165 byte (383093→384258), solo campi B autorizzati proiettati. FIX-01 ha corretto il confronto storico P02.4C e rafforzato la verifica staging DEV, senza modifiche runtime o timeout. Q01.1–8 implementate e gate superati nei perimetri collaudati; P03.2 conclusa su candidata, non certificazione globale UI-01 né promozione main. Prossimo P03.3: definizione attuativa Q02, da approvare prima di modificare default o bilanciamento.
