# Mio Civ — Blocco 13B: conseguenza dichiarativa sul foraggio locale
Data: 20 ottobre 2026 · CANDIDATA NON APPROVATA.

## Basi
- Gioco v1.62.65 (`6a489b70878011067d3b59c2c7f34c27b455c33b`) → `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_66_Foraggio_B13B_CANDIDATO.html` (blob `6238b30a4162d791d634ada8fd17d058f41fd385`).
- Atlante v5.31 (`54be21881d866822a9d27ea0e82afb96dcde4542`) → `Atlante/Candidati/MioCiv_Atlante_v5_32_Foraggio_B13B_CANDIDATO.html`.
- `MANIFEST.json` e gli HTML ufficiali restano invariati.

## Modifica
Conseguenza `{op:'stock.forage.delta',value:N,target:'main'|'r1'..'r10'}` con numero intero non nullo, intervallo -1000..1000. Non è ammessa la destinazione `global` per questa risorsa. Il Gioco utilizza il ramo di magazzino regionale `ResourceEventDelta57.apply`: richiede insediamento abitato e verifica disponibilità prima del prelievo. Aggiorna la scorta reale `r.forage`; non crea mandrie, non modifica i pascoli ecologici, non attiva artificialmente il motore di allevamento. Gli altri tipi di scorta rimangono invariati.

Atlante: opzione guidata aggiunta alla lista delle operazioni; selezione destinatario attraverso i campi regionali già presenti. Validatore `UnifiedCatalogRules44` esteso in entrambi gli HTML. Stesso schema `miociv-unified-events/3.5`; cataloghi più vecchi che non utilizzano la nuova azione restano strutturalmente invariati.

## Verifiche eseguite
- Parsing JavaScript e blocchi JSON dei due HTML prima della pubblicazione: PASS.
- Gioco pubblicato riletto per blob; test sul **vero `ResourceEventDelta57.apply` estratto dal sorgente**, con stato controllato: **10/10 PASS**. Casi: aggiunta locale, consumo locale, prelievo eccedente rifiutato senza mutazione, insediamento disabitato rifiutato, `global` vietato, assenza del target vietata, valore zero vietato, frazione vietata, valore fuori limite vietato, nessuna mutazione di cibo e scorta protetta.

## Da collaudare
- Workflow Chromium che importa catalogo con `stock.forage.delta`, attiva un evento, risolve la scelta, verifica l'assenza di doppioni e controlla salvataggio e ricarica.
- Compatibilità esplicita con vecchi cataloghi e migrazione di archivi Atlante.
- Interfaccia dell'editor v5.32 e anteprima guidata.
- Simulazione integrata di mandrie e razioni dopo una conseguenza sul foraggio.
- Variazione intenzionale e sicura del foraggio globale (non autorizzata in 13B).

Stato: candidata tecnicamente implementata e testata isolatamente, non promossa ufficiale.
