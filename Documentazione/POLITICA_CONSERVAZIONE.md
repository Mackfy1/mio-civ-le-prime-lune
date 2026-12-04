# POLITICA-CONSERVAZIONE-01 — Conservazione e pulizia del repository
Regola permanente approvata nell'intervento REPO-CLEAN-01 del 4 dicembre 2026. Si applica allo sviluppo candidato; non promuove alcuna release a main e non sostituisce TEST-01, SAVE-01 o i protocolli di certificazione.
## Sorgenti e HTML
- Sorgenti canonici, test, manifest, specifiche approvate, riferimenti operativi, release ufficiali e baseline necessarie sono sempre preservati.
- Conservare nel tree operativo l'HTML candidato corrente richiesto dal manifest, le release e i checkpoint effettivamente necessari. Non aggiungere copie intermedie a ogni rifinitura se non necessarie a un contratto o al collaudo.
- Quando un HTML candidato viene superato, verificare riferimenti letterali e dinamici, manifest, workflow, test, documenti, dipendenze esterne note. Rimuoverlo dal tree solo se recuperabile da un commit raggiungibile, registrando percorso originale, commit e hash, e riconciliando i riferimenti documentali con link immutabili. Non cancellare contenuti unici o alterare evidenze storiche.
- Mai riscrivere lo storico Git per risparmiare spazio. Non usare force push sui rami preservati. La cancellazione dal tree alleggerisce i pacchetti di lavoro, non necessariamente lo storage Git.
- Non versionare cache e bytecode generato; applicare .gitignore.
## Artefatti GitHub Actions
- Per nuovi workflow non certificativi: 3 giorni per test intermedi, 7 giorni per diagnosi, fino a 14 giorni per regressioni ordinarie quando il periodo serve effettivamente. Non allungare retention già più breve e appropriata.
- Per gate definitivi, prima della scadenza preservare in archivio durevole verificato il rapporto con commit, SHA-256, run/attempt, esiti, tempi, anomalie, matrice e le evidenze non rigenerabili richieste dal protocollo. Le sole URL Actions non sostituiscono le evidenze permanenti. Conservare artefatti unici finché non è verificato il recupero; non considerare identici due pacchetti solo per nome o dimensione.
- Le retention dei workflow canonici già registrati in TEST-01 restano invariate (3/7 giorni dove previste); qualunque variazione richiede riconciliazione esplicita di registro, impronte e protocollo, senza riduzione dei gate.
- Eliminazione selettiva solo dopo verifica di identità crittografica, riferimenti, archivio durevole, run completato e copia conservata. Nessuna eliminazione massiva basata sull'età; la scadenza ordinaria resta gestita da GitHub.
## Branch
- Preservare main, la candidata corrente, rami con modifiche uniche, PR aperte, backup e release, branch richiamati da documenti o workflow, e branch con attività in corso.
- Prima della rimozione verificare raggiungibilità del tip, SHA corrente, protezioni, PR, riferimenti e run attivi. Registrare nome e SHA in un indice durevole; cancellare solo la ref, mai i commit. In caso di dubbio mantenere il ramo.
## Controllo a chiusura di ogni fase
Verificare accumuli nuovi; riportare HTML/copie superate e baseline da conservare. Eseguire build strict, integrità e regressioni pertinenti dopo una pulizia. Tenere separata manutenzione e sviluppo funzionale. In caso di regressione ripristinare mediante commit correttivo senza riscrivere lo storico.
Rapporto iniziale: [REPO-CLEAN-01](../docs/audit/REPO-CLEAN-01.md).
