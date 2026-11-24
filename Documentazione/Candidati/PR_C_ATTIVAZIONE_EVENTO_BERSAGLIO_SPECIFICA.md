# PR C — Attivazione mirata dell'evento bersaglio nello scenario sviluppatore

**Stato:** specifica iniziale; implementazione NON ancora eseguita.  
**Dipendenza:** PR #87, commit `0e0e4802a8c89e05020c81ced13b6fbd025a9c1d`, a sua volta dipendente da PR #86.  
**Base temporanea:** `sviluppo/atlante-testa-evento-configuratore-b`. Non fare merge in `main` finché le PR precedenti non siano consolidate e testate.

## Obiettivo

Quando si prepara un evento dalla scheda Verifica dell'Atlante con **Prepara partita di test**, la PR B apre il configuratore sviluppatore con requisiti rappresentabili precompilati e sempre editabili. La PR C deve, **solo dopo la conferma e la generazione riuscita della nuova partita sintetica**, tentare una volta l'attivazione **dell'evento bersaglio** con il dispatcher EventLab reale e comunicare l'esito; se il motore genera una decisione, mostrare la finestra di scelta ordinaria.

**Non falsificare prerequisiti, calendario, probabilità o dati storici.** Un tentativo reale può terminare con evento non attivato. L'utente deve poter capire esattamente perché.

## Codice da verificare prima di cambiare

- `ModularizzazioneFase5/src/gioco/runtime/188-metricsengine.jsfrag`: `devEventSuggestion`, `developerNextStep`, `applyDeveloperSetup(initializing)`, `devStartNew`, avvio/generazione asincrona o differita della nuova partita e annotazione `S.devConfiguration.eventTarget`.
- `ModularizzazioneFase5/src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`: `MioCivEventTestV5.prepare`, `run`, `activateImportedFixture`; esiste un precedente tentativo su fixture importata che isola il catalogo `S.unifiedCatalog.events=[event]` e invoca `EventLab.evaluateNow()`. Studiare se questo sia riutilizzabile in sicurezza evitando doppi tentativi o duplicazione di regole.
- `ModularizzazioneFase5/src/gioco`: dispatcher `EventLab.evaluateNow`, ciclo di generazione e inizializzazione, eventuali effetti di `S.pending`, popup decisioni e salvataggio.
- `ModularizzazioneFase5/src/05-script.htmlpart` e `src/atlante/065-part.jsfrag`: interfaccia di avvio della PR B. Non sostituire i test guidato/naturale.

## Contratto dell'esperimento

1. Persistenza minima e versionata del **bersaglio** nella configurazione DEV sintetica (id, origine Atlante, momento/tipo di test, stato `pending|attempted|activated|not-eligible|unsupported|error`), senza spostare testo o codice dell'evento nei salvataggi.
2. Mai avviare il tentativo per una **partita ordinaria**, apertura manuale del configuratore, applicazione a partita corrente senza bersaglio, caricamento di salvataggio non sintetico o click su diagnostica.
3. L'attivazione deve avvenire **una sola volta**, dopo che mondo, popolazione, lotti, tecnologie e conoscenze del draft sono effettivamente applicati; l'evento va cercato nell'unico catalogo installato. Se il ciclo di avvio comporta fasi asincrone, agganciare il momento reale di completamento e non utilizzare timer arbitrari.
4. Verificare catalogo, ID e supporto; bloccare eventi nativi/trigger proprietari o altre categorie non sicure, spiegandone il motivo.
5. Tentare **esattamente il bersaglio**, senza attivare eventi concorrenti. Riutilizzare `EventLab.evaluateNow()` e i controlli originali. Se l'isolamento del catalogo è necessario, ripristinarlo in `finally` anche se `S` cambia riferimento o l'evento crea una decisione.
6. Se calendario/tempi, storia lavorativa, attrezzature, precedenti eventi o altri prerequisiti mancano: **non alterarli di nascosto**; lasciare non attivato e produrre diagnosi. In particolare l'evento canonico **Le pelli che non bastano** presenta esperienza storica/recente, albe di pratica, attrezzature e stati tecnologici che la PR B oggi non può preparare. Non deve risultare attivo solo perché abbiamo cliccato Testa evento.
7. La probabilità dell'evento deve seguire le regole reali; se non viene estratto, distinguere chiaramente `requisiti soddisfatti ma non estratto` da `requisiti non soddisfatti`, ove osservabile senza mutare il motore. Non forzare al 100% la probabilità per mascherare il risultato.
8. Se viene generata `S.pending`, aprire la normale schermata di scelta. Un eventuale evento già pendente non va sovrascritto.
9. Conservare la partita simulata e il relativo bersaglio in salvataggio/caricamento, ma senza innescare di nuovo il tentativo dopo reload. Il ledger eventi deve rimanere consistente.

## UX e diagnostica

Mostrare nell'interfaccia DEV un pannello chiaramente etichettato **Test evento sintetico**, con evento, stato, data del tentativo, requisiti mancanti (identificatore e versione leggibile ove presente), motivo di non attivazione e invito a correggere la configurazione o progredire naturalmente. Non dichiarare mai l'evento «attivato» se il dispatcher non ha creato una vera decisione.

Per gli eventi con tutti i prerequisiti soddisfatti, l'esito attivato deve essere visibile ed eventualmente aprire la scelta. Se un evento non è supportato, lo stato deve essere esplicito senza manipolazione.

## Test obbligatori

- Evento controllato, supportato, con prerequisiti soddisfatti e calendario/probabilità compatibili: esattamente una decisione prodotta dal dispatcher reale, nessun secondo evento.
- Evento supportato ma requisito mancante: nessuna decisione, elenco mancanze e nessun bypass.
- Evento con probabilità non garantita: comportamento onesto e determinabile rispetto alla seed, nessun forcing nascosto.
- Evento nativo / trigger proprietario / ID inesistente: rifiuto esplicito.
- Evento con scelta già pendente: nessuna sovrascrittura.
- Nuova partita ordinaria, modalità DEV senza target, diagnostica naturale/guidata: nessuna attivazione mirata.
- Salvataggio e ricaricamento del test: nessuna riattivazione o duplicazione di effetti.
- Conferma → Modifica → Conferma e modifica di suggerimenti della PR B: il target sopravvive, ma i requisiti sono rivalutati sul nuovo stato.
- Catalogo canonico di 91 eventi invariato, nessuna lettura/esecuzione da JSON narrativi, nessuna mutazione della partita naturale prima della creazione del test.
- Build da 282 frammenti, integrità, contratti, test di integrazione, Chromium, pipeline, test browser mirati. Distinguere test realmente eseguiti da quelli mancanti.

**Consegna:** aggiornare questa PR in bozza con codice sorgente modulare, dist HTML candidato, manifest e rapporto tecnico; non modificare direttamente la versione definitiva, non effettuare merge in `main`.

## Dipendenze e limiti da non confondere

La **PR C** aggiunge l'attivazione mirata, **non** gli adattatori mancanti della PR B. L'inizializzazione sicura di esperienza lavorativa, pratica storica, attrezzature, costruzioni e altri prerequisiti complessi rimane lavoro separato e richiede verifica dei motori. La PR C deve funzionare correttamente anche quando tali requisiti non sono soddisfatti.
