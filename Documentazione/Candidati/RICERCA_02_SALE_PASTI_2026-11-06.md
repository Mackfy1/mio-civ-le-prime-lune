# RICERCA-02 — Uso alimentare del sale e revisione della salatura

## Base e artefatto

Base finale effettiva: `0184558cab4da436a028e4fc91cfa8d879ebbe8a`, ramo `candidate/ricerca02-salatura`. Include già il contratto semantico corretto, le famiglie separate, la dotazione iniziale di due fibre e le rifiniture RICERCA-01. L'HTML del 5 novembre resta intatto rispetto a questa base. Il lavoro era iniziato da `fac9f41`; prima della pubblicazione sono stati rilevati e incorporati i cinque commit remoti successivi, senza perdere il selettore unico condiviso, la scheda salatura e i collegamenti Atlante già realizzati.

Letti i documenti fondamentali e verificati i riferimenti Git disponibili: `origin/main` è `e833212eda116a99022bcc3b765739f500d1887d`, antenato della candidata; il riferimento PR #91 è `2f85a5e6ad8a5ee2cad0c587ec7b05058234ddd8`, con antenato comune `7da45c4442b413b962535040b60fc171aec42ece`. Nessun contenuto viene recuperato da questi rami per sostituire la candidata. Il manifest ufficiale continua a identificare STEP12 consolidato, SHA-256 `bcf88e274eaa13a86a6e21b7da377c7bc04d242c9f6bb7b9961c407cc2982923`.

Nuovo HTML completo Gioco + Atlante: `ModularizzazioneFase5/dist/MioCiv_RICERCA02_SALE_PASTI_CANDIDATO_2026-11-06.html`.

- **3.250.468 byte**, SHA-256 `d535c1d5cc02160169387051c3ac11078f54c45ae8237aab942a27d7719dca28`.
- 282 frammenti; manifest candidato aggiornato, **95 eventi e 70 schede tecnologiche**.
- Tutti i 94 ID precedenti preservati. Nuovo evento `sale-sapore-nuovo`; modificati soltanto `salatura-osservazione` e `salatura-alimenti-esito`.

## Comportamento implementato

«Un sapore nuovo» è una cronaca informativa una tantum del dispatcher ordinario. Richiede sale solido e cibo utilizzabile, non acquisisce conoscenze, non preleva sale e non chiede adozioni. Il ledger concluso rende disponibile «Insaporire i pasti» nelle Razioni del popolo; la politica parte disattivata ed è liberamente modificabile.

Subito dopo il consumo alimentare, `CivEngine.workRegion` passa **`distribution.consumed`** a `RationPolicy.seasonMeals`: sale effettivo = minimo fra scorta e `cibo distribuito × 0,005`. Nessun arrotondamento anticipato, nessun saldo negativo. In carenza si usa soltanto il sale disponibile; qualunque consumo positivo soddisfa la condizione di utilizzo della giornata. Non viene attribuito un consumo teorico superiore alla scorta.

`mealSaltExperience` è un registro regionale serializzabile: `usedDays`, `lastProcessedDay`, `lastUseDay`, `lastSalt`, `lastFood`. Usa l'alba `S.day` già esistente, come gli altri contatori regionali; la guardia giornaliera impedisce duplicazioni anche dopo il caricamento. Interruzioni, politica disattivata o assenza di sale/cibo non cancellano l'esperienza. La sola disponibilità di sale non la incrementa.

La formula reale dell'equilibrio è in `CivEngine`, non in `SocialEngine`. Il nuovo metodo `SocialEngine.mealSaltEquilibrium` fornisce **+0,25 all'equilibrio** soltanto se la politica è attiva e il sale è stato realmente usato nell'alba. Resta il coefficiente originale di avvicinamento `.005`: nel confronto controllato di una giornata il differenziale è **+0,00125 al morale**, non +0,25 diretto. Nessun altro bonus.

«Il sapore che rimane» è ora una cronaca una tantum. Richiede informazione precedente, 30 utilizzi cumulativi, cinque albe di esperienza nel deterioramento, sale e campione nella stessa regione principale, e tecnologia sconosciuta. Il campione usa il contratto già esistente delle prove: lotto fresco, quantità libera sufficiente, senza nuove esclusioni per categoria o qualità sperimentale. Disattivare la politica dopo i 30 utilizzi non impedisce l'osservazione. La chance dichiarativa è **10% per alba**, applicata dal normale scheduler; il contatore non attiva eventi. Non sono state modificate le probabilità delle altre tecniche.

