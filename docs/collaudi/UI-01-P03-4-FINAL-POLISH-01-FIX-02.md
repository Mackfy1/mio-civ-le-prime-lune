# P03.4 FINAL-POLISH-01 FIX-02

Correzioni approvate dal giocatore. Base FIX-01 9501dcfba5c76267cd1f8318ecf4b5c6e2ddaf25, gate precedenti 43 VM / 118 Chromium e L4 39/39 PASS. Nuova candidata solo per verifica manuale, non certificata.

- FIX-02.01: disponibilità abitativa, eccedenze e carenze locali, capacità disponibile rispetto alla massima.
- FIX-02.02: protezione degli abitanti e conservazione delle scorte distinte; nota diagnostica tecnica.
- FIX-02.03: lavori ultima alba compatti; conversioni non pertinenti nascoste solo nella vista ordinaria.
- FIX-02.04: tabella storica solo in Vista tecnica; grafici invariati.
- FIX-02.05: rimossa frase introduttiva del catalogo.
- FIX-02.06: raggruppamento delle ricette con gli stessi valori canonici, distinzione delle varianti e dei dati mancanti.
- FIX-02.07: Come abbiamo imparato; testo naturale e collegamenti canonici.
- FIX-02.08: Tipo di struttura, Strutture presenti, Capacità massima nella presentazione.

Soli due frammenti di presentazione modificati. HTML derivato dall'artefatto FIX-01 con sostituzione univoca dei due frammenti, serializzati come in tools/build.py; hash base verificato, sostituzioni inverse riproducono esattamente il precedente HTML. Nuovo SHA-256 c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2, 3805270 byte. Controllo sintattico frammento PASS. Non eseguiti build canonico in ambiente locale, test browser/VM o gate remoti, come richiesto dal giocatore; precedenti test testuali possono richiedere allineamento prima della futura certificazione. Nessuna modifica a workflow, test, motori o main. Verifica visiva ancora necessaria.

## Accettazione e preparazione alla certificazione — 3 dicembre 2026

Il giocatore ha approvato il collaudo dopo le ultime modifiche (FIX-02). Si allineano soltanto le aspettative testuali e i selettori delle due prove P03.4 esistenti, preservando la verifica di zero/dato mancante, conversioni in vista tecnica, grafici e tabella tecnica, e tutti i differenziali operativi. Impronte TEST-01 aggiornate. Nessun nuovo cambiamento al prodotto rispetto al commit FIX-02 `8c7fa2a5f6d09780728140df70b700b7be6d79ec`; HTML e manifest invariati. Build canonica, cumulativa e L4 da verificare sul commit di certificazione; nessun PASS anticipato. P03.5 e main restano esclusi fino al gate.

## Consolidamento certificato — 3 dicembre 2026

Le dichiarazioni di anteprima e gate pendenti sopra sono checkpoint storici. FIX-02 è accettata dal giocatore e P03.4 è chiusa sul candidato. Commit del prodotto `8c7fa2a5f6d09780728140df70b700b7be6d79ec`, commit certificato `04adce7c0838a2922d5053ee9eab8e8da94c5627`.

| Gate | Risultato verificato direttamente nei log GitHub |
|---|---|
| [Cumulativa UI-01 #53](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162) | SUCCESS, job 143874387877, P03.4 43/43 VM e 118/118 Chromium; zero page errors |
| [L4 #254](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225) | SUCCESS, job 143874388200, 39/39 risultati distinti PASS, 1375,056 s netti; profilo full, esclusioni adattive non autorizzate |
| Build canonica e integrità | 284 parti, 3805270 byte, SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; stessa candidata approvata |
| Differenziale | Live/raw integrale, nessuna proiezione aggiuntiva; raw finale 527340 byte su entrambe le versioni, RNG 8325565 / 2 estrazioni |
| Manuale | Accettazione delle ultime modifiche dichiarata dal giocatore; non implica riproduzione manuale separata di ogni scenario storico |

Le prove aggiornate confermano anche categorie vuote/mancanti, conversioni non pertinenti in vista tecnica e grafici ordinari con tabella riservata alla vista tecnica. Nessuna nuova prova locale eseguita durante il consolidamento documentale. Avvisi di deprecazione Node.js non bloccanti; PERF-02 cronologia 862,484/900 s, nessuna modifica al timeout. Nessuna modifica runtime o main. P03.5 avviata, non certificata nel complesso; [matrice](UI-01-P03-5.md).
