# PR B — Collegamento Atlante → configuratore sviluppatore

**Stato:** specifica di avvio, implementazione NON ANCORA ESEGUITA.  
**Dipendenza:** PR #86 (configuratore sviluppatore), commit base `25380951170ef5969f0a0954f2db4192f090d388`.  
**Merge target temporaneo:** `sviluppo/configuratore-sviluppatore-a`; dopo merge della #86 in `main`, aggiornare la base di questa PR su `main` e verificare il diff prima di integrarla.  
**Confine:** PR B prepara configurazione e navigazione; PR C eseguirà il tentativo automatico di attivazione del singolo evento, dopo la creazione dello scenario. Nessuna attivazione automatica ora.

## Obiettivo verificabile

Da una scheda evento dell'Atlante, il comando **Testa evento → Prepara partita** deve mostrare la schermata sviluppatore del Gioco già precompilata con le condizioni iniziali *rappresentabili attraverso parametri verificati*. L'utente può modificare ogni campo supportato, verificare la configurazione e scegliere **Nuovo scenario di test · usa configurazione**. Il gioco deve partire con gli stessi dati del draft confermato. I requisiti non precompilabili devono comparire come mancanti/non supportati, non essere falsificati.

## Punti del codice già identificati

- `src/atlante/065-part.jsfrag`: oggi `data-mctest="guided"` / `natural` chiama `window.parent.MioCivShell.testEvent(id,mode)`, ottenendo rapporto ed eventuale salvataggio sintetico. **Non eliminare** queste funzioni; aggiungere il nuovo percorso come azione distinta, chiaramente nominata.
- `src/05-script.htmlpart`: `window.MioCivShell` è congelata; aggiungere qui un'API tipizzata e validata `prepareEventScenario(id,mode)` che utilizzi gli iframe già pronti e apra il tab Gioco. Non accedere dall'Atlante allo stato `S` o ai motori direttamente.
- `src/gioco/runtime/188-metricsengine.jsfrag`: `showDeveloperSetup(fromMenu,initialDraft)` valida attualmente il draft completo tramite `validDeveloperDraft`; è necessario un **adapter** per tradurre un profilo suggerito parziale in un draft completo generato da `newDeveloperDraft()`. Se il payload non è valido, fallire esplicitamente, senza ricadere silenziosamente sui valori ordinari. Assicurarsi che il wrapper diagnostico di `196-mio_civ_save_before_restore.jsfrag` continui a funzionare.
- `src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`: `MioCivEventTestV5.run` offre la diagnostica isolata e `seedScenario` prepara stati sintetici potenzialmente più ampi di quelli supportati dal configuratore. **Non importare direttamente `scenarioSave` nel percorso PR B.** Separare condizioni conosciute, suggerimenti sicuri e condizioni non rappresentabili. Non alterare `S` della partita durante la preparazione.

## Contratto dati

Definire un contratto versionato (nome suggerito `miociv-atlas-developer-suggestion/1.0`) con `eventId`, `mode`, `origin:'atlas'`, `suggested`, `prerequisites`, `unsupported`.

- `suggested` è un *subset* validato dei campi già implementati nel draft sviluppatore (popolazione, seme, modalità mondo, scorte, quantità per categoria, abilità, tecnologie, botanica, sementi, autorizzazione), **solo quando il requisito dell'evento ammette tale mappatura**.
- Per ogni requisito registrare: identificatore/op/compare/target, valore effettivo se diagnosticabile, stato (`preparato`, `modificabile`, `non_supportato`), motivazione e campo corrispondente quando esiste.
- Per `day.gte` e altre condizioni temporali: **non** scrivere direttamente l'alba nello stato, perché la PR A non ha un inizializzatore temporale sicuro; mostrarle come non precompilabili in PR B.
- Per eventi precedenti, esperienze, attrezzature, geologia, costruzioni, storici, Progetti e contratti nativi: nessuna simulazione nascosta. Classificare come non supportati sino a quando esista un adattatore verificato.
- Non preparare come prerequisito ciò che è un **risultato** dell'evento. Evitare scoperte tecnologiche anticipate.
- Validare tutti gli ID contro il catalogo effettivamente installato nel Gioco. Non considerare automaticamente supportati i trigger proprietari.

## Flusso UI

1. Atlante: scegliere evento → cliccare **Prepara partita di test** (affiancare a diagnosi guidata e naturale già esistenti).
2. Shell: sincronizzare/verificare catalogo e inoltrare evento al Gioco mediante API esplicita (no trasferimento JSON di salvataggio).
3. Gioco: costruire draft ordinario, effettuare merge soltanto dei suggerimenti con mapping certo, validare schema, aprire `devSetupScreen` senza perdere precompilazione.
4. Evidenziare evento bersaglio, prerequisiti disponibili/non supportati e origine sintetica degli eventuali suggerimenti. Aprire automaticamente le sezioni con valori suggeriti. Non mostrare false conferme di attivabilità.
5. Consentire a utente di cambiare qualsiasi parametro implementato, verificare e confermare. Preservare `Conferma → Modifica → Conferma`.
6. L'azione finale per PR B è **avviare un normale nuovo scenario sviluppatore con il draft**, senza tentare automaticamente `EventLab.evaluateNow` sul bersaglio. La PR C aggiungerà il tentativo automatico e l'apertura della finestra evento.

## Regressioni e criteri di accettazione

- Catalogo canonico di 91 eventi invariato, nessun codice eseguibile estratto da JSON evento.
- La diagnostica esistente guidata/naturale ed export JSON funzionano come prima.
- ID valido / inesistente, catalogo non sincronizzato, eventi nativi/trigger proprietari: errore o limite esplicito, nessun falso successo.
- Preparare evento con prerequisito mappabile: campo precompilato visibile, editabile e applicato solo dopo conferma e avvio.
- Preparare evento con condizioni non mappabili: elenco onesto, campo non falsificato, possibilità di giocare.
- L'azione non modifica la partita corrente prima della conferma.
- Roundtrip conferma/modifica e profili JSON continuano a funzionare; risorse/coorti e salvataggi non regrediscono.
- Build 282 frammenti, integrità, contratti, 27 test integrazione, 18 test Chromium, prove specifiche Atlante→Gioco, navigazione e assenza di errori JavaScript.
- Documentare test eseguiti e mancanti, diff, commit, HTML candidato. Nessun merge in `main` senza collaudo manuale.

## Vincoli

Leggere prima `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `STATO_PROGETTO.md` e manifest nei percorsi effettivi. Mantenere motori esistenti, catalogo, persistenza e architettura modulare. Non aggiungere un secondo configuratore, non creare doppie applicazioni di effetti, non modificare l'HTML ufficiale STEP12 direttamente.

**Questa specifica prepara il lavoro: la PR non deve essere presentata come implementata fino a quando codice, build e collaudi siano effettivamente aggiunti.**
