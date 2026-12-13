# P05.3-B–D — Checkpoint locale e STOP AV08

13 dicembre 2026. Ratifica P05.3-A acquisita permanentemente nel documento approvato. Baseline runtime certificata `acb2f417fbcc3b0145571dd6bf28fdc1657211ec`; consolidamento locale precedente `155a210668a055bbaf555adf6d3edd5794d876d4`, entrambi preservati. Nessun push, hosted o modifica main.

## Stato effettivo

- B: codice degli adattatori presente per alimentazione, salute, morale, spedizioni, caccia, inverno, ricerca progressiva e tentativi. I DTO conservano ID spedizione/specie e ambiti stagionali; classificazione Q05.1-C, lettura canonica e distinzione dei dati mancanti. Verifica parziale su fixture VM, non certificazione dinamica delle otto famiglie.
- C: riconciliazione dei metadati, presa visione esplicita e raccordo opzionale alla serializzazione SAVE-01 implementati, **non validati per consegna**. AV08 ha dimostrato un difetto.
- D: schede attive/da consultare/consultate, contatore attivi, navigazione e toast post-commit di 8 secondi presenti nei sorgenti. **Non collaudati nel browser**. Nessuna approvazione grafica nuova.

## Esito della prima microprova

Comando: `node ModularizzazioneFase5/tools/test_ui01_p05_3_alerts.cjs`, Node Windows 20.18.0. Nessuna installazione. Exit code 1.

| Controllo | Esito effettivo |
|---|---|
| AV01 soglia alimentare dinamica, ambiti e purezza | PASS |
| AV02 deficit reale/razionamento volontario e gravità | PASS |
| AV03 ferite, carenza di rimedi e morale | PASS |
| AV04 identità spedizione/caccia/inverno/ricerca/tentativo | PASS su fixture minime; non percorso canonico end-to-end |
| AV05 invisibilità EventLab separata dalla condizione | PASS, gate controllato negativo |
| AV06 presa visione distinta da conteggio e variazioni ordinarie | PASS sul riconciliatore |
| AV07 causa, escalation, peggioramento attestato e idempotenza | PASS sul riconciliatore |
| AV08 dati insufficienti → risoluzione → ricomparsa | **FAIL**, arresto |
| AV09 preparazione/metadati/reload | Non raggiunto |
| AV10 commit/fallimento/retry reali | Non eseguito |
| AV11 navigazione/contatori/presa visione nel browser | Non eseguito |
| AV12 toast post-commit/8 secondi/chiusura distinta | Non eseguito |

Il test usa CommunitySignals reale e fixture minime per le dipendenze; non equivale al collaudo con tutti i motori reali. AV01–12 organizzano i controlli TD06 (fonti/gravità), TD07 (episodi/presa visione), TD08 (toast) e TD12 (contratto/persistenza), senza dodici suite separate.

## Causa circoscritta

In `167b-alertepisodes.jsfrag`, `reconcile()` conserva una risoluzione solo se lo stato precedente è `active`. Dopo una lettura con dati insufficienti il metadato è `unknown`; alla successiva risoluzione verificabile la riga non viene conservata. AV08 accede quindi a `items[k].status` e riceve `TypeError: Cannot read properties of undefined (reading 'status')`. Non è stata modificata l'asserzione.

Correzione necessaria per la ripresa: distinguere la transizione attestata da `unknown` a `resolved`, mantenendo l'identità dell'episodio e senza inventare la data del miglioramento. **Non applicata dopo lo STOP**. Nessun retry automatico e nessun passo dipendente eseguito.

## Artefatti e gate

Nessuna build candidata eseguita dopo il FAIL. Il manifest di lavoro include il nuovo frammento, ma output/hash/dimensione restano quelli della baseline: **checkpoint incompleto, non artefatto distribuibile**. Non usare il manifest di lavoro per attestare una nuova release. L'HTML certificato precedente non è stato toccato: 4.027.074 byte, SHA-256 `672322928e7ee0b361ac6fc336f59f676ccf7c3275d0085360d6f3230ba5ab51`.

Dopo un'eventuale ripresa autorizzata servono: correzione AV08 e prova pertinente; completamento AV09–12; percorso reale SAVE-01/IndexedDB (fallimento e retry), protezione delle decisioni/ownership, purezza live/raw/RNG; build canonica, sintassi e integrità strict-release, contratti esistenti e gate applicabili al candidato finale. Non sono stati esclusi gate o indeboliti test storici. Nessun nuovo budget hosted assunto. I gate della baseline restano certificati per la baseline, non per questo checkpoint.

Durante la preparazione si sono verificati errori operativi di composizione/percorso e un controllo sintattico Node richiamato direttamente su estensione `.jsfrag` non riconosciuta. Sono stati corretti prima della microprova; la sintassi del modulo tramite `vm.Script` è risultata valida. Nessuno di questi controlli costituisce PASS della build. L'errore effettivo AV08 è preservato e ha fermato lo sviluppo.

## HANDOVER LITE

Ramo solo locale `local/p053-b-d`; worktree `C:\Users\Mackfy\.codex\worktrees\p052-chiusura-p053-a\mio-civ-le-prime-lune`. Diff e bundle incrementale inclusi nel pacchetto conclusivo di checkpoint, con log acquisito dalla console, impronte e identità Git. Il bundle dipende dal commit locale `155a2106`; nessun bundle/archivio P05.2 duplicato. Non sovrascrivere baseline o precedenti evidenze. Prossimo passo: risolvere il blocker AV08 soltanto alla ripresa; non avviare P05.4–6/Fase 6, F6/H01 o hosted.
