# P05.3 B–D — Consegna integrata per collaudo manuale

13 dicembre 2026. **Implementazione cumulativa qualificata localmente per il collaudo manuale. Non è certificazione definitiva né promozione.** Baseline P05.2 `acb2f417fbcc3b0145571dd6bf28fdc1657211ec`; checkpoint preservati `b80b2bc5` (STOP AV08) e `371a3b0e` (FIX-01 e STOP fixture). La ratifica di P05.3-A e dei PASS acquisiti resta permanente. Nessun push, workflow hosted, modifica main o attivazione adattiva.

## Correzione della sola fixture e riuso

La fixture fallita scriveva in `n.technologyProgress` prima dell'inizializzazione. Ora usa esclusivamente `TechnologyEngine.unlockExperiment(tech,n)` e `TechnologyEngine.authorize(tech,true,n)`: i motori creano e normalizzano il registro progressivo canonico. Nessun fallback nel runtime, flag di scoperta, dato di progresso arbitrario o modifica delle condizioni.

I sorgenti applicativi e l'HTML sono **identici byte per byte a 371a3b0e**; questa ripresa modifica il test, le sue impronte e la documentazione/stato dei manifest. Nessuna nuova compilazione della candidata: strict-release e integrità hanno verificato l'artefatto esistente. La compilazione di mutazione della pipeline avviene soltanto nella sua copia temporanea canonica.

Il test completo conserva tutte le 18 chiamate check precedenti e aggiunge la verifica esplicita della X. La modalità residua richiede le 16 ricevute precedenti, nessun pageerror e lo stesso SHA-256 dell'HTML compilato e su disco; le indica come `reused`, non come nuovi PASS. Il percorso predefinito completo conserva tutte le asserzioni. Nessuna suite storica, timeout o oracolo modificato.

## Matrice AV01–12 / TD06–08 / TD12

| Controllo | Evidenza effettiva riconciliata |
|---|---|
| AV01 — fonti e soglie canoniche | PASS VM precedenti + prova nuova sulle otto fonti reali; valori canonici letti dai relativi motori/catalogo |
| AV02 — alimentazione e gravità | PASS acquisiti: deficit reale distinto dal razionamento volontario; fonte reale alimentazione inclusa nel nuovo banco |
| AV03 — salute e morale | PASS acquisiti sulle condizioni Q05.1-C; entrambe le fonti reali presenti nel banco nuovo |
| AV04 — ambiti e identità | PASS acquisiti + verifica nuova delle otto famiglie reali: food, health, morale, expedition, hunting, winter, research, attempt |
| AV05 — EventLab | PASS acquisito: invisibilità distinta dalla risoluzione e nessuna nuova registrazione da lettura; dispatcher nativo 210 asserzioni PASS |
| AV06 — presa visione e attivi | PASS VM FIX-01 e browser acquisiti: conteggio e gravità non diminuiscono, sola sezione metadati aggiornata |
| AV07 — peggioramento | PASS VM FIX-01: causa, escalation, peggioramento attestato e idempotenza |
| AV08 — ciclo dell'episodio | PASS FIX-01 ratificato: incertezza conserva metadati/ack, continuità, risoluzione attestata, ricomparsa con identità distinta anche nella stessa alba, nessun archivio permanente indiscriminato |
| AV09 — persistenza minima/reload | PASS FIX-01: preparazione pura; nessun nuovo episodio da save/reload/retry; reload reale acquisito senza toast nuovo |
| AV10 — SAVE-01 | PASS reali acquisiti: quota sintetica, dato precedente integro, candidato non pubblicato, retry atomico, metadati persistiti; nuova regressione SAVE-01B 41/41 PASS |
| AV11 — UX e navigazione | PASS acquisiti filtri/dettagli/contatori, navigazione e autopausa ×1/×3/×5; nuovi screenshot desktop 1366×800 e tablet 1024×768 e controllo overflow; Router 10 gruppi VM +24 browser PASS |
| AV12 — notifiche | PASS acquisiti: aggregazione post-commit, nessuna notifica sul FAIL, basso-destra non modale, durata reale (8,375 s residui osservati), scadenza senza ack; nuova X con verifica di stato integralmente invariato |

TD06: adattatori/classificazione e otto famiglie; TD07: episodi/riconoscimento; TD08: toast; TD12: contratto, purezza, navigazione e persistenza. R01–R04 invariati. Nessun test sintetico dichiarato partita naturale.

