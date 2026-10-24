# Candidato rilascio FIX42 + Atlante progetto 23 ottobre — 24/10/2026

## Basi
- Sorgenti repository: ZIP main fornito dall'utente il 24 ottobre 2026.
- Gioco: MioCiv_Gioco_FIX42_RIEPILOGO_PULITO_CANDIDATO.html; build in Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html.
- Atlante: MioCiv_Atlante_Progetto_2026-10-23(2).html; build in Modularizzazione/dist/MioCiv_Atlante_Modulare_CANDIDATO.html.
- Atlante Studio con progetto HTML incorporato: 37 eventi, 4 istituzioni, 20 contesti religiosi.

## Modifiche
- Configurazioni modulari Gioco e Atlante integrate con le versioni candidate fornite; invariati i due HTML finali.
- Script Atlante del progetto sezionato in 14 file tematici `src/atlante/js/progetto23-*.js`; concatenazione byte per byte identica al singolo script originale; nessun cambiamento runtime intenzionale.
- test_static.mjs aggiornato: l'Atlante del progetto contiene 3 script applicativi anziché i 5 del vecchio HTML e usa AtlasCatalogAPI/AtlasUniversalRegistry anziché AtlasEditor/NATIVE_SLOT_REGISTRY storici. I controlli sui 128 parametri e 32 operazioni condivisi restano invariati.

## Prove effettuate
- `python3 Modularizzazione/tools/build.py --check`: PASS per entrambi gli HTML; byte/hashes esatti delle candidate.
- `node Modularizzazione/tools/test_static.mjs`: PASS per pacchetti nativi vuoti, parsing JS/JSON, assenza risorse remote e registri condivisi.
- Test del progetto HTML in Chromium: non completato (timeout; nessuna certificazione).

## Non verificato / rischi
- Apertura interattiva di entrambi i programmi, import/export reale, regressione spedizioni e demografia, compatibilità di tutte le 37 definizioni eventi e di istituzioni/religioni col motore del Gioco.
- Il test browser_probe.py del repository richiede ancora la vecchia interfaccia AtlasEditor ed i conteggi 125/24: deve essere adeguato ai contratti del progetto prima di essere usato come certificazione.
- La riorganizzazione è per sezioni di sorgente concatenate; non è un refactoring semantico indipendente di tutti i moduli esistenti.
- GitHub main non modificato: nessuna PR creata e nessuna promozione eseguita. Pubblicare come nuova branch di rilascio e non come sovrascrittura della vecchia build.

## Verifica aggiuntiva del 24 ottobre 2026
- `python Modularizzazione/tools/build.py --check`: PASS per Gioco e Atlante.
- `node Modularizzazione/tools/test_static.mjs`: PASS, inclusi 128 parametri e 32 operazioni.
- `node Modularizzazione/tools/test_institutions.mjs`: PASS.
- Test di salvataggio/riapertura (`test_studio_save_reopen.mjs`): il test originale richiede un JSON non incluso nel pacchetto. Adattata la copia del test per leggere il progetto già incorporato nell'HTML (37 eventi), ma Chromium non ha completato il test entro il limite di esecuzione.
- Smoke test Playwright su entrambi gli HTML: esecuzione impossibile, Chrome restituisce `net::ERR_BLOCKED_BY_ADMINISTRATOR` sia su file:// sia su http://127.0.0.1 locale. Nessuna attestazione di apertura runtime.
- Ulteriori test legacy: `test_atlas_project.mjs` fallisce per il JSON mancante; `test_institution_runtime.mjs` e `test_predator_chronicle.mjs` non completati entro 12 secondi; `test_studio_game.mjs` non completato.
- Per sicurezza non eseguire merge su `main` finché prove runtime/browser e compatibilità non risultano completate. Nessun aggiornamento GitHub effettuato.

## Ulteriore verifica indipendente (24 ottobre)
- `node Modularizzazione/tools/test_progetto23_contratti.mjs`: PASS. 37 ID evento unici, scelte senza duplicati, 27 triggerSource presenti come stringhe nel Gioco, 4 istituzioni, 20 religioni, API progetto riconoscibili in Gioco e Atlante. Si tratta di verifica strutturale, non di esecuzione dei trigger.
- Browser Chromium: riprovato anche su pagina minima `data:` e `about:blank` con `--no-zygote`, `--single-process`, `--disable-gpu`, `--no-sandbox`. Nessun output entro timeout; quindi impossibile eseguire o certificare test browser affidabili nell'ambiente corrente.
- Accesso Git dal container: `git ls-remote` fallisce perché l'host github.com non è risolvibile. La connessione GitHub separata non trasferisce automaticamente i file locali e non è stata impiegata per una pubblicazione parziale.
- NON promuovere finché non vi è una prova browser reale e non esiste un trasferimento completo, verificato e atomico dei sorgenti modulari su GitHub.
