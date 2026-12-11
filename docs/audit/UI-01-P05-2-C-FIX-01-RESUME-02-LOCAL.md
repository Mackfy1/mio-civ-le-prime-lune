# P05.2-C FIX-01 RESUME-02 — R08–R10
11 dicembre 2026. **Micro-collaudo positivo; candidata locale per il riscontro manuale, non certificazione definitiva.**

## Identità e perimetro
Base5329a5a3e754f9c5d2783d5058d77c0ced4d6e80/tree d19ac6d40cf1ebcd4f89392445ce6f494ce0cb35. Ramo locale `local/p052-c-fix01-resume02`, worktree separato pulito all’avvio. Protocollo e consolidamento ea35b975d292adc9d5ad2656f9d3ec5a95cab513, CHECKPOINT & HANDOVER LITE3839d261aaaa99f547e722515d54de9f1a48aead. Copie e provenienza incluse. Archivio RESUME precedente preservato: CRC e44/44 hash verificati, SHA978842a6db3c38b62c3e8b01e6bbc9fa35e9b6c25c2a71b53419ff4a5f2ca3b7. Nessun duplicato degli ZIP storici.

## R08 — Conferma
**Causa dimostrata:** la precedente regola richiedeva che il bottone fosse figlio diretto di `.modal`, mentre il parent reale è `#modalContent`. La regola non corrispondeva. Nella baseline: bottone1202,8125px contro blocco640px, pur essendo centrato.

Nuova regola limitata al `modalContent` che contiene direttamente `[data-unified-directive]`, e al suo bottone principale `data-close`. Larghezza `min(240px,100%)`, margini automatici e geometria originaria invariata. Nessun pulsante di altre finestre coinvolto. Raccolta, Caccia, Artigianato, Estrazione e Costruzione verificate a1280×800 e900×800, regioni/sottosezioni espanse: **240px, allineamento entro2px**, bottone sempre entro il blocco640px. Clic effettivi su Conferma chiudono con handler originale; stato completo e raw persistito invariati. Altre professioni non sbloccate artificialmente. Screenshot puliti aggiuntivi senza la normale notifica di importazione: sola preparazione visiva, zero albe, originali preservati.

## R09 — Controlli e feedback
Riproduzione su file:// e copia del salvataggio giorno61, con transazione IndexedDB nativa tenuta in contesa mediante sole richieste get (nessun dato modificato). A ×5, nella baseline:
- scheda `data-tab=avvisi`: respinta come mutation-or-unreviewed, ui.tab resta cronaca, toast di elaborazione;
- pulsante +1: respinto correttamente, ma usa lo stesso toast globale.

**Consultazione erroneamente bloccata:** Cronaca/Avvisi/Decisioni cambiano ui.tab, scroll e renderRight. Purezza verificata sulla baseline per tutte e3 le proiezioni (JSON completo di S e raw identici). Consentite esclusivamente queste3 chiavi note come layout durante il timer. Prova con clic reali sul candidato conferma ciascuna selezione, nessuna mutazione di S/raw, nessun falso messaggio. Nessuna esenzione generale per data-tab arbitrari o altre finestre.

**Blocco legittimo:** +1 e ogni mutazione/non esaminata restano respinti, con reconcile/ownership/lease identici. Nuovo `BusyInputFeedback`: un solo piccolo stato locale vicino al controllo, role=status/aria-live=polite/pointer-events:none, deduplicato per episodio. Pointerdown/click ripetuti e render non riscrivono il messaggio. Il solo requestAnimationFrame osserva la durata del proprietario, poi nasconde lo stato; non è un timer del Gioco né una coda. Nessun nuovo salvataggio o stato persistente.

**Confine stabile necessario:** apertura Archivio mantiene esattamente il comportamento qualificato: richiede pausa, non esegue la lettura modale durante il commit, invita esplicitamente a riaprire dopo. Ora questo riscontro è locale, non un toast invasivo. La seconda apertura dopo il confine sicuro è verificata; niente applicazione automatica né perdita silenziosa della richiesta.

