# Mio Civ · B14B/8 — matrice dei 43 eventi storici (audit sul codice candidato)

**Data:** 20 ottobre 2026. **Candidate esaminate:** Gioco v1.62.83, Atlante v5.46. **Nessuna promozione ufficiale.**

## Metodo e interpretazione

L'elenco è quello del registro storico `INVENTARIO_43_EVENTI_ORIGINALI_v4_6_CANDIDATO.md`. Per ogni ID è stata verificata la presenza letterale in entrambi gli HTML, confrontata l'appartenenza alle schede `native-presentation` dei cataloghi JSON incorporati, e rilevata la presenza di campi meccanici specifici nel record del Gioco. I riferimenti testuali possono includere un adapter e NON dimostrano, da soli, che tutte le conseguenze siano configurabili.

**Risultato:** 43 ID storici individuati; 17 con scheda incorporata nel catalogo del Gioco e 17 in quello dell'Atlante; 26 restano fuori dal catalogo incorporato. 0 discrepanze nella presenza delle schede tra i due cataloghi. La presenza nel registro di slot o nel sorgente NON significa che il catalogo corrente sia 43/43.

## Matrice di copertura

| # | ID storico | Famiglia | Scelte | Gioco | Atlante | Parametri specifici nel record | Attivazione ed effetto |
|---:|---|---|---:|---|---|---|---|
| 1 | `memoria-scorte` | social | 4 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 2 | `prima-voce` | social | 4 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 3 | `oltre-visibile` | social | 4 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 4 | `primo-patto` | social | 6 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 5 | `primo-boccone` | social | 4 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 6 | `uno-molti` | social | 4 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 7 | `confini` | social | 4 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 8 | `via-forza` | social | 4 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 9 | `peso-scelta` | social | 4 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 10 | `peso-riforma` | social | 4 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 11 | `predatore-campo` | predator | 3 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 12 | `predatore-caccia` | predator | 3 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 13 | `predatore-raccolta` | predator | 3 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 14 | `campo-abbandonato` | return | 2 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 15 | `criteri-guide` | social | 16 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 16 | `sped-sentiero` | expedition | 3 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 17 | `sped-acqua` | expedition | 3 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 18 | `sped-orientamento` | expedition | 3 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 19 | `sped-fauna` | expedition | 3 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 20 | `sped-isolamento` | expedition | 3 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 21 | `un-animale-nei-dintorni` | chronicle | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 22 | `fame-cibo-disponibile-ma-protetto` | signal | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 23 | `la-vita-segue-il-suo-corso` | chronicle | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 24 | `origine-esploratori` | origin | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 25 | `origine-mandrie` | origin | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 26 | `origine-nuove-terre` | origin | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 27 | `origine-oltre-orizzonte` | origin | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 28 | `rimedi-insufficienti` | signal | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 29 | `spedizione-richiede-attenzione` | signal | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 30 | `morale-fragile` | signal | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 31 | `tutorial-lavoro` | tutorial | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 32 | `condizioni-avverse` | exp-auto | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 33 | `tracce-nel-territorio` | exp-auto | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 34 | `materiali-superficiali-osservati` | exp-auto | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 35 | `resoconto-spedizione` | report | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 36 | `la-fame-si-avvicina` | signal-multi | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 37 | `il-cambio-di-stagione` | season | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 38 | `situazioni-correnti-v1-41` | signals-common | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 39 | `avvicinarsi-dell-inverno-v1-42` | signal | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |
| 40 | `arrivi-ritorni-trasferimenti` | migration-chronicle | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 41 | `prede-non-trovate` | hunt-warning | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 42 | `prede-tornate` | hunt-return | 0 | solo-registro/slot | solo-registro/slot | — | proprietario nativo; non configurato dal record |
| 43 | `prelievo-scorte-spedizione` | chronicle | 0 | catalogo | catalogo | — | proprietario nativo; non configurato dal record |

## Lettura architetturale

- Le scelte degli eventi sociali e delle spedizioni sono già eseguite dai motori proprietari: il catalogo non deve inventare chiamate arbitrarie.
- Le schede con 0 scelte sono per lo più segnali, cronache, report e avvisi, che devono rimanere azioni dei motori e non diventare nuove decisioni schedulate.
- I 17 record incorporati non corrispondono a 17 famiglie meccanicamente configurabili: molti personalizzano solo presentazione/varianti. La colonna «Parametri» separa le eccezioni strutturate.
- Il JSON del catalogo incorporato nel Gioco indica ancora schema 3.4, mentre la funzione `UnifiedCatalogRules44` valida lo schema 3.5 e Atlante incorpora 3.5; l'audit non presume che il file statico JSON da solo equivalga alla normalizzazione runtime.
- Verifica di ID e campi **statica**: non dichiara prova funzionale di 43 produttori né che ogni parametro presentato in Atlante produca effetti operativi per tutti i contesti.

## Lavoro cumulativo successivo

1. Integrare le famiglie non catalogate per priorità: prima eventi decisionali ancora a slot (sociali/predatori/spedizioni); poi segnali e cronache solo presentazionali.
2. Individuare e collaudare singolarmente i contratti nativi prima di aggiungere proprietà meccaniche, senza schemi ad hoc eseguibili.
3. Automatizzare confronto fra matrice storica, schede pubblicate, adapter ed eventi erogati durante partite campione.
4. Approfondire salvataggi legacy con `r.local` incompleto, documentati nel precedente B14B/8.

**Riferimenti:** `Test/Candidati/COLLAUDO_B14B_8.cjs`, Actions Chromium 47/47 https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39423295932 .
