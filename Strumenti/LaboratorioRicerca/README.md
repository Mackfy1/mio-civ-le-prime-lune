# Laboratorio ricerca progressiva — LAB-01/02

> **Aggiornamento 26 novembre 2026:** il Laboratorio di bilanciamento è ora incluso nella candidata canonica RICERCA-03. Aprire Atlante → Tecnologie → Laboratorio di bilanciamento. Modello e UI risiedono in `ModularizzazioneFase5/src/atlante/laboratorio/`; la CLI importa lo stesso modello. Il vecchio comando `build-atlas-dev.py` genera una copia della build canonica, senza iniezioni aggiuntive. È disponibile il preset RICERCA-03 / Prime abitazioni (LAB-08); le simulazioni restano scenari controllati e non riproduzioni complete della partita. Le sezioni seguenti documentano le fasi storiche di sviluppo.

Strumento DEV indipendente; non modifica il Gioco, l'Atlante o il catalogo canonico. Node.js 18+; nessuna dipendenza esterna.

Dalla radice del repository:

    node Strumenti/LaboratorioRicerca/test.mjs
    node Strumenti/LaboratorioRicerca/simulate.mjs --config Strumenti/LaboratorioRicerca/prime-abitazioni.json --runs 10000 --seed 12345
    node Strumenti/LaboratorioRicerca/simulate.mjs --mode current --population 40

## Modelli
- current: riferimento al motore 055-technologyengine.jsfrag (un insediamento, quota artigiani 10%, limite .6, probabilità vigente). Non replica dispatcher, osservazioni o ricerche speciali.
- experimental: quota Costruzione, rendimento lineare fino a 1 e potenza oltre, Manualità, complessità, probabilità crescente. Coefficienti provvisori. ProfessionShare è la quota della capacità lavorativa assegnata alla professione selezionata; concurrent divide la quota fra ricerche. Il parametro skill è Manualità. Le soglie informative misurano SOLO progresso pagato, non osservazioni; scoperta precede informazione nello stesso giorno.

360 albe/anno; orizzonte massimo 108000. Availability è la probabilità indipendente di un'alba attiva, non un vero bilancio scorte. Costi proporzionali al lavoro effettivo. Popolazione e abilità costanti. Con disponibilità 100% campionamento inverso della CDF; altrimenti Monte Carlo giornaliero. Seed riproducibile per singola prova. Percentili sull'intero campione, null quando non raggiunti entro orizzonte; meanObservedDays e costi includono prove censurate fino all'orizzonte, non sono medie condizionate alla scoperta. Gli eventi non sono ancora quelli canonici: soglie dimostrative.

## Integrazione successiva
LAB-03: interfaccia Atlante, lettura catalogo canonico e build. Poi scenari dinamici, più regioni, catene e adozione nel Gioco solo dopo approvazione. Il modulo puro è importabile in Node e browser; la modalità current è un riferimento duplicato temporaneo, non ancora una formula condivisa con il runtime. Non certifica l'economia o la demografia reale.

## LAB-03 — Atlante DEV

Dalla radice del repository:

    python Strumenti/LaboratorioRicerca/build-atlas-dev.py --output /tmp/MioCiv_Atlante_LAB_DEV.html

Su Windows usare ad esempio `--output MioCiv_Atlante_LAB_DEV.html`. Aprire il nuovo HTML e passare all'Atlante; pulsante Laboratorio di bilanciamento. La build opzionale incorpora lo stesso modulo JS della CLI, non richiede rete e non aggiorna dist o manifest ufficiali. Le tecnologie sono lette dal progetto della shell; solo sei schede con costi di riferimento sono selezionabili, non i depositi (motore specifico). I valori sono modificabili localmente e il rapporto è esportabile. Il modello current riproduce le formule di riferimento e ignora i coefficienti sostituiti dal modello; la ricerca non esegue prerequisiti o dispatcher. La build DEV usa le normali funzioni di salvataggio del gioco: usare un profilo browser separato per evitare interazioni con una partita reale. Collaudo browser e build completa ancora da effettuare.

## LAB-04 — Confronto controllato

`node Strumenti/LaboratorioRicerca/compare.mjs Strumenti/LaboratorioRicerca/confronto-esempio.json` produce JSON con percentili, costi e curve cumulative. Da 2 a 12 scenari, parametri tecnologici comuni, seed comune, quote e popolazione indipendenti. Limite cumulativo di 50 milioni di albe intermittenti. Il confronto non è una simulazione demografica dinamica. Il seed è identico per scenario ma i flussi casuali possono divergere con disponibilità intermittente.

## LAB-05 — Eventi informativi

`node Strumenti/LaboratorioRicerca/assess-events.mjs Strumenti/LaboratorioRicerca/eventi-esempio.json`. Confronta soglie di progresso pagato e intervallo minimo in albe di calendario. Eventi coincidenti o troppo vicini sono saltati definitivamente, scoperta prevale; nessuna modifica alla probabilità di scoperta. Prima/ultima notifica e intervalli sono condizionati alle osservazioni disponibili; attesa finale su prove scoperte, dalla partenza se nessuna notifica. Frequenze su tutte le prove. Tre politiche provvisorie nell'Atlante, non eventi canonici; nessuna integrazione nel Gioco.

## LAB-06 — Catene tecnologiche seriali

`node Strumenti/LaboratorioRicerca/simulate-chain.mjs Strumenti/LaboratorioRicerca/catena-esempio.json`. Il percorso UI deriva dai prerequisiti effettivi del catalogo e dal patrimonio iniziale. La CLI riceve esplicitamente nodi ordinati e conoscenze iniziali. Un solo orizzonte globale e una ricerca alla volta; nessun lavoro per nodi bloccati, costi inclusivi dei tentativi censurati. Le albe di scoperta sono percentili sull'intero campione, le durate locali sono condizionate alle scoperte. Parametri per tecnologia provvisori; niente attesa per inneschi, ricerca parallela, eventi narrativi, demografia o scorte dinamiche. Il riferimento current mantiene i suoi override originali. Ripari durevoli è un ramo indipendente e non un prerequisito della muratura.

## LAB-07 — Dinamica controllata

`node Strumenti/LaboratorioRicerca/simulate-dynamic.mjs Strumenti/LaboratorioRicerca/dinamica-esempio.json`. Coorti mensili attese frazionarie, piramide, mortalità naturale e fertilità da runtime 064–070; rapporto femminile .488 costante, nascite mensili stimate, non il motore discreto. Manualità routine/abbandono da 053, morale da 087; niente bonus primi progetti o leadership. Capacità lavorativa ricavata dalle coorti, sostituisce il parametro workforce statico. Gli apporti netti non negativi sono input sperimentali dopo gli altri consumi, modulabili stagionalmente e con cambiamenti programmati. Scorte persistono fra stadi, nessun costo/progresso senza lavoro; orizzonte globale, ricerca seriale. Non simula fame, salute, produzione, distribuzione alimentare, migrazioni, inneschi o feedback tecnologia-economia. Il profilo annuale atteso prosegue fino all'orizzonte indipendentemente dalla scoperta; medie finali invece al termine di ogni prova. Limite 50 milioni di albe complessive. Nessuna modifica runtime.
