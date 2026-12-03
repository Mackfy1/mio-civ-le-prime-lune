# P04.2 — FINAL-POLISH-01

Candidata locale non certificata; base GitHub cde9f70a1324b4e5d4b841c21364797684456d4a. Derivata dalla candidata P04.2 locale SHA-256 3ca0813c259961cba85413d7f6166f0e97e63636b1ff2bc877ace3041b57e7f0, verificata con build strict-release prima delle modifiche.

## Intervento
- Riduzione di margini, padding, altezza schede e spaziatura dei dettagli; indicatori chiari conservati.
- Bisogni: contenitori distinti per Sostentamento, Protezione e condizioni di vita, Cura della persona quando pertinente; titoli su fascia più contrastata, separatori interni e dettagli più compatti.
- Pulsanti Panoramica/Bisogni affiancati e compatti; simboli di espansione coerenti. CSS limitato a P04.2. Nessuna variazione delle espressioni dei dati, fonti, condizioni, formule, route o ID dei dettagli. Nessuna modifica alle altre schermate.

## Evidenze
- Build 285 frammenti, strict-release --check PASS; HTML 3826194 byte; SHA-256 `5795df0e08ecafb5bf1adfdb4eea4de00118a0107bc33ff5549458e2d23d1672`.
- test_ui01_p04_2_view.cjs: 12/12 PASS, incluso differenziale su tre albe native.
- test_ui01_p01_5b_overview.cjs: 6/6 PASS, test invariato rispetto alla candidata P04.2 precedente.
- Non eseguiti: collaudo visivo/browser, SAVE-01 reale, cumulativa e L4. Il browser era bloccato nell'intervento precedente; non è stata tentata una nuova prova in questa rifinitura. Verificare densità, gerarchia e leggibilità manualmente.
- Nessuna pubblicazione GitHub, nessun cambiamento a main; certificazione P04 pendente. Resto dei limiti del rapporto P04.2 locale invariato.
