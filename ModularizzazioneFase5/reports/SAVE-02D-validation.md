# SAVE-02D — Validazione straordinaria

Baseline prodotto: `698ca72d29da3545dc360450061bbd16ea58ebd1`, SHA-256 release `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`.

Workflow dedicato: `.github/workflows/save02d-validation.yml`. Trigger unico per introduzione del workflow, oppure avvio manuale; non diventa regressione cumulativa ad ogni modifica ordinaria. Permessi read-only.

Perimetro: workflow generale copiato integralmente dalla versione canonica del baseline; due test mirati aggiuntivi (evaporazione e sale pasti), gli altri profili mirati sono già inclusi nella generale; sei test recuperati di compatibilità; dieci test residuali, inclusi specialistico IndexedDB isolato e retry 20 ripetizioni; otto job diagnostici SAVE-02C (matrice integrale, input invalidi, chiamanti, pannelli, lettori, eventi, tempo, DEV). Il wrapper salatura popup è alias esatto del test sale pasti browser. I tre test SAVE-01C.2.3 sono eseguiti anche con il checkpoint integrale attivo, quindi la duplicazione è deliberata. Conservare tutti i risultati; nessuna asserzione rimossa e nessun cambio runtime. I test storici della precedente modularizzazione non vengono considerati test della candidata corrente senza prova di applicabilità. Il collaudo manuale di gioco resta necessario prima del consolidamento finale; nessun merge automatico.

Esito: da acquisire dal workflow. SAVE-02E subordinato a validazione automatica e manuale. Eventuali fallimenti vanno classificati per causa prima di correggere.

## Primo esito e diagnosi

[Run 45836299679](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45836299679): 26/27 PASS, generale integralmente PASS, mirati 2/2, compatibilità 6/6, residui 10/10, funzionali 7/8. Fallito soltanto test_save01c23b_time.py, asserzione cambio velocità senza timer duplicati, precedente attesa fissa 270 ms per intervallo x5 di 220 ms e commit asincrono. Stesso test in generale PASS; natura intermittente, non prova di assenza di bug. Nuova diagnostica: attesa della prima scrittura effettiva, blocco controllato oltre scadenza x1, verifica generazione, pausa mentre lease attivo, rilascio, attesa oltre scadenza precedente e verifica esatta di alba/scritture/timer/velocità. Nessuna modifica runtime o HTML. Ripetizioni mirate prima di classificare la causa; esito da acquisire.

## Traccia causale e contratto corretto

[Run 45839331308](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45839331308): cinque timeout dopo rilascio del primo commit. [Run 45840567228](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45840567228): scenario A due commit della medesima alba 2, stessa operazione 10, revisioni 3/4, unica differenza /speed 5→0, coordinatore liberato. Scenario B: il clic Playwright arriva dopo l'avvio legittimo dell'operazione 11, alba 3; non prova di timer duplicato. Correzione del contratto: due scritture esatte nel caso A, confronto integrale con sola velocità diversa, uguaglianza fisica RAM/IDB e lease libero. Caso B: osservazione della schedulazione nativa successiva e pausa nella microtask dello stesso turno, prima del callback, con prova che il lease precedente sia già libero. La pausa a coordinatore libero non genera autonomamente una scrittura: velocità RAM 0 e ultimo commit 5, comportamento esistente esplicitato, non modifica runtime. Nessun aggiornamento manifest/HTML. Cinque ripetizioni e traccia da validare prima di SAVE-02E.

## Chiusura della validazione automatica SAVE-02D

Riferimento evidenze: `f1aa0f7621eeb123b28b67ae5b00e673cf0f402e`. Il prodotto resta identico al baseline `698ca72d29da3545dc360450061bbd16ea58ebd1`: il confronto dei commit attesta soltanto modifiche a workflow, rapporti e test, nessun cambiamento ai sorgenti, al manifest o all'HTML. Artefatto CI 15125620013, run 45834829846, verificato byte per byte tramite SHA-256 `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`, 3530729 byte. 282 parti, 99 eventi, 71 tecnologie.

Esiti finali:

| Verifica | Run | Esito |
|---|---|---|
| Straordinaria originaria | 45836299679 | 26/27 PASS; unico fallimento test tempo, classificato e sostituito dalle evidenze successive |
| Tempo, cinque ripetizioni indipendenti | 45841360229 | 5/5 PASS, 46 controlli per esecuzione |
| Traccia pausa durante/dopo commit | 45841360196 | PASS entrambi gli scenari |
| Funzionali | 45841360266 | 8/8 PASS |
| Transazioni diagnostiche | 45841360349 | PASS |
| Inventario statico | 45841360233 | PASS |
| Residui | 45841360441 | 10/10 PASS |
| Compatibilità | 45841360434 | 6/6 PASS |

I cinque log confermano alba 2, due scritture, zero pendenti, timer nullo, speed 0; confronto payload con sola differenza speed 5→0; checkpoint RAM/IDB senza divergenze. Traccia post-commit: pausa prima del nuovo callback, nessuna ulteriore alba. La pausa a coordinatore libero resta una modifica di interfaccia non salvata autonomamente; comportamento attuale documentato, non nuova regressione. Nessun bug runtime accertato nel cambio velocità. Non si dichiara che la run straordinaria originaria sia diventata verde: la sua unica anomalia è stata isolata e risolta nei collaudi corretti, mentre il prodotto è rimasto invariato. SAVE-02D automatica chiusa positivamente per il perimetro documentato; nessun claim di copertura assoluta.

## Gate manuale prima di SAVE-02E

Consegnare l'HTML canonico senza rigenerazioni. Nuova partita in cartella di prova separata, non usare salvataggi storici come prerequisito. Aprire gioco e Atlante; avanzare una singola alba e un blocco; cambiare velocità e mettere in pausa; modificare una direttiva e una politica disponibile; aprire e chiudere pannelli senza alterare la cronologia; se compare un evento, risolverlo e verificare che la scelta non venga ripetuta; chiudere e riaprire lo stesso HTML nella stessa cartella/profilo, verificare continuità del giorno, risorse, popolazione e scelte; verificare simulatore Atlante e ritorno al gioco. Non forzare lunghe campagne per ottenere ogni tecnologia, già oggetto di collaudi mirati. Registrare esito e anomalie. La prova manuale nel browser dell'utente non è attestata dall'automazione. SAVE-02E e merge in main restano subordinati a esito manuale positivo; nessun merge automatico.
