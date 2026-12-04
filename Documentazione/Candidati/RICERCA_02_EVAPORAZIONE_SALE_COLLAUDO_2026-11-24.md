# RICERCA-02 — Produzione del sale per evaporazione

## Identità e perimetro

- Base effettiva: `candidate/ricerca02-scorte-visibili`, `a6fc468ebcb6c7b5e5f08b92e7da23f7dae902f5` (ultimo commit del ramo recuperato per questo intervento).
- HTML di partenza: `MioCiv_RICERCA02_SALE_PASTI_CANDIDATO_2026-11-06.html`, 3.252.886 byte, SHA-256 `9845815571457d372553a43f352ac432f9f38a7abd2652445d805358b2769c37`.
- Ramo dedicato: `sviluppo/ricerca02-evaporazione-sale`; destinazione della PR: `candidate/ricerca02-scorte-visibili`. Nessuna modifica a `main`, al manifest ufficiale o alle distribuzioni precedenti.
- Specifica applicata: `IMPLEMENTAZIONE_RICERCA02_EVAPORAZIONE_SALE_2026-11-06.md`; collaudo limitato dal protocollo essenziale. Nessuna certificazione di release definitiva.

## Implementazione

| Area | Frammenti e responsabilità |
| --- | --- |
| Catalogo | `02-script.htmlpart`, `atlante/019-part.jsfrag`: quattro eventi riscritti conservando gli ID; vecchio annuncio `sale-nuova-pratica` conservato a probabilità zero. Totale **95 eventi**, gli altri 90 invariati. Una sola nuova conoscenza `evaporazione-sale`; `salatura` resta indipendente. |
| Motore | `086-saltevaporationengine`: fonte salmastra inesauribile anche con stock geologico zero, familiarità persistente per albe distinte, prenotazioni, prove, revisione puntuale, conferma, scoperta e lotti produttivi. |
| Lavoro e scorte | `043-workengine`, `087-civengine`: riserva iniziale su coorti effettive e consuetudini; quote economiche per la produzione, trasferimento dei lavori nelle coorti senza duplicazioni; addebiti distinti nei ledger del legname. Sale consegnato a `r.salt`. |
| Conoscenze | `055-technologyengine`: unica definizione finale, esclusa dalle sperimentazioni probabilistiche generiche. L'acquisizione avviene nell'evento canonico, senza scelta di adozione. |
| Eventi | Bridge delle condizioni Gioco/Atlante, contratti tipizzati, `134-eventschedule59`, `163-eventlab`, presa visione in `176-tech_pie_colors`: nessun bypass dello scheduler; revisione di una precisa prova e scoperta atomiche con ledger/salvataggio. |
| Interfaccia | `176-tech_pie_colors`: metodo e priorità regionali nella direttiva Estrazione, visibili dopo la scoperta presso fonti idonee; distinzione estrazione solida/evaporazione/consumo per pasti e trattamenti. `198-projectcenter`: prenotazioni, attese, risultati ed evidenze; `atlante/061-part`: collegamenti editoriali della tecnologia. |
| DEV | `196-mio_civ_save_before_restore`: avanzamento del solo calendario per prove già pagate; una prenotazione richiede un'alba ordinaria e le coorti reali. Rimossa la creazione artificiale di prove saline e del flag regionale di conoscenza. I prerequisiti avanzati non predisposti vengono dichiarati tali. **`188-metricsengine` e il Laboratorio regionale sono invariati**, verificati rispetto alla base. |

### Costi, tempi e interpretazioni operative

- Prove sole/fuoco/ombra/terra: rispettivamente **5/2/8/3 albe**, lavoro **1/2/0,8/1**; fuoco consuma **1 legna**, terra **1 argilla**. Lavoro e materiali pagati una volta, all'avvio effettivo. Una scelta prenotata non fa iniziare il tempo prima del finanziamento; riserva insufficiente ripristinata integralmente.
- Osservazione dopo cinque albe cumulative effettive; probabilità originale richiesta **15%**. Scelte successive con cooldown **5 albe dalla risoluzione**. Risultati esaminabili anche quando parziali o nulli; nessuna nuova prova prima della revisione.
- Conferma: due prove **utili, esaminate, stesso metodo sole oppure fuoco**, con giorni d'inizio distinti nella stessa regione. Nessun flag di successo scritto dal preparatore. Scoperta automatica, unica e senza produzione contestuale.
- Produzione sole: **10 albe**, lavoro **1 preparazione + 0,2 raccolta**, niente legna. Alla scadenza l'evaporazione è terminata: se manca il lavoro di raccolta il lotto rimane pronto, esplicitamente distinto dall'attesa di evaporazione. `finishDay` non cambia e non si consegna sale gratis.
- Produzione fuoco: **2 albe**, lavoro **3** e legna **0,8** interamente impegnati all'avvio. Il lotto già pagato conclude anche se la priorità viene poi disattivata; ciò impedisce di cancellare risorse impegnate. Nessun ripiego automatico sul sole.
- Resa nominale **0,60** per lotto. Poiché la specifica non prescrive coefficienti climatici numerici, il motore applica fattori espliciti: sole 1 in condizioni favorevoli, 0,15 con pioggia >5 mm, 0,55 con pioggia >0,1 mm o umidità ≥75%, 0,4 altrimenti sotto 8 °C; fuoco 0,75 con pioggia >5 mm, 0,9 al freddo, 1 altrimenti. Si applica la prima condizione soddisfatta nella sequenza indicata. Il profilo all'avvio viene conservato nel lotto/prova, come dato riproducibile: non si ricalcola retroattivamente l'esito e il meteo non modifica le durate. Ombra produce esiti parziali o nulli; terra esiti nulli, con indizi narrativi.
- Nessuna migrazione delle vecchie prove saline prive di scadenza: il collaudo riguarda nuove partite candidate, come richiesto. Non vengono convertite silenziosamente né cancellate.

