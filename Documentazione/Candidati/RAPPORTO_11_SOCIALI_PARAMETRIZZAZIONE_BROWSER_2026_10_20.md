# Collaudo parametrizzazione 11 schede sociali — 20 ottobre 2026

## Ambito

La parametrizzazione di base esiste gia' nel codice precedente: il lavoro qui e' trasformare una supposizione in verifiche concrete. Due HTML offline continuano ad avere un unico catalogo canonico e configurazioni esplicite (44 record Gioco e 45 Atlante, con `presenza-ormai-familiare` escluso solo da Gioco per evitare nuove attivazioni).

## Matrice di 11 schede

| Scheda | Parametri specifici ammessi e visibili in Atlante | Lettore / proprietario |
|---|---|---|
| prima-voce | authorityPoints, criteria (16 criteri e learningFactor), nativeStartDay | SocialEngine: adoptInstitution, adoptInstitutionSelection, activationDay |
| criteri-guide | 16 opzioni configurate nella stessa matrice foundation di prima-voce; testi propri | SocialEngine: institutionSelectionEvent, adoptInstitutionSelection |
| primo-patto | customRules, tutelaPriority, nativeStartDay | SocialEngine: adoptFirstPact, tick |
| primo-boccone | foodChoiceRules, nativeStartDay | FoodDistributionEngine + risoluzione evento / SocialEngine.tick |
| memoria-scorte | reserveDays, nativeStartDay | StockEngine + SocialEngine.tick |
| oltre-visibile | nativeStartDay; testi e scelte proprie | SocialEngine.tick e adoptBelief |
| uno-molti | philosophyPoints, collectiveGuaranteePercent, nativeStartDay | SocialEngine: adoptCollective, FoodDistributionEngine, tick |
| confini | philosophyPoints, nativeStartDay | SocialEngine: adoptForeign, tick |
| via-forza | philosophyPoints, nativeStartDay | SocialEngine: adoptForce, tick |
| peso-scelta | traditionWeights; scheda contestuale che non ha startDay autonomo | SocialEngine.traditionCandidates, chooseTraditionFocus |
| peso-riforma | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform, nativeStartDay | SocialEngine.traditionChanges/adoptTradition |

Gli editor proteggono ID scelta, contratto di attivazione e proprietario nativo. Ogni aggiornamento su input richiama validatore, persistenza catalogo e riapertura editor; il Gioco valida prima di installare. La scheda criteri-guide condivide gli effetti con prima-voce intenzionalmente, non introduce una seconda fondazione.

## Test automatici aggiunti

1. Node static: inventario di tutte le 11 schede, editor, validatore e lettori runtime.
2. Chromium Gioco: imposta contemporaneamente valori NON DEFAULT su 10 schede e testi per criteri-guide; importa con UnifiedCatalog44.clean, verifica attivazioni e matrice, serializzazione; rifiuta un parametro fuori limite.
3. Chromium Atlante: apre una per una le 11 schede, verifica l'esistenza dei controlli e salva una variazione di nativeStartDay. Verifica persistenza in localStorage e validazione.
4. Chromium Gioco: prova direttamente effetti reali del motore di fondazione, criterio, forza, confini e scelta collettiva, con controllo anti-doppia applicazione; la CI deve terminare prima di certificare PASS.

## Limiti da NON confondere con certificazione generale

Le verifiche attuali non costituiscono un collaudo end-to-end di tutte le ramificazioni dei 16 criteri, delle 4-6 scelte per evento, di ogni combinazione di riforma, dell'attivazione spontanea alla soglia, dei salvataggi storici e dell'import/export via file reale. I risultati della pipeline CI sono la fonte per ciascun PASS. Non dichiarare completa la certificazione funzionale sulla sola base di questa matrice. Non introdurre nuove meccaniche senza autorizzazione.

## Conservazione

Branch candidata `candidata/sociali-11-integrazione-20261020`, PR #3 aperta in bozza, nessuna promozione su main. I due HTML autonomi in `Modularizzazione/dist/` sono le candidate tecniche su cui viene eseguita CI.
