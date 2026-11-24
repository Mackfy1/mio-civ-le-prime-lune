# Incarico Codex — RICERCA-02: consolidamento correzioni UI-01–UI-13

**Stato:** implementato e collaudato tecnicamente sul ramo indicato; collaudo visivo manuale in attesa. Vedere il registro aggiornato e `RICERCA_02_UI_COLLAUDO_2026-11-24.md`.
**Repository:** `Mackfy1/mio-civ-le-prime-lune`  
**Ramo da modificare:** `sviluppo/ricerca02-evaporazione-sale`  
**PR da aggiornare:** [#92](https://github.com/Mackfy1/mio-civ-le-prime-lune/pull/92), mantenere **in bozza** e senza merge.  
**Ramo base:** `candidate/ricerca02-scorte-visibili`.

## Prima di modificare

Leggere dal repository e rispettare:
1. `Documentazione/ISTRUZIONI_IA.md`.
2. `Documentazione/Candidati/RICERCA_02_ANOMALIE_UI_COLLAUDO_MANUALE_2026-11-24.md` — registro vincolante dei requisiti UI-01, UI-02, NAR-03, UI-04, UI-07, UI-08, UI-09, UI-10, UI-11, UI-12, UI-13; interpretare TEST-05 e FUN-06 come verifiche e non come difetti del motore ancora aperti.
3. `Documentazione/PROTOCOLLO_COLLAUDO_ESSENZIALE.md`.
4. `Documentazione/Candidati/IMPLEMENTAZIONE_RICERCA02_EVAPORAZIONE_SALE_2026-11-06.md`.

Verificare l'HEAD effettivo del ramo prima di intervenire. Non assumere che i commit citati nel registro siano gli ultimi.

## Obiettivo

**Implementare tutte le migliorie di interfaccia registrate** in un unico intervento coordinato e consegnare il nuovo HTML compilato; non limitarsi a un piano e non creare una nuova PR. Preservare la candidata che già ha superato il collaudo manuale della catena osservazione → due prove al fuoco → scoperta automatica → produzione 0,600 sale. Nessuna modifica ai parametri, alle durate, alla resa, all'economia, alla scoperta, alla distribuzione lavoro o ai salvataggi pregressi.

### Gruppo 1 — Conoscenze/narrazione
- **UI-01**: in «Quello che sappiamo» della regione, distinguere acqua dolce disponibile e fonte salmastra *solo se conosciuta*. Testo prudente approvato nel registro; nessuna anticipazione di prove, sale o tecnologie. Gli eventuali residui compaiono solo dopo l'evento di osservazione realmente registrato.
- **UI-02**: nel Laboratorio regionale DEV sostituire per `brine` «giacimento 750,00» con «fonte di acqua salata · scoperta · inesauribile» (con stato corretto); non modificare i depositi in gioco e mantenere quantità finite per `rock`/`surface`.
- **NAR-03**: nei risultati «Ciò che rimane» e nei diari eliminare «conclusa all'alba N» **dalla prosa narrativa** e non dichiarare ripetibilità prima di due prove utili. Conservare tempi/date nei campi di diario tecnico. Adattare a metodo, clima e risultato effettivo, evitando ripetizioni inutili.
- **UI-04**: «Diario della prova» deve leggere correttamente durata ed effettive condizioni climatiche già registrate per l'evaporazione. `198-projectcenter.jsfrag` attende `actualDuration/elapsed` e `environmentSnapshot`; proiezione saline espone oggi `duration` e `weather`: sistemare la proiezione senza inventare dati.

### Gruppo 2 — Direttiva Estrazione
- **UI-07**: Rame, Stagno, Ferro e altre risorse sconosciute non devono comparire nella direttiva del *giocatore* anche in modalità DEV. Il laboratorio *DEV* mostra invece tutti i giacimenti. Non introdurre scorciatoie alle tecnologie o alla conoscenza.
- **UI-08**: «Produzione del sale per evaporazione» in un **riquadro espandibile inizialmente chiuso**, subito dopo «Sale naturale», oppure nel medesimo gruppo se «Sale naturale» è nascosta. Riepilogo breve nello stato chiuso, scelta metodo e priorità in quello aperto; priorità della professione Estrazione e priorità interna distinte e spiegate. Messaggi utili e calcolati per mancato avvio (quota lavoro inferiore a 3 per fuoco, legna insufficiente, priorità Estrazione inattiva), senza cambiare l'allocazione lavorativa. Non mostrare riquadro prima della scoperta.
- **UI-09**: descrizione «Sale naturale» esattamente «Incrostazioni e cristalli lasciati dall'acqua o affiorati nel terreno.».

### Gruppo 3 — Scorte e struttura delle schede
- **UI-10**: «Legname» in Scorte di materiali sia aggregato sia per regione, letto da `r.wood`, senza nuovi stock né doppio conteggio, mantenendo la sua presenza in Combustibile.
- **UI-11**: sostituire l'ambigua gerarchia «Materiali complessivi / comuni / animali» con il **subtotale «Materiali di base» = comuni + animali** e due sottovoci rientrate; separare gli altri stock (Legname/Sale/Pietra/Argilla). Non sommare `r.wood` o `r.salt` a `r.material` e non alterare formule.
- **UI-12**: negli schermi risorse regionali, **indicatori aggregati di tutte le regioni visibili in alto** e **una sezione espandibile chiusa inizialmente per ogni regione** con dettagli. Applicare dove appropriato a materiali, scorte/combustibile e altri veri elenchi regionali di risorse; evitare conversione meccanica di pannelli non pertinenti.
- **UI-13**: identico principio nella scheda «La comunità»: conservare sei KPI aggregati in alto; dettagli di ogni insediamento (nome, numero abitanti, donne/uomini, fasce d'età, distribuzione cibo) in riquadri indipendenti inizialmente chiusi.

Usare markup accessibile `details/summary` o interazione equivalente accessibile da tastiera, in stile coerente con la UI esistente, evitando doppioni. Non perdere le impostazioni quando si espande/chiude un riquadro.

## Sorgenti prioritari (verificare altri effettivamente utilizzati)

- `ModularizzazioneFase5/src/gioco/runtime/176-tech_pie_colors.jsfrag` (direttiva Estrazione).
- `ModularizzazioneFase5/src/gioco/runtime/188-metricsengine.jsfrag` (materiali, comunità, altre risorse).
- `ModularizzazioneFase5/src/gioco/runtime/198-projectcenter.jsfrag` (diario).
- `ModularizzazioneFase5/src/gioco/runtime/086-saltevaporationengine.jsfrag` (narrativa **soltanto**, non algoritmi).
- Cercare il componente del pannello di conoscenza della regione e del laboratorio regionale DEV prima di modificarli.

## Test — seguire il protocollo essenziale

1. Compilazione dai sorgenti modulari, integrità, contratti e manifest dell'HTML autonomo.
2. Test deterministici mirati alla visibilità di fonte salmastra/metalli (modalità ordinaria vs DEV), testo narrativo e diario con campi reali.
3. Test mirati su totali scorte/legname, riquadri regionali inizialmente chiusi ed espansione indipendente e accessibile; KPI comunità invariati.
4. Test di non regressione breve: catena salina e produzione reale già confermata (fuoco 2 albe / 3 lavoro / 0,8 legna / resa nominale 0,60), salatura alimentare ed estrazione solida indipendenti.
5. Nessuna simulazione naturale lunga, nessuna suite Chromium estesa, nessun collaudo completo visivo: lo effettuerà l'utente.
6. Errori o blocchi: riportarli esplicitamente e testare soltanto i difetti; non stampare log completi o intero HTML.

## Consegna

- Pubblicare le modifiche **sullo stesso ramo** `sviluppo/ricerca02-evaporazione-sale`, mantenendo la PR #92 in bozza.
- Ricompilare e aggiornare l'HTML autonomo e manifest, preservando una versione univocamente identificata dal commit.
- Aggiornare il registro anomalie, segnando separatamente ogni voce come implementata/testata oppure residua; non eliminare la cronologia di collaudo.
- Restituire breve elenco file modificati, riepilogo PASS/FAIL/SKIP dei test e **link funzionante alla pagina HTML GitHub** (per repo privato: URL `blob` per accesso autenticato e pulsante Download raw file), commit e PR.
- Nessun merge in `main`; il giocatore deve prima completare il collaudo UI manuale.

**Esegui l'intervento completo senza richiedere approvazioni intermedie per normali scelte di implementazione coerenti con i requisiti.**
