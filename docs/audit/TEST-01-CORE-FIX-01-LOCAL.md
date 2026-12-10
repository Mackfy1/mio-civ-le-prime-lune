# TEST-01 CORE FIX-01 — candidata locale

Base locale `0d195df85adcc7b56d60c2d0b3193ede05757f09`, tree `5769989e11ffbe998c038d11ae4c87cd02d6f407`. Protocollo documentale `b088fc6589475a70d5e269b7b8fc7f6d95eead2b`. Solo X01–X04; F0/F1/F4-A chiuse e non riaperte.

X01/X02: piano identificato da run ID e digest, ricevute append-only con identità head/tree/profilo/fase/comandi esatti, cache di risultati confrontata con le ricevute. Schema, ordine, cardinalità, duplicati, risultati estranei, tempi e coerenza status/exit/drift verificati. Finalizzazione non-PASS in caso di assenza/interruzione/invalidità, preservando risultati e SKIP motivati. I file finali esistenti non vengono sovrascritti. CLI plan/pre/post/finish e marker TEST01_RESULT/FINAL mantenuti; finish non-PASS restituisce exit1.

X03: PRE originale preservata, POST ammette soltanto setup dichiarato fra fasi dopo PRE completata, vincolato a profilo e digest dei due workflow invariati. Nessun wildcard PATH/ambiente. Playwright1.56.0 e Chromium revision1194/version141.0.7390.37 verificati contro identità Linux x86_64 già qualificate senza avviarli; Node22/PyYAML6.0.2 richiesti. POST viene poi fissata e controllata fino a finish. Ambiente invariato WSL ammesso; profili senza browser nessuna transizione. Iniezioni di metadati solo nelle fixture, non prova del setup hosted.

X04: famiglia sintetica nello stesso esecutore, riuso Git/Python innocuo. Nessuna simulazione, browser, installazione, suite C2/C3 da74asserzioni o regressione cumulativa. Analyzer/strict precedenti riutilizzabili previa verifica di identità dei rispettivi input; nessun PASS inventato. Risultati effettivi nel pacchetto locale.

Confine di fiducia: ricevute e hash proteggono da drift e rapporti stale/alterati isolatamente; non autenticano contro un avversario con pieno controllo dei file locali. F3/F5/F6 e attivazione restano sospese. Nessun workflow, CI-OPT-01, runtime, manifest/dist o test funzionale modificato; nessun push/merge o certificazione definitiva.


## Esiti locali effettivi

PASS le quattro probe precedenti dell’esecutore (funzioni direttamente interessate) e i 40 scenari sintetici X01–X04. PASS 15 controlli puri su schema, tempi, identità e parser; tre ulteriori rifiuti sui tipi JSON e i controlli positivi pertinenti sono registrati separatamente. Le evidenze già valide non sono state rieseguite; baseline positiva ripetuta soltanto dopo il rafforzamento del relativo predicato.

Anomalia X02 dimostrata e corretta: il confronto Python di dizionari equiparava False a0; confronto delle viste ora tramite digest JSON canonico e schema dei risultati con tipo intero esplicito. Un FAIL intermedio della nuova fixture derivava da aliasing fra copia alterata e ricevute usate dall’oracolo: corretta solo l’isolazione della fixture, aspettativa invariata e ripetuto il solo caso fallito. Entrambe le evidenze negative restano nel pacchetto.

Analyzer e strict precedenti riusati con prova di identità: nessun cambiamento a catalogo test/workflow, sorgenti del gioco, manifest o HTML (3.996.080byte, SHA97bd1395f57153a004abd92739c99c52208f0aa53d27e79174614c4af487dcfa). C2/C3 e vecchi helper Git/snapshot invariati; solo environment estesa e coperta dai casi mirati, senza ripetere74asserzioni.

I due workflow restano intatti. Il mirato dichiara Node22; il full non lo installa esplicitamente; nessuno dei due dichiara l’installazione PyYAML prima del piano. Sono presenti nel WSL qualificato. Disponibilità e setup reali hosted non eseguiti né certificati: eventuali prerequisiti mancanti devono produrre GAP/blocco, non disponibilità simulata. L’iniezione dei metadati PRE/POST prova solo il contratto locale della transizione.
