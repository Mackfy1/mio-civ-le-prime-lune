# Audit architetturale — Fase 5 modulare, 2 novembre 2026

**Ramo:** `candidate/modularizzazione-fase5-20261102` — nessuna modifica a `main`.

## Verifiche eseguite da GitHub Actions

- Sorgenti ordinati: **282 frammenti** da `ModularizzazioneFase5/manifest.json`.
- Ricostruzione HTML `--strict-baseline --check`: **PASS**.
- SHA-256: `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`, 3.072.645 byte, identico alla Fase 5 ufficiale.
- Test modifica minima su copia temporanea: **PASS**, il controllo strict rifiuta il cambiamento.
- Controllo di sintassi con Node.js dei **10 script applicativi** ricostruiti (shell + template Gioco/Atlante): **PASS**.
- Analisi euristica dei riferimenti fra frammenti: **1.627 relazioni potenziali**. Non sono errori, né dipendenze provate una a una; il conteggio include riferimenti lessicali e potrebbe comprendere falsi positivi. Artefatto `audit-dipendenze-fase5`, run `41516463013`.

## Valutazione

La **scomposizione senza perdita e la sua compilazione sono certificate** dai controlli elencati. **Non è certificata una vera architettura modulare con API e dipendenze isolate.** Molti frammenti JavaScript condividono scope, variabili globali e ordine di esecuzione, quindi rinominare o riordinare le parti può produrre regressioni anche se il compilatore genera un HTML valido.

La build è ancora basata su frammenti classici `.jsfrag`, non ES modules. Il test di mutazione attuale cambia un segmento di shell ed è utile per verificare la pipeline, ma **non prova** che una modifica reale a un motore sia isolata. La firma SHA identica prova la fedeltà del codice, non la correttezza di ciascuna simulazione né di salvataggi/importazioni fra versioni.

## Decisione di rilascio

**NON promuovere a `main` come nuova fonte tecnica ufficiale.** Questa candidata è una baseline di sorgenti riproducibile e adatta a un lavoro ulteriore, non ancora a manutenzione indipendente dei motori.

Per completare il passaggio:

1. Documentare interfacce e proprietari dello stato nei sistemi critici (CivEngine, TechnologyEngine, EventAdapter, ProjectCenter, FoodDistributionEngine, SocialEngine).
2. Aggiungere test di modifica reale di un motore e verifiche di import/export e salvataggi su build generata.
3. Aggiungere test regressivi su gameplay e prove sospese eseguibili in CI; distinguere ambienti browser bloccati da difetti di gioco.
4. Solo dopo revisione e verifiche verdi, proporre PR su `main` e aggiornare `MANIFEST.json`, `STATO_PROGETTO.md` e le istruzioni ufficiali. Conservare l'HTML Fase 5 immutato come riferimento.

Workflow di verifica: `.github/workflows/verifica-fase5-modulare.yml`. Script: `ModularizzazioneFase5/tools/audit_dipendenze.py`.
