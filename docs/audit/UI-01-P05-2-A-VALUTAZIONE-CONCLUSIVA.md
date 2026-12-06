# UI-01 — P05.2-A — Valutazione conclusiva (non certificata)
6 dicembre 2026. Base implementativa `8f80a778dec0a30f69f2d4201b13225720b20b70`, consolidamento inventario `399382de4e39fcc798ada9f99cd9a4334d847765`. [Piano attuativo](../collaudi/UI-01-P05-2-PIANO-ATTUATIVO.md), [decisioni Q05.1](UI-01-P05-1-DECISIONI-TECNICHE.md), [evidenze lotto 02](UI-01-P05-2-A-PRODUTTORI-02-EVIDENZE.md). Valutazione del perimetro A, non avvio B.

## Gate
- Mirato 47711006897 SUCCESS, report permanenti: 99 eventi, 18 acquisizioni, 9 policy sociali, 4 scelte rito, 7 casi territoriali, identità nativa e Atlante, legame rapporto, modalità iniziale e conflitti. 279 righe / 339 occorrenze / 32 parti con match, su 285 parti; inventario permanente. Build strict PASS, SHA runtime invariata.
- [Cumulativa 47711006899](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47711006899): completed / success, commit 8f80a778dec0a30f69f2d4201b13225720b20b70, tentativo 1, job 146276405874; 43 step SUCCESS su 43 visibili. Stato puntuale conservato nel JSON associato. Esito conclusivo acquisito.
- L4 47711006887 skipped per protocollo del push ordinario; non richiesta L4 a questo stadio, da ripetere a D come previsto.
 
## Matrice accettazione A
| Criterio | Stato |
|---|---|
| 99 ID, delivery, contesto e selezione pura | PASS isolato |
| 18 tecnologie, whitelist e prima conservazione | PASS isolato; provenienza e completezza storico in B |
| Adattatori sociali/territoriali/nativi/spedizioni | PASS isolato nel perimetro fixture e funzioni effettivamente esercitate |
| Aggregazione tematica | PASS isolamento, due righe salute e deduplica |
| Inventario lessicale permanente | PASS (non prova di mappa semantica completa) |
| Mappa produttori/consumer e politiche contestuali | PARZIALE |
| P052-01 | parziale per produttori diretti privi di ID |
| P052-02 | parziale; nascita/riparazione e conservazione dati tematici in fixture da estendere, saturazione reale dopo persistenza B |
| P052-04 | parziale; isolamento PASS, cattura causale e durabilità in B |
| P052-03/05/06/07/08/09/10 | non anticipare: B/C/D e verifiche finali secondo piano |

## Residui delimitati in A
1. 164-seasonalnoticeemitter.jsfrag:4 e 189-eventactivationinspectorfix4.jsfrag:219 — cambio stagione effettivo viene scritto via note con regione r1, senza registryEventId. Matrice policy season prevede esito recente solo significativo: manca un adattatore o una decisione esplicita di destinazione con predicato di significatività, senza alterare calendario né inventare una soglia.
2. 166-huntingwatch.jsfrag:31–51 — recupero dopo avviso e cattura effettiva, prima della cancellazione del record. La policy prede-tornate è recente solo se significativo. Manca raccordo tipizzato del recupero con specie/campo e identità episodio; per ora non promuovere da solo il testo. Gestione ciclo avvisi resta P05.3.
3. 163-eventlab.jsfrag:194–214 (signal key e ledger), :525–526 (germinazione realmente appresa), :322/:583 (conseguenze differite/cronache degli effetti): non tutte le note recano l'identità di catalogo o dell'effetto. La matrice research/explore consente passaggi recenti, ma il test sintetico per germinazione o tracce non attesta la loro origine. Distinguere annuncio, risultato ed effetto, usare ID e contesto già canonici; conservare tematizzazione prudente per casi senza attestazione e completare mappa residua. Non duplicare acquisizioni tecnologiche.
4. 187-demographyseasonengine.jsfrag:7 e 188a-observations.jsfrag (registri contabili e operazioni) — aggregatore generico contiene birth/death/repair ma prove del lotto sono concentrate sulle cure. Aggiungere fixture su quantità e unità realmente registrate, senza duplicare i registri né dedurre persone da ferite. P052-02 completo di saturazione solo a B/D.
5. Mappatura finale di destinazione: distinguere nei 279 candidati produttore effettivo, notifica/UI, dichiarazione o esclusione motivata. Non occorre dimostrare raggiungibilità formale di tutto il programma, né forzare un adapter narrativo per ogni announce. Consumer confermati: 168:381–388 renderRight/feed/contatori, 174:413–424 showFeedEvent e :296 feedId rapporto, 176:628–629 decisioni legacy; mantenere i contratti esistenti, nuova proiezione C. Mappa lessicale non è ancora matrice semantica per ogni famiglia.
 
## Confine A/B
La mancata scrittura nell'HTML non è un difetto di A: adattatori volutamente isolati. In B: acquisizione nel confine causale, determinazione esplicita origine new-game/normal play vs migrazione/DEV, attestazione prima occupazione e prima conservazione, legame expeditionId e feedId, snapshot storici, deduplica durabile, retry/reload, retention 180/180 e archivio permanente; non richiederne la prova prima dell'implementazione. Non promuovere vecchi record o assenze a certezza. C e D conservano il proprio perimetro. Non modificare meccaniche, RNG, feed operativo, retention 360, dispatcher o SAVE-01.
 
## Decisione
NON CHIUSA: gate mirato positivo, cumulativa positiva, mappa semantica e prove di classificazione residua da chiudere. Proposto un unico gate A FINAL-RECONCILIATION-01 (criteri 1–5 sopra, senza avviare B), riutilizzando gli esiti già acquisiti e ripetendo solo gate pertinenti secondo protocollo. Nessuna nuova scelta sulle regole di gioco; i casi contestuali non determinabili vengono esclusi motivatamente, non promossi arbitrariamente. La valutazione non introduce codice o modifica test, workflow, runtime o main. Nessun avvio P05.2-B.

## Esito successivo — FINAL-RECONCILIATION-01
I cinque residui sono stati chiusi nel perimetro isolato, gate mirato 47712636137 e cumulativa 47712636051 SUCCESS. La precedente decisione NON CHIUSA è storica e superata dalla [certificazione finale di A](UI-01-P05-2-A-CERTIFICAZIONE-FINALE.md). B ammissibile, non avviata.
