# UI-01 P03.4 — FINAL-POLISH-01 FIX-01

2 dicembre 2026 · candidata locale, non certificata. Pubblicazione subordinata a **PUBBLICA**; cumulativa UI-01 e L4 39/39 sul nuovo commit ancora da eseguire dopo l’autorizzazione. Nessun merge, main invariato, P03.5 non avviata.

## Base e perimetro

- Base documentale verificata e acquisita in fast-forward: `02cf5f35126ead338fa2069f1526b053e8f1174b`.
- Riferimento differenziale: runtime `497bc7137c19e5fcce8c3d55e9f50beb2e140d5d`, HTML preservato con SHA-256 `d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8`.
- Ramo esclusivo `candidate/ui-01`; main remoto protetto `7bd8abf65f88648c9b97aefebe170268668eb05d`.
- Consultati istruzioni, stato, architettura, roadmap, manifest, specifiche UI-01/piano/FINAL-POLISH-01/FIX-01 e rapporto precedente. Nessun nuovo audit generale.
- Soli sorgenti di prodotto modificati: `188b-infrastructureview.jsfrag` e CSS `001-part.htmlfrag`. Nessun motore, producer, Q01/Q02, direttiva, salvataggio, catalogo, RNG o chiamata del tick modificato.

## Mappatura delle rifiniture

| ID | Implementazione e prova |
|---|---|
| FIX.01 | «Posti»/«posti disponibili», rapporto «posti per abitanti». Nessun «posti interi» nei contenuti ordinari delle cinque aree, comprese espansioni e label accessibili. Difetto locale e impossibilità di sommare frazioni fra territori conservati. |
| FIX.02 | Strutture permanenti/presenti, capacità originaria, possibilità di riparazione e ostacoli alle riparazioni. Zero osservato del fabbisogno esplicitamente interamente coperto; quantità positive mantengono l’unità equivalente quando necessaria. Usura naturale solo con `cause: natural_wear`; causa ignota resta neutra. |
| FIX.03 | Spiegazioni del difetto locale e delle barre nella Vista tecnica; tabella tecnica con capacità interne, nominali e danni esatti. Distinzione permanente/temporaneo, capacità/occupazione/protezione mantenuta. Nessun nuovo controllo di modalità. |
| FIX.04 | Formatter condiviso a due decimali, senza zeri superflui. Precisione adattiva per piccoli valori e quantità comparative che altrimenti sembrerebbero uguali. Progresso incompleto e percentuali non diventano 100%; valori esatti nel tecnico. Backend invariato. |
| FIX.05 | Rimosse attribuzione certa, note numeriche ordinarie e ripetizioni della preview. Mantenuti copertura parziale, dati mancanti, fase e ambito della verifica. Danno e perdita di capacità non confusi con integrità fisica. |
| FIX.06 | Nuove costruzioni, conversioni e riparazioni esplicitamente separate anche in Panoramica. «Nessuna» solo con categoria osservata e vuota; categoria assente resta dato non registrato. Riparazioni: «Capacità recuperata», senza doppio enunciato. Usura con fase incompleta dichiarata parziale. |
| FIX.07 | Scheda compatta «Come si costruisce»: capacità per struttura, lavoro, materiali effettivi. Icona della famiglia, ⚒ del lavoro e ▣ delle scorte, già canoniche, accompagnate da label; nessun nuovo repertorio iconografico. Ricette contestuali e modificatori originali, lavoro efficace/operativo distinti quando differenti. Esempi 4/2/2/2 non codificati. |
| FIX.08 | Differenza locale in evidenza: +5 posti disponibili, 12 posti mancanti, oppure posti sufficienti a parità. Rapporto e barra preservati; percentuale secondaria. Surplus di un territorio non compensa deficit di un altro e non determina protezione delle persone. |
| FIX.09 | Fino a cinque etichette delle albe reali del dominio, adattate ai domini brevi. Una sola etichetta per una sola alba. Palette, serie, legende, lacune, fasi, tabella e retention 360 intatte. |
| FIX.10 | Applicato il principio UX-01 già consolidato nei documenti della base. Nessuna riscrittura globale delle altre macrosezioni. |

