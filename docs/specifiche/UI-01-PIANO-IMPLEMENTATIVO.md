# UI-01 — Piano implementativo e matrice operativa dei collaudi

**P04.5 — Gate integrale PASS e consolidamento.** Gate del 3 dicembre 2026. UX.10–15, R1 e filtro territoriale trasversale implementati; FIX-01/02 superati; 64 rifiniture (41 + 23) approvate definitivamente. Runtime `2c84d93e652f87fd06e0cb54a1ef4561ae577f54`, certificato su `023ace743708b6201caa99d59fadec4a05b027ed` (solo stato manifest e documentazione). HTML 3.911.697 byte, SHA-256 `068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47214055577): P04.2–5 184/184 VM, 157/157 Chromium, zero errori pagina; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47214055680), 1394,068 s netti, full senza esclusioni adattive. Filtro territoriale ordinario/tecnico e rioccupazione PASS nel perimetro provato. PR.12 riconciliata su fixture, salvataggio manuale assente. Cronologia DEV PASS 880,417/900 s (margine 19,583 s): rischio PERF-02 ricorrente, nessuna causalità accertata. [Rapporto di consolidamento e limiti](../audit/UI-01-P04-5-CONSOLIDAMENTO.md). **Prossima P04.6, non avviata:** integrazione complessiva UX.1–15, R1/R2, riconciliazione P04-A01–17, accettazione manuale mirata e gate integrali sul candidato effettivo. P04 complessiva non certificata; STOCCAGGIO-01, PERF-02 e nuove meccaniche separate. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.4 — Gate integrale PASS e consolidamento, 3 dicembre 2026.** UX.6–9 implementate; 24 rifiniture FINAL-POLISH-01 approvate definitivamente dal giocatore. Runtime `9c26bd6d266fb999e42991c3dd208e20e6382b29`, certificato su `7267394356108b9c5e2c1c6f17c1791a3c0c18f2` (solo stato manifest e documentazione). HTML 3.876.913 byte, SHA-256 `34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173361): P04.2–4 116/116 VM e 92/92 Chromium, zero errori pagina; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173314), 1001,677 s netti. Cronologia DEV PASS 623,516/900 s (margine 276,484 s): risultato migliore della P04.3, nessuna causalità accertata; PERF-02 separata. [Rapporto di consolidamento e limiti](../audit/UI-01-P04-4-CONSOLIDAMENTO.md). **Prossima P04.5, non avviata:** UX.10–15, R1 e filtro trasversale delle scorte nei soli campi abitati anche in Vista tecnica; nessuna perdita di stato alla rioccupazione. P04.6 ancora pendente; P04 complessiva non certificata. STOCCAGGIO-01 e nuove meccaniche separate. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.3 — Gate integrale PASS e consolidamento, 3 dicembre 2026.** UX.3–5 e R2 implementate; 35 rifiniture FINAL-POLISH-01/02 approvate definitivamente dal giocatore. Runtime `ef8cecef10efa5c832d748cc71843521320f83a5`, certificato su `d762fcda171bc315da471f5443460cc2b20ade8c` (solo stato manifest e documentazione). HTML 3.853.353 byte, SHA-256 `c21fa5a39b4b20a2b33641c8e7319ec4db197075d112a262a0df9acc7c10aade`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497751): P04.2–3 64/64 VM e 54/54 Chromium, zero errori pagina; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497762), 1425,240 s netti. Cronologia DEV PASS 892,397/900 s (margine 7,603 s): osservazione PERF-02, non bloccante, nessuna causalità accertata né aumento timeout. [Rapporto di consolidamento e limiti](../audit/UI-01-P04-3-CONSOLIDAMENTO.md). **Prossima P04.4, non avviata:** UX.6–9 (demografia, spirito, abilità, capacità lavorativa). R1, filtro scorte trasversale P04.5 e P04.6 ancora pendenti; P04 complessiva non certificata. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.2 — Gate tecnico PASS e consolidamento, 3 dicembre 2026.** UX.1–2 implementate e approvate graficamente (FINAL-POLISH-01/02, GUI-COMPACT-01, GUI-ICONS-01); FIX-01 certificata su `f0ce9e69fff3ec25428837aac78a3c6ce93e02e4` (solo CSS: DEV escluso dal layout compatto, grafica ordinaria preservata). HTML 3.837.100 byte, SHA-256 `bd5001e30f44209738542d5cce40b544f0d3f1990754b65d95631aaa7cc96d8e`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117747919): P01.5C 127/127, P04.2 17/17 VM e 13/13 Chromium; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117748152), 1010,777 s netti, cronologia 631,102/900 s. [Rapporto di consolidamento e limiti](../audit/UI-01-P04-2-CONSOLIDAMENTO.md). Standard permanenti: ManagementIcons, intestazione compatta, uso orizzontale, indicatori principali chiari, macro-gruppi distinti, niente testi ridondanti; DEV e narrativa preservati. **Prossima P04.3, non avviata:** UX.3–5 e R2. P04.4–6, R1 e filtro scorte trasversale P04.5 ancora pendenti; P04 complessiva non certificata. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.2 — Candidata GUI-ICONS-01 approvata graficamente dal giocatore, 3 dicembre 2026.** UX.1–2 implementate; FINAL-POLISH-01/02, GUI-COMPACT-01 e GUI-ICONS-01 accettate. Standard permanente: intestazione compatta, utilizzo dello spazio orizzontale, nessuna introduzione ridondante, indicatori principali chiari, pittogrammi SVG monocromatici condivisi. HTML 3.836.502 byte, SHA-256 `38f31acbf6b4bc037704336de2a96169f880e6f48b0304665305e75add8144a9`. Build strict-release e 33 gruppi VM riportati PASS nel collaudo locale; browser locale non eseguito con successo, accettazione grafica distinta dalla certificazione. Pubblicazione candidata e gate CI da verificare; P04.2 non ancora certificata, P04.3 non avviata. Riferimento: [rapporto GUI-ICONS-01](../collaudi/UI-01-P04-2-GUI-ICONS-01.md). Nessuna nuova formula o motore; main protetto. Le note sottostanti sono storiche.

**P04.1 — Consolidamento progettuale definitivo, 3 dicembre 2026: 15/15 anteprime APPROVATE.** [Specifica attuativa vincolante](UI-01-P04-1-SPECIFICA-ATTUATIVA.md): UX.1–UX.9 Comunità, UX.10–UX.15 Risorse e attività, Infrastrutture riuso P03; linguaggio naturale UX-01/NUM-01, scorte dei territori disabitati completamente escluse dalle viste giocatore (anche tecniche) senza alterare il motore, stoccaggio protetto cibo/foraggio già esistente distinto da riserve, viaggio e scorte separati. STOCCAGGIO-01 futuro, fuori P04. Fonti canoniche, R1/R2, tranche P04.2–6 e criteri P04-A01–17 definiti; verifiche puntuali delle fonti da eseguire durante le tranche. **Prossima P04.2, non ancora avviata**: UX.1 Panoramica e UX.2 Bisogni. Nessuna modifica runtime, HTML, manifest, workflow o test; nessuna nuova certificazione. P03 resta certificata; main protetto, P05/P06 non anticipate. Le note sottostanti sono storiche.

**P04 — Avvio progettuale, audit preliminare P04.1, 3 dicembre 2026.** Base P03 certificata e consolidata `9ae1c6c2408a1b859e05bdb461581da747e3e461`; prodotto e gate invariati. [Audit e proposta di suddivisione](../audit/UI-01-P04-1-COMUNITA-RISORSE-LAVORO.md). Fonte canonica P02/P03, distinzione condizioni umane/mezzi/risultati, riuso NavigationRouter e WorkDashboard, C01–C12/E02–E08/B11/F03–F04, R1/R2. La suddivisione e le anteprime UX restano da approvare; nessun codice, nuova meccanica, nuovo registro o collaudo eseguito. P05/P06 e main esclusi. Le note sottostanti sono storiche.

