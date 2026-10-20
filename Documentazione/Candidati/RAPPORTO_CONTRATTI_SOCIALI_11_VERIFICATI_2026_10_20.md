# Verifica dei contratti parametrizzati delle 11 schede sociali — 20 ottobre 2026

## Esito

La baseline possedeva gia' editor e lettori dei parametri delle 11 schede. Il problema non era inventare altre proprieta' arbitrarie: era provare che gli editor, il catalogo e il motore concordassero sugli stessi campi e che gli effetti fossero realmente osservabili.

Sono stati aggiunti test di regressione statici e sei sonde Chromium nuove (19 totali con le 13 precedenti). **CI completa PASS**: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39487571443 (commit b85a447200c5f8946d5efcb16936e8fd36d3458f).

## Matrice del contratto sociale

| Scheda | Proprieta native parametrizzate | Verifica eseguita |
|---|---|---|
| memoria-scorte | reserveDays, nativeStartDay, testi, scelte | editor, validatore, lettura StockEngine.days per 3 politiche |
| prima-voce | foundation.authorityPoints, foundation.criteria (16 scelte, delta e learningFactor), nativeStartDay, testi/scelte | editor, confronto authorityPoints, fondazione e criterio reale SocialEngine |
| criteri-guide | 16 criteri individuali gestiti tramite prima-voce.foundation, testi/scelte propri | editor dedicato apre matrice condivisa, modifica e valori verificati dal gioco |
| primo-patto | customRules, tutelaPriority, nativeStartDay, testi/scelte | editor, impostazione concreta diritto alimentare dal SocialEngine |
| primo-boccone | foodChoiceRules, nativeStartDay, testi/scelte | editor, SocialEngine.resolve -> FoodDistributionEngine.choose |
| oltre-visibile | nativeStartDay, testi/scelte native | editor, validazione temporale e SocialEngine.activationDay |
| uno-molti | philosophyPoints, collectiveGuaranteePercent, nativeStartDay, testi/scelte | editor, effetto reale floor 41%, filosofia e blocco duplicazioni |
| confini | philosophyPoints, nativeStartDay, testi/scelte | editor e vero cambiamento apertura nel SocialEngine |
| via-forza | philosophyPoints, nativeStartDay, testi/scelte | editor e vero cambiamento filosofia della forza |
| peso-scelta | traditionWeights, testi/scelte contestuali | editor, differenza misurata di +3 nel peso razioni |
| peso-riforma | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform, nativeStartDay, testi/scelte | editor, sei lettori di conseguenza e una vera applicazione della riforma razioni con anti-duplicazione |

## Prove di percorso

- Atlante: tutte le 11 schede apribili e relativi controlli presenti; campo modificato davvero nel DOM, validato e salvato in localStorage.
- Gioco: importazione e normalizzazione simultanea dei parametri delle 11 schede; controllo cumulativo dei campi; rifiuto parametro fuori intervallo.
- Gioco: veri effetti di fondazione, criteri, forza, confini, garanzia collettiva, Primo Patto, Primo Boccone, obiettivi scorte, rilevanza tradizioni, riforme; percorso di risoluzione con anti-riapplicazione.
- Gioco: `UnifiedCatalog44.install`, salvataggio JSON in localStorage e successivo `load()` con parametri intatti.
- I due HTML candidati rimangono offline e autonomi e sono ricostruibili dai frammenti modulari e dal catalogo canonico.

## Limitazioni residue

Queste prove dimostrano la parametrizzazione dei **campi attualmente previsti dal contratto**. Non certificano ciascuna singola scelta narrativa con tutte le sue varianti, tutte le condizioni di attivazione naturale alle soglie, i salvataggi legacy autentici o l'import/export via selezione reale di file dell'utente. Non creare nuove meccaniche per coprire condizioni non previste senza decisione di design. L'evento registry `presenza-ormai-familiare` rimane solo Atlante finche' non ne viene approvata l'attivazione nel Gioco.

Nessun cambiamento agli HTML ufficiali `main`. PR #3 rimane isolata, e la diagnosi salvataggi PR #2 rimane separata. L'unica logica di catalogo introdotta e' la sorgente canonica condivisa; editor e proprietari sociali erano gia' in larga parte presenti: i nuovi test ne provano il contratto.
