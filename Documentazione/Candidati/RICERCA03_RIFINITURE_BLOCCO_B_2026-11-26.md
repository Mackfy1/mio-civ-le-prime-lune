# RICERCA-03 — Rifiniture blocco B (RIF-B e RIF-C)

Base certificata: `56813da0a5df0bb9945d58c5869d95aa24a51e86` (PR #95, blocco A). Nessun merge.

## Modifiche

- Le ricerche progressive aperte e non concluse sono rappresentate una sola volta nei Progetti, nella scheda In corso se autorizzate e In attesa altrimenti. Autorizzazione, sospensione e ripresa utilizzano OrdinaryCommands.run e ordinarySaveFlow; progressi e backend esistenti invariati. Non viene aggiunto uno stato parallelo. Disponibilità iniziale e sospensione sono rappresentate dallo stesso stato non autorizzato; l'interfaccia non pretende di distinguere retroattivamente una sospensione senza attività.
- Le Direttive Costruzione e Artigianato non duplicano i controlli delle ricerche progressive; le sperimentazioni tradizionali restano in Artigianato. Il riepilogo numerico della ricerca edilizia è trasferito alla diagnostica tecnica nei Progetti.
- Feedback per territorio: condizioni correnti separate dalle osservazioni dell'ultima alba. Il registro constructionDetails.research.inputs rileva legname, materiali non animali e lavoro residuo al confine reale di ricerca (dopo gli altri impegni), senza alterare formule o consumi. Dati storici mancanti non sono inventati. La scoperta resta nel registro delle conoscenze acquisite.
- Aggiornati test_ricerca03_progressiva.py, test_dev_avanzamento_ordinario_ui.py e test_ricerca03_naturale.py; mantenute le verifiche di formule, coorti, persistenza e scoperta. Aggiunti casi di apertura, autorizzazione, sospensione, ripresa, persistenza, tre cause reali di inattività, territori multipli, scoperta, diagnostica e assenza di duplicati. Il percorso DEV usa clic reali su Progetti e conserva il controllo delle albe effettive. I test Chromium devono essere eseguiti dalla CI.

## Ricostruzione e verifiche

- Baseline A verificata per dimensione e SHA-256.
- Sostituiti i soli tre frammenti canonici modificati, con corrispondenza serializzata esatta e univoca secondo le regole di tools/build.py. La sostituzione inversa restituisce la baseline identica byte per byte.
- Sintassi dei tre frammenti e dei corpi JS dei test Playwright modificati verificata in V8; 12 asserzioni isolate sulla proiezione dei progetti e sulla diagnostica PASS.
- Il terminale non raggiunge GitHub: il builder Python e i test Chromium completi non sono stati eseguiti localmente. Il workflow esistente verifica l'HTML indipendentemente con il compilatore originale; esito da verificare su questo commit.

Output: `ModularizzazioneFase5/dist/MioCiv_RICERCA03_RIFINITURE_B_CANDIDATO_2026-11-26.html`

- Dimensione: 3462915 byte
- SHA-256: `d21e1555aef2ce9388946c571af53f13c7b8642bf5ad8740728a0c2c2e3bc25e`
- Catalogo invariato: 99 eventi, 71 tecnologie; 282 frammenti e sei dipendenze incorporate.
- Nessuna modifica a TechnologyEngine, alle formule del motore, alla persistenza, al builder Python o alle configurazioni dei workflow.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_RIFINITURE_B_CANDIDATO_2026-11-26.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_RIFINITURE_B_CANDIDATO_2026-11-26.html)