**Ricevute P05.3 browser:** 16 precedenti ratificate +5 nuove, 21 complessive riconciliate sul medesimo artefatto. La prova residua dura 2,120 s e non ripete le 16. Nessun pageerror osservato. Le fixture sono controllate e dichiarate: questa prova dimostra l'integrazione dei reader, non la raggiungibilità naturale o l'equilibrio economico.

## Gate locali effettivamente eseguiti

| Gate | Risultato |
|---|---|
| Compilatore canonico `--strict-release --check` | PASS, output riproducibile, 287 frammenti |
| `test_integrita.py` | PASS |
| `audit_dipendenze.py` | PASS, 11 script sintatticamente validati; rapporto storico ripristinato byte per byte, nuovo rapporto originale conservato esternamente |
| `test_build_pipeline.py` | PASS inclusi i contratti motori reali; negativo di mutazione in copia rifiutato come previsto, nessuna seconda esecuzione dei contratti |
| `test_dispatcher_async.cjs` | PASS, 9 gruppi /210 asserzioni |
| `test_ui01_p01_4_router.cjs` | PASS, 10 gruppi |
| `test_save01b_persistenza.py` | PASS, 41 controlli |
| `test_ui01_p01_4_browser.py` | PASS, 24 controlli, nessun pageerror |
| TEST-01 `analizza-registro.py` | PASS, 201 test/73 workflow censiti, zero drift/scan/Python syntax errors, nessuna impronta sorgente divergente |

Gli otto gate funzionali/strutturali elencati nel runner richiedono 42,023 s osservati complessivi, senza budget locale bloccante. TEST-01 è eseguito separatamente come verifica statica. I conteggi dei workflow sono inventario, non numero di gate obbligatori eseguiti. Nessun hosted autorizzato o consumato, nessun retry automatico.

Applicato il protocollo essenziale per candidata manuale: controlli dei percorsi direttamente coinvolti, non una nuova L4/cumulativa integrale né una ripetizione delle campagne P05.2/B3. La certificazione integrale P05 e i gate hosted di pubblicazione/promozione non sono attestati da questa consegna e richiederanno le autorizzazioni applicabili. Nessuna esclusione adattiva o aggiramento di un gate.

## Identità dell'artefatto

- HTML completo Gioco + Atlante: `ModularizzazioneFase5/dist/MioCiv_UI01_P05_3_FIX01_CANDIDATO.html`.
- **4.042.722 byte**, SHA-256 **`d41eb082e9ce7cf150991d60c7336b6bcb3a64a49d2cb79d58febcf64bf25328`**.
- 287 frammenti; cataloghi canonici invariati (99 eventi, 71 tecnologie). Nessun cambiamento a Gioco/Atlante ufficiali.
- P05.2 preservata: 4.027.074 byte, SHA-256 `672322928e7ee0b361ac6fc336f59f676ccf7c3275d0085360d6f3230ba5ab51`.
- Registro TEST-01: aggiornate soltanto le due voci P05.3, impronte del test VM e browser; selezione adattiva sempre disabilitata. Manifest ufficiale invariato nei campi della release, stato del candidato aggiornato separatamente.

## Limiti e consegna

Riserve P05.2, limiti dei dati causali, osservazioni sintetiche, F6/H01 sospesa, CI-OPT-01/shadow_only e sospensione P05.4–6/Fase 6 preservati. La riserva storica sulle impronte sale non viene riaperta o cancellata da un inventario statico senza errori. Nessuna nuova meccanica/soglia/probabilità, cronaca o archivio fondamentale modificato durante questa ripresa.

Restano il collaudo manuale unico e l'accettazione del giocatore. Nessun difetto applicativo aperto dimostrato dai controlli eseguiti; nessuna affermazione di assenza assoluta di regressioni. I due STOP originali restano FAIL storici con evidenze intatte; la correzione della fixture non li riscrive in PASS.

Il pacchetto unico include HTML, manifest, screenshot, ricevute nuove e riutilizzate, log completi, rapporto, indice delle evidenze precedenti e HANDOVER LITE. Il bundle cumulativo locale si appoggia ad `acb2f417`, senza duplicare gli archivi precedenti. Identità del commit/tree conclusivi in CHECKPOINT.json e HANDOVER.md del pacchetto.
