# Stato ufficiale — Mio Civ — Le Prime Lune

**P04.3 FINAL-POLISH-02 — candidata, 3 dicembre 2026.** Implementate le 13 rifiniture approvate AL.07, SA.06–07, PR.05–08 e AR.08–13. 64 gruppi VM e 54 controlli browser locali PASS; build strict e integrità PASS. [Rapporto e limiti](../docs/collaudi/UI-01-P04-3-FINAL-POLISH-02.md). Approvazione manuale finale pendente; nessun [cert-full], certificazione o P04.4 anticipato. Main, motori e grafico alimentare preservati.


**P04.3 FINAL-POLISH-01 — candidata, 3 dicembre 2026.** Implementate le 22 rifiniture approvate AL/SA/PR/AR; riepilogo R2 integrato nella direttiva Artigianato canonica. 54 gruppi VM e 50 controlli browser locali PASS; build strict e integrità PASS. [Rapporto e limiti](../docs/collaudi/UI-01-P04-3-FINAL-POLISH-01.md). Approvazione manuale finale pendente; nessun [cert-full], certificazione o P04.4 anticipato. Main e motori preservati.


**P04.3 — Candidata implementata, 3 dicembre 2026; collaudo manuale pendente.** UX.3 Alimentazione, UX.4 Salute, UX.5 Protezione e ripari e R2 in Artigianato: proiezioni dai lettori canonici, stessi motori e salvataggi, nessun nuovo registro. P04.2 certificata preservata. [Rapporto e limiti](../docs/collaudi/UI-01-P04-3.md). Pubblicazione su candidate/ui-01 senza [cert-full], nessuna certificazione anticipata; P04.4–6 e main non modificati. Le note sottostanti sono storiche.


**P04.2 — Gate tecnico PASS e consolidamento, 3 dicembre 2026.** UX.1–2 implementate e approvate graficamente (FINAL-POLISH-01/02, GUI-COMPACT-01, GUI-ICONS-01); FIX-01 certificata su `f0ce9e69fff3ec25428837aac78a3c6ce93e02e4` (solo CSS: DEV escluso dal layout compatto, grafica ordinaria preservata). HTML 3.837.100 byte, SHA-256 `bd5001e30f44209738542d5cce40b544f0d3f1990754b65d95631aaa7cc96d8e`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117747919): P01.5C 127/127, P04.2 17/17 VM e 13/13 Chromium; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117748152), 1010,777 s netti, cronologia 631,102/900 s. [Rapporto di consolidamento e limiti](../docs/audit/UI-01-P04-2-CONSOLIDAMENTO.md). Standard permanenti: ManagementIcons, intestazione compatta, uso orizzontale, indicatori principali chiari, macro-gruppi distinti, niente testi ridondanti; DEV e narrativa preservati. **Prossima P04.3, non avviata:** UX.3–5 e R2. P04.4–6, R1 e filtro scorte trasversale P04.5 ancora pendenti; P04 complessiva non certificata. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.2 — Candidata GUI-ICONS-01 approvata graficamente dal giocatore, 3 dicembre 2026.** UX.1–2 implementate; FINAL-POLISH-01/02, GUI-COMPACT-01 e GUI-ICONS-01 accettate. Standard permanente: intestazione compatta, utilizzo dello spazio orizzontale, nessuna introduzione ridondante, indicatori principali chiari, pittogrammi SVG monocromatici condivisi. HTML 3.836.502 byte, SHA-256 `38f31acbf6b4bc037704336de2a96169f880e6f48b0304665305e75add8144a9`. Build strict-release e 33 gruppi VM riportati PASS nel collaudo locale; browser locale non eseguito con successo, accettazione grafica distinta dalla certificazione. Pubblicazione candidata e gate CI da verificare; P04.2 non ancora certificata, P04.3 non avviata. Riferimento: [rapporto GUI-ICONS-01](../docs/collaudi/UI-01-P04-2-GUI-ICONS-01.md). Nessuna nuova formula o motore; main protetto. Le note sottostanti sono storiche.

**P04.1 — Consolidamento progettuale definitivo, 3 dicembre 2026: 15/15 anteprime APPROVATE.** [Specifica attuativa vincolante](../docs/specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md): UX.1–UX.9 Comunità, UX.10–UX.15 Risorse e attività, Infrastrutture riuso P03; linguaggio naturale UX-01/NUM-01, scorte dei territori disabitati completamente escluse dalle viste giocatore (anche tecniche) senza alterare il motore, stoccaggio protetto cibo/foraggio già esistente distinto da riserve, viaggio e scorte separati. STOCCAGGIO-01 futuro, fuori P04. Fonti canoniche, R1/R2, tranche P04.2–6 e criteri P04-A01–17 definiti; verifiche puntuali delle fonti da eseguire durante le tranche. **Prossima P04.2, non ancora avviata**: UX.1 Panoramica e UX.2 Bisogni. Nessuna modifica runtime, HTML, manifest, workflow o test; nessuna nuova certificazione. P03 resta certificata; main protetto, P05/P06 non anticipate. Le note sottostanti sono storiche.

**P04.1 — Checkpoint approvazioni UX.1–UX.12, 3 dicembre 2026.** Approvate le nove schermate Comunità (UX.1–9, linguaggio ordinario naturale, approfondimenti quantitativi comprensibili, diagnostica separata) e UX.10 Panoramica risorse, UX.11 Scorte alimentari, UX.12 Scorte materiali. Vincoli aggiuntivi approvati: nessuna risorsa presente in territorio disabitato deve comparire o concorrere a totali, grafici, confronti, dettagli o Vista tecnica del giocatore; stato del motore conservato, risorse superstiti nuovamente visibili alla rioccupazione. Risorse dei gruppi in viaggio distinte dalle scorte nei campi. UX.11 include capacità di stoccaggio protetto canonica, alimenti/foraggio protetti ed esposti, separata dalla riserva politica e dai semi; non è un limite di accumulo. UX.13–15 ancora da progettare; specifica attuativa complessiva, implementazione P04.2–6 e collaudi pendenti. Nessuna modifica runtime. Sviluppo futuro separato STOCCAGGIO-01 (identificativo provvisorio), registrato nella roadmap, non autorizzato per implementazione P04.

**P04 — Avvio progettuale, audit preliminare P04.1, 3 dicembre 2026.** Base P03 certificata e consolidata `9ae1c6c2408a1b859e05bdb461581da747e3e461`; prodotto e gate invariati. [Audit e proposta di suddivisione](../docs/audit/UI-01-P04-1-COMUNITA-RISORSE-LAVORO.md). Fonte canonica P02/P03, distinzione condizioni umane/mezzi/risultati, riuso NavigationRouter e WorkDashboard, C01–C12/E02–E08/B11/F03–F04, R1/R2. La suddivisione e le anteprime UX restano da approvare; nessun codice, nuova meccanica, nuovo registro o collaudo eseguito. P05/P06 e main esclusi. Le note sottostanti sono storiche.

**P03 — Gate di pacchetto PASS, P03.5 conclusa e P03 consolidata sul candidato, 3 dicembre 2026.** Riconciliazione TB01–TB12, TC06 (perimetro P03), TA09, INF-01–12, Q01/Q02, contratti precedenti: [rapporto finale e limiti](../docs/collaudi/UI-01-P03-5.md). Candidata certificata `04adce7c0838a2922d5053ee9eab8e8da94c5627`, HTML 3.805.270 byte SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; [cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162), P03.2A 29/57, P03.2B 38/67, P03.3 28/15, P03.4 43/118 (VM/Chromium); [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225). Stesso runtime, manifest, test e workflow: riuso dei gate già verificati, nessuna nuova esecuzione. Accettazione manuale del giocatore FIX-02; scenari manuali individuali non attestati restano tali. Nessuna lacuna operativa bloccante emersa nel perimetro candidato. **Prossima P04, non avviata**: completare C06/B11 nelle viste Comunità/Risorse, includendo due rilievi non bloccanti P03.5 (lessico collettivo nelle Direttive e zero/missing nella preesistente protezione Artigianato), non nuove formule. PERF-02 separato, cronologia 862,484/900 s. Q02.8 non richiede compatibilità dedicata vecchie partite; SAVE-01 della candidata resta vincolante. Main non promosso, P05–P06 non avviate; note sottostanti storiche.

