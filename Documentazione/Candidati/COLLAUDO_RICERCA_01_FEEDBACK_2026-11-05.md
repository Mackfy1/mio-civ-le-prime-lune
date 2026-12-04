# RICERCA-01 — Certificazione della candidata feedback

Base verificata del ramo `candidate/ricerca01-feedback-conservazione-20261105`, commit `a01a05d`. La compilazione iniziale non corrispondeva al manifest preesistente. La nuova candidata è `ModularizzazioneFase5/dist/MioCiv_RICERCA01_FEEDBACK_CONSERVAZIONE_CANDIDATO_2026-11-05.html`, Gioco e Atlante unificati, 282 frammenti, 3.214.031 byte, SHA-256 `66b74fc35750b1a6474146a2db158a4385fa85d7e9462dcba7337e7b32bf066b`.

## Controlli della matrice e correzione narrativa

Gli otto metodi accettano tutte le sette categorie alimentari come campioni. I contratti verificano 224 combinazioni con i quattro profili ambientali, con 59 esiti utili, 92 parziali e 73 scarsi. In clima freddo i quattro metodi di asciugatura non danno esito utile. Carne e pesce al focolare rimangono provabili anche al freddo. La selezione mantiene vincoli sulle quantità, riserve e stato fresco, senza escludere una categoria o un campione di bassa qualità.

Il nuovo banco Chromium verifica 112 avvii del motore su copie della fixture, con qualità 20 e 100 per ciascuna coppia metodo-categoria. Verifica campione effettivo, consumo singolo e spese di legna, fibre e materiali. Tutti i campioni con qualità 20 producono la previsione scarsa, congelata dal motore all'avvio.

È stato rilevato un disallineamento dei testi. Le modifiche agli indizi erano nel frammento storico `atlasData`, mentre il catalogo canonico unificato conservava i testi precedenti. Le 16 varianti parziali e scarse dell'evento di esame usano ora gli indizi contestuali del feedback anche nel progetto canonico e nel catalogo incorporato dell'Atlante. ID, condizioni e scelte delle varianti sono preservati. Il confronto con la base conferma 91 ID invariati e una sola scheda canonica modificata, esclusivamente nei testi. L'interpolazione è verificata su esiti parziali e scarsi nel browser e sui 224 indizi nei contratti.

## Catene consecutive nel browser

Il banco `test_feedback_conservazione.py` usa il mondo Excel ordinario con una dotazione iniziale esplicitamente controllata, 40 persone, scorte reali introdotte tramite FoodLotEngine, legna, fibre e materiali. Poi usa il pulsante delle albe, i popup e i selettori del Gioco. Tutti i 91 eventi rimangono installati. Meteo, durata, osservazioni, risultati e attivazioni seguono i motori originali. Questa prova certifica l'integrazione con fixture iniziale, senza certificare una partita naturale.

| Tecnica | Prove concluse | Prove utili | Evento di scoperta e acquisizione |
| --- | --- | --- | --- |
| Essiccazione | 13, 20, 27, 34, 41 | 20 e 41, aria su radici e tuberi | Alba 42 |
| Affumicatura | 68 e 75 | Entrambe, focolare su carne | Alba 76 |
| Fermentazione | 102, 109, 116 | 102 su radici e tuberi e 116 su semi e cereali, in contenitore | Alba 117 |

L'osservazione del deterioramento apre la prima possibilità di prova all'alba 6. Dopo ogni seconda prova utile, la decisione ordinaria di esame viene risolta senza iniziare un'altra prova. Alla successiva opportunità, l'evento `conservazione-consolidamento-*` presenta una scoperta con la sola presa visione. La tecnologia è già acquisita all'apertura della notifica. La presa visione non addebita risorse, non modifica i risultati e non applica nuovamente la scoperta. Ledger con una sola occorrenza, nessuna scelta di consolidamento e nessun annuncio duplicato degli ID storici `scoperta-*`.

