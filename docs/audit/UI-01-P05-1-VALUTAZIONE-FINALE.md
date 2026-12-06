# UI-01 — P05.1 — Valutazione conclusiva dopo REPO-CLEAN-01

**Esito definitivo 6 dicembre 2026:** P05.1 chiusa nel perimetro progettuale/audit approvato. L4 47495330813 39/39 full e cumulativa 47495331007 PASS sul commit `12677ab4199df892a02dda38db2fff963132dfd3`; [certificazione conclusiva](UI-01-P05-1-CERTIFICAZIONE-FINALE.md) e [evidenze](UI-01-P05-1-CERTIFICAZIONE-EVIDENZE.json). P05.2 non avviata; limiti B/D/PR.12/PERF-02 e audit statico preservati. Le indicazioni pendenti sottostanti sono storiche.

**Aggiornamento 5 dicembre 2026:** FINAL-AUDIT-01 FIX-01 ha superato audit 44/44 + 106 regressioni e cumulativa sul runtime corrente. La [matrice conclusiva](UI-01-P05-1-CERTIFICAZIONE-FINALE.md) e le [evidenze](UI-01-P05-1-CERTIFICAZIONE-EVIDENZE.json) aggiornano i residui descritti sotto. L4 full pendente; P05.1 non chiusa e P05.2 non avviata. Il testo sottostante è storico.

5 dicembre 2026. **FIX-01 e gate dinamico mirato PASS; P05.1 non ancora chiusa per la copertura residua Q05.1-E.** Valutazione di evidenze esistenti, non nuova esecuzione. Ramo candidato `e4e6573c51b567b7902c86fa5bc6352d5cf697cd`, main `7bd8abf65f88648c9b97aefebe170268668eb05d` preservato.

## Evidenze recuperate
- [Gate 47392655592](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47392655592), job 145249860539, commit `fdbfe9f2c449adc76a4ef59fe1fed02058cc038a`, attempt 1 SUCCESS. E01–22 tutti PASS, findings e pageErrors vuoti. Le cinque regressioni escono tutte 0: P01.3 8, P01.4 24, operation gate 43, SAVE01C26 paths 14, SAVE01C25B 17 (106; somma con E = 128, non copertura unica). E15 liveSame/rawSame true, rngCalls 0, pending p051e:1, day 1, wood 20. E18–20 blocco, E21–22 import legittime.
- [Cumulativa FIX-01 47392655327](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47392655327) SUCCESS, tutti gli step PASS.
- Dopo manutenzione, cumulativa [47400097188](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47400097188) e L4 [47400097284](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47400097284) PASS (184 VM/157 browser P04; 39/39 L4 full, nessuna esclusione adattiva).
- Confronto blob di 533 percorsi fra il commit del gate mirato e HEAD: src, tools tranne pyc, workflow, Test, manifest, file non Markdown docs/collaudi, HTML P04 di riferimento e FIX-01. Zero differenze. Build 285 parti, 3.912.268 byte, SHA256 9108dc8181bfdc84750e983584fc35e60c19a1b746ac60318ed2ca4196b8a293. Evidenze riutilizzabili nel perimetro.
- [Trascrizione strutturata del report mirato](UI-01-P05-1-E-FIX-01-EVIDENZA.json); artifact 15870517407, SHA256 ZIP dichiarato d23e46f620adaded6d2960aad0e39758e2e4cd324bb0a7772200ceae094ec69a, scadenza 11 dicembre 2026 17:59:54 UTC. Non archiviato lo ZIP originale; trascrizione del log conservata.

## Matrice di riconciliazione Q05.1
| Area | Stato | Trattamento |
|---|---|---|
| UX.1–8 / A | approvate, 99/99 catalogo riconciliato | implementazione P05.2–5 secondo specifica |
| B | baseline VM eseguita fino a 818 albe, stress sintetico 180 voci | 180 albe / 180 voci / 12 iniziali condizionati al delta reale dopo implementazione; archivio permanente selettivo senza tetto |
| C | decisioni approvate | criteri e identità per condizione; non introdurre soglie non approvate |
| D | decisioni approvate; baseline e SAVE verificati | nuove eccezioni save/export e presa visione non ancora implementate né certificate; P05.4 |
| E nominale | 338 siti comunicativi, 472 candidati comandi, 252 radici sintattiche (inventario locale precedente) | numeri non equivalenti a copertura semantica completa; resta tracciamento callee/guardie/alias |
| E dinamico | 22/22 + 106 regressioni, E15 corretto | perimetro mirato superato; residui sotto |
| PERF-02 / PR.12 | limiti preesistenti | non attribuire causalità; cronologia DEV 885,567/900 s al gate post-pulizia; PR.12 su fixture |

## Matrice residua E: evidenze e limiti per famiglia
| Famiglia | Evidenze riutilizzabili | Residuo |
|---|---|---|
| Letture, mappa, navigazione | E01, P01.3/P01.4, P04 differenziali | ricondurre handler indiretti e UI a guardie/purezza; fixture non prova tutte le visibilità |
| Tempo e tutorial | E02/E03/E14, operation gate, SAVE01C23B/C | ricondurre timer/bridge/DEV ai callee effettivi |
| Comandi ordinari | E04/E09–13, operation gate | matrice completa di callee, alias, callback e delegate; probe generato non prova ogni controllo reale |
| Decisioni, claim, doppia risoluzione | E16/E17; test_dispatcher_async respinge duplicati sync/async; operation_gate_browser seconda risoluzione async rifiutata, ledger/history una volta | riusare evidenza di concorrenza per chiusura E; eventuale click fisico doppio e nuova identità in P05.4 |
| Prove sospese | E06; lettura 197 resumeFlow e abandonFlow: S.pending verificato prima di lettura/commit | E06 usa fixture senza prova sospesa valida; completare caso con riga/ledger coerenti, blocco e percorso autorizzato; verificare catena separata e transazioni |
| Import singolo | E15, E18–22, 189 importAllowed prima/dopo lettura e sotto lease; SAVE01C25B retry | finding chiuso nel perimetro provato; nessun ulteriore fix E15 richiesto |
| Reset/nuovo mondo, Atlante, DEV/shell | E05/E07, operation gate, SAVE01C26 paths e C25B restore | ricondurre sostituzioni di stato e ponti al gate corretto; distinguere backup/restore portabile da import singolo; nessun nuovo bypass provato |
| Salva/export e ack avvisi | E08 verifica blocco attuale; SAVE01 canonico | nuovi comportamenti D da provare solo quando implementati in P05.4 |

## Decisione
Non confondere il PASS del gate mirato con il completamento esplicitamente richiesto dell'audit interprocedurale. Per chiudere P05.1 manca un unico lotto di riconciliazione E residuo: matrice dei percorsi effettivi (alias, template/delegati, shell/DEV, mutazioni indirette) con evidenza per famiglia, test mirati soltanto dove la prova attuale è insufficiente, in particolare prova sospesa valida e percorsi residui di sostituzione stato. Riutilizzare contratti e gate già superati; se emergono finding, correzione separata circoscritta e gate pertinente. Non esigere benchmark delta del codice P05 non ancora implementato: è criterio successivo Q05.1-B. Nessuna nuova soglia, meccanica o modifica SAVE-01. P05.2 non avviata e non autorizzata fino alla riconciliazione. Nessuna nuova CI in questa valutazione; aggiornamenti solo documentali.