**P03.4 — FINAL-POLISH-01 FIX-02 consolidata e certificata, 3 dicembre 2026.** Runtime `8c7fa2a5f6d09780728140df70b700b7be6d79ec`, certificato su `04adce7c0838a2922d5053ee9eab8e8da94c5627` (solo asserzioni/selettori pertinenti, impronte TEST-01 e rapporto). [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162): P03.4 43/43 VM e 118/118 Chromium, zero page errors; [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225) 39/39, 1375,056 s netti, profilo full senza esclusioni adattive. Build canonica 284 parti, 3.805.270 byte, SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; differenziale integrale live/raw e RNG PASS nel perimetro provato, 527.340 byte per entrambe le versioni. Il giocatore ha approvato FIX-02 dopo il collaudo; le prove manuali individuali non documentate non sono trasformate in PASS specifici. [Rapporto e limiti](../docs/collaudi/UI-01-P03-4-FINAL-POLISH-01-FIX-02.md). **P03.4 chiusa sul candidato; P03.5 avviata come integrazione e riconciliazione delle evidenze** [matrice iniziale](../docs/collaudi/UI-01-P03-5.md). P03 complessiva non ancora chiusa, P04–P06 non avviate; PERF-02 separato, cronologia 862,484/900 s (margine 37,516 s). Nessun cambiamento a runtime, motori, manifest, salvataggi o main in questo consolidamento. Le voci precedenti sono checkpoint storici.

**P03.4 FINAL-POLISH-01 — Gate automatici PASS, FIX.01–FIX.10 APPROVATE, 2 dicembre 2026.** Runtime pubblicato `497bc7137c19e5fcce8c3d55e9f50beb2e140d5d`; [cumulativa 46957339924](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46957339924) 26 VM/94 Chromium, zero page errors; [L4 46957340137](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46957340137) 39/39, entrambi tentativo 1 verificati direttamente nei log. Differenziale live/raw integrale PASS nel perimetro provato; HTML 3.796.840 byte, SHA-256 `d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8`. Collaudo visivo completato nel perimetro osservato, salvataggio/riapertura e zoom confermati dal giocatore; prove manuali parziali esplicitate nel [rapporto](../docs/collaudi/UI-01-P03-4-FINAL-POLISH-01.md). [FIX-01 approvata](../docs/specifiche/UI-01-P03-4-FINAL-POLISH-01-FIX-01.md): linguaggio naturale, NUM-01 senza «posti interi» nella vista ordinaria, precisione adattiva, costi, differenze locali, riferimenti grafici. Prossimo intervento con Codex, nessun motore modificato in questo consolidamento. P03.4 non ancora certificata nel complesso; P03.5/P04–P06 non avviate; PERF-02 separato (cronologia 859,953/900 s); main protetto.

**P03.4 — Candidata pubblicata, revisione UX approvata, 2 dicembre 2026.** Candidata `816c8943e173dcfa8ccc8a06f1276a573574c486`, [rapporto](../docs/collaudi/UI-01-P03-4.md): 19 VM/52 Chromium P03.4 locali PASS riferiti nel rapporto; cumulativa #47 e L4 #251 risultano SUCCESS nelle schermate GitHub mostrate dal giocatore (log remoti non ancora acquisiti dal connettore). Collaudo manuale in corso: prime cinque aree, schede, grafici, costruzione, deterioramento e manutenzione esaminati; restano rifiniture e verifiche funzionali. **UX-01 e NUM-01 approvati come contratti permanenti.** [UX-01](../docs/specifiche/UI-01.md#ux-01--centralità-dellesperienza-del-giocatore) · [NUM-01](../docs/specifiche/UI-01.md#num-01--coerenza-semantica-dei-dati-visualizzati). **UX.1–UX.5 tutte APPROVATE dal giocatore.** [Specifica attuativa FINAL-POLISH-01](../docs/specifiche/UI-01-P03-4-FINAL-POLISH-01.md). Prossimo intervento: implementazione UI con Codex, collaudi e accettazione prima della chiusura P03.4. Nessun motore, algoritmo, dato operativo o salvataggio modificato in questo consolidamento. P03.4 non ancora certificata nel complesso; P03.5, P04 e PERF-02 non avviati, main protetto.

**P03.3 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime `5366403b3e06b1c5ae00fe03ba5ad01c22a793c4`, certificato nel perimetro collaudato su FIX-01 `d557ca01253098833318a76f67a94165da7c220a` (solo selettori browser e impronta TEST-01). [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46916455493), tentativo 1, P03.3 28/28 VM e 15/15 browser, zero page errors; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46916455630/attempts/2), tentativo 2, 1360,783 s netti. Cronologia 857,448 s su limite invariato 900 s (margine 42,552 s); tentativo 1 timeout a 900,022 s, 37 PASS/1 FAIL/1 non eseguito. HTML 3.742.869 byte, SHA-256 `fd439b936ff3d5c19c21b6d803995f39e6b6b4e2b7f99fb589de0cb69dff4739` invariato in FIX-01. Q02.1–8 implementate nel perimetro verificato, differenziale a politiche identiche, SAVE-01 IndexedDB e retry PASS; nessuna garanzia aggiuntiva per vecchie partite. **PERF-02: debito prestazionale non bloccante**, da profilare con Codex in intervento separato; variabilità del runner fortemente indiziata ma non dimostrata, mantenere limite 900 s, retention 360, asserzioni e motori. Prossimo P03.4 interfaccia infrastrutturale con Codex, non avviata; P03.5, gate complessivo P03 e main non promossi. [Rapporto e limiti](../docs/collaudi/UI-01-P03-3-FIX01.md).

**P03.3 — Q02.1–Q02.7 APPROVATE, Q02.8 revisionata dal giocatore, 2 dicembre 2026.** Nuove partite: Costruzione resta 0, nuove opere 1 e manutenzione 1, tutte le preferenze collettive di riparazione 1, ordine canonico a parità di priorità; algoritmo di ripartizione e precedenze invariati, override espliciti/eredità, condizioni e coefficienti canonici, distinzione cause reali e impedimenti. Q02.8: nessuna compatibilità/migrazione dedicata delle vecchie partite richiesta per questo intervento; conservare gli override espliciti, SAVE-01 e la persistenza della candidata corrente, non revocare Q01 o eliminare normalizzatori estranei. Checkpoint progettuale storico, superato dal gate P03.3 sopra; main protetto. [Contratto](../docs/specifiche/UI-01-P03-3-MANUTENZIONE.md).

**P03.2B — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime pubblicato `1880f01d087bdf1a0b3e347f570b80a1dc2f5681`, certificato su FIX-01 `0e7b1fa45b50f4df59b9db3fda0fe79b39a6f74d`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530506), [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530564), entrambi tentativo 1; P03.2B 38 VM/67 browser, P03.2A 29/57 e precedenti superati. L4 1131,909 s netti; cronologia 707,145 s entro 900 s, SAVE-01 DEV 10,015 s PASS. HTML 3735933 byte SHA-256 `2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5` invariato in FIX-01. Registro permanente infrastructureInventory v1, storico 360 albe; fixture 818: 360 righe 110902 byte, patrimonio immutato count 10; differenziale browser alba 16 +1165 byte (383093→384258), solo campi B autorizzati proiettati. FIX-01 ha corretto il confronto storico P02.4C e rafforzato la verifica staging DEV, senza modifiche runtime o timeout. Q01.1–8 implementate e gate superati nei perimetri collaudati; P03.2 conclusa su candidata, non certificazione globale UI-01 né promozione main. Prossimo P03.3: definizione attuativa Q02, da approvare prima di modificare default o bilanciamento. [Rapporto](../docs/collaudi/UI-01-P03-2B-FIX01.md).

