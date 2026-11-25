# SAVE-01B — diagnosi del retry asincrono

Base: `6dc383b21241422caa53f9813e044dc17733ae56`, ramo `candidate/ricerca03-prime-abitazioni`, PR #95 in bozza. Working tree inizialmente pulito, aggiornamento fast-forward al checkpoint richiesto. Run esaminato: [45699948523](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45699948523), job 139507122877.

## Causa dimostrata

Il test controllava lo stato subito dopo `locator.click()`. Il gestore del pulsante avvia e attende internamente `SaveManager.retryAsync()`, ma Playwright non attende la Promise restituita dal listener DOM. Il termine del clic non equivale al termine del salvataggio.

`retryAsync()` azzera `blocked` **prima** della scrittura; attende `commitAsync()`, verifica la persistenza, pubblica la candidata e soltanto infine rilascia il lease del coordinatore. `commitAsync()` acquisisce inoltre il Web Lock condiviso introdotto dal raccordo del ripristino. Anche il backend localStorage ha quindi un confine realmente asincrono. Attendere soltanto `blocked===false` sarebbe scorretto.

Riproduzione con motori, dispatcher, rinvio/ripresa e commit reali, Chromium/Playwright sul computer Windows. La copia dell'HTML compilata in memoria è strumentata per osservare l'ingresso/uscita della pubblicazione e il completamento della Promise pubblica `retryAsync()`. Nessun sorgente applicativo modificato. L'osservatore richiama i callback originali una sola volta. I timestamp sono `performance.now()` della stessa pagina; i JSON conservano ogni singola osservazione, stato del coordinatore, diagnostica del gestore e contenuto effettivamente persistito pertinente alla decisione (pending, stock, velocità, giorno e ledger).

Una seconda modalità sospende la scrittura tramite una Promise controllata dell'adattatore del gestore e la rilascia esplicitamente dopo l'osservazione immediata: nessun sleep, timeout aumentato, risultato di gioco forzato o motore sostituito. Serve a rendere deterministica la finestra che, senza barriera, dipende dalla pianificazione del browser/CI.

| Misura | Ripetizioni | Errori con verifica immediata | Errori con verifica corretta |
| --- | ---: | ---: | ---: |
| Prima, senza barriera | 20 | 0 | non applicabile |
| Prima, scrittura sospesa | 20 | 20 | non applicabile |
| Dopo, senza barriera | 20 | 0 | 0 |
| Dopo, scrittura sospesa | 20 | 20 | 0 |

La frequenza 20/20 con barriera è una riproduzione deterministica della race, **non** una stima della frequenza spontanea in CI. Nelle 20 prove spontanee iniziali il difetto non si è presentato. Il vecchio run fallito non registrava i tre valori: non è possibile ricostruirli retroattivamente dai suoi log.

Nelle 20 riproduzioni controllate:

| Stato osservato | S.pending | Legname | S.speed | Coordinatore | Persistenza |
| --- | --- | ---: | ---: | --- | --- |
| Dopo il clic, prima del rilascio | decisione presente | 20 | 0 | busy, recupero-asincrono | originale ancora pending, 20; blocked=false, lastWrite=failed |
| Dopo il completamento | null | 19 | 0 | idle | pending=null, 19; lastWrite=verified |

Le due condizioni false sono `!S.pending` e `wood===19`; `speed===0` è già vera. Il payload di recupero contiene correttamente pending=null e 19 **prima** del retry. In tutte le 80 esecuzioni la pubblicazione avviene una sola volta prima del completamento della Promise; il ledger persistito contiene una sola conseguenza, delta legname −1. Nessun errore JavaScript. Non emerso un difetto applicativo dopo il completamento: la causa dimostrata è la sincronizzazione del test. Non si afferma che siano esclusi difetti esterni a questo percorso.

## Correzione minima e altri retry

In `tools/test_save01b_persistenza.py`, l'helper `retry_save()` conserva il clic reale, attende il rilascio del coordinatore e verifica che il gestore non sia bloccato. Poi esegue le asserzioni originali. Non attende il valore atteso del gioco e non nasconde un errore del salvataggio.

Applicato a tutti i **cinque** retry UI, non soltanto alla riga 149:

| Caso | Verifica originale preservata |
| --- | --- |
| Effetto differito | stato RAM/persistito, morale, nessun effetto ripetuto e metrica unica |
| Modifica diretta | legname RAM/persistito 25 |
| Serializzazione | recupero dopo rimozione del riferimento circolare |
| Registrazione evento | ripubblicazione del pending dal payload, senza altro tiro |
| Commit della scelta | pending nullo, legname 19, tempo fermo e persistenza dopo reload |

Il retry **sincrono** usato nel caso di errore d'accesso resta distinto e invariato. Il SAVE-01B completo verifica anche quel percorso. Confronto AST: tutte le **40 chiamate check** originali identiche alla base; aggiunta soltanto l'asserzione di esito nell'helper.

## Verifiche locali

- 20 ripetizioni prima e 20 dopo senza barriera: **PASS** al completamento.
- 20 ripetizioni prima e 20 dopo con barriera: errore immediato **20/20**, percorso corretto **0/20** errori.
- SAVE-01B completo: **40 controlli PASS**.
- `test_browser_nativo.py`: **18 controlli PASS**, browser persistente, commit EventLab reale e sincronizzazione senza duplicazioni.
- `test_feedback_conservazione.py`: **PASS**, 112 avvii reali in copia e tre tecniche nello stesso mondo, con persistenza.
- `test_cronologia_sintetica_dev.py`: esito conclusivo registrato nella PR e nella consegna dopo il termine dell'esecuzione locale richiesta.
- Build canonica strict-release/check e integrità **PASS**, 282 frammenti. Sintassi Python dei due file interessati **PASS**.

Ripetuti esclusivamente i percorsi e le tre suite richieste, senza nuove campagne aggiuntive. Nessun impedimento di avvio Chromium/Playwright in questa sessione.

## Riproduzione ed evidenze

Eseguire dalla radice del repository (richiede Playwright/Chromium già installati):

```text
python ModularizzazioneFase5/tools/test_save01b_retry_diagnostic.py --output before.json
python ModularizzazioneFase5/tools/test_save01b_retry_diagnostic.py --hold-write --output before-controlled.json
python ModularizzazioneFase5/tools/test_save01b_retry_diagnostic.py --corrected --output after.json
python ModularizzazioneFase5/tools/test_save01b_retry_diagnostic.py --corrected --hold-write --output after-controlled.json
```

Ogni comando esegue 20 ripetizioni indipendenti, ciascuna in un nuovo contesto del browser. Evidenze pubblicate in `ModularizzazioneFase5/reports/save01b_retry_{before,before_controlled,after,after_controlled}.json`. La diagnostica non è attivata nel prodotto né aggiunta come suite cumulativa obbligatoria.

File modificati: test SAVE-01B, nuovo strumento diagnostico, quattro JSON di evidenza e questo rapporto. Sorgenti del Gioco, HTML e manifest **invariati**: candidata canonica 3.436.512 byte, SHA-256 `d5281405938346d5e8b8302664d27f36982d2ea86fa128afbada8a6c05f13d11`.

Un solo commit correttivo pubblicato dopo le verifiche locali; riferimento e nuova GitHub Actions nella PR e nella consegna. LocalStorage rimane il backend della partita; SAVE-01C.2.6 non avviato. Nessun merge.
