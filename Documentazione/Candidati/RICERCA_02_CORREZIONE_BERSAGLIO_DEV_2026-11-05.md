# RICERCA-02 — Instradamento DEV della salatura

Base `c157697b2f136ceabfe5167602502af35bb83c72`, stesso ramo `candidate/ricerca02-salatura`.

Modificato esclusivamente il preparatore in `ModularizzazioneFase5/src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`, oltre ad artefatto, manifest e controllo dedicato.

`chainSpec` distingue la catena salatura dalla famiglia tecnica condivisa `conservazione-alimenti`. `attemptNewScenario`, `chainStatus` e `openChainDecision` usano ora ingresso e rami della catena scelta. Se manca l'osservazione, l'ingresso è «Il sapore che rimane»; dopo la scelta canonica diventa «I granelli sul campione». L'osservazione non viene inventata nel ledger. Il proseguimento comprende il risultato alimentare condiviso e la scoperta della salatura, senza selezionare gli ingressi delle altre tecniche. Gli eventi automatici di scoperta sono riconosciuti anche quando non contengono un'azione manuale di consolidamento.

Nessun sale o campione aggiunto dal preparatore: se assenti, la diagnosi richiede esplicitamente una configurazione materiale idonea. Nessuna modifica a catalogo, matrice, costi, motori o modalità naturale.

Eseguiti soltanto:

- Controllo mirato `test_dev_bersaglio_salatura.py`: ingresso nell'osservazione, sua scelta originale, selezione della prova di salatura tramite `openChainDecision`, corretto `chainStatus`, diagnosi e risorse invariate in assenza di sale/alimenti, nessuna preparazione naturale. Per il vecchio evento verificato l'instradamento originale, conservando il suo requisito di esperienza mancante nella fixture. Nessun tentativo sperimentale completato, nessuna alba economica simulata; un incremento del calendario controllato consente la seconda decisione rispettando la guardia quotidiana.
- Build dai 282 frammenti e `build.py --strict-release --check`: superati.

Nessuna simulazione lunga o suite cumulativa. Non è una nuova certificazione della progressione naturale.

HTML aggiornato: `ModularizzazioneFase5/dist/MioCiv_RICERCA02_SALATURA_CANDIDATO_2026-11-05.html`, **3.239.901 byte**, SHA-256 `1fdb499861441104a18f7e9aeca81ce1dd9bf698bed9b54a7eee723ecb4f64f0`. Il rapporto RICERCA-02 precedente descrive la build prima di questa correzione DEV.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_SALATURA_CANDIDATO_2026-11-05.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_SALATURA_CANDIDATO_2026-11-05.html)
