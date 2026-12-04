# UI-01 P04.3 — FINAL-POLISH-01

3 dicembre 2026 · base `87c372cdc898d6665170f0b72959616a55985a7e`, ramo `candidate/ui-01`. Tutte le 22 rifiniture implementate; candidata **non certificata**, da sottoporre all’approvazione finale del giocatore. Nessun [cert-full], nessun monitoraggio Actions, nessun P04.4.

## Mappatura delle 22 migliorie

| ID | Realizzazione |
|---|---|
| AL.01 | Un’unica barra composta proporzionale alle categorie del prelievo osservato. |
| AL.02 | Legenda categoria/quantità/percentuale con palette fissa per chiave alimentare, indipendente dalle carenze. |
| AL.03 | Barra orizzontale e legenda a griglia adattiva, senza una barra separata per ogni categoria. |
| AL.04 | Eliminata la frase sul procedimento del prelievo; titolo «Composizione dei pasti». |
| AL.05 | Titolo «Disponibilità del cibo». |
| AL.06 | Mostrati riduzione volontaria, razione non soddisfatta e riserva limitante soltanto quando osservati; eliminate le frasi positive/negative ridondanti. Dettagli su riserve/semi conservati. |
| SA.01 | Con conteggio corrente zero confermato in tutti i campi, «Non ci sono ferite da curare». |
| SA.02 | «Non necessaria» solo con cura richiesta e trattamento entrambi zero e copertura completa. |
| SA.03 | «Le cure del popolo», «Rimedi usati per le cure quotidiane», «Rimedi disponibili», «L’ultima alba». |
| SA.04 | Spiegazioni del conteggio delle ferite e della guarigione naturale in due approfondimenti chiusi. |
| SA.05 | Una frase per assenza accertata di guarigioni e decessi per ferite nell’ultima alba, invece delle tre righe di guarigioni zero; indicatori principali conservati. |
| PR.01 | Etichette approvate per posti, ripari improvvisati, necessità di indumenti e legna; riferimento temporale preservato in etichette/contesto. Il bisogno di riparo osservato rimane distinto dai posti permanenti mancanti. |
| PR.02 | Infrastrutture e Manutenzione affiancate, responsivamente, con pittogramma casa del catalogo condiviso. |
| PR.03 | «Non necessari» solo se capacità, ripari costruiti e fabbisogno residuo del record temporaneo sono tutti zero; dati mancanti/parziali restano ignoti. |
| PR.04 | Informazioni secondarie sulla protezione e cottura negli approfondimenti; riepilogo e carenze locali preservati. |
| AR.01 | Riepilogo collegato al percorso effettivo `professionInternalControls('artigianato', regione)`, usato da showUnifiedDirective. |
| AR.02 | Dopo i selettori Attrezzature/Indumenti, riepilogo compatto «Indumenti e protezione»: abitanti correnti, copertura e carenza osservate nell’ultima alba. |
| AR.03 | «Approfondisci: Protezione e ripari» usa dispatch e NavigationRouter originali, territorio esplicito e ritorno alle direttive con dettaglio aperto. |
| AR.04 | Rimosso il kicker duplicato solo nella rotta `directive:artigianato`. |
| AR.05 | Icona lavoro canonica nell’intestazione, icona indumenti nel riepilogo. |
| AR.06 | Compattazione CSS circoscritta a `[data-unified-directive="artigianato"]`. Altre direttive e DEV non estesi. |
| AR.07 | Pulsante Conferma con larghezza automatica, circoscritta alla stessa schermata Artigianato. |

## Invarianti

Composizione riconciliata con withdrawn tramite il reader originale. Nessuna percentuale con prelievo nullo o mancante; copertura parziale esplicita. Quantità, formule, coefficienti, priorità e meccaniche non cambiano. Gli zero sintetici dei test sono dichiarazioni della fixture, non preparazioni o interventi sul gameplay.

«Non ci sono ferite» descrive lo stato corrente e non equivale a salute perfetta; «Non necessaria» non è dedotto dalla sola assenza di ferite. Ripari permanenti, temporanei e copertura osservata rimangono separati, con capacità locali non compensabili. R2 nel percorso attivo ora mostra il riepilogo canonico con missing esplicito, non un duplicato della schermata Protezione. Il precedente helper coldStatus rimane disponibile per il vecchio percorso senza nuove inferenze termiche.