Dopo la prima e la seconda acquisizione sono riprese le prove per le tecniche restanti. Dopo la terza non riparte l'evento iniziale. Backup completo esportato, importato e riaperto durante la prima prova, dopo ogni scoperta e con tutte le tecniche acquisite. Il confronto include risorse, lotti, esperimenti, conoscenze, giorno di scoperta e ledger.

## Automazione e limiti

Le prove browser hanno mostrato timeout nella ricezione HTTP locale della candidata. La diagnostica ha rilevato il documento ancora in parsing, con la coda della shell assente e senza errori JavaScript. Nei due banchi controllati Playwright consegna i byte integrali dell'HTML tramite route.fulfill all'origine HTTP locale. I test attendono l'inizializzazione effettiva di Gioco e Atlante e riaprono i dati nello stesso contesto Chromium, conservando il localStorage nativo. Il test nativo mantiene il server HTTP reale e blocca le richieste esterne non necessarie. Tutte le asserzioni di stato rimangono. Il controllo a 390 px conserva la dimensione della pagina durante la riapertura.

Il banco arido PR91-BATCH-11 ha acquisito essiccazione e affumicatura ma non ha completato la fermentazione entro 240 albe, con condizioni asciutte coerenti con esiti parziali. Il banco Excel completo sopra descritto verifica la terza catena in condizioni meteorologiche effettive adatte. Il fallimento del banco arido non è classificato come difetto del motore.

Il recupero di vecchi salvataggi è fuori da questa certificazione. Non sono stati modificati formule, probabilità o motori alimentari per agevolare gli esiti. La candidata rimane da revisionare prima di qualsiasi promozione.

## Comandi riproducibili

- `python ModularizzazioneFase5/tools/build.py --strict-release --check`
- `python ModularizzazioneFase5/tools/test_integrita.py`
- `python ModularizzazioneFase5/tools/test_build_pipeline.py`
- `python ModularizzazioneFase5/tools/audit_dipendenze.py`
- `node ModularizzazioneFase5/tools/test_contratti_motori.cjs`
- `node ModularizzazioneFase5/tools/test_integrazione_quattro_motori.cjs`
- `python ModularizzazioneFase5/tools/test_browser_nativo.py`
- `python ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py`
- `python ModularizzazioneFase5/tools/test_feedback_conservazione.py`

I comandi Chromium richiedono Playwright e il relativo browser. La suite di feedback è stata aggiunta anche al workflow Fase 5.

## Esiti disponibili alla consegna della build

Superati build strict, integrità, pipeline locale, audit JavaScript, contratti dei motori e 27 asserzioni di integrazione. Chromium nativo ha superato 18 controlli. Il nuovo banco ha completato le tre scoperte nello stesso mondo, 112 avvii in copia, indizi effettivamente renderizzati e persistenza dopo ogni acquisizione.

## Verifica conclusiva

Anche la suite cumulativa Chromium `test_cronologia_sintetica_dev.py` è terminata con successo in locale, con il catalogo completo dei 91 eventi. Sono quindi superati tutti i comandi elencati sopra; le prove controllate non costituiscono una certificazione di progressione naturale senza dotazione iniziale predisposta.

Il commit di codice, build e test verificato è `8afc58838b6fcdd0ce5d065ee15b5c5a0bccd8c0`. Il workflow GitHub `verifica-fase5-modulare.yml`, esecuzione [42018330308](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/42018330308), è concluso con esito **success**: superati anche il banco cumulativo e il nuovo collaudo delle tre scoperte consecutive. Questo aggiornamento conclusivo modifica soltanto il rapporto, senza variazioni ai sorgenti o all'HTML verificato.

---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA01_FEEDBACK_CONSERVAZIONE_CANDIDATO_2026-11-05.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA01_FEEDBACK_CONSERVAZIONE_CANDIDATO_2026-11-05.html)
