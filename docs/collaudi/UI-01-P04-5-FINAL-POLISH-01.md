# UI-01 P04.5 — FINAL-POLISH-01 + FIX-02

3 dicembre 2026 · base `aa16d72fe92ae55a0295ce248f897e6a9493e353`, ramo `candidate/ui-01`. Implementate le rifiniture approvate PA/AL/MA/LA/PR/LO. Candidata non certificata per collaudo manuale; nessun [cert-full], merge, monitoraggio Actions o P04.6.

## FIX-02 — confronto storico del sale

Il test `test_evaporazione_sale.cjs` confronta integralmente il segmento di 188 successivo a expeditionPhaseText, riconciliando trasformazioni storiche esatte già autorizzate. La nuova P04.5 instrada showExpeditions verso ResourceView mantenendo la guardia della decisione di spedizione.

Aggiunta **una sola sostituzione esatta e univoca**:

- Prima: `function showExpeditions(){`
- Dopo: `function showExpeditions(){if(S.pending?.kind==='expedition'&&!ui.pendingConsultation){modalEvent();return;}return ResourceView.show('logistics');`

Il test verifica esattamente una presenza del testo precedente e poi confronta **l’intero segmento restante**, senza escludere nuove funzioni, frammenti o motori. Il confronto integrale PASS dimostra che non esistono altre divergenze non riconciliate nel segmento. Le trasformazioni/esclusioni storiche preesistenti non sono ampliate. Nessuna modifica alle meccaniche del sale. Ricognizione dei comparatori analoghi e dei contratti P01.5B direttamente interessati, senza audit generale o L4.

## Rifiniture approvate

| ID | Intervento |
|---|---|
| PA.01–03 | Tre indicatori correnti uniformi e sezione «Le risorse e le attività del nostro popolo» con sei schede cliccabili, icone condivise, quantità/stati effettivi e brevi descrizioni; nessun dato dimostrativo. |
| PA.04–05 | Confronto territoriale espandibile solo con più campi; difficoltà effettive di razioni e lavoro restano fuori dal confronto e immediatamente visibili. |
| AL.01–03 | Indicatori, sementi e sezioni tematiche consultabili subito: composizione, conservazione, protezione, cambiamenti delle provviste. Etichette naturali «Cibo in riserva», «Cibo fuori riserva», «Spazio disponibile al riparo», «Distribuzione delle scorte nei depositi», «Entrate, consumi e perdite». |
| AL.04 | Grafici per categorie/provenienza con quantità, percentuali e legenda. Lotti validati anche rispetto al totale corrente; rilevazioni parziali esplicite e denominatori significativi. Nessuna ricostruzione delle composizioni mancanti. |
| AL.05–07 | Cibo e foraggio protetti/esposti distinti graficamente; capacità attuale separata dalla distribuzione precedente al deterioramento. Algoritmo/contabilità negli approfondimenti; stati del reader tradotti in italiano. Politiche, Alimentazione, Infrastrutture e rilascio riserve fuori dai dettagli contabili. Riserva, sementi e protezione non trattate come partizioni disgiunte. |
| MA.01–03 | Schede materiali in griglia responsiva, con icone, nome, quantità e unità visibili, distribuzione territoriale espandibile indipendente. |
| MA.04–06 | Contabilità comuni/animali in approfondimento; impieghi sotto «Risorse utilizzate nell’ultima alba». Tipologie conosciute a zero e risorse avanzate autorizzate preservate; collegamenti pertinenti e nessun doppio conteggio. |
| LA.01–03 | Tre indicatori preservati. Barra «Utilizzo delle forze disponibili» con svolto/non utilizzato, quantità e percentuali solo con copertura completa e basi coerenti. La distribuzione delle attività è nella tabella: nessuna barra colorata senza spiegazioni. |
| LA.04–06 | Stati naturali da confronto non arrotondato di previsto/svolto: previsto svolto, parziale, non svolto, non previsto, lavoro aggiuntivo o basi non confrontabili; impedimento solo da attestazione del reader. Nessuna equivalenza con opere completate. Piano comune, interruzioni e basi negli approfondimenti; quantità originali conservate. |
| LA.07 | Collegamenti alle direttive delle attività pertinenti e conosciute al posto del solo accesso Raccolta. Nessuna modifica alle direttive o al lavoro storico. |
| LA.08 | Misura browser a 1280×720 della navigazione iniziale e, separatamente, del corpo scrollato: intestazione e X restano separati dal contenuto. Nessuna sovrapposizione applicativa riprodotta, quindi nessuna modifica al layout condiviso o DEV. La prima misura del test era successiva al clic su un approfondimento con autoscroll; corretta la fase di misura, non introdotta una correzione CSS speculativa. |
| PR.01–03 | Indicatori Cibo procurato, Legname raccolto e Materiali procurati dell’ultima alba. Fonti alimentari e raccolto successivo conteggiati una volta; trasformazioni escluse. Se un apporto manca il riepilogo è dichiarato parziale, mai completo arbitrariamente. Cibo/materiali affiancati e grafico alimentare per fonte autorizzata. |
| PR.04–07 | Risultati realizzati in riepiloghi e approfondimenti, sintesi di zeri solo con evidenza completa, testi naturali dei trattamenti. Costruzioni, manutenzione, conversioni e smontaggi raggruppati senza confondere lotti, capacità, progresso, lavoro e risorse. |
| PR.08 | Argilla/pietra note a zero visibili anche nelle scorte: le guardie canoniche ClayEngine/StoneEngine integrano la lettura corrente, che ometteva gli extra zero. Stesse guardie nella produzione e nei costi costruttivi zero; risorse ignote non anticipate. Nessuna modifica ai motori. |
| LO.01–02 | Quattro indicatori di gruppi e persone, tipologie distinte e filtri orizzontali compatti. Ritorno identificato non duplicato rispetto a esploratore attivo/decisione pendente, anche dopo separazione degli oggetti come nel JSON. |
| LO.03–04 | Stato vuoto con icona e testo naturale; «tutte le persone nei campi» solo con censimento completo, zero viaggiatori e assenza di code/decisioni di ritorno. Assenza globale, filtro senza risultati e dati incompleti distinti. Schede compatte per gruppi attivi. |
| LO.05–07 | Cronaca, mappa, approfondimenti e attrezzature preservati. Eliminata l’attribuzione delle notizie generiche di un territorio al viaggio: link solo con expeditionId corrispondente; giornale canonico dell’esplorazione invariato. Carico consegnato omesso, portatori di ritorno ancora contati; nessun messaggio di carico consegnato per esploratori in coda. Filtro e contesto ripristinati con Indietro. |

