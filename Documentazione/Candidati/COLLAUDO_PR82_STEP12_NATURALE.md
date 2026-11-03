# PR #82 — Collaudo naturale e regressioni STEP12

Base collaudata: `a69bb6db0eb2f71cf176953be3d0dcbc6e82a81f`. HTML candidato da manifest Fase 5, SHA-256 `24b65d11777d6cfcdfcb2633740b54e2c040a60540400fd9be1ccda4d5b40269`. Windows, Playwright 1.56.0, Chromium 141.0.7390.37, HTTP localhost e contesti isolati.

## Lettura delle due partite precedenti

Il seme era `MC-MW186KXB-1WDD5`. A priorità predefinite, all'alba 301 il campo aveva 40 abitanti, 300 albe registrate per ciascuna pratica e 38,71 unità di esperienza per pratica. Il tiro era riuscito all'alba 54. Mancava il 10% di copertura artigiana richiesto dal catalogo. Nel nuovo controllo sullo stesso seme lo stock di attrezzi scende da circa 3,97 all'alba 12 a 3,42 all'alba 288, con 40 abitanti. Il motore applica usura e la produzione dipende da fabbisogno, priorità, materiali, legna e lavoro. La precedenza della ricetta da sola non garantisce reintegro sufficiente.

Nella seconda partita storica la priorità 4 alla ricetta degli attrezzi e le scelte forare, distanziare e regolarizzare hanno permesso tre avvii alle albe 328, 334 e 348. Il nuovo controllo riproduce le stesse albe con precedenza 4 anche al gruppo attrezzature. Alla 328 bastano 3,343 attrezzi per 33 abitanti. La soglia viene quindi raggiunta anche per il calo della popolazione, non per un aumento dello stock. La seconda partita storica aveva popolazione zero alla 401. La nuova replica osserva scorte alimentari nulle, 33 abitanti alla 328, 1 alla 356 e 0 alla 360, senza rischio termico nell'ultimo rilievo. È evidenza di grave pressione alimentare e lavoro residuo insufficiente. La telemetria storica non permette di attribuire ogni decesso né di isolare la priorità artigiana come causa unica.

## Partite naturali nuove

Partenza dal menu. Un avanzamento reale per alba. Prima scelta disponibile negli eventi ordinari, tra cui capo tribù, provviste comuni e nessuno lasciato indietro. Notifiche confermate. I soli interventi sono le normali direttive e le scelte dei Progetti. Nessuna iniezione di materiali, esperienza, conoscenze o prerequisiti. Un wrapper di test conta le chiamate a `SewingProbabilityEngine.chance`, delegando una sola volta alla funzione originale. Il generatore casuale non è sostituito. Il seme del mondo non fissa le estrazioni.

A: raccolta 4, caccia 3, artigianato 2, estrazione 4, ricetta attrezzi artigiani 4.
B: raccolta 4, caccia 4, artigianato 2, estrazione 1, ricetta attrezzi artigiani 4.
C: priorità globali iniziali 1/1/3/4, ricetta attrezzi artigiani e gruppo attrezzature a 4.

| Seme | Politica | Ultima alba | Tiri | Percorso osservato |
|---|---|---:|---:|---|
| MC-MW186KXB-1WDD5 | A | 83 | 47 | Evento 65, foratura conclusa e rivista 72, margine avviato 72 e interrotto dall'estinzione |
| MIOCIV-STEP12-COLLAUDO-2 | A | 160 | 150 | Nessun tiro riuscito osservato, scorte nulle alla fine |
| MIOCIV-STEP12-COLLAUDO-3 | A | 66 | 40 | Nessun tiro riuscito osservato, scorte nulle alla fine |
| MC-MW186KXB-1WDD5 | B | 66 | 52 | Nessun tiro riuscito osservato, cibo già a zero all'alba 34 |
| MIOCIV-STEP12-COLLAUDO-4 | B | 95 | 50 | Tiro riuscito alla 63, cibo a zero alla 58, nessuna attivazione prima dell'estinzione |
| MC-MW186KXB-1WDD5 | C | 360 | 74 | Primo evento 328, esito parziale 334, esito utile 348, terza prova incompleta |

