# Riconciliazione conservazione alimentare — 3 novembre 2026

## Provenienza e basi
- Base ufficiale: `main` commit `c668ea666532a0d665d63d4bcff9bca553d1d760`.
- Baseline storica Fase 5 conservata: `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.
- Candidata approvata e già collaudata: `Gioco/Candidati/MioCiv_Conservazione_Alimentare_CORRETTO_CANDIDATO_2026-11-03.html`, SHA-256 `b5a963968114d80fff487d00ad3fd702078cd9063ba3a41469169d3741b4c49b` (3.153.671 byte).
- Fonte di sviluppo mantenuta: `ModularizzazioneFase5/src`, manifest di 282 frammenti ordinati, senza sostituire l'albero con i 276 frammenti della candidata antecedente.

## Differenze riconciliate
- Gioco: 23 cambiamenti localizzati in 9 frammenti ufficiali (TechnologyEngine, TechnologyAttemptEngine, FoodLotEngine, UnifiedCatalogRules, NarrativeVariantContract, EventLab, WorkTutorial, MetricsEngine, ProjectCenter). Il Gioco decodificato, dopo gli interventi, coincide esattamente con quello dell'HTML approvato.
- Atlante: nuovo catalogo eventi in `src/atlante/019-part.jsfrag` e 4 cambiamenti puntuali in tre frammenti. Il contenuto Atlante decodificato coincide esattamente con l'HTML approvato.
- Progetto canonico: `src/02-script.htmlpart` aggiornato esattamente al contenuto dell'HTML candidato.
- Distribuzione: `ModularizzazioneFase5/dist/MioCiv_Fase5_MODULARE_CANDIDATO.html` usa lo stesso blob Git dell'HTML candidato approvato.
- Il formato di escaping della candidata (Unicode preservato e caratteri HTML protetti) è dichiarato esplicitamente nel manifest di release, senza alterare il metodo di compilazione della vecchia baseline.

## Funzionalità
Prove di conservazione con campione casuale dalle scorte e condizioni ambientali fotografate al momento dell'avvio; esito deterministico dopo attesa; approfondimenti narrativi; 24 varianti dell'esito; scoperte non passive; politiche di trattamento delle eccedenze per sette categorie alimentari; effetti reali sui lotti e consuntivi separati di trattamento riuscito/fallito. Salatura presente nelle Politiche quando scoperta. Nessuna duplicazione del motore di deterioramento.

## Controlli
- Verifica in memoria della corrispondenza esatta dei due template HTML decodificati e del progetto canonico con la candidata approvata: superata in questa riconciliazione.
- Baseline 2 novembre: non modificata.
- Collaudo naturale precedente: percorso essiccazione fino all'alba 241, 395 lotti trattati, senza errori JavaScript nel test, con storage simulato.
- Test CI di questa branch: consultare i risultati di GitHub Actions della PR #81. Non dichiarati superati finché non risultano completati con successo.

## Limiti della copertura
Mancano ancora prove naturali complete dei rami affumicatura, salatura, fermentazione, oltre al caso in cui il consolidamento si presenti con un'altra prova attiva. Il collaudo originale da 241 albe non equivale a verifica di persistenza dopo riapertura del browser; questo è un controllo separato della suite.

## Regola di rilascio
Nessuna promozione su main se la build della branch, i contratti reali e la regressione browser non passano. La Fase 5 precedente resta reperibile in Git e il prodotto per il giocatore rimane un unico HTML standalone.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Conservazione_Alimentare_CORRETTO_CANDIDATO_2026-11-03.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_Conservazione_Alimentare_CORRETTO_CANDIDATO_2026-11-03.html)
