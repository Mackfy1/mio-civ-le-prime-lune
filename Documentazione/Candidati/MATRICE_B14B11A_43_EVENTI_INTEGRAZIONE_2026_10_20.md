# Mio Civ — Blocco 14B/11A · Matrice reale di integrazione nativa

**Fonte:** HTML candidati Gioco v1.62.88 / Atlante v5.51, branch main, 20 ottobre 2026.

## Diagnosi
Il catalogo comprende **43 schede native**. La convalida `UnifiedCatalogRules44.clean()` applicata da entrambi gli HTML accetta campi meccanici opzionali soltanto per `prima-voce`, `primo-patto` e `peso-riforma`. Gli altri 40 slot consentono testi, descrizioni, scelta con ID fisso e (per spedizioni) varianti narrative fino a tre fasi, ma **non nuovi parametri di meccanica**. Non dedurre che ciascuna scheda abbia effetti: 23 schede hanno 0 scelte e sono spesso segnali, cronache, rapporti o eventi automatici.

La seguente tabella mostra il collegamento ESISTENTE al motore e non attesta una nuova integrazione meccanica.

| Scheda ID | Famiglia | Proprietario attivazione | Proprietario risoluzione | Scelte | Campi meccanici già ammessi in catalogo | Stato |
|---|---|---|---|---:|---|---|
| `prima-voce` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | foundation.authorityPoints, foundation.criteria | Parziale; richiede inventario completo |
| `primo-patto` | social | `SocialEngine` | `SocialEngine.resolve` | 6 | customRules, tutelaPriority | Parziale; richiede inventario completo |
| `uno-molti` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `predatore-caccia` | predator | `PredatorIncidentEngine` | `PredatorIncidentEngine.resolve` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `sped-sentiero` | expedition | `expeditionFlow` | `applyExpeditionEventChoice` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `un-animale-nei-dintorni` | chronicle | `note` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `la-vita-segue-il-suo-corso` | chronicle | `note` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `prelievo-scorte-spedizione` | chronicle | `note` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `rimedi-insufficienti` | signal | `CommunitySignals.current` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `morale-fragile` | signal | `CommunitySignals.current` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `spedizione-richiede-attenzione` | signal | `CommunitySignals.current` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `avvicinarsi-dell-inverno-v1-42` | signal | `SeasonalPlanning.signal` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `fame-cibo-disponibile-ma-protetto` | signal | `CommunitySignals.current` | `` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `sped-acqua` | expedition | `expeditionFlow` | `applyExpeditionEventChoice` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `sped-orientamento` | expedition | `expeditionFlow` | `applyExpeditionEventChoice` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `sped-fauna` | expedition | `expeditionFlow` | `applyExpeditionEventChoice` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `peso-riforma` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | workReform, rationReform, guaranteeReform, hunterReform, stockReform, protectionReform | Parziale; richiede inventario completo |
| `sped-isolamento` | expedition | `expeditionFlow` | `applyExpeditionEventChoice` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `predatore-campo` | predator | `PredatorIncidentEngine` | `PredatorIncidentEngine.resolve` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `predatore-raccolta` | predator | `PredatorIncidentEngine` | `PredatorIncidentEngine.resolve` | 3 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `memoria-scorte` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `oltre-visibile` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `primo-boccone` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `confini` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `via-forza` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `peso-scelta` | social | `SocialEngine` | `SocialEngine.resolve` | 4 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `criteri-guide` | social | `SocialEngine` | `SocialEngine.resolve` | 16 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `campo-abbandonato` | return | `abandonedReturnEvent` | `resolveAbandonedReturn` | 2 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `origine-esploratori` | origin | `OriginEngine` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `origine-mandrie` | origin | `OriginEngine` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `origine-nuove-terre` | origin | `OriginEngine` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `origine-oltre-orizzonte` | origin | `OriginEngine` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `tutorial-lavoro` | tutorial | `WorkTutorial` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `condizioni-avverse` | exp-auto | `expeditionFlow` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `tracce-nel-territorio` | exp-auto | `expeditionFlow` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `materiali-superficiali-osservati` | exp-auto | `expeditionFlow` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `resoconto-spedizione` | report | `showExpeditionReport` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `la-fame-si-avvicina` | signal-multi | `CommunitySignals` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `il-cambio-di-stagione` | season | `SeasonalPlanning` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `situazioni-correnti-v1-41` | signals-common | `CommunitySignals` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `arrivi-ritorni-trasferimenti` | migration-chronicle | `MigrationEngine` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `prede-non-trovate` | hunt-warning | `HuntingWatch` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |
| `prede-tornate` | hunt-return | `HuntingWatch` | `native-owner` | 0 | Nessun parametro numerico/di regola autorizzato; testi e scelte editoriali | Collegamento nativo presente; estensione parametri da progettare |

## Invarianti e implementazione necessaria

1. Non trasformare cronache, segnali e resoconti senza scelte in eventi decisionali artificiali: il loro motore nativo è già responsabile delle conseguenze.
2. Per ogni parametro mancante individuare formula, limiti, valore predefinito, ambito e consumatore reale nel proprietario nativo; aggiornare insieme convalida Gioco + convalida Atlante + editor UI + export + punto di lettura nel motore.
3. L'assenza del parametro deve mantenere il risultato storico (retrocompatibilità cataloghi 3.5 e salvataggi), senza seconda applicazione o pacchetto `EventAdapter` parallelo.
4. Nessuna libertà di cambiare `activation.engine`, `resolution.engine`, ID o posizione scelte; nessuna esecuzione di codice JSON.
5. Dopo l'integrazione, creare candidate HTML Gioco e Atlante complete e confrontare i sorgenti. Rimandare il collaudo cumulativo a una fase separata, come richiesto dall'utente.

## Stato alla stesura
**Non sono ancora completate le 43 integrazioni meccaniche.** Questa è una verifica puntuale del contratto sorgente e la matrice di lavoro, non un rilascio. HTML candidati, manifest e ufficiali invariati.
