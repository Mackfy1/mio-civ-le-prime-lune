# Indumenti: priorità e coorti — candidata 24 ottobre 2026

Base: `main` dopo PR #42. Sviluppo: PR #43. Non promuovere automaticamente.

- `EquipmentEngine.craft`: priorità di primo livello 0–4 fra Attrezzature (comprensive delle infrastrutture sbloccate) e Indumenti; secondo livello per le singole attrezzature/infrastrutture. Indumenti inizialmente a priorità 0. Lavoro e materiali competono nella stessa simulazione.
- `ClothingEngine`: usura giornaliera, distribuzione aggregata verificabile (`distribution`) per sesso e mese d'età, quote rudimentali/cucite/non protette; restano beni fisici e riserve coerenti con il totale.
- Artigianato: configurazione priorità e vista della copertura, materiali animali e produzione dell'ultima alba.
- Decessi: nessun secondo motore; `DemographyV119.applyVitalCycle` riceve il rischio mitigato.

## Collegamento tecnologico

La condizione `S.technologyProgress['cucitura-pelli'].knowledge === 'known'` è alimentata dal motore runtime `ClothingDiscovery` tramite esperienza e lavorazioni reali; non deriva dal catalogo editoriale Atlante. La scoperta spontanea è probabilistica, non garantita: non esiste un pulsante di adozione o un timer automatico.

## Test e residui

La suite `test_indumenti.mjs` verifica priorità, produzione, contabilità dei materiali, concorrenza del lavoro, scoperta runtime, copertura e usura su 720 albe. La sonda Chromium esegue il ciclo demografico completo in tre scenari di 720 albe. Restano utili un collaudo manuale interattivo della direttiva e ulteriori seed per l'incertezza statistica dei decessi effettivi. La verifica conclusiva va letta dalle esecuzioni CI della PR #43. Non modificare gli HTML `dist/` a mano.

## Scoperta operativa e certificazione 720 albe

Il motore `ClothingDiscovery` è ora connesso a `CivEngine`. La Cucitura delle pelli richiede materiale animale ottenuto durante le attività reali, prove produttive con indumenti rudimentali e una probabilità di riuscita legata all'esperienza. Un catalogo editoriale non sblocca la conoscenza. La diffusione incrementa soltanto durante produzione cucita effettiva.

Il collaudo con Chromium utilizza tre scenari identici nel territorio **Artico r10** per **720 albe**. Il motore `tick()` simula interamente il ciclo demografico; per isolare la protezione dal freddo, l'alimentazione è mantenuta esternamente allo stesso livello nei tre scenari, perciò il test NON misura la sostenibilità alimentare autonoma. Tecnologie iniziali controllate, infrastrutture non sbloccate, selettore di priorità coerente; il confronto esclude scoperte spontanee in corso d'esperimento.

Risultati del run GitHub Actions **40118120761**, SHA `4dcd4bfc`:

| Scenario | Morti effettive esposizione | Morti attese da rischio | Materiali usati nel reintegro | Popolazione finale |
| --- | ---: | ---: | ---: | ---: |
| Senza indumenti | 6 | 8,14 | 0 | 197 |
| Rudimentali | 6 | 6,51 | 710,96 | 197 |
| Cuciti | 6 | 4,07 | 395,65 | 197 |

L'uguaglianza dei decessi **effettivi** in un singolo campione non dimostra l'assenza di effetto: il numero atteso differisce, ma servirebbero più seed per una verifica statistica delle morti osservate. La riduzione del rischio atteso e il costo di reintegro sono ora invarianti controllate dal browser. Non usare questi valori per dichiarare una riduzione significativa dei decessi reali.

La pubblicazione deve avvenire soltanto dopo la pipeline aggiornata e un merge consapevole della PR #43. Tutti gli HTML ufficiali sono rigenerati esclusivamente dalla CI.
