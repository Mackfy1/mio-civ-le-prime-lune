# Mio Civ — Atlante v4.1 / Gioco v1.62.1 — RAPPORTO CANDIDATO

**Data:** 19 ottobre 2026. **Ramo:** main. **Stato:** soltanto candidate, nessuna promozione.

## Fonti lette prima dell'intervento

- Documentazione/STATO_PROGETTO.md
- Documentazione/ISTRUZIONI_IA.md
- Documentazione/ARCHITETTURA.md
- MANIFEST.json
- Atlante v4.0 pilota, Gioco v1.62 pilota, JSON 4.0, relativo rapporto
- Funzioni del gioco: UnifiedEvents, NativeSlots, resolveEvent, pendingEventData, applyExpeditionEventChoice, SocialEngine, PredatorIncidentEngine e strutture economiche fondamentali

**Versioni ufficiali immutate:** gioco v1.61 e Atlante v3.1.

## File nuovi

- `Atlante/Candidati/MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html`
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_1_Contratti_Atlante_v4_1_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_1_CANDIDATO.json`

## Modifiche

1. Schema `miociv-unified-events/1.1`: ogni evento pilota dichiara `activation` e `resolution` come contratto di attribuzione al motore nativo; sono dati identificativi, NON istruzioni eseguibili.
2. Controlli di importazione del gioco: i contratti devono corrispondere esattamente alla baseline incorporata; nessun cambio di handler, ID scelta, numero di scelte o binding nativo; campi evento estranei, varianti con fase duplicata, e campi extra nelle scelte vengono rifiutati.
3. Il gioco accetta per compatibilità pacchetti pilota `miociv-unified-events/1.0`, li normalizza allo schema 1.1 e aggiunge i contratti ufficiali dai suoi dati statici.
4. Atlante: editor con contratti protetti visibili, diagnostica esplicita e anteprima della spedizione per viaggio/ricerca/ritorno senza applicare effetti. Editor mantiene accesso alle modifiche locali della precedente v4.0 via chiave legacy, ma salva sulla chiave separata v4.1.
5. Nuovo catalogo JSON con gli stessi cinque eventi e scelte precedenti.

## Verifiche effettive

- Lettura dal repository dei file ufficiali/documenti e delle candidate; blob delle candidate recuperato integralmente.
- Compilazione sintattica in runtime JavaScript dei 3 script dell'Atlante e dell'unico script principale del gioco candidato: superata.
- Parsing JSON incorporato in entrambi gli HTML, 5 eventi, schema 1.1: superato.
- Confronto testuale dei primi 2000 caratteri delle funzioni `resolveEvent`, `applyExpeditionEventChoice` e dei moduli `SocialEngine`, `PredatorIncidentEngine`, `NutritionCohorts`, `FoodDistributionEngine` con la candidata precedente: invariati nei campioni verificati.
- Test isolati dell'interprete dal codice reale del nuovo HTML (9/9 superati): baseline, compatibilità pacchetto 1.0, rifiuto handler alterato, campo extra, ID scelta alterato, variante con fase duplicata, template sconosciuto, installazione nel localStorage simulato e reset.
- Confermata presenza dei quattro ID dei pulsanti nel selettore delegato della candidata v1.62 di base. La segnalazione precedente era dovuta alla loro assenza prima della correzione.

**Non eseguiti:** prova diretta end-to-end in Chromium/browser delle finestre, click effettivi di tutti i comandi, ciclo reale di importazione con file scaricato, evento sociale in partita, conseguenze native singole e rischio doppia attivazione su tutte le scelte. Questi test non possono essere sostituiti dai controlli statici.

## Compatibilità e rischi

- La candidata 4.1 è un passo di formalizzazione, NON l'interprete completo di attivazioni e operazioni.
- Il contratto `activation`/`resolution` è per ora descrittivo e immutabile; è vietato implementarne l'esecuzione parallela a `SocialEngine.resolve`, `PredatorIncidentEngine.resolve`, `applyExpeditionEventChoice` prima di realizzare un dispatcher unico.
- Restano solo 5 eventi; gli altri 38 slot originali e 335 estratti storici non sono ancora migrati.
- Le chiavi legacy globali del gioco rimangono attive; testare la precedenza con NativeSlots quando più personalizzazioni sono presenti.
- La validazione non è ancora un vero JSON Schema esterno e il controllo delle strutture annidate è limitato ai casi coperti dai validator.
- Iniziando una nuova partita si evita la necessità di migrare vecchi salvataggi, ma il gioco candidato mantiene chiave locale distinta dall'ufficiale.
- Eventuale ritorno: usare la coppia candidata v4.0/v1.62 precedenti. Versioni ufficiali invarianti.

## Prossimi passi

1. Verifica manuale della finestra di gestione e importazione nel gioco 1.62.1.
2. Test in partita che gli effetti delle decisioni native si applichino una volta sola.
3. Definire un dispatcher unico con `activation.mode='registry'` e `resolution.mode='registry'` solo per nuove famiglie migrabili, con registry esplicito e ledger idempotente; abilitare modalità native *oppure* registry, mai entrambe.
4. Ampliare la gestione editoriale di condizioni, effetti, esiti narrativi, collegamenti e nuove schede con validazione condivisa e simulatore senza modificare il motore nativo.
5. Migrare progressivamente i 43 eventi per famiglie e con test specifici.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_1_Contratti_Atlante_v4_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_1_Contratti_Atlante_v4_1_CANDIDATO.html)
