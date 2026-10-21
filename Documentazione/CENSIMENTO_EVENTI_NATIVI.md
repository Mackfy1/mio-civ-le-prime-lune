# Censimento dei contratti nativi — Atlante Studio

Rilevazione dalla fonte `Modularizzazione/src/atlante/dati/unifiedCatalogData.json` sulla branch candidata.

- Totale: **43** contratti
- Modificabili nell'editor (proprietà compatibili con validatore): **38**
- Esclusi per decisione progettuale: **5** (Origini e Tutorial)

## Contratti editabili

| ID | Tipologia | Titolo editoriale |
|---|---|---|
| `prima-voce` | social | La Prima Voce |
| `primo-patto` | social | Il Primo Patto |
| `uno-molti` | social | L’Uno e i Molti |
| `predatore-caccia` | predator | Un pericolo durante la caccia |
| `sped-sentiero` | expedition | Il cammino si fa difficile |
| `un-animale-nei-dintorni` | chronicle | Un animale nei dintorni |
| `la-vita-segue-il-suo-corso` | chronicle | {{originale}} |
| `prelievo-scorte-spedizione` | chronicle | {{originale}} |
| `rimedi-insufficienti` | signal | {{originale}} |
| `morale-fragile` | signal | {{originale}} |
| `spedizione-richiede-attenzione` | signal | {{originale}} |
| `avvicinarsi-dell-inverno-v1-42` | signal | {{originale}} |
| `fame-cibo-disponibile-ma-protetto` | signal | {{originale}} |
| `sped-acqua` | expedition | {{originale}} |
| `sped-orientamento` | expedition | {{originale}} |
| `sped-fauna` | expedition | {{originale}} |
| `peso-riforma` | social | Il Peso delle Tradizioni |
| `sped-isolamento` | expedition | {{originale}} |
| `predatore-campo` | predator | {{originale}} |
| `predatore-raccolta` | predator | {{originale}} |
| `memoria-scorte` | social | {{originale}} |
| `oltre-visibile` | social | {{originale}} |
| `primo-boccone` | social | {{originale}} |
| `confini` | social | {{originale}} |
| `via-forza` | social | {{originale}} |
| `peso-scelta` | social | {{originale}} |
| `criteri-guide` | social | {{originale}} |
| `campo-abbandonato` | return | {{originale}} |
| `condizioni-avverse` | exp-auto | {{originale}} |
| `tracce-nel-territorio` | exp-auto | {{originale}} |
| `materiali-superficiali-osservati` | exp-auto | {{originale}} |
| `resoconto-spedizione` | report | {{originale}} |
| `la-fame-si-avvicina` | signal-multi | {{originale}} |
| `il-cambio-di-stagione` | season | {{originale}} |
| `situazioni-correnti-v1-41` | signals-common | {{originale}} |
| `arrivi-ritorni-trasferimenti` | migration-chronicle | {{originale}} |
| `prede-non-trovate` | hunt-warning | {{originale}} |
| `prede-tornate` | hunt-return | {{originale}} |

## Esclusioni

| ID | Tipologia |
|---|---|
| `origine-esploratori` | origin |
| `origine-mandrie` | origin |
| `origine-nuove-terre` | origin |
| `origine-oltre-orizzonte` | origin |
| `tutorial-lavoro` | tutorial |

## Limiti dichiarati

L'editor consente testi, etichette e descrizioni delle scelte, varianti narrative e i parametri specifici ammessi dal validatore originale. `activation` e `resolution` sono contratti di chiamata del motore nativo: rimangono vincolati. Non sono equivalenti a condizioni o azioni JSON liberamente riscrivibili. Per trasformarli in eventi programmabili universali occorre un adattatore del proprietario nativo, con test su salvataggio ed effetti, senza esecuzioni duplicate.