«I granelli sul campione» mantiene le sei prove, con **un solo selettore iniziale**. Tutte le scelte usano quel genere; rinvio e ripresa conservano la selezione senza consumare risorse. Ricette, matrice dei risultati e penalità ambientali sono identiche byte per byte alla base.

`salatura-alimenti-esito` resta nel catalogo, ma è un resoconto non decisionale: mostra alimento e metodo del tentativo concluso, esito, indizio ed eventuale freddo/umidità/aria asciutta. La sola presa visione esegue la revisione attraverso `TechnologyAttemptEngine.review`, condivisa con il dispatcher delle altre prove. Tentativo, revisione e ledger vengono salvati insieme; non parte un nuovo trattamento. Una nuova prova diventa possibile secondo il calendario originale.

«Il sale sulle provviste» resta l'unica acquisizione della conoscenza `salatura`, con due prove utili e nessun tentativo o resoconto aperto. Presa visione senza effetti ripetuti. Preservata la scheda editoriale `salatura` dei commit remoti, aggiornandone la descrizione del percorso; nessuna conoscenza duplicata `salatura-alimenti`. Le direttive del giocatore non cambiano automaticamente.

## File e funzioni

Percorsi relativi a `ModularizzazioneFase5/`:

- `src/02-script.htmlpart`, `src/atlante/019-part.jsfrag`: cataloghi, requisiti, cronache e resoconto. `src/atlante/061-part.jsfrag`: mantenuti i collegamenti eventi dei commit remoti, aggiungendo informazione e resoconto non decisionale. Il catalogo tecnologico editoriale dell'Atlante usa già il contenuto canonico tramite il segnaposto esistente.
- `src/gioco/runtime/092-rationpolicy.jsfrag`: `saltUnlocked`, `saltEnabled`, `saltExperience`, `seasonMeals`.
- `src/gioco/runtime/087-civengine.jsfrag`: collegamento dopo la distribuzione, modificatore dell'equilibrio, ricevuta diagnostica in `c.last.mealSalt`.
- `src/gioco/runtime/126-socialengine.jsfrag`: `mealSaltEquilibrium`.
- `src/gioco/runtime/133-unifiedconditionbridge511.jsfrag`, `src/atlante/runtime/030-unifiedconditionbridge511.jsfrag`: condizioni e diagnostica `civ.pasto_sale_disponibile`, `regione.sale_pasti_albe`, `regione.sale_scorte`, `regione.campione_salatura_disponibile`. Nessun parametro invade il prefisso riservato alla produzione del sale.
- `src/gioco/runtime/168-worktutorial.jsfrag`: controllo nelle Razioni e conteggio per campo in modalità DEV, mantenendo gruppi espandibili e memoria di sessione.
- `src/gioco/runtime/058-technologyattemptengine.jsfrag`, `163-eventlab.jsfrag`: operazione di revisione condivisa e narrazione del resoconto.
- `src/gioco/runtime/176-tech_pie_colors.jsfrag`: riuso del selettore condiviso remoto per tutte le prove alimentari, finestra del resoconto e revisione atomica alla presa visione.
- `src/gioco/runtime/198-projectcenter.jsfrag`: `saltResultNarrative`, ricavata dall'ultimo tentativo congelato.
- `src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`: instradamento DEV attraverso l'informazione e l'osservazione, riconoscimento dei due eventi informativi e diagnosi corretta anche senza popup. Le 30 albe non vengono fabbricate dal preparatore.
- Manifest, nuovo HTML, test dedicati e adattamenti dei test semantici/DEV. Il vecchio banco `test_salatura_popup.py` richiama il banco ampliato, che conserva e amplia i controlli del percorso ora modificato.

Non modificati `FoodDistributionEngine`, coorti, fabbisogni, priorità di lavoro, produzione del sale, `NativeSlots` e `NativeNarratives`. Nessuna nuova risorsa o migrazione storica.

## Test eseguiti

