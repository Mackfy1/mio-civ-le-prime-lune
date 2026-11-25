# SAVE-01C.2.6 — architettura della candidata IndexedDB

Base: `95aad9e3834b4c87e85a240fba3d56826fa6dec7`. Documento della candidata, non della release ufficiale. **Certificazione cumulativa in corso**: non promuovere prima dell'esito verde finale e del collaudo manuale.

## Proprietari e archivi

- La shell possiede `MioCivSaveManager`, il coordinatore e l'unico backend autorevole della partita: database **MioCiv-Game-State**, store `snapshots`, record `current`, `previous`, `metadata`. Il JSON rimane una stringa integra; revisione, dimensione e timestamp sono sidecar.
- Il backend nativo C.1 è riutilizzato. Restano transazione atomica, confronto della revisione attesa e successo soltanto su `oncomplete`. Aggiunti `inspect()` di sola lettura per esportare dati corrotti e `repairCurrent` circoscritto al journal del ripristino esplicito: non è una normale scrittura del Gioco. Il journal conserva l'originale prima di qualsiasi riparazione. Le opzioni predefinite del backend rimangono rigorose.
- `experimental/save01c26/authority.js` raccorda il backend e l'adattatore Migration C.2.4b: non duplica SaveManager, CAS o protocollo di migrazione. Il nome del DB di produzione è esplicito; quelli diagnostici precedenti restano separati.
- **MioCiv-SAVE01C25-RestoreJournal** rimane il database del solo journal. Il protocollo C.2.5a è lo stesso, ora in modalità revisioned. La modalità raw serve esclusivamente a terminare un piano precedente prima della prima transizione.
- localStorage conserva progetto editoriale, libreria derivata, preferenze, fence/epoca e ricevuta di transizione `miociv.authoritative.indexeddb/1.0`. Le vecchie chiavi partita sono sorgenti di migrazione in sola lettura: non vengono cancellate o aggiornate e non sono fallback.

## Avvio e migrazione

1. Aprire il backend, leggere la ricevuta e ispezionare la presenza dei record senza creare uno stato di gioco.
2. Se esiste autorità IDB/ricevuta, attivare il raccordo revisionato prima di verificare il journal. Se il DB è verificato vuoto e senza ricevuta, completare un eventuale vecchio journal raw prima della prima migrazione.
3. Recuperare il journal con il lock esclusivo e adottare il fence; non avviare le iframe se il protocollo non si conclude.
4. La prima lettura passa all'adattatore Migration. Un DB valido esistente prevale sempre; soltanto un DB vuoto verificato può consultare la chiave corrente localStorage, e poi quella storica esclusivamente se la corrente manca.
5. La sorgente viene validata e trasferita senza riserializzarla. La ricevuta locale viene registrata soltanto dopo la verifica del commit. Un'interruzione dopo il commit non provoca un secondo trasferimento; un originale ancora presente rimane intatto.
6. `loadAsync()` valida e normalizza una candidata. Il confronto avviene con il documento effettivamente letto, non con la candidata già normalizzata, affinché le modifiche necessarie vengano persistite. Le nuove partite sono normalizzate prima del primo commit; le regole del normalizzatore non sono riscritte.
7. Pubblicare S e installare la geografia soltanto dopo il commit; quindi presentare decisioni, resoconti o tutorial e abilitare le operazioni ordinarie.

La ricevuta permette di distinguere un DB scomparso da una prima installazione. Una copia localStorage divergente viene diagnosticata all'avvio, senza selezionarla o confrontare date. Se il browser elimina contemporaneamente DB, ricevuta e tutte le altre evidenze, non è possibile dimostrare che esistesse una partita più recente: non si promette un recupero impossibile. La sorgente legacy non dimostra da sola che una transizione precedente sia mai avvenuta.

## Commit, revisioni e concorrenza

