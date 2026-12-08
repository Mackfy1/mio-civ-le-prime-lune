# P05.2-B2.4-C3 FIX-01 e RESTORE-01 — certificazione complessiva
8 dicembre 2026. Chiusura C3 e R08 nel perimetro approvato; RESTORE-01 certificata. Fonte [workflow 48067841841](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48067841841), 3/3 job success. Sorgente 39e95f3ebb79d4b1455b916fee4a5444f41390ed; release effettiva 8e78c8a83eeb91841551a19a553d7c4b4e4f2ae3, 286 parti, 3995130 byte (+373 rispetto C2), SHA256 7a8efb6884b15c2e04c783323db3d3a5959f8539bacfeba4b12af2ad06923e2e. Classifier e cumulativa sul commit effettivo, manifest coerente, strict e riproducibilità PASS. Confronto release precedente: unica modifica funzionale activateImportedFixtureFlow in runtime/196, test e documenti; HTML/manifest ricomposti. Main non promosso.

## Diagnosi e correzione
[Diagnosi negativa 48064211748](UI-01-P05-2-B2-4-C3-GUIDED-IMPORT-01-EVIDENZE.json): 56/62, due asserzioni erronee sul pending informativo e quattro relative al difetto istituzionale preesistente. F01–F03: solo riallineamento test, registro discovery pending legittimo, presa visione reale e ledger done senza duplicazione. F04–F08: coppia governo-fondazione/riconoscimento temporaneamente disponibile con target esplicito, guardie e dispatcher invariati, baseline resta controllo negativo, candidata apre e risolve entrambe le decisioni, coppia incompleta rifiutata. F09: consolidamento essiccazione acquisisce davvero tecnologia con prerequisiti preparati dal generatore reale, nessuna memoria artificiale; notifica successiva senza seconda acquisizione. F10 regressioni PASS. [Evidenze finali](UI-01-P05-2-B2-4-C3-FIX-01-EVIDENZE.json).

C3 96/96 (entrambi marker riportano lo stesso insieme), 14/14 scenari import, zero errori pagina e zero probe exception. Candidata 7/7 singolo commit, baseline 11 scritture per 7 import; storico esatto in tutti gli scenari, continuità invalidata secondo contratto. Dieci confronti integrali fuori ramo istituzionale intenzionalmente corretto PASS. Quota originale 494351 byte preservato, emergenza/retry/reload identici 495012 byte SHA256 4e076a17eb0fe66ce4e723c0e9104e4965b419da0bb50f6203f749d408ee81a3, RNG retry esatto. Portable passivo 2/2. F01–F10 e G01–G06 PASS.

## Certificazione RESTORE-01
| Lotto | Evidenza | Marker |
|---|---|---:|
| [C1](UI-01-P05-2-B2-4-C1-CERTIFICAZIONE.md) | Single import e ATOMIC-IMPORT | 33/33 |
| [C2.1](UI-01-P05-2-B2-4-C2-CERTIFICAZIONE.md) | Portable restore | 30/30 |
| C2.2 | Native recovery | 42/42 |
| C3 | Guided import FIX-01 | 96/96 |
| Totale | Tutti rieseguiti nel workflow finale | 201/201 |

Marker browser 428/428 (13+84+64+23+13+30+33+30+42+96; asserzioni non necessariamente indipendenti). C1 ATOMIC 32 sovrapposto, non sommato; C3 FIX-01 marker duplicato non sommato. NR04 candidata 48/48 e 96 invocazioni, NR06 final align, B1 store, classifier 99 eventi, riconciliazione 279/339, P04 184 VM e 157 browser, PERF01 818 albe, TEST01 nessuna esclusione, cumulativa PASS. Le prove sono circoscritte: generator scenarioSave reale ma non click/download grafico; discovery sintetica non prova di raggiungibilità naturale, fondazione corretta non tutte le combinazioni DEV; legacy pending solo casi verificati; CAS cooperativo e close pagina non guasto hardware; log filtrati, non ZIP integrali; Node20 warning non bloccante. R08 chiusa, R07 non riaperta; R09 PASS ma attende D GATE-01. Nessuna certificazione L4 full anticipata.

## Matrice vigente
| ID | Stato dopo RESTORE-01 | Confine |
|---|---|---|
| R01 | CHIUSA INVENTORY-01 statica | Non tutti i transitivi attestati |
| R02 | CHIUSA ordinari verificati | Nessuna progressione naturale implicita |
| R03 | CHIUSA D06 | Sync RAM diagnostico; authority async |
| R04 | CHIUSA nel perimetro | Quota, rollback, retry, reload, verifica postcommit, abort e close nativi; non guasti hardware |
| R05 | CHIUSA nel perimetro | Fondazione, storico valido, legacy e migrazione fisica; legacy pending sociale e rientro verificati |
| R06 | CHIUSA C1/C3 | Singola importazione e scenari guidati verificati; non tutte le combinazioni DEV |
| R07 | CHIUSA C2 | Portatile, journal, fence cooperativo, lifecycle, CAS, recovery; non concorrenza universale |
| R08 | CHIUSA nel perimetro approvato | DEV/sintetico, decisione, cronaca, discovery acquisitiva, controllo negativo, continuità, legacy pending; non progressione naturale |
| R09 | PASS regressioni sulla release effettiva | Gate integrato B2.4-D e certificazione complessiva B2.4 ancora aperti |