Nessun motore, registro osservativo, salvataggio, RNG, catalogo o layout DEV modificato. Il vecchio HTML P04.3, P04.2 certificata, manifest ufficiale e payload iniziale dei 99 eventi sono preservati byte per byte.

## File

- `ModularizzazioneFase5/src/gioco/runtime/188c-communityview.jsfrag`: barra/legenda, testi, stati vuoti verificati, collegamenti e riepilogo di sola lettura craftProtection.
- `ModularizzazioneFase5/src/gioco/runtime/176-tech_pie_colors.jsfrag`: una sola integrazione nel ramo Artigianato di professionInternalControls.
- `ModularizzazioneFase5/src/gioco/runtime/174-livestockacquisitiond.jsfrag`: icona e soppressione del kicker duplicato limitate alla rotta Artigianato.
- `ModularizzazioneFase5/src/gioco/001-part.htmlfrag`: stili della composizione, collegamenti e sola direttiva Artigianato.
- Due test P04.2/P04.3 esistenti estesi, manifest candidato, HTML autonomo, due impronte/evidenze TEST-01, stato progetto e questo rapporto. Nessuna modifica ai workflow/gate.

## Controlli effettivamente eseguiti

- VM: **17 gruppi P04.2 + 26 P04.3 + 11 FINAL-POLISH-01 = 54 PASS**. Conservati tutti i controlli funzionali precedenti; adeguate soltanto le attese relative a razione soddisfatta senza frase ridondante, dicitura dei rimedi quotidiani e ripari improvvisati. Nuovi casi: proporzioni 10/40 e 30/40, colori stabili con carenza, composizione mancante senza percentuali, ferite/cure/guarigioni/decessi zero o mancanti, parzialità, temporanei non necessari soltanto con record completo, purezza della funzione canonica.
- Browser: **13 controlli P04.2 + 37 P04.3/FINAL-POLISH-01 = 50 PASS**, zero errori pagina. Inclusi sei nuovi controlli sul percorso reale tramite clic Direttive → Artigianato → regione → approfondimento Protezione → Indietro; riepilogo realmente visibile, intestazione con icona senza duplicato, conferma ridimensionata, ambito e dettaglio aperto ripristinati, stato live/raw/RNG invariato.
- Conservate le prove di navigazione, Politiche/Scorte/Manutenzione, tre albe native per riferimento e candidata, differenziale completo live/raw/RNG senza esclusioni, reload IndexedDB e chiusura/riapertura pagina nella stessa sessione. Riferimento differenziale riusato P04.2 certificato, non nuova campagna naturale.
- Build canonica 285 parti, `--strict-release --check` e integrità **PASS**, nuova build identica all’artefatto. TEST-01: soltanto le due impronte/evidenze pertinenti aggiornate; nessuna selezione/esclusione introdotta.
- Non eseguiti: L4 locale, simulazioni lunghe, batterie grafiche estese, monitoraggio Actions. Il collaudo visivo finale è riservato al giocatore; non dichiarato PASS.

Comandi: `node ModularizzazioneFase5/tools/test_ui01_p04_2_view.cjs`; `python ModularizzazioneFase5/tools/test_ui01_p04_2_smoke.py`; `python ModularizzazioneFase5/tools/build.py --strict-release --check`; `python ModularizzazioneFase5/tools/test_integrita.py`; `python docs/collaudi/analizza-registro.py`.

## Artefatto e limiti

`ModularizzazioneFase5/dist/MioCiv_UI01_P04_3_FINAL_POLISH_01_CANDIDATO.html`: **3851869 byte**, SHA-256 **`ab511a696a62b55f294f893c8defbeee17bb0b4319ee13b84702c3ce1822d30d`**. Precedenti candidati conservati, lista parti invariata.

Nessun difetto bloccante emerso nei controlli mirati. Resta l’approvazione manuale del giocatore, compresa leggibilità della composizione, stati effettivi della partita e direttiva Artigianato. Le fixture non attestano ogni possibile condizione della simulazione. Nessuna certificazione P04.3/P04, nessun intervento successivo anticipato. Main invariato.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_UI01_P04_3_FINAL_POLISH_01_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_UI01_P04_3_FINAL_POLISH_01_CANDIDATO.html)
