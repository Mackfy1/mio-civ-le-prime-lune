# MIO CIV — BLOCCO 9 — Raccolta, agricoltura e pesca (incremento 1)
**19 ottobre 2026 — CANDIDATI NON APPROVATI**.

## Basi e versioni
- Gioco base: v1.62.31, `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_31_Risorse_Ecologiche_CANDIDATO.html`, blob `d2f9934027d49dc5e22f96420a54de341337a351`.
- Atlante base: v5.22, `Atlante/Candidati/MioCiv_Atlante_v5_22_Risorse_Ecologiche_CANDIDATO.html`, blob `6ebd4a6da2b999ca30adabae003b14a51f65a562`.
- Gioco pubblicato: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_32_Colture_Pesca_CANDIDATO.html`, blob `bd9b3a44ab18c68716e2e6d3c4788a6a147789ce`.
- Atlante pubblicato: `Atlante/Candidati/MioCiv_Atlante_v5_23_Colture_Pesca_CANDIDATO.html`, blob `ca2e4713531d0523e7456791e285d36bbdb34260`.
- Riferimenti ufficiali non modificati: STATO_PROGETTO.md, ISTRUZIONI_IA.md, ARCHITETTURA.md, MANIFEST.json, ufficiali Gioco v1.61 e Atlante v3.1.

## Ricognizione
- `RaccoltaEngine.collect(region,c,working,toolFactor,seasonName)` consulta gli stock ecologici reali e applica `RegionEngine.consume` alla produzione ottenuta da `EconomicVBA.harvest`. Priorità di raccolta e risorse naturali erano già coperte da condizioni esistenti; non duplicate.
- `AgricultureEngine` salva il ciclo in `r.civ.crop`: `days`, `potential`, `maturation`, `name`; `step` muta lo stato ed eventualmente produce il raccolto, quindi non chiamato dal reader.
- `FishingEngine` salva `r.fishing.inland`, `marine`, `lastCatch`, capacità massime e coefficienti; `harvest` chiama `regenerate` e consuma pesce. Nessuna di queste funzioni viene chiamata dalle condizioni.

## Nuovo contratto
Sei condizioni numeriche `state.check`, regionali, aggiunte alla whitelist di `EventAdapter`, al reader e alle specifiche identiche `UnifiedConditionBridge511.specs`:
- `regione.coltura_giorni` da `r.civ.crop.days`.
- `regione.coltura_potenziale` da `r.civ.crop.potential`.
- `regione.coltura_maturazione` da `r.civ.crop.maturation` (scala 0–1).
- `regione.pesca_acque_interne` da `r.fishing.inland`.
- `regione.pesca_mare` da `r.fishing.marine`.
- `regione.pesca_ultima` da `r.fishing.lastCatch`.
Tutte richiedono stato persistente esistente, valore numerico finito non negativo e `r.known >= 2`. Le regioni devono essere abitate secondo l'esistente `UnifiedConditionBridge511.readGame`; condizioni con dato assente/ignoto non si attivano.
La whitelist e l'editor guidato permettono di selezionare soglia, confronto e regione senza JSON manuale. Nessuna azione di pesca/coltivazione, nessuna modifica delle formule. Schema invariato `miociv-unified-events/3.4`; chiave Atlante `miociv-atlante-catalogo-v523` con fallback `v522` e precedenti. Flow chart e relative funzioni conservati come codice; non testati nel browser.

## Funzioni e porzioni modificate
- Gioco: `EventAdapter.readParam`, `regionalParams`, `paramTypes`, `UnifiedConditionBridge511.specs`, titolo HTML.
- Atlante: `UnifiedConditionBridge511.specs`, nota guidata dell'editor, chiave e fallback del salvataggio editoriale, titoli versione.
- Non modificati: `RaccoltaEngine`, `AgricultureEngine`, `FishingEngine`, `WorkEngine`, `RegionEngine`, `WorldGen`, `FaunaEngine`, `NutritionCohorts`, `FoodDistributionEngine`, `WorkCustom`, `WorkCohorts`, `NativeSlots`, `NativeNarratives`, `EventSchedule59` e logica dei salvataggi del Gioco.

## Test effettivi
- Parsing V8: 4 blocchi script nel Gioco e 9 nell'Atlante validi (JavaScript e JSON applicabili): **PASS 13/13**.
- Contratto spec Gioco/Atlante identico: **PASS**, 74 parametri totali.
- Reader isolato: giorni coltura presenti, territorio sconosciuto, pesca esaurita (zero), valore pesca invalido negativo, potenziale coltura reale: **PASS 5/5**.
- Letture delle candidate dopo la pubblicazione e controllo degli SHA: **PASS**.
- Fallback e preservazione della struttura flow chart: verifiche statiche del codice; NON equivalgono a test in browser.

## Esclusioni motivate e rischi
- Esclusa la stima di catture future, rese agricole non ancora registrate o capacità di rigenerazione simulata: richiederebbero esecuzione di motori che mutano lo stato o ipotesi nuove.
- `maturation` usa 0–1 e non percentuale 0–100.
- `lastCatch` è l'ultima cattura registrata, non una media storica per alba.
- Stato assente prima dell'inizializzazione non è convertito a zero: risultato sconosciuto e condizione non soddisfatta.
- Le riserve ittiche numeriche sono dati tecnici. La conoscenza territoriale >=2 riduce la divulgazione di regioni ignote, ma non dimostra che il popolo conosca precisamente le biomasse: evitare testi narrativi che presentino numeri esatti come osservazioni tradizionali.
- Necessari: collaudo nel browser di flow chart, editor e vecchi cataloghi; test in partita con regione abitata/non abitata e turni produzione/rigenerazione; salvataggi e import/export reali; regressione completa della simulazione.

## Rollback
Ripristinare Gioco v1.62.31 e Atlante v5.22 senza modificare gli ufficiali. Esportare prima il catalogo dall'Atlante v5.23, perché la v5.22 non legge automaticamente la nuova chiave `v523`. Nessuna promozione ufficiale senza approvazione e collaudo.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_22_Risorse_Ecologiche_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_22_Risorse_Ecologiche_CANDIDATO.html)
- [MioCiv_Atlante_v5_23_Colture_Pesca_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_23_Colture_Pesca_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_31_Risorse_Ecologiche_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_31_Risorse_Ecologiche_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_32_Colture_Pesca_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_32_Colture_Pesca_CANDIDATO.html)
