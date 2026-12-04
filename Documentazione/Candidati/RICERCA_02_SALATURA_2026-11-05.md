# RICERCA-02 — Salatura alimentare

Base: `2f8b9507b8f8b60d3189d29d0e82478efcc0b57e`, ramo di lavoro `candidate/ricerca02-salatura`. Conservate le modifiche RICERCA-01 e gli HTML precedenti. Nessuna modifica alla release ufficiale o a `main`.

## Implementazione

- Nuove schede dichiarative `salatura-osservazione` («Il sapore che rimane», una sola osservazione) e `salatura-primo-tentativo` («I granelli sul campione», decisione rinviabile nei Progetti). Richiedono sale **solido** nelle scorte e un campione utilizzabile; nessun prerequisito di evaporazione.
- Sei ricette nella famiglia esistente `conservazione-alimenti`, con i rapporti sale/alimento richiesti. Ogni prova dura **7 albe**, come le prove alimentari ordinarie. Usa lo stesso ciclo senza lavoro artigianale aggiuntivo durante l'osservazione, come RICERCA-01.
- Tutti i sette generi sperimentabili con ogni metodo. Menu per genere e selezione deterministica del lotto migliore invariati. Preflight del campione e del sale prima del prelievo; quantità alimentare calcolata dalla regola esistente. Sale e campione consumati una sola volta all'avvio, anche per esiti scarsi. Costi reali conservati nel tentativo e mostrati nel diario.
- Matrice e penalità deterministiche della specifica; qualità inferiore a 45 produce sempre Scarso. Ambiente, metodo, campione, esito previsto e consumo sono congelati all'avvio. Indizi dipendenti da metodo, alimento, ambiente e qualità, senza formule esposte.
- Risultati esaminati tramite `conservazione-alimenti-esito`, con nuove scelte di prova accessibili dopo l'osservazione. Riutilizzata la narrazione generale con indizio dinamico per i nuovi metodi: le 24 varianti delle tecniche precedenti rimangono immutate, senza ampliare il contratto delle varianti.
- Due risultati utili alimentano la conferma `salatura`. `scoperta-salatura` è riutilizzato come acquisizione automatica attraverso `TechnologyEngine.discover`, dopo la conclusione e l'esame. La presa visione non ripete l'effetto. Il giorno di scoperta e il titolo canonico compaiono nei Progetti conclusi.
- Quattro rami indipendenti; salatura esclusa dal vecchio percorso probabilistico di `TechnologyEngine`. Nessuna probabilità delle altre tecniche modificata. Le prove delle altre tecniche rimangono accessibili dopo la salatura, e la salatura resta avviabile dopo le altre tre.
- La salatura ordinaria continua a usare `FoodLotEngine`, con i limiti preesistenti per carne e pesce, consumo del sale, riserve e direttive del giocatore. Nessuna direttiva viene cambiata dalla scoperta. Politiche espandibili e sezioni inizialmente chiuse conservate.

## Filiera materiale

Verifica statica: `SalineDepositEngine` distingue salgemma, croste e salamoia; `CivEngine` trasferisce nelle scorte soltanto il sale estratto da depositi non salmastri, sottraendolo dal deposito. `SaltEvaporationEngine.reserve` produce sale nelle scorte dalle prove successive all'apprendimento del procedimento, con lavoro e materiali reali.

Corretto un collegamento dichiarativo mancante: `sale-residuo-prove` non richiede più che il procedimento sia sconosciuto. Prima, dopo l'apprendimento, la scheda ripetibile non poteva più avviare prove produttive. Restano le condizioni di prova precedente conclusa, assenza di prova attiva ed evento iniziale completato. Non sono cambiati costi, rese o tempi dell'evaporazione. Non sono stati convertiti retroattivamente i vecchi residui in risorse.

La prova in acqua salata consuma il sale delle scorte; non usa direttamente un deposito di acqua salmastra e non introduce consumi d'acqua. Evaporazione e salatura non concedono reciprocamente conoscenza.

## Sorgenti modificati

In `ModularizzazioneFase5/src/`:

