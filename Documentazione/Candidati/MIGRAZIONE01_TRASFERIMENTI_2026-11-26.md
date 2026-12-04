# MIGRAZIONE-01 — trasferimento totale dopo preparazione

Base: `main`, `f645fc5a1554f2aca1a9281fd357203aadb2de00`. Ramo: `candidate/migrazione01-trasferimenti`. Candidata, nessun merge o modifica a main.

## Modifiche

- `184-cargo_steps.jsfrag`: l'ordine in `c.shelterRelocation` conserva schema, origine, destinazione, carico richiesto, modalità, alba iniziale e obiettivo di smontaggio. La schermata della preparazione mostra destinazione, richieste originali, smontaggio residuo e causa di un eventuale impedimento; offre chiusura e annullamento, senza seconda conferma.
- `departRelocationOrder()` riutilizza il corpo della partenza già esistente. Il piano è ricalcolato sulle condizioni effettive: popolazione, percorso, durata, alimenti trasportabili, risorse disponibili e attrezzature. Restano le medesime formule e priorità del carico, le distinte alimentari/sanitarie/demografiche, l'abbandono delle prove e la Cronaca della partenza. Le quantità richieste non vengono riservate: restano il limite desiderato, soggetto a disponibilità e capacità al momento effettivo.
- `processRelocationOrders()` è chiamato nel ciclo dell'alba dopo lavoro e rientri, prima della registrazione demografica finale. Parte soltanto quando lo smontaggio è concluso. Mutazioni, ordine consumato, migrazione e Cronaca appartengono alla stessa candidata privata dell'alba: pubblicazione dopo commit IndexedDB, retry senza ricalcolo degli effetti.
- In presenza di impedimento l'ordine resta registrato; il motivo compare nella preparazione e negli avvisi soltanto quando cambia. Le verifiche precedono ogni prelievo di carico. Un percorso nuovamente disponibile consente la partenza nell'alba seguente, senza conferme.
- Partenza immediata e annullamento restano disponibili. Annullare non ricostruisce ripari né rimborsa lavoro già eseguito. Un vecchio ordine privo di destinazione/carico non viene completato inventando dati: occorre annullarlo e impartire un ordine nuovo. Nessuna migrazione storica complessa.

Non sono modificati RICERCA-03, motori di smontaggio, recuperi, formule, bilanciamento o regole del viaggio. Nessun accesso diretto a localStorage della partita e nessuna nuova persistenza sincrona. Coordinatore, contesti RAM privati e IndexedDB sono quelli esistenti.

## Test realmente eseguiti

`test_migrazione01_trasferimenti.py`: **51 controlli PASS, 0 errori JavaScript**, Chromium reale e IndexedDB nativo.

- Partenza immediata con lo stesso piano, persone, risorse, attrezzature, distinta e Cronaca unica.
- Recupero essenziale e accurato tramite lavoro e albe originali, senza completare artificialmente i contatori; partenza automatica senza schermata aperta.
- Chiusura e riapertura effettiva del browser con lo stesso profilo durante la preparazione; ordine conservato.
- Popolazione e scorte variate durante l'attesa: alla partenza vengono usati i dati aggiornati, mantenendo destinazione e richieste originali.
- Annullamento e tre albe senza partenza.
- Percorso temporaneamente indisponibile: nessun prelievo, ordine conservato, motivo non duplicato, partenza alla rimozione dell'impedimento.
- Documento autorevole confrontato con RAM; ordine consumato una sola volta. Ricarica dopo partenza e alba successiva senza duplicazioni.
- Quota simulata sulla scrittura contenente la partenza: stato precedente ancora in RAM e in IndexedDB. Retry con consumo, partenza e Cronaca unici, senza una seconda chiamata alla logica di partenza.
- Nessuna copia partita in localStorage.

Fixture dichiarate: campo iniziale e costi storici dei ripari sintetici; recupero, usura, lavoro, capacità, albe e viaggio usano i motori reali. La variazione di popolazione viene registrata nei registri demografici, non omessa. L'impedimento di percorso e la quota sono seam controllati soltanto nei test. Non sono nuove campagne naturali e non si certificano in questo incarico tutti gli esiti del viaggio o tutti i vecchi salvataggi.

Build canonica, `--strict-release --check` e integrità/riproducibilità dei **282 frammenti: PASS**. Le suite cumulative non sono ripetute localmente; il nuovo test è aggiunto alla pipeline esistente, senza disattivare controlli. Evidenza: `ModularizzazioneFase5/reports/migrazione01_trasferimenti.json`.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_MIGRAZIONE01_TRASFERIMENTI_CANDIDATO_2026-11-26.html`

**3.533.371 byte**, SHA-256 `899237afda5c0199f054c6e5d0f68f8a2b22234b018ec40708209977afb2c1f0`.

Il manifest Fase 5 identifica questa candidata; release ufficiale, manifest alla radice e HTML precedenti sono preservati. Commit e collegamento della PR sono riportati nella consegna. Il collaudo manuale resta all'utente; nessuna promozione automatica.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_MIGRAZIONE01_TRASFERIMENTI_CANDIDATO_2026-11-26.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_MIGRAZIONE01_TRASFERIMENTI_CANDIDATO_2026-11-26.html)