## File e artefatti

- `ModularizzazioneFase5/src/gioco/runtime/188b-infrastructureview.jsfrag`: `PresentationNumbers.fraction/distinct`, testi e composizione delle cinque aree, `flows`, `maintenance`, `recipeCard`, `graph`, Vista tecnica. Proiezioni di stato e formule di aggregazione conservate.
- `ModularizzazioneFase5/src/gioco/001-part.htmlfrag`: solo scheda costi e gerarchia della disponibilità territoriale. Struttura generale, palette, densità, navigazione e pulsante Indietro preservati.
- Estesi `test_ui01_p03_4_view.cjs` e `test_ui01_p03_4_browser.py`; riferimento fissato a FINAL-POLISH-01 con hash verificato. Conservati FP01–FP11 e tutte le asserzioni operative. Adeguate soltanto le attese testuali interessate: rapporto 41/40, nota della preview e deficit territoriale. Controllo non abitativo rafforzato all’assenza di «posti».
- `docs/collaudi/registro-test.json`: aggiornate esclusivamente le due impronte e le relative evidenze statiche; nessuna selezione/esclusione attivata, nessun workflow, gate o timeout modificato.
- Nuovo HTML, manifest, questo rapporto, [evidenza strutturata](UI-01-P03-4-FINAL-POLISH-01-FIX-01-LOCALE.json) e cinque screenshot. Artefatti precedenti conservati.

HTML autonomo: `ModularizzazioneFase5/dist/MioCiv_UI01_P03_4_FINAL_POLISH_01_FIX_01_CANDIDATO.html`.

- **3.800.494 byte** (incremento 3.654 rispetto al riferimento).
- **SHA-256 `15d5dd5b8355ee073dd6f5ecaea478d78f287ff7098d3cfbc0c207322bd994e8`**.
- Compilatore canonico e lista manifest invariati: la base corrente contiene **284 parti attive** (non le 282 citate nelle istruzioni storiche). Nessuna aggiunta o rimozione di parti.
- Identità della release ufficiale e manifest principale preservati; solo manifest della candidata aggiornato.

## Test effettivamente eseguiti

| Controllo | Esito locale |
|---|---|
| P03.4 VM estesa | **43 gruppi PASS**; inclusi originali 26 e nuovi casi FIX, costi regionali non fissi, zero vs missing, perdita piccola e precisione tecnica |
| P03.4 Chromium esteso | **118 controlli PASS**, zero page errors; originali 94 preservati, 24 controlli aggiuntivi |
| P01.5B | **6 VM / 77 Chromium PASS** |
| P03.3 | **28 VM / 15 Chromium PASS** |
| Contratti dei motori reali | **PASS**; motori non modificati |
| Integrazione quattro motori | **29 asserzioni PASS** |
| Build strict-release/check e integrità | **PASS**, byte e hash manifest corrispondenti |
| Audit sintassi | **11 script validati**, nessun errore |
| Pipeline di build | **PASS**, inclusa modifica in copia e verifica dei contratti; nessun sorgente operativo modificato dalla prova |
| TEST-01 | Inventario/evidenze senza drift strutturale, comandi irrisolti o errori di sintassi; self-test inventario **PASS**, pianificazione **22 asserzioni PASS**; impronte dei due test aggiornate |

Comandi riproducibili dal repository: `node ModularizzazioneFase5/tools/test_ui01_p03_4_view.cjs`, `python ModularizzazioneFase5/tools/test_ui01_p03_4_browser.py`, coppie P01.5B/P03.3 omonime, `test_contratti_motori.cjs`, `test_integrazione_quattro_motori.cjs`, `build.py --strict-release --check`, `test_integrita.py`, `audit_dipendenze.py`, `test_build_pipeline.py`, `docs/collaudi/analizza-registro.py` e relativi self-test. Dipendenze Chromium già disponibili; nessuna nuova dipendenza del prodotto.