**P03.2B — Q01.1–Q01.8 APPROVATE (8/8), 2 dicembre 2026.** P03.2A certificata, debito replay B/C recuperato. Ogni lotto permanente completato equivale a una struttura; usura e riparazioni non ne modificano il numero; smontaggio progressivo con residuo persistente e rimozione contabile per unità complete, conversioni senza aumento del numero; capacità nominale registrata alla costruzione e ridotta dalle rimozioni effettive; legacy senza conteggi inventati; patrimonio abbandonato persistente e nascosto ordinariamente; contabilità aggregata permanente e storico statistico 360 albe. Implementazione P03.2B autorizzata, non avviata. Preservare risultati operativi, SAVE-01 e RNG deterministico dei test; Q02, grafica e promozione main escluse. [Decisioni](../docs/specifiche/UI-01.md#q01--risoluzione-attuativa-p032b-2-dicembre-2026). [Contratto](../docs/specifiche/UI-01-P03-2-CONTABILITA.md#6-consolidamento-vincolante--q011q018-approvate-il-2-dicembre-2026).

**UI-01 P03.2A — gate tecnico PASS, 2 dicembre 2026.** Codice `c5180af840fb21b23fa273379b8a6ddc3078cb3d`: cumulativa UI-01 e L4 39/39 PASS, 29 gruppi VM e 57 controlli browser P03.2A; replay storico B/C deterministico recuperato fino a 818 albe con parità completa dopo la sola proiezione autorizzata. [Attestazione e limiti](Candidati/UI01_P03_2A_CERTIFICAZIONE_2026-12-02.md). P03.2B, Q02 e promozione main non avviati.


**UI-01 P03.2A — implementazione candidata, 2 dicembre 2026.** Contabilità dei lotti effettivi nei produttori nativi, separata da riparazioni/conversioni/smontaggi, nel registro protectionStock con finestra 360 albe. Nessun inventario fisico o default di manutenzione nuovo. Verifiche locali e limiti in [UI-01-P03-2A](../docs/collaudi/UI-01-P03-2A.md); gate cumulativa UI-01 e L4 da verificare prima della certificazione. Main protetto.


**P03.1 — Audit statico completato; P03.2 preparata, 2 dicembre 2026.** Inventario 285 sorgenti ricostruito e confrontato con candidata; produttori diretti e indiretti analizzati, 99 eventi/176 azioni canoniche senza scritture dirette ai campi infrastrutturali nei payload. Ripari provvisori distinti dal patrimonio permanente; default professione Costruzione zero conservato. P03.2A: registrazione reale dei lotti e copertura, senza modifiche operative; P03.2B: conteggio fisico aggregato dopo approvazione della convenzione lotto/unità e trattamento delle frazioni non identificabili. Nessuna deduzione retroattiva o arrotondamento; A09 non sostituito tacitamente. Q02 default e migrazione conservativa da verificare in P03.3. Debito replay deterministico resta aperto. Nessuna modifica runtime o test P03 eseguito. [Audit](../docs/audit/UI-01-P03-1-INFRASTRUTTURE.md). [Contratto P03.2](../docs/specifiche/UI-01-P03-2-CONTABILITA.md).

**P02 — Gate di pacchetto PASS e consolidamento, 2 dicembre 2026.** Candidata certificata `16ea86bb0a99dfb6a0daff244bfdb14ed8921aea`, HTML invariato da P02.5, SHA-256 `636c8eaacd9eaa5dd50583b79187e2a48620a50e11b83c51a1e248b58ef0d144`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46847096235) 167 gruppi VM e 558 controlli browser, zero page errors; [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46847096203) 39/39, 1318,668 s netti, cronologia 822,409 s entro 900 s. Integrazione P02.6 all'alba 818: 1800 punti misurati (5 serie di 360), 458 albe scadute, nessuna lacuna nelle serie collaudate, 4 fatti fondamentali di cui 2 anteriori alla finestra, 102 occorrenze, parità dopo reload. TEST-01: cinque impronte policy riallineate, warning hash risolto, shadow-only e regressione completa invariati. **Debito diagnostico non bloccante approvato dal giocatore:** il replay storico B/C [46852688516](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46852688516) resta FAIL; confronti per percorso con hash verificati: parità fino a 100, a 250/500 23 differenze (21 social, 2 feed), a 818 e dopo reload 21 social. Solo origine religiosa, rito, credenze e testi collegati; protectionStock era l'unica esclusione autorizzata. SacredContext20.choose usa Math.random ponderato, sorgente identica B/C/P02.6, replay agricolo non controlla il sorteggio; evidenza coerente con casualità non controllata, non prova definitiva di parità a casualità identica. Al prossimo collaudo pertinente predisporre replay diagnostico con stessa sequenza pseudocasuale riproducibile, continuità attraverso reload, verifiche delle estrazioni e confronto integrale fino a 818; nessuna modifica al gioco, nessuna esclusione aggiuntiva, nessun PASS anticipato. Il debito non impedisce il passaggio a P03 perché entrambi i gate obbligatori correnti sono PASS. Prossimo P03 — infrastrutture e manutenzione, Q01/Q02, conservare tutti i contratti P01/P02. Nessuna certificazione globale UI-01, main protetto invariato. [Rapporto](../docs/collaudi/UI-01-P02-6.md).

**P02.5 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime `47777c8bfefebc5802fd26a485bc9651ab9bdfa0`, certificato su FIX-01 `b6a5ed011b3f72e1caf1398080a2baf27ce21ec3`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46795351663): P01 VM/browser 55/55 e 365/365; P02.2 19/19 e 12/12; P02.3 15/15 e 27/27; P02.4A 15/15 e 30/30; P02.4B 13/13 e 37/37; P02.4C 16/16 e 39/39; PERF-01 8/8 e 15/15; P02.5 26/26 e 33/33; complessivi 167 gruppi VM, 558 controlli browser, zero page errors. [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46795351667) 39/39, 1090,704 s netti, cronologia 681,542 s entro 900 s, nessuna esclusione. P02.5 differenziale reale albe 11–16 con trasferimento, parità completa live/raw senza esclusioni, reload e proiezioni pure PASS; 381992 byte finali identici, delta 0. VM 337692 byte identici, 360 punti in 5,650 ms nella fixture. PERF-01 nativo a 818: 360 consuntivi per ciascuno dei quattro registri, prima alba 459, payload 6018389 byte, reload PASS. Nessuna nuova persistenza. Restano aperti warning policy TEST-01 e divergenza delle impronte del vecchio replay lungo; riesame in P02.6 senza nuove funzionalità. Prossimo P02.6: integrazione e certificazione P02, verifica trasversale OBS/TA e contratti precedenti; Q01/Q02, grafica e avvisi persistenti restano alle tranche successive. Main protetto, nessuna certificazione globale UI-01. [Rapporto](../docs/collaudi/UI-01-P02-5.md).

**P02.4 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime PERF-01 `cde75dee80b4a51fb3dea521cd9780943b6900ef`, certificato su FIX-01 `3d43c68ba0f375c753325a99760ff1843270733d` (solo correzione fixture, registro TEST-01 e rapporto). [CI cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46785761206): P01 browser 365/365; P02.2 VM/browser 19/19 e 12/12; P02.3 15/15 e 27/27; P02.4A 15/15 e 30/30; P02.4B 13/13 e 37/37; P02.4C 16/16 e 39/39; PERF-01 8/8 VM e 15/15 browser, zero page errors. [L4 canonica PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46785761188) 39/39, 915,923 s netti, cronologia 557,395 s entro timeout originario 900 s, esclusioni disabilitate. Finestra statistica di 360 albe (A05/OBS-10 revisionati): confine 360/361, conservazione fondazione, lettori puri, reload, fallimento commit e retry 362, parità live/raw dopo sola proiezione autorizzata PASS. Prova VM lunga: 6.914.033 → 3.193.733 byte a 818, sette checkpoint identici dopo proiezione. Scenario nativo a 818: prima alba 459, quattro registri con 360 consuntivi, payload 6.018.253 byte (6.017.788 dopo operazione finale/reload); 284,061 s cumulativi per 796 tick. Confronto indicativo con replay illimitato 9.967.133 byte e 425,541 s, runner diversi e precedente hash lungo non spiegato: non è una certificazione di parità lunga browser né misura controllata della velocità; la parità al confine e la prova VM lunga sono invece certificate. Warning preesistente registry/policy hash mismatch fase5.test_contratti_motori resta debito separato; nessuna esclusione. P02.4 chiusa per il perimetro osservativo collaudato. Prossimo P02.5: copertura e lacune, proiezioni/ambiti degli storici recenti, archivi fondamentali e identità fatti/episodi, senza aggregazione statistica illimitata, senza nuovi motori, senza anticipare Q01/Q02 o grafica. P02.6 integra e certifica P02; P02 complessivo e UI-01 non ancora certificati, main protetto invariato. [Rapporto](../docs/collaudi/UI-01-P02-4C-PERF01.md).

**P02.4B — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `7d4de81acbd332186d9ca85bfc19c1d78a7b70d1`, collaudato su `9239fd182f7b975491865277bbc5b2b8b0fd9d59`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46513913389) P01 browser 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, P02.4B VM 13/13 e browser 37/37, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46513913417) 39/39, 808,957 s netti, nessuna esclusione. Scenario albe 11–16: partenza effettiva dopo lavoro, parità live/raw escluso solo workLife, reload e retry IndexedDB PASS. Delta raw finale +11258 byte, registro 11246 byte. Warning preesistente registry/policy hash mismatch fase5.test_contratti_motori: profilo full, esclusioni disabilitate; debito tecnico separato. P02.4C autorizzata; P02.4/P02 non certificati, main invariato.

**P02.4A — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `e380ee0b143e30fb6cf25d6ba9cf90e13af02c27`, collaudato su `90e2a21d210623ddb7a0e6cfdb501ffcf9db4351`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273885) P01 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273703) 39/39, 806,502 s netti, nessuna esclusione. Ricollocazione reale albe 11–14: censimenti e passaggi riconciliati, stato operativo e raw identici escluso soltanto observations.demography, nutritionHealth preservato, reload IndexedDB e fallimento/retry senza duplicazione verificati. Delta raw finale +936 byte (registro 922 byte), fixture breve. [Rapporto](../docs/collaudi/UI-01-P02-4A.md). P02.4B autorizzata dal gate tecnico, non ancora implementata; P02.4 complessiva e P02 non certificati, main invariato.

