# P05.3 FINAL-POLISH-01 — checkpoint grafico e STOP

13 dicembre 2026. Accettazione manuale funzionale del Sistema degli Avvisi **definitivamente acquisita per ratifica del giocatore** sul candidato `3773a611796a442024e08eb418a99aeaaff74707`. Le certificazioni, riserve, evidenze automatiche e approvazioni precedenti sono preservate. La nuova rifinitura grafica NON è qualificata: STOP nel micro-collaudo.

## Perimetro effettivamente modificato

Soli `001-part.htmlfrag` (CSS aggiuntivo confinato a `#feed`/componenti Avvisi) e `167b-alertepisodes.jsfrag` (solo markup()). Riuso di palette `--ui-*`, tipografia `--font`/`--display` e classi `btn-outline`/`btn-main`. Nessun redesign o CSS di altre schermate.

La prova statica `preservation.json` verifica che tutti i metodi, handler e codice fuori da markup() siano byte-identici alla base: adattatori, soglie, classificazione, calcolo dei contatori, lifecycle, riconoscimento, router, SAVE-01 e notifiche. Il CSS precedente è prefisso integro; nessun selettore del toast modificato. La modifica di markup riguarda soltanto la struttura visiva, non i valori calcolati.

| ID | Rifinitura presente nei sorgenti | Evidenza acquisita |
|---|---|---|
| UX01 | Filtri con classi canoniche, sfondo/bordo/tipografia gestionali | PASS 1366×800 e 1280×720 |
| UX02 | Quattro filtri uguali su griglia 2×2, altezza 36 px | PASS alle due risoluzioni raggiunte |
| UX03 | Selezionato con bordo/fondo/inset distinto dal focus-visible | PASS 1366×800; stato selezionato PASS 1280×720, focus successivo non raggiunto |
| UX04 | Simboli distinti e accenti per attenzione/criticità/grave | PASS alle due risoluzioni raggiunte |
| UX05 | Contatori secondari con contrasto esplicito, non opacizzati | PASS alle due risoluzioni raggiunte |
| UX06 | Apri i dettagli tematizzato btn-outline | Presente, PASS 1366×800; FAIL compattezza a 1280×720 |
| UX07 | Prendi visione tematizzato btn-main | Presente, PASS 1366×800; FAIL allineamento con l'altra azione a 1280×720 |
| UX08 | Gravità, territorio e consultazione in elementi separati | PASS alle due risoluzioni raggiunte |
| UX09 | Azioni su griglia compatta | PASS 1366×800, FAIL 1280×720 |
| UX10 | Data di prima osservazione distinta e leggibile | PASS alle due risoluzioni raggiunte |
| UX11 | Titolo serif 16 px sopra descrizione 12 px | PASS 1366×800; verifica successiva 1280 non raggiunta |
| UX12 | Testi/simboli oltre alla sola distinzione cromatica | PASS alle due risoluzioni raggiunte |

## Collaudo realmente eseguito

Un unico processo Chromium/Playwright nell'ambiente WSL2 già qualificato, usando HTML autonomi file://. Confronto con l'HTML approvato `MioCiv_UI01_P05_3_FIX01_CANDIDATO.html`, SHA-256 `d41eb082e9ce7cf150991d60c7336b6bcb3a64a49d2cb79d58febcf64bf25328`, preservato.

Fixture grafica sintetica, riuso dell'inizializzatore della suite esistente e dei motori canonici per alimentazione, morale e ferite; inizializzazione dei metadati con il riconciliatore reale. Nessuna nuova alba o partita naturale: alba 260 invariata nelle misurazioni raccolte. Non sono fatti autentici della comunità del giocatore.

**12 controlli PASS prima del FAIL; zero pageerror osservati.** Controlli positivi a 1366×800 includono filtri, colori/simboli, contrasto contatori/data, intestazione, azioni, gerarchia, assenza di overflow, identità semantica dei dati/contatori/lifecycle/route rispetto alla base, clic su elemento annidato e focus da tastiera. La prova finale di purezza completa per la candidata non è stata raggiunta; non dichiarata PASS. Purezza UI/raw/alba del solo confronto baseline verificata nel banco.

Screenshot disponibili: prima a 1366×800, 1280×720 e 1024×768; dopo a 1366×800. Misure della candidata 1280×720 conservate prima dell'asserzione, ma screenshot successivo non raggiunto. Candidata tablet non eseguita dopo il FAIL. Nessuna ripetizione del collaudo funzionale già approvato.

## Nuovo FAIL circoscritto

A 1280×720 il pulsante Apri i dettagli va su due righe:

- Apri i dettagli: larghezza 107,422 px, altezza **41,5 px**, y=689,063.
- Prendi visione: larghezza 106,375 px, altezza **32 px**, y=693,813.
- Riga azioni: 219,797×41,5 px; disallineamento superiore 4,75 px.

L'oracolo del nuovo test richiede altezza 32–40 px e allineamento superiore entro 1 px: fallisce UX06/07/09. Sono criteri grafici del banco, non soglie della simulazione. La differenza di altezza e allineamento è osservata indipendentemente dal limite di 40 px. Non è stato indebolito l'oracolo, modificato il CSS o rieseguito il caso dopo il FAIL.

**STOP applicato.** Nessun errore applicativo funzionale dimostrato; resta una rifinitura grafica da completare sulla riga azioni. Nessuna correzione preventiva o retry automatico. Restano da verificare la candidata 1280 restante e tablet, purezza finale e i gate conclusivi strict-release/integrità/sintassi/TEST-01, arrestati come passi dipendenti. Nessuna nuova regressione cumulativa, campagna B3, hosted o push.

## HTML e identità

Nome da aprire: **MioCiv_UI01_P05_3_FINAL_POLISH_01_CANDIDATO.html**.

Percorso completo: `C:\Users\Mackfy\.codex\worktrees\p052-chiusura-p053-a\mio-civ-le-prime-lune\ModularizzazioneFase5\dist\MioCiv_UI01_P05_3_FINAL_POLISH_01_CANDIDATO.html`.

**4.048.078 byte**, SHA-256 `09cf9c6d6f0f8b539605831580117e7bb6d5fbbdd376149d3cf9e8c8add80dc3`, 287 frammenti. Una sola compilazione nuova; HTML completo Gioco + Atlante presente, ma non qualificato per l'accettazione finale. Stato candidato nei due manifest aggiornato senza toccare la release ufficiale. La suite grafica è registrata con esito checkpoint-fail e senza esclusione adattiva.

## HANDOVER LITE

Il pacchetto unico include HTML, screenshot acquisiti, risultati/misure grezze, log integrale, prova di preservazione, diff, bundle locale e istruzioni essenziali. Commit/tree nel CHECKPOINT.json e HANDOVER.md del pacchetto. Ramo locale `local/p053-b-d`; nessuna pubblicazione. Base approvata 3773a611 e archivi precedenti preservati e referenziati senza duplicarli. Ripresa: risolvere la sola disposizione delle azioni alla larghezza effettiva del pannello, preservando tutte le dodici rifiniture e la funzionalità ratificata; poi soltanto le verifiche interessate/residue e i gate mancanti, se autorizzato. Main invariato; P05.4–6/Fase 6 e F6/H01 restano sospese. POL01–08 permanenti.
