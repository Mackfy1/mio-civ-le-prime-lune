# P05.2-B3.1 BASELINE-01 / FIX-01 — certificazione definitiva del pilot M01
9 dicembre 2026. Commit abb6ab09e2cb5649111594694f06f4518bef4d51; [pilot 48190832777](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48190832777) e [regressione 48190832926](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48190832926), 4/4 job success. HTML invariato 286 parti, 3995130 byte, SHA256 7a8efb6884b15c2e04c783323db3d3a5959f8539bacfeba4b12af2ad06923e2e. [Evidenze finali](UI-01-P05-2-B3-1-FIX-01-EVIDENZE.json); [diagnosi precedente](UI-01-P05-2-B3-1-BASELINE-01-EVIDENZE.json). F01–F10 PASS, 206/206 asserzioni (marker BASELINE_PASS e FIX01_PASS duplicati), 27/27 checkpoint, 18/18 differenziali, 9/9 ripetibilità checkpoint per build, 18/18 reload revision 4→4 e hash esatti. Normalizzazione della fixture confermata; nessuna modifica runtime. F06 9 contesti, 16 chiamate SacredContext20.choose ciascuno, 14 candidati, seed42→389768954, digest identico, authority invariata: 144 estrazioni, non prova di alba stocastica. Due tick per contesto senza estrazioni, EventLab disabilitato. 2214 campioni, zero campioni nulli/zero, 1024 ops/batch per project/measure, timer 0,1 ms. Nessuna review budget per archivio vuoto. Tre ripetizioni in contesti distinti nello stesso runner, ordine alternato.
 
| Alba | P04/P05.1 bytes | B2 bytes | Delta |
|---:|---:|---:|---:|
|10|443094|443186|92|
|11|484149|484241|92|
|12|500993|501085|92|
Sezione 71 byte, temporanee+metadata 69 byte, chiave/separatore 21 byte. Tutti gli hash riproducibili. Incremento 0,0184% all'alba12, archivio vuoto. Nessuna stabilizzazione Q05.1-B o soglia prestazionale.
 
| Alba12, mediane aggregate ms | P04 | P05.1 | B2 |
|---|---:|---:|---:|
|stringify|2,4|2,4|2,5|
|parse|1,6|1,6|1,9|
|clone|4,9|4,95|5,3|
|scratch write|16,9|16,8|23|
|scratch read|8,1|8,1|11,8|
|reload1|789,377|770,341|807,012|
|reload2|780,621|785,455|798,427|
90 campioni CPU e 15 scratch per checkpoint/build, 3 reload per tipo. B2 project 1,172 µs e measure 4,102 µs mediana alba12, P95 2,051/7,813 µs. Tick mediane su 6 campioni P04 101,176 ms, P05.1 97,137 ms, B2 118,615 ms (+22,1% vs P05.1), massimo B2 436,122 ms, read scratch B2 444,2 ms alba10. Segnale da approfondire, non causalità dimostrata; variabilità del runner/persistenza e campioni clusterizzati. Pilot 69,078 s, contesti 65,265 s. CPU Xeon Platinum 8573C 2 logiche, 8121944 kB RAM, Ubuntu24.04.5, Python3.11.18, Node22.23.5, Playwright1.56, Chromium141.0.7390.37; cgroup non disponibile. Riepiloghi aggregati derivano dai campioni grezzi elaborati dal banco; non ispezionato ZIP completo. [Artefatto originale](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48190832777/artifacts/16231639399), digest sha256:1a8baac4fc054764e6e8d384a29586f38f4b324a712424e8e32ff2065f55cb61. Conservazione permanente delle statistiche aggregate, checkpoint, tracce RNG/reload/tick e log selezionati; CSV completo solo nell'artefatto a scadenza, non dichiarato consolidato.
 
Regressione 428/428 marker B2 (non scenari indipendenti), 201 RESTORE, NR04 48/48 e 96 invocazioni, NR06, 99 eventi e 279/339, 184 VM/157 browser, PERF01 818 albe, cumulativa e TEST01 senza esclusioni. Node20 warning noto. B3.1 certificata nel solo pilot M01; B3.2 A–E autorizzata progressivamente, soltanto A ora, M02 con EventLab attivo; B3.3/4 e UI C/D successive. Main protetto.