## Test realmente eseguiti

| Controllo | Esito e copertura |
| --- | --- |
| Build dai 282 frammenti, check release, integrità | PASS: HTML autonomo riproducibile e manifest coerente. Identità dell'artefatto nel paragrafo finale. |
| `node tools/test_contratti_motori.cjs` | PASS: contratti esistenti dei motori e fixture STEP12/RICERCA-01. Nessuna estensione alle campagne naturali. |
| `node tools/test_evaporazione_sale.cjs` | **6 gruppi PASS**: quattro metodi × tre climi; durate/costi/revisione unici; errori atomici e familiarità; conferma stesso metodo contro metodi diversi; 100 lotti sole + 100 fuoco su fonte con stock zero; quote/coorti reali e divieti culturali; confronto catalogo e Laboratorio invariato. Sono cicli isolati del motore, non 200 lotti ottenuti in una campagna naturale. |
| `node tools/test_salatura_mirato.cjs` | PASS: matrici mirate, campioni, sale reale, due prove alimentari, riserve, persistenza, indipendenza dall'evaporazione. Adeguata esclusivamente la vecchia asserzione sull'API di evaporazione sostituita. |
| `node tools/test_sale_pasti.cjs` | PASS: consumo 0,005 per unità di cibo, interruzioni, insufficienza, giorni cumulativi, caricamento e idempotenza. |
| `python tools/test_evaporazione_integrazione.py` | **1 integrazione ridotta PASS** nell'HTML completo con Chromium headless, senza campagna UI: catalogo completo, osservazione, scelte canoniche, prenotazione e coorti, risultati, scoperta, lotto, stock, ledger, salvataggi e ripresa. Zero errori JavaScript osservati. |

Comandi riferiti alla directory `ModularizzazioneFase5`; Python richiede Playwright/Chromium già presenti. Il test di integrazione usa `compile_html()` sui sorgenti e non installa dipendenze nel gioco.

**Cronologia osservata, fixture controllata**: quattro albe sfavorevoli allo scheduler dopo la soglia; scelta al fuoco all'alba 10, pagamento 11, conclusione/revisione 13; seconda scelta 15, pagamento 16, conclusione/revisione 18; scoperta 19; lotto produttivo avviato 20, consegna 22; ricaricamento e verifica senza duplicazione 23; estrazione solida separata 24. Stock da evaporazione **0,60**; prelievo solido distinto **4,852981144806481**, riconciliato alla diminuzione del deposito. La fixture fornisce inventari reali e meteo favorevole esplicitamente sintetico; non imposta conoscenze, risultati o conferme e non modifica probabilità. Il percorso usa il dispatcher originale e l'intero catalogo installato dal progetto unificato.

## Limiti e verifiche rimaste all'utente

- Nessuna simulazione naturale lunga, campagna multipla, matrice stagionale estesa o suite Chromium cumulativa, conformemente al protocollo.
- Collaudo visivo e di usabilità demandato all'utente, soprattutto direttiva Estrazione, priorità, rinvio/ripresa e resoconti. L'integrazione automatica verifica popup e risoluzione, non layout o leggibilità.
- Vecchi salvataggi non certificati; nessuna promessa di conversione delle vecchie prove saline. La serializzazione delle nuove prove e della conoscenza è verificata.
- I coefficienti climatici iniziali sono verificati deterministicamente, ma non calibrati con campagne naturali. La preparazione DEV non inventa più gli antecedenti avanzati della catena: usare le albe e le decisioni originali.
- Nessun fallimento funzionale residuo rilevato nei controlli essenziali eseguiti. Questo non equivale a una certificazione complessiva del gioco.

## Artefatto

HTML candidato completo: `ModularizzazioneFase5/dist/MioCiv_RICERCA02_EVAPORAZIONE_SALE_CANDIDATO_2026-11-24.html`.

Dimensione e SHA-256 sono riportati in `ModularizzazioneFase5/manifest.json` e nella nota d'identità aggiunta al termine della compilazione finale. Conservate le versioni precedenti.

**Identità finale verificata:** 3268271 byte; SHA-256 `a33aa5dce51d263c0199f47689b236ec531bfa538f4dd75029b244ca060db335`.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_EVAPORAZIONE_SALE_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_EVAPORAZIONE_SALE_CANDIDATO_2026-11-24.html)
