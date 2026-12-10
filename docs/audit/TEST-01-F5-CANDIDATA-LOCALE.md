# TEST-01 F5 — candidata infrastrutturale locale prima del freeze

Ripresa da `ada9a18` secondo l’attestazione `fe95815b`. La regola main è salvata ma Not enforced; nessun ruleset. Nessuna nuova interrogazione API di protezione.

G15: profilo esplicito `certification` nel runner esistente, 76 descrittori ordinati: 39 canonici immutati, configurazione infrastrutturale corrente, 34 step UI (setup già qualificato) e due job legacy obbligatori. Nessuna selezione adattiva. I contesti legacy operano su copie isolate e trasferiscono gli esatti quattro artefatti build, con verifica SHA. Non si esegue il job di pubblicazione. Le sei intersezioni letterali non autorizzano riuso fra job/cwd/setup diversi.

G16: riutilizzate le evidenze F3 sui 13 ID isolati e sui 46 consumatori dell’artefatto. Le 30 dipendenze aggiuntive non sono mappate indiscriminatamente. Restano 11 dipendenze semantiche, 3 di build/identità e 32 incerte; le incertezze mantengono L4. Nessuna autorizzazione L1 o L2/L3.

H01: Node 22 e PyYAML 6.0.2 prima del piano nei due workflow pertinenti; pin PRE/POST, registro e policy aggiornati. `steps` canonici e `original_workflow_source` conservati. La verifica locale non attesta un’esecuzione hosted. L’oracolo infrastrutturale obsoleto dei nove ID è sostituito dall’insieme esatto dei tredici ID già approvati in F3, senza riduzione delle asserzioni.

I componenti immutati CORE/F3/C5 sono riutilizzati con confronto AST e fonti approvate; i nuovi vincoli sono coperti da controlli mirati positivi/negativi. Nessuna ripetizione sistematica delle asserzioni CORE. L’analizzatore C1 e gli input reali C2/C3 sono verificati nel piano/gate corrente. Il workflow inventario non viene dichiarato nuovamente eseguito.

Campagna finale ancora da eseguire, una sola autorizzata. Tutte le modifiche infrastrutturali precedono il freeze. In caso di FAIL conservare evidenze e non ripetere automaticamente la campagna. Runtime, test funzionali storici, CI-OPT-01, main e candidata remota invariati. F6 sospesa; nessuna certificazione definitiva.
