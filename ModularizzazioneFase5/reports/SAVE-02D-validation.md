# SAVE-02D — Validazione straordinaria

Baseline prodotto: `698ca72d29da3545dc360450061bbd16ea58ebd1`, SHA-256 release `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`.

Workflow dedicato: `.github/workflows/save02d-validation.yml`. Trigger unico per introduzione del workflow, oppure avvio manuale; non diventa regressione cumulativa ad ogni modifica ordinaria. Permessi read-only.

Perimetro: workflow generale copiato integralmente dalla versione canonica del baseline; due test mirati aggiuntivi (evaporazione e sale pasti), gli altri profili mirati sono già inclusi nella generale; sei test recuperati di compatibilità; dieci test residuali, inclusi specialistico IndexedDB isolato e retry 20 ripetizioni; otto job diagnostici SAVE-02C (matrice integrale, input invalidi, chiamanti, pannelli, lettori, eventi, tempo, DEV). Il wrapper salatura popup è alias esatto del test sale pasti browser. I tre test SAVE-01C.2.3 sono eseguiti anche con il checkpoint integrale attivo, quindi la duplicazione è deliberata. Conservare tutti i risultati; nessuna asserzione rimossa e nessun cambio runtime. I test storici della precedente modularizzazione non vengono considerati test della candidata corrente senza prova di applicabilità. Il collaudo manuale di gioco resta necessario prima del consolidamento finale; nessun merge automatico.

Esito: da acquisire dal workflow. SAVE-02E subordinato a validazione automatica e manuale. Eventuali fallimenti vanno classificati per causa prima di correggere.
