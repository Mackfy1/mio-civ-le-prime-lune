# P05.2-B2.4-B — TRANSACTION-01 / DIAGNOSTIC-01
8 dicembre 2026. Avvio diagnostico autorizzato dopo R01 certificata 9d3fd7b532ec10bd032ee21aca0bf68358ef7323. Nessuna modifica runtime, schema, HTML, manifest, workflow o SAVE-01. Estesa la suite browser B2.3 esistente (64 asserzioni originali mantenute), diagnostica con contatori e marker separati. Gate staging esistente, classifier e cumulativa subordinati a PASS.
 
## RISK-01 — comandi ordinari
- Fixture controllata: ceramica sconosciuta, sblocco canonico e autorizzazione inizialmente disattiva. Select preparato con dataset reale e listener OrdinaryCommands.listen (189:413–415), nessun producer patch, nessuna chiamata manuale a begin. Compare frozen SIMPLIFICATION-01 e candidata sullo stesso stato e RNG.
- Verificare unica scrittura, autorizzazione sì, scoperta no, archivio invariato, parità completa live/raw/authority/RNG. Non dimostra assenza universale di acquisizioni ordinarie.
- Rifiuto quota sullo stesso comando: live/raw/authority/RNG invariati, singola candidata emergenza identica al successo; retry confrontato con bytes preparati canonici (speed=0, MetricsEngine.capture), reload archivio. R04 nel perimetro di questo comando.
- Effetto morale differito preparato, processDeferredFlow reale durante alba con rientro e nuova denominazione: verificare mantenimento memoria al cambio della candidata e parità operativa.
 
## RISK-02 — sync
- 05-script:113 assertSynchronousContext vieta sync con authority e senza isolated. Provare tick pubblico sul backend IndexedDB: rifiuto prima della mutazione, piena parità pre/post.
- 05-script:220–231 isolate è seam RAM canonico per test, non backend autorevole alternativo. Eseguire tick/save nel sandbox con stessa fixture last-step, ripristinare stato, RNG, mondo e storage; verificare assenza di fuga sullo stato autorevole. Registrare esito, errori, scritture, report, memoria, differenze operative e RNG rispetto al successo async. Non imporre artificialmente parità narrativa né trasformare divergenza sandbox in difetto di gioco live. L'osservazione sarà valutata prima di qualsiasi proposta di fix.
 
## Gate
| ID | Attesa |
|---|---|
| T01 | autorizzazione ordinaria, nessuna acquisizione |
| T02 | rollback/retry/reload del comando |
| T03 | cambio candidata per azione differita conserva memoria |
| T04 | rifiuto sync autorevole senza effetti |
| T05 | isolamento RAM, osservazione comparativa senza correzioni |
| T06 | B2.3 64/64, INVENTORY, B2.1/B2.2, NR04, CI-ALIGN, TEST01, cumulativa |
 
Marker P052_B24_TRANSACTION_OBSERVATION e P052_B24_TRANSACTION_DIAGNOSTIC_PASS; PASS significa esecuzione diagnostica e invarianti espliciti, non certificazione di equivalenza sync. R02–R04 rimangono in diagnosi, altri comandi/acknowledgement/prova sospesa/DEV e C restore da completare. Fixture controllate, non progressione naturale. Eventuali anomalie saranno riportate e sottoposte a decisione, nessun fix implicito.
