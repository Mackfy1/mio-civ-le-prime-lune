# UI-01 P04.3 — FINAL-POLISH-02

3 dicembre 2026 · base `b309daa04889ad32e41a0a2e1af4c167f02b2c30`, ramo `candidate/ui-01`. Candidata non certificata per approvazione manuale del giocatore. Nessun [cert-full], merge, monitoraggio Actions o P04.4.

## Le 13 rifiniture

| ID | Intervento |
|---|---|
| AL.07 | «Il fabbisogno alimentare è stato soddisfatto nell’ultima alba» per il campo soltanto quando il reader mostra assenza di shortfall e allocated/withdrawn entrambi almeno pari a required. Una razione volontariamente ridotta soddisfatta non basta. Nessuna deduzione sulle scorte odierne. |
| SA.06 | «Sul conteggio delle ferite» presente soltanto in Vista tecnica. |
| SA.07 | «Sulle guarigioni» presente soltanto in Vista tecnica. Dati ordinari di ferite/cure/guarigioni/perdite preservati. |
| PR.05 | Frase contestuale generale eliminata. Nei singoli indicatori posti «Attuali», abitanti «Oggi», legna «Ultima alba»; altre voci osservate conservano la propria fase. |
| PR.06 | Corretto il `width:100%` ereditato dai pulsanti tramite selettore specifico dei soli collegamenti p043-related-links: width auto, flex 0 1 auto. Affiancamento reale verificato a 1280×720; ritorno a capo disponibile su spazi stretti. |
| PR.07 | Icone canoniche distinte: casa Infrastrutture, martello Manutenzione. |
| PR.08 | «Necessità di riparo non soddisfatta nell’ultima alba», con identica quantità osservata. |
| AR.08 | Compattato il markup effettivo `label.check-row` e il select figlio, non soltanto craft-line/directive-grid: margini zero, padding ridotto, selettore alto almeno 30 px. Righe effettive visibili verificate entro 42 px. |
| AR.09 | Nelle sole regioni Artigianato conservata la priorità effettiva, rimosse due spiegazioni ripetute; legenda generale dell’ereditarietà intatta. Altre direttive invariate. |
| AR.10 | Copertura osservata / population della rilevazione di protezione, con barra canonica. Abitanti attuali separati. Test esplicito 20/40 e 50% anche quando oggi la popolazione è 10. Denominatore mancante resta ignoto. |
| AR.11 | Frase naturale di necessità non soddisfatta solo con uncovered osservato positivo, senza trasformare la copertura in persone vestite. |
| AR.12 | Quantità odierne degli indumenti nello stesso riepilogo, dal reader corrente e secondo visibilità delle tipologie; cuciti sconosciuti non esposti. Eliminate le quantità duplicate nel paragrafo regionale preesistente. |
| AR.13 | Quantità informative del riepilogo tramite PresentationNumbers e produzione effettivamente riferita all’alba corrente con formatter condiviso, senza 0,00. Mancanti/stati obsoleti non trasformati in zero. Nessuna priorità o valore operativo modificato. |

## Diagnosi e perimetro

I pulsanti ereditavano la regola base `.btn-outline {width:100%}`: il solo contenitore flex non li affiancava. I controlli delle direttive generati da internalDirectiveSelect sono label.check-row; le precedenti regole per craft-line/directive-grid non correggevano l’altezza effettiva. I nuovi override CSS raggiungono questi elementi e sono limitati ad Artigianato. Conferma, titolo/icona e collegamento contestuale già funzionanti preservati.

Grafico, legenda, palette e riconciliazione dei pasti lasciati invariati: confronto byte per byte del componente mealComposition e delle relative costanti con FINAL-POLISH-01 PASS. Nessuna variazione delle grandezze, dei motori, formule, coefficienti, priorità, RNG o persistenza. Zero, missing, parzialità e fasi mantenuti; scorte disabitate escluse anche tecnicamente. Il nuovo testo sanitario tecnico non rimuove i valori ordinari.

## File modificati

