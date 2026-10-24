# Pilota tecnologico — Cucitura delle pelli

**Stato: prototipo dichiarativo e simulatore isolato. NON attivo nel Gioco e NON nel catalogo eventi importabile dall'Atlante.**

## Principi riutilizzabili
- Le conoscenze iniziali `pelli` e `macellazione` sono prerequisiti culturali, non punti esperienza da ricercare.
- Quattro fasi logiche: opportunità ambientale / esperienza facoltativa / tentativo non garantito / adozione facoltativa.
- Eventi osservativi indipendenti: caccia, artigianato, osservazione. Il tentativo richiede evidenza sufficiente, **non uno specifico evento precedente**. Anche la normale pratica può in futuro contribuire senza finestra narrativa.
- Le risposte conservative non penalizzano artificialmente il giocatore né impediscono per sempre la tecnologia.
- Scoperta e adozione sono stati diversi: una conoscenza può essere nota e non applicata.
- Stati futuri di trasmissione, oblio e riscoperta sono riservati nello schema, **ma non sono ancora simulati**.
- Nessuna modifica numerica a salute, freddo, risorse, lavoro, mortalità o equipaggiamento prima dell'identificazione di contratti reali e del test anti-doppio effetto.

## Quattro scenari verificati dal test puro
1. **Presto:** due osservazioni utili, tentativo riuscito, adozione.
2. **Tardi:** prima un'osservazione ignorata, poi due riscontri utili, tentativo riuscito, adozione.
3. **Mai:** osservazioni ignorate e attività normale; nessuna scoperta né adozione.
4. **Conosciuta ma non adottata:** prova riuscita, decisione di rinviare l'adozione.

**Limite dei test:** `test_pilota_cucitura_pelli.mjs` testa la macchina a stati isolata, non quattro partite reali e non le distribuzioni probabilistiche del loop di gioco. Le variabili `success` sono iniettate dal test e non costituiscono una probabilità stabilita o un risultato del motore. I trigger contestuali dei quattro eventi sono bozze narrative, non condizioni certificate. La presenza degli eventi nel Gioco richiede un'estensione dichiarativa validata del Registro, un persistente stato della tecnologia e il collegamento di ciascun evento al motore senza duplicare conseguenze.

## Passi per la vera integrazione
1. Censire nel Gioco parametri verificabili per lavorazione pelli, pratiche di Artigianato, freddo e protezione (senza introdurre risorse implicite).
2. Esporre contratto di sola lettura per eleggibilità e operazione `technology.experience`/tentativo/adozione tramite registro, con effetto unico nel Gioco.
3. Persistenza/migrazione del profilo tecnologico e certificazione export/import del progetto Atlante; l'HTML e il JSON restano autoritativi rispettivamente per codice e dati.
4. Test browser del ciclo completo, incluse 4 simulazioni di partita, duplicazioni, salvataggi e riapertura.