**P03 — Gate di pacchetto PASS, P03.5 conclusa e P03 consolidata sul candidato, 3 dicembre 2026.** Riconciliazione TB01–TB12, TC06 (perimetro P03), TA09, INF-01–12, Q01/Q02, contratti precedenti: [rapporto finale e limiti](../collaudi/UI-01-P03-5.md). Candidata certificata `04adce7c0838a2922d5053ee9eab8e8da94c5627`, HTML 3.805.270 byte SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; [cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162), P03.2A 29/57, P03.2B 38/67, P03.3 28/15, P03.4 43/118 (VM/Chromium); [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225). Stesso runtime, manifest, test e workflow: riuso dei gate già verificati, nessuna nuova esecuzione. Accettazione manuale del giocatore FIX-02; scenari manuali individuali non attestati restano tali. Nessuna lacuna operativa bloccante emersa nel perimetro candidato. **Prossima P04, non avviata**: completare C06/B11 nelle viste Comunità/Risorse, includendo due rilievi non bloccanti P03.5 (lessico collettivo nelle Direttive e zero/missing nella preesistente protezione Artigianato), non nuove formule. PERF-02 separato, cronologia 862,484/900 s. Q02.8 non richiede compatibilità dedicata vecchie partite; SAVE-01 della candidata resta vincolante. Main non promosso, P05–P06 non avviate; note sottostanti storiche.

**P03.4 — FINAL-POLISH-01 FIX-02 consolidata e certificata, 3 dicembre 2026.** Runtime `8c7fa2a5f6d09780728140df70b700b7be6d79ec`, certificato su `04adce7c0838a2922d5053ee9eab8e8da94c5627` (solo asserzioni/selettori pertinenti, impronte TEST-01 e rapporto). [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162): P03.4 43/43 VM e 118/118 Chromium, zero page errors; [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225) 39/39, 1375,056 s netti, profilo full senza esclusioni adattive. Build canonica 284 parti, 3.805.270 byte, SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; differenziale integrale live/raw e RNG PASS nel perimetro provato, 527.340 byte per entrambe le versioni. Il giocatore ha approvato FIX-02 dopo il collaudo; le prove manuali individuali non documentate non sono trasformate in PASS specifici. [Rapporto e limiti](../collaudi/UI-01-P03-4-FINAL-POLISH-01-FIX-02.md). **P03.4 chiusa sul candidato; P03.5 avviata come integrazione e riconciliazione delle evidenze** [matrice iniziale](../collaudi/UI-01-P03-5.md). P03 complessiva non ancora chiusa, P04–P06 non avviate; PERF-02 separato, cronologia 862,484/900 s (margine 37,516 s). Nessun cambiamento a runtime, motori, manifest, salvataggi o main in questo consolidamento. Le voci precedenti sono checkpoint storici.


> **P03.3 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime `5366403b3e06b1c5ae00fe03ba5ad01c22a793c4`, certificato nel perimetro collaudato su FIX-01 `d557ca01253098833318a76f67a94165da7c220a` (solo selettori browser e impronta TEST-01). [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46916455493), tentativo 1, P03.3 28/28 VM e 15/15 browser, zero page errors; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46916455630/attempts/2), tentativo 2, 1360,783 s netti. Cronologia 857,448 s su limite invariato 900 s (margine 42,552 s); tentativo 1 timeout a 900,022 s, 37 PASS/1 FAIL/1 non eseguito. HTML 3.742.869 byte, SHA-256 `fd439b936ff3d5c19c21b6d803995f39e6b6b4e2b7f99fb589de0cb69dff4739` invariato in FIX-01. Q02.1–8 implementate nel perimetro verificato, differenziale a politiche identiche, SAVE-01 IndexedDB e retry PASS; nessuna garanzia aggiuntiva per vecchie partite. **PERF-02: debito prestazionale non bloccante**, da profilare con Codex in intervento separato; variabilità del runner fortemente indiziata ma non dimostrata, mantenere limite 900 s, retention 360, asserzioni e motori. Prossimo P03.4 interfaccia infrastrutturale con Codex, non avviata; P03.5, gate complessivo P03 e main non promossi. [Rapporto e limiti](../collaudi/UI-01-P03-3-FIX01.md).

> **P03.3 — Q02.1–Q02.7 APPROVATE, Q02.8 revisionata dal giocatore, 2 dicembre 2026.** Nuove partite: Costruzione resta 0, nuove opere 1 e manutenzione 1, tutte le preferenze collettive di riparazione 1, ordine canonico a parità di priorità; algoritmo di ripartizione e precedenze invariati, override espliciti/eredità, condizioni e coefficienti canonici, distinzione cause reali e impedimenti. Q02.8: nessuna compatibilità/migrazione dedicata delle vecchie partite richiesta per questo intervento; conservare gli override espliciti, SAVE-01 e la persistenza della candidata corrente, non revocare Q01 o eliminare normalizzatori estranei. Checkpoint progettuale storico, superato dal gate P03.3 sopra; main protetto. [Contratto](UI-01-P03-3-MANUTENZIONE.md).

> **P03.2B — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime pubblicato `1880f01d087bdf1a0b3e347f570b80a1dc2f5681`, certificato su FIX-01 `0e7b1fa45b50f4df59b9db3fda0fe79b39a6f74d`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530506), [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530564), entrambi tentativo 1; P03.2B 38 VM/67 browser, P03.2A 29/57 e precedenti superati. L4 1131,909 s netti; cronologia 707,145 s entro 900 s, SAVE-01 DEV 10,015 s PASS. HTML 3735933 byte SHA-256 `2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5` invariato in FIX-01. Registro permanente infrastructureInventory v1, storico 360 albe; fixture 818: 360 righe 110902 byte, patrimonio immutato count 10; differenziale browser alba 16 +1165 byte (383093→384258), solo campi B autorizzati proiettati. FIX-01 ha corretto il confronto storico P02.4C e rafforzato la verifica staging DEV, senza modifiche runtime o timeout. Q01.1–8 implementate e gate superati nei perimetri collaudati; P03.2 conclusa su candidata, non certificazione globale UI-01 né promozione main. Prossimo P03.3: definizione attuativa Q02, da approvare prima di modificare default o bilanciamento. [Rapporto](../collaudi/UI-01-P03-2B-FIX01.md).

