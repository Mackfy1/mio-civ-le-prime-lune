# UI-01 P04.4 — FINAL-POLISH-01

3 dicembre 2026 · base `740a2ff26b3451539ed9d707e6b179ec8744da24`, ramo `candidate/ui-01`. Implementate le 24 rifiniture approvate. Candidata non certificata per il collaudo manuale; nessun [cert-full], merge, monitoraggio Actions o P04.5.

## Le 24 rifiniture

| ID | Intervento |
|---|---|
| DE.01 | Indicatori demografici direttamente nella schermata, senza contenitore «Gli abitanti e i viaggiatori». |
| DE.02 | Nota di copertura omessa solo per residenti completamente censiti senza viaggiatori; conservata nei casi parziali/con viaggiatori. Avvisi sui ritorni pendenti preservati. |
| DE.03 | Mancanza di fatti demografici esplicitata con «Non ci sono ancora informazioni sulle nascite e sui decessi dell'ultima alba». Nessuno zero inventato. |
| DE.04 | Totali effettivi di donne/uomini nelle intestazioni delle colonne; «osservati» quando il campione dei residenti è parziale. Piramide e sei fasce invariate. |
| MO.01 | Indicatore «Spirito del popolo», descrittore canonico adattato al maschile solo nel rendering; soglie e moraleText invariati. |
| MO.02 | Stato globale attuale affiancato ai trend regionali dell’ultima alba, con nomi dei campi, icone condivise e colori distinti. Missing resta missing; nessun trend globale o descrittore locale inventato. |
| MO.03 | Sezioni positive/negative compatte e affiancate dove possibile, con bordi e fondi sobri distinti. |
| MO.04 | Eliminati i due cartellini ripetuti «Contributo favorevole/sfavorevole»; conservati fattori effettivi e territorio. |
| MO.05 | Link compatti accanto alla voce, denominati Alimentazione, Scorte alimentari, Protezione e ripari, Lavoro del campo o Salute secondo la destinazione reale. |
| AB.01 | Griglia di tre colonne, due sotto 760 px di contenitore e una sotto 480 px; schede compatte con spazio per contenuti espansi. |
| AB.02 | Nove pittogrammi monocromatici nel catalogo condiviso ManagementIcons; icone decorative con attributi di accessibilità canonici. |
| AB.03 | Descrizioni naturali e concise delle pratiche, senza livelli o soglie inventate. |
| AB.04 | Applicazioni conosciute visibili direttamente nella scheda, filtrate con gli stessi criteri canonici di conoscenza già usati. Nessuna attività non sbloccata anticipata dalle descrizioni. |
| AB.05 | Approfondimenti individuali indipendenti e link compatti alle attività; Manualità unica, esperienza locale e numeri tecnici preservati. |
| CL.01 | «Potenziale lavorativo». |
| CL.02 | «Capacità lavorativa attuale». |
| CL.03 | «Capacità disponibile / potenziale», con unità e fase corrente. |
| CL.04 | «Capacità lavorativa nell’ultima alba». |
| CL.05 | «Potenziale lavorativo dell’ultima alba». |
| CL.06 | «Capacità disponibile nell’ultima alba». |
| CL.07 | Rimosse le due spiegazioni generali; unità fisiche attuali e quantità operative dell’ultima alba rimangono nelle voci pertinenti. Fattore numerico del morale ancora soltanto tecnico. |
| CL.08 | «Nessuna limitazione fisica rilevata» solo se tutti i cinque campi diagnostici sono finiti/non negativi, nutrizione e capacità fisica coincidono esattamente con la base sana e perdita sanitaria è zero. Nessun confronto tra valori arrotondati; privazioni/ferite effettive preservate. |
| NA.01 | Nove etichette brevi approvate nella navigazione; titoli completi delle schermate invariati. |
| NA.02 | Navigazione, territorio e data affiancati quando entrano; avvolgimento ordinato e senza sovrapposizioni su tablet. |

## File e perimetro

- `ModularizzazioneFase5/src/gioco/runtime/188c-communityview.jsfrag`: soli renderer, microcopy, descrittore grammaticale, note da dati già forniti e link contestuali.
- `ModularizzazioneFase5/src/gioco/runtime/174-livestockacquisitiond.jsfrag`: aggiunte al catalogo condiviso delle icone per abilità e trend; nessun comando modificato.
- `ModularizzazioneFase5/src/gioco/001-part.htmlfrag`: CSS circoscritto alle viste della Comunità.
- Due test P04.2–4 esistenti estesi, due voci TEST-01 aggiornate, manifest candidato, nuovo HTML, stato progetto e questo rapporto. Nessun workflow modificato: le suite estese sono già nella cumulativa.

Motori, formule, coefficienti, soglie, RNG, backend e formato di persistenza, registri e catalogo canonico invariati. Nessuna simulazione implementata o meccanica aggiunta. Precedenti HTML preservati. Nessuna modifica al layout DEV.

## Test effettivamente eseguiti

