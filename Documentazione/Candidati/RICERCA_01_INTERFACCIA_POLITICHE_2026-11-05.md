# RICERCA-01 — Interfaccia e Politiche

Base: `candidate/ricerca01-feedback-conservazione-20261105`, commit certificato `a5c4d02bbfc6cc3ab70ac594506b191f153c217a`. Intervento sui 282 frammenti attivi; release ufficiale e candidata precedente conservate.

## Quattro modifiche

1. **Campioni per genere.** `TechnologyAttemptEngine.sampleCategories` e `takeSample`, con `ProjectCenter.sampleControl`, mostrano una sola voce per genere idoneo. Alla conferma viene selezionato il lotto fresco utilizzabile di qualità più alta; a parità, quello con più quantità libera dalle riserve; a ulteriore parità, il primo nell'ordine dei lotti. Il prelievo e i costi passano ancora da `TechnologyAttemptEngine.start` e `FoodLotEngine.sync`. Le soglie preesistenti e gli esiti ambientali sono invariati. Una categoria non più disponibile viene rifiutata, senza sostituzione implicita con un'altra. Primo evento e prove successive condividono il controllo.
2. **Eccedenze dopo la scoperta.** `foodPreservationPanel` restituisce una sezione vuota prima della prima tecnica conosciuta. Dopo mostra fresco e soli metodi conosciuti, aggiornati alla riapertura. Anche le priorità dei depositi restano nascoste fino alla relativa conoscenza.
3. **Politiche espandibili.** `showPolicies` rende indipendenti scorte, trattamenti, depositi, legna, sementi, razioni e cure. Le otto sezioni disponibili con tutte le conoscenze sono chiuse alla prima apertura ordinaria; `ui.policyGroupsOpen` ne conserva l'apertura durante la sessione, senza serializzarla nel salvataggio. Le aperture guidate mantengono l'accesso ai controlli e il collegamento alle cure apre la relativa sezione. I controlli mantengono ID, valori e gestori originali. I refresh dei depositi ricostruiscono il pannello mantenendo i gruppi aperti. Etichette e selettori affiancati, impilati sugli schermi stretti.
4. **Scoperte nei Conclusi.** `ProjectCenter.discoveryCard` usa titolo canonico quando disponibile, nome effettivo della tecnologia come alternativa, giorno di acquisizione già registrato e una breve descrizione narrativa. Eliminata la frase «Acquisizione attestata dal motore». Nessun nuovo evento, effetto o stato persistente.

## File

- `src/gioco/001-part.htmlfrag`: stile compatto dei gruppi e delle righe.
- `src/gioco/runtime/058-technologyattemptengine.jsfrag`: risoluzione deterministica del genere nel lotto reale.
- `src/gioco/runtime/168-worktutorial.jsfrag`: visibilità, raggruppamento, memoria UI e aggiornamenti Politiche.
- `src/gioco/runtime/189-eventactivationinspectorfix4.jsfrag`: apertura esplicita delle cure dal collegamento guidato.
- `src/gioco/runtime/198-projectcenter.jsfrag`: menu dei generi e schede narrative delle scoperte.
- `tools/test_interfaccia_politiche.py`: nuovo controllo rapido dedicato.
- `tools/test_cronologia_sintetica_dev.py` e `tools/test_feedback_conservazione.py`: adeguati soltanto i selettori e le aspettative alla nuova interfaccia. Queste due suite lunghe **non sono state rieseguite**.

Tutti i percorsi in questo elenco sono relativi a `ModularizzazioneFase5/`. Aggiornati anche il suo manifest e il nuovo HTML.

## Controlli realmente eseguiti

- `python ModularizzazioneFase5/tools/build.py`: compilazione dai 282 frammenti.
- `python ModularizzazioneFase5/tools/build.py --strict-release --check`: output e manifest coerenti.
- `python ModularizzazioneFase5/tools/test_integrita.py`: riproducibilità superata.
- `python ModularizzazioneFase5/tools/audit_dipendenze.py`: dieci script validati, nessun errore di sintassi JavaScript.
- `test_interfaccia_politiche.py` con Playwright/Chromium: superato, senza avanzare albe. Fixture controllate per conoscenze, lotti e riserve; verifica di generi unici, esclusione della quantità insufficiente, qualità e quantità libera, spareggio deterministico, consumo dal lotto giusto, mancata sostituzione della scelta azzerata e stato salvato. Verificati apertura indipendente e memoria dei gruppi, guida, salvataggio delle direttive legna/sementi/trattamenti e cambio priorità depositi. Verificati nomi canonici e albe 43/44/45 nelle schede delle tre scoperte; le conoscenze sono fixture UI, non nuove acquisizioni certificate in gameplay.
- Layout a 1440, 900 e 390 px: controlli leggibili e senza overflow orizzontale; ispezionata anche l'immagine a 900 px.
- Catalogo canonico: identico byte per byte alla base certificata, tutti i 91 eventi presenti. Sintassi dei tre file Python interessati e `git diff --check` superati.
- Nessun errore JavaScript nel controllo browser. Il banco consegna gli esatti byte dell'HTML all'origine HTTP locale attraverso Playwright, mantenendo il localStorage del browser.

Non eseguiti, come richiesto: simulazioni lunghe, matrici massive, suite Chromium cumulativa, regressioni complete o nuovo workflow GitHub. Il collaudo manuale esteso resta al giocatore. Nessuna certificazione aggiuntiva delle catene naturali o del recupero dei vecchi salvataggi.

## Artefatto per il collaudo manuale

`ModularizzazioneFase5/dist/MioCiv_RICERCA01_INTERFACCIA_POLITICHE_CANDIDATO_2026-11-05.html`

- Dimensione: **3.216.481 byte**.
- SHA-256: `302bc18b763995d1eda5296a5245bcb705296c5338e4e01532f0e2513e3fc4dd`.
- Manifest: `ModularizzazioneFase5/manifest.json`; i riferimenti alla baseline e alla release ufficiale restano storici e invariati.

Rispetto dei principi: nessuna anticipazione dei metodi sconosciuti, nessuna probabilità o formula divulgata, nessuna nuova conoscenza automatica, nessuna duplicazione degli effetti. Il catalogo rimane dichiarativo e invariato. Sono cambiati presentazione e selezione del campione autorizzata; durata, condizioni, risultati e consumi unitari originali restano nel motore competente. Candidata da collaudare manualmente, senza promozione o merge in `main`.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA01_INTERFACCIA_POLITICHE_CANDIDATO_2026-11-05.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA01_INTERFACCIA_POLITICHE_CANDIDATO_2026-11-05.html)
