# Matrice dipendenze fra eventi e motori

**Stato:** otto schede approfondite (tre sociali iniziali, quattro Origini e un Tutorial); tutti gli altri riferimenti qui sono SOLO mappa di indagine, non analisi completa. Fonte main 2026-10-21, nessuna PR #18.

| Contratto | Proprietario effettivo o indicato | Dati letti | Scritture/risoluzione | Dipendenze e stato |
|---|---|---|---|---|
| memoria-scorte / stock-first-memory | StockEngine tramite SocialEngine.resolve | S.day, popolazione, S.stockTradition.originDone, catalogo nativeStartDay, POLICY | S.policy, stockTradition, social.customs/memory, feed; apertura showPolicies | **Tracciato**; predecessore prioritario di prima-voce |
| prima-voce / first-voice | SocialEngine | Esperienze lavoro, S.day, S.social.formative, popolazione, catalogo foundation/nativeStartDay | social.institution, philosophy.authority e score, social.memory/feed, pending criteri-guide | **Tracciato**; immediatamente precedente a criteri-guide |
| criteri-guide / institution-selection | SocialEngine, SkillsEngine come effetto futuro | institution.id, social.formative, default SOCIAL_LEADERSHIP_CRITERIA, catalogo prima-voce.foundation | institution.selection, formative, score, social.memory/feed, possibile learningFactor usato da SkillsEngine | **Tracciato**; derivato da prima-voce |
| primo-patto, uno-molti, peso-riforma e altri social | SocialEngine / motori condivisi | 20-societa.js; moduli 12,14,06,19 | RICOSTRUZIONE DA FARE caso per caso | **Solo localizzati** |
| predatore-campo, predatore-caccia, predatore-raccolta | PredatorIncidentEngine | 18-incidenti-predatori.js, fauna regionale e rischio | Scelte e conseguenze native — da seguire | **Solo localizzati** |
| sped-sentiero, sped-acqua, sped-orientamento, sped-fauna, sped-isolamento | expeditionFlow e applyExpeditionEventChoice | 16,17,34-spedizioni-percorsi.js | viaggio, ritardo, ferite, eventuali decessi — non inferire formule | **Solo localizzati** |
| condizioni-avverse, tracce-nel-territorio, materiali-superficiali-osservati | automazioni di spedizione | 34-spedizioni-percorsi.js | esperienza/osservazioni — da seguire | **Solo localizzati** |
| origine-esploratori, origine-mandrie, origine-nuove-terre, origine-oltre-orizzonte | OriginEngine | 15-origini.js; baseState()/WorldGen | effetti iniziali, settaggio world.origin e stato iniziale | **Verificato staticamente** — 4 schede individuali e ORIGINI_MECCANICHE_CONDIVISE.md |
| tutorial-lavoro | WorkTutorial.show | 29-politiche-interfaccia.js:393-422 e sezioni antecedenti | modifica priorità reali per step, guide/persistenza — da tracciare | **Verificato staticamente**, sei passi + schermata risultati, appendice narrativa originale |
| cronache, segnali, report, cambi stagionali, migrazioni, caccia | note(), CommunitySignals, SeasonalPlanning, HuntingWatch, MigrationEngine | 29,34,35,37 e altri motori | emissioni testuali vs modifiche del motore ancora da separare | **Solo localizzati** |

## Dipendenze puntuali, verificate

1. 37-impostazioni-interfaccia.js:56 → SocialEngine.tick() (20-societa.js:803-846).
2. SocialEngine.tick: se !stockTradition.originDone e giorno>=3/config → stock-first-memory; altrimenti se !formative.institution e giorno>=12/config e <=3600 → first-voice; altrimenti con institution scelta e criterio non definito → institution-selection.
3. 33-decisioni-eventi.js pendingEventData → SocialEngine.event → SocialEngine.firstVoiceEvent oppure institutionSelectionEvent; StockEngine.event per stock-first-memory.
4. 26-eventi-unificati.js:98-171 dispatcher → SocialEngine.resolve → StockEngine.choose/adoptInstitution/adoptInstitutionSelection.
5. 33-decisioni-eventi.js resolveEvent → memorie, feed, concatenamento immediato prima-voce → criteri-guide, poi save(true); stock-first-memory apre pannello Politiche.
6. 20-societa.js:237-239 → 07-lavoro-produzione.js:256-258 SkillsEngine.update, **senza un bonus produttivo diretto dell'istituzione**.
7. 28-stato-salvataggi.js:2,44,51,91-104 → normalizzazione social e scorte, compatibilità locale.

## Confine fondamentale

**Evento**: presentazione, scelta, contesto e un trigger deliberativo. **Motore**: calcolo delle abilità, distribuzione effettiva del cibo e riserve, salute, coorti, economia, demografia, fauna. **Funzione mista**: SocialEngine.tick, StockEngine.event, SocialEngine.firstVoiceEvent, institutionSelectionEvent, resolveEvent; un'estrazione futura richiede conservare la semantica delle chiamate. **Compatibilità**: schemi JSON storici, NativeSlots/NativeNarratives, normalizzatori, flag e pending. Le righe solo localizzate non bastano a decidere cosa eliminare.
