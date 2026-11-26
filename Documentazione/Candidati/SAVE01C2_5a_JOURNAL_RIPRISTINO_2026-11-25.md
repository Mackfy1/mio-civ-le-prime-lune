# SAVE-01C.2.5a — Journal isolato e recupero delle scritture distribuite

Base certificata: 5b71643a7613e39059457ac8381964637d20d048, PR #95 in bozza, ramo candidate/ricerca03-prime-abitazioni. C.2.5 viene suddiviso in journal isolato (a) e raccordo operativo (b). LocalStorage rimane il backend del Gioco; nessuna attivazione o migrazione di dati reali.

## Audit mirato del checkpoint

- src/05-script.htmlpart, 138–156: transact conserva il rollback in RAM, scrive in sequenza, verifica e tenta la compensazione in catch. Non può recuperare autonomamente un'interruzione di processo tra due scritture.
- 401–408: store aggiorna l'archivio editoriale prima dei riferimenti in RAM, senza rilettura esplicita. 419–471: syncFromEditorFlow condiviso; il solo ingresso iniziale guida i descrittori async. 488–501, 528–560: debounce editorChanged, cambio vista, ingest, gameDecisionResolved e riconciliazione invocano ancora sync. Il debounce può essere scartato durante busy; occorre preservare una richiesta di riallineamento, senza accodare mutazioni concorrenti. Il rinvio intenzionale su decisione/progetti aperti resta valido: una bozza editoriale persistita non va annullata solo perché non è ancora applicabile al Gioco.
- 597–649: importPortableFile legge e valida, conferma, offre backup, costruisce le entries, sospende il Gioco e la scrittura unload, chiama transact e ricarica. La guardia viene rimossa in catch anche dopo un errore di rollback. La libreria miociv.atlas-project.library/1.0 è dichiarata ma non è una delle entries. Il ripristino futuro deve riconciliare la copia derivata con la fonte editoriale, senza sovrascrivere i dati storici di migrazione.
- 659–680: readiness applicativa e sincronizzazione iniziale già esplicite; il recupero del journal dovrà precedere l'apertura delle iframe e ogni scrittura di avvio. Non inferire assenza del journal da un errore di apertura.
- src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag, 32–62: applyAsync salva il Gioco e successivamente AtlasPersistentLibrary.save; un errore della copia secondaria può mascherare un commit riuscito. Bridge flushSnapshot e tick ancora sync; prepareRestore/cancelRestore gestiscono un booleano. pagehide/visibilitychange richiamano save(true).
- 470–491: activateImportedFixture restringe temporaneamente il catalogo prima di EventLab.evaluateNow; la persistenza intermedia può contenere il catalogo ridotto. Ripristinare sul candidato privato prima della pubblicazione definitiva.
- src/gioco/runtime/189-eventactivationinspectorfix4.jsfrag, 374–378: importFile assegna direttamente S, normalizza, attiva fixture, salva senza controllo esplicito del risultato e annuncia. Riutilizzare staging del nuovo mondo, validazione, geografia coerente, commit e retry. beforeunload rimane sync: l'uscita non deve essere la garanzia primaria di durata dei dati.
- src/gioco/runtime/190-atlaspersistentlibrary.jsfrag, 1–6 e 44–60: libreria derivata localStorage e installFlow con persistenza del Gioco. Separare successo del catalogo applicato da aggiornamento della copia secondaria; evitare una seconda applicazione dopo errore della libreria.
- experimental/save01c24b/migration.js: la revisione della partita resta fissata; un conflitto o una ricevuta incerta non autorizzano una sovrascrittura. Il journal deve operare attraverso il backend revisionato sotto la stessa disciplina di autorità; il raccordo con l'adattatore/sessione rimane da completare.

## Implementazione isolata

Nuovo experimental/save01c25a/restore-journal.js. API MioCivRestoreJournal.create({journal,game,editor,exclusive,allowedKeys,validateGame,validateEditor}); start({id,gameRaw,editorEntries}), resume(), inspect(), exportJournal(). Nessuna installazione nella shell. Riutilizza il contratto read()/write(raw,{expectedRevision}) del backend C.1, con namespace indipendenti per journal e partita. Le chiavi editoriali sono ammesse esplicitamente; le due chiavi originali della partita non possono essere bersagli editoriali.

