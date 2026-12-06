# UI-01 — P05.1 — Certificazione finale — PASS

5 dicembre 2026. Chiusura autorizzata dal giocatore, subordinata a L4 full. Candidata runtime `38cbb1faf38c33b7f83096177f08ebca452bd5cb`, 285 parti, 3.912.388 byte, SHA256 `1049381876dd2767514c4da4f0017a59808b92c008ba489ed28ee4bf4af6d8d2`. Main di riferimento `7bd8abf65f88648c9b97aefebe170268668eb05d`, non modificato.

## Evidenze
- [Audit mirato 47493777375](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47493777375): 44/44, E01–22 e F01–22, findings e pageErrors vuoti, cinque regressioni browser 106/106 (8+24+43+14+17; non copertura unica). E15 resta PASS, F19–22 PASS senza modificare il file test. Stato live/raw/autorevole invariato e RNG zero nei quattro rifiuti. F06 ripresa legittima applica effetto una sola volta; F07 abbandono senza effetto; E21–22 import legittime.
- [Cumulativa 47493777278](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47493777278): tutti gli step SUCCESS; P04 184 VM, 157 Chromium.
- [Trascrizione permanente](UI-01-P05-1-CERTIFICAZIONE-EVIDENZE.json) con report, step, estratti log e digest ZIP dichiarati. Non si archiviano ZIP, né si afferma di aver verificato i loro byte. Conservazione conforme alla politica REPO-CLEAN-01.
- [Rapporto audit residuo](UI-01-P05-1-E-FINAL-AUDIT-01.md): cinque guardie (tickAsync, tickFlow, installFlow ramo Gioco, resumeFlow, abandonFlow), tre frammenti. Nessun cambio a dispatcher, SaveManager, OperationGate, canSave o test. Build strict PASS, baseline preservate.

## Matrice conclusiva Q05.1
| Area | Esito P05.1 | Vincoli successivi |
|---|---|---|
| A / UX.1–8 | Approvata; catalogo 99/99 riconciliato, selezione D04 esplicita | Implementazione P05.2–5; niente inferenze legacy |
| B | Approvata condizionatamente; baseline 818 albe e stress 180 voci già acquisiti | 180 albe/180 voci/12 iniziali, archivio fondamentale senza tetto; misurare delta reale, non certificare prestazioni future |
| C | Approvata; classificazione, identità, escalation e toast 8 s definiti | Nessuna nuova soglia implicita o modifica motori |
| D | Approvata; baseline decisioni, dispatcher e SAVE-01 verificati | Nuove eccezioni save/export e presa visione in P05.4; non ancora implementate |
| E | Audit nominale e dinamico riconciliato nel perimetro documentato; 44/44 + 106 regressioni, cumulativa PASS | L4 full PASS; preservare guardie, eccezioni canoniche e SAVE-01 |

## Limiti e criteri finali
F19–22 sono fixture sintetiche con flag catena attiva senza pending/lease; raggiungibilità naturale non dimostrata. F18 con lease PASS. Inventario precedente: 11 script, 6536 funzioni, 27256 chiamate, 319 registrazioni, 1748 alias, 249 potenziali scritture, 5251 chiamate ambigue/dinamiche, 90 grafi troncati e 3 radici mancanti: inventario conservativo, non prova formale esaustiva. Nessun finding residuo nei test eseguiti; non affermare assenza universale di bypass. PR.12 fixture, PERF-02 aperto; storico 360 e timeout canonico invariati. Avvisi Node deprecazione non bloccanti.

## Gate canonico
Il precedente L4 sul runtime corrente è skipped (47493777283). Richiesto nuovo push [cert-full] con solo metadato release_status del manifest e documentazione; sorgenti, HTML, test, workflow e riferimento canonico invariati. Verificare effettivo run, commit, tutti i 39 controlli full, nessuna esclusione adattiva, errori, durata cronologia DEV e evidenza TEST-01. Solo dopo PASS consolidare stato ufficiale e dichiarare P05.1 chiusa; in caso di FAIL analizzare senza ridurre gate. P05.2 non avviata, main non promosso.

## Esito definitivo — 6 dicembre 2026
Gate [L4 47495330813](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47495330813), job 145597032946, e [cumulativa 47495331007](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47495331007), job 145597033201: SUCCESS attempt 1 sul commit `12677ab4199df892a02dda38db2fff963132dfd3`. TEST01_FINAL complete_pass true, 39/39, 960,888 s netti; profilo full, browser attivo, nessuna esclusione adattiva; mismatch hash registry/policy fase5.test_evaporazione_sale preesistente, fallback full non ridotto. Cronologia DEV 596,014/900 s, margine 303,986 s, PERF-02 non chiusa e nessuna causalità accertata. Cumulativa P04 184/184 VM, 157/157 browser. Build strict 285 parti, 3.912.388 byte, SHA256 invariato. Evidenze L4 e cumulativa trascritte nel JSON, ZIP non duplicati. I riferimenti pendenti precedenti sono storici. Controllo conservazione: nessun HTML aggiunto nei due consolidamenti, baseline preservate; nessuna pulizia nuova necessaria. P05.1 tecnicamente chiusa nel perimetro autorizzato, non certifica funzionalità P05 future. P05.2 non avviata, main invariato. Consolidamento esclusivamente Markdown/JSON di audit; nessuna modifica al manifest (stato pendente storico), runtime, test o workflow; riuso delle evidenze del commit certificato.
