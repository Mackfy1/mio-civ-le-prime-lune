# SAVE-01C.2.2 — Checkpoint parziale: coordinatore isolato

> Checkpoint storico del commit f337321. L'integrazione successiva nella build
> è documentata in [SAVE01C2_2_COORDINATORE_INTEGRATO_2026-11-25.md](SAVE01C2_2_COORDINATORE_INTEGRATO_2026-11-25.md).

Base `aaaf31149b1b6c8d2e7dcb6b4dacaf693ec77a87`, PR #95.

**Non è una candidata integrata.** Il prototipo è fuori dalla build canonica. Il backend attivo, il dispatcher e tutti i sorgenti applicativi restano invariati. Nessuna migrazione, nessun nuovo HTML e nessun merge.

## Contratto

`createOperationGate()` crea una barriera esclusiva con `runSync(label, callback)` e `runAsync(label, callback)`. Entrambe restituiscono un envelope `{accepted,value}` oppure `{accepted:false,reason:'busy',active}`; nel caso asincrono è una Promise. Nessun comando respinto viene accodato. Il callback riceve un lease opaco; `assertOwner(lease)` e `shouldStop(lease)` verificano l'identità per chiamate interne autorizzate. `requestStop()` segnala la pausa all'operazione corrente, senza annullare la transazione né ereditare la richiesta nell'operazione seguente. Lo stato è solo RAM. Eccezioni e rejection propagano e rilasciano la barriera. Una Promise accidentale in `runSync` causa un TypeError e mantiene il possesso fino al settlement: non è un percorso da usare nell'applicazione.

## Verifiche effettuate

46 asserzioni PASS sul coordinatore e fixture controllate, eseguite direttamente nel runtime JavaScript dell'assistente. Il test Node riproducibile è `node ModularizzazioneFase5/tools/test_operation_gate.cjs`. Non è stato eseguito in Node in questo intervento. Nessun test browser o ciclo temporale reale eseguito. Nessuna compilazione canonica: il container non riesce a risolvere github.com per il checkout Git. Non vengono alterati manifest o distribuzioni esistenti.

## Da completare

Integrare il coordinatore nei sorgenti attivi, adattare gli ingressi manuali/automatici e i percorsi DEV/bridge, mantenere pausa/ripresa e arresto SAVE-01B; verificare accessi concorrenti e chiamate interne con lease esplicito. Integrare il test nella CI, ricompilare e collaudare il ciclo reale secondo il prompt C.2.2. Non procedere a C.2.3 prima della certificazione. Il prototipo non costituisce protezione effettiva del Gioco.
