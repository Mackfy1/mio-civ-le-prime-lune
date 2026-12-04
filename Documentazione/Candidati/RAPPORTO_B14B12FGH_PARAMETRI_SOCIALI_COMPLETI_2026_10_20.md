# Mio Civ — B14B/12F–12H: ulteriore parametrizzazione delle 11 schede sociali

Data 20 ottobre 2026. Candidate non promosse: Gioco v1.63.00 / Atlante v5.63.

## Sorgente e consegna
Repository privato Mackfy1/mio-civ-le-prime-lune, main. Base: Gioco v1.62.97 / Atlante v5.60, a loro volta cumulative delle candidate precedenti.
- Gioco/Candidati/MioCiv_LePrimeLune_v1_63_00_Sociali_Contratti_B14B12H_CANDIDATO.html — commit 20df4a918d517b4a931fecb5f44a59d30ffbc618
- Atlante/Candidati/MioCiv_Atlante_v5_63_Sociali_Contratti_B14B12H_CANDIDATO.html — commit a5efe39f368d59bea8cad30e51e12961233a7d2f
Intermedi B14B/12F v1.62.98/v5.61; 12G v1.62.99/v5.62. Questi ultimi non vanno adottati perché il validatore iniziale 12G non ammetteva alcuni parametri combinati; il problema è corretto cumulativamente in 12H.

## Nuovi parametri effettivamente aggiunti
1. **Il Peso della Scelta**: `traditionWeights` con sei chiavi: razioni, garanzia, cacciatori, accesso_lavoro, scorte, tutela; interi -5…5, default 0. Lettura da `SocialEngine.traditionCandidates` sui soli precedenti già esistenti; non modifica l'insieme dei candidati, soltanto la rilevanza e l'ordine.
2. **Attivazioni sociali**: `nativeStartDay`, intero 1…3600, opzionale; default storico come segue: memoria-scorte 3, prima-voce 12, oltre-visibile 100, primo-patto 180, primo-boccone 240, uno-molti 720, confini 1800, via-forza 2880, peso-riforma 3150. `SocialEngine.tick` legge questo limite al posto della soglia assoluta, mantenendo invariati i prerequisiti di formazione, i ritardi relativi, il limite superiore 3600 e i contesti effettivi. `criteri-guide` segue immediatamente la decisione sull'istituzione e non ha soglia indipendente; `peso-scelta` è la fase del medesimo evento `peso-riforma`, senza trigger autonomo.
3. **Contratto compositivo**: `UnifiedCatalogRules44.clean` di entrambi gli HTML con lista rigorosa di chiavi facoltative consentite per ogni scheda, sommate a quelle obbligatorie. Risolve il conflitto fra nuovi `nativeStartDay` e `foundation`, `customRules`, `reserveDays`, `foodChoiceRules`, `philosophyPoints`, riforme. Campi arbitrari continuano a essere rigettati; ogni valore opzionale ha inoltre una validazione per tipo/intervallo.

## Matrice delle 11 schede (configurazioni cumulative)
| Scheda | Parametri meccanici | Proprietario |
|---|---|---|
| prima-voce | foundation.authorityPoints, foundation.criteria, nativeStartDay | SocialEngine.adoptInstitution/selection/tick |
| criteri-guide | foundation.criteria condiviso, senza copia né trigger proprio | SocialEngine.institutionSelectionEvent/adoptInstitutionSelection |
| primo-patto | customRules, tutelaPriority, nativeStartDay | SocialEngine.adoptFirstPact |
| primo-boccone | foodChoiceRules, nativeStartDay | FoodDistributionEngine.event/choose/plan, SocialEngine.resolve/tick |
| uno-molti | philosophyPoints, collectiveGuaranteePercent, nativeStartDay | SocialEngine.adoptCollective; FoodDistributionEngine.plan/hunterPlan |
| memoria-scorte | reserveDays, nativeStartDay | StockEngine.choose/days e SocialEngine.tick |
| oltre-visibile | nativeStartDay; credenze narrative senza poteri simulati | SocialEngine.adoptBelief/tick |
| confini | philosophyPoints, nativeStartDay | SocialEngine.adoptForeign/tick |
| via-forza | philosophyPoints, nativeStartDay | SocialEngine.adoptForce/tick |
| peso-scelta | traditionWeights; attivazione subordinata a peso-riforma | SocialEngine.traditionCandidates, traditionFocusEvent |
| peso-riforma | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform, nativeStartDay | SocialEngine.traditionChanges/adoptTradition/tick |

## Limiti deliberatamente fissi
Coorti aggregate età/sesso, WorkCustom/WorkCohorts, NutritionCohorts e debito nutrizionale, FoodDistributionEngine.hunterPlan con sola precedenza a cacciatori assegnati, StockEngine proprietario delle riserve. Inalterati ID e ordine delle scelte, calendari relativi tra eventi, contesti di credenza e contatti effettivi, candidati storicamente presenti, proprietà delle scelte e del motore; nessuna esecuzione di codice importato o motore parallelo.

## Verifiche realmente eseguite
- Letti STATO_PROGETTO, ISTRUZIONI_IA, ARCHITETTURA, MANIFEST e ultimi rapporti rilevanti.
- Letti blob sorgente completi di entrambe le candidate.
- Verificata l'unicità dei punti di sostituzione e pubblicati quattro HTML intermedi + coppia cumulativa finale.
- **Parsing V8/Function di tutti gli script JavaScript eseguibili su Gioco v1.63.00 e Atlante v5.63: superato, 1 script gioco e 5 script Atlante.** Script JSON esplicitamente esclusi dal parsing JavaScript.

## NON eseguiti
Test dinamici di esecuzione, Browser/Chromium, import/export del catalogo, vecchi salvataggi, test integrati delle 11 catene, verifica grafica e regressioni. Non si dichiara il collaudo completo; i 76 PASS storici appartengono a basi precedenti. I nuovi limiti temporali possono cambiare la storia della partita quando configurati; per default sono invariati.

## Stato
Coprire un parametro non garantisce di aver parametrizzato *tutte* le formule interne; questa matrice distingue i campi reali dalle meccaniche volutamente fisse. Resta necessario il collaudo della nuova coppia e l'analisi approfondita di eventuali rami non censiti. Nessuna promozione agli ufficiali, STATO_PROGETTO e MANIFEST invariati. Famiglie future: predatori, spedizioni, ritorni, origini e segnali.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_63_Sociali_Contratti_B14B12H_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_63_Sociali_Contratti_B14B12H_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_63_00_Sociali_Contratti_B14B12H_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_63_00_Sociali_Contratti_B14B12H_CANDIDATO.html)
