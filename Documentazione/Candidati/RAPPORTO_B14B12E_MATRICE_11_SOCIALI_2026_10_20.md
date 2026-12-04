# Mio Civ — B14B/12E · Matrice di integrazione delle 11 schede sociali
Data: 20 ottobre 2026. Versioni candidate (non ufficiali): Gioco v1.62.97, Atlante v5.60.

## Provenienza
Repository privato Mackfy1/mio-civ-le-prime-lune, main. Riletti STATO_PROGETTO, ISTRUZIONI_IA, ARCHITETTURA, MANIFEST e rapporto 12D; ispezionate le sorgenti HTML candidate v1.62.96/v5.59 e il ramo SocialEngine.tick della v1.62.97. Le candidate cumulative non sostituiscono gli ufficiali del manifest (v1.61/v3.1).

## File pubblicati
- Gioco/Candidati/MioCiv_LePrimeLune_v1_62_97_Sociali_Integrate_B14B12E_CANDIDATO.html — commit 0b1983ec53820da4c47f0b13e44b7a9d8c5c8167
- Atlante/Candidati/MioCiv_Atlante_v5_60_Sociali_Integrate_B14B12E_CANDIDATO.html — commit b54b6b52e5edafe8dbd9078c148fab2de7078469

## Risoluzione B14B/12E
La sostituzione narrativa NativeNarratives/NativeSlots/UnifiedEvents può oscurare le descrizioni di una mappatura alimentare modificata in Primo Boccone. In `modalEvent()` viene ora mostrata sempre, quando si presenta food-rights, la regola reale `FoodDistributionEngine.label` e la descrizione da `FoodDistributionEngine.RULES`, a prescindere dai testi importati. Il motore continua a usare una sola `FoodDistributionEngine.choose` in `SocialEngine.resolve`. L'Atlante resta invariato meccanicamente dalla v5.59, ma è stato ripubblicato cumulativamente v5.60.

## Matrice delle 11 schede
| ID | Runtime nativo / attivazione verificata in SocialEngine.tick | Configurazione facoltativa e default | Proprietario e parti intenzionalmente fisse |
|---|---|---|---|
| prima-voce | first-voice; istituzione assente, alba ≥12 e ≤3600 | foundation.authorityPoints (chief -3, council +1, assembly +2, guides +3), range -9..9; foundation.criteria, delta e learningFactor nei limiti del validatore | adoptInstitution, institutionSelectionEvent e adoptInstitutionSelection; identità delle quattro istituzioni fissa |
| criteri-guide | institution-selection; segue istituzione attiva e selezione non ancora effettuata | Nessuna matrice duplicata: UI legge e scrive prima-voce.foundation.criteria (16 decisioni tecniche); parametri condivisi con prima-voce | SocialEngine; mostra solo quattro scelte della forma di governo scelta; scelta differita e apprendimento su lavori effettivi |
| oltre-visibile | beyond-visible; istituzione attiva, religione formativa assente, alba ≥ max(100, istituzione+30), ≤3600, religiousContext effettivo | Solo testi/descrizioni: non è giustificato introdurre nuove grandezze numeriche | adoptBelief registra una sola credenza e cronaca; nessuna magia, nuova risorsa, autorità religiosa o culto simulato |
| primo-patto | first-pact; religione registrata, consuetudini non ancora fondate, alba ≥ max(180, origine religiosa+35), ≤3600, firstPactContext reale | customRules: mappatura delle quattro regole alimentari; tutelaPriority intero 0..4 default 0 | SocialEngine.adoptFirstPact; tutela locale e FoodDistributionEngine; target animale e lavoro da contesto verificato, non creati |
| primo-boccone | food-rights; patto registrato, diritto non deciso, alba ≥ max(240, patto+35) e popolazione positiva | foodChoiceRules: pari/giovani/adulti/fragili ciascuno su uno dei quattro tipi reali; default identitario | FoodDistributionEngine.event, choose e plan; la mappatura modifica il diritto, non cibo o persone; descrizione effettiva sempre visibile nel modal |
| uno-molti | one-and-many; patto registrato, collettivo non deciso, alba ≥ max(720, patto+90), ≤3600, collectiveContext reale | philosophyPoints su 4 scelte (2,-2,0,0), -3..3; collectiveGuaranteePercent 0..100 default 35 | adoptCollective e FoodDistributionEngine.plan/hunterPlan; precedenza a cacciatori realmente assegnati, debito nutrizionale per coorte fisso |
| confini | beyond-our-borders; collettivo attivo, orientamento esterni non deciso, alba ≥ max(1800, collettivo+90), ≤3600, foreignContext reale | philosophyPoints (2,0,-2,0), -3..3 | adoptForeign registra filosofia e memoria; contatti con altre tribù NON vengono creati |
| via-forza | the-way-of-force; confini deciso, forza non decisa, alba ≥ max(2880, confini+90), ≤3600, forceContext reale | philosophyPoints (-2,2,0,0), -3..3 | adoptForce registra orientamento; nessuna aggressione o battaglia generata |
| memoria-scorte | stock-first-memory; tutorial originario non completato, alba ≥3 | reserveDays: stagionale 15, inverno 45, emergenza 30, range 1..90 | StockEngine.choose e days; politica generale e prenotazione reale protetta, riserva non moltiplicata |
| peso-scelta | tradition-focus; dopo confini, forza, alba ≥ max(3150, forza+90, confini+90), ≤3600, traditionContext con >1 candidato | Candidati derivati dai fatti in SocialEngine.traditionCandidates, non editor di pesi indipendenti | chooseTraditionFocus riverifica l'ID contro i precedenti presenti; non creare target fittizi |
| peso-riforma | weight-of-traditions; medesima finestra; immediato con 0/1 candidato, oppure dopo peso-scelta | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform già in Atlante; default nelle funzioni native | traditionChanges/adoptTradition; WorkCustom, FoodDistributionEngine, StockEngine, tutela fauna proprietari degli effetti; nessuna doppia applicazione |

