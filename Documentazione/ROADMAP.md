# Roadmap operativa — Mio Civ — Le Prime Lune

Aggiornata il 27 novembre 2026. Base tecnica consolidata: PR #99, merge `e5d89d54b5e591111951a4c4ac6330e34ac3c56f`. Fonte: [stato ufficiale](STATO_PROGETTO.md), [specifica EFG](../docs/specifiche/RICERCA-03-EFG.md), [evidenze di chiusura](../docs/collaudi/evidenze/final-polish-01-f3af186.json). Questo documento registra la transizione corrente e non sostituisce le specifiche storiche o l'intero piano di sviluppo.

| Blocco | Stato |
|---|---|
| RICERCA-01 — Conservazione alimentare | Integrato nella release; regressione canonica PASS |
| RICERCA-02 — Salatura ed evaporazione | Integrato nella release; regressione canonica PASS |
| RICERCA-03 — Prime abitazioni, EFG e FINAL-POLISH-01 | Consolidato su main, collaudo manuale riferito PASS e 39/39 canonici |
| SAVE — IndexedDB e recupero | Integrato; nessun ripristino legacy richiesto |
| MIGRAZIONE-01 | Integrato; M01–M06 riferiti PASS, regressione canonica PASS |
| TEST-01 | Operativo osservativo; esclusioni disabilitate; L1 iniziale verificata |
| UI-01 — Interfaccia e informazioni | Prossima priorità alta, da progettare e avviare |

## UI-01 — perimetro concordato

- Revisione dei grafici tecnici.
- Miglioramento della visualizzazione delle infrastrutture.
- Revisione dei bisogni del popolo.
- Pulizia della Cronaca.
- Organizzazione delle informazioni mostrate al giocatore.

Nessuna nuova meccanica autorizzata da questo aggiornamento. Aprire una nuova candidata/PR separata, partendo dal main consolidato; definire i requisiti e collaudi mirati, mantenere il gate canonico prima della promozione. Consultare direttamente le esecuzioni GitHub Actions per commit/ramo mediante l'API del repository; non richiedere link al giocatore se acquisibili. La certificazione L1 non abilita automaticamente esclusioni.
