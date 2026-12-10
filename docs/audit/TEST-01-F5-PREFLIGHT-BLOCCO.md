# TEST-01 F5 — checkpoint locale, campagna non avviata

Base CORE certificata47c03bcb9841c48729586e6bc59c92291bb0f01d/tree8ce471c1c9c74d35475babcd77d2cec8ffd62baf. Protocollo73aab56c1376eaa21203ccc757b9c6a51caaf137.

Preflight identità/clean/ancestry/runtime eseguito. Remoti in sola lettura: candidate/ui-01=99f904212dca1a9bbfcdc9bf9e254e3632cc4a91, main=7bd8abf65f88648c9b97aefebe170268668eb05d. Nuovo ramo locale isolato local/test01-f5; precedente ramo CORE preservato.

STOP F5-02 prima della campagna costosa, come richiesto dal protocollo: API main mostra protected:false, ma API protezione/ruleset/regole applicabili restituiscono403 anche con autenticazione Git locale. Il connettore ha inoltre negato lettura della protezione. Non si presume l’assenza di eventuali gate obbligatori non leggibili. Serve una dichiarazione verificata dei controlli applicabili o accesso in lettura alla configurazione; nessuna richiesta di password/token.

Inventariati73workflow come contratti condizionali, non73obblighi. Individuati canonica39, cumulativaUI, TEST01infrastruttura, routerCIOpt e pipelinelegacy condizionale; applicabilità finale e deduplicazioni non congelate. CI-OPT-01 immutato: solo decisione ipotetica read-only suCORE, reuse=false, nessun push/qualificazione.

G16: riusate le fixture F3 senza build/browser. Analizzati46test proposti,13isolati e30non mappati. Ruoli:11semantici,3build/identity-only documentati e32incerti. I test possono esercitare contratti sostanziali anche se leggono manifest/output. Nessuna mappatura cieca, rimozione o esclusione: fallbackL4 mantenuto. Il controllo build_pipeline invoca anche contratti motori; non è esclusivamente identità.

H01: sequenza dei due workflow e pin mancanti rilevati. Piano minimo preparato, non applicato: Node22oveassente ePyYAML6.0.2prima del piano; riconciliazione reference e digestCORE necessaria senza alterare39comandi. Nessun setup hosted eseguito o disponibilità simulata. Nessuna modifica applicativa o infrastrutturale effettuata mentre il gate resta irrisolto.

F5-05 NOT_RUN, campagna avviata0volte; nessunPASSregressione dichiarato. Nessun test sintetico, browser, tick, installazione, cumulativa, B3, EFG o riqualificazione eseguito. Solo questa nota documentale cambia nel checkout. Nessun workflow, runtime, manifest/dist, test storico, policy, CI-OPT-01, main o candidate modificato. F6 e attivazione sospese. Riprendere dal checkpoint solo dopo risoluzioneG15, completando prima le correzioni e il freeze autorizzato; non trattare questo commit come candidata finale certificata.
