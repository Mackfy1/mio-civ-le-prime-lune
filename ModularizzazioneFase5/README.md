# Mio Civ — Le Prime Lune | Fase 5: sorgenti di sviluppo

Distribuzione STEP12 consolidata: `Gioco/MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html`. L’output indicato dal manifest Fase 5 ha gli stessi byte.

**Release conservazione alimentare (3 novembre 2026, dopo merge PR #81):** nuovo HTML unificato `Gioco/MioCiv_Le_Prime_Lune_Conservazione_Alimentare_DEFINITIVO_2026-11-03.html`, SHA-256 `b5a963968114d80fff487d00ad3fd702078cd9063ba3a41469169d3741b4c49b`. Sorgenti `ModularizzazioneFase5/src/` (282 frammenti); compilazione verificabile con `python3 ModularizzazioneFase5/tools/build.py --strict-release --check`. La baseline storica Fase 5 del 2 novembre resta invariata e il relativo hash non è stato alterato. CI completa Fase 5 run `41552475911`, pipeline permanente run `41552476215`, entrambe superate. Collaudo naturale essiccazione 241 albe e 395 lotti: superato su storage simulato; altri rami e riapertura salvataggio da progressione naturale non certificati. Report `Documentazione/Candidati/RICONCILIAZIONE_CONSERVAZIONE_2026-11-03.md`.


**Stato:** sorgenti ordinati e modificabili della Fase 5 unificata (Gioco + Atlante). Il giocatore usa sempre **un solo HTML autonomo**.

## Fonte tecnica e output

- Sorgenti: `ModularizzazioneFase5/src/`, manifest ordinato: `ModularizzazioneFase5/manifest.json`.
- Builder: `python3 ModularizzazioneFase5/tools/build.py`.
- HTML compilato: `ModularizzazioneFase5/dist/MioCiv_Fase5_MODULARE_CANDIDATO.html`.
- Baseline immutabile di riferimento: `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html` (SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`).
- **Non modificare** manualmente l'HTML compilato o la baseline: modificare soltanto i frammenti in src e i dati/configurazioni espliciti.
- La cartella storica `Modularizzazione/` riguarda precedenti versioni a due HTML; non mescolare le due pipeline.

## Come compilare e verificare la baseline

```sh
python3 ModularizzazioneFase5/tools/build.py --check
python3 ModularizzazioneFase5/tools/build.py --strict-baseline --check
python3 ModularizzazioneFase5/tools/test_integrita.py
python3 ModularizzazioneFase5/tools/test_build_pipeline.py
node ModularizzazioneFase5/tools/test_contratti_motori.cjs
node ModularizzazioneFase5/tools/test_integrazione_quattro_motori.cjs
```

Per il collaudo del browser, GitHub Actions usa Ubuntu 24.04, Playwright e Chromium con profilo persistente, eseguendo `test_browser_nativo.py`. Il rapporto di certificazione della baseline è `Documentazione/Candidati/CERTIFICAZIONE_BROWSER_NATIVO_EVENTLAB_2026-11-02.md`.

**Importante:** `--strict-baseline` è il sigillo della *Fase 5 invariata*, non una regola eterna per ogni release successiva. Una modifica intenzionale deve andare in una nuova branch/versione e produrre un nuovo HTML, nuovo manifest di rilascio e una nuova impronta; non aggiornare `official_sha256` per far diventare verde un test fallito. La CI della Fase 5 invariata deve rimanere utilizzabile come riferimento storico. Prima di pubblicare una nuova release, approvare e aggiornare esplicitamente test, manifest e nome artefatto, senza fingere un'identità byte-per-byte con la Fase 5.

## Limite architetturale importante

I 282 sorgenti sono **frammenti di script classici** e HTML in ordine vincolato, non moduli JavaScript ESM con API isolate. L'ordine del manifest e le dipendenze globali sono parte del contratto. Non riordinare i frammenti o spostare dichiarazioni tra contesti senza test dedicati. L'obiettivo di questa fase è rendere riproducibile e più sicura la manutenzione, non riscrivere i motori.

## Regola delle modifiche

1. Verificare `MANIFEST.json`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md` e `Documentazione/STATO_PROGETTO.md`.
2. Modificare solo i sorgenti pertinenti e conservare invarianti: coorti per età/sesso, `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `SocialEngine`, `EventAdapter`, stato Progetti e salvataggi.
3. Generare un nuovo HTML *candidato* e confrontarlo con la versione ufficiale.
4. Eseguire test statici, contratti e percorso browser specifici; registrare separatamente test mancanti.
5. Promuovere in `main` soltanto dopo review delle differenze e risultati di GitHub Actions.

Il bootstrap `Strumenti/bootstrap_fase5_modulare.py` è storico e **non va rieseguito** sui sorgenti già pubblicati. Il file `ModularizzazioneFase5/dist/` è distribuzione verificabile, non origine di modifiche.
