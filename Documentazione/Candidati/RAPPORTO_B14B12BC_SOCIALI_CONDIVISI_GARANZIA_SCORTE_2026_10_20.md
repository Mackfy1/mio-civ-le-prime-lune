# Mio Civ — B14B/12B–12C · Criteri condivisi, garanzia e riserve
Data: 20 ottobre 2026. Stato: candidate NON collaudate, nessuna promozione.

## Base verificata
- Gioco v1.62.93 (B14B/12A), Atlante v5.56 (B14B/12A) letti direttamente dai blob GitHub.
- Documenti letti: STATO_PROGETTO, ISTRUZIONI_IA, ARCHITETTURA, MANIFEST, audit 43 schede, rapporti 11F/12A.
- STATO_PROGETTO e MANIFEST restano riferiti alla versione ufficiale v1.61/v3.1, volutamente non aggiornati.

## Pubblicazioni cumulative
- B14B/12B: Gioco v1.62.94 commit 88d222d46d73631c7b9987a2e9ac00bfcf13be1b; Atlante v5.57 commit ba85d05502e015dd2b74c90fbcb3823a3ef9f8e3.
- B14B/12C: Gioco v1.62.95 commit 14a86dcf97815b2ddb0fbf7d57dac85ad943abfc; Atlante v5.58 commit b967b6c8c6787e7a686347e9d3eaa244cb7e959f.
- Gioco/Candidati/MioCiv_LePrimeLune_v1_62_95_Garanzia_Riserve_B14B12C_CANDIDATO.html
- Atlante/Candidati/MioCiv_Atlante_v5_58_Garanzia_Riserve_B14B12C_CANDIDATO.html

## Modifiche effettive
1. **Prima Voce / Criteri delle Guide**: l'Atlante espone *la medesima* matrice di autorità, delta per asse e fattore apprendimento in entrambe le schede, ma scrive soltanto nella proprietà `prima-voce.foundation`. Il Gioco usa `SocialEngine.leadershipConfiguration()` per leggere la configurazione nei tre percorsi `adoptInstitution`, `institutionSelectionEvent` e `adoptInstitutionSelection`. Non viene creata una seconda matrice. Parametri esistenti: authorityPoints -9…+9; delta assi -9…+9; learningFactor secondo validatore storico. Scelte e ID originali conservati.
2. **L'Uno e i Molti**: `collectiveGuaranteePercent` facoltativo 0…100, default 35. Solo la scelta `comune` lo consuma tramite `SocialEngine.adoptCollective` e produce il medesimo effetto `garanzia_razione` gestito dal `FoodDistributionEngine`. Il motore distribuisce soltanto scorte disponibili. Le altre scelte continuano a usare la logica storica.
3. **Memoria delle Scorte**: `reserveDays` facoltativo con esattamente `stagionale`, `inverno`, `emergenza` (interi 1…90), default 15, 45 e 30. `StockEngine.days` rimane l'unico calcolatore degli obiettivi delle riserve. Nessuna nuova risorsa né deroga ai vincoli sui prelievi.
4. Aggiornati `UnifiedCatalogRules44.clean` in ENTRAMBI gli HTML e gli editor Atlas: chiavi autorizzate, controllo tipi/intervalli, esportazione nel catalogo unificato esistente.

## Matrice 11 schede — stato reale
| ID | Contratto e proprietario | Parametri in candidate | Stato residuo |
|---|---|---|---|
| prima-voce | first-voice, SocialEngine | foundation.authorityPoints e foundation.criteria, editabili anche da criteri-guide | Verificare attivazioni e tutte le combinazioni |
| criteri-guide | institution-selection, SocialEngine | matrice condivisa prima-voce.foundation (nessuna copia) | Verificare i 16 criteri e apprendimento |
| primo-patto | first-pact, SocialEngine / FoodDistributionEngine | customRules, tutelaPriority | Condizioni e casi limite da auditare |
| primo-boccone | food-rights, FoodDistributionEngine.choose | mapping delle quattro regole native fisso | Non è stata introdotta modifica meccanica |
| uno-molti | one-and-many, SocialEngine / FoodDistributionEngine | philosophyPoints; collectiveGuaranteePercent 0–100 (35) | Testare coorti e precedenza cacciatori |
| memoria-scorte | stock-first-memory, StockEngine.choose / days | reserveDays, 1–90 (15/45/30) | Testare stagioni, prelievi e vecchi cataloghi |
| oltre-visibile | beyond-visible, SocialEngine.adoptBelief | nessun parametro meccanico nuovo | Credenze native senza poteri soprannaturali |
| confini | SocialEngine.adoptForeign | philosophyPoints -3…+3 | Nessun contatto fittizio aggiunto |
| via-forza | SocialEngine.adoptForce | philosophyPoints -3…+3 | Nessuna aggressione fittizia aggiunta |
| peso-scelta | tradition-focus, SocialEngine.traditionCandidates | precedenti dinamici reali, peso non esposto | Candidati derivati dai fatti; niente voci inventate |
| peso-riforma | SocialEngine.adoptTradition e traditionChanges | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform | Validare tutti i sottocasi |

## Ambito fisso e protezioni
- Scelte e ordine delle scelte non modificati.
- Activation e resolution native rispettate; nessun nuovo EventAdapter e nessun eval da JSON.
- WorkCustom, WorkCohorts, NutritionCohorts e la memoria del debito per sesso/mese non modificati.
- Le politiche di magazzino restano in StockEngine; gli effetti alimentari in FoodDistributionEngine.
- Formati di import/export, salvataggi, NativeSlots, NativeNarratives non intenzionalmente modificati.
- L'editor Atlante può mostrare gli stessi controlli su due schede, ma il dato serializzato esiste solo su prima-voce.

## Verifiche realmente eseguite
- Lettura di entrambi i blob HTML completi prima delle modifiche.
- Controlli di unicità delle stringhe bersaglio in fase di sostituzione.
- Rilettura dei blob v1.62.95/v5.58 pubblicati: dimensioni >1MB, firme dei nuovi consumer/editor/validator trovate, tag script di chiusura presenti.
- NON ESEGUITI: parsing JavaScript/V8, browser Chromium, partita simulata, test import/export catalogo, regressione completa. I 76 PASS storici si riferiscono soltanto a v1.62.88/v5.51. Le verifiche statiche non certificano la sintassi né il funzionamento.

## Limitazioni e prossimo lavoro
L'obiettivo di completamento esaustivo di tutte le 11 schede NON è raggiunto. Serve un audit dei rami restanti e la verifica di quali ulteriori leve siano sicure; non si deve spacciare la sola apertura di un editor per integrazione.
Rischi prioritari: import/export con campi nuovi, validatore di vecchi cataloghi, assenza di doppia applicazione, compatibilità della percentuale 0 con lo storico, coorti e riserve tra stagioni.
Famiglie successive: predatori, spedizioni, ritorni, origini, segnali. Nessun HTML ufficiale, MANIFEST o STATO_PROGETTO sovrascritto.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_58_Garanzia_Riserve_B14B12C_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_58_Garanzia_Riserve_B14B12C_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_95_Garanzia_Riserve_B14B12C_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_95_Garanzia_Riserve_B14B12C_CANDIDATO.html)