## File modificati e invarianti

- `ModularizzazioneFase5/src/gioco/runtime/188c-communityview.jsfrag`: soli renderer ResourceView, aggregazioni pure, classificazione visiva del lavoro e memoria transitoria dei filtri.
- `ModularizzazioneFase5/src/gioco/001-part.htmlfrag`: CSS circoscritto alle viste P04.5: schede, colonne, legende e filtri. Nessuna regola DEV o intestazione condivisa modificata.
- Test storico del sale, fixture VM P01.5B e due suite P04.2–5 estese; sole quattro impronte TEST-01 aggiornate, nessun workflow cambiato. La fixture comprende esplicitamente le nuove dipendenze/formatter, senza fallback nel prodotto.
- Manifest candidato, HTML autonomo nuovo, stato progetto e questo rapporto.

Nessuna modifica a motori, formule, coefficienti, soglie, RNG, persistenza o registri. R1 e i 99 eventi preservati. Manifest ufficiale e HTML precedenti invariati. Nessun nuovo limite di stoccaggio, scarto automatico, indice o progresso inventato.

## Test effettivamente eseguiti

| Suite/controllo | Esito |
|---|---|
| `test_evaporazione_sale.cjs` | **PASS**: sei gruppi reali (metodi/climi/durate/costi/revisione, errori, scoperta, produzione, lavoro e catalogo) più confronto storico integrale riconciliato con una sostituzione esatta P04.5. |
| `test_ui01_p01_5b_overview.cjs` | **10/10 PASS**: fixture coerente, riserve, accessi, viaggio, esclusione scorte disabitate, purezza, navigazione ed escaping. Aggiornate solo etichette/dependenze intenzionalmente cambiate. |
| `test_ui01_p01_5b_browser.py` | **105/105 PASS**, quattro viewport preesistenti, zero page errors. Suite invariata, impronta non modificata. |
| `test_ui01_p04_2_view.cjs` | **169/169 PASS**: 151 precedenti e 18 nuovi gruppi. Aggregazioni con raccolto successivo senza duplicare 9000 unità trasformate; copertura mancante/vuota distinta; stati non arrotondati, lavoro extra e basi non confrontabili; guardie materiali, zero noto/ignoto; conteggi e code di ritorno, identità dopo clone JSON, notizie con provenienza; purezza live/RNG e metamorfismo ordinario/tecnico. |
| `test_ui01_p04_2_smoke.py` | **141/141 PASS**, 128 precedenti e 13 pertinenti alle rifiniture. Clic effettivi, sei schede, sezioni alimentari aperte, griglia materiali tre/due colonne desktop/tablet, LA.08, gruppi attivi e filtri, cronaca canonica/Indietro, carico consegnato e ritorno. Zero errori JavaScript. Differenziale completo live/raw/RNG contro P04.4 certificata, tre albe ordinarie per versione, reload/riapertura IndexedDB e filtro trasversale preservati. |
| Build strict-release/check, integrità, sintassi | **PASS**, 285 parti attive, 11 script sintatticamente validi; payload canonico iniziale identico byte per byte, 99 eventi. |
| TEST-01 | **PASS**: nessun drift, errore di scansione/sintassi o comando non risolto; quattro sole impronte/evidenze aggiornate, test già nella cumulativa. Nessuna esclusione, click forzato o aumento timeout. |

