# TEST-01C.1 — Manutenzione del registro

Eseguire dalla radice: `python3 docs/collaudi/analizza-registro.py --out /tmp/test01-evidence`.
Il workflow inventario-test-miociv è di sola lettura, non usa Chromium né dipendenze esterne. Verifica gli identificativi, i duplicati, i nuovi file e i file mancanti. Produce report.json e registro-proposto.json. Il secondo conserva i dati già registrati e aggiunge evidenze statiche; non sovrascrive il registro canonico né pubblica commit automaticamente. Le rinomine richiedono revisione degli ID. Il workflow segnala divergenze con esito non verde; revisionare e registrare i cambiamenti contestualmente al codice. I riferimenti a comandi shell sono frammenti lessicali, non comandi autorizzati. Le dipendenze indirette e i riferimenti dinamici non sono dimostrati dal semplice inventario. Nessuna esclusione adattiva è consentita in C.1.

Trigger iniziale: documenti del registro e workflow sul ramo EFG. L'estensione ai cambiamenti di test e ai gate canonici è parte dell'integrazione C.4, per evitare duplicazioni premature. I test già presenti restano invariati.
