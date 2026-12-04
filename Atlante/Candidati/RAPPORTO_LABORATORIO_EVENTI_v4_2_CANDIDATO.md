# Mio Civ — Atlante v4.2 e Gioco v1.62.3 · Laboratorio eventi CANDIDATO

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`. **Nessuna promozione ufficiale**.

## Partenza e compatibilità

Fonti lette prima delle modifiche: `Documentazione/STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json` e rapporto dispatcher v1.62.2.

- Gioco di partenza: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_2_Dispatcher_Unico_Atlante_v4_1_CANDIDATO.html`, blob `f90375c84a0b3dc410693ae80003b19b70430058`.
- Atlante di partenza: `Atlante/Candidati/MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html`, blob `6daceca82d48772b35de61e4fcbbe270e41eacb6`.
- Versioni **ufficiali IMMUTATE**: Gioco v1.61 e Atlante v3.1.
- Formato unificato nativo `miociv-unified-events/1.1` NON modificato; compatibilità con i cinque eventi pilota mantenuta.
- Ultima verifica manuale riferita dall'utente: La Prima Voce e L'Uno e i Molti **compaiono correttamente** in v1.62.2; non è prova misurata degli effetti.

## Nuove candidate complete

- `Atlante/Candidati/MioCiv_Atlante_v4_2_Laboratorio_Eventi_CANDIDATO.html` — Git blob `3ca6073e5419baffeb1844c02d1d770417e5afef`.
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_3_Laboratorio_Atlante_v4_2_CANDIDATO.html` — Git blob `e9633325504047a947c9e551acbe4d4e03ea5ac6`.
- `Atlante/Unificati/MioCiv_Laboratorio_Eventi_v4_2_CANDIDATO.json` — Git blob `e67ca208d93c95117572164aa08597069dff3af9`.

## Architettura implementata

La nuova funzionalità è deliberatamente un **laboratorio separato, NON eseguibile**; non sostituisce ancora lo schema unificato 1.1. Questo evita di cambiare simultaneamente il dispatcher e l'attivazione automatica.

- Formato dati pilota `miociv-event-lab/0.1`, `mode='preview-only'`, lista di massimo 8 bozze.
- Ogni bozza ha ID stabile, titolo, testo, condizioni e scelte con operazioni tipizzate.
- Condizioni supportate: `day.gte` (intero 1…7200), `population.gte` (0…100000), `morale.lte` (0…100); uniche per bozza, congiunte con AND.
- Operazioni ammesse nella **sola simulazione**: `morale.delta` (intero -5…+5, clamp 0…100) e `chronicle.add` (testo fino a 180 caratteri). Massimo 4 operazioni per scelta, massimo 4 scelte per bozza.
- Lo stesso `EventLabRules` (identico nel codice dei due HTML) valida, clona e valuta le condizioni senza scrivere lo stato.
- Nell'Atlante, pulsante «✧ Laboratorio v4.2», modifica tramite campi, nuove bozze con ID tecnici, aggiunta condizioni e scelte, anteprima contestuale di esempio, salvataggio locale separato ed esportazione JSON dedicata.
- Nel Gioco, Impostazioni → Laboratorio eventi v4.2 → Importa laboratorio JSON. Le bozze sono analizzate sullo stato corrente (giorno/popolazione/morale), ma nessun effetto viene applicato. Persiste solo il catalogo importato in `localStorage` distinto.
- Il dispatcher `UnifiedEventDispatcher`, `resolveEvent`, `tick`, `EventAdapter`, `SocialEngine`, `PredatorIncidentEngine`, `NutritionCohorts`, `FoodDistributionEngine` e `applyExpeditionEventChoice` non sono alterati per attivare il laboratorio.
- La sicurezza non deriva dal suffisso JSON: deriva dalla whitelist tipizzata nel codice e dall'assenza di una funzione per eseguire le bozze.

## Test eseguiti e limiti

**28/28 verifiche isolate/statiche superate**, direttamente sui blob salvati su GitHub:

- Compilazione sintattica script di gioco (1 script) e Atlante (4 script), parsing e validazione JSON di esempio.
- Validator del laboratorio testualmente identico fra i due HTML.
- Anteprima per condizioni soddisfatte/non soddisfatte; variazioni simulate di morale 53→55 e 53→52 senza modificare i dati di origine.
- Rifiuti verificati: handler/operazioni sconosciuti, delta fuori intervallo, valori numerici non numerici, condizioni sconosciute, ID duplicati, chiavi aggiuntive, campo `__proto__` e contratto nativo iniettato.
- Presenza dei binding di importazione e dei pulsanti nell'interfaccia.
- Diff statico: `UnifiedEventDispatcher` identico; campioni di 3.500 caratteri invariati nei moduli di evento, tick, nutrizione, alimentazione e spedizione.

**NON eseguiti**: interazione reale in browser del nuovo editor e del gestore del gioco; prova di import/export attraverso download/file system; regressioni complete in partita; attivazione e conseguenze reali delle bozze (non implementate); compatibilità con qualunque vecchio progetto personale dell'Atlante.

## Valutazione critica e roadmap

La separazione del formato laboratorio è transitoria, non l'architettura finale. I due formati v1.1 e `miociv-event-lab/0.1` **non devono diventare due cataloghi canonici permanenti**. Dopo aver validato l'editor, le definizioni dovranno convergere verso un unico `miociv-unified-events` versionato che distingua rigorosamente i record nativi dai nuovi eventi di registry.

Prima di abilitare le operazioni in partita: introdurre attivazione controllata, collision check con ID nativi, ledger persistente con identificatori di occorrenza, applicazione atomica/seriale di azioni e test di rollback. Solo allora si potrà dimostrare che una scelta ha eseguito le conseguenze una volta sola anche attraverso chiusura/ripresa.

**Ritorno immediato:** riaprire Atlante v4.1 e Gioco v1.62.2 candidati, senza alterare alcun ufficiale.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html)
- [MioCiv_Atlante_v4_2_Laboratorio_Eventi_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_2_Laboratorio_Eventi_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_2_Dispatcher_Unico_Atlante_v4_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_2_Dispatcher_Unico_Atlante_v4_1_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_3_Laboratorio_Atlante_v4_2_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_3_Laboratorio_Atlante_v4_2_CANDIDATO.html)
