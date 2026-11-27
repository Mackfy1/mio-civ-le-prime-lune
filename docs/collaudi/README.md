# TEST-01C.1 — Manutenzione del registro

Eseguire dalla radice: `python3 docs/collaudi/analizza-registro.py --out /tmp/test01-evidence`.
Il workflow inventario-test-miociv è di sola lettura, non usa Chromium né dipendenze esterne. Verifica gli identificativi, i duplicati, i nuovi file e i file mancanti. Produce report.json e registro-proposto.json. Il secondo conserva i dati già registrati e aggiunge evidenze statiche; non sovrascrive il registro canonico né pubblica commit automaticamente. Le rinomine richiedono revisione degli ID. Il workflow segnala divergenze con esito non verde; revisionare e registrare i cambiamenti contestualmente al codice. I riferimenti a comandi shell sono frammenti lessicali, non comandi autorizzati. Le dipendenze indirette e i riferimenti dinamici non sono dimostrati dal semplice inventario. Nessuna esclusione adattiva è consentita in C.1.

Trigger iniziale: documenti del registro e workflow sul ramo EFG. L'estensione ai cambiamenti di test e ai gate canonici è parte dell'integrazione C.4, per evitare duplicazioni premature. I test già presenti restano invariati.

## Inventario esteso
Include i collaudi storici di Test/Candidati, il verificatore base e l'analizzatore stesso. Il comando B14B5_GENERATED è un file temporaneo creato dal workflow storico a partire da COLLAUDO_B14B_4_FINAL; non va trattato come script autonomo mancante. L'opzione --emit-evidence rende disponibili righe JSON per la revisione iniziale del registro; non autorizza aggiornamenti automatici. Gli import locali rilevati e i riferimenti letterali sono candidati, non una chiusura transitiva verificata. Gli hash dei test consentono di rilevare evidenze da rivedere senza costringere a riscrivere il registro per modifiche estetiche del gioco.

## Evidenze recepite
Run 45969189194, commit 003f9e22d9aaf2fc63553d509aec8f081ff45571: 125 script, 58 workflow, nessun errore di inventario, scansione, sintassi Python o comando irrisolto. Il registro conserva riferimenti, import, segnali browser, hash dei sorgenti e SHA dell'evidenza. I frammenti shell non sono comandi autonomi autorizzati. L'emissione dettagliata nel log è facoltativa; l'artifact contiene sempre le evidenze. I gruppi condivisi build.py e browser_operation_wait.py sono candidati al riuso, non giustificano esclusioni. La chiusura semantica delle dipendenze e il piano di esecuzione spettano a C.2/C.3.
