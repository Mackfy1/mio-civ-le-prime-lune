# RICERCA-01 — Intervento 1

Base della PR #91: `86eb5d357bbd65be0da0562575e62216f023647f`. Candidata Fase 5 da 282 frammenti, 3.201.053 byte, SHA-256 `216d47db86924f6d3b475f82bdfd7d91a759a2126b909281d89da48b58ed184d`.

## Motore dei lotti

- `FoodLotEngine.ensure` conserva il nuovo flag facoltativo `treated:true`. I lotti storici con tecnica diversa da fresco lo acquisiscono alla normalizzazione. Le vecchie partite non registravano i fallimenti rimasti freschi, per cui quelli precedenti all'intervento non sono ricostruibili con certezza.
- `add` unisce solo lotti non riservati con stessa provenienza, categoria, tecnica, alba originale, specie, qualità, danno, vitalità e stato di trattamento. L'opzione DEV per lotti distinti continua a funzionare.
- `preserveSurplus` limita la prima applicazione a 8 unità per combinazione alimento–tecnica e per regione, entro i limiti originali di popolazione, disponibilità, legna e sale. `transform` registra l'applicazione reale in `foodPreservationExperience.applications` soltanto dopo aver lavorato le quantità. Anche una prova fallita conta come applicazione.
- `transform` lavora solo la porzione fresca, mai trattata, commestibile, idonea per qualità e non riservata. Una tecnica conosciuta può essere tentata su una categoria inadatta. Il successo mantiene qualità e danni e adotta la tecnica. Un fallimento conserva il 62% prima dell'eventuale scarto per inedibilità, sottrae 35 punti di qualità e aggiunge 45 punti di danno, come nelle regole precedenti. Il residuo commestibile resta fresco e trattato. Lo scarto immediato è contato nella perdita di trattamento e non raggiunge il deterioramento ordinario.
- `decay` riusa lo stesso criterio di commestibilità. Consumo, conteggi per categoria, combustibile, riserve, ordine dell'alba e motori delle scoperte mantengono i percorsi esistenti.

Le direttive attuali permettono già ogni tecnica conosciuta. Nessuna modifica ai controlli, al catalogo, alle migrazioni, ai trasporti o ai depositi. Un trasferimento che opera soltanto sui totali e non trasferisce i lotti non può garantire il trasporto dello stato di trattamento. Questo resta da affrontare nell'intervento sulle migrazioni.

## Verifiche

Build strict, integrità, pipeline locale, audit JavaScript, contratti con i nuovi casi RICERCA-01, integrazione a 27 asserzioni e Chromium nativo a 18 controlli superati. La prova mirata Chromium ha esportato e importato il salvataggio, riaperto il gioco e proseguito la stessa combinazione oltre il limite iniziale, preservando i lotti già trattati. Il banco usa scorte controllate e certifica il trattamento, senza certificare nuove scoperte naturali.

## Collaudo manuale

1. Con affumicatura conosciuta e legna sufficiente, selezionarla per la carne. Verificare che la prima alba lavori al massimo 8 unità oltre i consumi ordinari.
2. Selezionarla per radici e tuberi. Controllare perdita e residuo non conservato, quindi cambiare tecnica e verificare che vengano lavorate solo le porzioni mai trattate.
3. Riservare semi prima del trattamento e verificare la quantità protetta. Esportare, importare e proseguire per controllare che il limite di prima applicazione non ricompaia.