1. Validazione preventiva dei candidati; copia delle entries prima delle attese. Lettura dei valori e della revisione precedenti.
2. Commit e rilettura esatta di un piano pending persistente, contenente bytes originali/nuovi e revisione di partenza. Nessuna scrittura dei bersagli prima della verifica. Se la quota impedisce il journal, non si inizia il ripristino.
3. Preflight di tutti i bersagli, confronto con before/after e revisione esatta. Conflitti estranei bloccano senza sovrascrittura; non viene scelta la partita dall'alba maggiore.
4. Commit CAS della partita quando necessario; verifica ricevuta e rilettura. Poi scritture editoriali verificate, anche rimozione solo se esplicitamente ammessa. Nessuna riscrittura se già allineate.
5. Verifica finale dei bersagli e marker complete revisionato. Una nuova istanza resume() recupera in avanti un piano pending dal suo contenuto durevole. Non ripete un commit già osservato alla revisione attesa. Non tenta rollback arbitrari di commit confermati. Un nuovo restore viene respinto fino alla conclusione del precedente.
6. Un lock esclusivo iniettato è obbligatorio. Helper webLock usa Web Locks, ifAvailable:true, senza coda; in assenza di lock non si può iniziare. Busy locale aggiuntivo. Un lock non protegge scrittori esterni che non lo rispettano: tutti gli ingressi operativi e le altre istanze devono partecipare prima dell'attivazione. Le vecchie versioni devono essere chiuse/quiescenti.

Il journal contiene dati di salvataggio originali e nuovi; è in un archivio locale separato. Il backend C.1 conserva current/previous: dopo complete il previous può conservare il piano pieno fino al commit successivo. Nessuna promessa di compressione o cancellazione automatica; spazio e conservazione andranno verificati prima dell'attivazione. Non è un protocollo atomico nativo fra due database: rende esplicite e recuperabili le interruzioni, con rifiuto dei conflitti.

## Test effettivi e CI

**40/40 PASS** in esecuzione JavaScript con i sorgenti del componente/scenari e il validatore checkGame estratto dal checkpoint GitHub, doppio CAS controllato, storage/lock RAM. Verificati piano durevole prima degli effetti, prima/dopo commit partita, fra chiavi editoriali, perdita di acknowledgement, marker finale, retry senza nuove revisioni, conflitti su contenuto/revisione, piano invalido, allowlist, ripristino solo partita o solo editor, letture/scritture non confermate, concorrenza e mutazione del piano del chiamante durante await. Il test non certifica IndexedDB nativo.

Il runner Node esegue gli stessi 40 scenari. Il runner Python/Chromium usa backend C.1 nativo, localStorage e Web Locks su origine loopback, profilo temporaneo. Prevede i 40 scenari + 2 verifiche di lock fra schede + interruzione iniettata con reale chiusura/riapertura del profilo (2 verifiche) = 44 controlli obbligatori. Riporta separatamente la capacità di lock fra schede file://; un esito negativo non autorizza l'attivazione su file. La riapertura non simula un crash hardware o un arresto brutale del processo durante una transazione.

Tentativo locale Chromium file:// effettivamente respinto con ERR_BLOCKED_BY_ADMINISTRATOR. Nessun aggiramento. Il collaudo nativo è affidato alla nuova CI; esito non ancora attestato al momento del commit. Nessuna regressione cumulativa locale o campagna naturale ripetuta. Aggiunte le due suite alla pipeline esistente senza rimuovere controlli.

## Dipendenze ancora aperte — C.2.5b/C.2.6

- Collegare il journal alla shell e al backend operativo; recupero obbligatorio prima delle iframe, protezione di tutti gli ingressi e degli autosalvataggi fino alla chiusura verificata, gestione esplicita del conflitto e dell'esportazione di emergenza.
- Convertire importPortableFile/transact, importFile/activateImportedFixture, bridge e tutti gli ingressi di syncFromEditor; riallineare la libreria derivata. Preservare la bozza editoriale valida rinviata a causa di decisioni/progetti.
- Raccordare l'autorità e la revisione del nuovo backend alla sessione. Il recupero del current corrotto quando il backend C.1 non restituisce il raw richiede un ingresso esplicito separato. Il journal non sostituisce tale recupero.
- Verificare il lock effettivo e la persistenza file:// nelle piattaforme di destinazione. Non inferire compatibilità da HTTP o da una prova Linux. La cancellazione totale dell'archivio journal e scrittori non cooperanti non sono risolvibili dal solo componente isolato.
- Nessuna scrittura all'uscita come garanzia primaria; eliminare percorsi sync attivi prima di C.2.6.

Nessun sorgente del Gioco, catalogo, motore, manifest o HTML modificato. L'HTML certificato C.2.4a resta utilizzabile. Nessun merge in main. C.2.5a implementato in isolamento, non ancora certificato nativamente; C.2.5b non implementato in questo checkpoint.