> **P03.2B — Q01.1–Q01.8 APPROVATE (8/8), 2 dicembre 2026.** P03.2A certificata, debito replay B/C recuperato. Ogni lotto permanente completato equivale a una struttura; usura e riparazioni non ne modificano il numero; smontaggio progressivo con residuo persistente e rimozione contabile per unità complete, conversioni senza aumento del numero; capacità nominale registrata alla costruzione e ridotta dalle rimozioni effettive; legacy senza conteggi inventati; patrimonio abbandonato persistente e nascosto ordinariamente; contabilità aggregata permanente e storico statistico 360 albe. Implementazione P03.2B autorizzata, non avviata. Preservare risultati operativi, SAVE-01 e RNG deterministico dei test; Q02, grafica e promozione main escluse. [Decisioni](UI-01.md#q01--risoluzione-attuativa-p032b-2-dicembre-2026). [Contratto](UI-01-P03-2-CONTABILITA.md#6-consolidamento-vincolante--q011q018-approvate-il-2-dicembre-2026).

> **P03.1 — Audit statico completato; P03.2 preparata, 2 dicembre 2026.** Inventario 285 sorgenti ricostruito e confrontato con candidata; produttori diretti e indiretti analizzati, 99 eventi/176 azioni canoniche senza scritture dirette ai campi infrastrutturali nei payload. Ripari provvisori distinti dal patrimonio permanente; default professione Costruzione zero conservato. P03.2A: registrazione reale dei lotti e copertura, senza modifiche operative; P03.2B: conteggio fisico aggregato dopo approvazione della convenzione lotto/unità e trattamento delle frazioni non identificabili. Nessuna deduzione retroattiva o arrotondamento; A09 non sostituito tacitamente. Q02 default e migrazione conservativa da verificare in P03.3. Debito replay deterministico resta aperto. Nessuna modifica runtime o test P03 eseguito. [Audit](../audit/UI-01-P03-1-INFRASTRUTTURE.md). [Contratto P03.2](UI-01-P03-2-CONTABILITA.md).

> **P02 — Gate di pacchetto PASS e consolidamento, 2 dicembre 2026.** Candidata certificata `16ea86bb0a99dfb6a0daff244bfdb14ed8921aea`, HTML invariato da P02.5, SHA-256 `636c8eaacd9eaa5dd50583b79187e2a48620a50e11b83c51a1e248b58ef0d144`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46847096235) 167 gruppi VM e 558 controlli browser, zero page errors; [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46847096203) 39/39, 1318,668 s netti, cronologia 822,409 s entro 900 s. Integrazione P02.6 all'alba 818: 1800 punti misurati (5 serie di 360), 458 albe scadute, nessuna lacuna nelle serie collaudate, 4 fatti fondamentali di cui 2 anteriori alla finestra, 102 occorrenze, parità dopo reload. TEST-01: cinque impronte policy riallineate, warning hash risolto, shadow-only e regressione completa invariati. **Debito diagnostico non bloccante approvato dal giocatore:** il replay storico B/C [46852688516](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46852688516) resta FAIL; confronti per percorso con hash verificati: parità fino a 100, a 250/500 23 differenze (21 social, 2 feed), a 818 e dopo reload 21 social. Solo origine religiosa, rito, credenze e testi collegati; protectionStock era l'unica esclusione autorizzata. SacredContext20.choose usa Math.random ponderato, sorgente identica B/C/P02.6, replay agricolo non controlla il sorteggio; evidenza coerente con casualità non controllata, non prova definitiva di parità a casualità identica. Al prossimo collaudo pertinente predisporre replay diagnostico con stessa sequenza pseudocasuale riproducibile, continuità attraverso reload, verifiche delle estrazioni e confronto integrale fino a 818; nessuna modifica al gioco, nessuna esclusione aggiuntiva, nessun PASS anticipato. Il debito non impedisce il passaggio a P03 perché entrambi i gate obbligatori correnti sono PASS. Prossimo P03 — infrastrutture e manutenzione, Q01/Q02, conservare tutti i contratti P01/P02. Nessuna certificazione globale UI-01, main protetto invariato. [Rapporto](../collaudi/UI-01-P02-6.md).

> **P02.5 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime `47777c8bfefebc5802fd26a485bc9651ab9bdfa0`, certificato su FIX-01 `b6a5ed011b3f72e1caf1398080a2baf27ce21ec3`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46795351663): P01 VM/browser 55/55 e 365/365; P02.2 19/19 e 12/12; P02.3 15/15 e 27/27; P02.4A 15/15 e 30/30; P02.4B 13/13 e 37/37; P02.4C 16/16 e 39/39; PERF-01 8/8 e 15/15; P02.5 26/26 e 33/33; complessivi 167 gruppi VM, 558 controlli browser, zero page errors. [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46795351667) 39/39, 1090,704 s netti, cronologia 681,542 s entro 900 s, nessuna esclusione. P02.5 differenziale reale albe 11–16 con trasferimento, parità completa live/raw senza esclusioni, reload e proiezioni pure PASS; 381992 byte finali identici, delta 0. VM 337692 byte identici, 360 punti in 5,650 ms nella fixture. PERF-01 nativo a 818: 360 consuntivi per ciascuno dei quattro registri, prima alba 459, payload 6018389 byte, reload PASS. Nessuna nuova persistenza. Restano aperti warning policy TEST-01 e divergenza delle impronte del vecchio replay lungo; riesame in P02.6 senza nuove funzionalità. Prossimo P02.6: integrazione e certificazione P02, verifica trasversale OBS/TA e contratti precedenti; Q01/Q02, grafica e avvisi persistenti restano alle tranche successive. Main protetto, nessuna certificazione globale UI-01. [Rapporto](../collaudi/UI-01-P02-5.md).

> **P02.4 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime PERF-01 `cde75dee80b4a51fb3dea521cd9780943b6900ef`, certificato su FIX-01 `3d43c68ba0f375c753325a99760ff1843270733d` (solo correzione fixture, registro TEST-01 e rapporto). [CI cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46785761206): P01 browser 365/365; P02.2 VM/browser 19/19 e 12/12; P02.3 15/15 e 27/27; P02.4A 15/15 e 30/30; P02.4B 13/13 e 37/37; P02.4C 16/16 e 39/39; PERF-01 8/8 VM e 15/15 browser, zero page errors. [L4 canonica PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46785761188) 39/39, 915,923 s netti, cronologia 557,395 s entro timeout originario 900 s, esclusioni disabilitate. Finestra statistica di 360 albe (A05/OBS-10 revisionati): confine 360/361, conservazione fondazione, lettori puri, reload, fallimento commit e retry 362, parità live/raw dopo sola proiezione autorizzata PASS. Prova VM lunga: 6.914.033 → 3.193.733 byte a 818, sette checkpoint identici dopo proiezione. Scenario nativo a 818: prima alba 459, quattro registri con 360 consuntivi, payload 6.018.253 byte (6.017.788 dopo operazione finale/reload); 284,061 s cumulativi per 796 tick. Confronto indicativo con replay illimitato 9.967.133 byte e 425,541 s, runner diversi e precedente hash lungo non spiegato: non è una certificazione di parità lunga browser né misura controllata della velocità; la parità al confine e la prova VM lunga sono invece certificate. Warning preesistente registry/policy hash mismatch fase5.test_contratti_motori resta debito separato; nessuna esclusione. P02.4 chiusa per il perimetro osservativo collaudato. Prossimo P02.5: copertura e lacune, proiezioni/ambiti degli storici recenti, archivi fondamentali e identità fatti/episodi, senza aggregazione statistica illimitata, senza nuovi motori, senza anticipare Q01/Q02 o grafica. P02.6 integra e certifica P02; P02 complessivo e UI-01 non ancora certificati, main protetto invariato. [Rapporto](../collaudi/UI-01-P02-4C-PERF01.md).

**P02.4C — collaudi funzionali PASS prima di PERF-01.** Commit `3f372d8eb126e8b826a022ca03d1593957c1dad8`, cumulativa PASS, L4 39/39 al tentativo 2, chiusura prestazionale sospesa. [Rapporto](../collaudi/UI-01-P02-4C.md).

**P02.4B — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `7d4de81acbd332186d9ca85bfc19c1d78a7b70d1`, collaudato su `9239fd182f7b975491865277bbc5b2b8b0fd9d59`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46513913389) P01 browser 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, P02.4B VM 13/13 e browser 37/37, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46513913417) 39/39, 808,957 s netti, nessuna esclusione. Scenario albe 11–16: partenza effettiva dopo lavoro, parità live/raw escluso solo workLife, reload e retry IndexedDB PASS. Delta raw finale +11258 byte, registro 11246 byte. Warning preesistente registry/policy hash mismatch fase5.test_contratti_motori: profilo full, esclusioni disabilitate; debito tecnico separato. P02.4C autorizzata; P02.4/P02 non certificati, main invariato.

