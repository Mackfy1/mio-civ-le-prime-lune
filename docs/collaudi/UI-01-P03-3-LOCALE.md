# UI-01 P03.3 — Candidata locale, gate aperti

> Rapporto storico delle verifiche locali prima della pubblicazione. Gate remoti successivamente superati su FIX-01: [attestazione definitiva del gate tecnico](UI-01-P03-3-FIX01.md). Le limitazioni dell'ambiente locale restano traccia storica, non stato corrente.

Base documentale: `c4f1be6871d11474542f3fceaa28dab54256feb2`, ramo `candidate/ui-01`. Archivio GitHub verificato (CRC, base HTML SHA-256). Contratto `docs/specifiche/UI-01-P03-3-MANUTENZIONE.md`.

## Intervento

- 052: default manutenzione 1, preferenze per famiglia 1, fallback indipendenti dalle nuove opere, conservazione degli override espliciti, ripristino globale dei default nel comando canonico; semantica Q02.8 senza riproduzione delle vecchie preferenze implicite.
- 052/047/087/189: cause naturali registrate nei produttori effettivi per fase, famiglia/tecnica; impedimenti alle riparazioni distinti dalla fattibilità e dalle quote di lavoro. Riutilizzo della valutazione già svolta da construct, senza ulteriori preview. Nessuna modifica alle formule, precedenze, materiali, usura, budget o Q01.
- 188a: estensione opzionale v1 `observations.protectionStock.days[day].regions[id].maintenance`, letture correnti/storiche distinte, visibilità ordinaria, retention 360 e protezione delle versioni non supportate. Lavoro/materiali effettivi di riparazione restano nel consuntivo P03.2A; il nuovo record non duplica quei flussi.
- 176: ripristino delle preferenze generali nei controlli già presenti; chiarimento della fattibilità attuale. Nessun nuovo layout P03.4.
- Nuovi test mirati e passo nella cumulativa; TEST-01: 166 test, 59 workflow, validazione statica dell'inventario sul contenuto dell'archivio e sui nuovi file, nessuna esclusione. Non attestazione di run remoto.
- Fixture differenziali storiche P02.4C, PERF-01, P02.5, P03.2A/B: stesse direttive effettive su entrambe le versioni (maintenance=0 e priorità storiche esplicite), proiezione della sola estensione Q02.7 oltre alle precedenti proiezioni autorizzate. Nessuna rimozione di campi operativi. Asserzione sui territori abbandonati conserva il divieto di inventare vecchi consuntivi e ammette solo il nuovo record di usura. Test `test_costruzione_due_percorsi.py`: asserzioni di migrazione delle preferenze implicite adeguate a Q02.8, mantenendo controllo sullo stato fisico, marker e priorità esplicite delle nuove opere. I nuovi test confrontano anche politiche 1/1 attive, non soltanto il vecchio default.

## Verifiche effettivamente svolte

| Controllo | Esito |
|---|---|
| Build strict e verifica byte-identica | PASS, 283 parti manifest, 3.742.869 byte, SHA-256 `fd439b936ff3d5c19c21b6d803995f39e6b6b4e2b7f99fb589de0cb69dff4739` |
| Integrità, audit dipendenze (11 script validati), pipeline build e motori | PASS |
| P03.3 VM | 28/28 PASS; due replay completi P03.2B a pari direttive effettive, albe 12–16 |
| P03.2A VM | 29/29 PASS |
| P03.2B VM | 38/38 PASS |
| P02.4C VM | 16/16 PASS |
| P02.5 VM | 26/26 PASS |
| PERF-01 breve | 5/5 PASS; replay integrale non eseguito |
| Browser P03.3 | BLOCCATO all'apertura: Chromium 144, `ERR_BLOCKED_BY_ADMINISTRATOR` su localhost e file locale. Nessuna asserzione browser eseguita. |
| TEST-01 statico | PASS sulla lista dell'archivio e dei nuovi file; nessun errore di inventario o sintassi Python; impronte aggiornate, nessun run GitHub |
| GitHub cumulativa, L4 39/39 | NON ESEGUITE; nessuna pubblicazione |

Fixture M10: 359/360/360/360 righe alle albe 359/360/361/818, rispettivamente 42.994/43.114/43.116/43.222 byte del registro protectionStock con sole righe di usura sintetiche. Non rappresenta il costo effettivo di una partita naturale. Il nuovo test VM non sostituisce M01–M12 completi: DEV reale, copertura di tutte le ricette e coorti, rioccupazione reale, IndexedDB/retry browser, differenziale browser e misurazione prestazionale completa rimangono da verificare. I test browser predisposti non sono stati collaudati per l'impedimento ambientale.

## Limiti e gate

Il connettore GitHub consente lettura del ramo, ma l'ambiente di compilazione non può risolvere github.com (git ls-remote fallito). Nessuna scrittura GitHub. Pubblicazione atomica sul solo ramo candidato possibile mediante pacchetto di modifiche su clone locale verificato; prima della certificazione occorre eseguire integralmente i gate, correggere eventuali esiti negativi e completare le coperture mancanti. Non aumentare timeout, non escludere test. Main e distribuzioni ufficiali invariati; P03.4/P03.5 non avviate; Codex non utilizzato.
