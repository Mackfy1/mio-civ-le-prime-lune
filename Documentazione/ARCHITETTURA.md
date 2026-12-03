# Architettura — Mio Civ — Le Prime Lune

**P04.4 — Gate integrale PASS e consolidamento, 3 dicembre 2026.** UX.6–9 implementate; 24 rifiniture FINAL-POLISH-01 approvate definitivamente dal giocatore. Runtime `9c26bd6d266fb999e42991c3dd208e20e6382b29`, certificato su `7267394356108b9c5e2c1c6f17c1791a3c0c18f2` (solo stato manifest e documentazione). HTML 3.876.913 byte, SHA-256 `34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173361): P04.2–4 116/116 VM e 92/92 Chromium, zero errori pagina; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173314), 1001,677 s netti. Cronologia DEV PASS 623,516/900 s (margine 276,484 s): risultato migliore della P04.3, nessuna causalità accertata; PERF-02 separata. [Rapporto di consolidamento e limiti](../docs/audit/UI-01-P04-4-CONSOLIDAMENTO.md). **Prossima P04.5, non avviata:** UX.10–15, R1 e filtro trasversale delle scorte nei soli campi abitati anche in Vista tecnica; nessuna perdita di stato alla rioccupazione. P04.6 ancora pendente; P04 complessiva non certificata. STOCCAGGIO-01 e nuove meccaniche separate. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.3 — Gate integrale PASS e consolidamento, 3 dicembre 2026.** UX.3–5 e R2 implementate; 35 rifiniture FINAL-POLISH-01/02 approvate definitivamente dal giocatore. Runtime `ef8cecef10efa5c832d748cc71843521320f83a5`, certificato su `d762fcda171bc315da471f5443460cc2b20ade8c` (solo stato manifest e documentazione). HTML 3.853.353 byte, SHA-256 `c21fa5a39b4b20a2b33641c8e7319ec4db197075d112a262a0df9acc7c10aade`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497751): P04.2–3 64/64 VM e 54/54 Chromium, zero errori pagina; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47151497762), 1425,240 s netti. Cronologia DEV PASS 892,397/900 s (margine 7,603 s): osservazione PERF-02, non bloccante, nessuna causalità accertata né aumento timeout. [Rapporto di consolidamento e limiti](../docs/audit/UI-01-P04-3-CONSOLIDAMENTO.md). **Prossima P04.4, non avviata:** UX.6–9 (demografia, spirito, abilità, capacità lavorativa). R1, filtro scorte trasversale P04.5 e P04.6 ancora pendenti; P04 complessiva non certificata. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.3 — Candidata implementata, 3 dicembre 2026; collaudo manuale pendente.** UX.3 Alimentazione, UX.4 Salute, UX.5 Protezione e ripari e R2 in Artigianato: proiezioni dai lettori canonici, stessi motori e salvataggi, nessun nuovo registro. P04.2 certificata preservata. [Rapporto e limiti](../docs/collaudi/UI-01-P04-3.md). Pubblicazione su candidate/ui-01 senza [cert-full], nessuna certificazione anticipata; P04.4–6 e main non modificati. Le note sottostanti sono storiche.


**P04.2 — Gate tecnico PASS e consolidamento, 3 dicembre 2026.** UX.1–2 implementate e approvate graficamente (FINAL-POLISH-01/02, GUI-COMPACT-01, GUI-ICONS-01); FIX-01 certificata su `f0ce9e69fff3ec25428837aac78a3c6ce93e02e4` (solo CSS: DEV escluso dal layout compatto, grafica ordinaria preservata). HTML 3.837.100 byte, SHA-256 `bd5001e30f44209738542d5cce40b544f0d3f1990754b65d95631aaa7cc96d8e`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117747919): P01.5C 127/127, P04.2 17/17 VM e 13/13 Chromium; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117748152), 1010,777 s netti, cronologia 631,102/900 s. [Rapporto di consolidamento e limiti](../docs/audit/UI-01-P04-2-CONSOLIDAMENTO.md). Standard permanenti: ManagementIcons, intestazione compatta, uso orizzontale, indicatori principali chiari, macro-gruppi distinti, niente testi ridondanti; DEV e narrativa preservati. **Prossima P04.3, non avviata:** UX.3–5 e R2. P04.4–6, R1 e filtro scorte trasversale P04.5 ancora pendenti; P04 complessiva non certificata. Nessuna modifica runtime/test/manifest nel consolidamento; main protetto. Le note sottostanti sono storiche.

**P04.2 — Candidata GUI-ICONS-01 approvata graficamente dal giocatore, 3 dicembre 2026.** UX.1–2 implementate; FINAL-POLISH-01/02, GUI-COMPACT-01 e GUI-ICONS-01 accettate. Standard permanente: intestazione compatta, utilizzo dello spazio orizzontale, nessuna introduzione ridondante, indicatori principali chiari, pittogrammi SVG monocromatici condivisi. HTML 3.836.502 byte, SHA-256 `38f31acbf6b4bc037704336de2a96169f880e6f48b0304665305e75add8144a9`. Build strict-release e 33 gruppi VM riportati PASS nel collaudo locale; browser locale non eseguito con successo, accettazione grafica distinta dalla certificazione. Pubblicazione candidata e gate CI da verificare; P04.2 non ancora certificata, P04.3 non avviata. Riferimento: [rapporto GUI-ICONS-01](../docs/collaudi/UI-01-P04-2-GUI-ICONS-01.md). Nessuna nuova formula o motore; main protetto. Le note sottostanti sono storiche.

**P04.1 — Consolidamento progettuale definitivo, 3 dicembre 2026: 15/15 anteprime APPROVATE.** [Specifica attuativa vincolante](../docs/specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md): UX.1–UX.9 Comunità, UX.10–UX.15 Risorse e attività, Infrastrutture riuso P03; linguaggio naturale UX-01/NUM-01, scorte dei territori disabitati completamente escluse dalle viste giocatore (anche tecniche) senza alterare il motore, stoccaggio protetto cibo/foraggio già esistente distinto da riserve, viaggio e scorte separati. STOCCAGGIO-01 futuro, fuori P04. Fonti canoniche, R1/R2, tranche P04.2–6 e criteri P04-A01–17 definiti; verifiche puntuali delle fonti da eseguire durante le tranche. **Prossima P04.2, non ancora avviata**: UX.1 Panoramica e UX.2 Bisogni. Nessuna modifica runtime, HTML, manifest, workflow o test; nessuna nuova certificazione. P03 resta certificata; main protetto, P05/P06 non anticipate. Le note sottostanti sono storiche.

**P03 — Gate di pacchetto PASS, P03.5 conclusa e P03 consolidata sul candidato, 3 dicembre 2026.** Riconciliazione TB01–TB12, TC06 (perimetro P03), TA09, INF-01–12, Q01/Q02, contratti precedenti: [rapporto finale e limiti](../docs/collaudi/UI-01-P03-5.md). Candidata certificata `04adce7c0838a2922d5053ee9eab8e8da94c5627`, HTML 3.805.270 byte SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; [cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162), P03.2A 29/57, P03.2B 38/67, P03.3 28/15, P03.4 43/118 (VM/Chromium); [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225). Stesso runtime, manifest, test e workflow: riuso dei gate già verificati, nessuna nuova esecuzione. Accettazione manuale del giocatore FIX-02; scenari manuali individuali non attestati restano tali. Nessuna lacuna operativa bloccante emersa nel perimetro candidato. **Prossima P04, non avviata**: completare C06/B11 nelle viste Comunità/Risorse, includendo due rilievi non bloccanti P03.5 (lessico collettivo nelle Direttive e zero/missing nella preesistente protezione Artigianato), non nuove formule. PERF-02 separato, cronologia 862,484/900 s. Q02.8 non richiede compatibilità dedicata vecchie partite; SAVE-01 della candidata resta vincolante. Main non promosso, P05–P06 non avviate; note sottostanti storiche.

**P03.4 — FINAL-POLISH-01 FIX-02 consolidata e certificata, 3 dicembre 2026.** Runtime `8c7fa2a5f6d09780728140df70b700b7be6d79ec`, certificato su `04adce7c0838a2922d5053ee9eab8e8da94c5627` (solo asserzioni/selettori pertinenti, impronte TEST-01 e rapporto). [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706162): P03.4 43/43 VM e 118/118 Chromium, zero page errors; [L4 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46995706225) 39/39, 1375,056 s netti, profilo full senza esclusioni adattive. Build canonica 284 parti, 3.805.270 byte, SHA-256 `c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2`; differenziale integrale live/raw e RNG PASS nel perimetro provato, 527.340 byte per entrambe le versioni. Il giocatore ha approvato FIX-02 dopo il collaudo; le prove manuali individuali non documentate non sono trasformate in PASS specifici. [Rapporto e limiti](../docs/collaudi/UI-01-P03-4-FINAL-POLISH-01-FIX-02.md). **P03.4 chiusa sul candidato; P03.5 avviata come integrazione e riconciliazione delle evidenze** [matrice iniziale](../docs/collaudi/UI-01-P03-5.md). P03 complessiva non ancora chiusa, P04–P06 non avviate; PERF-02 separato, cronologia 862,484/900 s (margine 37,516 s). Nessun cambiamento a runtime, motori, manifest, salvataggi o main in questo consolidamento. Le voci precedenti sono checkpoint storici.

**P03.4 FINAL-POLISH-01 — Gate automatici PASS, FIX.01–FIX.10 APPROVATE, 2 dicembre 2026.** Runtime pubblicato `497bc7137c19e5fcce8c3d55e9f50beb2e140d5d`; [cumulativa 46957339924](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46957339924) 26 VM/94 Chromium, zero page errors; [L4 46957340137](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46957340137) 39/39, entrambi tentativo 1 verificati direttamente nei log. Differenziale live/raw integrale PASS nel perimetro provato; HTML 3.796.840 byte, SHA-256 `d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8`. Collaudo visivo completato nel perimetro osservato, salvataggio/riapertura e zoom confermati dal giocatore; prove manuali parziali esplicitate nel [rapporto](../docs/collaudi/UI-01-P03-4-FINAL-POLISH-01.md). [FIX-01 approvata](../docs/specifiche/UI-01-P03-4-FINAL-POLISH-01-FIX-01.md): linguaggio naturale, NUM-01 senza «posti interi» nella vista ordinaria, precisione adattiva, costi, differenze locali, riferimenti grafici. Prossimo intervento con Codex, nessun motore modificato in questo consolidamento. P03.4 non ancora certificata nel complesso; P03.5/P04–P06 non avviate; PERF-02 separato (cronologia 859,953/900 s); main protetto.

**P03.4 — Candidata pubblicata, revisione UX approvata, 2 dicembre 2026.** Candidata `816c8943e173dcfa8ccc8a06f1276a573574c486`, [rapporto](../docs/collaudi/UI-01-P03-4.md): 19 VM/52 Chromium P03.4 locali PASS riferiti nel rapporto; cumulativa #47 e L4 #251 risultano SUCCESS nelle schermate GitHub mostrate dal giocatore (log remoti non ancora acquisiti dal connettore). Collaudo manuale in corso: prime cinque aree, schede, grafici, costruzione, deterioramento e manutenzione esaminati; restano rifiniture e verifiche funzionali. **UX-01 e NUM-01 approvati come contratti permanenti.** [UX-01](../docs/specifiche/UI-01.md#ux-01--centralità-dellesperienza-del-giocatore) · [NUM-01](../docs/specifiche/UI-01.md#num-01--coerenza-semantica-dei-dati-visualizzati). Prima della revisione P03.4 FINAL-POLISH-01: progettare insieme al giocatore e approvare le cinque anteprime interattive, poi affidare a Codex la revisione UI. Nessun motore, algoritmo, dato operativo o salvataggio modificato in questo consolidamento. P03.4 non ancora certificata nel complesso; P03.5, P04 e PERF-02 non avviati, main protetto.

**P03.3 — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime `5366403b3e06b1c5ae00fe03ba5ad01c22a793c4`, certificato nel perimetro collaudato su FIX-01 `d557ca01253098833318a76f67a94165da7c220a` (solo selettori browser e impronta TEST-01). [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46916455493), tentativo 1, P03.3 28/28 VM e 15/15 browser, zero page errors; [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46916455630/attempts/2), tentativo 2, 1360,783 s netti. Cronologia 857,448 s su limite invariato 900 s (margine 42,552 s); tentativo 1 timeout a 900,022 s, 37 PASS/1 FAIL/1 non eseguito. HTML 3.742.869 byte, SHA-256 `fd439b936ff3d5c19c21b6d803995f39e6b6b4e2b7f99fb589de0cb69dff4739` invariato in FIX-01. Q02.1–8 implementate nel perimetro verificato, differenziale a politiche identiche, SAVE-01 IndexedDB e retry PASS; nessuna garanzia aggiuntiva per vecchie partite. **PERF-02: debito prestazionale non bloccante**, da profilare con Codex in intervento separato; variabilità del runner fortemente indiziata ma non dimostrata, mantenere limite 900 s, retention 360, asserzioni e motori. Prossimo P03.4 interfaccia infrastrutturale con Codex, non avviata; P03.5, gate complessivo P03 e main non promossi. [Rapporto e limiti](../docs/collaudi/UI-01-P03-3-FIX01.md).

**P03.3 — Q02.1–Q02.7 APPROVATE, Q02.8 revisionata dal giocatore, 2 dicembre 2026.** Nuove partite: Costruzione resta 0, nuove opere 1 e manutenzione 1, tutte le preferenze collettive di riparazione 1, ordine canonico a parità di priorità; algoritmo di ripartizione e precedenze invariati, override espliciti/eredità, condizioni e coefficienti canonici, distinzione cause reali e impedimenti. Q02.8: nessuna compatibilità/migrazione dedicata delle vecchie partite richiesta per questo intervento; conservare gli override espliciti, SAVE-01 e la persistenza della candidata corrente, non revocare Q01 o eliminare normalizzatori estranei. Checkpoint progettuale storico, superato dal gate P03.3 sopra; main protetto. [Contratto](../docs/specifiche/UI-01-P03-3-MANUTENZIONE.md).

**P03.2B — Gate tecnico PASS e consolidamento, 2 dicembre 2026.** Runtime pubblicato `1880f01d087bdf1a0b3e347f570b80a1dc2f5681`, certificato su FIX-01 `0e7b1fa45b50f4df59b9db3fda0fe79b39a6f74d`. [Cumulativa PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530506), [L4 PASS 39/39](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46888530564), entrambi tentativo 1; P03.2B 38 VM/67 browser, P03.2A 29/57 e precedenti superati. L4 1131,909 s netti; cronologia 707,145 s entro 900 s, SAVE-01 DEV 10,015 s PASS. HTML 3735933 byte SHA-256 `2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5` invariato in FIX-01. Registro permanente infrastructureInventory v1, storico 360 albe; fixture 818: 360 righe 110902 byte, patrimonio immutato count 10; differenziale browser alba 16 +1165 byte (383093→384258), solo campi B autorizzati proiettati. FIX-01 ha corretto il confronto storico P02.4C e rafforzato la verifica staging DEV, senza modifiche runtime o timeout. Q01.1–8 implementate e gate superati nei perimetri collaudati; P03.2 conclusa su candidata, non certificazione globale UI-01 né promozione main. Prossimo P03.3: definizione attuativa Q02, da approvare prima di modificare default o bilanciamento. [Rapporto](../docs/collaudi/UI-01-P03-2B-FIX01.md).

**P03.2B — Q01.1–Q01.8 APPROVATE (8/8), 2 dicembre 2026.** P03.2A certificata, debito replay B/C recuperato. Ogni lotto permanente completato equivale a una struttura; usura e riparazioni non ne modificano il numero; smontaggio progressivo con residuo persistente e rimozione contabile per unità complete, conversioni senza aumento del numero; capacità nominale registrata alla costruzione e ridotta dalle rimozioni effettive; legacy senza conteggi inventati; patrimonio abbandonato persistente e nascosto ordinariamente; contabilità aggregata permanente e storico statistico 360 albe. Implementazione P03.2B autorizzata, non avviata. Preservare risultati operativi, SAVE-01 e RNG deterministico dei test; Q02, grafica e promozione main escluse. [Decisioni](../docs/specifiche/UI-01.md#q01--risoluzione-attuativa-p032b-2-dicembre-2026). [Contratto](../docs/specifiche/UI-01-P03-2-CONTABILITA.md#6-consolidamento-vincolante--q011q018-approvate-il-2-dicembre-2026).

**UI-01 P03.2A — gate tecnico PASS, 2 dicembre 2026.** Codice `c5180af840fb21b23fa273379b8a6ddc3078cb3d`: cumulativa UI-01 e L4 39/39 PASS, 29 gruppi VM e 57 controlli browser P03.2A; replay storico B/C deterministico recuperato fino a 818 albe con parità completa dopo la sola proiezione autorizzata. [Attestazione e limiti](Candidati/UI01_P03_2A_CERTIFICAZIONE_2026-12-02.md). P03.2B, Q02 e promozione main non avviati.


**UI-01 P03.2A — implementazione candidata, 2 dicembre 2026.** Contabilità dei lotti effettivi nei produttori nativi, separata da riparazioni/conversioni/smontaggi, nel registro protectionStock con finestra 360 albe. Nessun inventario fisico o default di manutenzione nuovo. Verifiche locali e limiti in [UI-01-P03-2A](../docs/collaudi/UI-01-P03-2A.md); gate cumulativa UI-01 e L4 da verificare prima della certificazione. Main protetto.


## Release STEP12 consolidata — 3 novembre 2026

La distribuzione è `Gioco/MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html`, SHA-256 `bcf88e274eaa13a86a6e21b7da377c7bc04d242c9f6bb7b9961c407cc2982923`, 3.099.403 byte. Origine `be6bfc85c9e754f189f98b451e9d0e457eff5c93`. Build dai 282 frammenti Fase 5 identica alla candidata collaudata. Il manifest alla radice identifica il prodotto distribuito. Il manifest Fase 5 identifica anche l'output di verifica in dist e la baseline storica.

La release incorpora cucitura STEP12, costi ed esiti dei Progetti, allineamento dei controlli delle risorse e rimozione dei due renderer storici dell'Atlante. Il progetto canonico conserva i 91 eventi. La release di conservazione alimentare e la baseline del 2 novembre sono archiviate come riferimenti storici.

GitHub Actions ha superato i controlli Fase 5 nel run 41732542082 e build e browser della pipeline permanente nel run 41732542061. In partita naturale sono stati osservati attivazione, avvio e completamento di tentativi. Consolidamento, acquisizione e produzione naturale dei capi cuciti restano fuori dalla certificazione. La sincronizzazione è verificata nei percorsi di editor, sospensione e ripresa collaudati.

> **Architettura di sviluppo Fase 5 — 2 novembre 2026.** La distribuzione ufficiale resta **un unico HTML standalone Gioco + Atlante**. I sorgenti riproducibili sono `ModularizzazioneFase5/src/` (282 frammenti ordinati), ricomposti da `ModularizzazioneFase5/tools/build.py`; `ModularizzazioneFase5/manifest.json` definisce l'ordine. La build baseline è **identica byte-per-byte** a `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`. La cartella storica `Modularizzazione/` (due HTML) non è la fonte di sviluppo della Fase 5. I frammenti JS **non sono ESM isolati**: mantengono scope condiviso, dipendenze implicite e ordine d'esecuzione. Riferimento delle responsabilità e dei test: `Documentazione/Candidati/CONTRATTI_SEI_MOTORI_FASE5_2026-11-02.md` e `CERTIFICAZIONE_BROWSER_NATIVO_EVENTLAB_2026-11-02.md`. I capitoli sottostanti non aggiornati descrivono anche architetture storiche: questa nota ne chiarisce il contesto, senza cancellarli.


> **Interfaccia eventi Fase 5:** Atlante e Gioco convivono in un solo HTML; l'Atlante è proprietario dei dati dichiarativi, i motori del Gioco verificano gli effetti. La sospensione e la persistenza sono state verificate in Chromium nel caso certificato dal run `41520037772` (18/18), non nella progressione naturale di tutti gli eventi.


Documento d'orientamento per la **Fase 5 unificata**. I riferimenti a v1.61 descrivono specifici sottosistemi ereditati, non il prodotto corrente. Prima di una modifica leggere i sorgenti effettivi.

## A. Forma attuale

- **Prodotto giocabile:** un file HTML autonomo con Gioco e Atlante Studio; la baseline ufficiale resta immutata.
- **Fonte editabile:** `ModularizzazioneFase5/src/`, 282 frammenti ordinati secondo `ModularizzazioneFase5/manifest.json`. Il builder `ModularizzazioneFase5/tools/build.py` ricostruisce il file completo.
- **JavaScript:** i frammenti condividono scope e ordine d'inizializzazione. Non sono API ESM isolate; un intervento locale richiede verifiche sulle dipendenze.
- **Stato partita:** `S` contiene i dati persistenti, `ui` conserva lo stato visuale. `baseState()`, `normalizeSave()`, `load()`, `save()` vanno analizzati nella Fase 5 effettiva; le chiavi localStorage della v1.61 sono **storiche** e non vanno usate per migrazioni senza controllo.
- **Integrazione IA:** i nuovi sorgenti si modificano in una branch GitHub; Copilot senza GitHub usa il kit completo con commit base verificato. Vedi `Documentazione/COPILOT_TEAMS_GUIDA.md`.
- **Storico:** i due HTML separati e `Modularizzazione/src/` appartengono alle release precedenti.

## B. Moduli e interdipendenze

| Ambito | Funzioni / oggetti da cercare | Dipendenze da preservare |
|---|---|---|
| Mappa, territori e mondo | `WorldGen`, `RegionEngine`, `EXCEL_REGION_MODEL` | Dati regionali, risorse e stato delle regioni |
| Fauna | `FaunaEngine`, `EXCEL_FAUNA_MODEL` | Consumi reali, popolazioni, pressione predatoria e migrazioni |
| Economia | `EconomicVBA`, `WorkEngine`, `RaccoltaEngine`, `EquipmentEngine` | Lavoratori disponibili, priorità e risorse |
| Consuetudini lavorative | `WorkCustom`, `WorkCohorts` | Attività abilitate, età, sesso, assegnazioni quotidiane |
| Demografia | `DemographyV119`, `DemographySex` | Coorti aggregate, età mensile, natalità e decessi |
| Fame e alimentazione | `HungerEngine`, `NutritionCohorts`, `FoodDistributionEngine`, `RationPolicy` | Cibo reale, precedenze culturali, salute e lavoro |
| Agricoltura / animali | `AgricultureEngine`, `LivestockEngine`, `FishingEngine` | Cicli, risorse, lavoratori e abilità |
| Società | `SocialEngine`, `ExperienceEngine`, `OriginEngine` | Scelte e memorie basate su fatti documentati |
| Incidenti | `PredatorIncidentEngine` | Scelte native e conseguenze reali |
| Nuovi eventi | `EventAdapter` | Esecuzione solo di azioni/condizioni supportate |
| Narrativa originale | `NativeNarratives`, `NativeSlotRegistry`, `NativeSlots` | Testi in uscita, **mai** duplicare meccaniche |
| Interfaccia e avvisi | `pendingEventData()`, `note()`, `showSettings()` | Finestre, cronaca, JSON e blocchi decisionali |

## C. Nutrizione e lavoro: particolare attenzione

- Le persone non sono oggetti individuali persistenti: `DemographySex` gestisce conteggi aggregati per sesso e mese di età.
- `WorkCohorts` determina chi è disponibile ogni alba e su quali attività può lavorare, rispettando `WorkCustom`.
- `NutritionCohorts` conserva un **debito nutrizionale medio per mese di età e sesso**: non sono 2.424 personaggi né carriere persistenti. Il ramo è attivo nella presenza della scelta sociale `effect.type === 'priorita_cacciatori'`.
- `FoodDistributionEngine` gestisce le quote alimentari senza inventare provviste. La precedenza ai cacciatori usa quelli **realmente assegnati** e poi distribuisce il resto secondo il diritto alimentare esistente.
- Non spostare in modo implicito lavoratori o cibo a favore della caccia. Il consumo e la distribuzione sono meccaniche separate.

## D. Architettura dell’Atlante e dei JSON

Nel file dell’Atlante:
- I dati degli eventi sono incorporati in `<script id="atlasData" type="application/json">…</script>`.
- L’editor v3.1 salva localmente sotto `miociv_atlante_eventi_v3_1`, con recupero conservativo da `miociv_atlante_eventi_v3_1_candidato` e `miociv_atlante_eventi_v3_0` oltre alle chiavi precedenti. I dati locali non sono incorporati nell’HTML.
- Le **43** schede native sono descritte dal registro `NATIVE_SLOT_REGISTRY`.
- Esportazioni differenti hanno scopi differenti: progetto editoriale, testi collegati, e pacchetto eventi.

Nel file del gioco:
- `NativeSlotRegistry` corrisponde al registro dell’Atlante per questo snapshot.
- `NativeSlots` valida `miociv-native-slots/2.0` e applica i campi usando `slotId`. Dove disponibile, la mappatura delle scelte usa un ID tecnico; in altre parti usa l’indice/posizione, perciò non presumere una corrispondenza semantica garantita dopo modifiche del motore.
- `NativeNarratives` mantiene il formato legacy `miociv-native-texts/1.0`, che cerca frammenti di testo e può non trovare una corrispondenza.
- `EventAdapter` lavora con `miociv-event-pack/2.0`; non convertire gli eventi originali in nuovi pacchetti senza una decisione esplicita.

**Esempio di slot verificato:** `primo-patto/choice/scorte_comuni/description`.  
**Esempio di compatibilità importante:** la terza scelta in `uno-molti` conserva l'ID storico nel registro ma l’editor v3.1 ne documenta il significato v1.61 («Nutrire prima chi va a caccia»). La mappatura resta posizionale, quindi non rinominare ID né cambiare ordine senza una migrazione esplicita. Vedi `STATO_PROGETTO.md`.

### Flusso di personalizzazione

```text
Atlante v3.1 → modifica un campo collegato → esporta JSON miociv-native-slots/2.0
         ↓
