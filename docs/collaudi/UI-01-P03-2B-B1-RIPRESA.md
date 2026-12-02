# UI-01 P03.2B — checkpoint locale B1

Data: 2 dicembre 2026. Base: `19c945c452a8e5b042070424fbce570035216fc2`, ramo `candidate/ui-01`.
Questo rapporto accompagna il commit locale B1: implementazione da completare e certificare in B2, senza pubblicazione remota. Non costituisce certificazione P03.2B.

## Implementato

- Registro permanente aggregato `civ.infrastructureInventory` v1: equivalenti di strutture, conteggio derivato, capacità nominale e provenienza per tecnica quando dimostrabile.
- Collegamento ai produttori nativi di costruzione, smontaggio e conversione. Usura e riparazione non riducono patrimonio o nominale; smontaggio proporzionale con residuo persistente, senza arrotondamento per alba.
- Copertura distinta fra nuova regione vergine, patrimonio legacy sconosciuto e sottoinsieme documentato. Mutazioni incompatibili invalidano la copertura; versioni future conservate.
- Letture pure filtrate per abitazione e conoscenze; storico statistico finale di conteggio/copertura limitato a 360 albe, separato dal patrimonio permanente.
- Nessuna nuova interfaccia, formula economica, salvataggio indipendente o modifica del backend IndexedDB.

## File

Runtime: `046-infrastructuretechniqueengine`, `047-infrastructureterritorialwear`, `052-equipmentengine`, `087-civengine`, `163-eventlab`, `188a-observations`, `189-eventactivationinspectorfix4`, sotto `ModularizzazioneFase5/src/gioco/runtime/`.
Inoltre: manifest Fase 5, HTML candidato, `tools/test_ui01_p03_2b_inventory.cjs` e registrazione del test in `docs/collaudi/registro-test.json` come checkpoint locale non selezionabile automaticamente.

## Verifiche realmente eseguite

- Suite VM B1: **35 PASS**, dispatcher e motori reali caricati nella fixture VM esistente. Esempi numerici Q01, residui positivi, usura, riparazione, conversione, legacy, abbandono, letture pure, storico e round-trip JSON.
- Confronto VM di cinque albe con la build P03.2A certificata: stato operativo e campi P03.2A invariati, esclusi soltanto i nuovi campi dell'inventario.
- Contratti dei motori: PASS.
- Integrazione quattro motori: **29 asserzioni PASS**.
- Compilazione canonica, `build.py --strict-release --check`, integrità/riproducibilità e `git diff --check`: PASS. Il compilatore attuale enumera 283 parti nel manifest, senza aggiunta di un frammento da parte di B1.

Le fixture su 361/818 albe verificano la retention, non sono campagne naturali. Il round-trip JSON non certifica persistenza browser, transazioni o retry IndexedDB.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_UI01_P03_2B_CANDIDATO.html`

- Dimensione: **3.735.933 byte**.
- SHA-256: `2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5`.
- HTML P03.2A precedente conservato.

## Ripresa B2 e limiti

Restano i collaudi completi obbligatori: browser nativo, salvataggio/caricamento IndexedDB, fallimento commit/retry e atomicità, regressioni P03.2A complete, stress della precisione e dei patrimoni eterogenei, retention/performance prolungate, revisione dei percorsi DEV/import supportati, integrazione TEST-01/workflow e regressione canonica L4. Non eseguiti in B1 secondo incarico; nessun controllo preesistente disattivato o indebolito.

La verifica di coerenza intercetta variazioni incompatibili di capacità/danno e gli ingressi generici invalidano la copertura. Non è una barriera contro manipolazioni arbitrarie che falsifichino contemporaneamente anche tutti i dati di provenienza. Le allocazioni per tecnica non dimostrabili rimangono sconosciute.

Nessun monitoraggio GitHub Actions, replay diagnostico storico B/C, consolidamento documentale finale o push. Non avviare Q02, P03.3 o interfaccia prima del successivo incarico.

## Aggiornamento B2 — 2 dicembre 2026

Controlli mirati completati senza modificare i runtime B1: 38 gruppi VM B, 67 controlli browser B, 29 gruppi VM e 57 controlli browser A, 39 controlli browser P02.4C, 26 gruppi VM P02.5 e 5 gruppi PERF-01 brevi PASS. Zero errori JavaScript. Compilazione strict, integrità, pipeline di build, audit sintassi (11 script) e registro TEST-01 PASS.

Il differenziale browser preserva tutti i dati A e operativi; proietta soltanto i campi B e i contenitori nati esclusivamente dai relativi campioni. Verificati IndexedDB, reload, fallimento commit con live/raw invariati, stessa candidata al retry, nessuna duplicazione di recuperi e nuova costruzione successiva. Le fixture sono controllate, non campagne naturali; nella breve fixture browser il RNG resta identico con zero estrazioni Math.random. Le misure e i limiti sono in `UI-01-P03-2B-B2-LOCALE.json`.

Workflow cumulativo aggiornato aggiungendo entrambi i test B, senza eliminare controlli o modificare timeout. Pubblicazione autorizzata con `[cert-full]`; cumulativa e L4 complete affidate a GitHub Actions. Restano da verificare i gate remoti prima della certificazione; consolidamento documentale finale e monitoraggio fuori da questo incarico.
