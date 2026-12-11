# P05.2-C FIX-01 — R15 AUTO-RESUME locale

11 dicembre 2026. Implementazione R15 e micro-collaudo circoscritto; nessuna autocertificazione globale o promozione.

## Identità

Protocollo: `e43fbb5cc5f29d0cedb8e5dbe3f283952244d62b`, documento R15 e ratifica R11–R14 letti integralmente. Partenza `c43bfadea9710ad83e7e82b68687cd122ad547b3`, tree `a1a133ac2813e6b92156c05106c96dde70ae731f`; checkout iniziale pulito, nuovo ramo locale `local/p052-c-r15-auto-resume`.

HTML finale: `ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_C_FIX_01_R15_AUTO_RESUME_CANDIDATO.html`.
**4.026.776 byte**, SHA-256 **d80fc0e24154ff4ec8da219843fc96c8e4a2f6d1a16e468a7bff0a1124aa4602**.
Commit/tree conclusivi in CHECKPOINT.json e HANDOVER, bundle ripristinabile dalla base condivisa99f904212dca1a9bbfcdc9bf9e254e3632cc4a91. HTML precedente preservato.

## Soluzione

Unica velocità da ripristinare: i campi esistenti `ui.previousSpeed/resumeOnClose` di PauseCoordinator. Due soli indicatori transitori del medesimo coordinatore distinguono consultazione con autopausa e chiusura da completare dopo lease; nessun nuovo campo persistente, secondo gestore del tempo, timer di attesa o coda mutativa.

- La prima apertura valida cattura esattamente0/1/3/5 prima dello stop. Non usa lastManualSpeed come valore sostitutivo. Le aperture successive, i refresh e Back non rimpiazzano tale valore con zero.
- TimeInput distingue pausa interna della consultazione da pausa esplicita. Il completamento interno dello stop conserva l'intento; la pausa volontaria lo cancella attraverso il percorso originale. Lo Spazio, quando la nuova autopausa è attiva e il focus non è su un controllo editabile/attivabile, rappresenta una pausa esplicita, senza tentare una ripresa bloccata dalla modale. Fuori da tale nuova condizione la semantica precedente è invariata.
- Chiusura finale tramite X, Escape o Conferma canonico: ripresa con l'esistente setSpeed/animateAuto, velocità originaria e un solo timer1100/speed. Zero iniziale rimane zero. Nessuna ripresa durante passaggi, Back o finestra ancora aperta.
- Se la chiusura avviene dentro una transazione autorizzata, la ripresa resta sospesa e OrdinaryCommands la rivaluta dopo esito positivo e rilascio del lease. Non usa il lease per far ripartire il tempo prima del commit.
- Pausa manuale, nuovo evento/report, interrupt, menu, cambio partita/import/reset, annullamento/target invalido, errore/recovery o rifiuto impediscono riprese tardive. Altro owner conserva la guardia; nessuna chiusura o mutazione viene accodata.

## File modificati

| File | Delta R15 |
|---|---|
| `runtime/189-eventactivationinspectorfix4.jsfrag` | AutoPauseNavigation richiede autopausa conservativa; TimeInput distingue pausa esplicita; PauseCoordinator conserva velocità e attende chiusura/lease, gestisce cancellazioni; completamento dello stop nativo |
| `runtime/174-livestockacquisitiond.jsfrag` | Invalidazione su interrupt/finestra narrativa e precedenza decisioni/report alla chiusura |
| `runtime/163-eventlab.jsfrag` | Hook finale di OrdinaryCommands dopo rilascio dell'operazione; cancellazione su errore/rifiuto; stop interno tramite PauseCoordinator |
| `runtime/188-metricsengine.jsfrag` | Menu principale annulla solo il nuovo intento di autoripresa |
| Manifest Fase5, nuovo HTML | Nuova identità candidata locale |
| Nuova suite `test_ui01_p05_2_c_r15_browser.py`, registro TEST-01, questo rapporto | Micro-collaudo ed evidenze; voce conservativa L4 non adattiva |

Nessuna variazione al CSS, markup grafico delle Direttive o altre geometrie. Il frammento grafico è identico byte per byte alla candidata approvata. Catalogo99 eventi, motori/formule/RNG, backend IDB, coordinatore delle operazioni, oracoli storici, CI-OPT-01 e workflow invariati.

## Micro-collaudo eseguito

Unica suite mirata, segmentata dopo un errore del bersaglio del test; Playwright/Chromium reali su HTML `file://`, ambiente WSL2 già qualificato. Fixture autentica giorno61 e contesa nativa IDB già qualificata. Budget preventivo massimo6 albe: **4 albe native registrate**, nessuna campagna.

**71 asserzioni PASS**, con distinzione analitica delle due identità di esecuzione in results.json:

