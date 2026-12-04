# SAVE-01C.2.5b — Raccordo operativo del journal, ripristino e sincronizzazione

Base: f2e1a458a6108fa5d40a0bca501a0f350b782f8a (C.2.5a, CI 45689586296 SUCCESS, probe Linux Chromium file:// positivo). PR #95 in bozza. Partita ancora in localStorage. Nessuna migrazione o attivazione del database della partita. Il database IndexedDB separato MioCiv-SAVE01C25-RestoreJournal contiene esclusivamente il journal di ripristino.

## Interventi
- Il journal C.2.5a conserva il contratto revisioned preesistente, con nuovo modo raw esplicito per la transizione localStorage: confronto esatto before/after, nessuna finta revisione, compare-and-write sotto la barriera cooperativa. La chiave storica è ammessa solo in questa modalità, esclusivamente per inserimento se assente. La chiave della partita non può diventare un bersaglio editoriale.
- restore-runtime.js coordina il lock esclusivo, la preparazione del piano, la ripresa al boot e il fence durevole (epoca). Il journal è sempre ispezionato prima dell'apertura delle iframe e prima delle scritture di avvio. In caso di conflitto o incertezza, nessun avvio normale; azioni di riapertura e export. I commit async ordinari usano il lock condiviso e verificano l'epoca; le facciate sync transitorie verificano l'epoca ma non possono acquisire Web Locks in modo atomico. Nessun retry ordinario durante un restore sospeso. Un'altra scheda cooperativa con epoca obsoleta viene bloccata.
- importPortableFile mantiene validazione, conferma, backup e pausa; usa transactAsync reale, include la libreria Atlante derivata, rifiuta annullamento della guardia in presenza di piano pendente, riapre dopo conferma. Durante restore l'Atlante è inerte. Il journal può contenere un originale della partita non parseabile, senza normalizzarlo; il candidato è validato. La funzione transact sync storica rimane per i contratti e le API transitorie, non è l'ingresso del ripristino UI.
- syncFromEditorAsync con driver condiviso: debounce e riconciliazione dopo busy, cambio vista, inizializzazione, riconciliazione manuale e applicazione delle decisioni/scoperte async. Il progetto editoriale è verificato in storage prima di aggiornare i riferimenti. Persistenza editoriale valida rinviata quando progetti/decisioni proteggono il catalogo. In caso di errore della libreria derivata il commit del Gioco rimane confermato; la libreria è riconciliabile senza nuovo commit della partita. Nuovo mondo usa la fonte canonica shell prima della copia derivata. Importazione catalogo/progetto dal Gioco via ingestAsync. Conservate sync/ingest/apply/tick/flushSnapshot sync per test/percorsi transitori; aggiunte varianti async.
- importFile prepara e normalizza una candidata con geografia isolata, usa il preparatore fixture con SaveManager RAM privato, ripristina il catalogo completo prima dell'unica scrittura finale reale. Pubblica dopo commit. Retry della candidata, nessuna seconda attivazione. Nessun salvataggio sincrono da beforeunload/pagehide/visibilitychange.
- Nessuna modifica ai cataloghi (99 eventi, 71 tecnologie), formule, motori o formato JSON della partita.

## Verifiche effettive prima del commit
20/20 controlli contrattuali eseguiti in JavaScript sul nuovo runtime e sul SaveManager originale modificato estratti dai sorgenti effettivi, con CAS, localStorage e Web Locks controllati (non nativi). Copia originale, protezione chiave storica, journal pendente, recupero senza scrittura ripetuta, quota, conflitti, fence e lock condiviso. Ripetuti 40/40 scenari del journal revisioned con backend controllato. Build per sostituzione univoca dei 5 frammenti nel blob HTML certificato, hash SHA-256 della base verificato, serializzazione manifest rispettata, sintassi di tutti e 10 gli script verificata. Il builder Python e l'integrità completa devono essere confermati in CI. Il browser nativo locale non è stato rieseguito in questa lavorazione, dati i precedenti blocchi amministrativi. Aggiunto test Chromium di prodotto su shell/iframe, import ritardato/fallito/retry, sincronizzazione e libreria, lifecycle, interruzione dopo commit e recupero nativo al reload, sessione obsoleta. Adeguate quattro sole attese del collaudo storico browser nativo, senza rimozione delle asserzioni. Nessuna campagna naturale locale ripetuta. CI non ancora attestata.

## Artefatto
dist/MioCiv_SAVE01C2_5b_RIPRISTINO_SYNC_CANDIDATO_2026-11-25.html, 3436512 byte, SHA-256 d5281405938346d5e8b8302664d27f36982d2ea86fa128afbada8a6c05f13d11. Manifest aggiornato; HTML C.2.4a e C.2.5a precedenti preservati.

## Limiti espliciti per certificazione e C.2.6
- La modalità raw non ha CAS nativo di localStorage fra scrittori non cooperanti. Il fence e Web Locks proteggono le operazioni partecipanti; vecchie versioni vanno chiuse. Facciate sync di compatibilità e import/reset narrativi storici residui devono essere disabilitati o convertiti prima di attivare IndexedDB. Le copie editoriali native dell'Atlante rimangono sincrone. 
- Il journal usa IndexedDB già adesso, ma solo come archivio di ripristino separato. Se il journal/lock non è accessibile, l'avvio fallisce chiuso; non è certificato Windows file:// in questo blocco. 
- C.2.6 deve integrare la modalità revisioned con il backend autorevole della partita, la migrazione, la riconciliazione della sessione/adattatore, il recupero esplicito da current corrotto e l'export del dato autorevole. Non interpretare la scomparsa di IDB come nuova partita. 
- I dati di journal precedenti possono contenere i payload integrali: compressione e politica di conservazione future. Nessuna certificazione di crash hardware, quota realmente esaurita, altri browser o versioni non cooperative.
- Il controllo build completo e i test cumulativi sono demandati alla pipeline. Nessun merge in main.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_5b_RIPRISTINO_SYNC_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_5b_RIPRISTINO_SYNC_CANDIDATO_2026-11-25.html)