## Contratti e formati
- NativeSlots 2.0, NativeNarratives 1.0, EventAdapter 2.0, UnifiedCatalogRules44, NativeContracts53 e chiavi tecniche di scelta non modificati intenzionalmente.
- Ogni modifica numerica o di mappatura è facoltativa e passa attraverso il catalogo unificato e UnifiedCatalogRules44.clean in entrambi gli HTML. Per criteri-guide i valori sono serializzati esclusivamente su prima-voce.
- Editing e export Atlante tramite catalogo, import gioco con contratto già presente. Non è stata introdotta una via parallela di effetti.
- Le condizioni riportate sono quelle lette nel ramo tick; richiedono verifiche runtime sui vecchi salvataggi.

## Verifiche realmente eseguite
- Lettura dei documenti obbligatori, dei due HTML base dal GitHub privato e del ramo tick della nuova candidata.
- Sostituzione mirata con controllo di unicità del punto di codice e pubblicazione via create_file dei due HTML completi.
- Verifica statica del nuovo testo esplicativo nella candidata del Gioco.
NON ESEGUITI: sintassi V8 di tutti gli script, Chromium, simulazioni delle 11 scelte, migrazioni salvataggi, import/export JSON e test regressivi. I 76 PASS sono storici, non applicabili a queste candidate. Pertanto l'integrazione è mappata e pubblicata, ma NON certificata come completata/affidabile a runtime.

## Rischi e lavoro residuo
Il ramo food-rights assume l'ordine nativo delle quattro scelte per mostrare la conseguenza; l'ordine tecnico deve rimanere fisso. Un JSON malformato deve essere sempre rigettato dal validatore. Da verificare in browser che il testo dinamico sopravviva a tutte le varianti NativeSlots; testare l'effetto sulla coorte cacciatori, la riforma successiva, permessi WorkCustom, salvataggi e file di catalogo legacy. Nessuna modifica agli ufficiali o MANIFEST; eventuale rollback: Gioco v1.62.96/Atlante v5.59.

Famiglie native successive: predatori, spedizioni, ritorni, origini, segnali.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_60_Sociali_Integrate_B14B12E_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_60_Sociali_Integrate_B14B12E_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_97_Sociali_Integrate_B14B12E_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_97_Sociali_Integrate_B14B12E_CANDIDATO.html)
