# P05.2-C FIX-01 — AUTO-PAUSE & DIRECTIVE COMPACT

11 dicembre 2026 — candidata esclusivamente locale, da sottoporre al riscontro manuale. Nessuna certificazione definitiva.

## Identità e perimetro

Autorità: protocollo `edb3b1191311a2c5251d1b68e6de3fc287db958d`, R11–R14 e R14 richiamata; CHECKPOINT & HANDOVER LITE `3839d261aaaa99f547e722515d54de9f1a48aead`.
Partenza: `e2e84841ffceacbc4af813918adfdf26b084f845`, tree `faf4c19a305f89d27e305c06732c0682c5a5ce2f`. Ramo locale `local/p052-c-auto-pause`. Identità conclusiva nel CHECKPOINT esterno e nel bundle, derivato dalla base condivisa `99f904212dca1a9bbfcdc9bf9e254e3632cc4a91`.

HTML: `ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_C_FIX_01_AUTO_PAUSE_CANDIDATO.html`.
Dimensione: **4.024.712 byte**. SHA-256: **03b8f8d6a324b89622af6680f5cad28559288bd4113a3aa729a7b488f9c21af3**.
Unica scrittura della build finale; successivi confronti in memoria/check senza rigenerazioni. I 286 frammenti attivi del manifest sono conservati, così come i 99 eventi. Il precedente HTML certificato/localmente collaudato non è sovrascritto.

## R11–R12: comportamento implementato

Allowlist esplicita degli ingressi DOM, non esenzione generalizzata dei click. La richiesta usa TimeInput, Operations e NavigationRouter esistenti: stop immediato, completamento atomico dell'alba/commit iniziato, apertura al rilascio del lease. Un unico descrittore volatile con route, target e identificatori minimi del contesto; nessun evento DOM, callback, snapshot della partita o mutazione accodata. L'ultima richiesta valida sostituisce la precedente. La richiesta di velocità in conflitto non fa ripartire il tempo e riceve feedback esplicito.

| Ingressi censiti | Route canonica | Evidenza nuova / limite |
|---|---|---|
| Comunità/brand, Risorse e attività, Popolazione, Alimentazione, Materiali, Lavoro, Morale, Società, Progetti, Politiche, Spedizioni, Impostazioni | ManagementOverview/showInfo/WorkDashboard/showSociety/ProjectCenter/showPolicies/showExpeditions/showSettings | Aperture idle effettive; Comunità durante commit ×3; Risorse→Progetti sostituite dal racconto ×5 |
| Direttive generali/regionali | showUnifiedDirective, regione rivalidata | Tutte le professioni generali idle; richiesta tastiera durante commit ×1; ramo regionale esaminato nel codice, non nuovo scenario regionale durante commit |
| Regione su mappa, Osserva, collegamento regione | showRegion/openRegionFromEvent con router | Osserva da menu reale durante commit ×5; altri ingressi mappati, non ciascuno sottoposto a un'alba propria |
| Archivio, racconto completo della memoria | ChronicleView.showArchive/showRecord | Archivio idle e ×5; singolo racconto scelto dopo due richieste concorrenti ×5 |
| Racconto storico feed, diario/dettagli spedizione, sezioni del riepilogo | showFeedEvent/showExpeditionLog/showExpeditionDetails/ManagementOverview.open | Allowlist e dipendenze esaminate; non nuovo ciclo nativo per ciascun ingresso |
| Zoom, pan, schede laterali Cronaca/Avvisi/Decisioni | Layout e handler esistenti | Zoom/pan durante commit nativo; schede laterali con owner sintetico, zero tick; nessuno stop/intent |
| Conferme, scelte, priorità, avanzamento manuale e altre mutazioni | Guardie SAVE-01 originarie | Nessuna route mutativa aggiunta. Comando alba manuale respinto con feedback sotto owner sintetico |

Apertura immediata se idle stabile. Nessuna ripresa alla chiusura o Conferma. Pausa e cambi velocità qualificati non sono riscritti; aggiunta soltanto protezione esplicita rispetto a un'apertura già in attesa. Altro owner conserva il blocco originale. Recovery e cambi di sessione invalidano la richiesta. Errore, Escape, target scomparso o nuova decisione impediscono aperture tardive; feedback comprensibile, nessun retry di navigazione. Nessuna modifica alle formule, RNG, motori o backend. L'hook finale non acquisisce accesso a candidati non pubblicati.

## R13: micro-collaudo effettivo

Chromium reale tramite Playwright nell'ambiente WSL2 già qualificato, HTML `file://`, input mouse/tastiera reali senza click forzati. Fixture autentica `MioCiv_demo_giorno_61.json`; prova di contesa IndexedDB già qualificata, con transazione di sola lettura tenuta aperta per osservare il lease. Nessuna modifica di risorse, probabilità o esperienze della fixture.

**116 asserzioni PASS** nella suite integrata più **6 controlli supplementari PASS a zero tick** sulle schede laterali e sul blocco del comando mutativo. Sei casi nativi completati: Direttiva ×1 con Enter, Comunità ×3, Archivio ×5, Regione ×5, ultima richiesta/racconto ×5, commit fallito + retry ×5. Per i primi cinque: richiesta recepita sotto owner reale, stop prima dell'apertura, una sola apertura dopo il rilascio, una sola alba 61→62, nessun nuovo timer/alba dopo la chiusura. Tutti e sei i raw finali, incluso il retry, coincidono byte per byte con l'oracolo dell'alba62: nessuna differenza persistita/RNG alla stessa sequenza causale.

