# TEST-01 — Sistema canonico di collaudo adattivo

## Stato
Principio progettuale approvato il 27 novembre 2026. TEST-01A operativo e validato sul ramo candidate/ricerca03-efg (run 45966485008, commit a15162069fa426c1b42e6344b99b5ffe3ac132a7). TEST-01C da implementare; TEST-01B da completare. La presente specifica non certifica l'implementazione del selettore.

## Principio permanente
Ogni modifica deve ricevere il minimo insieme di controlli sufficiente a verificare la modifica e le sue dipendenze, senza diminuire la qualità della validazione. GitHub è la fonte canonica; i risultati devono essere riproducibili sul commit verificato. Non è ammesso dichiarare PASS per controlli non eseguiti. In caso di classificazione incerta, dipendenze sconosciute o dati mancanti, ampliare la copertura.

## Livelli
- L0: documentazione; controlli documentali, senza Chromium, salvo modifiche a specifiche che alterino i contratti di accettazione.
- L1: testi, etichette, impaginazione; integrità, sintassi e verifica del componente modificato; Chromium se necessario per accertare il rendering.
- L2: interfaccia e funzionalità circoscritte; contratti pertinenti e scenari Chromium mirati.
- L3: motori, tecnologie, regole e meccaniche; contratti e regressioni dei sistemi interessati, comprese dipendenze indirette.
- L4: architettura, persistenza trasversale, cambiamenti non classificabili e consolidamento in main; regressione canonica completa.

## Registro canonico
Un registro versionato deve associare a ogni test ID stabile, comando, ambito, dipendenze dirette e indirette, necessità di browser, livello minimo, requisiti coperti e durata osservata (se disponibile). I test nuovi devono essere registrati contestualmente. Nessuna cancellazione indiscriminata dei controlli storici. Inventario e validazione del registro devono rilevare test mancanti e riferimenti inesistenti.

## Selezione
Calcolare il diff reale rispetto alla base appropriata (merge-base della PR o commit precedente per push; per candidati non ancora certificati includere tutte le modifiche non validate). Considerare aggiunte, cancellazioni e rinomine; base assente, diff incompleto, modifiche al selettore o al registro richiedono copertura prudenziale. Il livello può essere innalzato esplicitamente, non abbassato per eludere controlli. Esporre motivazioni, test selezionati ed esclusi, SHA e base nel rapporto. Non classificare la sola estensione o il messaggio del commit come prova di assenza di impatto. Gli HTML generati non sostituiscono il diff dei sorgenti e devono essere verificati contro il manifest.

Esempi: testo evento → catalogo e visualizzazione; pulsante → rendering e interazione; diario → Progetti e separazione tecnica/DEV; formula ricerca → motore, LAB-08, consumi; sale → produzione, risorse, lavoro e conservazione; migrazione → popolazione, trasferimenti, risorse e salvataggi; dispatcher → eventi, persistenza e concorrenza; IndexedDB → regressione completa. 

## Efficienza
Riutilizzare i workflow e i test esistenti, deduplicare comandi nel piano, compilare la candidata canonica una sola volta per esecuzione ove compatibile con i contratti di riproducibilità, installare Chromium soltanto quando necessario, valutare cache con chiavi versionate e senza aggravare la quota di storage. Fallire anticipatamente su prerequisiti bloccanti. Annullare run intermedi obsoleti solo se non necessari alla certificazione di un commit. Conservare log sintetici e tempi per test; screenshot, trace e artefatti pesanti soprattutto in caso di anomalie, con retention breve. Evitare duplicazione di HTML già pubblicati. Parallelizzare solo quando vantaggioso per tempo e consumo complessivi. Suddividere il preparatore DEV dei 99 eventi in gruppi pertinenti preservando la copertura totale in L4.

## Manutenibilità e riuso — requisiti canonici TEST-R
Il costo complessivo del collaudo comprende esecuzione, scrittura, revisione e manutenzione. Ridurre tutti questi costi senza ridurre la copertura necessaria. Non imporre una riscrittura dei test a ogni modifica del gioco.