| Casi | Risultato e limite |
|---|---|
|0→0, Conferma | Resta fermo anche con lastManualSpeed=5; raw invariato |
|Apertura idle×3, finestra annidata, Back, Escape finale | Velocità iniziale mantenuta durante navigazione; ripresa3 soltanto alla chiusura finale, nessun tick necessario |
|Alba/commit realmente in corso×1/×3/×5, poi X | Stop immediato, una sola apertura dopo lease, nessuna alba mentre consultazione attiva; ripresa esatta1/3/5, timer singolo; doppia chiusura non lo duplica |
|Seconda alba soltanto nel caso×5 | Avvio dopo intervallo ordinario, nessun recupero arretrati; pausa manuale durante persistenza completa atomicamente l'alba e rimane ferma |
|Conferma reale di rinomina | La chiusura precede il commit nel flow originale: tempo bloccato durante transazione, vecchio raw autorevole fino alla conferma; ripresa3 solo quando Operations è idle |
|Commit rinomina fallito per quota controllata + retry reale | Raw precedente conservato al FAIL; nessuna ripresa, anche dopo recupero riuscito; nome persistito una volta, nessun avanzamento giorno |
|Pausa manuale a finestra aperta/in attesa | Tastiera reale durante consultazione e pulsante reale durante attesa: intento invalidato, nessuna ripresa |
|Decisione/report/menu/sessione/target invalido/altro owner/rifiuto/eccezione | Confini sintetici dichiarati, zero tick e nessuna storia autentica inventata; nessuna ripresa tardiva, raw invariato. Altro owner respinge la chiusura reale con feedback |

Raw/RNG della prima alba61→62 coincidono esattamente con l'oracolo precedente nei tre casi nativi; non normalizzati. Alla ripresa, la snapshot live differisce soltanto nel campo speed, variazione intenzionale verificata separatamente; il raw non viene riscritto per la sola ripresa. Per la rinomina è verificata la modifica autentica, non una pretesa equivalenza al raw senza rinomina. La quarta alba non è dichiarata differenziale con un oracolo63 inesistente. Nessun errore JavaScript non gestito; eccezione controllata verificata come tale.

### Errore strumentale conservato e riuso circoscritto

Dopo46 asserzioni positive, la prova negativa tentava un clic per coordinate sul pulsante Pausa coperto dalla modale. Il hit-test reale e le tracce dimostrano che il destinatario era una scheda Salute, non Pausa: non è una pausa ricevuta e ignorata. Conservati FAIL, prime ricevute e diagnosi, nessun click forzato o timeout aumentato.

Completato il percorso esplicito da tastiera per la nuova autopausa; il solo delta runtime successivo è l'aggiunta della condizione autoConsultation in TimeInput.toggle. Ricompilato l'artefatto per questo delta. Le46 asserzioni iniziali (artefattoSHA b1d5df4b1a8172a26c69bf7df2656b970552c2a94be8fcab0e72c429ce29bacf) non percorrono lo Spazio durante consultazione e sono riutilizzate con motivazione, non dichiarate rieseguite. Le25 asserzioni residue sono eseguite sull'HTML finale. Non ripetute le traiettorie native. Nessun difetto applicativo residuo dimostrato dal micro-collaudo; il FAIL strumentale non è cancellato o convertito retroattivamente in PASS.

## Integrità e riusi

PASS compilazione canonica strict-release/check, sintassi11 script eseguibili shell/Gioco/Atlante, AST Python nuova suite, discover/validate del registro con input tracciati, diff-check. Due scritture build documentate, la seconda necessaria al percorso tastiera. Il manifest ha hash e dimensione reali; sorgenti attivi286. Registro: nuovo test non selezionabile adattivamente, minimum_level4; shadow_only invariato.

R11–R14 certificati e manual5/5 PASS sono preservati, con grafica definitiva intatta. Le vecchie asserzioni di permanenza in pausa dopo chiusura sono intenzionalmente sostituite soltanto dove si applica R15. Le prove su apertura/ownership, grafica, protezioni e precedenti51/105/77 non invalidate non sono rieseguite integralmente. ZIP R11–R14 verificatoCRC e39/39 hash, senza duplicarlo.

Non eseguiti: L4/cumulative, nuove partite estese, hosted, gate legacy, nuova qualificazione o campagna prestazionale. F6 sospesa/H01 aperta; riserve precedenti F01/F04/F06/F10 e salvataggio avanzato assente rimangono. Questi risultati non certificano l'intero P05.2-C né annullano FAIL storici.

## Consegna e P05.2-D

ZIP unico richiesto, nuovo HTML, bundle verificato da base condivisa, diff, ricevute/tracce, dati essenziali, inventario degli hash, report e HANDOVER LITE. Per ChatGPT allegare lo ZIP; il solo percorso locale non trasferisce il codice.

Piano verso P05.2-D predisposto in NEXT-P05.2-D.md: revisione indipendente e breve riscontro manuale R15, poi perimetro funzionale già definito e gate canonici applicabili senza dispense. Nessuno sviluppo D effettuato ora; eventuali gate non autorizzati richiedono piano e budget, non avvio automatico. Nessun push, hosted, promozione o modifica main/candidate; nessuna riapertura di grafica o F6.
