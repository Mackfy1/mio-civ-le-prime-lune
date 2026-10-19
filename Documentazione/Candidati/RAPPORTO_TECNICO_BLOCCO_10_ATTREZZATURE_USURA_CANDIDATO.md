# Blocco 10 — Parte 2: attrezzature e usura

CANDIDATE NON APPROVATE — 20 ottobre 2026.

Basi: Gioco v1.62.35 e Atlante v5.25.
Candidate: Gioco v1.62.36 e Atlante v5.26, cartelle Candidati.

Otto condizioni regionali: strumenti coltivazione, caccia, artigianato, estrazione; infrastruttura contenimento; usura raccolta, pesca ed estrazione nell'alba corrente.

Dati effettivi: inventari `r.civ.tools`, infrastrutture `r.civ.infrastructure`, usura `r.civ.last.equipment.wearLoss`. Letture pure con conoscenza almeno 2; usura soltanto se `lastAlba===S.day`. Nessun motore di produzione modificato.

Modifiche: `EventAdapter.readParam`, `regionalParams`, `paramTypes`, `UnifiedConditionBridge511.specs`; nell'Atlante specifiche, versione e chiave editoriale v526 con fallback v525. Schema unificato 3.4 invariato. Flow chart non modificato.

Test eseguiti: parsing 13/13 blocchi JavaScript/JSON; corrispondenza di 101 specifiche; otto prove isolate del reader superate, inclusi valori zero, mancanze, conoscenza territoriale e assenza di mutazione.

Test non eseguiti: partita reale, browser, flow chart interattivo, vecchi archivi personali, salvataggi, regressione completa.

Rischio: l'usura è una quantità registrata, non una percentuale. Nessuna candidata promossa a ufficiale.

Rollback: tornare a Gioco v1.62.35 e Atlante v5.25, esportando prima l'archivio editoriale v5.26.