- **TEST-R01 — Identificativi funzionali stabili.** Privilegiare ruoli accessibili e identificativi semantici stabili per i controlli dell'interfaccia; introdurre identificativi dedicati soltanto dove necessario. Non ancorare i test funzionali a testi narrativi, colori, coordinate, classi decorative o ordine accidentale. Verificare esplicitamente testi e aspetto quando costituiscono il requisito.
- **TEST-R02 — Scenari riutilizzabili.** Condividere fixture, avvio browser, attesa del completamento delle operazioni, preparazione dello stato, salvataggio/riapertura e raccolta diagnostica tramite helper comuni. Riacquisire elementi DOM dopo il rendering. Isolare i casi, evitare dipendenze dall'ordine, usare scenari deterministici quando possibile; conservare anche percorsi reali end-to-end.
- **TEST-R03 — Test parametrici.** Applicare contratti comuni ai cataloghi canonici di tecnologie, eventi, sperimentazioni, produzione, costruzione, migrazioni e interfaccia. Aggiungere casi specifici solo per comportamenti nuovi o regressioni non coperte. Parametrizzare gruppi e scenari senza perdere identificativi stabili e risultati per caso; consentire al selettore di scegliere sottoinsiemi pertinenti. Verificare anche la completezza del catalogo, senza duplicare manualmente ogni elemento.
- **TEST-R04 — Oracoli indipendenti.** Non calcolare il risultato atteso invocando la stessa formula o funzione verificata. Usare invarianti, casi limite, valori di riferimento approvati e modelli indipendenti ove opportuno. I cataloghi sono input del test, non prova automatica della correttezza dei propri dati. Non aggiornare automaticamente aspettative per rendere verde un test.
- **TEST-R05 — Manutenzione proporzionata.** Modificare un test quando cambia legittimamente il comportamento atteso, il contratto di interazione o manca copertura. Correggere i test fragili senza attenuare le asserzioni; per bug aggiungere una regressione minima se non già coperta. Preferire estendere una famiglia esistente anziché creare script duplicati. Conservare controlli storici finché la sostituzione equivalente non è dimostrata.

### Accettazione della manutenibilità
In C.1-C.5 censire famiglie, helper e duplicazioni, distinguendo script riusabili da scenari specializzati. In C.5 dimostrare almeno: una variazione estetica/testuale che non richiede riscrittura di un test funzionale; un nuovo elemento di catalogo verificato da un contratto parametrico senza nuovo script dedicato; un comportamento innovativo che richiede un caso specifico; rilevazione di un risultato volutamente errato da parte di un oracolo indipendente; conservazione della copertura dopo eventuale refactoring. Misurare ove possibile durata, numero di script/casi e interventi di manutenzione; non fissare riduzioni numeriche arbitrarie. Applicare gradualmente ai test esistenti, senza riscrittura massiva preventiva o modifica dei motori per far passare i test.

## Protezioni e accettazione
Non alterare main o le sue regole senza verifica esplicita. I controlli storici verifica-build e prova-browser risultano associati alle informazioni sintetiche di protezione; la configurazione completa non è accessibile all'integrazione. Mantenerli finché non sia verificata una migrazione sicura. Regressione completa obbligatoria sul candidato finale prima del merge approvato, non sostituita da profili mirati. Nessun cambiamento a formule, bilanciamento, catalogo o persistenza per ottimizzare i test. Preservare i riscontri manuali e distinguere test funzionali, browser e valutazioni narrative. Nessun uso di Codex/Work necessario per le esecuzioni GitHub.

## Pacchetti
- C.1 inventario e registro canonico;
- C.2 analisi diff e classificazione;
- C.3 selezione, dipendenze, fallback e rapporti;
- C.4 integrazione nei workflow esistenti e ottimizzazione risorse;
- C.5 test del selettore (documenti, testo, UI, motori, persistenza, modifiche miste, rinomine, file sconosciuti, diff incompleto, consolidamento, modifiche al selettore), misurazione tempi e confronto con suite completa.
- B: mappatura e completamento delle 21 verifiche RICERCA-03-EFG.

## Criteri di completamento
Registro coerente; ogni scenario di classificazione verificato; nessun test pertinente omesso nei casi controllati; fallback completo per incertezza; rapporti con PASS/FAIL/SKIP motivati; durate misurate, non promesse; regressione canonica verde prima del consolidamento. Le stime precedenti non sono soglie contrattuali. 
