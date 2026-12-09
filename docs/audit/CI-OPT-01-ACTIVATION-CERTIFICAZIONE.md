# CI-OPT-01 — ACTIVATION & PROMOTION — certificazione O07

9 dicembre 2026. AP01–AP10 esplicitamente autorizzati. O06 verificato e certificato; O07 PASS nel perimetro di ammissione dell'albero esatto. O08 non autorizzato all'esecuzione; B3.2-C/D/E e B3.3/4 sospese.

## Identità, evidenze e promozione

- Commit qualificato locale: `ad10524b676b94e2d0a3c1c8a0327930a019ee1a`. 4/4 PASS, 20/20 policy, 162/162 browser, 38.340 s; CRC ZIP e 23/23 hash manifest, 4/4 hash log verificati indipendentemente.
- Commit documentale revisionato: `39fffde2fde3cde35b3059252cfa3873e8f63ec7` (unico delta rispetto al commit qualificato: append a [CI-OPT-01-LOCAL-RUNNER.md](CI-OPT-01-LOCAL-RUNNER.md), con ZIP essenziale Base64 byte-identico ai sette file tecnici selezionati e manifest; SHA256 ZIP derivato `597d9bf47ae0eaca77d1100b8c57c7ae479b3f60796a313674dd5d672ff03ce1`). ZIP originale SHA256 `5b2200fb492f3edecc8502979b40c3a625aa143e9c731155e97aece5f8526dca`; non versionato integralmente per minimizzazione dei dati.
- Commit attivato e promosso fast-forward: `99f904212dca1a9bbfcdc9bf9e254e3632cc4a91`; unico delta dopo revisione `docs/collaudi/ci-opt-01-approval.json`. Entrambi i branch candidate/ui-01 e candidate/ui-01-ci-opt-01 puntano al commit promosso. main invariato `7bd8abf65f88648c9b97aefebe170268668eb05d`.
- Baseline certificata B3.2-B `d222da29bdc9e4ddb4cec1b06256f4c9f47a7842`, retention run [48379263085](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48379263085); cumulativa [48378567442](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48378567442). Preflight qualificazione policy [48402071588](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48402071588). Tutti SUCCESS. Nessuna modifica runtime/HTML/test canonici dopo il commit qualificato. Il ramo di audit è separato e non va fuso nel candidato attivato senza nuova revisione della policy.

## Ammissione reale, 9 dicembre 2026

| Run/job | Esito |
|---|---|
| [48408785573](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48408785573) | completed / success |
| preflight 148678328573 | success, 21:24:40–21:24:56 UTC (16 s) |
| cumulative 148678543875 | skipped, zero step |
| [48408785317](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48408785317) | verifica sorgenti Fase 5, skipped |

Run router 21:24:37–21:24:57 UTC, 20 s wall clock; non è un dato di fatturazione. Nessun nuovo job cumulativo o retention lungo nei run push osservati per il commit promosso. Registro TEST-01 zero drift/scan/syntax e comandi irrisolti. Build strict PASS: 286 parti, 3996080 byte, SHA256 `97bd1395f57153a004abd92739c99c52208f0aa53d27e79174614c4af487dcfa`. Workflow canonico identico alla baseline salvo rimozione esatta del trigger push, che viene sostituito dal router. Evidenza cumulativa precedente riusata, **NON nuova regressione PASS**.

Estratto decisione JSON del log originale, 21:24:49.9254665 UTC:
```json
{
  "reuse": true,
  "head": "99f904212dca1a9bbfcdc9bf9e254e3632cc4a91",
  "reason": "exact reviewed tree; reuse certified cumulative evidence, not fresh PASS",
  "freshRegression": false,
  "reviewedChanges": [
    ".github/workflows/ci-opt-01-candidate-router.yml",
    ".github/workflows/ci-opt-01-preflight.yml",
    ".github/workflows/collaudo-ui01-p01-2.yml",
    "docs/audit/CI-OPT-01-LOCAL-RUNNER.md",
    "docs/audit/UI-01-P05-2-B3-2-B-CERTIFICAZIONE.md",
    "docs/audit/UI-01-P05-2-B3-2-B-RETENTION-REPLAY-EVIDENZE.json",
    "docs/audit/UI-01-P05-2-B3-2-B-RETENTION-RUN-1-EVIDENZE.json",
    "docs/audit/UI-01-P05-2-B3-2-B-RETENTION-RUN-2-EVIDENZE.json",
    "docs/audit/UI-01-P05-2-B3-2-B-RETENTION-RUN-3-EVIDENZE.json",
    "docs/collaudi/ci-opt-01-approval.json",
    "docs/collaudi/ci-opt-01-local.py",
    "docs/collaudi/ci-opt-01-policy.py",
    "docs/collaudi/registro-test.json",
    "docs/collaudi/test_ci_opt_01.py"
  ],
  "changesAfterReview": [
    "docs/collaudi/ci-opt-01-approval.json"
  ],
  "baseline": "d222da29bdc9e4ddb4cec1b06256f4c9f47a7842",
  "reviewedTree": "39fffde2fde3cde35b3059252cfa3873e8f63ec7",
  "cumulativeRun": 48378567442,
  "retentionRun": 48379263085
}
```