Gli ultimi controlli di copertura vuota e identità/costi zero sono verifiche VM mirate dopo lo smoke; non è stata ripetuta una batteria browser invariata. Le asserzioni di vecchie etichette o del riepilogo materiale nel summary sono adeguate alla presentazione approvata; i valori 50/20/30 e 8 unità restano verificati. Il vecchio controllo testuale «non nuova produzione» è inoltre rafforzato dal confronto quantitativo che esclude il cibo trasformato dai nuovi apporti.

Comandi: `node ModularizzazioneFase5/tools/test_evaporazione_sale.cjs`; `node ModularizzazioneFase5/tools/test_ui01_p01_5b_overview.cjs`; `python ModularizzazioneFase5/tools/test_ui01_p01_5b_browser.py`; `node ModularizzazioneFase5/tools/test_ui01_p04_2_view.cjs`; `python ModularizzazioneFase5/tools/test_ui01_p04_2_smoke.py`; `python ModularizzazioneFase5/tools/build.py --strict-release --check`; `python ModularizzazioneFase5/tools/test_integrita.py`; `python docs/collaudi/analizza-registro.py --out <cartella-temporanea>`.

## Filtro territoriale e limiti

La matrice di [P04.5](UI-01-P04-5.md) resta applicabile: indicatori, nuove carte e grafici derivano esclusivamente dai campi abitati; le serie globali delle scorte non filtrabili rimangono omesse. Metamorfismo con quantità disabitate differenti in entrambe le viste, laboratorio e diagnosi Progetti preservati; rioccupazione senza perdita verificata. Nessuna lettura di scorte abbandonate per ottenere i nuovi totali.

Le lacune del modello restano esplicite: flussi non dichiarati bilanci chiusi, raccolti successivi non documentati non inventati, cause del lavoro non autorizzate non dedotte, distinta comune di provviste/carico e ritorno senza provviste separate, sola ultima lavorazione termica ove manca un registro giornaliero completo. I conteggi seguono i gruppi realmente registrati e le identità disponibili; non vengono ricostruiti identificativi mancanti.

Nessuna anomalia bloccante nei controlli mirati. Collaudo visivo manuale e certificazione P04.5 pendenti; nessuna L4 locale, campagna lunga, batteria grafica estesa o monitoraggio GitHub Actions. Nessun P04.6, STOCCAGGIO-01 o PERF-02 avviato.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_UI01_P04_5_FINAL_POLISH_01_CANDIDATO.html`: **3906405 byte**, SHA-256 **`bd34083dbfeaa3b7b086fc0581f0aa754e8113c2e6cd7d326866bdf7ceaeeb21`**.

P04.5 precedente preservata: 3894286 byte, SHA-256 `33ca749245acff1291ccd1df9ddf1aa2a9246ef9416b0d5d414ef7f23aa9f6ed`. Pubblicazione sul solo ramo candidato senza [cert-full]; main invariato.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_UI01_P04_5_FINAL_POLISH_01_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_UI01_P04_5_FINAL_POLISH_01_CANDIDATO.html)