**P02.3 — Gate tecnico PASS, 30 novembre 2026.** Candidata `f4fd943d40793379333714316fd25d2c710be014`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127897) P01 365/365, P02.2 VM 19/19 e differenziale storico 12/12, P02.3 VM 15/15 e browser 27/27, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127885) 39/39, 844,332 s netti, nessuna esclusione. Scenario deterministico Excel albe 10→13: stato operativo e raw identici escluso il nuovo root observations, pasto/cure riconciliati, molteplicità ferite, reload IndexedDB e fallimento commit/retry senza duplicazione verificati. Delta raw a fine alba 13 +1734 byte; incremento osservato 541 byte/alba fra 11 e 13 in questa fixture. [Rapporto](../docs/collaudi/UI-01-P02-3.md). P02.4 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica o manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.2 — Gate tecnico PASS, 30 novembre 2026.** Candidata `3d031bfd0a8e0980be2172cf19b5ddf5ab8c11a8`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607459) P01 365/365, contratti osservativi 19/19 gruppi VM, differenziale P02.2 12/12, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607464) 39/39, 940,768 s netti, nessuna esclusione. Differenziale controllato Excel da alba 10 a 13: stato operativo e raw persistito identici, registro non creato automaticamente, probe sintetico opzionale conservato da SAVE-01 IndexedDB anche dopo reload. Payload iniziale UTF-8 201172 byte identico. [Rapporto](../docs/collaudi/UI-01-P02-2.md). P02.3 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica in P02.2, nessun nuovo manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.1 — 30 novembre 2026:** completato l'audit statico mirato e documentati i contratti logici OBS-01–OBS-12, catalogo iniziale, confini causali e matrice delle prove. [Rapporto P02.1](../docs/audit/UI-01-P02-1-FONTI-E-CONTRATTI.md). Nessuna modifica runtime, schema fisico o prova P02; prossimo P02.2, definizione del registro minimo, proiezioni pure e baseline differenziale. P01 certificata, P02 in corso, main invariato. Le tranche interne P02.2–P02.6 sono una suddivisione tecnica di attuazione; Q01/Q02 restano P03.

**P01 — GATE DI PACCHETTO PASS, 30 novembre 2026.** Candidata certificata per il perimetro P01: `eaf670c7e6121e99c9b33f4179fce96fe2c9a1a5`. [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113836) 365/365 (8+8+24+121+77+127), zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113849) 39/39 PASS, 800,274 s netti, nessuna esclusione. Collaudo manuale riferito dal giocatore FIX-02 33/33 e finale FIX-05 10/10, nessuna osservazione finale; MA-01–MA-04 chiuse. La revisione F01 conserva gestionali/DEV scuri e narrazione in pergamena. P02 è in corso: audit P02.1 documentato, P02.2, P02.3 e P02.4A gate tecnico PASS, P02.4B prossimo. Conservare router, memoria transitoria, pausa, guardie operative, modalità indipendenti, salvataggi e motori. Non equivale a certificazione globale UI-01, L1 o promozione main; main resta `7bd8abf65f88648c9b97aefebe170268668eb05d`.

I checkpoint seguenti sono storici e superati dallo stato di gate sopra.

> **Checkpoint candidato P01.4 FIX-02 — 30 novembre 2026.** Gate tecnico PASS sul commit `a7ae49bd024d71fb11bec7b990097976ebe10ca3`: [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46425504394) P01.2 8/8, P01.3 8/8, P01.4 24/24 browser; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46425504473) 39/39 PASS. [Rapporto](../docs/collaudi/UI-01-P01-4.md). Prossima tranche P01.5: fondazioni grafiche e riorganizzazione delle superfici. Restano aperti gate complessivo P01, collaudo manuale e compatibilità desktop; nessuna certificazione L1 o promozione a main. TEST-01 senza esclusioni.

**P01 FINAL-GATE FIX-05 — 30 novembre 2026:** base `29707b3da3c2fbaa2ef20f0ec5732cc3f2202f5f`. [CI mirata FIX-04](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46464552552): P01.2/3/4/5A/5B PASS, C FAIL su scheda iniziale DEV (1280×720). [L4 FIX-04](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46464552482): 24 PASS, 1 FAIL (`test_dev_avanzamento_ordinario_ui`, pulsante non visibile), 14 non raggiunti. Il callback diretto del banner trasmetteva MouseEvent interpretato come regione; raccordo esplicito senza argomenti e selezione Risorse solo per parametro stringa non vuoto. Nessun cambiamento grafico o operativo, nessuna asserzione rimossa; L4 invariata salvo aggiornamento confronto storico esatto. Candidata FIX-05 locale; CI completa e manuale DEV/MA-04 ancora obbligatori. P01 non certificata, P02 non avviata, main invariato.

**P01 FINAL-GATE FIX-04 — 30 novembre 2026:** base `34bd35e45859dad00253e86f63d9b60dc5b91031`, [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46458973076) 320/320, zero page errors, [L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46458973032) 39/39 (784,798 s). Collaudo manuale FIX-02 33/33; in FIX-03 screenshot confermano centratura e pergamena visivamente, DEV da rifinire; nessuna conferma esplicita MA-04. Intervento approvato solo DEV: schede esclusive con tastiera, header e X stabili, scroll interno, campi compatti, selezione temporanea conservata al refresh e azzerata alla chiusura. Controlli e azioni canoniche unici, nessuna modifica a motori, palette narrativa o persistenza. Candidata FIX-04 locale; CI completa e manuale DEV/MA-04 ancora obbligatori. P01 non certificata, P02 non avviata, main invariato.

**P01 FINAL-GATE FIX-03 — 30 novembre 2026:** base `80f2cc51da0be6042c56823844a45c7984919e6d`, [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46449434159) 290/290, zero page errors, [L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46449433822) 39/39, 946.282 s; manuale utente 33/33 PASS funzionali, con MA-01 centratura, MA-02 DEV, MA-03 revisione F01 pergamena confermata. FIX-03 locale; pubblicazione, CI cumulativa e manuale mirato ancora necessari. P01 non certificata, P02 sospesa, main invariato.

