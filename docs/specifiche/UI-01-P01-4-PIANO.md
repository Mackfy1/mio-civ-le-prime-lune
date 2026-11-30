# UI-01 P01.4 — Progettazione operativa: router e memoria temporanea

30 novembre 2026. Base tecnica certificata `15e5247c984e5300356dce3110a29cd046acfaee`. Ramo candidate/ui-01. Piano storico di tranche implementata; gate tecnico FIX-02 PASS (vedere [rapporto aggiornato](../collaudi/UI-01-P01-4.md)), manuale ancora aperto; non modifica le 66 decisioni approvate. Riferimenti: [specifica](UI-01.md), [piano generale](UI-01-PIANO-IMPLEMENTATIVO.md), [P01.3](../collaudi/UI-01-P01-3.md).

## Perimetro
E03/E07/E08/E09/D11: destinazione canonica, una schermata gestionale, percorso temporaneo, ritorno e chiusura; E02 per raccordare gli ingressi esistenti, E05/E10 per disponibilità e visibilità; E11/D09 come invarianti. Nessuna nuova macrosezione completa, motore o dato di simulazione. Pannelli indipendenti, persistenza delle preferenze grafiche F05 e uniformazione F01–F06 restano tranche successive P01; nessun P02–P06.

## Sequenza tecnica
1. Inventariare ingressi reali (indicatori, direttive, link, ProjectCenter.navigate, menu, cronaca, avvisi, decisioni) e renderer; associare ID canonici, contesto territoriale, disponibilità e sede del comando. Non inventare destinazioni non ancora implementate.
2. Estendere un unico punto di navigazione riusando openModal/closeModal e ProjectCenter.navigate; separare percorso gestionale da eventi, conferme e report. Conservare dispatcher e guardie reali. Nessun secondo timer o dispatcher.
3. Memoria transitoria fuori S: destinazione, territorio, espansioni, scroll e contesto; salvare il frame prima della transizione, ripristinare Indietro usando dati correnti e rivalidare la destinazione. Prima apertura/chiusura completa: azzerare memoria e sezioni interne chiuse; niente snapshot di gioco né persistenza delle espansioni. Nessuna perdita di modifiche confermate.
4. Conservare la pausa durante transizioni e ritorno; chiusura finale delegata a PauseCoordinator. Durante decisione obbligatoria mantenere occorrenza originale e consultazione protetta; nessun comando mutante o riavvio temporale involontario. Riapertura della decisione e report prioritari senza perdere contesto quando applicabile.
5. Collegamenti precisi e bidirezionali solo verso destinazioni effettive e conosciute; preservare territorio e testo storico se link non disponibile. Riutilizzare renderer, non duplicare contenuti o comandi.

## Gate proposto
- Contratti VM: destinazione, percorso A→B→C→Indietro, invalidazione, reset, letture senza scrittura, nessuna mutazione S/ledger durante consultazione. Browser reale: indicatori/link/territorio, scroll e sezioni, X vs Indietro, modifica confermata conservata, decisione pendente e report sovrapposto, errore SAVE e retry, velocità manuale/auto. Confrontare impronte persistibili e costo di consultazione rispetto a P01.3; misure senza inventare soglie.
- Matrice TE03/TE07/TE08/TE09/TD11 e verifiche trasversali TE02/TE05/TE10/TE11/TD09; non dichiarare copertura completa di decisioni rinviate. Conservare P01.2/P01.3, SAVE, dispatcher, Operation Gate, DEV ed EFG. Aggiungere prove al registro TEST-01 senza abilitare esclusioni. Build riproducibile, CI mirata e L4 39/39 prima della chiusura tecnica.
- Verifica manuale mirata di navigazione; gate complessivo P01 ancora aperto. Non promuovere a main.