> **Consolidamento del 30 novembre 2026 — APPROVATO.** Il giocatore ha approvato Q01 e Q02 e successivamente l'intero piano. Le formulazioni propositive e le questioni di approvazione presenti nel rapporto originario costituiscono traccia storica; prevale il [registro di approvazione nella specifica canonica](UI-01.md#consolidamento-audit-e-piano--30-novembre-2026). Q01: contabilità aggregata delle strutture realmente costruite e superstiti, distinta da capacità nominale, effettiva e conservazione; usura non equivale a perdita di unità, operazioni reali aggiornano i contatori, nessuna ricostruzione fittizia dei salvataggi legacy. Q02: manutenzione automatica nel lavoro normale dei costruttori, nel rispetto di lavoro, materiali, direttive generali/regionali e preferenze collettive, esclusa nei territori abbandonati; niente lavoro gratuito, riparazioni a distanza o nuovi coefficienti di deterioramento. Le semantiche di dettaglio (zero, precedenza, eredità, lotti, conversioni e rimozioni) sono da specificare e verificare in P03, non decisioni progettuali da riaprire. Q03–Q05 sono verifiche tecniche dei pacchetti pertinenti; Q06 chiuso per acquisizione e indicizzazione statica. Nessun test runtime UI-01 è certificato. Nessuna implementazione avviata da questo commit documentale.


**Proposta per approvazione**, base `7bd8abf`, design `f95d9b4`. Nessun codice prodotto. Le decisioni approvate non vengono riaperte; le attribuzioni di pacchetto e le procedure sono proposte tecniche. I riferimenti numerici indicano `src/gioco/runtime/NNN-*.jsfrag`; percorso base `ModularizzazioneFase5/`. I collaudi di candidata sono tutti DA ESEGUIRE.

**P01 — GATE DI PACCHETTO PASS, 30 novembre 2026.** Candidata certificata per il perimetro P01: `eaf670c7e6121e99c9b33f4179fce96fe2c9a1a5`. [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113836) 365/365 (8+8+24+121+77+127), zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113849) 39/39 PASS, 800,274 s netti, nessuna esclusione. Collaudo manuale riferito dal giocatore FIX-02 33/33 e finale FIX-05 10/10, nessuna osservazione finale; MA-01–MA-04 chiuse. La revisione F01 conserva gestionali/DEV scuri e narrazione in pergamena. P02 è il prossimo pacchetto autorizzato dal gate, non ancora implementato. Conservare router, memoria transitoria, pausa, guardie operative, modalità indipendenti, salvataggi e motori. Non equivale a certificazione globale UI-01, L1 o promozione main; main resta `7bd8abf65f88648c9b97aefebe170268668eb05d`.

[Rapporto conclusivo e matrice delle evidenze P01](../collaudi/UI-01-P01-5C.md#chiusura-gate-di-pacchetto-p01--30-novembre-2026). I checkpoint precedenti sono storici.

## 1. Pacchetti e gate

Sequenza P01 → P02 → P03 → P04 → P05 → P06. Le responsabilità trasversali compaiono in più pacchetti; ciascuna decisione ha un gate finale e non viene certificata soltanto perché un componente di base è disponibile. P01 può essere progettato tecnicamente senza risolvere Q01/Q02, ma nessuna implementazione prima di approvazione del piano. P03 necessita delle due risoluzioni operative.

### P01 — Fondazioni informative, navigazione e sicurezza
- Decisioni interessate: E01 E02 E03 E05 E06 E07 E08 E09 E10 E11 E12 D01 D09 D11 F01 F02 F03 F04 F05 F06.
- Prerequisiti: base verificata e piano approvato.
- Sorgenti e componenti: 00-style, 01-script, 05-script; 001,004,055,163,165,167,168,174,176,189,196,198; embedded operation-gate e authority solo se necessario.
- Obiettivo e riuso: Router unico, contesto temporaneo, token/componenti e stato pausa; letture pure e autorizzazioni distinte. Riutilizzare openModal/closeModal, ProjectCenter.navigate, Operations, SaveManager; non aggiungere un secondo dispatcher. Preferenze di layout separate dalla partita.
- Operatività e persistenza: Nessuna variazione al bilanciamento; gate su comando effettivo e su transizioni/decisioni; separare communityGate da render. Non modificare la frequenza degli eventi.
- Fixture, verifiche e manuale: Fixture tempo manuale/auto, due menu in percorso, decisione pendente, report, errore SAVE e retry. Impronta stato persistibile prima/dopo sola consultazione; nessuna mutazione di ledger; nessuna ripresa indebita. Manuale: tutti accessi, quattro combinazioni pannelli, tasti, X e Indietro.
- Collaudi e condizione di passaggio: TE01–TE12, TD09, TD11, TF01–TF06 come base; SAVE01c23b_time, SAVE01c23a_async, SAVE01c26_paths/recovery, dispatcher_async, operation_gate/browser, EFG e DEV. Gate: navigazione e blocchi verificati, read-only senza mutazioni.

**Checkpoint P01.4 FIX-02 (30 novembre 2026):** gate tecnico PASS sul commit `a7ae49bd024d71fb11bec7b990097976ebe10ca3`, [evidenze](../collaudi/UI-01-P01-4.md). P01.2/3/4 browser 40/40 e L4 39/39. Prossima tranche P01.5 — pannelli, fasce, preferenze, componenti e accessibilità; restano prove desktop, manuali e gate complessivo P01. Non autorizza P02.

### P02 — Fonti, contratti osservativi e persistenza

**P02.4A — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `e380ee0b143e30fb6cf25d6ba9cf90e13af02c27`, collaudato su `90e2a21d210623ddb7a0e6cfdb501ffcf9db4351`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273885) P01 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273703) 39/39, 806,502 s netti, nessuna esclusione. Ricollocazione reale albe 11–14: censimenti e passaggi riconciliati, stato operativo e raw identici escluso soltanto observations.demography, nutritionHealth preservato, reload IndexedDB e fallimento/retry senza duplicazione verificati. Delta raw finale +936 byte (registro 922 byte), fixture breve. [Rapporto](../collaudi/UI-01-P02-4A.md). P02.4B autorizzata dal gate tecnico, non ancora implementata; P02.4 complessiva e P02 non certificati, main invariato.