**P01 FINAL-GATE FIX-02 — 30 novembre 2026:** base `21b050a`; L4 39/39, P01.5A 121/121 e B 77/77 PASS; C fallita su tipografia narrativa. Correzione CSS circoscritta e diagnostica rafforzata; [rapporto e manuale](../docs/collaudi/UI-01-P01-5C.md#final-gate-fix-02--30-novembre-2026). Gate aperto, nuova CI e manuale da completare; P02 sospesa.

**P01 FINAL-GATE FIX-01 — checkpoint storico — 30 novembre 2026:** base `c058517`; CI mirata e L4 fallite per geometria pannelli e sovrapposizione banner DEV. Correzione circoscritta preparata, [rapporto e nuove evidenze](../docs/collaudi/UI-01-P01-5C.md#final-gate-fix-01--30-novembre-2026). Gate P01 aperto: CI cumulativa, L4 e manuale da completare; P02 sospesa, main invariato.

**P01.5A/B/C — lavorazione storica precedente alla pubblicazione c058517:** shell a due fasce, compressione e preferenze dei pannelli, contatori, panoramiche Comunità/Risorse e attività, superfici gestionali estese e consolidamento dei dialoghi narrativi e componenti interni scuri. [P01.5A](../docs/collaudi/UI-01-P01-5A.md) · [P01.5B](../docs/collaudi/UI-01-P01-5B.md) · [P01.5C](../docs/collaudi/UI-01-P01-5C.md). Build e contratti VM verificati localmente; pubblicazione c058517 completata, browser e L4 falliti, manuale aperto. Uniformazione completa, dati P02 e gate P01 non certificati.

## UI-01 — audit e piano approvati il 30 novembre 2026

Stato del ramo documentale `design/ui-01`: 66/66 decisioni, audit statico, Q01 (contabilità aggregata delle strutture) e Q02 (manutenzione automatica nel lavoro dei costruttori) e piano complessivo approvati dal giocatore. [Specifica e decisioni Q01/Q02](../docs/specifiche/UI-01.md), [rapporto tecnico](../docs/audit/UI-01-AUDIT-TECNICO.md), [matrice 66](../docs/audit/UI-01-MATRICE-66.md), [inventario eventi e comunicazioni](../docs/audit/UI-01-INVENTARIO-EVENTI.md), [piano implementativo e collaudi](../docs/specifiche/UI-01-PIANO-IMPLEMENTATIVO.md). Questi riferimenti sono obbligatori per la futura lavorazione; le formulazioni storiche di audit/piano aperti sono superate dall'approvazione del 30 novembre. I dettagli tecnici Q01/Q02 si definiscono e verificano in P03, senza inventare parametri o dati storici.

Ordine P01 fondazioni, P02 dati e persistenza, P03 infrastrutture/manutenzione, P04 comunità/risorse/lavoro, P05 Cronaca/Avvisi/Decisioni, P06 statistiche e uniformazione. P01 e P02 certificati sul candidato per il perimetro collaudato. P03.1–P03.3 concluse sul candidato nei perimetri collaudati; prossimo P03.4. Debito replay PERF-01 recuperato in P03.2A; PERF-02 aperto, non bloccante. TEST-01 osservativo, esclusioni disabilitate; gate canonico e approvazione prima di promozione.

## Release ufficiale RICERCA-03 — 27 novembre 2026

**Versione approvata e consolidata su main** tramite PR #99, merge `e5d89d54b5e591111951a4c4ac6330e34ac3c56f`. HTML standalone Gioco + Atlante: [MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html](../Gioco/MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html); 3.578.268 byte, SHA-256 `3bb25a4ba2c7f99aa6452ec5a7a367dcb3e9d398e4a2065e8c15c8d78d1f4a00`, blob Git `0010104e853ebf5763fecdd5894a6e6c3980b7bb`. Origine certificata `f3af186c3e72af091b5b1f264510f558202af26f`, 282 frammenti; copia byte-identica del dist già compilato. La baseline storica Fase 5 resta immutata.

Comprende RICERCA-01/02/03, conservazione e salatura, evaporazione del sale, produzione e costruzione, ricerca progressiva Prime abitazioni, territorio e MIGRAZIONE-01, persistenza IndexedDB, Atlante/Laboratorio, EFG e FINAL-POLISH-01. Catalogo 99 eventi e 71 tecnologie. TEST-01 resta osservativo: L1 verificata soltanto per Prime abitazioni / researchIntro; nessuna esclusione adattiva autorizzata.

Collaudo manuale finale PASS riferito dal giocatore il 27/11/2026. [CI completa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006813031): 39/39 PASS; [inventario/L1](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812866): 3/3 casi DOM e 28/28 contratti EFG; [mirato](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812993): SUCCESS. Evidenze: [rapporto](../docs/collaudi/evidenze/final-polish-01-f3af186.json). Non si certificano tutte le traiettorie naturali né il recupero dei vecchi salvataggi; verifica post-merge da registrare separatamente dall'evidenza pre-merge. Priorità successiva alla release: UI-01, ora in corso sul ramo candidato. [Roadmap](ROADMAP.md).

## Release STEP12 consolidata — 3 novembre 2026

La distribuzione è `Gioco/MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html`, SHA-256 `bcf88e274eaa13a86a6e21b7da377c7bc04d242c9f6bb7b9961c407cc2982923`, 3.099.403 byte. Origine `be6bfc85c9e754f189f98b451e9d0e457eff5c93`. Build dai 282 frammenti Fase 5 identica alla candidata collaudata. Il manifest alla radice identifica il prodotto distribuito. Il manifest Fase 5 identifica anche l'output di verifica in dist e la baseline storica.

La release incorpora cucitura STEP12, costi ed esiti dei Progetti, allineamento dei controlli delle risorse e rimozione dei due renderer storici dell'Atlante. Il progetto canonico conserva i 91 eventi. La release di conservazione alimentare e la baseline del 2 novembre sono archiviate come riferimenti storici.

GitHub Actions ha superato i controlli Fase 5 nel run 41732542082 e build e browser della pipeline permanente nel run 41732542061. In partita naturale sono stati osservati attivazione, avvio e completamento di tentativi. Consolidamento, acquisizione e produzione naturale dei capi cuciti restano fuori dalla certificazione. La sincronizzazione è verificata nei percorsi di editor, sospensione e ripresa collaudati.

Verifica locale di promozione: build e integrità, pipeline, contratti, integrazione (27 asserzioni) e Chromium (18/18) superati. Nuova partita fino all’alba 6, ricaricamento, esportazione del backup dal nuovo HTML, ripristino e prosecuzione fino all’alba 7 verificati. Nessun nuovo collaudo naturale lungo.

**Release conservazione alimentare (3 novembre 2026, dopo merge PR #81):** nuovo HTML unificato `Gioco/MioCiv_Le_Prime_Lune_Conservazione_Alimentare_DEFINITIVO_2026-11-03.html`, SHA-256 `b5a963968114d80fff487d00ad3fd702078cd9063ba3a41469169d3741b4c49b`. Sorgenti `ModularizzazioneFase5/src/` (282 frammenti); compilazione verificabile con `python3 ModularizzazioneFase5/tools/build.py --strict-release --check`. La baseline storica Fase 5 del 2 novembre resta invariata e il relativo hash non è stato alterato. CI completa Fase 5 run `41552475911`, pipeline permanente run `41552476215`, entrambe superate. Collaudo naturale essiccazione 241 albe e 395 lotti: superato su storage simulato; altri rami e riapertura salvataggio da progressione naturale non certificati. Report `Documentazione/Candidati/RICONCILIAZIONE_CONSERVAZIONE_2026-11-03.md`.


## Collaborazione offline con Copilot — protocollo corrente (2 novembre 2026)

Il metodo precedente di allegare un HTML e chiedere a Copilot di modificarlo è **superato**. Copilot Teams non può accedere al repository in questa configurazione: deve ricevere un kit di sviluppo **completo** con tutti i sorgenti Fase 5, documentazione, strumenti e `KIT_BASE.json` contenente il commit `main` da cui è stato estratto. Durante la sessione può lavorare su **qualsiasi sistema**, senza selezione preventiva dei moduli; la disponibilità pratica dei file nel client Teams va verificata.

In ritorno, Copilot consegna i sorgenti modificati (meglio uno ZIP con albero completo), rapporto e test eseguiti, non soltanto l'HTML compilato. ChatGPT confronta kit base, ritorno Copilot e `main` corrente, risolve conflitti e pubblica una PR candidata; la release si approva dopo i test pertinenti. Guida: `Documentazione/COPILOT_TEAMS_GUIDA.md` e `PASSAGGIO_TRA_IA.md`.

**Stato operativo:** protocollo documentato; il **kit ZIP non risulta ancora generato o collaudato** in questo intervento. Il protocollo documentale non implica automaticamente che Copilot possa aprire un ZIP o compilare offline.

## Adozione della fonte tecnica Fase 5 modulare — 2 novembre 2026

**Decisione di processo approvata:** adottare i sorgenti della Fase 5 unificata, mantenendo invariato il prodotto ufficiale per il giocatore. Dopo integrazione su `main`, la **fonte tecnica di sviluppo** è `ModularizzazioneFase5/src/` (ordine in `ModularizzazioneFase5/manifest.json`), con builder `ModularizzazioneFase5/tools/build.py` e controlli in `.github/workflows/verifica-fase5-modulare.yml`. Il giocatore riceve ancora un unico HTML standalone; `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html` resta la baseline ufficiale immutata, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.

**Certificazione della baseline:** build lossless, sintassi JS, contratti dei sei motori documentati, test mirati sui sistemi tecnologici e alimentari, prove di integrazione e collaudo Chromium su HTTP con localStorage nativo (18/18, `EventLab.commit` originale, sospensione e sincronizzazione Atlante–Gioco senza duplicazioni) — GitHub Actions run `41520037772`. Il test con evento tecnologico usa una condizione controllata validata, non certifica naturalmente i prerequisiti o l'intera economia; non sostituisce la verifica delle nuove release né dimostra API ESM isolate.

**Regola future modifiche:** aggiornare i frammenti sorgente, non il prodotto HTML o le vecchie cartelle `Modularizzazione/src`. Ogni modifica intenzionale richiede branch candidata, output e impronta nuovi, test differenziali e approvazione; la `strict-baseline` certifica soltanto la Fase 5 immutata e non deve essere aggirata aggiornando la vecchia impronta. Preservare sistemi coorti, lavoro, nutrizione, morfologia economica, motori sociali/eventi, ledger e salvataggi. Nessun cambiamento al gameplay è incluso nell'adozione della fonte tecnica.


## Release storica — Fase 5 unificata (2 novembre 2026)

**Approvata dall'utente e pubblicata su `main`.** La base ufficiale per ogni sviluppo successivo è **`Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`** (HTML standalone unico, Gioco + Atlante Studio), registrato in `MANIFEST.json`. Non ripartire dai precedenti HTML modulari o dagli snapshot di ottobre: sono materiali storici preservati nella cronologia del repository.

La versione comprende l'Atlante incorporato come fonte editoriale degli eventi, l'interfaccia Progetti per le sperimentazioni, i relativi stati e registri, la barra superiore comprimibile ▴/▾ con preferenza locale, e il Laboratorio tecnico privo della precedente sezione duplicata «Prove e sperimentazioni». Sono stati rimossi i comandi «Esporta backup partita» e «Usa catalogo partita» dalla barra; rimangono backup completo e ripristino.

**Stato della certificazione aggiornato:** la baseline è stata successivamente certificata nella prova mirata di sincronizzazione Atlante–Gioco con progetto sospeso, persistenza nativa e commit reale (`41520037772`); questo test non dimostra la progressione naturale né il comportamento di tutte le scelte. La modalità sviluppatore conserva una copertura parziale. L'approvazione della Fase 5 non implica assenza generale di difetti.

**Procedura di sviluppo corrente:** partire da `main` e dai sorgenti `ModularizzazioneFase5/src/` identificati in `MANIFEST.json`; mantenere l'HTML unificato ufficiale immutato come riferimento. Le istruzioni `Modularizzazione/src` sono storiche. Se si lavora con Copilot Teams, senza accesso GitHub, usare un kit offline completo, tracciato dal commit base, secondo `COPILOT_TEAMS_GUIDA.md`.


## EnvironmentEngine — Fase A pubblicata (28 ottobre 2026)

**Ufficiale su main:** PR #68, merge commit `970b8640fef9c96cf38270e682e302ffb969f10b`. La pipeline PR `40696028136` e la pipeline di pubblicazione dopo il merge `40696406158` hanno superato verifica-build, prova-browser e pubblica-main.

- Sorgente: `Modularizzazione/src/gioco/js/01a-environment-engine.js`, incluso in `Modularizzazione/config/gioco.json`. Calcolo dell'atmosfera regionale con temperatura esterna °C, umidità relativa %, precipitazioni sintetiche mm/alba e vento km/h; nessun effetto diretto su crescita, scorte, popolazione o viaggio.
- Stato ambientale inizializzato in `28-stato-salvataggi.js` e aggiornato una volta per alba in `37-impostazioni-interfaccia.js`; letture in sola copia, stato serializzabile e idempotenza quotidiana.
- `32-interfaccia-regione.js` presenta osservazioni qualitative, con misure fisiche soltanto in Vista tecnica.
- Dati fisici regionali disponibili: classificazione climatica, terreno e indice di piovosità; non sono disponibili altitudine o latitudine fisica. Le medie termiche, i fattori di terreno, la variabilità e i mm simulati derivano da coefficienti sintetici dichiarati nel modulo e sono da calibrare prima delle fasi con conseguenze meccaniche.
- Test aggiunto: `Modularizzazione/tools/test_environment.mjs` eseguito dalla pipeline permanente; verifica 720 albe su 4 regioni, riproducibilità, idempotenza, stato JSON, stagione e differenze climatiche. Browser: nuova partita 110 albe con catalogo 61 eventi, oltre alle regressioni della pipeline.
- **Fasi B/C/D non implementate:** `FoodLotEngine`, `ColdExposureEngine`, `FuelEngine`, `ClothingEngine`, `TerritorialCrops`, spedizioni e migrazioni conservano per ora gli algoritmi e le conseguenze precedenti. Da definire successivamente microclimi di ripari e depositi, umidità alimentare e del suolo; nessuna doppia applicazione autorizzata.
- Salvataggi legacy non migrati in questa fase progettuale; certificazione mirata alle nuove partite.


## Durata standard e conclusione della partita — decisione del 27 ottobre 2026

**Decisione progettuale approvata:** una partita standard di Mio Civ — Le Prime Lune termina al compimento di **300 anni simulati** secondo il calendario effettivamente implementato nel Gioco. L'estinzione della comunità può concludere la partita anticipatamente.

La conclusione presenta un **epilogo storico** fondato sui fatti registrati (popolazione, conoscenze, istituzioni, territorio, migrazioni, cultura e crisi), senza attribuire automaticamente una vittoria al raggiungimento di una soglia demografica o tecnologica. La crescita fino a circa 1.000–2.000 abitanti è un possibile esito, non una condizione di vittoria e non un risultato garantito. Nomadismo e altre traiettorie di sviluppo restano valide.

**I 300 anni sono un orizzonte di bilanciamento**, non un calendario di sblocco delle tecnologie e degli eventi: le scoperte dipendono da esperienza, ambiente, opportunità e decisioni. Evitare progressi forzati per raggiungere il termine. La durata reale della sessione dipenderà dalle velocità di avanzamento e dalle pause decisionali.

**Stato tecnico:** decisione documentata; non attestare che la condizione di fine partita o l'epilogo siano già implementati. Prima di intervenire sul motore verificare il calendario e il passaggio delle albe, i salvataggi e il comportamento di fine partita; introdurre la modifica in una candidata separata, con test appropriati.


## Decisione progettuale vincolante — Scoperta e conoscenza (27 ottobre 2026)

**Approvata dall'utente e recepita nella documentazione ufficiale.** Fonte: [MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md](MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md); obblighi operativi in [ISTRUZIONI_IA.md](ISTRUZIONI_IA.md) e vincoli architetturali in [ARCHITETTURA.md](ARCHITETTURA.md).

Il giocatore impara insieme alla civiltà: mondo fisico indipendente dal sapere della comunità; distinzione fra osservazione, ipotesi, esperienza, conoscenza e tecnologia; scoperte non automaticamente regalate dagli eventi; informazione progressiva e indizi leggibili anche nei fallimenti; più percorsi vitali, compreso il nomadismo senza agricoltura obbligatoria; Atlante dichiarativo e modificabile, Gioco proprietario dei motori e degli effetti applicati una sola volta. Progettazione e integrazione procedono tecnologia per tecnologia, con analisi delle schede originali ed eventi associati.

**Ambito della decisione:** vincolo documentale per le modifiche future; non equivale a certificazione di conformità del codice esistente, a promozione delle build candidate o all'introduzione automatica di nuove tecnologie. I test e le release già documentati mantengono il loro stato precedente.


## Catalogo eventi ufficiale nel Gioco e collaudo 110 albe (26 ottobre 2026)

Le build del Gioco incorporano direttamente il JSON editoriale approvato `Modularizzazione/src/atlante/dati/atlasEmbeddedProjectData.json` come dati dichiarativi, non come editor. `UnifiedCatalog44.default()` usa `catalog` di quel progetto: le nuove partite partono con i 49 eventi integrati e `eventLab.enabled=true`. Il Gioco conserva l'importazione esplicita di cataloghi personalizzati. Il collaudo browser copre 110 albe con catene di decisioni, oltre ai test precedenti. Le decisioni in sospeso arrestano intenzionalmente il tempo fino alla risoluzione; non sono malfunzionamenti della velocità. Salvataggi precedenti con cataloghi vuoti non vengono migrati automaticamente in questa fase di sviluppo.


## Ripari durevoli e smontaggio controllato (25 ottobre 2026)

La tecnologia `ripari-durevoli` è stata aggiunta al `TechnologyEngine` con lo stesso modello delle altre scoperte: esperienza passiva da costruzione/smontaggio, eventi osservativi e disponibilità della sperimentazione, autorizzazione del giocatore, costi reali e scoperta probabilistica. Quattro eventi dichiarativi dell'Atlante la alimentano senza anticipazioni al giocatore. La sua scheda nel Catalogo delle tecnologie è contrassegnata come implementata; i collegamenti evento-tecnologia restano derivati dalle azioni.

Il comando di smontaggio è nella gestione dell'insediamento, non nella direttiva Artigianato. I lavoratori idonei della comunità svolgono collettivamente l'operazione: una quota effettiva del lavoro giornaliero viene riservata prima dell'assegnazione alle mansioni ordinarie, senza richiedere una quota artigiana. Il piano può richiedere più albe e sospende la ricostruzione automatica dei ripari dismessi. Per l'abbandono totale del campo, il giocatore può partire subito senza recuperare i ripari, oppure programmare una preparazione collettiva essenziale o accurata, che si svolge prima della partenza. Quando questa è conclusa, seleziona le risorse da trasportare rispettando il limite di carico. La preparazione è annullabile senza ripristinare strutture già smontate. Smontare riduce la capacità dei ripari esistenti e recupera una frazione di legname e materiali **solo dalle spese di costruzione registrate dal nuovo motore** nel registro `c.shelterRecovery`. I ripari già presenti nei salvataggi non ricevono retroattivamente un valore recuperabile inventato. La tecnologia aumenta il recupero, diminuisce il lavoro di smontaggio e rallenta l'usura dei ripari. Le risorse recuperate rientrano nelle scorte della regione e viaggiano solo tramite i limiti di carico già esistenti; non si trasferiscono automaticamente né si duplicano. Questa integrazione non modifica le abitazioni permanenti.


## Motore tecnologico a sperimentazione autorizzata (25 ottobre 2026)

La Cucitura delle pelli e le Prime abitazioni condividono ora `TechnologyEngine` nel modulo `07-lavoro-produzione.js`. Per ogni tecnologia persistono un progresso numerico, l'opportunità di sperimentazione, l'autorizzazione del giocatore e la scoperta; un registro dell'ultima prova impedisce estrazioni duplicate nella stessa alba. Esperienza passiva da lavorazioni pertinenti, ma scoperta possibile solo durante esperimenti autorizzati e con lavoro/materiali realmente spesi. Le tecnologie attive condividono un massimo del 10% dei lavoratori artigiani assegnati. Disattivare la sperimentazione conserva i progressi.

L'Atlante supporta la nuova azione dichiarativa `technology.experiment.unlock` (Cucitura o Prime abitazioni). I due eventi originali della Cucitura sono indipendenti, e un nuovo evento edilizio può aprire la sperimentazione sulle prime abitazioni. Lo sblocco effettivo è deciso dal Gioco e non dall'evento. La direttiva Artigianato mostra il selettore solo per opportunità emerse; le Abitazioni non compaiono e non vengono costruite prima della scoperta di `prime-abitazioni`. Gli eventi non applicano autonomamente consumi artigiani.

Questa integrazione è distinta dal catalogo editoriale documentale delle 7 tecnologie: il catalogo generale non applica automaticamente effetti né bonus economici. Le abitazioni consolidate e specializzate attendono ancora le rispettive scoperte.


## Catalogo tecnologie Atlante (24 ottobre 2026)

Il nuovo catalogo editoriale `miociv-technology-catalog/1.0` include 14 competenze fondamentali iniziali e 7 proposte di tecnologie significative. Nell'Atlante Studio è presente la sezione **Tecnologie** nella navigazione principale, con ricerca, schede modificabili, creazione/eliminazione e salvataggio locale. Il modulo sorgente è `Modularizzazione/src/atlante/js/17-catalogo-tecnologie.js`; i dati di partenza sono in `Modularizzazione/src/atlante/dati/technologyCatalogData.json`.

**Confine intenzionale di questa fase:** il catalogo è documentale; gli effetti sono tutti `proposto` e `parameter:null`, non vengono applicati al Gioco. È inclusa nel formato aggregato `miociv-atlas-project/1.0` come campo `technologies`: il progetto JSON e l'HTML salvato contengono eventi, istituzioni, religioni e tecnologie. I progetti precedenti senza il campo restano importabili. Il Gioco può conservare il catalogo come metadato, senza applicare effetti tecnologici. Le modifiche locali sono proprie del browser e non riscrivono l'HTML incorporato. La successiva fase sarà collegare le tecnologie a contratti di parametri del motore con validazione e migrazione esplicite; non inventare bonus multipli né sostituire l'Artigianato.

Il controllo con impronte congelate in `build-modularizzazione.yml` resta dedicato alla branch storica: sulle PR e su main operano le verifiche della pipeline permanente.

## Pipeline storica di integrazione e pubblicazione (ottobre 2026; non usarla come procedura Fase 5)

Il workflow `.github/workflows/verifica-rilascio-fix42.yml` mantiene il percorso storico per non interrompere gli eventuali controlli richiesti, ma contiene ora la pipeline permanente **Mio Civ - Pipeline permanente**.

- Su ogni PR verso `main`, indipendentemente dal nome della branch: ricostruisce entrambi gli HTML dai moduli sorgente, calcola le nuove impronte nelle copie di lavoro, verifica la build, JS/JSON, istituzioni, catalogo Atlante, browser reale, predatori, spedizioni, decisioni sociali e import/export.
- Il risultato verificato è pubblicato come **artifact** GitHub Actions. Una PR non deve modificare a mano i due HTML generati per ottenere i test verdi.
- Dopo il **merge** su `main`, lo stesso workflow ricostruisce e ricontrolla; soltanto se tutti i test passano, `pubblica-main` registra automaticamente gli HTML e le impronte nella branch ufficiale. Se non cambia nulla, non crea commit.
- Se `main` applica protezioni che impediscono ai GitHub Actions bot di fare push, la pubblicazione fallisce visibilmente e gli artifact restano disponibili; occorre autorizzare tale push o utilizzare una PR automatica. Non ignorare un job `pubblica-main` rosso.
- La suite riguarda il progetto editoriale attualmente incorporato (37 eventi), quindi quando si modifica intenzionalmente il contenuto del progetto bisogna aggiornare insieme i relativi contratti/test, non indebolire o saltare le verifiche.
- Il vecchio workflow dello Studio vuoto continua a servire le sole branch storiche; la sincronizzazione FIX42 specifica è archiviata.

### Procedura corrente (Fase 5) — sostituisce quella storica

1. Partire dal commit corrente di `main` e modificare i sorgenti `ModularizzazioneFase5/src/` in una branch candidata; con Copilot offline, partire da un kit completo con `KIT_BASE.json` che identifichi il commit di partenza.
2. Ricompilare **un unico HTML** e controllare differenze, sintassi, test di integrazione e browser pertinenti. La `strict-baseline` si applica soltanto alla Fase 5 immutata.
3. Aprire PR; attendere le verifiche della Fase 5 e la pipeline regressiva ereditata. Dopo approvazione, fare merge e controllare i job post-merge.
4. `pubblica-main` della pipeline storica è **intenzionalmente disattivato**, perché pubblicava i due vecchi HTML: non è più un criterio di rilascio. Aggiornare il manifest e gli artefatti di nuova versione con un processo di release esplicito e verificato.

La descrizione pre-Fase 5 sopra è conservata per storico (inclusi alcuni file di ottobre), non va interpretata come autorizzazione a sovrascrivere gli HTML precedenti.

## Eventi ordinari: Atlante proprietario della presentazione (24 ottobre 2026)

I motori rimangono proprietari della simulazione, ma le schede decisionali ordinare vengono presentate dal catalogo importato dall'Atlante.

- **Predatori senza scheda Atlante:** il motore simula automaticamente la risposta conservativa (`riparo` presso il campo; `ritirata` durante caccia e raccolta); non apre una finestra nativa. I vecchi salvataggi con un incidente già pendente possono concludere con una sola scelta neutra di sicurezza.
- **Spedizioni senza scheda Atlante:** i cinque incidenti decisionali non aprono la vecchia interfaccia nativa; viene applicata una sola volta la prima opzione conservativa del motore, con annotazione nel registro di spedizione. I pendenti delle vecchie partite possono essere conclusi con una scelta di sicurezza, senza testi nativi.
- **Atlante installato:** scelte e descrizioni provengono dal catalogo; il motore continua ad applicare ferite, morti, ritardi e altre conseguenze secondo le meccaniche originarie. I test Chromium regressivi verificano sia il catalogo completo sia l'assenza della scheda.

L'assenza editoriale non disattiva il rischio reale né significa che tutti gli eventi siano stati testati in ogni condizione casuale. Tutorial e Origini conservano il trattamento speciale: Tutorial in Atlante, inizializzazione delle Origini nel motore.

## Rilascio integrato FIX42 + Atlante progetto 23 ottobre 2026

**Fonte ufficiale:** sorgenti in `Modularizzazione/src/`, configurazioni in `Modularizzazione/config/`, HTML autonomi in `Modularizzazione/dist/`. La branch di integrazione è `release/fix42-atlante23-ci-20261024`, PR #29. La sezione storica successiva descrive le release precedenti e non sostituisce questo stato aggiornato.

- **Gioco:** versione FIX42, HTML `Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html`; blob Git `3f907b4477d30fa3bb82c26fa1561c209096ca10`, 1.697.510 byte.
- **Atlante Studio:** progetto editoriale del 23 ottobre con 37 eventi, 4 istituzioni e 20 contesti religiosi; HTML `Modularizzazione/dist/MioCiv_Atlante_Modulare_CANDIDATO.html`; blob Git `d93086b4317741df0ca49a98bc9941e16652153d`, 597.154 byte. La differenza rispetto all'HTML originario è la correzione del controllo interno del registro.
- **Registro universale:** 128 parametri, 32 operazioni condivisi e verificati.
- **Test CI superati:** ricostruzione byte per byte degli HTML, parsing JS/JSON, test istituzioni e contratti, avvio Chromium offline, sonde Gioco e Atlante, 15 albe simulate, salvataggio e caricamento base, modifica/esportazione/reimportazione del progetto Atlante, tre incontri predatori, cinque tipi di incidenti di spedizione e decisione sociale con controllo di mancata doppia applicazione.
- **Test storico escluso:** `test_studio_clean.mjs` richiede uno Studio inizialmente vuoto ed è incompatibile con il progetto editoriale incorporato del 23 ottobre. Resta disponibile per le branch precedenti; non costituisce un test della release attuale.
- **Limiti della certificazione:** non tutte le combinazioni di scelte, salvataggi reali storici e simulazioni prolungate sono state testate. Le prove degli incidenti di spedizione verificano le risoluzioni deterministiche selezionate, non l'intera distribuzione probabilistica degli esiti.

Per nuove modifiche leggere `Documentazione/ISTRUZIONI_IA.md` e `Documentazione/ARCHITETTURA.md` prima di intervenire. Non aggiungere effetti duplicati tra catalogo editoriale e motori nativi.

---

## Architettura ufficiale dal 20 ottobre 2026

**Fonte tecnica per le modifiche future:** `Modularizzazione/src/` con ordinamento `Modularizzazione/config/`, generatore `Modularizzazione/tools/build.py` e HTML autonomi in `Modularizzazione/dist/`.

La base funzionale adottata per lo sviluppo e **Gioco v1.62.101** e **Atlante v5.64**: rispettivamente identici alle candidate B14B/12H v1.62.100 e v5.63 (tentativi B14B/12I ripristinati). La loro integrazione funzionale completa NON e ancora certificata.

Gioco: `Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html` (Git blob `92d918a9d4d5c7c9ed591075b19ce665f3c6887e`).
Atlante: `Modularizzazione/dist/MioCiv_Atlante_Modulare_CANDIDATO.html` (Git blob `031a1ad1d06ae0f18b9c30a061380a831847acdf`).
Entrambi HTML autonomi, senza risorse JS/CSS esterne. Il termine CANDIDATO nel filename mantiene esplicito lo stato funzionale non ancora collaudato esaustivamente.

**Test eseguiti:** ricostruzione byte per byte, parsing 6 script JS e 7 JSON, apertura Chromium offline, 13 sonde runtime, build CI. **Non eseguiti:** simulazioni complete di tutte le scelte native, vecchi salvataggi reali, parametrizzazione esaustiva delle 11 schede sociali.

I precedenti HTML ufficiali v1.61/v3.1 non vengono cancellati né modificati. I testi storici qui sotto sono lo snapshot precedente, NON la fonte per i futuri sviluppi.

## Prossima fase
Completare la parametrizzazione delle 11 schede sociali nei sorgenti modulari, poi predatori, spedizioni, ritorni, origini e segnali.

---

# Archivio — stato approvato al 18 ottobre 2026

**Snapshot:** 18 ottobre 2026  
**Versione gioco di riferimento:** **v1.61, Coorti, nutrizione e tradizioni**, HTML unificato con supporto a slot Atlante.  
**Versione Atlante di riferimento:** **v3.1, «L’Uno e i Molti» allineato**, ufficiale.  
**Ultima promozione:** 18 ottobre 2026 — Atlante v3.1 approvato dopo prova manuale dell'interfaccia, esportazione dei testi e importazione nel gioco; codice del gioco v1.61 non modificato.

## File ufficiali correnti

- `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`
- `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`

Gli hash esatti sono riportati in `MANIFEST.json` alla radice del repository. **Questo elenco va aggiornato a ogni nuova versione approvata.**

## Componenti presenti nel codice del gioco

| Sistema | Stato rilevato dalla sorgente |
|---|---|
| Mondo procedurale / scenario di riferimento | `WorldGen`, modelli regionali integrati e scenario Excel a 10 regioni |
| Fauna ed ecosistemi | `FaunaEngine`, rigenerazione/risorse, predazione e dispersione |
| Economia e lavoro | `EconomicVBA`, `WorkEngine`, raccolta, attrezzatura, agricoltura, allevamento, pesca |
| Coorti di lavoro | `WorkCohorts`, ripartizione per fascia d’età e sesso |
| Consuetudini del lavoro | `WorkCustom`, permessi per tipo di attività e sesso, senza professioni individuali |
| Nutrizione v1.61 | `NutritionCohorts`, debito medio per mese d’età × sesso; collegamento a lavoro, fertilità e rischio |
| Diritto alimentare | `FoodDistributionEngine`, regole precedenti e ramo di precedenza ai cacciatori effettivamente assegnati |
| Eventi sociali | `SocialEngine`, scelte formative e memoria |
| Nuovi eventi importati | `EventAdapter`, formato `miociv-event-pack/2.0` |
| Testi originali | `NativeSlots`, formato `miociv-native-slots/2.0` |
| Vecchi testi importati | `NativeNarratives`, formato `miociv-native-texts/1.0` |
| Partite | Stato applicativo `S`; esportazione/importazione JSON e salvataggio nel browser |

**Questa tabella attesta la presenza del codice, non una validazione esaustiva di tutte le combinazioni di gioco.**

## Verifica di coerenza e prove di rilascio

- Il registro degli slot stabili compare **in entrambi i file** ed elenca **43 schede**; in questo snapshot le due strutture coincidono.
- Il gioco impiega il salvataggio locale `miociv-v110-social-local`; le personalizzazioni degli slot usano inoltre `miociv-native-slots-global-v2`.
- L’Atlante v3.1 salva il lavoro editoriale in `miociv_atlante_eventi_v3_1`, con lettura/migrazione conservativa degli archivi v3.1 candidati, v3.0 e delle precedenti chiavi legacy; i vecchi salvataggi non vengono cancellati.
- L’esportazione **“Testi collegati al gioco”** dell’Atlante usa il formato `miociv-native-slots/2.0`, importabile dal gestore **“Testi con ID stabili”** del gioco.
- Test statici: registri coincidenti (43 schede), JSON valido e sintassi JavaScript dei due script Atlante controllata con parsing V8; hash e dimensioni dell'HTML ufficiale registrati nel manifest.
- Test manuali svolti dall'utente sulla candidata: apertura dell'Atlante e visualizzazione della terza scelta «Nutrire prima chi va a caccia»; esportazione di un JSON `miociv-native-slots/2.0` con **1 patch** e nessun avviso; importazione del JSON nel gioco v1.61 con conferma **«1 collegamento stabile»**.
- **Non eseguiti:** test della terza scelta visualizzata durante una partita effettiva, recupero di un autentico vecchio progetto JSON v3.0 con modifiche personalizzate, test interattivo separato dell'HTML finale dopo il cambio dei soli riferimenti di versione/chiave di salvataggio.

## Problemi aperti / rischi documentati

**P2 — Copertura degli slot non uniforme.** Le 43 schede hanno una voce di registro, ma non tutti i frammenti storici estratti dall’Atlante sono collegati a una posizione effettivamente modificabile del gioco. Le schede vecchie e i campi “testi da identificare” non garantiscono sostituzioni visibili.

**P3 — Dati narrativi del browser separati dal codice.** I testi personalizzati tramite import e le modifiche editoriali dell’Atlante non sono automaticamente inclusi negli HTML di questa cartella. Nessun JSON personale definitivo è incluso nello snapshot.

**P4 — Compatibilità futura.** La lettura di vecchie partite e dei JSON esterni va verificata dopo qualsiasi intervento su schema di stato, sistemi nutrizionali, eventi o salvataggi. Non è sufficiente la sola sintassi valida.

## P1 — Disallineamento narrativo «L’Uno e i Molti»: risolto nell'Atlante v3.1

La terza scelta editoriale ora descrive «Nutrire prima chi va a caccia» e mantiene l'ID storico `garantire-un-primo-aiuto-senza-impo` per il collegamento posizionale col motore v1.61 (`reciprocita`, effetto `priorita_cacciatori`). Il JSON esportato è stato accettato dal motore con un collegamento stabile. Il testo predefinito dell'esito mantiene i dettagli dinamici del diritto alimentare tramite `{{originale}}`.

**Approvazione:** Atlante v3.1 pubblicato in `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`; Atlante v3.0 conservato nella cronologia GitHub (versione precedente). Candidata revisionata conservata in `Atlante/Candidati/`. Il gioco v1.61 resta invariato; il suffisso `Atlante_v3_0` del suo nome è storico e non indica che occorra usare l'editor v3.0.

**Limitazioni residue:** la compatibilità degli ID è statica e la verifica manuale di importazione non dimostra che ogni sostituzione appaia nel momento corretto del gioco. Rimangono da verificare il comportamento dinamico nell'evento, la migrazione con un vero progetto storico personalizzato e l'interfaccia del file finale in un browser.

## Prossima attività consigliata

Testare la visualizzazione dell'evento «L’Uno e i Molti» in una partita di prova e la migrazione di un autentico progetto editoriale v3.0 con personalizzazioni. Successivamente ampliare la copertura degli altri slot e le prove di regressione, senza alterare le meccaniche nutrizionali del gioco v1.61.

## Da aggiornare alla prossima consegna

```text
Ultima versione candidata:
Versione approvata:
File ufficiale gioco:
File ufficiale Atlante:
Documento aggiornato da:
Data:
Test eseguiti:
Problemi aperti:
```

### Tempo assoluto e calendario conosciuto — integrazione del 27 ottobre 2026

- **Tempo assoluto del motore:** dalla prima alba fino al massimo di **300 anni complessivi**, conteggiati secondo il calendario interno reale del Gioco. Questo limite non dipende da tecnologie, eventi, calendari adottati o perdita delle conoscenze; non va azzerato o posticipato.
- **Percezione della comunità:** inizialmente il giocatore vede soltanto riferimenti temporali effettivamente conosciuti (albe, stagioni, ricorrenze). Non esporre un anno assoluto onnisciente nell'interfaccia ordinaria.
- **Misurazione degli anni:** il conteggio calendariale esplicito emerge da una o più conoscenze/tecnologie da progettare nell'Atlante con osservazioni, prove e condizioni coerenti; non rappresenta uno sblocco automatico a data fissa.
- **Epoca del calendario:** quando la comunità adotta una datazione, il calendario visibile può partire da un nuovo riferimento (es. Anno 1 della prima datazione), senza rivelare retroattivamente i decenni assoluti trascorsi. Eventuali revisioni o calendari alternativi non mutano il tempo simulato.
- **Fine partita:** raggiunti 300 anni assoluti, il Gioco conclude e genera l'epilogo; non è necessario che la comunità abbia imparato a contare gli anni. L'epilogo può utilizzare i dati storici interni, distinguendo la ricostruzione finale dal sapere posseduto durante la partita.

**Stato:** principio progettuale vincolante; il calendario culturale e il blocco automatico a 300 anni non sono per questo dichiarati implementati o testati.
