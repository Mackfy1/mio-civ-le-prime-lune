# P05.4 — Checkpoint locale e STOP di qualificazione

Implementazione cumulativa autorizzata dall'allegato `b65b5893-58d1-4c85-9533-bbe5ce3db8d2` del giocatore. Ricognizione DEC01–12 definitivamente ratificata, verifica indipendente16/16 SHA-256 e CRC acquisita. Base documentale17380054e3e0e000418be491dcdc4dd68642082b, baseline certificata P05.3 a80d0be0d84234eba4aeb43856ccd8d68a40f793, entrambe preservate. Nessuna certificazione trasferita automaticamente al codice nuovo.

## Stato effettivo

**STOP sul primo tentativo Chromium P05.4**: dopo il clic effettivo su `#exportBtn`, nessun evento download entro il timeout canonico30000ms di `page.expect_download()`. Non è stato eseguito alcun retry, nuovo browser, altra correzione applicativa o gate dipendente dopo il FAIL. Il timeout non è stato aumentato. L'HTML è un checkpoint compilato **non qualificato per il collaudo manuale finale**.

Il launcher integrato ha conservato tutte le otto asserzioni storiche P01.3, tutte PASS; sono PASS anche10 controlli aggiuntivi P05.4 precedenti al timeout. I due collaudi VM originali di pausa e Router sono PASS, con sole fixture DOM aggiornate alle nuove dipendenze, nessuna asserzione rimossa. Questi risultati non equivalgono a DEC01–12 qualificati.

## Modifiche presenti

- `189` PauseCoordinator: autorità informativa unica per pending/contatori, consultazione protetta, indicazione delle mutazioni indisponibili, prova chiusa del checkpoint live/cache/IndexedDB e revisione sotto lease; eccezioni specifiche save/export. Raccordo dell'intento di ripresa R15 senza nuovo timer o coordinatore.
- `163` saveAsync: quando una decisione è pendente, il salvataggio ordinario può soltanto confermare il checkpoint già autorevole e identico. `canSave`, salvataggio sincrono, OrdinaryCommands e barriera globale invariati.
- `167b` acknowledgement Avvisi: verifica del checkpoint prima della presa visione durante pending; algoritmo di episodi, classificazione, preparazione di fine alba e notifiche invariati.
- `168`, `174`, `176`: vista delle sole decisioni pendenti, contatori coerenti, ritorno/focus, blocchi visivi delle modifiche, banner di consultazione, raccordi del Router e completamento sicuro della ripresa.
- `001`: CSS limitato al banner protetto, riuso tema esistente.
- Driver integrato `ui01_p05_4_decisions.py`, chiamato dall'invocazione canonica P01.3 già esistente. Audit E08 adeguato alla nuova eccezione stabile; negativi conservati. Helper storico FIX-03: cambiato soltanto il pin SHA del compilato, nessuna nuova proiezione o modifica al validatore.
- Manifest aggiornati al nuovo HTML. Nessuna modifica ai workflow, al backend autorevole, ai motori, formule, RNG, cataloghi o HTML P05.3.

## Evidenze e limiti del FAIL

`logs/integrated.log` conserva traceback e risultati originali; `INTEGRATED-RESULT.json`: exit1,39,743s, timeout processo180s. Il FAIL è l'attesa dell'evento download, non un timeout del processo né un'asserzione sui dati.

`browser/stable-checkpoint.json`, acquisito prima del clic, contiene payload completi live/cache/native e stati: backend IndexedDB, revisione2, write verified, zero transazioni attive, blocked=false, restoreFenced=false, recoverable=false, pending nativo first-voice, alba1 e RNG0. Cache/native identici e stato live semanticamente identico al JSON nativo. Il controllo chiamato “stable save is idempotent” dimostra l'assenza di mutazioni e scritture divergenti, **non registra il valore restituito dal comando**: non basta a certificare l'eccezione positiva save.

Riscontro statico da diagnosticare alla ripresa: `exportGame()` genera `a.click()` mentre il lease export-checkpoint è ancora occupato; la guardia capture preesistente in163 respinge gli eventi non autorizzati durante busy. È un candidato causale coerente con il sintomo, non una causa dimostrata da una traccia dell'evento specifico. Nessun bypass, correzione o ulteriore riproduzione è stato applicato dopo lo STOP.

