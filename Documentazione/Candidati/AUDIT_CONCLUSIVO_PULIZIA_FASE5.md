# PR #83 — Inventario conclusivo dei residui Fase 5

Base esaminata: `1d5ccb26809fdadc4495b4132da891e6322d6353`. Il [run 41731324437](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/41731324437) è concluso con successo. Il job build-lossless ha superato integrità, pipeline, audit JS, contratti, integrazione e collaudo browser persistente.

## Metodo e perimetro

Inventario guidato dall'ordine di `ModularizzazioneFase5/manifest.json`. Letti per la scansione 282 percorsi distinti, 255 frammenti JS, 12 HTML interni e 15 parti del contenitore. Ricerca su tutti i frammenti di consumatori, ID statici e generati, ingressi di listener, API esposte, chiavi di persistenza e formati importati. Verifica mirata delle closure, dei call site, dell'ordine dei frame e delle letture dei dati. La ricerca è un filtro di ricognizione, non una dimostrazione globale di raggiungibilità. Per questa sessione non sono state applicate rimozioni e non è stata ricompilata la candidata.

## Rimozione sicura

| File relativo a src | Simboli e riferimenti | Evidenza | Rischio |
|---|---|---|---|
| `05-script.htmlpart` | `originalGameBackupSource`, dichiarazione e assegnazione nel ripiego legacy | Binding locale della closure, due scritture e nessuna lettura, nessuna esposizione o serializzazione. La decisione effettiva legge `originalGameBackupRaw` e alimenta `hadSavedGameAtBoot`. È rimovibile la sola etichetta della sorgente, non le letture dello storage. | Minimo. Mantenere la sequenza di lettura del salvataggio. |
| `atlante/065-part.jsfrag` | Blocco condizionale `window.AtlasBridge519.onCatalogChanged` | Le tre occorrenze attive di `AtlasBridge519` sono nel solo blocco che lo legge o intercetta. I produttori appartengono alle versioni storiche. La shell monta il template Fase 5 in un frame proprio e i dati importati passano da JSON e validatori. Gli ingressi attivi sono gli intercettori di `apply/install` e i listener delegati, da conservare. | Basso nel prodotto distribuito. Un'iniezione esterna del vecchio oggetto è fuori dal percorso supportato. |

## Da approfondire

| File relativo a src | Simboli e riferimenti | Evidenza e decisione | Rischio |
|---|---|---|---|
| `atlante/runtime/055-first_voice_source_text.jsfrag` | Prima closure delle istituzioni, `ui()`, `institutionCatalogButton` | È il residuo più esteso. L'unico bootstrap è condizionato a `!studio`, mentre `studio` legge `window.AtlasCatalogAPI`, pubblicata prima da `042`. Lo Studio corrente usa un renderer dedicato con `mount/render`. La closure storica condivide però anche `current/install/validate` con il progetto attivo. Isolare in futuro la sola UI e verificare il comportamento quando il ponte non si inizializza. | Medio. Un taglio della closure intera romperebbe dati e import; la rimozione del solo renderer cambia il ripiego di avvio se l'API manca. |
| `atlante/runtime/042-unifiedcatalogrules44.jsfrag` | `msg`, `catalog44Message` | L'ID non ha un produttore nei frammenti attivi. La chiamata resta nel catch di inizializzazione. L'eventuale rimozione richiede separare il messaggio ormai invisibile dal retry di validazione. | Basso nel percorso normale, incerto nell'avvio degradato. |
| `atlante/runtime/042-*.jsfrag`, `gioco/runtime/147-*.jsfrag` | `asNative` | Due definizioni senza chiamate dirette rilevate. Appartengono agli oggetti che implementano i contratti catalogo; non è stata esclusa una dipendenza del formato o di un chiamante dinamico. | Compatibilità di export/import. Mantenere finché non è disponibile una matrice dei formati e dei consumatori. |
| `atlante/065-part.jsfrag` | Listener delegati `change/click/keyup` e intercettori `apply/install` | Più segnali possono convergere sullo stesso editorChanged. I listener coprono modifiche DOM che non necessariamente passano dagli intercettori. | Temporizzazione e sincronizzazione. Evitare deduplicazione senza traccia per tipo di modifica. |

## Da conservare

| File relativo a src | Simboli e riferimenti | Uso e rischio |
|---|---|---|
| `atlante/021-part.jsfrag`, `atlante/runtime/052-narrativecategories.jsfrag` | Listener di errore e `studioBoot` | Diagnostica prima dell'avvio; il nodo può essere rimosso solo dopo il montaggio. La mancanza del nodo a regime non prova l'inutilità del percorso di errore. |
| `atlante/runtime/043-atlasuniversalregistry.jsfrag`, `052-narrativecategories.jsfrag` | `AtlasUniversalRegistry.data` | Letto nello Studio durante l'inizializzazione. Il registro Gioco appartiene a un altro frame. L'eliminazione del binding aveva già impedito l'avvio nel secondo gruppo. |
| `05-script.htmlpart` | `legacyGameKey`, `originalGameBackupRaw`, `makePortableArchive/importPortableFile`, recupero catalogo | Dati ancora letti o trasportati nel backup, ripristino transazionale, rilevamento salvataggio al boot e gestione di dati illeggibili. La nomenclatura legacy non li rende codice morto. |
| `atlante/runtime/052-narrativecategories.jsfrag`, `055-first_voice_source_text.jsfrag` | `importDiagnostic`, `importFile`, UI Istituzioni `mount/render` | Listener attivi e montaggio dinamico. Accettano diagnostica, cataloghi o progetti dichiarativi e usano le API condivise. Il renderer istituzioni nativo è distinto dall'UI di ripiego. |
| `gioco/runtime/189-eventactivationinspectorfix4.jsfrag`, `196-mio_civ_save_before_restore.jsfrag`, `atlante/065-part.jsfrag` | `mcDiag*`, `demographyAuditTrace`, `MioCivEventTestV5` | Il tick confronta variazioni demografiche e registra anomalie. Lo Studio espone il test evento e il Gioco riconosce le fixture importate. Funzioni diagnostiche raggiungibili o coinvolte nello stato. |
| Gioco e Atlante, rispettivi validatori, registri, contratti e dispatcher | Implementazioni parallele | I template eseguono in documenti separati. Le copie servono consumatori diversi. Una deduplicazione richiederebbe cambiare l'architettura o il contratto tra frame. |

## Valutazione

La pulizia conservativa può considerarsi conclusa per la PR #83. Rimangono due microresidui con evidenza sufficiente, senza un altro blocco importante che sia dimostrabilmente eliminabile senza effetti. Il renderer istituzioni di ripiego è il candidato più consistente da isolare in un lavoro distinto, con test specifico di avvio degradato. Il catalogo, i salvataggi, la diagnostica e i contratti non sono oggetto di ulteriori rimozioni in questa sessione.
