# MIO CIV — ATLANTE v5.18 / GIOCO v1.62.29 — RIORGANIZZAZIONE INTERFACCIA
19 ottobre 2026 · CANDIDATO, NON PROMOSSO

## Provenienza
Base esatta: Atlante v5.17, `Atlante/Candidati/MioCiv_Atlante_v5_17_Insediamenti_Migrazioni_CANDIDATO.html`, blob `95fb83d19419df2198d9003c093117be067b6f89`.
Gioco compatibile invariato: v1.62.29, `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html`, blob `089f071b4c4f3cae9b6a8df89054afdced6dc9c6`.
Documenti STATO_PROGETTO, ISTRUZIONI_IA, ARCHITETTURA, MANIFEST e rapporto v5.17 consultati. Ufficiali restano Gioco v1.61 e Atlante v3.1.

## Modifica concreta
Il catalogo unificato è diventato la **schermata principale permanente**, non più un dialog di apertura. L'editor storico v3/v4 e il laboratorio rimangono nel file, ma il vecchio workspace è nascosto e non compete con l'editor attivo. Il pulsante v5.11 storico non è più il percorso principale. La schermata unica permette:
- creare decisioni e cronache;
- cercare e filtrare gli eventi collegati e quelli nuovi;
- visualizzare l'evento selezionato con condizionamenti/effetti già supportati;
- importare un JSON unico e riesportare con nome candidato v5.18;
- accedere a un archivio **di sola consultazione** delle 43 schede storiche;
- collegare esclusivamente i contratti nativi già approvati dal validatore.

## Onestà sulla copertura
Non tutte le 43 schede storico-documentali sono binding nativi autorizzati. Il catalogo base contiene 15 presentazioni native più 1 evento registry, e `NativeContracts53` ammette 3 collegamenti addizionali soltanto. Le schede non mappate sono visibili come documentazione e NON esportano meccaniche o patch arbitrarie. Connetterle tutte richiederebbe un audit dedicato del registro con test runtime.

## Salvataggi e compatibilità
LocalStorage principale editor `miociv-atlante-catalogo-v518` con recupero da v517 e precedenti. Lo schema unificato rimane `miociv-unified-events/3.4`, l'embedded catalog e tutti i contratti di condizioni/azioni sono identici a v5.17. **Gioco v1.62.29 non modificato**; i cataloghi v3.4 continuano a essere importati dal Gioco. Salvataggi del vecchio editor e vecchie chiavi non sono cancellati.

## Verifiche realmente effettuate
- Parsing V8 degli script JavaScript e parsing JSON embedded del nuovo Atlante: 9 script complessivi, PASS.
- Unicità degli ID HTML: 121 attributi ID senza duplicati, PASS.
- Byte comparison JSON `unifiedCatalogData` contro Atlante v5.17: identico, PASS.
- Dei 5 blocchi JS del documento, solo il controller dell'editor unificato è stato alterato; gli altri sono identici, PASS.
- Archivio `atlasData` conservato con 43 schede, PASS.
- Verifica codice UI: DOM section al posto del dialog, inizializzazione automatica `display()`, filtri collegati, migrazione v517, export rinominato: controlli statici PASS.
- **Non eseguiti:** interazione browser reale, prove responsività su browser, export/import/F5 e prove salvataggio con cataloghi personali. Anche questa candidata non è certificata.

## Rischi e rollback
Il vecchio editor documentale non deve essere interpretato come interfaccia operativa; è conservato nel sorgente per compatibilità. Il nuovo layout mantiene molti campi lunghi: la verifica ergonomica richiede l'apertura manuale. Gli script storici rimangono caricati (non rimossi), per cui potranno essere dismessi solo dopo audit. La migrazione di un catalogo locale v517 può esporre testi precedenti ma non li cancella. Per rollback usare Atlante v5.17 e Gioco v1.62.29, JSON 3.4; fare backup del JSON prima dei test.

Non modificati `MANIFEST.json`, `STATO_PROGETTO.md`, il Gioco o i cataloghi ufficiali.

## Prove manuali raccomandate
Aprire v5.18 e controllare subito la schermata editor; cercare un evento, scegliere il filtro, modificare un testo nativo, aggiungere decisione e cronaca, salvare, premere F5, esportare JSON; importare nel Gioco v1.62.29 e verificare scelta/ledger senza doppio effetto. Verificare il recupero di un reale archivio locale v517.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_17_Insediamenti_Migrazioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_17_Insediamenti_Migrazioni_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html)
