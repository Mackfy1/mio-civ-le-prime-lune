# UI-01 P01 — stato intermedio 30 novembre 2026

**NON COMPLETATO — NON CERTIFICATO — NON PROMUOVERE A MAIN.**
Base ufficiale 7bd8abf65f88648c9b97aefebe170268668eb05d; specifica consolidata a1e244e5fed51ad69e72439946834ed0bda869ea. Solo candidate/ui-01. Nessun P02–P06, nessun Codex.

## Implementato
- CivEngine.read e InfrastructureTechniqueEngine.read: proiezioni distaccate, normalizzatori operativi conservati.
- HealthEngine.totals, WorkCustom.rule, ProjectCenter.rows, HuntingWatch.current, FoodLotEngine.summary: eliminazione delle scritture informative individuate. Copie regionali per alcuni pannelli e per constructionRepairStatus prima della normalizzazione.
- EventLab.communityGate: anteprima non registrante; condizioni valutate su copia, ripristino in finally; record esplicito da CommunitySignals.recordCurrent a fine tickFlow. Corretto abbinamento triggerSource per quattro avvisi distinti. Cooldown e calendario canonici conservati.
- 16 frammenti modificati. Manifest della candidata intermedia e HTML compilato; percorso ufficiale precedente non toccato.

## Evidenze locali
ZIP integro, commento commit esatto; base 282 frammenti, 3578268 byte, SHA256 3bb25a4ba2c7f99aa6452ec5a7a367dcb3e9d398e4a2065e8c15c8d78d1f4a00.
Intermedia: 282 frammenti, 3579277 byte, SHA256 dd8f99f601186ec1c15d2c430cb49428af992fbe4602cb56acdf1ca61a273560.
Comandi eseguiti dalla directory ModularizzazioneFase5:
- node tools/test_ui01_p01_readonly.cjs: PASS 9 gruppi, fixture VM con dipendenze sostituite dichiarate; non browser.
- node tools/test_contratti_motori.cjs: PASS.
- node tools/test_integrazione_quattro_motori.cjs: PASS 29 asserzioni.
- node tools/test_dispatcher_async.cjs: PASS 210 asserzioni / 9 gruppi.
- node tools/test_operation_gate.cjs: PASS 46 asserzioni.
- node tools/test_ricerca03_efg_p3.cjs: PASS 28 contratti.
- python tools/build.py --strict-release e --strict-release --check: PASS.
- python tools/test_integrita.py: PASS.
- python tools/audit_dipendenze.py: PASS 11 script sintatticamente validi.
- python tools/test_build_pipeline.py: PASS.
- python tools/test_operation_gate_browser.py: BLOCCATO, eseguibile Playwright Chromium headless shell 1200 assente. Nessun PASS browser.
TEST-01 classificato L4 su snapshot Git locale temporaneo dei 19 percorsi realmente cambiati (SHA locali, non commit GitHub); selezione non autorizzata, regressione completa necessaria. Registro canonico non aggiornato in questa tranche; nuove verifiche da integrare nel registro senza abilitare esclusioni. Nessuna regressione completa o certificazione L1 dichiarata.

## Limiti aperti e prossima tranche
La separazione delle letture non è ancora esaustiva. La registrazione degli avvisi è spostata a fine alba: occorre verificare parità fra avanzamento singolo/multiplo, comandi mutanti durante la stessa alba, caricamento legacy, salvataggi, retry e prestazioni (clonazioni). Anteprima senza cache non registra fino alla successiva fase operativa; non assumere equivalenza con tutti i tempi del renderer precedente. Nessuna modifica deliberata ai coefficienti produttivi, capacità o bilanciamenti. Non usare l'intermedia per partite ufficiali.

P01 da completare: audit mutazioni residui, coordinatore cause di pausa e velocità (E11), decisione pendente e recupero senza bypass dei comandi/bridge/DEV (D09), router unico, memoria temporanea di navigazione e contesto, due fasce, pannelli indipendenti e preferenze fuori S, accessi e collegamenti, token/componenti e accessibilità. Rileggere contratti permanenti e matrice TE01–TE12/TD01,TD09,TD11/TF01–TF06 prima della consegna. Aggiornare registro TEST-01 e collaudi automatici e manuali. Gate SAVE, dispatcher, DEV e regressione canonica obbligatoria ancora aperti. Conservare Q01/Q02 per P03.
