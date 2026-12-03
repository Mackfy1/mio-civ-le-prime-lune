# UI-01 P04.5 — FINAL-POLISH-02

3 dicembre 2026 · base `e62e730b8837d056b6ad2a9abe7d5a4244847902` · ramo `candidate/ui-01`.

Implementate le 23 rifiniture approvate. Candidata per collaudo manuale, non certificata; nessun `[cert-full]`, merge, monitoraggio Actions o avvio P04.6.

## Interventi

| ID | Risultato |
|---|---|
| PA.06 | Sei schede in tre colonne e due righe desktop, due colonne tablet e una su larghezze strette. Corretto il conflitto di specificità con la griglia gestionale auto-fit preesistente, mantenendo la correzione circoscritta a Risorse. |
| PA.07 | Altezza uniforme, righe per titolo, riepilogo, descrizione e collegamento; valori dai reader, dati mancanti e produzione parziale espliciti. |
| PA.08 | «Le strutture dei nostri campi». |
| AL.08 | Protezione a tutta larghezza con un campo; colonne responsive con più campi. |
| AL.09 | Indicatori della capacità attuale e della capacità osservata alla distribuzione affiancati e temporalmente distinti. |
| AL.10 | Quantità protette/esposte una sola volta nella legenda; righe esplicite mantenute quando il grafico non è significativo, inclusi zero e dati mancanti. |
| AL.11 | Cibo e foraggio compatti, riferiti a prima del deterioramento; scorte correnti e approfondimenti di allocazione preservati. |
| MA.07 | Pittogramma del legname con tronchi. |
| MA.08 | Argilla, pietra e materiali comuni con SVG locali distinti nel catalogo condiviso ManagementIcons. |
| MA.09 | Padding e intestazioni delle schede materiali ridotti, quantità e approfondimenti indipendenti mantenuti. |
| MA.10 | Contabilità dei materiali soltanto in Vista tecnica; nessuna modifica alle grandezze. |
| LA.09 | Percentuali dei grafici ResourceView arrotondate al decimale più vicino dai valori originali; nessun aggiustamento della somma a 100%. Formatter globale PresentationNumbers.percent invariato. Quantità positive troppo piccole segnalate senza falso zero. |
| LA.10 | Collegamenti a capacità e produzione separati dal gruppo «Direttive delle attività». |
| PR.09 | Tre pannelli con componenti gestionali p04-need-group, p04-group-title e p04-need-item già consolidati. |
| PR.10 | Dettaglio alimentare territoriale omesso soltanto con un campo, dati completi e raccolto successivo pari a zero; mantenuto con informazioni aggiuntive o incomplete. |
| PR.11 | Stesso arrotondamento locale dei grafici del lavoro. |
| PR.12 | Riconciliazione verificata sui valori canonici completi; nota discreta sulle quantità arrotondate, nessun intervento contabile. Limite della prova descritto sotto. |
| LO.08 | Quattro indicatori sulla stessa riga desktop, regola esclusiva della logistica e adattamento a due/una colonna. |
| LO.09 | Filtro selezionato con colori calcolati uguali alla navigazione attiva; aria-pressed, memoria del filtro e ritorno preservati. |
| CO.01 | Rimossa la dicitura ridondante dal titolo della sola direttiva Costruzione; icona condivisa del lavoro. |
| CO.02 | Righe priorità compatte come Artigianato, con selettori leggibili e controlli globali/regionali. |
| CO.03 | «Manutenzione delle strutture». |
| CO.04 | Sezioni gestionali compatte; R1, legenda ereditarietà, override, comandi e Conferma preservati. |

## PR.12 — precisione completa e limite dell'evidenza

Il totale alimentare continua a sommare gli apporti canonici originali e l'eventuale raccolto successivo una sola volta; le trasformazioni non diventano nuova produzione. La fixture usa 2,824 e 4,432: somma originale 7,256, presentata come 7,26; le componenti sono presentate come 2,82 e 4,43. La differenza di 0,01 rispetto alla somma delle etichette dipende quindi esclusivamente dagli arrotondamenti indipendenti in questo caso riproducibile.

Non è stato fornito il salvataggio del caso manuale: non si attribuiscono al caso del giocatore valori sottostanti non osservati. Nessun errore contabile riprodotto nelle fonti esaminate e nessuna quantità alterata per far coincidere le etichette. Percentuali provate anche con 82,855%, 0%, 100%, quantità positive minime e tre quote arrotondate che sommano 100,1%.

## Collaudi effettivi

