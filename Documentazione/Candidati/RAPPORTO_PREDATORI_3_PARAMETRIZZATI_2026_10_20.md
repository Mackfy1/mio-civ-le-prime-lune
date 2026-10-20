# Parametrizzazione schede predatori — candidata

Data: 20 ottobre 2026. Base: candidata 11 sociali con catalogo canonico.

## Schede
- `predatore-campo` (3 scelte)
- `predatore-caccia` (3 scelte)
- `predatore-raccolta` (3 scelte)

## Parametro operativo
`predatorRiskPercent` da 0 a 200, default 100. Già implementato nelle baseline: Atlante mostra campo numerico, UnifiedCatalogRules44 valida identità/valore, PredatorIncidentEngine.resolve moltiplica le probabilità nativa di ferite e morte dopo il calcolo della scelta e conserva le interruzioni di lavoro. Nessuna alterazione dei pesi di comparsa degli incontri. I dati JSON non eseguono codice.

## Collaudi nuovi su Chromium
- Per tutte e 3 le schede, `predatorRiskPercent=0`: nessuna ferita o morte con tiro deterministico zero, conseguenze lavorative presenti, popolazione invariata.
- `predatorRiskPercent=201`: validatore rifiuta per ognuna.
- Con identico tiro 0.05 sul confronto 0% vs 200%, evento campo: il rischio elevato genera un esito dannoso, lo zero non danneggia.
- Atlante: apertura ciascuna scheda, modifica 70 / 135 / 190, salvataggio di ogni impostazione in localStorage.

**CI PASS**: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39488988776.

## Limiti
Non è stato eseguito un ciclo reale di spawn naturale su tutte le regioni, né testate tutte le scelte per ogni gradazione di rischio, salvataggi autentici storici o tutti i parametri dell'intera famiglia fauna. Nessuna nuova modifica ai motori era necessaria: questi test confermano la parametrizzazione già presente. La candidata non è una promozione ufficiale.

## Prossima famiglia
5 schede di spedizione: `sped-sentiero`, `sped-acqua`, `sped-orientamento`, `sped-fauna`, `sped-isolamento`; il contratto esistente `expeditionExtraDelay` richiede verifica end-to-end.