Durante lo sviluppo due errori nelle nuove fixture/letture del test sono stati corretti senza cambiare asserzioni: un registro `{}` non è un’osservazione valida (ora i recorder canonici lo creano da stato assente); le etichette SVG richiedono `textContent`, non `innerText`. I controlli completi finali indicati sopra sono PASS. Nessun timeout aumentato, click forzato o campo escluso.

## Differenziale integrale

- Stesso stato iniziale completo e stessa sequenza RNG, riferimento verificato tramite SHA.
- **Cinque passi di lavoro VM** con confronto completo dopo ogni passo, nessuna proiezione/esclusione.
- Consultazione delle cinque schermate e preview esplicita sul riferimento e sulla candidata con clic reali. **Tre albe ordinarie per versione** mediante `tickAsync()`.
- Parità di tutti i campi live, JSON persistito e **stringa raw letterale IndexedDB** a ogni checkpoint.
- Raw finale **527.340 byte per entrambi**, delta **0**. RNG: stato **8.325.565**, **2 estrazioni** per entrambi.
- Reload IndexedDB e chiusura/riapertura della pagina nella stessa sessione browser con confronto completo. Ripresa della consultazione, decisione pendente e guardie della progressione PASS.
- Payload `canonicalInitialProject` identico byte per byte, **99 eventi** invariati.
- Nessuna nuova chiamata nel tick. Venti render della Panoramica non richiamano la fattibilità; una richiesta esplicita la chiama una volta. Stato preservato.

## Evidenze grafiche e misure indicative

Screenshot Chromium 1920×1080 ispezionati; rappresentano fixture controllate, non campagne naturali:

- [Panoramica](evidenze/ui01-p034-final-polish-01-fix-01/UX1-panoramica.png).
- [Costi contestuali](evidenze/ui01-p034-final-polish-01-fix-01/FIX07-costi.png).
- [Riparazione, usura e dati mancanti](evidenze/ui01-p034-final-polish-01-fix-01/FIX04-risultati.png).
- [Disponibilità e carenza locali](evidenze/ui01-p034-final-polish-01-fix-01/FIX08-disponibilita.png).
- [Assi temporali, serie e lacuna](evidenze/ui01-p034-final-polish-01-fix-01/FIX09-asse-temporale.png).

Geometria/navigazione originali verificate a 1280×720, 1366×768, 1920×1080, 2560×1440, 3840×2160 e 3440×1440, con titolo lungo, scroll, tastiera e ritorno. Assi intermedi non sovrapposti anche a 1280/1920/3840, dominio breve, singola alba e 360 albe; lacuna a 180 preservata nelle serie. Nessun nuovo selettore temporale.

Misure locali indicative: 20 Panoramiche **51,2 ms**; storico fixture 360 campioni **64,337 ms**, **56.398 byte** HTML, due grafici, stato intatto. Tre tick riferimento **93,77 / 72,05 / 70,31 ms**, candidata **93,41 / 77,43 / 68,28 ms**. Campione breve, nessuna certificazione statistica di prestazioni; PERF-02 non avviato.

## Limiti e prossimi passi

La valutazione visiva del giocatore delle dieci rifiniture e degli zoom reali interessati resta **pendente**. Il precedente manuale è storico e non viene esteso automaticamente alla nuova candidata. I test su più territori, costi, usura, osservazioni e dominio storico lungo sono fixture controllate. Nessuna nuova campagna naturale, verifica backup/file:// o riavvio del processo browser: backend e motori non modificati, riapertura provata a livello pagina nella medesima sessione Chromium.

Non dichiarare P03.4 certificata nel complesso. Dopo autorizzazione esplicita pubblicare sul solo `candidate/ui-01` con titolo `UI-01 P03.4 FINAL-POLISH-01 FIX-01: linguaggio naturale e rifiniture NUM-01 [cert-full]`; verificare cumulativa e L4 **39/39** del nuovo commit, riportando run ID e tentativi. I PASS remoti del riferimento non certificano FIX-01. Nessun merge o P03.5.
