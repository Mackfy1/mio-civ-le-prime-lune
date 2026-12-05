# UI-01 — P05.1-E — FINAL-AUDIT-01

5 dicembre 2026. Intervento autorizzato: sola verifica residua, nessuna implementazione P05.2. Base `bc406a1be380f558e1ef0fcc8adab1a3ffccb9b6`, runtime FIX-01 285 parti, SHA256 9108dc8181bfdc84750e983584fc35e60c19a1b746ac60318ed2ca4196b8a293 invariato. E01–22 e cinque regressioni storiche preservate. Il workflow già registrato TEST-01 resta invariato; il test esteso lo attiva secondo trigger esistente, anche eventuali cumulativi automatici. Nessun cert-full richiesto.

## Metodo
Inventario AST dei tre documenti ricomposti da manifest, risoluzione marker incorporati, Acorn Node 22, tutti gli 11 script eseguibili. Registrazioni, assegnazioni di handler, selettori/template, alias nominali, chiamate e assegnazioni a S/flag di catena; riferimenti a funzioni, guardie e confini di persistenza con file/riga. Il grafo è conservativo: associazione nominale/strutturale, non prova del flusso di controllo o della raggiungibilità. Ambiguità e target dinamici sono mantenuti nel report, non scartati. Output JSON nell'artefatto esistente, riepilogo nei log. Non dichiarare 472/252 siti storici risolti semanticamente soltanto perché inventariati.

## Matrice dei percorsi residui
| Percorso | Catena statica verificata | Verifica prevista |
|---|---|---|
| Prove sospese | 189:338–344 delegati -> 197 suspend/resume/abandon Async -> Operations/PersistenceFlow -> ledger, commit; resume/abandon guardano S.pending | F01–07: riga e ledger validi prodotti da sospensione reale, rifiuto con altra decisione, delegati stale, ripresa e abbandono autorizzati con verifica raw autorevole |
| Nuovo mondo | 189:399–400 reset (apertura dialogo), confirmNewWorld -> 189:604–630 canSave/ready -> Operations.async/persist | F08–10: pending diretto, reset/confirm stale, flag di catena |
| Import storici | 189:418–452 callback -> prelettura pending -> validatori/callee; EventLab.install e UnifiedEvents legacy disattivati; EventAdapter passa per OrdinaryCommands.run | F11: blocco prima della lettura e reset dei sei input. Non equivale a prova esaustiva delle race di tutti i tipi di file |
| Atlante/editor | shell 05:545–599 syncFromEditorFlow -> confronto catalogo, blocco pending, ID progetti/prove aperte -> bridge 196 applyAsync -> 190 installFlow -> commit; bozze editoriali separate | F12–13: sync reale con pending e prova valida; F21 verifica separata della frontiera bridge con flag sintetico |
| DEV reale | 189:359–399 -> 196 advanceChain/openChain (canSave) e ordinaryAdvanceBlock; mutazioni risorse/skill/botanica/tech tramite OrdinaryCommands | F14–15: accessi diretti e delegati stale con pending; F17 flag di catena su tempo/DEV |
| DEV isolato | shell testEvent -> 196 runAsync -> SaveManager.createIsolated -> dispatcher su copia -> closeAsync | F16: isolamento durante pending; RNG del sandbox non confuso con variazione del vivo |
| Lease/catena | 163:766–784 OrdinaryCommands e capture gate 789–797; 189 PauseCoordinator; 196 wrapper, operation gate condiviso | F18: lease reale trattenuta artificialmente, chiamate estranee rifiutate; F19–22: flag catena in assenza di pending e lease (fixture artificiale) su resume, abandon, bridge Atlante/tempo; eventuale mutazione è finding condizionale, non prova di sequenza UI raggiungibile |
| Backup/restore | 05:725–787 esplicito ripristino con conferma, backup precedente, fence/journal; SAVE01C25B e C26 già PASS | preservare eccezione di recupero, non applicare genericamente il blocco import singolo al ripristino portabile |
| Comandi ordinari / tempo / scelta | 163 OrdinaryCommands.run/listen e capture guard; 189 PauseCoordinator, timer e delegati; 196 wrapper; dispatcher e commit | riuso E01–22, P01.3/4, operation gate, SAVE01C25B/C26; evidenza di doppia risoluzione già presente. Nuove eccezioni Q05.1-D restano P05.4 |

## Criterio di esito
Non sopprimere finding, eccezioni del runner o errori di fixture. Le prove F19–22 sono limiti difensivi sintetici: se falliscono distinguere la mutazione osservata dalla raggiungibilità naturale e analizzare le assegnazioni reali di decisionChainActive. Nessuna correzione runtime automatica. Gate pendente; P05.1 non chiusa e P05.2 non avviata. La copertura residua va valutata dai log e dal grafo, non dal solo stato verde del workflow. Misure P05-B sul delta reale solo dopo implementazione.
