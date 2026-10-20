# Copertura delle 43 schede native — 20 ottobre 2026

## Ultimo blocco: 11 schede narrative o informative
- Cronache: `un-animale-nei-dintorni`, `la-vita-segue-il-suo-corso`, `prelievo-scorte-spedizione`.
- Avvisi non numerici già riconosciuti: `rimedi-insufficienti`, `fame-cibo-disponibile-ma-protetto`.
- Altri eventi di presentazione: `tutorial-lavoro`, `resoconto-spedizione`, `il-cambio-di-stagione`, `situazioni-correnti-v1-41`, `arrivi-ritorni-trasferimenti`, `prede-tornate`.

Queste 11 schede non hanno scelte né campi meccanici per-scheda autorizzati nel contratto attuale. Non inventare varianti di durata, popolazione, medicina, fame o attivazione: il proprietario del motore e i suoi criteri nativi rimangono invariati. In Atlante sono modificabili titolo e narrazione `{{originale}}`, in Gioco il catalogo conserva i contratti di attivazione e protegge gli ID.

## Verifica eseguita
Due sonde Chromium aggiuntive coprono tutte le 11 schede: editor e persistenza localStorage per 11 titoli non-default; import/clean con validator Gioco; tentativo di alterare il proprietario dell'attivazione sempre respinto. Pipeline PASS: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39492120131.

## Bilancio delle 43 schede
- Sociali: 11 — campi esistenti con editor e verifiche runtime per percorsi selezionati.
- Predatori: 3 — rischio nativo per scheda, test effetti reali e limiti.
- Spedizioni: 5 — ritardo separato e prove reali di applicazione.
- Ritorno, origini, segnali: 13 — 9 con parametro editoriale (ritorno+8 soglie), 4 origini narrative. Verificati editor e validazione; **test dinamici di ritorno e segnali ancora incompleti**.
- Questo blocco: 11 — narrazioni di motori nativi, non parametri meccanici nuovi.

Totale 43. **NON** equivale al completamento dei sistemi meccanici per tutte le schede, né a un collaudo di tutti i trigger/opzioni; indica copertura dell'inventario e dei contratti già autorizzati. Non dichiarare 43 meccaniche completamente testate. Nessuna versione promossa su main.

## Next
Chiudere i test runtime delle soglie di ritorno e segnali; valutare se il proprietario delle origini debba offrire parametri di selezione (richiede decisione di design); infine collaudo esaustivo e integrazione candidata nelle versioni ufficiali.
