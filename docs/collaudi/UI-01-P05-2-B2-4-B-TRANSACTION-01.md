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

## DIAGNOSTIC-02 — 8 dicembre 2026
Autorizzati D01–D06 senza correzioni funzionali. DIAGNOSTIC-01 [48031217616](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48031217616) 18/18 + 16/16 + 44/44, 13/13 diagnostiche, 64/64 B2.3; HTML invariato 286 parti 3.992.786 byte SHA256 d6eab497cb393fa8318f8fe74658672b40fcbdd9226f9524cb98006567fec563. T01–T04/T06 PASS; T05 osservazione RAM: 1 report, 0 memoria sync vs 1 async, stessa alba 11, nessuna differenza operativa, RNG uguale, 1 scrittura isolata, raw esatto, nessuna fuga autorevole. Non è difetto del percorso autorevole. Log da consolidare alla chiusura del lotto.

### Perimetro sync osservato (audit statico)
05-script:113,132,175,201 assertSynchronousContext protegge authority; 220–231 isolate è RAM canonica con ripristino. 189:92,240–251,463 timer e pulsanti giorno/settimana/stagione usano advanceAsync, che passa tickAsync; 196:57 bridge tickAsync, 196:379–391 sandbox evento runAsync usa createIsolated, runFlow sync legacy usa isolate soltanto in contesto consentito; 05-script:680 shell testEvent usa runAsync; 196:1134,1151 catene DEV dispongono di ramo async. Questi riferimenti non provano formalmente ogni invocazione indiretta. D01 prova rifiuto pre-mutazione di cinque entry point sync su IndexedDB; mantiene T05 come osservazione, non impone parità narrativa nel sandbox. D06 proposta da valutare dopo CI: produzione narrativa certificata nei percorsi autorevoli asincroni, RAM sincrona solo diagnostica/compatibilità tecnica senza requisito di generare cronaca; non riattivare fallback o cambiare SAVE-01.

| ID | Nuove verifiche predisposte |
|---|---|
| D01 | cinque entry sync rifiutate su IndexedDB in entrambi i build; sandbox evento async reale senza contaminazioni |
| D02 | rapporto effettivo B2.3 con memoria esistente; conferma discovery canonica con acquisizione preparata su candidata privata, no duplicazione, archive e feed/ledger conservati secondo contratto |
| D03 | evento deferrable controllato derivato da fixture SAVE01C2.3a: sospensione/ripresa intera e singola, costo legna -1 una sola volta, promemoria/ledger, zero nuove memorie |
| D04 | applyDeveloperSetupAsync reale su fondazione ordinaria, tecnologia acquisita in DEV e continuità invalidata, nessuna memoria artificiale |
| D05 | rientro reale con marker sintetico preparato, report senza memoria; isolamento sandbox async; parità live/raw/authority/RNG |
| D06 | delimitazione proposta sopra, da formalizzare alla certificazione dopo acquisizione evidenze |

Nuove asserzioni e marker P052_B24_TRANSACTION_DIAGNOSTIC02_PASS separati; mantenuti integralmente 64 controlli B2.3 e 13 DIAGNOSTIC-01. Fixture controllate non dimostrano raggiungibilità naturale; D03 usa evento di test con azione stock, non certifica ogni prova tecnologica reale o acquisizione eleggibile; D05 non è importazione sintetica, resta C RESTORE-01. D01 non è prova formale di tutti i chiamanti transitivi. Nessun cambiamento runtime, schema, dist, manifest, workflow o SAVE-01. Gate esistenti, cumulativa subordinata al PASS. R02–R04/R08 nel perimetro di TRANSACTION-01 ancora da valutare; R05–R07/C e R09/D restano aperti.

## Certificazione — 8 dicembre 2026
DIAGNOSTIC-01 e 02 PASS, D06 approvato definitivamente: nessuna parità narrativa richiesta al sandbox RAM sincrono, authority async obbligatoria. [Certificazione](../audit/UI-01-P05-2-B2-4-B-CERTIFICAZIONE.md); [evidenze](../audit/UI-01-P05-2-B2-4-B-EVIDENZE.json). 204/204 browser nell'ultimo run, 78/78 step, dist invariato. R02/R03 chiuse nei perimetri indicati, R04/R08 PASS parziale, C RESTORE-01 avviata.
