# RICERCA-03 — Prime abitazioni progressive

Candidata del 24 novembre 2026; base `3d664c978689fcf6e89dbc82e9e70141615a478d` (PR #94, LAB-08), discendente da main `eeb9ff9125ecdc0f147d4ca4334de429fae4e5f5`. Ramo `candidate/ricerca03-prime-abitazioni`. Nessun merge o promozione.

## Audit e soluzione

Lettura dei contratti effettivi: TechnologyEngine e TechnologyAttemptEngine, CivEngine.workRegion, WorkEngine.plan/actualize, EquipmentEngine, SkillsEngine, EventLab/dispatcher/scheduler, condizioni e operazioni dichiarative, catalogo canonico, UI delle sperimentazioni e preparatore DEV, manifest e build. Il laboratorio è conservato integralmente.

Il vecchio percorso cumulava progresso passivo dalla costruzione ordinaria e prenotava Artigianato. Solo `prime-abitazioni` è migrata. La ricerca progressiva è una configurazione interna a TechnologyEngine, riusa apertura/autorizzazione/discover e non introduce un secondo registro di conoscenza o un TechnologyAttemptEngine parallelo. Le altre tecnologie non sono migrate.

- Parametri LAB-08 espliciti: quota .10, complessità 5, apprendimento .75, esponente .5, soglia 8, probabilità base .01, crescita .005, massimo .35, lavoro pieno .5, costi .30 legname/.20 materiali non animali. Moltiplicatori Manualità .5–1.5 e .75–1.25. Il limite probabilistico viene applicato dopo i moltiplicatori, come nel laboratorio.
- Ogni insediamento paga soltanto il lavoro e le risorse disponibili dopo le prenotazioni prioritarie e lo smontaggio. Il residuo resta alle nuove opere e alla manutenzione. Lavoro e legna hanno una voce `ricerca-edilizia`; `constructionDetails.research` distingue il consuntivo. Un solo actualize di Costruzione include ricerca, opere, manutenzione e smontaggio; le stesse coorti e la crescita ordinaria della Manualità restano operative.
- Contributi locali ordinati per ID, Manualità ponderata per lavoro, rendimento decrescente applicato una sola volta alla somma, un solo aggiornamento e al massimo un tiro per alba. Nessun tiro senza lavoro pagato, prerequisiti o autorizzazione; nessun costo dopo la scoperta.
- Apertura e autorizzazione distinte. Un punto iniziale da osservazioni al massimo, senza accumuli passivi; rimosso l'incremento ordinario anche dal replay DEV dei ripari. La sospensione conserva il progresso pagato.
- I quattro inneschi conservano ID e probabilità 8%, diventano ripetibili dopo rifiuto, con intervallo condiviso di 30 albe e condizioni materiali originali. Cessano dopo l'apertura. «Il riparo che cede» richiede danni registrati e non inventa vento; «Un sostegno diverso» si riferisce all'esperienza realmente accumulata.
- Quattro nuove cronache canoniche alle soglie pagate 1.5/3.5/5.5/9, intervallo 7 albe e soppressione definitiva delle osservazioni troppo vicine o non selezionate in quella giornata. Nessun bonus o requisito di scoperta. La scoperta prevale sui nuovi messaggi, conserva la storia già mostrata e acquisisce automaticamente una volta la tecnologia; l'annuncio originale ne prende soltanto visione.
- UI Costruzione: «Studio di strutture più resistenti», autorizzazione/sospensione, stato e consumi consuntivi. Nessun coefficiente o probabilità nell'interfaccia ordinaria. Diagnostica completa negli strumenti DEV. Nessun metodo costruttivo sconosciuto da selezionare.
- Testa evento distingue innesco, informazione e annuncio: gli ultimi due partono dalla preparazione dell'innesco canonico, poi occorrono apertura, autorizzazione e albe ordinarie reali. Non imposta progresso pagato, soglie, risultati o conoscenze. Rimangono clone validato e rollback del preparatore; modalità naturale senza adattatori.

## File interessati

`055-technologyengine.jsfrag`: configurazione e ciclo progressivo. `043-workengine.jsfrag`, `087-civengine.jsfrag`: domanda, prenotazione e consuntivo. `163-eventlab.jsfrag`: operazioni canoniche e priorità delle cronache. `133-unifiedconditionbridge511.jsfrag` e contratto Atlante corrispondente: tre lettori dichiarativi. Validatori Gioco/Atlante: limite catalogo da 95 a 99. `176-tech_pie_colors.jsfrag`, `188-metricsengine.jsfrag`, `196-mio_civ_save_before_restore.jsfrag`: UI, diagnostica e collegamento DEV. Fonte canonica `02-script.htmlpart`, categorie e mappa tecnologica dell'Atlante aggiornate. TechnologyAttemptEngine, EquipmentEngine, SkillsEngine, coorti, formule delle altre tecnologie e distribuzione ufficiale non modificati.

Allineamento LAB/Gioco: laboratorio puro immutato, configurazione nominata nel Gioco e test differenziale contro gli export reali `ResearchLab.increment/chance`. La CI rifiuta divergenze numeriche, invece di copiare nel prodotto l'intero simulatore DEV.

## Verifiche locali realmente eseguite

- **PASS** `test_ricerca03_progressiva.py`: sei gruppi deterministici, 105 confronti numerici LAB-08 (lavoro zero, soglia, cap, Manualità e rendimenti), autorizzazione, risorse insufficienti e materiali animali intatti, ritorno del lavoro residuo, idempotenza, sospensione/ripresa e salvataggio; aggregazione e ordine multiregionale; un tiro per alba e nessuno senza lavoro; quattro cronache tramite dispatcher e ledger; soppressione/precedenza della scoperta; rifiuto e nuova occasione con popup canonico; scoperta, annuncio, costruzioni sbloccate e persistenza. DEV su innesco/informazione/annuncio senza acquisizioni forzate.
- **PASS** compilazione 282 frammenti, `--strict-release --check`, integrità e audit/sintassi (10 script).
- **PASS** pipeline in copia temporanea e contratti dei motori; integrazione quattro motori, 27 asserzioni.
- **PASS** Chromium persistente: 18/18 controlli, sospensione/ripresa, commit unico, salvataggio e sincronizzazione bidirezionale Atlante–Gioco; nessun errore JavaScript.
- **PASS** regressione Produzione/Costruzione (sei gruppi), contratto separazione salatura e sincronizzazione Atlante–Gioco; evaporazione (sei gruppi, incluse 200 produzioni) e integrazione osservazione → due prove → scoperta → produzione → scorte.
- **PASS** feedback conservazione: 112 avvii su copie; essiccazione, affumicatura e fermentazione nello stesso mondo fino all'alba 117, esami canonici e persistenza. È una fixture controllata con scorte iniziali, non una scoperta naturale certificata qui.
- **PASS** suite del laboratorio puro `Strumenti/LaboratorioRicerca/test.mjs` (LAB-01/02, 04, 05, 06, 07).
- Regressione `test_cronologia_sintetica_dev.py`: flussi completi fino all'ultimo inventario eseguiti (cucitura, depositi, agricoltura, catene alimentari, ripari, DEV, viaggi, salvataggi). La verifica finale aveva aspettative numeriche storiche; rieseguita separatamente con la medesima funzione e corretta per i quattro nuovi eventi: **PASS**, 99 ID unici, 206 condizioni, 62 eventi tecnologici. La CI esegue nuovamente il comando completo.

I test storici non sono stati indeboliti: conteggi 95→99, quattro condizioni di apertura più una sui danni, un punto iniziale dall'apertura e quota Costruzione sono cambiamenti richiesti e documentati. Il contratto del vecchio budget Artigianato resta verificato su `ripari-durevoli`; quello di Prime abitazioni è ora separato. Il confronto di non regressione del sale esclude esclusivamente le schede edilizie modificate e la nuova vista diagnostica, preservando il confronto delle altre schede/funzioni.

## Partita naturale riproducibile

Comando: `python ModularizzazioneFase5/tools/test_ricerca03_naturale.py`. Nuova partita procedurale ordinaria, 40 persone, seed `RICERCA03-NATURALE-01`; PRNG ordinario campionato con seed derivato `-simulation`. Nessun DEV, nessuna scorta aggiunta, nessun requisito, progresso o risultato impostato dal test.

Direttive iniziali: Raccolta 1, Caccia 2, Artigianato 4, Estrazione 3, Costruzione 3; raccolta alimenti 1 e legname 2. Sotto tre razioni di scorte alimentari per abitante: Raccolta/Caccia 1, Artigianato/Estrazione/Costruzione 4; altrimenti Caccia 2, Estrazione 3, Costruzione 2. Decisioni canoniche documentate nel JSON; all'apertura dello studio viene autorizzata la ricerca. Dopo la scoperta è selezionata la costruzione ordinaria delle abitazioni, senza aggiungere risorse.

| Riscontro | Alba / quantità |
| --- | --- |
| Prima osservazione, apertura e autorizzazione | 35 |
| Cronache «I rami prendono forma», «Il peso della copertura», «I sostegni rimangono saldi» | 77 / 126 / 186 |
| Scoperta acquisita e annuncio canonico | 247 |
| Quarta informazione | Non raggiunta prima della scoperta; non obbligatoria |
| Lavoro pagato | 66.222457 |
| Legname / materiali pagati | 19.866737 / 13.244491 |
| Progresso sperimentale pagato | 8.751083, più 1 osservazione iniziale |
| Popolazione alla scoperta | 39 |
| Prima capacità abitativa costruita con lavoro ordinario | 1 persona, alba 257 |
| Conoscenza dopo salvataggio/ricaricamento | Persistente, alba 257 |

Ledger dell’annuncio naturale verificato: `done`, attivato e preso in visione all’alba 247, una sola occorrenza.

Dati grezzi, scelte, contributi, milestone e popolazione: `ModularizzazioneFase5/reports/ricerca03_naturale.json`. 210 albe hanno registrato lavoro pagato; le albe 36 e 58 non hanno prodotto contributi, entrambe con materiali comuni iniziali nulli; scorte e quote sono documentate nel JSON. Il periodo 1–34 precede l'apertura e non viene conteggiato come ricerca attiva. Il test non garantisce un tempo di scoperta per altri seed o direttive.

## Inventario, compatibilità e limiti

[Matrice 99 eventi](MATRICE_RICERCA03_99_EVENTI_2026-11-24.md): 6 completamente predisponibili, 20 parzialmente, 45 dipendenti da progressione, 27 da segnali nativi, 1 non supportato. Predisposizione distinta da popup/effetti. Le quattro cronache non hanno scelte; tutte verificate con lavoro pagato in fixture, tre anche naturalmente. La matrice conserva la certificazione storica dei popup e non attribuisce alle cronache popup decisionali inesistenti.

Il modello salva i nuovi registri nel progresso tecnologico già esistente. La candidata preserva le famiglie metodologiche e la separazione nuove opere/manutenzione. Il progresso passivo dei precedenti salvataggi di Prime abitazioni non viene spacciato per ricerca pagata: all'introduzione del nuovo registro viene ricondotto al solo punto iniziale, se la ricerca era aperta. Conoscenze già acquisite restano conosciute. Vecchi salvataggi storici non certificati; nessun obbligo di migrazione delle loro ipotesi sperimentali. Una singola partita naturale non costituisce bilanciamento statistico; nessun coefficiente è stato cambiato per accelerarla. Collaudo visivo finale all'utente.

GitHub Actions del checkpoint LAB-08: run 45479150558 e 45479150418, entrambi success. Il connettore filtrato per PR non restituisce run del commit main consolidato; non viene attestato un risultato non visibile. Esito delle nuove pipeline nella PR candidata e nella consegna finale, dopo pubblicazione. Nessun errore tecnico residuo rilevato nei percorsi conclusivi verificati.

## Artefatto e collaudo manuale

`ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html`

**3,332,306 byte**, SHA-256 `a8912a216fd2943100304e33e06f725a81b89e93693c21b8ff05baa7450d5514`.

1. Aprire l'HTML; in Atlante cercare Prime abitazioni e verificare quattro inneschi, quattro cronache e annuncio finale.
2. In Testa evento selezionare un innesco o un'informazione: lo scenario predisposto parte da condizioni iniziali reali, non dalla tecnologia acquisita; l'attivazione iniziale resta probabilistica.
3. Dopo la scelta favorevole, aprire Costruzione e autorizzare «Studio di strutture più resistenti»; assegnare lavoro alla professione e mantenere legname e materiali comuni.
4. Sospendere/riprendere e salvare/caricare: il progresso si conserva. Le altre costruzioni e riparazioni usano il lavoro residuo.
5. Lasciare avanzare le albe; verificare le cronache eventualmente raggiunte, l'annuncio automatico e la comparsa delle abitazioni nella direttiva. La diagnostica DEV espone i numeri, la UI ordinaria no.


## Correzione associazioni Atlante dopo il collaudo manuale

Dopo `da023992`, gli annunci `discovery` con condizione canonica di tecnologia già conosciuta sono associati automaticamente alla scheda tecnologica. Prime abitazioni: 9 eventi. PASS su 71 tecnologie, 53 collegamenti aperti, 13 annunci, casi negativi e assenza di duplicazioni. Catalogo e Gioco invariati. [Dettagli della correzione](CORREZIONE_ASSOCIAZIONI_SCOPERTA_PR95_2026-11-24.md). L’identità HTML qui sopra è aggiornata; i collaudi naturali precedenti non sono stati ripetuti per questa correzione esclusivamente editoriale.


## Correzione del preparatore dopo il secondo collaudo manuale

Risolto il rollback del replay dei ripari con dotazione standard 18/12: preventivo DEV derivato da ricetta e allocazione native, senza falsificare l’esperienza. Verificati i nove ingressi attraverso UI reale e tre casi negativi/manuali/naturale (12 scenari). Catalogo 99, meccaniche e ricerca invariati. [Audit e risultati](CORREZIONE_PREPARATORE_RIPARI_UI_PR95_2026-11-24.md). La precedente prova con scorte 200 non certificava questo percorso standard.


## 25 novembre — Avanzamento ordinario dal pannello DEV

Corretto il selettore del gestore clic che ignorava i pulsanti della catena. Avanzamento verificato mediante UI reale prima e durante la ricerca, arresto sulle decisioni e blocco completo di sette albe; impedimenti esplicitati da una guardia condivisa. [Diagnosi, test e istruzioni](CORREZIONE_AVANZAMENTO_DEV_PR95_2026-11-25.md). Nessuna modifica delle probabilità o del motore di ricerca.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html)
