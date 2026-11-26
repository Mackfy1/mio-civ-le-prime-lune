# SAVE-02D — Validazione straordinaria

Baseline prodotto: `698ca72d29da3545dc360450061bbd16ea58ebd1`, SHA-256 release `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`.

Workflow dedicato: `.github/workflows/save02d-validation.yml`. Trigger unico per introduzione del workflow, oppure avvio manuale; non diventa regressione cumulativa ad ogni modifica ordinaria. Permessi read-only.

Perimetro: workflow generale copiato integralmente dalla versione canonica del baseline; due test mirati aggiuntivi (evaporazione e sale pasti), gli altri profili mirati sono già inclusi nella generale; sei test recuperati di compatibilità; dieci test residuali, inclusi specialistico IndexedDB isolato e retry 20 ripetizioni; otto job diagnostici SAVE-02C (matrice integrale, input invalidi, chiamanti, pannelli, lettori, eventi, tempo, DEV). Il wrapper salatura popup è alias esatto del test sale pasti browser. I tre test SAVE-01C.2.3 sono eseguiti anche con il checkpoint integrale attivo, quindi la duplicazione è deliberata. Conservare tutti i risultati; nessuna asserzione rimossa e nessun cambio runtime. I test storici della precedente modularizzazione non vengono considerati test della candidata corrente senza prova di applicabilità. Il collaudo manuale di gioco resta necessario prima del consolidamento finale; nessun merge automatico.

Esito: da acquisire dal workflow. SAVE-02E subordinato a validazione automatica e manuale. Eventuali fallimenti vanno classificati per causa prima di correggere.

## Primo esito e diagnosi

[Run 45836299679](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45836299679): 26/27 PASS, generale integralmente PASS, mirati 2/2, compatibilità 6/6, residui 10/10, funzionali 7/8. Fallito soltanto test_save01c23b_time.py, asserzione cambio velocità senza timer duplicati, precedente attesa fissa 270 ms per intervallo x5 di 220 ms e commit asincrono. Stesso test in generale PASS; natura intermittente, non prova di assenza di bug. Nuova diagnostica: attesa della prima scrittura effettiva, blocco controllato oltre scadenza x1, verifica generazione, pausa mentre lease attivo, rilascio, attesa oltre scadenza precedente e verifica esatta di alba/scritture/timer/velocità. Nessuna modifica runtime o HTML. Ripetizioni mirate prima di classificare la causa; esito da acquisire.
