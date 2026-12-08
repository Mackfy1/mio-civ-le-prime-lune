# P05.2-B2.4-C3 — RESIDUAL-AUDIT-01
8 dicembre 2026. Audit statico autorizzato, base certificata C2 67f8d79a4b4adb4de12f14036fc331fbe204dd85, HTML SHA256 a5c0ec67d18291edef5b098c3a4d87bbd8af8cd5bb8161c101f3bce53063bbd4. Nessuna modifica runtime/test/workflow, nessuna nuova esecuzione. Obiettivo: determinare se la copertura sintetica residua richieda un gate. Non è certificazione dinamica né diagnosi di regressione.

## Percorsi riconciliati
Riferimenti relativi a ModularizzazioneFase5 alla base certificata.
| ID | Percorso effettivo | Evidenza acquisita / limite | Esito audit |
|---|---|---|---|
| S01 | src/atlante/065-part.jsfrag:25–62 → src/05-script.htmlpart:700 → runtime/196:378–445; guided sandbox, scenarioSave non enumerabile, export file prima di attivazione | P05.1-E F16 (test_ui01_p05_1_e_browser.py:281–285) verifica isolamento/supported del guided, non export archive; B2.4-B D01 natural sandbox reale (test_ui01_p05_2_b2_3_a_browser.py:539–550), non round trip guided | PARZIALE |
| S02 | runtime/189:639–678 → runtime/196:480–499, evento assente/non registry/triggerSource | C1 sintetico usa resoconto-spedizione trigger-source; conferma, annullamento, quota, storico e rientro, 33/33. Non raggiunge evaluateNowFlow per evento guidato idoneo | PASS solo trigger-source |
| S03 | runtime/196:480–499 → runtime/163:420–441 e successive diramazioni; attivazione vera, decision/discovery/chronicle | D02/B2.2 coprono dispatcher ordinario, D01 natural sandbox. C1 non esercita target-activated nell'import guidato | RESIDUO |
| S04 | runtime/189:650–674 → src/05-script.htmlpart:557–574; pending o catalogo protetto differisce, riconciliazione differita | C1 FIX-01 prepara catalogo solo se consentito; P05.1-E F12/F13 verificano guardie normali, non decisione prodotta dall'import sintetico | RESIDUO |
| S05 | runtime/054a:10–20,30–36; begin/tracked escludono devMode e testScenario.synthetic; migrate invalida continuità | D04 profilo DEV corrente con acquisizione ceramica e continuità invalidata, D05 rientro sintetico, C1 archivio non vuoto | PASS nei percorsi testati; effetti di decisione/discovery guidata non attestati |
| S06 | src/05-script.htmlpart:750–795 → journal → runtime/163:950–986; backup portatile e boot sono passivi, senza chiamata esplicita a activateImportedFixture | C2.1/2.2 restore valido/legacy e recovery PASS, ma senza marker guidato attivo | RESIDUO mirato: provare restore sintetico senza autoattivazione |
| S07 | runtime/163:875–895 e 189:100–116; legacy pending e settle | B2.2 FINAL-ALIGN (test_ui01_p05_2_b2_2_browser.py:443–473) migrazione sociale esatta e settle senza norma/memoria; B2.3 fixture legacy abandoned-return (test_ui01_p05_2_b2_3_a_browser.py:139–176), no memoria territoriale; C2.2 migrazione fisica | Nessuna ripetizione generale legacy richiesta; predator/expedition non attestati universalmente |
| S08 | runtime/196:908–935,975,1063,1179; preparazione DEV e scenario nuovo | Test storici test_save01c23c_dev.py / test_cronologia_sintetica_dev.py / test_dev_bersaglio_salatura.py verificano controlli DEV; FIX03 guardia statica ordine DEV e D04 profilo corrente. Non equivalgono a prova guided export/import né attestazione di tutti i nuovi profili | PARZIALE, nessuna nuova integrazione proposta |
 
## Osservazione determinante
runFlow costruisce scenarioSave prima di attivare e prima di restringere il catalogo (196:413–427). Il marker sintetico viene assegnato alla copia esportabile; il sandbox successivo usa la copia isolata, non va confusa con lo stato esportato. activateImportedFixtureFlow esce anticipatamente per triggerSource (196:484–485): precisamente il caso C1. Per evento registry senza triggerSource e senza pending esegue EventLab.evaluateNowFlow e imposta target-activated/target-not-eligible. Un evento decisionale può creare pending: catalogForSyntheticImport deve allora differire la riconciliazione, mentre una cronaca senza pending può attraversare il ramo di preparazione privata C1 FIX-01. In entrambi i casi occorre attestare il confine del commit e l'esclusione narrativa. Per discovery scegliere un evento realmente raggiungibile con prerequisiti preparati, senza forgiare l'esito. Non assumere che un'asserzione di isolamento del sandbox provi la successiva importazione. Non si evidenzia un bug nuovo: solo copertura dinamica insufficiente.

## Raccomandazione — C3 GUIDED-IMPORT-01 (non avviata)
| ID | Gate minimo proposto |
|---|---|
| G01 | Generare scenarioSave attraverso MioCivShell.testEvent(id,'guided'), non costruire manualmente il marker; validare export pre-attivazione, storico esatto, nessuna mutazione live/raw/authority/RNG del sandbox |
| G02 | Importare realmente una fixture registry decisionale idonea; target-activated, pending/ledger coerenti, un solo commit autorevole, input immutato; catalogo eventualmente differito durante pending, risolvere una scelta effettiva senza nuova memoria sintetica |
| G03 | Importare fixture idonea senza pending (chronicle o discovery) con catalogo divergente, verificare attivazione, riconciliazione privata e singolo commit; esercitare anche discovery realmente eleggibile se distinto e raggiungibile, documentare se non raggiungibile |
| G04 | Quota sull'unico commit dell'import guidato attivato: originale esatto, candidata emergenza completa, retry e reload, nessuna nuova estrazione RNG durante retry; non imporre zero RNG durante vera attivazione |
| G05 | Ripristino portatile di fixture sintetica con archivio non vuoto: boot passivo, no autoattivazione/duplicazione, continuità invalidata quando prevista e storico esatto |
| G06 | Controllo negativo target non idoneo (oltre trigger-source già coperto), differenziale, C1/C2 e cumulativa obbligatori; non richiedere single-write alla baseline storica dove riproduce difetto noto |
 
Perimetro proposto solo banco browser, nessuna modifica funzionale preventiva, nessun catalogo produttivo alterato. Se il gate riproduce difetto, diagnosi separata prima di una correzione. Non ripetere C2 migration/abort/CAS/close né espandere a ogni combinazione di evento DEV. Nessuna attestazione di progressione naturale.

## Conclusione
C3 non può essere dichiarata superflua: G01–G06 coprono un ramo reale non esercitato da C1 e da C2. R08 resta aperta nel residuo guidato; R07 resta chiusa, R06 certificata nel perimetro C1, R09 attende D. RESTORE-01 e GATE-01 non anticipati. L4 full aperto. Audit concluso; richiesta autorizzazione per nuovo collaudo, nessun test o workflow avviato.
