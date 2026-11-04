# RICERCA-01 — Intervento 2

Base della PR #91 `68ba53673a791af89e021de6ed2ea6c199640077`. Candidata da 282 frammenti, 3.205.563 byte, SHA-256 `4659aac7d522aa9a03f8aa3e48d7fa484d9a7b0efb9e42bb4c92121b77eb458b`.

- `081-foodlotengine.jsfrag` legge le direttive locali e calcola disponibilità, capacità, legna, sale e limite prudenziale nello stesso percorso usato dal trattamento. Gli impedimenti sono elencati insieme. Il clima sfavorevole può ancora causare un fallimento senza sospendere la direttiva. Le soglie e gli effetti dell'intervento 1 restano applicabili.
- `087-civengine.jsfrag` collega il trattamento al registro globale `S.foodPreservationObservations`. Una voce per combinazione alimento–tecnica registra l'ultima applicazione effettiva, riuscita o fallita. Comprende alba, regione, input, output, perdita, risorse, condizioni ambientali presenti e qualità e danno per porzione prodotta. La familiarità prudenziale rimane separata in `r.foodPreservationExperience.applications`, con il limite locale di 8 unità.
- `163-eventlab.jsfrag` inizializza e normalizza `r.foodPreservation`. In assenza di direttive regionali, la normalizzazione copia le vecchie direttive globali in oggetti indipendenti.
- `184-cargo_steps.jsfrag` copia le direttive dell'origine effettiva all'arrivo dei primi coloni in un campo vuoto. I rinforzi di un campo abitato preservano le sue direttive. Il percorso ha una sola origine per viaggio.
- `168-worktutorial.jsfrag` integra il selettore di campo nella sezione esistente. Mostra Attiva, Limitata, Sospesa o In attesa di alimenti, con i relativi impedimenti e l'ultima osservazione globale. I numeri dettagliati sono in Vista tecnica. La fattibilità esposta usa le condizioni correnti prima dei futuri consumi e non costituisce una previsione di successo.
- Manifest, HTML generato, contratti Node e suite Chromium aggiornati.

Build strict, integrità, pipeline locale, audit JavaScript, contratti RICERCA-01, integrazione a 27 asserzioni e 18 controlli Chromium nativi superati. Nel test mirato Chromium, due regioni hanno conservato direttive indipendenti, la colonia ha ereditato quelle dell'origine e i rinforzi hanno rispettato la scelta locale. La memoria della prova fallita è risultata visibile nel secondo campo. Sono passati esportazione, importazione, ricarica e ripristino del backup completo con prosecuzione. Le prove usano scorte e una fondazione controllate attraverso i percorsi originali. Non certificano una migrazione naturale lunga o una nuova scoperta.

## Checklist manuale

1. In due campi abitati, impostare direttive diverse per la carne. Passare da un campo all'altro e verificare che entrambe restino impostate.
2. Eseguire la prima affumicatura in ciascun campo. Verificare il limite locale di 8 unità e controllare che l'ultima osservazione sia condivisa.
3. Esaurire il legname o gli alimenti. Verificare lo stato e la permanenza della scelta, poi reintegrare le scorte.
4. Fondare un campo, cambiare una sua direttiva, inviare rinforzi e ripristinare un backup completo. Verificare che la direttiva locale resti quella scelta.

Depositi, allocazione delle scorte, trasporto dei lotti e gestione delle regioni abbandonate restano nelle fasi dedicate. Il confronto climatico indica il clima regionale registrato e la Vista tecnica espone le condizioni osservate, senza introdurre nuove soglie di sospensione.