- **116/116 gruppi VM PASS**: 98 preesistenti (adeguate solo le asserzioni di markup/testi intenzionalmente cambiati) più 18 nuovi gruppi. Copertura delle 24 rifiniture; censimento completo/parziale/con viaggiatori e totali per sesso, dati demografici mancanti, morale attuale/trend/segni separati, visibilità ordinaria/tecnica/DEV, nove abilità e applicazioni conosciute, unità e fasi del lavoro, caso di limitazione piccola nascosta dall’arrotondamento, dati incompleti e denominatore nullo. Purezza dello stato live e RNG; differenziale di tre albe regionali contro la P04.3 certificata preservato.
- **92/92 controlli Chromium PASS**: 77 preesistenti più 15 geometrici/contestuali. Griglia realmente a tre colonne su desktop 1920×1080 e due su tablet 768×1000; nessun overflow nel contenitore. Navigazione/territorio/data sulla stessa riga desktop, avvolgimento senza sovrapposizione tablet; link effettivamente compatti e affiancati. Stato/trend e sezioni positive/negative realmente affiancati, bordi distinti. Espansioni indipendenti e ritorno contestuale; titoli completi, totali demografici e quantità del lavoro conservati. **Zero errori JavaScript**. Purezza live/raw/RNG e differenziale completo su tre albe ordinarie, reload IndexedDB e riapertura contro P04.3 rimangono PASS, senza nuove campagne.
- **Build canonica strict-release/check e integrità PASS**, 285 parti attive da manifest invariate.
- **Sintassi PASS**, 11 script shell/Gioco/Atlante. Payload canonico iniziale identico byte per byte alla base: **99 eventi**.
- **TEST-01 PASS**: analizzatore senza drift, errori di scansione/sintassi o comandi non risolti; aggiornate soltanto impronte/evidenze dei due test modificati. Nessuna esclusione, asserzione rimossa o timeout aumentato.

Durante la preparazione dei nuovi test geometrici, 820 px lasciavano 773 px al contenitore: correttamente ancora tre colonne. La prova del breakpoint a due colonne è stata eseguita a 768 px. Corretto inoltre un refuso nella nuova espressione geometrica del test. Nessun difetto applicativo mascherato, nessun controllo preesistente ridotto.

Comandi: `node ModularizzazioneFase5/tools/test_ui01_p04_2_view.cjs`; `python ModularizzazioneFase5/tools/test_ui01_p04_2_smoke.py`; `python ModularizzazioneFase5/tools/build.py --strict-release --check`; `python ModularizzazioneFase5/tools/test_integrita.py`; `python docs/collaudi/analizza-registro.py --out <cartella-temporanea>`.

## Artefatto e limiti

`ModularizzazioneFase5/dist/MioCiv_UI01_P04_4_FINAL_POLISH_01_CANDIDATO.html`: **3876913 byte**, SHA-256 **`34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5`**.

P04.4 precedente preservata: 3870056 byte, SHA-256 `4920c5a131fae0debcbb757b1dfb9b6fa6d43eb9f2f727606cccd676319b53e1`. Manifest ufficiale e main invariati.

Nessuna anomalia bloccante rilevata nei controlli mirati. Collaudo visivo manuale del giocatore pendente; nessuna L4 locale, campagna lunga, batteria grafica estesa o certificazione P04.4 dichiarata. GitHub Actions non monitorate. Restano le lacune informative già documentate in P04.4: nessun livello qualitativo delle abilità o trend globale inventato; quantità tecniche soggette ai reader originali. Nessun P04.5 o sviluppo successivo avviato.

## Approvazione definitiva e avvio del gate — 3 dicembre 2026

Il giocatore approva definitivamente FINAL-POLISH-01 e richiede la certificazione integrale P04.4. Le quattro schermate Demografia e popolazione, Spirito del gruppo, Abilità e Capacità lavorativa, con la navigazione comune abbreviata, sono state mostrate in chat e accettate nel perimetro visivo delle 24 rifiniture; non attestazione manuale di ogni scenario possibile. Nessuna ulteriore rifinitura richiesta. I dati mancanti di nascite, decessi e spostamenti non diventano zero in assenza di evidenza; eventuale rappresentazione narrativa del progresso delle abilità resta separata e non autorizzata come nuova meccanica.

Cumulativa sul runtime `9c26bd6d266fb999e42991c3dd208e20e6382b29` [47167419995](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47167419995), job 144471218559, SUCCESS; log 116/116 VM, 92/92 Chromium e build strict con hash approvato. L4 precedente skipped, non PASS. Per attivare entrambi i gate sullo stesso nuovo commit si usa [cert-full] e si aggiorna soltanto il campo release_status del manifest Fase 5 e la documentazione: output, hash, byte, parti, sorgenti, test, registro TEST-01 e workflow identici. Nessuna nuova build locale; la CI verifica riproducibilità e integrità. Certificazione e consolidamento pendenti fino ai risultati effettivi. Nessun merge in main o avvio P04.5.
