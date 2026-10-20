# Matrice di audit delle 11 schede sociali native — 20 ottobre 2026

## Stato del lavoro

Audit statico dei file modulari ufficiali: **NON equivale a integrazione completata**, né a test di ciclo completo. La branch candidata isola i lavori successivi. Non modificare main né cataloghi ufficiali per supposizione.

## Inventario ufficiale

| ID | Parametri extra gia ammessi dal validatore | Stato |
|---|---|---|
| `prima-voce` | `foundation`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `primo-patto` | `customRules`, `tutelaPriority`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `uno-molti` | `philosophyPoints`, `collectiveGuaranteePercent`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `peso-riforma` | `workReform`, `rationReform`, `guaranteeReform`, `hunterReform`, `stockReform`, `protectionReform`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `memoria-scorte` | `reserveDays`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `oltre-visibile` | `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `primo-boccone` | `foodChoiceRules`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `confini` | `philosophyPoints`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `via-forza` | `philosophyPoints`, `nativeStartDay` | da testare per modificabilita, applicazione e roundtrip |
| `peso-scelta` | `traditionWeights` | da testare per modificabilita, applicazione e roundtrip |
| `criteri-guide` | nessun extra dichiarato sulla singola scheda | da testare per modificabilita, applicazione e roundtrip |

Il registro include **`criteri-guide`**, 16 scelte distribuite sulle quattro forme di guida. Il parametro `foundation` sulla `prima-voce` configura criteri e punteggi: la relazione con la scheda separata `criteri-guide` richiede test di compatibilita dei 16 identificatori.

## Difetti e limiti accertati

1. Tutti gli 11 eventi embedded in Gioco e Atlante hanno soltanto i dieci campi di presentazione/contratto: i parametri extra sono **opzionali** e non sono presenti nei valori base; occorre costruire casi con valori non-default per provare l'esecuzione.
2. I cataloghi embedded non dichiarano la stessa versione schema: Gioco `miociv-unified-events/3.4`, Atlante `miociv-unified-events/3.5`. Il validatore Gioco attualmente migra 3.4 a 3.5, ma la discrepanza va eliminata solo mediante modifica coordinata verificata.
3. Il validatore in entrambi i prodotti usa una catena ternaria lunga per i campi opzionali e una whitelist cumulativa a posteriori. E' una superficie fragile: ogni ulteriore proprieta richiede controllo sia di campi ammessi, sia di validazione semantica, sia di lettura reale da motore.
4. Il test Chromium finora esercita la presenza della registry e gli storage paths; non copre ciascuno degli 11 eventi in 16+ scelte, le opzioni simultanee, le conseguenze e il roundtrip.
5. La branch diagnostica del salvataggio `fix/salvataggio-eventi-diagnostica-20261020` e' separata dalla base ufficiale: evitare rebase impliciti o perdite di modifiche durante l'integrazione.

## Definizione verificabile di completamento

Per ogni ID: parametro presente nell'interfaccia Atlante -> JSON valido e roundtrip -> import Gioco -> osservazione runtime -> scelta in copia isolata -> modifica misurabile di stato -> salvataggio/ricaricamento -> assenza duplicazioni -> fallback senza proprieta opzionale. Non certificare senza test passati.

Nessuna nuova meccanica e' stata autorizzata con questo audit. `criteri-guide` sembra una scheda sociale con 16 scelte, non un evento autonomo da attivare senza la `prima-voce`; preservare la sequenza originale.