Errori e confini: quota simulata sul put nativo reale, stato autorevole invariato al fallimento, apertura annullata; retry tramite pulsante recovery senza duplicazione dell'alba o riapertura. Fixture sintetiche dichiarate, zero tick: Escape, cambio sessione, target non valido, nuova decisione, altro owner, eccezione timer controllata. Nessun errore JavaScript non gestito; l'eccezione controllata è intercettata e registrata come previsto.

Budget preventivo: massimo10 avvii. **7 avvii complessivi**: sei nei casi conclusi e uno nel caso interrotto dal selettore del test; quest'ultimo non è dichiarato collaudo completato. Dopo quattro casi nativi superati, il selettore del racconto individuava cinque pulsanti: strict-mode Playwright. Corretto selezionando il primo racconto effettivo; conservati log e risultati del fallimento. Ripresa dei soli casi mancanti, nessuna ripetizione delle traiettorie riuscite e nessuna modifica applicativa conseguente.

Il controllo di registro iniziale era stato invocato senza l'argomento opzionale dell'inventario completo, generando falsi mancanti; corretta solo l'invocazione alla firma esistente, validazione PASS. Nessuna modifica al validatore o alle protezioni. Non è un errore del runtime.

Tracce: `results.json`, `boundary-results.json`, `micro-accounting.json`; dettagli su click, focus, stato owner/stop e avvii. `micro-selector-fail.log` e risultati antecedenti restano disponibili. Non nuove campagne naturali o benchmark.

## R14: Direttive

CSS limitato all'overlay contenente `data-unified-directive`, esclusa la modalità DEV: 700px, centrato, altezza naturale fino al limite viewport, scroll interno e header/X preservati. Nessun ridimensionamento delle altre finestre. Conferma conserva il limite240px e la centratura R08.

Misure reali su1280×800 e900×800 per Raccolta, Caccia, Artigianato, Estrazione e Costruzione, sezioni chiuse ed espanse: larghezza700px; nessun overflow orizzontale; X accessibile; Conferma240px. Conferma effettivamente cliccata per ogni professione e viewport, senza ripresa del tempo o cambi di stato. Archivio e Comunità mantengono le stesse dimensioni rispetto all'HTML precedente.

Screenshot delle Direttive e viewport completo inclusi. Una verifica geometrica a zero tick chiarisce il ritaglio della cattura del solo elemento: nella pagina effettiva Conferma è interamente nel corpo scrollabile (bottom773,94 contro789,5) e centrato (x520, larghezza240 su1280). Nessuna correzione applicativa necessaria.

## Integrità, file e riuso

Modificati solo: CSS `001-part.htmlfrag`; ingresso guardia in `163-eventlab.jsfrag`; allowlist/navigazione e hook timer/recovery/sessione in `189-eventactivationinspectorfix4.jsfrag`; manifest Fase5; nuovo HTML; nuova suite mirata; una nuova voce conservativa nel registro TEST-01; questo rapporto. Catalogo, motori, persistente memoria narrativa, backend/coordinatore, CI-OPT-01, workflow e root MANIFEST invariati rispetto alla candidata iniziale.

PASS build canonica strict-release/check, sintassi JavaScript degli script eseguibili shell/Gioco/Atlante, AST Python della nuova suite, discover/validate del registro con input tracciati, diff-check e identità dell'artefatto. Voce TEST-01 minimum_level4, selection_eligible=false; shadow_only invariato, nessuna esclusione adattiva.

Riuso delle51 prove R08–R10, delle precedenti105/77 e delle evidenze conservative/non invalidate: nessuna nuova esecuzione integrale o nuova certificazione retroattiva. Archivio RESUME-02 verificato29/29 hash+CRC, referenziato senza duplicarlo. Preservati originali CONSERVATIVE EXIT, precedenti FAIL, riserve sul salvataggio avanzato non disponibile e sulla microprova prestazionale supplementare fallita. Nessuna ricostruzione artificiale della memoria, nessuna chiusura delle riserve precedenti.

Non eseguiti: L4 cumulativa, nuove partite lunghe, hosted/H01/F6, nuove campagne prestazionali o collaudo manuale del giocatore. Prove negative sintetiche non equivalgono a eventi autentici del catalogo. Non ogni route mappata ha una propria traiettoria nativa: limiti distinti nella tabella.

## Consegna e prossima azione

Archivio unico `MioCiv-UI01-P05-2-C-FIX-01-AUTO-PAUSE-EVIDENZE.zip`: bundle del delta dalla base condivisa, ripristino verificato, diff, manifestSHA256, input necessario, tracce, log, screenshot, rapporto e unico HANDOVER LITE. Per ChatGPT allegare lo ZIP: un percorso locale da solo non trasferisce il codice.

Nessun push, hosted, merge o promozione. `main` e `candidate/ui-01` nel clone Windows conservano rispettivamente7bd8abf65f88648c9b97aefebe170268668eb05d e99f904212dca1a9bbfcdc9bf9e254e3632cc4a91. Rami/documenti/evidenze F5/F6 preservati; F6 sospesa, H01 aperta, P05.2-D sospesa. Prossimo passo: controllo manuale dell'HTML da parte dell'utente e revisione indipendente del checkpoint; nessuna fase successiva automatica.
