# Mio Civ — Blocco 13F: regressione eventi Atlante

Data: 20 ottobre 2026. Stato: collaudo Chromium delle tre prove aggiuntive superato; candidate non ufficiali.

## Basi
- Gioco v1.62.67: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_67_Ordine_Eventi_B13_CANDIDATO.html (blob f984b1f87814adcc797c914d61b491a6948a5ff0).
- Atlante v5.32: Atlante/Candidati/MioCiv_Atlante_v5_32_Foraggio_B13B_CANDIDATO.html (blob d0a9479e6adf504f17a1a271b1dc388d17c7f65a).
- Test/Candidati/COLLAUDO_B13A_B13B.cjs.

## Risultato verificato
Workflow GitHub Actions https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39403257360 — SUCCESS: **15 PASS, 0 FAIL, 0 errors**.
- Evento esportato attraverso UI dell'Atlante e importato nel Gioco: EventLab.evaluateNow() crea autonomamente pending e registro, quindi EventLab.commit() applica entrambe le conseguenze con riscontro dello stato reale.
- SpeciesExperience.raise() provato in copia di stato partendo da 99 conoscenza e con +5: il risultato resta nell'intervallo 99..100, il live state non è mutato dalla prova.
- Catalogo 3.4 coerente con operazioni dell'epoca: normalizzato dal validatore a schema 3.5.
- Tre azioni illegali rigettate: species.knowledge.gain 6, stock.forage.delta su global, stock.forage.delta con valore 0.

## Incidenti test
- Run #39402965868 e #39403097544: 14 PASS, 1 FAIL. Il fixture dello schema legacy inizialmente conteneva operazioni nuove non valide nella 3.4; poi richiedeva anche legacy=true. In v1.62.67 il JSON incorporato originale è etichettato 3.4, quindi l'indicatore legacy risulta false per 3.4 pur con pulizia a 3.5. L'ultima suite verifica la conversione effettiva e non assume il flag.
- Run #39403257360: 15 PASS, 0 FAIL.

## Limiti
La prova di attivazione usa condizioni e popolazione reali predisposte in stato controllato e resetta il registro per isolare l'evento, non centinaia di albe di simulazione. Le prove dei rifiuti delle azioni usano il validatore del Gioco, non ancora le modifiche dei campi via UI Atlante. La copertura legacy è limitata alla conversione di un catalogo 3.4 simulato, non a un autentico archivio storico personalizzato. Migrazione di salvataggi antichi, grandi simulazioni, molte specie/regioni e tutte le conseguenze restano aperte.
Nessun HTML di gioco/Atlante modificato, nessuna promozione, MANIFEST.json invariato.
