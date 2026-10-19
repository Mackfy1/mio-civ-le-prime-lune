# Mio Civ — Blocco 12: audit statico preliminare di integrazione Atlante ↔ Gioco

**20 ottobre 2026 — AUDIT PARZIALE. Nessuna promozione. Nessun collaudo browser attestato.**

## Base esatta
- Gioco v1.62.37 (base): blob `84ad4efbcabd979669246e3f3ea92b7d73394a6b`.
- Gioco v1.62.38 (candidato verificato): blob `af02dcb728023623c9a8ddede7157d5c35a7b5f9`.
- Atlante v5.27 (base): blob `f3d857a805ea0da0db28cd3e237e065a3a097eaa`.
- Atlante v5.28 (candidato verificato): blob `a7a3acab1c99d2f958aaeb5811595bdd7ef0aa48`.
- Ufficiali invariati: Gioco v1.61, Atlante v3.1. Manifest e stato ufficiale invariati.

## Verifiche effettivamente eseguite in questo audit
1. Recupero integrale dei quattro blob sorgente dal repository tramite SHA: PASS.
2. Estrazione e parsing JSON dell'oggetto `UnifiedConditionBridge511.specs` dai quattro sorgenti: PASS.
3. Parametri delle basi: 108 Gioco / 108 Atlante; candidati: 116 Gioco / 116 Atlante: PASS.
4. Confronto serializzato delle 116 definizioni fra candidate: identiche: PASS.
5. Differenza fra base e candidata in ciascun registro: esattamente otto condizioni `regione.allevamento_*`, senza rimozioni registrate: PASS.
6. Lettura del sorgente `EventAdapter.readParam`: ramo per le otto condizioni con accesso a `r.civ.last.livestock`, controllo `r.known>=2`, `lastAlba===S.day`, valori `number` finiti e >=0; assenza di chiamate a `LivestockEngine` nel ramo: PASS come verifica statica, non prova di runtime.
7. Lettura del validatore editoriale: riconosce parametri, operatori compatibili, valori numerici e ambito regionale: presenza statica verificata.
8. Confronto spie strutturali Atlante v5.27/v5.28: occorrenze di `NATIVE_SLOT_REGISTRY` 9/9, `renderGraph` 8/8, `wheel` 1/1 e `pointerdown` 1/1. Questo NON prova interattività o 43 schede / 26 archi effettivamente navigabili.

## Test NON eseguiti in questo audit
- Browser reale con entrambi gli HTML caricati; pan/zoom/click nodo e 43 schede/26 collegamenti effettivamente funzionanti.
- Esportazione reale di un evento dall'Atlante, importazione nel Gioco e sua attivazione a un'alba di simulazione.
- Scelta e conseguenza singola; salvataggio e ricaricamento; migrazioni dei cataloghi precedenti.
- Test di regressione integrale dei motori, dei cicli di bestiame, delle conoscenze territoriali e delle partite reali.
- Nuova esecuzione dei test di parsing V8 e degli otto test isolati precedentemente documentati nel rapporto Blocco 11. I loro risultati precedenti non sono riattribuiti al presente audit.

## Limiti, rischio e decisione
Non dichiarare il percorso end-to-end validato. La parità di 116 parametri e l'integrità apparente degli hook UI non bastano a provare un evento giocabile. Serve una sessione riproducibile in browser, con scenario di test, evento guidato, pacchetto esportato, import, alba, conseguenza applicata una sola volta e salvataggio/ricaricamento. In particolare testare report assente o fuori alba, regione non conosciuta, valore zero, pascolo vs scorte e copertura del contenimento. Nessuna modifica agli HTML né alle regole di simulazione effettuata in questo audit.

## Rollback
Nessun rollback applicativo richiesto perché gli HTML non sono stati modificati. In caso di regressione dei candidati, usare Gioco v1.62.37 e Atlante v5.27, esportando prima gli archivi editoriali v5.28.
