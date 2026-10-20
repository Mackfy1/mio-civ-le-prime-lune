# B14B/6A — Consuetudini lavorative: primo intervento nativo

Data: 20 ottobre 2026. Stato: candidata NON promossa.

## Basi verificate
- Gioco v1.62.75 — `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_75_Tutela_Testi_Coerenti_B14B_CANDIDATO.html`
- Atlante v5.40 — `Atlante/Candidati/MioCiv_Atlante_v5_40_Tutela_Locale_B14B_CANDIDATO.html`
- Prima candidata v1.62.76 (collaudo 27 PASS / 1 FAIL) — `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_76_Consuetudini_Native_B14B6A_CANDIDATO.html`
- Candidata corretta **v1.62.77**: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_77_Consuetudini_Memoria_B14B6A_CANDIDATO.html`.
- Atlante non modificato; v5.40 resta la candidata abbinata.

## Audit iniziale
- `WorkCustom` governa chi può lavorare, quattro modalità `tutti/maschi/femmine/nessuno`.
- `WorkCohorts` determina le assegnazioni per fascia di età e sesso; `EconomicVBA` governa le quote delle attività; `FoodDistributionEngine` governa l'alimentazione e non va coinvolto nella modifica dei permessi.
- `UnifiedWorkContract514` già valida azioni `work.access.set` e `work.priority.set` dei record registry; `UnifiedWorkEffects514` usa già `WorkCustom.change`.
- Le consuetudini manuali sono scritte da `WorkCustom.change` e ricordate da `SocialEngine.remember`.
- `SocialEngine.adoptTradition`, per il candidato `accesso_lavoro`, duplicava internamente la scrittura di `S.workCustom.access` e della sua cronologia.
- `SocialEngine.traditionCandidates` integra i permessi già presenti fra i precedenti di «Il Peso delle Tradizioni», che li può riformare.

## Modifica effettiva
Nel ramo `accesso_lavoro` di `SocialEngine.adoptTradition` sostituita la mutazione manuale con `WorkCustom.change(t.job,change.rule,true)` dopo verifica `WORK_NAMES`, `WorkCustom.modes` e attività sbloccata. Il motore originale resta l'unico proprietario della decisione; la cronologia del lavoro è prodotta una volta dal proprietario WorkCustom.

La prima candidata mostrava un problema reale: `WorkCustom.change` chiama `SocialEngine.remember`, che normalizza `S.social`, sostituendone il riferimento. La riforma continuava ad aggiornare il vecchio oggetto `social`, lasciando non chiusa la decisione formativa. Nella v1.62.77 il ramo riaggancia `social=S.social` dopo il cambio nativo, preservando l'esecuzione una sola volta e la chiusura della scelta.

Questa modifica **non rende ancora configurabili dall'Atlante le scelte del Peso delle Tradizioni**. Il B14B/6 rimane aperto: serve un contratto native-presentation dichiarativo vincolato agli eventi effettivamente pertinenti, con editor, importazione, anteprima, applicazione, narrativa e test end-to-end. Non confondere i registry importati con gli eventi nativi.

## Test e controlli
- Suite pubblicata: `Test/Candidati/COLLAUDO_B14B_6A.cjs`, derivata dalla regressione B14B/5 con due prove Chromium aggiuntive dedicate a riforma del lavoro e persistenza.
- Workflow: `.github/workflows/collaudo-b14b6a.yml`.
- GitHub Actions run: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39415246736
- Prima esecuzione: run 39415246736: **27 PASS, 1 FAIL**, problema della memoria formativa scoperto dal browser.
- Collaudo corretto **v1.62.77**: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39415472437 — **SUCCESS, 28 PASS, 0 FAIL, 0 errori**, verificato nei log del job 118603292189. Le 2 prove aggiunte e le 26 regressioni risultano PASS.

## Rischi / residui
- Controllare end-to-end la variazione della ripartizione `WorkCohorts` alla prossima alba e l'eventuale rilevanza di permessi non sbloccati; la prova di persistenza non equivale a un test di produttività.
- Audit completo delle 43 schede e loro fondate consuetudini da continuare.
- Atlante editor, binding `native-presentation`, convalida import/export e descrizione dinamica delle scelte da implementare.
- Versioni ufficiali e MANIFEST invariati.
