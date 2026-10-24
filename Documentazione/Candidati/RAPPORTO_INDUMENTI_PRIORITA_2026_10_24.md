# Indumenti: priorità e coorti — candidata 24 ottobre 2026

Base: `main` dopo PR #42. Sviluppo: PR #43. Non promuovere automaticamente.

- `EquipmentEngine.craft`: indumenti nella stessa coda di priorità 0–4 di attrezzature e infrastrutture. Valore predefinito 0: produzione disattivata; lavoro e materiali competono nella stessa simulazione.
- `ClothingEngine`: usura giornaliera, distribuzione aggregata verificabile (`distribution`) per sesso e mese d'età, quote rudimentali/cucite/non protette; restano beni fisici e riserve coerenti con il totale.
- Artigianato: configurazione priorità e vista della copertura, materiali animali e produzione dell'ultima alba.
- Decessi: nessun secondo motore; `DemographyV119.applyVitalCycle` riceve il rischio mitigato.

## Limite tecnologico

La condizione `S.technologyProgress['cucitura-pelli'].knowledge === 'known'` è un contratto di lettura, NON una prova di scoperta durante il gioco. Il catalogo Atlante è solo editoriale. Occorre accertare che esista e funzioni un produttore affidabile dello stato tecnologico prima di dichiarare gli indumenti cuciti ottenibili in una normale partita. Non aggiungere scoperte fittizie, pulsanti di adozione o timer.

## Test e residui

La suite `test_indumenti.mjs` verifica la priorità 0, produzione, contabilità dei materiali, concorrenza del lavoro, condizione tecnologica simulata, copertura e usura su 15 albe. Sono ancora necessari test deterministici sui decessi multi-alba, prove browser interattive della direttiva e accertamento del contratto tecnologico. La verifica conclusiva va letta dalle esecuzioni CI della PR #43, non presunta da questo rapporto. Non modificare gli HTML `dist/` a mano.
