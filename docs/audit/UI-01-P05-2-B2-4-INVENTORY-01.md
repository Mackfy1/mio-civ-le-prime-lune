# P05.2-B2.4-A — INVENTORY-01
8 dicembre 2026. Ordine attuativo A INVENTORY-01, B TRANSACTION-01, C RESTORE-01, D GATE-01 e R01–R09 approvati. Base operativa 0a6aaa5ac330410c16d7db5bc6e223e27645934c. Audit statico mirato dei frammenti indicati sotto, integrato da censimento diagnostico CI su tutti i 286 path del manifest. Nessuna modifica runtime, schema, dist, manifest, motori o SAVE-01.
 
## 1. Inventario degli hook espliciti attesi
| Frammento | Metodo | Contesto osservato |
|---|---|---|
| 055:126 | acquired | discover effettivo: discoveredDay corrente, tracked obbligatorio |
| 163:420,514 | begin x2 | candidata evaluateNow naturale (non force/target); candidata commit decisione |
| 163:631 | registry | ledger e scelta conclusi, prima decision-commit |
| 163:956,984 | migrate, create | normalizzazione passiva e primo avvio mancante |
| 166:40,46 | beforeHunt, recovered | recupero attestato, chiamato da HuntingWatch.step |
| 176:598,633 | beforeNativeSocial, nativeSocial | snapshot prima dispatcher, esito positivo su stage candidate |
| 178:211,290 | beforeExpedition, expeditionReturned | rientro ordinario effettivo, non perduto/abbandonato |
| 188:550 | invalidateContinuity | profilo DEV applicato a partita corrente o nuova, dopo S.devMode=true |
| 189:121,128 | begin x2, finish | candidata privata alba async e candidata finale dopo eventuali sostituzioni |
| 189:355,572 | invalidateContinuity, create | toggle DEV e nuovo mondo esplicito |
 
18 chiamate esplicite attese (non conteggio di fatti o cammini). Censimento automatico verifica multinsieme metodo/frammento, non soltanto numero totale; eventuali ulteriori siti sono anomalie di inventario da riconciliare, non fallimenti funzionali. I riferimenti sono alla base pre-collaudo.
 
## 2. Acquisizioni e catene causali
| ID | Catena osservata | Stato / decisione |
|---|---|---|
| I01 | tickFlow:143–147 → TerritorialCrops.step (039:298,305) → discover coltivazione/semina → acquired | produzione alba, candidato privato in async; prova sync distinta |
| I02 | tickFlow:168 → TechnologyEngine.finishDay (055:156–168) → progressive.finishDay:56 / this.discover → acquired | produzione alba, aggregazione e RNG canonici; non anticipare alla autorizzazione ricerca |
| I03 | tickFlow:229 → EventLab.evaluateNowAsync → evaluateNowFlow:419–449 → SaltEvaporationEngine.discover (086:96) o discover metodo conservazione | clone successivo autorizzato solo non forzato/non target; verificare commit, possibili sostituzioni, first preservation; non generare memoria alla presa visione |
| I04 | UnifiedEventDispatcher.resolve[Async] → EventLab.commit[Async] → commitFlow:508–631 → technology.discover / salt.technique.adopt → discover, registry | candidato proprio con begin; effetto e ledger prima decision-commit; B2.1/B2.2 copertura preparata; non prova di ogni azione |
| I05 | tickFlow:225 → processDeferredFlow:309–329 | clone non tracciato, sole azioni morale.delta e stock.delta; effetti tematici, nessuna chiamata a discover; verificare passaggio candidata senza perdita archivio |
| I06 | normalizeSave:878 → discover metodo legacy | migrazione non è scoperta; nessun begin sul clone di import/load; migrate preserva storia valida |
| I07 | 189:399 OrdinaryCommands.run('laboratorio-dev') → discover | esplicito DEV only, escluso; non autorizzare il wrapper genericamente |
| I08 | 189:151 HuntingWatch.step → 166:40–46 recupero | produttore alba, non reset priorità caccia (189:418) |
| I09 | 189:204 resolveExpedition → 178:211/290 | rientro ordinario; 176:646 risolve immediatamente solo gruppo annientato, escluso; 176/184 ritorni particolari tematici |
| I10 | 176:594–646 resolveEventFlow → dispatcher → stage candidate → nativeSocial | B2.2 certificata async; verificare eventuale sync supportato, nessuna memoria dalla sola anteprima |
| I11 | 163:769 OrdinaryCommands.run → PersistenceFlow.run(make,owner,clone) | assenza begin esplicito; non risulta ancora dimostrato un produttore eleggibile di gioco ordinario in questa catena; inventariare chiamate indirette/route e prove negative |
| I12 | 189:117 tick → PersistenceFlow.sync(tickFlow) → 196 wrapper Operations.sync | nessun begin/finish privato nel tick sync; esiste rischio statico di omissione se backend supportato e produttore raggiungibile. Verificare effettivo assertSynchronousContext; non abilitare IndexedDB sync |
| I13 | 197:82 ripresa prova sospesa → EventLab.commitAsync; 196:446,460,1013,1310 attivazioni di prova | contesto effettivo e DEV/sintetico da distinguere; nessun bypass per force/target |
| I14 | 163:984 / 189:572 create, 189:355 invalidate | solo creazione esplicita, import/restore passivi; verificare primo boot, nuovo mondo DEV, toggle e continuità |
| I15 | 174:394–406 acknowledgeExpeditionReport; 176:572 acknowledgeDiscoveryFlow | presa visione non è nuova acquisizione; memoria di discovery già scritta prima |
| I16 | 188:540–553 applyDeveloperSetup[Async] → applyDeveloperSetupFlow → DEV=true → invalidateContinuity → applyDeveloperResources → devConfiguration.synthetic=true → discover | profilo DEV esplicito, non eleggibile; anche inizializzazione DEV (189:572), nessuna autorizzazione del wrapper ordinario |
 
