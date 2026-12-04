# MIO CIV — BLOCCO 11, PARTE 2: PASCOLO E GESTIONE DELLE MANDRIE

**20 ottobre 2026 — CANDIDATI NON APPROVATI.**

## Base verificata
- Gioco v1.62.37: blob `84ad4efbcabd979669246e3f3ea92b7d73394a6b`.
- Atlante v5.27: blob `f3d857a805ea0da0db28cd3e237e065a3a097eaa`.
- Nuovo Gioco v1.62.38: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_38_Pascolo_Mandrie_CANDIDATO.html`, blob `af02dcb728023623c9a8ddede7157d5c35a7b5f9`.
- Nuovo Atlante v5.28: `Atlante/Candidati/MioCiv_Atlante_v5_28_Pascolo_Mandrie_CANDIDATO.html`, blob `a7a3acab1c99d2f958aaeb5811595bdd7ef0aa48`.
- Ufficiali Gioco v1.61 e Atlante v3.1 non modificati; `MANIFEST.json` e `STATO_PROGETTO.md` non promossi.

## Fonte e nuovo contratto
Il motore del Gioco registra risultati dell'alba in `r.civ.last.livestock`. Otto nuove condizioni regionali numeriche `state.check`:
- `regione.allevamento_foraggio_obiettivo` → `forageTarget`
- `regione.allevamento_pascolo` → `pasture`
- `regione.allevamento_foraggio_scorte` → `fromStock`
- `regione.allevamento_carne` → `meatProduced`
- `regione.allevamento_macellazione_gestita` → `managedSlaughter`
- `regione.allevamento_macellazione_emergenza` → `emergencySlaughter`
- `regione.allevamento_morti_naturali` → `naturalDeaths`
- `regione.allevamento_copertura_contenimento` → `containmentCoverage`

Richiedono `r.known>=2`, `lastAlba===S.day`, numeri finiti e non negativi. L'esistente `UnifiedConditionBridge511.readGame` richiede una regione abitata. Valori assenti o non validi non soddisfano le condizioni, anche con operatore `ne`. Sono letture pure: non è chiamato `LivestockEngine`, non vengono introdotti animali, scorte, produzione o effetti ambientali.

## Porzioni modificate
Gioco: `EventAdapter.readParam`, `regionalParams`, `paramTypes`, `UnifiedConditionBridge511.specs`, titolo HTML.
Atlante: `UnifiedConditionBridge511.specs`, chiave `miociv-atlante-catalogo-v528` con fallback `v527`, riferimenti versione. L'editor guidato preesistente espone automaticamente gli otto campi. Schema `miociv-unified-events/3.4` invariato.
Flow chart, pan/zoom, corsia eventi nuovi e registro storico non modificati.

## Test eseguiti
- Parsing V8 JavaScript e JSON: Gioco 4/4 e Atlante 9/9, totale **13/13 PASS**.
- Specifiche condivise identiche: **116 parametri, PASS**.
- Reader isolato: pascolo 4, foraggio da scorte 2, carne prodotta zero, copertura contenimento 0.75, alba non corrente respinta, territorio non conosciuto respinto, resoconto mancante respinto, assenza mutazioni: **8/8 PASS**.
- Creazione candidate e rilettura SHA su GitHub.

## Test mancanti e rischi
Non eseguiti: browser reale, panoramica flow chart e click, test di import/export di archivi personalizzati, esecuzione completa degli eventi durante una partita, verifica effettiva dei cicli del bestiame, salvataggi, regressione complessiva, multitab. I dati `fromStock` e `pasture` indicano fonti differenti; `containmentCoverage` è un rapporto, non un numero di strutture. Non confondere foraggio naturale, foraggio conservato e fabbisogno della mandria. La conoscenza territoriale >=2 è il criterio condiviso, ma non garantisce di per sé una misura narrativa precisa.

## Rollback
Tornare a Gioco v1.62.37 e Atlante v5.27. Esportare prima il catalogo editoriale v5.28, poiché l'Atlante v5.27 non legge automaticamente la chiave v528. Nessuna versione candidata diventa ufficiale senza approvazione.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_28_Pascolo_Mandrie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_28_Pascolo_Mandrie_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_38_Pascolo_Mandrie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_38_Pascolo_Mandrie_CANDIDATO.html)