Ogni commit produttivo usa SaveManager → lock condiviso del ripristino → Migration → CAS nativo IndexedDB. La revisione della sessione cambia soltanto dopo una verifica riuscita. Una sessione obsoleta è bloccata; retry non adotta automaticamente una revisione altrui. Il comando esplicito «Riapri dati autorevoli» avverte della candidata non pubblicata e riavvia la shell.

Un payload identico all'ultimo verificato non provoca un'altra scrittura: il gestore verifica comunque il documento attraverso l'adattatore autorevole e il fence. Non si usa soltanto la cache per certificare un salvataggio. Una ricevuta incerta viene verificata prima di preparare un eventuale payload di pausa diverso, senza ripetere motori o decisioni.

Il test con due sessioni ha dimostrato che il vecchio tick poteva mutare S prima del rifiuto CAS. Il corpo originale dell'alba viene ora elaborato nel contesto RAM già certificato; effetti differiti e decisioni usano gli stessi motori. Una sola candidata completa per alba viene committata e pubblicata. Le albe già confermate restano tali; quella rifiutata è recuperabile e non viene ricalcolata. Questo cambia la cadenza I/O dei blocchi multialba (un checkpoint per alba), non formule, probabilità o ordine dei motori. Il confronto deterministico RAM sync/IDB async verifica stato finale e numero di estrazioni identici.

Il lavoro temporaneo agricolo viene ripristinato sia sullo stato live prima delle attese, sia sulla candidata prima della persistenza. Nuovo mondo DEV e sandbox continuano a usare il manager RAM separato: nessuna scrittura sperimentale raggiunge il database produttivo.

## Ripristino ed esportazioni

Il journal revisionato registra originale, candidato e archivio editoriale. Il lock esclusivo, la verifica della sessione e il fence precedono le scritture; il protocollo riconosce before/after e non sovrascrive revisioni divergenti. Una ripresa al boot usa una nuova sessione, prima di caricare il Gioco.

Esistono esportazioni distinte: partita corrente/backup completo dalla RAM pubblicata, emergenza della candidata o dell'originale, documento IDB corrente esatto e copia precedente. Le letture diagnostiche IDB non adottano la revisione nella sessione. Non esportano una vecchia copia localStorage come se fosse autorevole.

Il recupero della copia precedente richiede conferma esplicita, CAS e invalidazione delle altre sessioni; poi ricarica **l'intera shell**. Ricaricare solo l'iframe lascerebbe il vecchio adattatore bloccato. Metadati con revisione non valida non vengono riparati inventando una revisione: il Gioco rimane in recovery e offre i documenti esportabili.

## Compatibilità e limiti

Le facciate sincrone rimangono per contratti e contesti RAM espliciti, ma il gestore e il driver le rifiutano sul backend produttivo prima di scrivere. Gli ingressi UI residui sono convertiti; la matrice separata ne indica le chiamate effettive. `readRaw()` è solo la copia RAM dell'ultimo documento verificato/originale, utile alla diagnostica; non è il caricamento della partita. L'avvio usa sempre `readAsync()` sull'autorità.

Il validatore è allineato al rinvio di una singola ipotesi non tecnologica già supportato dal motore (choiceId esplicito, scelta valida, deferrable, ledger coerente); i Progetti attivi restano tecnologici. Non cambia il formato né si introduce un nuovo formato storico.

HTTP e file:// sono collaudati separatamente su Chromium Windows, con IndexedDB e Web Locks nativi, nessun server imposto per l'HTML e nessun flag aggiunto per aggirare l'origine. Non è una certificazione di altri browser, crash hardware o quota fisicamente esaurita. Fence e ricevuta richiedono ancora disponibilità della piccola metadata locale: un errore si gestisce fermando l'avvio, non passando a un altro backend.

I profili e database usati nei test sono temporanei e non contengono salvataggi personali. La regressione cumulativa della pipeline rimane un criterio obbligatorio prima della consegna conclusiva.