- `02-script.htmlpart` e `atlante/019-part.jsfrag`: catalogo canonico e fallback editoriale. Canonico **93 eventi**: nessuno dei 91 ID precedenti eliminato; modificati soltanto esito alimentare, ripetizione dell'evaporazione e scoperta della salatura; aggiunte due schede. Il fallback conserva il proprio perimetro precedente con le due aggiunte.
- `gioco/runtime/055-technologyengine.jsfrag`: esclusione della salatura dalle sperimentazioni probabilistiche storiche.
- `gioco/runtime/058-technologyattemptengine.jsfrag`: ricette, selezione/preflight, consumo, matrice, indizi e quarto ramo.
- `gioco/runtime/133-unifiedconditionbridge511.jsfrag` e `atlante/runtime/030-unifiedconditionbridge511.jsfrag`: requisito dichiarativo di disponibilità materiale.
- `atlante/runtime/041-attempt_technology_registry.jsfrag`: sei metodi riconosciuti dall'editor.
- `gioco/runtime/163-eventlab.jsfrag`: collegamento dell'evento canonico alla scoperta e guardia del consolidamento.
- `gioco/runtime/198-projectcenter.jsfrag`: nomi, costi effettivi e resoconto narrativo della nuova scoperta.

Nessuna nuova interfaccia, risorsa o migrazione. Nessuna modifica ai modelli ordinari di deterioramento, demografia, coorti o lavoro.

## Controlli realmente eseguiti

1. `node ModularizzazioneFase5/tools/test_salatura_mirato.cjs`: pochi casi isolati sui motori reali. Esiti favorevoli/sfavorevoli, categorie ammesse, sale insufficiente, alimento mancante, riserve, avvio duplicato, risultato non esaminato, due prove utili e completamento idempotente, qualità bassa, serializzazione, evaporazione con consumo reale e avvio della quarta tecnica dopo le altre tre.
2. `test_salatura_popup.py`: banco Chromium breve con risorse controllate e catalogo completo installato. Osservazione e scelta, primo tentativo, caricamento attivo, due completamenti mediante `stepRegion`, entrambi gli esami canonici, scoperta automatica all'alba controllata 26, assenza di scelta di consolidamento, unica occorrenza, presa visione senza addebiti, Progetti, salvataggio/normalizzazione e tecnica persistente. Verificato un trattamento ordinario di carne con consumo di 0,1 sale per unità, senza ampliare le categorie ammesse. Nessun errore JavaScript sul banco conclusivo.
3. Sintassi Node dei frammenti runtime modificati e `git diff --check` superati. Confronto statico degli ID canonici: 91 conservati, 2 aggiunti. Risolti durante lo sviluppo due errori di contratto del catalogo: limite delle varianti rispettato e registro metodi Atlante aggiornato.
4. Compilazione finale dai **282 frammenti** e `build.py --strict-release --check`: superati, manifest coerente. Una verifica iniziale di sintassi dei dieci script compilati è stata eseguita durante lo sviluppo; non è una certificazione del gameplay.

Il banco Chromium **non è una partita naturale**: le scorte sono fixture e il tempo viene spostato alle scadenze delle sole prove, senza eseguire albe economiche. Non falsifica risultati, conferme o acquisizioni; usa le scelte e il dispatcher originali, con condizioni e calendario controllati. La revisione è autentica nel banco browser; la prova isolata Node imposta esplicitamente il campo di revisione per separare i due test.

Non eseguiti: simulazioni lunghe, matrici massive browser, suite cumulative, collaudo completo di tutti gli eventi, nuove pipeline GitHub o recupero di vecchi salvataggi. Restano al collaudo manuale la comparsa durante una partita ordinaria, la filiera estrattiva completa in gioco, ogni combinazione alimentare/ambientale e la resa delle politiche su più albe. Le suite storiche basate su 91 eventi e otto metodi non sono state estese né dichiarate superate in questa sessione.

## Consegna

HTML: `ModularizzazioneFase5/dist/MioCiv_RICERCA02_SALATURA_CANDIDATO_2026-11-05.html`.

Dimensione: **3.238.038 byte**. SHA-256: `0cdcd4cced8cdb77ae26b71aae8be5dabb7a48ebc48399a40de27b80f21e81ae`.

Manifest candidato: `ModularizzazioneFase5/manifest.json`, con base e conteggio 93. Manifest ufficiale e HTML storici invariati. Principi rispettati: osservazione prima delle ipotesi, nessuna anticipazione della conoscenza, effetti unici nei motori competenti, dati Atlante dichiarativi e nessuna scorciatoia probabilistica. Versione candidata destinata al collaudo manuale, non release definitiva.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_SALATURA_CANDIDATO_2026-11-05.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_SALATURA_CANDIDATO_2026-11-05.html)
