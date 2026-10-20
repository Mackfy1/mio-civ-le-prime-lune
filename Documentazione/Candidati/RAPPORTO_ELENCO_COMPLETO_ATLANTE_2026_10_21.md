# Allineamento degli eventi della mappa e dell'elenco — 21 ottobre 2026

## Causa verificata
Il catalogo canonico predefinito contiene 45 definizioni: 43 `native-presentation` e 2 `registry`.
La mappa storica `atlasData.json` contiene 43 schede native, mentre `Modularizzazione/src/atlante/js/12-validatore-catalogo.js` costruiva `catalog44List` usando esclusivamente cinque `kind` hardcoded: `social`, `predator`, `expedition`, `signal`, `chronicle`.

Risultato in PR #13: **29 eventi elencati (27 nativi + 2 programmabili)**, **16 eventi nativi omessi dall'elenco**, benché presenti nel catalogo e selezionabili dalla mappa. Il valore «18» riportato nell'uso manuale non è riproducibile come totale completo dal solo codice: potrebbe riflettere ricerca, filtro, area scorrevole o dati locali; non viene attribuito senza prova a un meccanismo specifico.

## Correzione
Branch `candidata/atlante-elenco-completo-eventi-20261021`, candidata PR #14 basata su PR #13 commit `a394efe2bc9f703ece93b64a774d66f63b8724f7`.
- In `display()` i gruppi sono derivati da tutte le categorie realmente presenti nei 43 eventi nativi. Il vocabolario di etichette italiano copre i `kind` attuali e conserva il fallback per future categorie.
- Rimane separato il gruppo dei 2 eventi programmabili.
- Non è stato modificato alcun dato nel catalogo condiviso, il Gioco, le quattro origini o gli effetti.
- Rigenerato l'HTML autonomo Atlante e aggiornato `Modularizzazione/config/atlante.json` con il nuovo checksum.

## Test ripetibili, realmente eseguiti
CI [GitHub Actions 39507931995 — SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39507931995):
- Build `--check` + ricostruzione deterministica: PASS.
- Parsing script/JSON, catalogo condiviso, invarianti, regressioni statiche: PASS.
- Chromium apertura offline degli HTML: PASS.
- Chromium `atlante_elenco_completo_43_nativi_e_nuovi`: PASS. Confronta per ID e unicità tutte le voci effettivamente presenti nel DOM con i valori reali del catalogo, per le viste **Tutti (45)**, **Nativi (43)** e **Creati (2)**.
- Prova end-to-end di un nuovo evento Atlante → esportazione → Gioco → effetti → salvataggio/ricaricamento → reimportazione: PASS, 34/34.
- I precedenti controlli di «La Prima Voce» e della navigazione dall'Atlante continuano a essere eseguiti con successo.

## Limiti
Nessun test su archivi locali personalizzati dell'utente o collaudo visivo manuale sul suo computer. Non promuovere la candidata a `main` senza approvazione. Il codice precedente rimane disponibile nella PR #13 per confronto/rollback.