**P02.3 — Gate tecnico PASS, 30 novembre 2026.** Candidata `f4fd943d40793379333714316fd25d2c710be014`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127897) P01 365/365, P02.2 VM 19/19 e differenziale storico 12/12, P02.3 VM 15/15 e browser 27/27, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127885) 39/39, 844,332 s netti, nessuna esclusione. Scenario deterministico Excel albe 10→13: stato operativo e raw identici escluso il nuovo root observations, pasto/cure riconciliati, molteplicità ferite, reload IndexedDB e fallimento commit/retry senza duplicazione verificati. Delta raw a fine alba 13 +1734 byte; incremento osservato 541 byte/alba fra 11 e 13 in questa fixture. [Rapporto](../collaudi/UI-01-P02-3.md). P02.4 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica o manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.2 — Gate tecnico PASS, 30 novembre 2026.** Candidata `3d031bfd0a8e0980be2172cf19b5ddf5ab8c11a8`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607459) P01 365/365, contratti osservativi 19/19 gruppi VM, differenziale P02.2 12/12, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607464) 39/39, 940,768 s netti, nessuna esclusione. Differenziale controllato Excel da alba 10 a 13: stato operativo e raw persistito identici, registro non creato automaticamente, probe sintetico opzionale conservato da SAVE-01 IndexedDB anche dopo reload. Payload iniziale UTF-8 201172 byte identico. [Rapporto](../collaudi/UI-01-P02-2.md). P02.3 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica in P02.2, nessun nuovo manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.1 — 30 novembre 2026:** completato l'audit statico mirato e documentati i contratti logici OBS-01–OBS-12, catalogo iniziale, confini causali e matrice delle prove. [Rapporto P02.1](../audit/UI-01-P02-1-FONTI-E-CONTRATTI.md). Nessuna modifica runtime, schema fisico o prova P02; prossimo P02.2, definizione del registro minimo, proiezioni pure e baseline differenziale. P01 certificata, P02 in corso, main invariato. Le tranche interne P02.2–P02.6 sono una suddivisione tecnica di attuazione; Q01/Q02 restano P03.

- Decisioni interessate: E04 E05 C02 C03 C04 C05 C06 C07 C08 C09 C10 C11 C12 B06 B07 B09 B12 D02 D03 D04 D06 D07 D10 D12 A03 A04 A05 A06 A07 A08 A09 A10 A12.
- Prerequisiti: gate di P01; contratti precedenti conservati.
- Sorgenti e componenti: 043,046–053,056,069–084,087,133,149,163,165,167,171,173,184–189,198; 05-script e backend incorporati per test.
- Obiettivo e riuso: Definire proiezioni univoche per ambito, copertura e conoscenza; acquisire consumo umano per genere, registrazioni salute/demografia, lavoro e cause effettive; finestra statistica di 360 albe (revisione PERF-01), episodi e fonte unica. Non creare nuovi motori, formule o punteggi.
- Operatività e persistenza: Registrazioni solo sul candidato autorizzato; deduplica causale, cattura iniziale/consuntivo, no compattazione di dati operativi; limite osservativo di 360 albe approvato dopo misure PERF-01. Q01/Q02 non implementati qui.
- Fixture, verifiche e manuale: Differenziale seed identico esclusi campi osservativi; somma per genere uguale al prelievo umano; census riconciliato; stati/flussi/rapporti, 0 vs assente, confini e retry. Manuale: leggere copertura, causa e dati mancanti.
- Collaudi e condizione di passaggio: TC02–TC12, TB06/TB07/TB09/TB12, TD02–TD07/TD10/TD12, TA03–TA12; integration, contratti motori, SAVE01c26_indexeddb/recovery, migrazione, ricerca03. Gate: parità esiti e contabilità, misure raccolte, aggregazione testata.

### P03 — Infrastrutture organiche e manutenzione
- Decisioni interessate: B01 B02 B03 B04 B05 B06 B07 B08 B09 B10 B11 B12 C06 A09.
- Prerequisiti: gate di P02; contratti precedenti conservati.
- Sorgenti e componenti: 046,047,048,050–052,055,075,076,087,165,176,184,189; WorkEngine 043; c.last e contatori P02.
- Obiettivo e riuso: Schede per tipo/tecnica e territorio abitato; progressi reali, danni/capacità, lavori e cause. Preservare scelta tecnica, ricette, lavoro, smontaggio e usura. Direttive collettive uniche.
- Operatività e persistenza: Q01 e Q02 devono essere approvate/risolte prima del codice operativo. Non imporre oggetti per edificio; non alterare formule o tassi. Riconciliare auto manutenzione con zero, override, budget e priorità.
- Fixture, verifiche e manuale: Costruzione con/ senza materiali, priorità 0 e inherit, riparazione parziale/assenza lavoro, conversioni, ripari smontati, migrazione completa, degrado disabitato e rioccupazione. Manuale: dettaglio tipologia, cause, link e ritorno.
- Collaudi e condizione di passaggio: TB01–TB12, TC06, TA09; test_dev_ripari_interfaccia, test_migrazione01_trasferimenti, test_territorio_regressioni, contratti/integration e SAVE. Gate: invarianti lavoro/materiali/capacità, nessuna gestione individuale o patrimonio abbandonato visibile.