I toast di errore/recovery e i messaggi dei comandi temporali non sono stati soppressi o modificati. requestPause/requestSpeed/toggle/settle, PauseCoordinator, scheduler, intervalli, catch errore e tutto il codice successivo sono **byte-identici** alla base (TEMPORAL-REUSE.json). La guardia globale163, SAVE-01, backend, motori, RNG, calendario, memorie e cataloghi sono intatti. Non viene riaperto il difetto temporale qualificato.

## Matrice circoscritta
| Controllo/evento | Esito durante timer busy |
|---|---|
| Pausa e velocità | percorso già qualificato invariato; smoke ×1/×3/×5 positiva |
| Tre schede laterali note | consentite, sola UI, purezza e ricezione verificate |
| +1 e mutazioni/non esaminate | rifiuto esplicito, niente coda o effetti; stato locale deduplicato |
| Apertura modale Archivio | stop e richiesta di ripetizione al confine sicuro, come prima |
| Altri owner/recovery | nessuna nuova esenzione; controlli e contratti precedenti conservati |

## R10 — Test effettivamente eseguiti
**51 controlli PASS sull’HTML finale**, zero pageErrors: geometria e chiusure originali5 professioni×2 viewport, purezza, schede reali, blocco +1, deduplica anche dopo3 clic e2 render, assenza di toast busy globale, scomparsa dello stato a fine lease, riapertura esplicita Archivio, smoke pausa e intento velocità ×1/×3/×5, una sola alba atomica per caso e raw byte-identico alla baseline (quindi nessuna differenza nascosta di priorità/RNG), nessun nuovo avvio dopo stop.

Budget dichiarato6 albe: **1 baseline+3 candidate=4 effettive**, nessuna campagna. Le attese di osservazione usano l’intervallo nominale1100/speed invariato, non timeout ampliati. La contesa IDB controllata non è un benchmark prestazionale ordinario. La prima trascrizione del nuovo script aveva un errore di quoting prima dell’avvio del browser, senza albe o modifiche applicative; corretta la sola scrittura del file. Nessuna asserzione rimossa o indebolita.

Build canonica strict-release/check e sintassi11 script PASS,286 frammenti. Registro: sola voce nuova conservativa minimum_level4/selection_eligible=false; validate esistente PASS. Nessuna modifica a workflow, CI-OPT-01 o policy shadow_only.

## Riuso e riserve
Non ripetuti105/77 o regressioni cumulative. R01–R07 e relative prove positive/negative riutilizzate per identità verificata dei percorsi temporali/transazionali; nuovi test solo sui delta di feedback/classificazione UI/CSS. Vecchi FAIL (visibilità Archivio, phase-matched di strumentazione) e riserve avanzate F01/F04/F06/F10 rimangono nei propri perimetri e archivi originali. Nessun backfill o nuova certificazione narrativa, di professioni sconosciute o di fluidità generale.

## Artefatto e handover
`ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_C_FIX_01_RESUME_02_CANDIDATO.html`
4.015.800byte; SHA-256 `dea2692c96473fc39af8c813e8c7c7569394989aeb3cc09288b6f06a64bbcb4e`.
Commit/tree finali in CHECKPOINT.json e HANDOVER.md, bundle del delta dalla base condivisa GitHub99f9042, verifica e ripristino esatto in repository separato. Un solo archivio, manifest SHA-256 unico, raw ripetuti deduplicati senza alterare gli originali locali; cache e dipendenze reinstallabili escluse. Per trasferire a ChatGPT allegare lo ZIP, non basta il percorso locale.

**Prossima azione: retest manuale mirato di Conferma e feedback.** Nessun push, hosted, merge, promozione o P05.2-D. Main e candidate/ui-01 invariati. F6 sospesa/H01 aperta, shadow_only invariato. Nessuna certificazione definitiva autonoma.
