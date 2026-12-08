# P05.2-B2.4-C1 — SINGLE-IMPORT certificazione
8 dicembre 2026. Chiusura documentale e promozione autorizzate. [Evidenze permanenti](UI-01-P05-2-B2-4-C1-EVIDENZE.json).

Release certificata `cc17625b6fd318c1defb3619aeb6b11cb34d404e`, sorgente `5bfbeb98966c3a8d8e0950eb737a6781e514708f`; 286 parti, 3.994.757 byte, SHA256 a5c0ec67d18291edef5b098c3a4d87bbd8af8cd5bb8161c101f3bce53063bbd4. Classifier e cumulativa hanno collaudato la release ricomposta, non solo il sorgente. 3/3 job PASS.

| Workflow | Esito | Evidenza |
|---|---|---|
| [48040314951](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48040314951) | FAIL | 19 verifiche prima del blocco sintetico |
| [48042280396](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48042280396) | FAIL diagnostico | 21 PASS, one_exact_write unico predicato negativo su entrambe build |
| [48046740132](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48046740132) | FAIL diagnostico | doppio commit reale 2→3→4, quota seconda scrittura restituisce true e pubblica intermedio |
| [48049960532](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48049960532) | PASS | ATOMIC_IMPORT 32/32, C1 33/33; B2.3A 64/64, thematic 23/23, TRANSACTION 13/13+30/30, cumulativa e classifier PASS |

## Esito
C1.01–06 PASS nel perimetro definito. Baseline storica controllo negativo: 300099+448795 byte; candidata unico commit 448795 byte, rev 2→3, SHA finale identico (6c603eba16bcf2cfbffa088d75630ae988f49d781c585c179a729ee7b6561ee4). Quota unico commit: false, originale 494290 byte rev 2 preservato, candidata emergenza completa; retry esatto rev 3, RNG invariato durante retry, reload esatto. Secondo commit irraggiungibile. Archivio storico sintetico preservato e continuità invalidata, rientro senza memoria artificiale. Zero errori pagina. D06 invariato, TRANSACTION-01 preservata. Nessuna somma dei marker sovrapposti.

## Matrice R01–R09 vigente
| ID | Stato dopo C1 | Confine residuo |
|---|---|---|
| R01 | CHIUSA statica (INVENTORY-01) | Nessuna attestazione di tutti i transitivi |
| R02 | CHIUSA ordinari verificati | Nessuna progressione naturale implicita |
| R03 | CHIUSA D06 | Sync RAM solo diagnostico, authority async |
| R04 | PASS transazioni ordinarie e C1, quota/rollback/retry/reload | Recovery portatile e guasti nativi C2 |
| R05 | PASS fondazione, import legacy e storico valido | Boot/migrazione legacy fisica C2/C3 |
| R06 | CHIUSA nel perimetro C1 (valido, invalido, annullato, quota, sintetico trigger-source) | Restore portatile R07; fixture guidata non attestata |
| R07 | APERTA | C2 journal, fence, CAS, lifecycle e storico |
| R08 | PASS operativo e C1, sintetico storico e continuità | Fixture guidata/legacy pending residui se necessari |
| R09 | PASS regressioni C1 sulla release effettiva | Chiusura complessiva B2.4-D, L4 full aperto |

Limiti: quota prima della scrittura, reload dopo retry; non arresto fisico, non fixture guidata generale, non concorrenza completa. Node20 deprecato, non bloccante. Evidenze: log filtrati e metadati artefatti (non ZIP integrali). C2 autorizzata separatamente sul ramo tecnico; nessuna certificazione anticipata R07, RESTORE-01, B2.4-D o P05.2 L4 full. Main invariato.