- Build strict dai 282 frammenti, integrità, pipeline locale e sintassi JavaScript dei frammenti modificati: superati.
- `test_contratti_motori.cjs`: superati contratti, STEP12, trasporti/lotti/depositi, persistenza, matrice originale di 224 esiti e 56 selezioni.
- `test_integrazione_quattro_motori.cjs`: **27 asserzioni**, superate.
- `test_browser_nativo.py`: **18/18**, su HTTP reale e localStorage nativo, inclusi modifica Atlante, sospensione/ripresa, commit unico, riapertura e sincronizzazione protetta; zero errori JavaScript.
- `test_sale_pasti.cjs`: consumi .005, sale insufficiente, assenza di cibo, politica bloccata/off/on, 30 giorni di semplice possesso, utilizzi cumulativi con interruzioni, reload/idempotenza e modificatore condizionale; superato.
- `test_sale_pasti_browser.py`: 30 chiamate reali a `CivEngine.workRegion` con fixture materiali, **0,999 sale complessivo** nei pasti; differenziale morale +0,00125; evento informativo unico, controlli UI off/on e caricamento; soglie insufficienti respinte e probabilità sfavorevole rispettata dopo la maturazione dei requisiti. Sei metodi verificati tramite commit in copie validate con lo stesso campione. Rinvio/ripresa e caricamento attivo; due prove effettive su carne e pesce, resoconti corretti senza scelte, revisioni, scoperta unica all'alba controllata **58**, salvataggio/ricaricamento e trattamento ordinario con sale. Nessun evento sperimentale dopo la scoperta, nessuna direttiva cambiata. Superato, zero errori JavaScript.
- `test_salatura_mirato.cjs`, contratto semantico e sincronizzazione, bersaglio DEV e due fibre iniziali: superati. Evaporazione verificata nel banco isolato originale, senza modifiche al motore.
- `test_feedback_conservazione.py`: tre catene precedenti nello stesso mondo con scorte controllate, popup e scelte originali; acquisizioni alle albe **42, 76, 117**, persistenza e assenza di duplicazioni. Superato. Non è una nuova certificazione naturale delle tre tecniche.

I banchi controllati possono usare copie, lotti iniziali e avanzamento del solo tempo dei tentativi. Non vengono presentati come partite naturali. I risultati di Node e Chromium non costituiscono un audit generale delle 95 schede.

## Partita naturale e limiti

`test_naturale_sale_pasti.py` crea una nuova partita ordinaria dalla UI con seed mondo `RICERCA02-PASTI-NATURALE-20261106` e PRNG uniforme riproducibile con seed `20261106`, senza cambiare probabilità, risorse, esperienza, prerequisiti o scoperte. Priorità ordinarie, prima scelta disponibile; rinvio delle prove opzionali. Nessuna migrazione o rifornimento artificiale.

**120 albe**, conclusione all'alba **121**: popolazione **40**, cibo **331,21369645356754**, nessuna decisione bloccata, zero errori JavaScript. Il campo r1 non disponeva di sale: zero utilizzi, nessuna informazione sul sale e nessuna salatura acquisita. Questa partita certifica la prosecuzione ordinaria e l'assenza di sblocchi indebiti; **non certifica l'intera nuova catena in condizioni naturali**. Cronologia e decisioni in `RICERCA_02_SALE_PASTI_NATURALE_2026-11-06.json`.

Restano da provare manualmente: ottenimento del sale e catena completa in partita naturale, politiche su più campi, campioni al limite in tutti gli ambienti e importazione di vecchi backup con decisioni precedenti ancora aperte. I salvataggi della nuova candidata sono verificati; i vecchi cataloghi incorporati non vengono sostituiti tramite nuove migrazioni. Un progetto salvato in un profilo precedente può quindi conservare le vecchie schede: per verificare il nuovo flusso occorre usare il catalogo aggiornato o un profilo pulito, preservando prima i propri backup. Le prove pendenti continuano a beneficiare della protezione di sincronizzazione esistente.

Non eseguita la suite cumulativa storica `test_cronologia_sintetica_dev.py`, ancora legata alla matrice storica di 91 eventi; non è dichiarata superata. Nessuna nuova pipeline GitHub avviata. La candidata è pronta per il collaudo manuale, non promossa a release definitiva; nessun merge in `main`.
