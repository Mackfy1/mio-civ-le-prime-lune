# P05.2-B2.4-C2 — PORTABLE-RESTORE / NATIVE-RECOVERY certificazione
8 dicembre 2026. Chiusura C2.1/C2.2 e R07 autorizzata. [Evidenze C2.1](UI-01-P05-2-B2-4-C2-1-EVIDENZE.json), [evidenze C2.2](UI-01-P05-2-B2-4-C2-2-EVIDENZE.json).

| Workflow | Commit collaudato | Risultato |
|---|---|---|
| [48054200673](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48054200673) | b528398d8ab31e875a8118629d85383c4181623b | C2.1 30/30, 3/3 job |
| [48057999133](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48057999133) | f852fb4f6239b4fc6039770670f129962f2f5d2c | C2.2 42/42, 3/3 job |

Release effettiva invariata rispetto a C1: 286 parti, 3994757 byte, SHA256 a5c0ec67d18291edef5b098c3a4d87bbd8af8cd5bb8161c101f3bce53063bbd4; DIST_UNCHANGED e SHA verificato in classifier/cumulativa. Nessuna modifica runtime C2. C2.01–16 PASS nel perimetro approvato. C1 33/33 + C2.1 30/30 + C2.2 42/42 = 105 asserzioni marker RESTORE, non 105 scenari indipendenti. Marker browser distinti 332/332 (13+84+64+23+13+30+33+30+42), NR04 48/48 e 96 invocazioni, NR06 FINAL-ALIGN, P04 184 VM/157 browser, classifier 99/99, cumulativa PASS, zero errori pagina.

## Evidenze determinanti
C2.1 journal BEFORE 494326 byte rev 9, AFTER 494315 byte identico al persistito, storico una memoria recente e una fondamentale integre, rifiuti e annullamento senza overwrite, legacy passivo, fence sessione cooperativa, lifecycle senza overwrite, recupero e reload idempotente. C2.2 abort dopo put corrente conserva documento e revisione; 40/40 CAS (20 per build, primo writer sempre vincitore, nessuna attestazione di fairness); previous e winner esatti. Journal nativo rev 3→4→4, SHA256 recovered identico AFTER d3baebded79899db3fafd27ff0db1b47e6402cfbe16f5bd7cd3b96b1ef90b70e; verifica postcommit rev 3→4→4, emergenza e RNG esatti, digest 8445cadd814ac7697becf29d73befcf7e2cbbefe5bc98c723afddcdfe40736a2. Close effettiva pagina entrambe rev 3→3 originale 494312 byte SHA256 0e083b752ca669734863883d160b5f4972807aafad1e343c70187023308a2958; nessuno stato parziale. Migrazione fisica valida e legacy con ricevuta fallita, sorgente preservata, normalizzazione passiva e secondo boot stabile, metadati malformati bloccano senza nuova partita e mantengono payload esportabile.

## Matrice vigente
| ID | Stato dopo C2 | Confine residuo |
|---|---|---|
| R01 | CHIUSA statica | Non tutti i transitivi attestati |
| R02 | CHIUSA ordinari verificati | Non progressione naturale generale |
| R03 | CHIUSA D06 | Sync RAM solo diagnostico, authority async |
| R04 | CHIUSA nei percorsi verificati | Quota, rollback, retry, reload, verifica postcommit e guasti nativi; non guasti hardware |
| R05 | CHIUSA nel perimetro fondazione, storico e legacy | Migrazione fisica e ricevuta PASS; legacy pending da riconciliare in C3 |
| R06 | CHIUSA C1 | Attivazione guidata residua C3/R08, non attestata dal trigger-source |
| R07 | CHIUSA nel perimetro C2 | Restore portatile, journal, fence cooperativo, lifecycle, CAS, abort e close reale; non concorrenza universale o power loss |
| R08 | PASS operativo, C1/C2; residuo C3 | Fixture guidate e legacy pending da auditare |
| R09 | PASS regressioni C1/C2 | Chiusura complessiva B2.4-D e L4 full aperti |

Limiti: fault controllati su Chromium, non guasto hardware; CAS su DB nativo di prova con documento storico, fence su sessioni cooperanti, non tutte le concorrenze. Close osservato ramo originale, non prova empirica del ramo nuovo. Patch seam postcommit solo HTML servito dal banco. Log filtrati e metadati artefatti conservati, non ZIP integrali. Node20 non bloccante. R07 chiusa; RESTORE-01 complessiva in attesa C3 RESIDUAL-AUDIT-01 (sola ricognizione), D non avviata. Main invariato.
