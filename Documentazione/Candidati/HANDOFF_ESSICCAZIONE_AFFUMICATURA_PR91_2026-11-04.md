# PR #91 — Piano eseguibile: essiccazione e affumicatura (2026-11-04)

**Snapshot di partenza:** `3aade41102c89431fc078fb01707e6b8a1627040`. PR #91 draft, nessun merge. Il percorso fermentazione a due tentativi `useful`, doppia review, conferma e scoperta è già certificato nel report PR #91. **Questo documento è preparazione mirata, NON un collaudo eseguito.**

## Analisi del codice originario

`ModularizzazioneFase5/src/gioco/runtime/058-technologyattemptengine.jsfrag`:
- `branchFor('hearth', category)` e `branchFor('hearth-distant', category)` danno **affumicatura soltanto se `category` è `meat` oppure `fish`**; per altre categorie danno **essiccazione**. `sun`, `sun-thin`, `air`, `air-raised` danno essiccazione.
- `outcomeFor('hearth-distant', environment, category)` è `useful` per `meat` e `fish`, `partial` per altri. `hearth` è `useful` per tutto salvo `milkDairy` (che non rientra nella lista dei candidati per hearth); il ramo resta comunque dipendente dalla categoria.
- `outcomeFor('sun-thin', environment, category)` è `useful` tranne clima `wet` o `cold`, dove è `partial`; `air-raised` idem.
- `outcomeFor('sun', environment, category)` è `useful` soltanto in `dry`, `partial` con `mild/cold`, `poor` con `wet`; `air` è `useful` con `dry/mild`, `partial` con `wet`, `poor` altrimenti.
- `environmentProfile`: `cold` sotto 8 °C, `wet` con umidità ≥75% o precipitazioni >0,1; `dry` sotto 50% umidità con precipitazioni ≤0,05; altrimenti `mild`. L'ambiente è **fissato all'inizio**, non ricalcolato per cambiare l'esito a posteriori.
- `takeSample(r,method,state)` seleziona per hash tra tutti i lotti freschi idonei di qualità ≥45 e residuo >0,5, **senza filtrare per `candidateCategories(method)`**; dunque la sola scelta di `hearth-distant` NON garantisce carne/pesce. Questa è una caratteristica concreta da testare e non una modifica autorizzata alla logica di produzione. Non riscrivere questa selezione solo per far passare i test.
- Ricette `conservazione-alimenti`: `sun` 0,2 fibre/7 albe; `air` 0,4 legna + 0,5 fibre/7; `hearth` 0,8 legna + 0,2 fibre/7; `sun-thin` 0,2 fibre/7; `air-raised` 0,4 legna + 0,5 fibre/7; `hearth-distant` 0,8 legna + 0,2 fibre/7. Anche se `recipe.work` è valorizzato, `TechnologyAttemptEngine.start` pone `workRequired=0` per la conservazione, quindi il replay limitato al passare delle albe continua ad applicarsi.

## Obiettivo prossimo commit Codex

Estendere **solo** `ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py` e, soltanto se necessario e motivato, il DEV orchestrator di `196-mio_civ_save_before_restore.jsfrag`. **Non cambiare motori, semantiche di campionamento, ricette, eventi canonici o probabilità.**

Riutilizzare l'helper test di fermentazione per costruire due percorsi end-to-end separati:
1. **Essiccazione:** predispone l'evento `conservazione-alimenti-primo-tentativo`, scelta canonica di `sun-thin` in ambiente `mild/dry` oppure `air` in `mild/dry`; due campioni validi, due `useful` nello stesso ramo, due review con `conservazione-alimenti-esito`, conferma dal motore, consolidamento `conservazione-consolidamento-essiccazione` mediante dispatcher e scelta `technology.discover`, check `discoveredDay`.
2. **Affumicatura:** partita/fixture distinta, **lotti freschi `meat` o `fish` realmente presenti** e adatti a `takeSample`, metodo canonico `hearth-distant` o `hearth`. Assicurarsi che `active.sample.category` sia carne/pesce, `active.plannedBranch==='affumicatura'`, `plannedOutcome==='useful'` a ciascuno dei due avvii. Due review, `confirmed.affumicatura`, consolidamento `conservazione-consolidamento-affumicatura`, scoperta reale.

Per entrambe le catene: nessun flag `usefulResults/confirmed/discovered` scritto a mano; scegliere i metodi attraverso pulsanti **reali** del primo evento, non invocando `start` su uno stato pubblicato. Se serve una fixture, descrivere esattamente l'origine del lotto e la sua qualità/quantità: usare `FoodLotEngine.add` e le regole del dominio, senza alterare direttamente il risultato. **Non riscrivere il seed o il campione dopo l'avvio** per ottenere `useful`.

## Test negativi irrinunciabili

- **Affumicatura + piante/radici/semi**: il ramo effettivo risulta essiccazione oppure la prova viene validamente respinta; NON certificare affumicatura.
- **Essiccazione umida/fredda** con `sun-thin` dà `partial`: niente conferma, niente discovery.
- **Una sola utile**: consolidamento respinto, ledger invariato.
- **Due prove ma almeno una non utile o ramo diverso**: conferma non raggiunta, consolidamento respinto.
- **Seconda prova prima di review/cooldown**: non avviabile.
- **Spese**: legna/fibre e campione sottratti una volta per tentativo, stato invariante durante il replay DEV, senza secondo pagamento dopo reload.
- **Persistenza**: 91 eventi, ledger atteso 2 avvii/2 esami/1 consolidamento per ogni ramo positivo, nessun doppio evento, Progetti accurato nelle fasi e tick naturale successivo coerente.
- **Modalità naturale**: helper DEV inattivi; con altri tentativi o cambio stagione, seguire le guardie correnti e passare ai tick ordinari.
- **Mutua indipendenza**: usare partite/contesti o clone separati per ciascun ramo; non dare per scontato che `chainStatus()` (che aggrega `confirmed/discovered` tra i rami) resti semanticamente corretto quando in una sola partita coesistono più tecniche.

## Output e reporting

- Conservare la matrice dei 91 eventi e 176 condizioni **senza modificare la classe predisponibile** solo perché un popup ha superato il test. Aggiungere la colonna/stato di collaudo effettivamente certificato per `conservazione-consolidamento-essiccazione` e `conservazione-consolidamento-affumicatura` solo dopo prove reali.
- Aggiornare `Documentazione/Candidati/COLLAUDO_PREPARATORE_SCENARI_PR91.md` con categoria del campione, metodo, condizioni all'avvio, due durate, review e discovery separate per ramo.
- Se sono modificati i sorgenti HTML, ricostruire strict i 282 frammenti e aggiornare `ModularizzazioneFase5/dist` e manifest coerentemente. Se si modifica solo la suite test e la documentazione, **non ricompilare inutilmente l'HTML**.
- Al termine CI verde, PR ancora draft, nessun merge main.

**Ordine suggerito per risparmiare token Codex:** prima essiccazione come variante minima del test già funzionante; poi affumicatura con fixture carne/pesce validata; infine i test negativi e il riepilogo. Non ripetere l'analisi del progetto già presente negli audit.