Tutte le nuove comunità hanno raggiunto popolazione zero. Nessun blocco del motore o errore JavaScript osservato. Le politiche A e B hanno anticipato l'esaurimento o l'estinzione sul seme comune. Questo confronto mostra che più priorità al cibo non garantisce una maggiore sopravvivenza. Seme, disponibilità locale e ripartizione del lavoro cambiano insieme. Il ritardo del prerequisito attrezzi e la competizione fra lavoro sperimentale e sopravvivenza sono rischi di bilanciamento. Nessuna prova dimostra che la probabilità sia errata o che l'intera catena sia irraggiungibile.

### Cronologia più avanzata

- **328**: evento iniziale, sospensione, riapertura, ripresa e scelta `forare`. Avvio con costo registrato di 1,5 materiali animali e 0,5 fibre.
- **334**: prova conclusa in 6 albe con lavoro 3/3. Esito parziale e osservazione della foratura. Riapertura con esito da revisionare, revisione e scelta `distanti`.
- **348**: seconda prova conclusa in 14 albe, esito utile e osservazione del margine. Revisione e avvio di `regolari`.
- **360**: popolazione zero. Terza prova con 0,498/3 di lavoro dopo 12 albe. La durata minima era già trascorsa. Scorte alimentari nulle, 232,02 materiali animali e 8,83 fibre. L'interruzione osservata è insufficienza di lavoro durante il collasso demografico, non scarsità dei materiali della ricetta.

Un esito utile su due. Consolidamento, acquisizione e produzione naturale di capi cuciti restano aperti.

## Persistenza e integrazione

In A sul seme comune e in C sono stati effettuati tre checkpoint reali: sospensione, tentativo appena avviato ed esito concluso non revisionato. I checkpoint alle albe 65/65/72 e 328/328/334 hanno conservato giorno, materiali animali, fibre, record completo del tentativo, osservazioni, revisioni, storico e sospensione. I due tentativi iniziali sono poi giunti a esito unico. Nel percorso C il ledger ha un solo primo evento e due esiti distinti. Resta da verificare un ricaricamento intermedio con lavoro già accumulato maggiore di zero e un confronto contabile per ciascun addebito lungo l'intera catena.

Ripetuto il test browser sintetico: **18/18**, catalogo con 91 eventi, modifica Atlante applicata al Gioco, aggiornamento differito durante sospensione, conservazione della modifica, ripresa, commit unico e sincronizzazione successiva. La prova riguarda soprattutto il flusso editor → Gioco e la protezione derivata dallo stato del Gioco. Non certifica ogni operazione Gioco → Atlante. Sullo stesso commit il test precedente ha esportato il backup completo ufficiale all'alba 6, l'ha importato nella candidata e ha avanzato all'alba 7 con seme e 91 eventi conservati.

## Regressioni controllate

- **Termica, condizioni sintetiche.** Confronto su copie delle coorti, 0 o 40 capi cuciti, inverno in pianura tropicale, temperata e artica. Protezione 25% sui capi assegnati. Rischio tropicale nullo, riduzione delle esposizioni nelle fasce temperate e artiche. Debito artico 0,12 senza capi e 0,07875 con capi. Usura da 40 a 39,92. Produzione naturale ancora aperta.
- **Alimenti, condizioni sintetiche.** Trasformazione di 5 unità su 20 con il motore reale, poi deterioramento. Carne fresca a qualità 68, essiccata 93,6, conservata al fuoco 94,88 e salata 96,16. Semi freschi 99,88, fermentati 99,9736. Combustibile scalato da 10 a 8, sale da 10 a 9,5 solo per la salatura. Verificata la trasformazione diretta, senza certificare l'intera catena di sblocco naturale dei metodi.
- **Scorte, condizioni sintetiche.** Su 40 unità, 15 già protette: consumo libero accessibile 40. Politiche stagionale, invernale ed emergenza rendono accessibili 25 unità prima dello sblocco della riserva. Stagionale spendibile in estate e inverno, invernale solo in inverno, emergenza senza prelievo automatico.

## Esito

Nessun nuovo difetto tecnico isolato con una riproduzione sufficiente a giustificare una correzione. Questo commit contiene il rapporto. La candidata resta da collaudare per sopravvivenza fino al consolidamento, produzione naturale degli indumenti, persistenza a tentativo parzialmente lavorato e sincronizzazione bidirezionale completa. PR da mantenere in bozza.
