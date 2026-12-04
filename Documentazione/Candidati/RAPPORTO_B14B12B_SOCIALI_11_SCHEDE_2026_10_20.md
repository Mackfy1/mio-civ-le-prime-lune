# Mio Civ — Blocco 14B/12B · Integrazione sociale cumulativa

**Data:** 20 ottobre 2026. **Stato:** candidate implementate; collaudi rimandati come richiesto.

## Candidate
- Gioco v1.62.94: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_94_Sociali_Regole_B14B12B_CANDIDATO.html`.
- Atlante v5.57: `Atlante/Candidati/MioCiv_Atlante_v5_57_Sociali_Regole_B14B12B_CANDIDATO.html`.

## Contratti esposti e proprietari delle 11 schede
| ID | Controlli meccanici disponibili | Proprietario |
|---|---|---|
| prima-voce | foundation.authorityPoints, foundation.criteria | SocialEngine.adoptInstitution / adoptInstitutionSelection |
| primo-patto | customRules, tutelaPriority | SocialEngine.adoptFirstPact / FoodDistributionEngine |
| uno-molti | philosophyPoints per 4 scelte; **nuovo commonFoodFloor** 0–100, default 35 | SocialEngine.adoptCollective |
| peso-riforma | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform, **nuovo traditionPoints** per 4 scelte | SocialEngine.adoptTradition / WorkCustom / FoodDistributionEngine / StockEngine |
| memoria-scorte | testi, opzioni native stock-first-memory | StockEngine.choose |
| oltre-visibile | testi, opzioni native credenza | SocialEngine.adoptBelief |
| primo-boccone | testi, opzioni native diritto alimentare | FoodDistributionEngine.choose |
| confini | philosophyPoints per 4 scelte | SocialEngine.adoptForeign |
| via-forza | philosophyPoints per 4 scelte | SocialEngine.adoptForce |
| peso-scelta | testi, scelta fra soli precedenti eleggibili | SocialEngine.traditionCandidates / chooseTraditionFocus |
| criteri-guide | testi, scelta fra 16 criteri reali; tuning condiviso `prima-voce.foundation.criteria` | SocialEngine.adoptInstitutionSelection |

## Implementazione 12A–12B
- 12A: `philosophyPoints` con oggetti a quattro chiavi, punteggi interi tra -3 e +3. Default `uno-molti` [2,-2,0,0], `via-forza` [-2,2,0,0], `confini` [2,0,-2,0]. Consumo diretto nei tre metodi adottivi.
- 12B: `uno-molti.commonFoodFloor` 0–100, default 35. Consumo in `SocialEngine.adoptCollective` per `effect.floor` della sola opzione `comune`.
- 12B: `peso-riforma.traditionPoints` con quattro interi tra -3 e +3 (default -2, 1, 2, 0), letti una sola volta da `SocialEngine.adoptTradition`.
- Ogni campo ha convalida in Gioco e Atlante e controllo editoriale. Assenza campo conserva risultato precedente. Scelte e attivazioni non duplicate; nessuna esecuzione del JSON come codice.

## Limiti espliciti
**Tutte le undici schede hanno già un proprietario nativo e binding narrativo, ma non tutte hanno nuovi parametri numerici.** Le tre scelte di politica di scorte, diritti alimentari e credenze usano enum nativi; renderli liberamente permutabili richiederebbe decidere se si vuole cambiare la semantica di ogni opzione. `peso-scelta` sceglie soltanto precedenti reali; `criteri-guide` condivide correttamente i tuning di `prima-voce`. Non presentare la situazione come tutti i possibili parametri della simulazione già esportati.

La logica dei trigger sociali (tempi, eleggibilità, contesti) non è stata ancora resa configurabile, né le singole conseguenze di ogni scelta di tutte le schede. Il collaudo dovrà verificare con attenzione la serializzazione e il ritorno dei default.

## Collaudi e rilascio
**Nessun nuovo test eseguito su 1.62.94 / 5.57**; 76 PASS storici solo su 1.62.88 / 5.51. Nessuna promozione ufficiale. `MANIFEST.json`, `STATO_PROGETTO.md` e HTML ufficiali invariati. Rollback al paio di candidate 1.62.93 / 5.56.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_57_Sociali_Regole_B14B12B_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_57_Sociali_Regole_B14B12B_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_94_Sociali_Regole_B14B12B_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_94_Sociali_Regole_B14B12B_CANDIDATO.html)