Gioco v1.61 → Impostazioni → Testi con ID stabili → importa il JSON
         ↓
NativeSlots applica il testo al momento della visualizzazione dell’evento
```

L’importazione produce **dati salvati nel browser**. Se vuoi che diventino predefiniti del gioco distribuito, occorre un’integrazione esplicita nel codice/nei dati iniziali dell’HTML, conservando la possibilità di aggiornamenti successivi e documentando la precedenza dei profili locali.

## E. Salvataggi e migrazione

Il codice migra partite più vecchie tramite `normalizeSave()`. Il profilo `S.nativeSlots` può essere ricaricato dai dati salvati e dal profilo globale locale. Nelle nuove versioni preservare i campi introdotti dalle v1.60/v1.61, inclusi `workCustom`, debito alimentare e profili narrativi.

**Non confondere:**
- `Esporta partita`: dati correnti della simulazione.
- `Progetto JSON` dell’Atlante: progetto per riprendere il lavoro editoriale.
- `Testi collegati al gioco`: pacchetto di testi applicabili.
- `HTML`: programma e dati predefiniti, non equivalente ai JSON sopra.

## F. Sviluppi architetturali futuri (non implementati nel kit)

In futuro converrebbe dividere il monolite HTML in moduli per economia, demografia, società, eventi e UI, introducendo una build che generi sempre un HTML distribuibile. Questa è una **proposta**, non lo stato attuale. Migrare a moduli dovrebbe avvenire in una versione dedicata con test di regressione, senza modificare contemporaneamente le regole del gioco.


## G. Architettura storica — 20 ottobre 2026 (sostituita dalla Fase 5)

**Nota storica: non applicare questa sezione allo sviluppo attuale.** Nel 20 ottobre la fonte tecnica era `Modularizzazione/src/`: 40 frammenti JavaScript Gioco, 13 Atlante, CSS, JSON e template distinti; `Modularizzazione/config/` conserva l'ordine delle inserzioni, `Modularizzazione/tools/build.py` genera due HTML autonomi offline in `Modularizzazione/dist/`. I frammenti JS non sono ESM e non sono eseguiti individualmente. Alcune macrosezioni restano intenzionalmente contigue. Distinguere la promozione dell'architettura dal collaudo funzionale incompleto delle candidate v1.62.101/v5.64. Rapporto in `Documentazione/Candidati/RAPPORTO_MODULARIZZAZIONE_LOSSLESS_2026_10_20.md`.

## H. Vincoli architetturali sulla scoperta e sulla conoscenza — 27 ottobre 2026

Riferimento normativo del progetto: [Principi fondamentali — Scoperta e conoscenza](MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md). Questa sezione è **vincolante per gli sviluppi futuri**; i paragrafi storici A–F descrivono versioni precedenti e non autorizzano una UI onnisciente.

1. **Verità simulata vs conoscenza percepita.** I motori conservano stato fisico e regole indipendenti dal sapere dei gruppi. La presentazione al giocatore usa soltanto osservazioni, ipotesi, esperienze e conoscenze disponibili alla comunità; non leggere direttamente variabili nascoste per rivelarne spiegazioni o probabilità.
2. **Modello concettuale distinto.** Osservazione, ipotesi (anche errata), esperienza accumulata, conoscenza e tecnologia sono stati/concetti differenti. Non trattare un evento come sinonimo di tecnologia scoperta o un livello numerico come verità nota.
3. **Scoperta emergente.** Le tecnologie possono avere più percorsi di apprendimento, prove fallite e risultati differiti. Lo sblocco deve derivare da condizioni ed esperimenti realmente risolti dal Gioco; nessuna risposta editoriale garantisce da sola una tecnologia, salvo un meccanismo esplicitamente progettato e approvato.
4. **Confine Atlante–Gioco.** L'Atlante possiede testi, eventi, condizioni, scelte, concatenamenti e dichiarazioni tecnologiche editabili; gli adattatori validano operazioni tipizzate e i motori competenti applicano gli effetti una sola volta. Nessuna formula concorrente per consumo, crescita, deterioramento o altre conseguenze già governate dal Gioco.
5. **Diversità delle civiltà.** Ambiente, conoscenze e risorse governano le possibilità: agricoltura e sedentarietà non sono requisiti universali o percorsi obbligati. Le comunità nomadi conservano saperi; i terreni e le infrastrutture restano legati alle regioni secondo le regole dei motori.
6. **Informazione progressiva e verificabile.** Le interfacce non devono rivelare tecnologie ignote, percentuali reali di successo o cause nascoste. Devono però offrire riscontri osservabili dei tentativi, così da consentire apprendimento invece di casualità incomprensibile.
7. **Evoluzione controllata.** Una nuova meccanica richiede intervento esplicito nei motori e nei contratti condivisi, non codice nei cataloghi narrativi. Per ciascuna tecnologia usare matrice prerequisiti → operazioni → adattatore → motore → effetto, con test di mancata doppia applicazione.

Questi sono **vincoli di design e implementazione**, non un'affermazione che tutti i motori correnti li soddisfino già. Ogni scostamento osservato va registrato e corretto in una candidata verificata; non riscrivere retroattivamente la cronologia tecnica.

### Tempo assoluto e calendario conosciuto — integrazione del 27 ottobre 2026

- **Tempo assoluto del motore:** dalla prima alba fino al massimo di **300 anni complessivi**, conteggiati secondo il calendario interno reale del Gioco. Questo limite non dipende da tecnologie, eventi, calendari adottati o perdita delle conoscenze; non va azzerato o posticipato.
- **Percezione della comunità:** inizialmente il giocatore vede soltanto riferimenti temporali effettivamente conosciuti (albe, stagioni, ricorrenze). Non esporre un anno assoluto onnisciente nell'interfaccia ordinaria.
- **Misurazione degli anni:** il conteggio calendariale esplicito emerge da una o più conoscenze/tecnologie da progettare nell'Atlante con osservazioni, prove e condizioni coerenti; non rappresenta uno sblocco automatico a data fissa.
- **Epoca del calendario:** quando la comunità adotta una datazione, il calendario visibile può partire da un nuovo riferimento (es. Anno 1 della prima datazione), senza rivelare retroattivamente i decenni assoluti trascorsi. Eventuali revisioni o calendari alternativi non mutano il tempo simulato.
- **Fine partita:** raggiunti 300 anni assoluti, il Gioco conclude e genera l'epilogo; non è necessario che la comunità abbia imparato a contare gli anni. L'epilogo può utilizzare i dati storici interni, distinguendo la ricostruzione finale dal sapere posseduto durante la partita.

**Stato:** principio progettuale vincolante; il calendario culturale e il blocco automatico a 300 anni non sono per questo dichiarati implementati o testati.


## UX-01 e NUM-01 — Separazione tra simulazione e presentazione

[UX-01](../docs/specifiche/UI-01.md#ux-01--centralità-dellesperienza-del-giocatore) e [NUM-01](../docs/specifiche/UI-01.md#num-01--coerenza-semantica-dei-dati-visualizzati) sono vincolanti. Motore e produttori canonici conservano precisione, osservazioni e causalità. Lettori e proiezioni puri conservano valori, copertura, unità, ambito e fase. Il livello di presentazione applica formattazione semantica condivisa e gerarchia informazione/approfondimento/Vista tecnica, senza riutilizzare quantità arrotondate come operandi. Nessun nuovo motore, copia persistente o mutazione per esigenze grafiche. Collaudare parità live/raw, visibilità, formattazione, cause e leggibilità; rispettare SAVE-01.


**Presentazione semantica (FIX.10):** Il giocatore deve conoscere il significato di un dato, non il procedimento informatico utilizzato per rappresentarlo. Nella vista ordinaria evitare qualificazioni come «intero», «arrotondato», «misurato», «registrato», «nominale», «equivalente» quando non servono alla comprensione; usare linguaggio naturale senza perdere unità, ambito, fase, incertezza o distinzione semantica. Spostare dettagli di rappresentazione e diagnostica nella Vista tecnica; non nascondere limiti reali o trasformare dati mancanti in zeri. La Vista tecnica conserva la precisione interna; il rendering non usa il valore rappresentato come operando. [FIX-01](../docs/specifiche/UI-01-P03-4-FINAL-POLISH-01-FIX-01.md).