| Controllo | Esito |
|---|---|
| test_ui01_p04_2_view.cjs | PASS 184 gruppi VM, inclusi 15 nuovi gruppi; zero/missing, grafici, dettaglio con raccolti aggiuntivi, purezza, arrotondamenti e R1. |
| test_ui01_p04_2_smoke.py | PASS 157 controlli Chromium, inclusi 16 nuovi; nessun errore pagina. |
| test_ui01_p01_5b_overview.cjs | PASS 10 gruppi VM; accessi canonici, filtro disabitati, riserve, navigazione e purezza. |
| test_ui01_p01_5b_browser.py | PASS 105 controlli browser. |
| test_evaporazione_sale.cjs | PASS 6 gruppi e confronto storico integrale riconciliato; FIX-02 conservata. |
| build.py --strict-release --check | PASS, 285 parti canoniche attuali. |
| test_integrita.py | PASS riproducibilità e identità release candidata. |
| Sintassi JavaScript | PASS 11 script eseguibili shell/Gioco/Atlante, mediante vm.Script. |
| Catalogo | canonicalInitialProject identico byte per byte alla candidata FINAL-POLISH-01; 99 eventi e 71 tecnologie invariati. |
| TEST-01 | PASS analizzatore e self-test, nessun drift, errore sintattico o comando irrisolto; aggiornate soltanto le due impronte delle suite P04 modificate. |

Misure browser effettive: panoramica 3×2 con altezze uguali a 1920 px, due colonne a 768 px e una a 420 px; due campi di protezione affiancati, un campo a piena larghezza; capacità attuale/osservata sulla stessa riga; quattro KPI logistici affiancati; colori CSS calcolati identici tra filtro e scheda attivi. Righe Costruzione visibili alte al massimo 42 px e selettori almeno 30 px; clic reale su dettagli e Conferma. Consultazione senza cambiamenti allo stato live, raw persistito o contatore RNG.

Conservati il metamorfismo delle risorse dei territori disabitati in vista ordinaria e tecnica, il differenziale completo live/raw/RNG contro P04.4 certificata su tre albe ordinarie deterministiche, reload IndexedDB e chiusura/riapertura. Sono verifiche mirate e fixture controllate, non campagne naturali. Nessuna asserzione rimossa, clic forzato, timeout aumentato o esclusione nuova. Il confronto integrale R1 ammette una sola sostituzione testuale aggiuntiva: la nuova intestazione della manutenzione.

## File e artefatto

Sorgenti modificati: 001-part.htmlfrag (CSS locale), 174-livestockacquisitiond.jsfrag (icone e titolo), 176-tech_pie_colors.jsfrag (sola intestazione), 188c-communityview.jsfrag (soli renderer ResourceView). Aggiornate le suite test_ui01_p04_2_view.cjs e test_ui01_p04_2_smoke.py, due impronte registro-test.json, manifest candidato, STATO_PROGETTO.md e questo rapporto.

HTML: `ModularizzazioneFase5/dist/MioCiv_UI01_P04_5_FINAL_POLISH_02_CANDIDATO.html`.

- Dimensione: **3.911.697 byte**.
- SHA-256: **068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2**.
- Manifest ufficiale e lista dei frammenti canonici invariati; manifest candidato coerente con la nuova build.
- HTML precedenti conservati, incluso FINAL-POLISH-01 (3.906.405 byte, bd34083dbfeaa3b7b086fc0581f0aa754e8113c2e6cd7d326866bdf7ceaeeb21).

Nessun motore, formula, coefficiente, soglia, RNG, persistenza, allocazione, scorta o priorità modificato. Nessun workflow modificato. Main preservato. Non eseguite L4 locale, simulazioni lunghe o batterie cumulative ulteriori; Actions non monitorate. Restano il collaudo visivo del giocatore, i gate integrali successivi e il limite specifico del caso manuale PR.12. Nessuna certificazione anticipata.

## Approvazione definitiva e avvio del gate — 3 dicembre 2026

Il giocatore approva definitivamente FINAL-POLISH-02 di P04.5 e richiede la certificazione integrale. Revisione visiva positiva delle sei schermate Risorse e attività, Scorte alimentari, Scorte materiali, Il lavoro del campo, Produzione e lavorazioni, Spedizioni e logistica. Le 23 rifiniture di FINAL-POLISH-02, a seguito delle 41 di FINAL-POLISH-01, sono accettate; nessuna ulteriore rifinitura richiesta. L'approvazione non attesta un collaudo manuale di ogni stato: le direttive costruttive aggiornate, gli approfondimenti non aperti e la logistica con gruppi attivi non figurano nelle ultime immagini; rimangono le evidenze automatiche pertinenti. PR.12: la riconciliazione deterministica conferma l'arrotondamento indipendente, ma manca il salvataggio del caso manuale per verificarne i valori sottostanti; limite non bloccante in assenza di una reale incongruenza accertata. Preservare tutte le altre lacune del rapporto e la matrice del filtro territoriale.

Cumulativa sul runtime `2c84d93e652f87fd06e0cb54a1ef4561ae577f54` [47210922829](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47210922829), job 144627777387, SUCCESS; log 184/184 VM, 157/157 Chromium P04, zero errori pagina nei controlli P04, confronto storico del sale e build strict con hash approvato. L4 precedente skipped, non PASS. Per attivare entrambi i gate sullo stesso nuovo commit si usa [cert-full] e si aggiorna soltanto il campo release_status del manifest Fase 5 e la documentazione: output, hash, byte, parti, sorgenti, test, registro TEST-01 e workflow identici. Nessuna nuova build locale; la CI verifica riproducibilità e integrità. Certificazione e consolidamento pendenti fino ai risultati effettivi. Nessun merge in main o avvio P04.6.
