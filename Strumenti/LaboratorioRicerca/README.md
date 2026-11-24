# Laboratorio ricerca progressiva — LAB-01/02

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