## Matrice DEC01–12

| Obiettivo | Verificato ora | Residuo |
|---|---|---|
| DEC01 presentazione | Pending canonico first-voice, catalogo99, contatori1/1 | Informativi/review, storico e contatori finali |
| DEC02 territorio | Clic reale sulla regione iniziale nota; stato/raw/RNG invariati | Conoscenza parziale e destinazioni indisponibili |
| DEC03 risorse/popolazione | Apertura reale delle due schermate, banner, purezza | Nessuna qualifica complessiva anticipata |
| DEC04 tecnologia | Apertura Progetti pura | Link conoscenze/diari, requisiti e comandi di progetto |
| DEC05 Cronaca/Avvisi | Codice di raccordo presente, non raggiunto dal nuovo driver | Ack persistente, Archivio e racconti |
| DEC06 tempo | setSpeed/advance respinti sotto pending, stato invariato | Sequenze reali ×1/×3/×5, pausa manuale, ultimo ritorno |
| DEC07 mutazioni | Politiche protette, rifiuto prima del generatore | Negativi busy/fence/chain/restore e controlli obsoleti |
| DEC08 ritorno | X conserva la decisione e apre consultazione protetta | Focus, identità dopo i ritorni e opzioni rivalutate |
| DEC09 persistenza | Stato/raw invariati nel clic Salva; checkpoint nativo acquisito | **FAIL download**, prova positiva save, reload, rollback/retry |
| DEC10 unicità | Otto P01.3 originali PASS inclusa scelta con costo e reload | Catena nativa consecutiva completa e fault/retry |
| DEC11 ripresa | Due VM storiche PASS nel proprio perimetro | Integrazione reale e priorità di sicurezza R15 |
| DEC12 grafica | Banner presente nelle viste aperte | Screenshot, geometria, tastiera e responsività |

Il driver contiene ulteriori casi pianificati, ma non raggiunti: non costituiscono PASS. Mancano ancora casi informativi/review, fence e altri negativi previsti dal piano, da completare prima della qualifica integrata.

## Gate e certificazioni

Compilazione canonica dai287 frammenti effettuata una volta; nuovo HTML4.056.913byte, SHA-256`ab81d10a8d1d7f001079256002b03bd0e5384e5dd3f76f71a0278955684ca1cb`. Manifest coerenti con questa identità. Il controllo strict-release, integrità, sintassi conclusiva, TEST-01 e aggiornamento delle impronte pertinenti non sono ancora eseguiti/completati; nessun PASS anticipato.

Otto replay storici sul nuovo compilato **non eseguiti**. Audit44 e matriceL4/49 nuove non qualificati. La matrice nel pacchetto distingue i due VM nuovi, il comando browser fallito e tutti i controlli non eseguiti, preservando in riferimento le vecchie qualificazioni P05.3 senza attribuirle al nuovo HTML.

HTML P05.3 preservato:4.049.535byte, SHA-256`905f84d2775e6e32e5d5bc9228a58e78ab059a547b530273f882f6534edd913f`. Approvazioni manuali e certificazioni P05.1–3 restano valide sul loro artefatto. Il nuovo codice non ha avuto collaudo manuale né certificazione.

## Ripresa esatta

Preservare il checkpoint locale e il FAIL. Prima azione: diagnosticare, senza indebolire le guardie, il download dal lease export-checkpoint e acquisire separatamente risultato del comando ed eventi del download. Quindi correggere soltanto la causa dimostrata entro autorizzazione, ripetere i soli controlli falliti/invalidati, completare i casi DEC residui e le dipendenze/gate canonici con la matrice unificata. Non ricominciare implementazione o campagne certificate.

Nessun push, hosted, retry o promozione. Storico891 job-secondi P05.3 non trasferito. Main, CI-OPT-01/shadow_only e sospensione F6/H01 invariati. P05.5/P05.6/Fase6 sospese. POL01–08 permanenti; nessun budget locale cumulativo bloccante.
