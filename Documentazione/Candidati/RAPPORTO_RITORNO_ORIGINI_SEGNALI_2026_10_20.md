# Blocco ritorno, origini e segnali — 20 ottobre 2026

## Intervento sulla candidata
Branch `candidata/ritorno-origini-segnali-20261020`, discendente di sociali, predatori e spedizioni. Non cambia i due HTML né il comportamento nativo, poiché i parametri qui verificati sono gia' presenti nei sorgenti.

## Verifiche completate
- `campo-abbandonato`: editor Atlante di `returnSurvival.minimumPercent` (0–100), test del valore personalizzato 62, validazione Gioco e rifiuto 101.
- Otto segnali/soglie: `prede-non-trovate`, `morale-fragile`, `spedizione-richiede-attenzione`, `avvicinarsi-dell-inverno-v1-42`, `la-fame-si-avvicina`, `condizioni-avverse`, `tracce-nel-territorio`, `materiali-superficiali-osservati`. L'Atlante consente una soglia distinta per ciascuno, il Gioco importa e rifiuta una soglia illegale.
- Quattro origini: `origine-esploratori`, `origine-mandrie`, `origine-nuove-terre`, `origine-oltre-orizzonte`. Catalogo canonico, schema, modalità nativa e collegamento all'editor presenti. **Solo la presentazione narrativa è modificabile**: non attribuire nuove meccaniche alle schede origine.
- Test automatici Node/build/Chromium precedenti conservati.
- GitHub Actions PASS sul commit 3b9f553: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39490870156 .

## Limiti e scelte di design
Non è stato dimostrato il comportamento dinamico di `returnSurvival` durante un ricongiungimento reale, né l'effetto empirico di ciascuna soglia durante l'avanzamento dei giorni. Non sono stati testati salvataggi storici reali.
Per le quattro origini non esistono parametri meccanici autorizzati oltre ai testi. Aggiungere coefficienti di popolazione, fauna, migrazione o conoscenza richiederebbe definire nuovi contratti, non semplice parametrizzazione. **Non inventare effetti non previsti.**

## Stato
`main` invariato. PR #6 in bozza. Blocco verificato sul contratto editor/validatore, NON certificato end-to-end. La prossima fase dovrebbe auditare il comportamento di ritorno e i trigger di soglia con fixture di gioco reali, preservando gli effetti esistenti.