Le catene sono ricostruite sui riferimenti osservati, non una prova formale di tutti i cammini dinamici. Chiamate indirette, aliases, proprietà dinamiche e dichiarazioni possono comparire nel censimento lessicale; non assegnare automaticamente una copertura positiva. In particolare non si dichiara ancora assenza di produttori ordinari né si considera dimostrato un bug sync.
 
## 3. Diagnostica INVENTORY-01
Esteso il test già registrato test_ui01_p05_2_fixture_contract.py: percorre tutti i manifest.parts, registra percorso/riga/colonna/simbolo per hook memoria, discover diretto, this/Salt discover/adopt, contesti e produttori giornalieri. Assert attesi 18 hook e 9 siti TechnologyEngine.discover; verifica degli anchor di ownership. Delta esplicito non riconciliato blocca il gate, senza modifiche funzionali. Log P052_B24_INVENTORY_CHUNK, SUMMARY, PASS; output è lessicale, non certificazione transitiva. Gate staging esistente, TEST-01 senza esclusioni, classificatore storico/corrente e cumulativa subordinati a PASS. Dist deve restare identico.
 
## 4. Prossimo intervento B2.4-B TRANSACTION-01
Prima acquisire e riconciliare il censimento. Poi diagnostica comparativa browser: verifica del backend/owner e dei punti di stage; comando ordinario reale di sola autorizzazione senza memoria, conferma effettiva di eventuale produttore eleggibile se trovato; sync supportato vs rifiuto IndexedDB, senza forzare backend o indebolire guardie; verificare deferred, presa visione, prova sospesa e contesto DEV/sintetico. Eventuali nuovi casi richiedono evidenza e proposta mirata. R01 in collaudo; R02–R09 non dichiarati PASS. Nessuna modifica SAVE-01 o ai motori. C RESTORE-01 e D GATE-01 rimangono successivi.

## FIX-01 — riconciliazione residui DEV
8 dicembre 2026. Autorizzati FIX.01–06. Workflow [47949670245](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47949670245), job assemble 147084153168: build strict 286 parti, 3.992.786 byte, SHA256 d6eab497cb393fa8318f8fe74658672b40fcbdd9226f9524cb98006567fec563 PASS, FIX-03 PASS. Censimento 224 riferimenti (187 context, 18 memory, 9 technologyDiscover, 6 technologyDaily, 4 discoverOther); due riferimenti non riconciliati, nessuno mancante: 188:550 invalidateContinuity e 188:553 discover. Gate FAIL previsto dal controllo fail-closed, browser/classifier/cumulativa non raggiunti. Ricognizione iniziale incompleta, non regressione runtime dimostrata.
FIX-01 aggiorna esclusivamente i multinsiemi attesi e la catena I16. Verifica statica dell'ordine entro applyDeveloperSetupFlow, ancore univoche, singolo sito discover/invalidate; due controlli negativi su sorgente mutato in memoria (DEV non attivato e discover anticipato/aggiuntivo), nessuna esecuzione del motore. Mantiene tutte le asserzioni esistenti, confronto esatto per metodo/frammento, nessuna esclusione. P052_B24_FIX01_DEV_ORDER_PASS e P052_B24_INVENTORY_PASS attesi, non ancora acquisiti. Censimento lessicale e catene statiche non certificano la raggiungibilità dinamica. R01 in collaudo; TRANSACTION-01 non avviata. Ramo tecnico soltanto, nessuna modifica runtime, schema, dist, manifest, workflow o SAVE-01.

## Certificazione — 8 dicembre 2026
FIX-01 e INVENTORY-01 PASS, workflow 48024263785, 78/78 step, 286 parti e 224 righe censite, 18 hook/9 discover, zero delta, due controlli negativi DEV superati. R01 chiusa nel perimetro statico. [Certificazione](UI-01-P05-2-B2-4-A-CERTIFICAZIONE.md); [evidenze](UI-01-P05-2-B2-4-A-EVIDENZE.json). TRANSACTION-01 avvio diagnostico comparativo autorizzato, nessuna correzione funzionale anticipata.