#### P03.4 — Revisione UX / FINAL-POLISH-01 (approvazione del 2 dicembre 2026)
- UX-01 e NUM-01 vincolanti: [contratti canonici](UI-01.md#ux-01--centralità-dellesperienza-del-giocatore).
- UX.1–UX.5 approvate dal giocatore il 2 dicembre 2026. [Specifica attuativa e matrice FP01–FP11](UI-01-P03-4-FINAL-POLISH-01.md). Prototipi illustrativi, nessun dato o nuovo comando inventato; implementazione ancora pendente.
- Revisione UI dopo approvazione; preservare fonti, comandi, motori e stato/raw, B01–B12/C06/A09, retention 360 e gate precedenti. Verificare formattazione semantica, linguaggio ordinario, livelli di dettaglio, grafici scuri leggibili, navigazione non sovrapposta, coerenza e usabilità; definire i dettagli non ancora approvati durante la progettazione.
- Ripetere i test mirati e i gate integrali senza esclusioni o aumenti di timeout, e completare il manuale pertinente prima della chiusura P03.4. P03.5 resta separata; PERF-02 non anticipata.

#### P03.4 — FINAL-POLISH-01 FIX-01 (approvata)
- Runtime `497bc7137c19e5fcce8c3d55e9f50beb2e140d5d`, gate cumulativo e L4 PASS verificati; accettazione visiva con rifiniture. [FIX.01–FIX.10](UI-01-P03-4-FINAL-POLISH-01-FIX-01.md) tutte approvate. Solo linguaggio/formattazione e piccoli ritocchi grafici, motori immutati.
- Collaudi mirati estesi, differenziale integrale vs FINAL-POLISH-01, cumulativa e L4 integrali, manuale mirato e consolidamento prima di P03.5. Prove manuali residue non dichiarate superate senza evidenza. PERF-02 separato.

#### P03.5 — Integrazione e certificazione P03 (conclusa il 3 dicembre 2026)
- Base runtime già certificata P03.4 FIX-02, nessuna nuova funzionalità prevista. Verificare insieme TB01–TB12, TC06, TA09 e contratti precedenti; [matrice di avvio e fonti](../collaudi/UI-01-P03-5.md).
- Riutilizzare i gate integrali sul medesimo codice/HTML e le evidenze manuali realmente disponibili; eseguire ulteriori prove soltanto per lacune identificate o modifica del prodotto. Separare le limitazioni manuali dagli esiti automatici, non inferire PASS.
- Chiudere il gate P03 dopo riconciliazione completa; P04 subordinata. Nessuna promozione main, nessuna variazione di timeout o retention, PERF-02 separato.

### P04 — Comunità, risorse e lavoro
- Decisioni interessate: E02 E03 E04 E05 E06 E07 E08 C01 C02 C03 C04 C05 C06 C07 C08 C09 C10 C11 C12 B11 F03 F04.
- Prerequisiti: gate di P03; contratti precedenti conservati.
- Gate P03 superato sul candidato. In P04 includere R1/R2 del [rapporto P03.5](../collaudi/UI-01-P03-5.md): terminologia collettiva delle Direttive e distinzione zero/missing, capacità temporanee e protezione effettiva nella presentazione preesistente Artigianato; nessun nuovo motore o formula.
- Sorgenti e componenti: 053,069–084,087,093,163,167,168,174,176,185,186,188,198; componenti P01 e lettori P02/P03.
- Obiettivo e riuso: Macrosezioni e sottosezioni canoniche, bisogni/mezzi/risultati distinti, quantità concrete, confronti, criticità locali, risorse accessibili, registro salute e nutrizione, WorkDashboard. Politiche e Direttive restano proprietari dei comandi.
- Operatività e persistenza: Solo proiezioni sui dati autorizzati; zero vs mancante, segretezza e modalità; nessun nuovo bisogno/aspettativa o qualità dieta.
- Fixture, verifiche e manuale: Scenari: campo ricco e campo affamato, riserve in abbandonato, gruppi in viaggio, ferite e combustibile, attività inattiva vs impedita, tecnologie sconosciute/osservate/acquisite. Manuale: percorsi esatti, niente anticipazioni, leggibilità.
- Collaudi e condizione di passaggio: TC01–TC12, TE02–TE10, TB11, TF03–TF04; RICERCA03 EFG, test_territorio_regressioni, test_migrazione01_trasferimenti. Gate: fonti e conteggi coerenti; nessuna duplicazione dei comandi; viste indipendenti.

#### P04.1 — Consolidata (3 dicembre 2026)
- [Specifica attuativa UX.1–15](UI-01-P04-1-SPECIFICA-ATTUATIVA.md) e [audit storico](../audit/UI-01-P04-1-COMUNITA-RISORSE-LAVORO.md). Tutte le anteprime approvate, nessun codice o nuovo collaudo. La specifica prevale sulle precedenti proposte incompatibili relative alle scorte dei territori disabitati.
- P04.2: UX.1–2; P04.3: UX.3–5 e R2; P04.4: UX.6–9; P04.5: UX.10–15, raccordi P03, R1 e filtro scorte trasversale; P04.6: integrazione, manuale e gate integrali. Criteri P04-A01–17 nella specifica. P04.2–P04.5 concluse e certificate nei rispettivi perimetri; prossima P04.6, non avviata.

### P05 — Cronaca, avvisi e decisioni
- Decisioni interessate: D01 D02 D03 D04 D05 D06 D07 D08 D09 D10 D11 D12 E01 E03 E07 E11.
- Prerequisiti: gate di P04; contratti precedenti conservati.
- Sorgenti e componenti: 074,123,126,128,134,148,149,163–168,174,176,178,180,184,187,189,198; 02-script catalogo; P01/P02.
- Obiettivo e riuso: Separare condizioni attive, scelte pendenti e storia; classificazione per ID/contesto, aggregazione tematica, archivio fondamentale selettivo, notifica grave chiudibile, riconoscimento distinto da risoluzione. Riutilizzare dispatcher e condizioni già riconosciute.
- Operatività e persistenza: Memorie e identità episodio nel commit causale; no copie stato/ledger; X non deferisce, non prende visione, non risolve. Nessuna nuova soglia universale o modifica delivery senza approvazione.
- Fixture, verifiche e manuale: Episodio persistente, peggioramento, riconoscimento, scadenza, ricomparsa, duplicati, guarigioni ordinarie, doppia decisione, retry e reload. Manuale: schede separate, archivio, filtri, notifica e navigazione senza comandi.
- Collaudi e condizione di passaggio: TD01–TD12, TE07/TE09/TE11, TF03; dispatcher_async, test_associazioni_annunci_atlante, EFG, SAVE e migrazione. Gate: classificazione 99+comunicazioni, effetti unici e nessuna riapertura indebita.

### P06 — Statistiche essenziali, uniformazione e chiusura
- Decisioni interessate: A01 A02 A03 A04 A05 A06 A07 A08 A09 A10 A11 A12 F01 F02 F03 F04 F05 F06 E12.
- Prerequisiti: gate di P05; contratti precedenti conservati.
- Sorgenti e componenti: 001,004,171,173,185–188,189,198; shell CSS; componenti P01/P02; tools/build.py, registro TEST-01 per aggiunta casi approvati.
- Obiettivo e riuso: Osservatorio condiviso senza nuovo pulsante permanente obbligatorio (accesso da Comunità/Risorse), grafici essenziali, filtri e comparazioni compatibili, storico nella finestra di 360 albe e fatti permanenti; uniformazione tema scuro, tipografia, layout e accessibilità.
- Operatività e persistenza: Riutilizzo dei dati P02; visualizzazione non scrive, non ricalcola motori. Preferenze di layout soltanto quelle approvate. Nessuna nuova dipendenza online.
- Fixture, verifiche e manuale: Verifiche copertura, intervalli parziali, aggregati, serie mancanti, unità e scope; manuale Full HD e tutti viewport F05, zoom, focus, accessi compressi, mappe, eventi, DEV/Atlante offline; confronto costi misurati.
- Collaudi e condizione di passaggio: TA01–TA12, TF01–TF06, TE/TC/TB/TD trasversali. Build strict, integrità, audit dipendenze, registro e L1 pertinente, regressione canonica obbligatoria prima di main e collaudo manuale mirato. Gate: tutte le condizioni superate; approvazione giocatore separata.

## 2. Questioni tecniche da decidere prima dei relativi pacchetti

### Q01 — Conteggio reale delle infrastrutture (A09/B05/B07)
**Evidenza:** 046 `infrastructureByTechnique`, 052:294–298 `lots * capacityLot`, usura frazionaria, smontaggio per quantità, conversione di capacità. Il numero di strutture fisiche attualmente superstiti non è registrato. Il conteggio dei lotti completati è invece osservabile come flusso, non inventario.
- Soluzione A (consigliata se il requisito del numero fisico resta inderogabile): specificare una contabilità aggregata degli elementi fisici, senza identità individuale per il giocatore, con regole esplicite su costruzione, rimozione, conversione e distruzione. Non introdurre distruzioni o effetti nuovi; se la semantica richiede nuove regole di gioco, fermare P03 e sottoporle all'utente. Il numero fisico non può essere dedotto retroattivamente dalla sola capacità.
- Soluzione B: mostrare soltanto capacità effettiva e lotti costruiti nel periodo, con unità dichiarate; evita nuova regola ma modifica il requisito del grafico di numero strutture A09. Richiede esplicita approvazione, non sostituzione tacita.
- Scartata: `Math.round(capacity/capacityLot)` come numero reale. Non distingue danno, demolizione e conversione.

### Q02 — Manutenzione automatica (B08)
**Evidenza:** 052:4–7 default `maintenance:0`; 91–116 riparazione ignora priorità tipo zero e ordina valori positivi crescenti; 125–135 budget ripartito con pesi. Rendere manutenzione automatica incide su risorse e lavoro rispetto al default.
- Soluzione A (consigliata): manutenzione ammessa automaticamente nei tipi pertinenti, all'interno del lavoro Costruzione effettivamente disponibile; conservare professione zero come disattivazione esplicita, sospensioni smontaggio e vincoli materiali. Preferenze collettive facoltative: neutra/precedenza maggiore/minore con eredità generale-regionale. Definire neutro e ripartizione con l'algoritmo esistente tramite confronto differenziale; approvare eventuale variazione sostanziale di default/budget prima di introdurla. Nessun nuovo tasso di usura o lavoro gratuito.
- Soluzione B: mantenere l'attivazione manuale a zero di default, ma cambia B08 e quindi non è soluzione conforme senza nuova approvazione.
- Scartata: nascondere priorità a zero lasciando disattivazioni occulte. Nessuna inversione silenziosa della scala di precedenza attuale.

### Risoluzioni tecniche proposte senza riaprire decisioni
- Q03 pausa: drawer mappa breve e non gestionale può restare consultazione contestuale; schermata estesa/azione aperta attiva pausa automatica. Consultazione durante pendente sempre protetta; il confine del drawer da confermare nel collaudo P01, nessuna ripresa intermedia.
- Q04 archivio: selezione per ID + esito/contesto verificabile; no quote; catalogo e tabella delle comunicazioni proposti. Non conservare automaticamente tutti gli eventi di acquisizione o tutti i decessi.
- Q05 conservazione: chiusa per la finestra osservativa di 360 albe approvata in PERF-01; nessuna aggregazione illimitata in P02.5. Preservare fatti fondamentali e dati operativi; misurare byte e prestazioni.
- Q06: acquisizione e scansione locale chiuse; runtime e misure rimangono gate, non necessitano altro ZIP. Catalogo tecnico componenti in documentazione, non nuova sezione Atlante; per scala grafica usare inizialmente zoom browser e valutarne necessità dopo collaudo, non nuova preferenza automatica.

## 3. Matrice dei casi di accettazione (66/66)

A = verifiche automatiche proposte, M = manuali proposte. TD/TA/TF sono gruppi canonici; TE/TC/TB sono identificativi redazionali proposti. Per tutti i casi: fixture deterministica e dati osservabili; confrontare stato prima/dopo; registrare esito PASS/FAIL/SKIP motivato e artefatto. Stato attuale: DA ESEGUIRE.

| Decisione | Caso | Pacchetti | Azione e criterio di accettazione dalla matrice |
|---|---|---|---|
| E01 | TE01 | P01, P05 | TE01 M+A: quattro combinazioni, ridimensionamento e accessi |
| E02 | TE02 | P01, P04 | TE02 M: entrambe fasce, compressione, accessi esatti |
| E03 | TE03 | P01, P04, P05 | TE03 A+M: link apre sezione corretta senza modifica di S |
| E04 | TE04 | P02, P04 | TE04 A+M: due campi, abbandono, migrazione, globali coerenti |
| E05 | TE05 | P01, P02, P04 | TE05 A+M: prima/dopo scoperta, vista ordinaria/tecnica/DEV |
| E06 | TE06 | P01, P04 | TE06 M: riepilogo, espansione, dato tecnico non anticipato |
| E07 | TE07 | P01, P04, P05 | TE07 M+A: andata, ritorno, chiusura, regione corretta |
| E08 | TE08 | P01, P04 | TE08 M: mappa, pannelli e schermate in tutti i percorsi |
| E09 | TE09 | P01 | TE09 M+A: ritorno conserva, nuova visita richiude, stato partita identico |
| E10 | TE10 | P01 | TE10 A+M: quattro combinazioni flag, ricarica |
| E11 | TE11 | P01, P05 | TE11 A+M: pausa manuale, evento, drawer, transizione, chiusura |
| E12 | TE12 | P01, P06 | TE12 M: viewport desktop, zoom, comandi raggiungibili |
| C01 | TC01 | P04 | TC01 M: panoramica e sezioni, stessi valori |
| C02 | TC02 | P02, P04 | TC02 A+M: tecnologie note/non note, nessun bisogno inventato |
| C03 | TC03 | P02, P04 | TC03 M+A: casi reali, nessuna etichetta non giustificata |
| C04 | TC04 | P02, P04 | TC04 A+M: somma pasti, lotti, razioni, riserve e carenza |
| C05 | TC05 | P02, P04 | TC05 A+M: ferite, cura, esito fatale, registro e conteggi |
| C06 | TC06 | P02, P03, P04 | TC06 A+M: freddo, temporanei, deficit combustibile, posti |
| C07 | TC07 | P02, P04 | TC07 A+M: due stati uguali con trend diverso, fattori reali |
| C08 | TC08 | P02, P04 | TC08 A+M: nascita, morte, partenza, rientro, migrazione |
| C09 | TC09 | P02, P04 | TC09 M+A: Manualità condivisa, nessuna nuova abilità |
| C10 | TC10 | P02, P04 | TC10 A+M: inabilità, priorità 0, ricerca/smontaggio, consuntivi |
| C11 | TC11 | P02, P04 | TC11 A+M: territori diversi, popolazione zero e migrazione |
| C12 | TC12 | P02, P04 | TC12 A: nuova fixture dati, nessun cambiamento motore |
| B01 | TB01 | P03 | TB01 A+M: sblocco progressivo e tipi reali |
| B02 | TB02 | P03 | TB02 A+M: tecniche miste, totali riconciliati |
| B03 | TB03 | P03 | TB03 M: riconoscibilità, tooltip/testo |
| B04 | TB04 | P03 | TB04 A+M: lettura pura, cause corrette |
| B05 | TB05 | P03 | TB05 A+M: nessun selettore singolo, override collettivo |
| B06 | TB06 | P02, P03 | TB06 A+M: danno parziale, perdita, ripristino |
| B07 | TB07 | P02, P03 | TB07 A+M: materiali mancanti, lavoro, lotto concluso |
| B08 | TB08 | P03 | TB08 A+M: default, eredità, zero, danno, risorse, budget |
| B09 | TB09 | P02, P03 | TB09 A+M: capienza eccedente, pieno, zero, dati assenti |
| B10 | TB10 | P03 | TB10 A+M: abbandono, albe, ritorno, usura invariata |
| B11 | TB11 | P03, P04 | TB11 M+A: link al territorio e comando pertinente |
| B12 | TB12 | P02, P03 | TB12 A: fixture di tipo noto, invarianti e visibilità |
| D01 | TD01 | P01, P05 | TD01 M+A: pannelli separati, contatori e accessi |
| D02 | TD02 | P02, P05 | TD02 A: tutti ID, eccezioni, effetti identici |
| D03 | TD03 | P02, P05 | TD03 A+M: guarigioni e ricorrenze senza perdita |
| D04 | TD04 | P02, P05 | TD04 A+M: oltre cap, solo eventi rilevanti conservati |
| D05 | TD05 | P05 | TD05 M+A: combinazioni, reset, nessun risultato |
| D06 | TD06 | P02, P05 | TD06 A+M: attivo/inattivo, locale, scelte volontarie |
| D07 | TD07 | P02, P05 | TD07 A+M: persistenza, risoluzione e ricomparsa |
| D08 | TD08 | P05 | TD08 M+A: chiusura, scadenza, avviso ancora attivo |
| D09 | TD09 | P01, P05 | TD09 A+M: X, ritorno, consultazione, retry, sovrapposizioni |
| D10 | TD10 | P02, P05 | TD10 A+M: scelta, esito, memoria, retry senza doppioni |
| D11 | TD11 | P01, P05 | TD11 M+A: avviso→sezione→ritorno senza modifiche |
| D12 | TD12 | P02, P05 | TD12 A: retry, memoria lunga, semantica e peso |
| A01 | TA01 | P06 | TA01 M: grafico nel contesto corretto |
| A02 | TA02 | P06 | TA02 A+M: stato, flusso, valori assenti e unità |
| A03 | TA03 | P02, P06 | TA03 A+M: combinazioni flag e scoperta |
| A04 | TA04 | P02, P06 | TA04 A+M: confini, periodi incompleti e selezione |
| A05 | TA05 | P02, P06 | TA05 A: aggregati, retry, confini, min/max, pesi, lacune |
| A06 | TA06 | P02, P06 | TA06 A+M: migrazioni, cause, composizione e totale |
| A07 | TA07 | P02, P06 | TA07 A+M: riserve, semi, territorio abbandonato, consumi |
| A08 | TA08 | P02, P06 | TA08 A+M: professioni, assenti, non utilizzato, totale |
| A09 | TA09 | P02, P03, P06 | TA09 A+M: costruzione, danno, smontaggio, conversione, abbandono |
| A10 | TA10 | P02, P06 | TA10 A+M: due regioni, stessa unità e periodo |
| A11 | TA11 | P06 | TA11 M: lettura desktop e offline |
| A12 | TA12 | P02, P06 | TA12 A: metriche compatibili, crescita e parità |
| F01 | TF01 | P01, P06 | TF01 M+A: palette, stati, superfici e contrasto |
| F02 | TF02 | P01, P06 | TF02 M: gerarchie, lunghi testi, offline |
| F03 | TF03 | P01, P04, P06 | TF03 M+A: tastiera, disabled, focus, blocchi |
| F04 | TF04 | P01, P04, P06 | TF04 M: riepilogo compatto, dettaglio, eventi |
| F05 | TF05 | P01, P06 | TF05 A+M: viewport, zoom, riapertura, reset |
| F06 | TF06 | P01, P06 | TF06 A+M: riuso, offline, DEV, prestazioni |

## 4. Contratti permanenti: tracciabilità e guardie

La tabella non sostituisce i contratti integrali. Ogni caso va eseguito sul comportamento reale, non solo su markup.

| Famiglia | Decisioni/casi che la coprono | Evidenza da raccogliere |
|---|---|---|
| UI-V01–UI-V12 | E01–E12, TD09/TD11, TF03–TF06 | Stati conoscenza, sedi uniche, ambito, indipendenza modalità, stato invariato, pausa/retry, routing e estendibilità. |
| UI-CV01–UI-CV16 | TC01–TC12, TE04–TE06, TA06–TA08 | Consumo vs scorte; salute e cause; capacità vs utilizzo, migrazioni e dati assenti; nessun punteggio. |
| INF-01–INF-12 | TB01–TB12, TC06, TA09 | Identità, conoscenza, organico, funzionalità, usura, manutenzione, territorialità, no individuale, informazioni e persistenza. |
| MEM-01–MEM-12 | TD01–TD12, TE07/TE11 | Identità/episodi, rilevanza, tempo/territorio, aggregazione, D09, effetti e salvataggio. |
| STAT-01–STAT-12 | TA01–TA12, TC04/TC08/TC10 | Identità/unità, necessità, fonte, natura, visibilità, tempo/scope, livelli, grafici, viste, prestazioni. |
| GUI-01–GUI-12 | TF01–TF06, TE01–TE12, TD08/TD09 | Palette, font, componenti, icone, densità, viewport, comportamenti, visibilità, accessibilità, sicurezza e offline. |

### Gruppi canonici TD/TA/TF (testo della specifica, preservato)

- TD01: separazione schede, fascia comune e fonte unica.
- TD02: classificazione predefinita ed eccezioni contestuali verificabili.
- TD03: riduzione guarigioni e messaggi ordinari, aggregazione coerente senza perdita di effetti.
- TD04: archivio fondamentale selettivo, fedeltà storica e limiti temporanei.
- TD05: ricerca, filtri, periodi, categorie progressive, assenza spoiler.
- TD06: criteri specifici avvisi, gravità, scelte volontarie e criticità locali.
- TD07: riconoscimento, aggiornamento, persistenza, risoluzione, ricomparsa e identità territoriale.
- TD08: notifica superiore richiudibile indipendentemente, scadenza, batch, accesso compresso, nessuna pausa/espansione forzata.
- TD09: consultazione protetta, chiusura/riapertura evento, blocchi sovrapposti, decisioni simultanee, rivalidazione.
- TD10: risoluzione unica, memoria selettiva e fedeltà degli esiti.
- TD11: collegamenti esatti, ritorno, territorio, contenuti indisponibili, diari e viste.
- TD12: SAVE-01, retry, riapertura, crescita dei salvataggi e prestazioni, verifiche semantiche.
- TA01: accessi tematici e osservatorio, unica fonte, nessuna copia.
- TA02: tipo grafico, unità, scale, stati/flussi, lacune e zeri, legenda.
- TA03: viste ordinarie/tecniche/DEV indipendenti, visibilità e assenza spoiler.
- TA04: periodi rapidi/personalizzati, granularità adattiva, copertura, calendario e intervalli incompleti.
- TA05 (PERF-01): confine inclusivo 360 albe, scadenza senza aggregati, fatti fondamentali, copertura e lacune, retry/arresto/reload, protezione dati operativi, peso e prestazioni.
- TA06: demografia essenziale, composizione se supportata, nascite/decessi/migrazioni senza doppio conteggio; mantenimento approfondimenti C.
- TA07: scorte accessibili e materiali noti, riepiloghi approvvigionamento/consumo, trasferimenti e trasformazioni senza doppi conteggi.
- TA08: distribuzione e storico complessivo lavoro, unità vs persone, priorità vs risultati, impedimenti reali.
- TA09: numero strutture e capacità abitativa, occupazione non inventata, B10, riepiloghi manutenzione e condizioni B06.
- TA10: riepilogo territoriale, confronto due territori/periodi, compatibilità, lacune, critiche locali e fondazione/abbandono.
- TA11: grafici prevalentemente statici, leggibilità desktop, navigazione/pausa, niente mutazioni o funzioni avanzate implicite.
- TA12: contratto STAT per metriche attuali/future, riuso, prestazioni e persistenza.
- TF01: palette gestionale scura, pergamena per eventi, decisioni, scoperte e resoconti narrativi (revisione F01 approvata al manuale P01), mappa distinta, contrasto e significato dei colori, nessun tema per macrosezione/epoca.
- TF02: tipografia ibrida, gerarchia, leggibilità, accenti, unità e formattazione numerica senza mutare calcoli.
- TF03: controlli/icone/stati condivisi, focus e tastiera, espansioni, priorità 0/ereditarietà/ripristino, visibilità, conferma unica e protezioni.
- TF04: densità secondo funzione, raggruppamenti e spaziature, scorrimento indipendente, riepiloghi e criticità, comandi raggiungibili.
- TF05: viewport desktop, portatili/Full HD/QHD/4K/ultrawide, zoom e resize, recupero spazio, disposizione persistente distinta dalla memoria temporanea E09, decisioni e sicurezza raggiungibili, DEV/Atlante.
- TF06: componenti canonici, catalogo tecnico, autonomia offline/licenze, prestazioni, rispetto GUI e separazione dai motori.

## 5. Strategia TEST-01 e certificazione

Registro corrente: 133 voci, 58 workflow, 1 controllo generato; tutte le 133 voci hanno selection_eligible=false. TEST-01 osservativo, nessuna esclusione automatica. Usare il diff effettivo contro la base certificata, non un elenco di modifiche dichiarate. Nuovi casi registrati con ID, fixture, prerequisiti, livello, dipendenze, browser e osservazioni. Controlli mirati per sviluppo; non duplicare test storici, estendere famiglie esistenti senza indebolire asserzioni; nessun PASS da lettura del codice. UI-01 trasversale coinvolge L4 (architettura/persistenza), non è interamente L1 estetico. Certificazione L1 semantica precedente limitata: non estenderla a UI-01.

Build e controlli locali sulla base eseguiti: CRC ZIP, manifest, compile_html in memoria e confronto con release/dist, audit canonico strutturale con 11 script sintattici, AST senza diagnostica. Prova di avvio Chromium file:// bloccata. Non eseguiti: collaudi operativi di UI-01, misure reali dei salvataggi, regressione funzionale nuova. In fase di candidata, usare workflow GitHub e le prove manuali già concordate; obbligatoria regressione canonica intera sul candidato finale. Non serve Codex per questo audit; evitare suite ripetitive non pertinenti durante la futura implementazione.
