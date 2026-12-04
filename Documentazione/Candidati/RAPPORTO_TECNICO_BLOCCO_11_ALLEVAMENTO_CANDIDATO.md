# MIO CIV — Blocco 11 — Allevamento (incremento 1)
**20 ottobre 2026 — CANDIDATE NON APPROVATE.**

## Base e risultati
Gioco base v1.62.36 blob 23496c7e5c769f6c02a1f07ac739fcf9d2f05a43; Atlante base v5.26 blob 7c83fe26af41fa1aaed6e6a647932c561853033c.
Gioco candidato: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_37_Allevamento_CANDIDATO.html, blob 84ad4efbcabd979669246e3f3ea92b7d73394a6b.
Atlante candidato: Atlante/Candidati/MioCiv_Atlante_v5_27_Allevamento_CANDIDATO.html, blob f3d857a805ea0da0db28cd3e237e065a3a097eaa.
Ufficiali Gioco v1.61, Atlante v3.1, MANIFEST.json e STATO_PROGETTO.md invariati.

## Ricognizione e contratto
LivestockEngine registra nel report persistente r.civ.last.livestock le quantità contained, shepherds, forageNeed, foodProduced, births, escaped, hungerDeaths. Aggiunte sette condizioni regionali state.check, rispettivamente regione.allevamento_animali, regione.allevamento_pastori, regione.allevamento_foraggio, regione.allevamento_cibo, regione.allevamento_nascite, regione.allevamento_fughe, regione.allevamento_morti_fame.
Il reader di EventAdapter verifica r.known >= 2, lastAlba === S.day, valore numerico finito non negativo. UnifiedConditionBridge511 impone una regione abitata. I valori mancanti sono sconosciuti, non zero. Nessuna chiamata a LivestockEngine; zero nuovi effetti.

## Modifiche
Gioco: EventAdapter.readParam, regionalParams, paramTypes, UnifiedConditionBridge511.specs e titolo. Atlante: UnifiedConditionBridge511.specs, chiave locale v527 con fallback v526, titolo. Contratto miociv-unified-events/3.4 invariato. Flow chart preservato nel codice senza riscrittura.

## Test
Parsing V8: 4 blocchi Gioco e 9 Atlante, tutti PASS. Specifiche Gioco/Atlante coincidenti: 108. Test reader isolato 7/7 PASS: dati positivi, zero, dato dell'alba precedente, regione ignota, stato mancante e assenza mutazioni. Le candidate sono state pubblicate e riletti i blob.

## Limiti
Non eseguiti: browser reale, import/export da archivio storico, navigazione flow chart, collaudo in partita, salvataggi e regressione integrale. contained è il numero totale di animali della mandria alla registrazione dell'alba; non equivale alla fauna selvatica. Le nascite e il cibo prodotto sono flussi dell'alba, non stock persistenti separati. Non promuovere senza approvazione.

## Rollback
Ripristinare Gioco v1.62.36 e Atlante v5.26. Esportare prima il catalogo v5.27 perché la v5.26 non recupera automaticamente la nuova chiave.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_27_Allevamento_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_27_Allevamento_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_37_Allevamento_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_37_Allevamento_CANDIDATO.html)
