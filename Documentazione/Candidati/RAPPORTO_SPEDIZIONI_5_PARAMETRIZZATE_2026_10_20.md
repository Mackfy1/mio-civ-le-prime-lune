# Mio Civ — Schede native di spedizione: matrice e test

Data: 20 ottobre 2026

## Base
Questa candidata deriva dalla branch delle 3 schede predatori, che include integralmente la precedente candidata delle 11 schede sociali e il catalogo canonico. Main e file ufficiali invariati.

## Schede (cinque)
- `sped-sentiero`: deviazioni, osservazioni dei percorsi, rischio attraversamento.
- `sped-acqua`: deviazioni e osservazioni dell'acqua.
- `sped-orientamento`: recupero direzione e rischio di errore.
- `sped-fauna`: animali, osservazioni, rischio di scontro.
- `sped-isolamento`: sosta alimentare, proseguimento oppure rientro.

Tutte mantengono gli ID, le scelte e le varianti di fase native. L'Atlante offre titolo, testo, etichette, descrizioni e il parametro `expeditionExtraDelay` (intero da 0 a 5, default 0), valido separatamente per ogni scheda. Il validatore condiviso di Gioco e Atlante vieta modifiche agli identificatori e ai contratti di attivazione.

## Collegamento al Gioco
`applyExpeditionEventChoice(e,p,index)`, proprietario nativo in `Modularizzazione/src/gioco/js/34-spedizioni-percorsi.js`, legge `S.unifiedCatalog.events[].expeditionExtraDelay` attraverso `sped-` + nome evento e applica il ritardo DOPO la scelta. Le osservazioni sono accodate in `e.eventObservations`; il trasferimento avviene solo tramite `commitExpeditionEventObservations`, non al momento della scelta. Nessun JSON viene eseguito come codice.

## Test browser
- Tutte e 5 le schede: valori simultanei non default, validazione con `UnifiedCatalog44.clean`, conseguenze native dell'opzione 0 e conteggio osservazioni differite.
- Tutte e 5 le schede: valore 6 rifiutato.
- Atlante: apertura dei cinque editor e salvataggio persistente dei ritardi distinti 1/2/3/4/5.
- Gioco: confronto con le stesse condizioni fra ritardo 0 e 5, variazione esatta di cinque albe, senza differenze nelle osservazioni prodotte.

CI verde: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39490025284

## Limiti
Non equivale alla simulazione di tutti i tre rami e di tutte le varianti travel/search/return, né a un vero viaggio completo fino alla riconsegna di conoscenza al campo con salvataggio legacy autentico. È un collaudo della parametrizzazione esistente, non una certificazione end-to-end globale. Il progetto non richiede qui un nuovo sottosistema prima di continuare la prossima famiglia.

## Sicurezza e versione
Modificati soltanto i test e questo rapporto: la baseline conteneva già lettore, campo editoriale e validazione delle 5 schede. Conservate le build standalone e la fonte canonica. La PR #5 rimane candidata.