Marker effettivo: `CI_OPT_01_REUSED - existing evidence, NOT fresh cumulative PASS` alle 21:24:52.0710384 UTC.
Artifact `ci-opt-01-admission`, ID 16336966152, 35198 byte, digest SHA256 dichiarato da GitHub `12d3ccba17f4f84e12f9f0b6eaf5779f9315196aadc22d9f34feb63c627647d8`, scadenza 16 dicembre 2026 21:24:52 UTC. Log e metadati letti via API, non affermata verifica del contenuto ZIP di questo artifact.

## Riserve

API lista branch: non protetti; rulesets non accessibili (403 del piano). Nessuna protezione modificata. Promozione riuscita e preflight positivo. Riuso solo per l'esatto albero autorizzato: future modifiche funzionali/non dimostrate possono riattivare cumulativa hosted su candidate/ui-01; non usare quel ramo come banco di lavoro. Nessun runner permanente; nessuna stima comparativa di prestazioni WSL vs hosted. O06 non prova stabilità della simulazione 818. Il registro conserva l'evidenza storica; non riscrivere PASS o eseguire il test policy di qualificazione (che richiede disattivazione) sull'albero attivato.

## AP10 — piano preparatorio B3.2-C LONG-RUN 818 (non avviato)

Riferimenti: [protocollo M02](UI-01-P05-2-B3-PROTOCOLLO-MISURAZIONI-01.md), [B3.2-B certificazione](UI-01-P05-2-B3-2-B-CERTIFICAZIONE.md), [retention boundary](UI-01-P05-2-B3-2-B-RETENTION-BOUNDARY.md). Proposta per approvazione separata O08:

1. Lavorare nel clone WSL isolato con utente non amministratore su SHA promosso e branch tecnico locale dedicato, nessun push o dispatch. Verificare hash delle quattro release P04/P05.1/B2/B2FIX e fixture M02; mantenere immutabili runtime e test storici. Nuovo harness separato, non profilo cumulative indiscriminato.
2. Tre run indipendenti, quattro build in ordine alternato seriale, seed e POL-EVENT-01 invariati, EventLab attivo; d10 fino a d818 (808 tick per traiettoria, 9696 totali se tutte complete), checkpoint già previsti con d500 e d818. Ripresa da checkpoint solo se stato, revisione, RNG, autorità e provenienza sono verificati e la continuità del protocollo garantita; nessuna pretesa di riutilizzare raw non acquisiti. Non ripetere B come lotto autonomo.
3. Stato autorevole, live/raw, differenziale con sola proiezione archivio autorizzata, identità B2/FIX secondo contratti, RNG e decisioni tracciati; permanenti immutate, retention 180/180 e osservazioni 360 senza nuove cancellazioni; 128 KiB REVIEW non FAIL. Nessuna accelerazione, fixture controllata non campagna libera; eventi reali.
4. Peso UTF-8 per sezione, tick e CPU, proiezioni pure, microbenchmark su snapshot immutati (5 warmup+30 campioni, batch 1024 per project/measure), scratch IndexedDB write/read e cold/warm reload secondo protocollo, verifica current/previous/metadata e zero write di consultazione. Tempi descrittivi separati dall'ambiente hosted; niente soglie arbitrarie. Registrare tutte le misure e denominatori.
5. Fermarsi in caso di divergenza, estinzione, blocco o errore; conservare evidenze anche in FAIL. JSON/CSV/MD, log e hash; analisi indipendente prima di certificare. B3.2-D multi-territory, E report, B3.3 e B3.4 restano esclusi. Nessun fallback hosted automatico per il lotto locale.

O07 concluso. Il presente verbale resta sul ramo audit separato per non alterare il reviewedTree né innescare una nuova cumulativa sul candidato.