- `ModularizzazioneFase5/src/gioco/runtime/188c-communityview.jsfrag`: messaggi, visibilità tecnica, etichette, icone dei collegamenti e riepilogo degli indumenti osservati/attuali.
- `ModularizzazioneFase5/src/gioco/runtime/176-tech_pie_colors.jsfrag`: sole informazioni della direttiva Artigianato, eliminazione delle ripetizioni e formatter NUM-01; comandi e priorità invariati.
- `ModularizzazioneFase5/src/gioco/001-part.htmlfrag`: dimensioni dei due collegamenti e selettori circoscritti alle righe Artigianato. Nessun cambiamento del layout DEV o delle altre direttive.
- Due test P04.2/P04.3 esistenti estesi, due impronte/evidenze TEST-01 aggiornate, manifest candidato, nuovo HTML, stato progetto e questo rapporto. Nessuna modifica ai workflow/gate; vecchi HTML conservati.

## Controlli effettivamente eseguiti

- **64 gruppi VM PASS**: precedenti 17 P04.2 + 26 P04.3 + 11 FINAL-POLISH-01 preservati, 10 nuovi FINAL-POLISH-02. Verificati fabbisogno pieno vs razione ridotta, spiegazioni tecniche nascoste/visibili, quantità effettive conservate, denominatore osservato diverso dalla popolazione corrente e mancante, carenza reale, indumenti conosciuti/sconosciuti e zero, assenza di duplicazione e di decimali superflui.
- **54 controlli browser PASS**, zero page errors: precedenti 50 preservati più 4 controlli mirati su altezza delle righe, spiegazioni/legenda, affiancamento geometrico effettivo e icone corrette. Percorso canonico Direttive → Artigianato → regione → Protezione → Indietro confermato, territorio e dettagli conservati; dimensioni 1280×720 per il percorso mirato.
- Purezza della consultazione live/raw/RNG, confronto integrale con la P04.2 certificata sulle tre albe ordinarie per versione e dopo reload/riapertura pagina nella stessa sessione browser PASS, nessuna esclusione di campi.
- Build canonica 285 parti, `--strict-release --check` e integrità **PASS**. TEST-01: soltanto le due impronte/evidenze dei test pertinenti aggiornate, nessuna selezione/esclusione introdotta. Unica attesa preesistente aggiornata: due icone casa sostituite da casa + martello come richiesto, mantenendo verifica di entrambe.
- Payload iniziale e 99 eventi identici byte per byte; lista parti, manifest ufficiale e vecchie candidate preservati.
- Non eseguiti: L4 locale, campagne lunghe, batterie grafiche estese, monitoraggio GitHub Actions. Nessun timeout aumentato, click forzato o indebolimento di asserzioni.

Comandi: `node ModularizzazioneFase5/tools/test_ui01_p04_2_view.cjs`; `python ModularizzazioneFase5/tools/test_ui01_p04_2_smoke.py`; `python ModularizzazioneFase5/tools/build.py --strict-release --check`; `python ModularizzazioneFase5/tools/test_integrita.py`; `python docs/collaudi/analizza-registro.py`.

## Artefatto e limiti

`ModularizzazioneFase5/dist/MioCiv_UI01_P04_3_FINAL_POLISH_02_CANDIDATO.html`: **3853353 byte**, SHA-256 **`c21fa5a39b4b20a2b33641c8e7319ec4db197075d112a262a0df9acc7c10aade`**. Precedenti HTML preservati.

Nessuna anomalia bloccante emersa nei controlli mirati. Rimane il collaudo manuale finale del giocatore su leggibilità, casi reali e disposizione responsiva; non dichiarato superato. Le fixture non attestano ogni possibile condizione della simulazione o tutte le larghezze. P04.3 non certificata; certificazione integrale dopo approvazione manuale. Main preservato, nessun P04.4 o sviluppo successivo avviato.

## Approvazione definitiva e avvio del gate — 3 dicembre 2026

Il giocatore approva definitivamente FINAL-POLISH-02 e richiede la certificazione integrale P04.3. Le quattro schermate Alimentazione, Salute, Protezione e ripari e Artigianato (R2 nel territorio espanso) sono state mostrate in chat; accettazione visiva delle 35 rifiniture, non attestazione manuale di ogni scenario possibile. Cumulativa sul runtime `ef8cecef10efa5c832d748cc71843521320f83a5` [47147624495](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47147624495) SUCCESS; L4 precedente skipped, non PASS. Per attivare entrambi i gate sullo stesso nuovo commit si usa [cert-full] e si aggiorna soltanto il campo release_status del manifest Fase 5 e la documentazione: output, hash, byte, parti, sorgenti, test e workflow identici. Nessuna nuova build locale; la CI verifica riproducibilità e integrità. Certificazione e consolidamento pendenti fino ai risultati effettivi. Nessun merge in main o avvio P04.4.
