# P05.2-B2.3 — SIMPLIFICATION-01

7 dicembre 2026. Revisione approvata dal giocatore. Base `1483f73fd08c93cd2f5a9aae8d9055e5ea76c407`, B2.2 certificata, operativa invariata. L'unica eccezione permanente *territoriale* è la fondazione iniziale della civiltà; sociali/tecnologie già approvate non cambiano. Fondazione campo, abbandono e rioccupazione sono sempre tematici, anche con attestazioni positive. Trasporti e movimenti ordinari restano tematici. Esiti spedizione con conoscenza nuova realmente comunicata rimangono recenti. Non introdurre continuità storica, campo everInhabited, migrazione di dati, nuovi tracker, hook movimenti o scritture. I registri canonici, report, osservazioni e motori non sono modificati. La scelta vale prospetticamente; record validi storici non sono cancellati o riclassificati.

## Intervento
- memory-classifier.cjs: guardia esplicita settlement-thematic dopo attestazione/delivery/stage; eliminate entrambe le promozioni (senza eventId e con alias travel). Nessun cambiamento alle altre politiche. movementOutcome rimane adattatore puro storico non collegato al runtime, test di causalità mantenuti, nessun produttore nuovo.
- Classifier: 24 combinazioni (3 kind x 4 ID/alias x 2 rilevanze), invarianti, esito spedizione recente e negativo, fondazione civiltà e social/tech precedenti.
- Residual: stesse prove causali e negative, solo esito atteso delle quattro transizioni positive riallineato tematico.
- Store B1: sostituita la sorgente sintetica di record permanenti con buste di acquisizione tecnologia whitelist, identità sintetiche distinte esclusivamente per stress store; invariati cap 220, retention, conflitti, immutabilità, territorio storico, retry e reload. Nuovi test: vecchio record territoriale valido preservato su load/migration/restore/play, anche dopo alba 1000; tre nuove transizioni ignorate. Nessuna modifica memory-store.
- Dist separato SIMPLIFICATION-01; manifest aggiorna il solo output in staging, hash e byte ricomposti dalla CI prima del gate. Dist B2.2 immutato. Workflow esistente pubblica solo dopo gate mirato, poi cumulativa sullo SHA effettivo. Nessuna modifica ai motori, SAVE-01, dispatcher, coorti, NutritionCohorts, precedenze alimentari, report o UI.

## Matrice rivista (attese)
| ID | Accettazione |
|---|---|
| S01 | 24 combinazioni territoriali sempre tematiche, nessuna reference memoria |
| S02 | Adattatori movimento reali e negativi invariati, nessuna promozione fondazione/abbandono/rioccupazione |
| S03 | Fondazione civiltà fondamentale, whitelist tecnologica e sociali invariati |
| S04 | Esito spedizione attestato recente; assenza contesto tematica |
| S05 | Archivio storico valido preservato senza riclassificazione; nuovi movimenti ignorati |
| S06 | B1 179/180/181, cap 180, 220 fondamentali, storico, conflitti, transazione invariati |
| S07 | B2.1 13/13, B2.2 84/84, NR.04 48/48 e 96 invocazioni; regressione cumulativa sul dist misurato |
| T01–04 | Futuro lotto A, nessuna memoria anticipata o ripetuta; nuove conoscenze realmente comunicate |
| T05–10 | Nessuna memoria da fondazione campo, abbandono, rioccupazione o trasloco; preservare movimenti, report e coorti; solo eventuale sapere differito da attestare nel lotto B |
| T11–14 | Storico, DEV, no spoiler, SAVE-01, differenziale, retention e regressioni invariati |

## Roadmap
A: ritorni ordinari; B: ritorni particolari e sapere differito (conservativo se provenienza insufficiente); C: riallineamento classificatore anticipato da questo intervento; D: regressione integrata e certificazione. Nessuna autorizzazione implicita a modificare i produttori. L4 full complessivo resta D di P05.2. Gate da acquisire, non certificazione anticipata. Ramo operativo e main protetti fino a PASS e decisione di consolidamento.

## Consolidamento — 7 dicembre 2026
Autorizzato dal giocatore. Workflow [47929234174](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47929234174) SUCCESS, assemble 147012867699 17/17, cumulative 147015034496 44/44 sullo SHA pubblicato `12febf382d2fc97e6f64d59800659084ee09436b`. HTML 286 parti, 3.990.353 byte, SHA256 f5612476ba289da8796811c3b9c532a6c735b101a53a3dfcf522244cb1605ff9. S01–S07 PASS: 24/24 classificazione territoriale; 7 casi causali residual; 99 catalogo/11 whitelist; zero nuove memorie territoriali, record storico conservato per quattro origini e dopo alba 1000; B1 220 fondamentali sintetici, 180 recenti, rollback/retry/reload; B2.1 13/13, B2.2 84/84, NR.04 48/48 e 96/96, FINAL ALIGN PASS; P04 184 VM/157 browser, TEST-01 zero drift/scansione/comandi irrisolti. 17 negativi storici attesi. [Evidenze](UI-01-P05-2-B2-3-SIMPLIFICATION-EVIDENZE.json). Node20 avviso non bloccante. Solo consolidamento documentale, fast-forward su candidate/ui-01; main invariato. B2.3-A autorizzata, non certificata; nessuna prova di integrazione spedizioni implicita.
