# Mio Civ — Atlante v5.17 / Gioco v1.62.29 — Insediamenti, migrazioni e collegamenti
**19 ottobre 2026 · NUOVE CANDIDATE NON PROMOSSE**

## Base verificata
- Gioco v1.62.28: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_28_Spedizioni_Atlante_v5_16_CANDIDATO.html`, blob `81796e8c1322fa9ab6f268f812b1f3ebdedc0922`.
- Atlante v5.16: `Atlante/Candidati/MioCiv_Atlante_v5_16_Spedizioni_Conoscenze_CANDIDATO.html`, blob `2457d00dc010c04fafaa3be0abb090a423ef7958`.
- Base JSON 16 eventi, dimostrativo 55; rapporto precedente, STATO_PROGETTO, ISTRUZIONI_IA, ARCHITETTURA, MANIFEST letti. Ufficiali ancora v1.61/v3.1.

## Risultati della mappatura
1. `RouteEngine.plan` usa Dijkstra e un modello geografico reale, permettendo passaggi ignoti in specifiche chiamate. **Non deve fungere da prova di un itinerario conosciuto soltanto perché esiste una rotta possibile.**
2. `showMovePeople`, `confirmSettle`, `confirmRelocateCamp`, `deliverMigration`, `confirmTransfer` e `deliverTransfer` governano movimenti reali e utilizzano coorti, salute, attrezzature, cibo, capacità di carico e durate.
3. `ExperienceEngine.recordMigration` registra conteggi cumulativi globali (completate, persone arrivate, perdite) in `S.social.experiences.migrations` e memorie significative limitate a 36 voci. `S.migrations` e `S.transfers` contengono i movimenti attivi, non uno storico permanente.
4. `expeditionArchive` conserva fino a 120 rapporti, alcuni con `data.route.path` e superstiti: è una testimonianza disponibile, non prova di nuove strade create dal racconto.
5. `EventAdapter` ha già condizioni su campi e conteggi globali, ma `state.check` regionale richiede un campo abitato. Le nuove letture coprono anche territori senza popolazione.

## Integrazione effettiva
Schema nuovo `miociv-unified-events/3.4`. Condizione **`settlement.evidence`** con campi rigorosi `op,target,peer,metric,compare,value`, soglie gte/lte e regione principale/r1–r10; `global` ammesso solo per memoria aggregata.
- Occupazione: `inhabitants`, `settled` (campo del popolo, non insediamenti esterni), `land-known` (0–3 effettivamente conosciuto), `name-known`.
- Viaggi in corso: `migration-in`, `migration-out`, `transfer-in`, `transfer-out`.
- Memoria geografica limitata: `arrival-reports`, `arrival-recent`, solo dal registro significativo storico effettivo.
- Memoria globale: `migrations-completed`, `migrants-arrived`, `migrants-lost`, direttamente dai conteggi di `ExperienceEngine`.
- Prove tra due regioni: `expedition-route` (rapporto con superstiti e percorso salvato, conoscenza minima di entrambe le terre), `migration-route`, `transfer-route` (movimenti attivi esplicitamente pianificati). Nessuna lettura diretta della topologia nascosta, nessuna simulazione di percorrenza nell'Atlante.
- Metriche non documentate restituiscono `null`, che non soddisfa nemmeno un confronto `lte` a zero. Le liste attive leggono soltanto movimenti salvati. Sono esclusi avvistamenti e risorse geologiche nascoste.

**Nessuna nuova azione meccanica:** partire, fondare o abbandonare un campo tramite JSON richiederebbe un adattatore transazionale completo del motore di mobilità (coorti per sesso/età, cibo, salute, attrezzature, trasporti in corso e perdite): non è stato introdotto un doppione. Le azioni precedenti restano disponibili su eventi condizionati dalle nuove testimonianze.

## Compatibilità e correzione puntuale
- `UnifiedSettlementContract517` identico in entrambi gli HTML, inserito prima di `UnifiedCatalogRules44`; `UnifiedCatalogRules44.clean` accetta la nuova condizione soltanto nel 3.4.
- I cataloghi precedenti 2.0–3.3 mantengono la migrazione dichiarativa. `expedition.evidence` resta consentito per 3.3; ripristinata anche l'autorizzazione dell'azione fauna per 3.2 e 3.3, che in v5.16 era stata erroneamente limitata allo schema corrente.
- `EventLabRules.preview` usa il contratto nuovo per l'attivazione e il riepilogo. Editor Atlante guidato per metrica, regioni, confronto, soglia; anteprima non dichiara valori falsi.
- Chiave editor v517 con recupero v516/v515. Base ancora 16 eventi; demo 60, con 5 cronache nuove, prime 55 definizioni conservate.

## Controlli realmente eseguiti
- Parsing V8 **di tutti** gli script JS embedded e parsing JSON embedded in HTML: Gioco 4 script, Atlante 9 script, PASS.
- **59 controlli locali PASS** sul corpo effettivo di `UnifiedSettlementContract517` estratto dall'HTML: occupazione e regioni vuote, movimenti, ricordi, route riportate, invalidazioni di viaggio non documentato, limitazioni per dati mancanti, purezza della lettura; vincoli della nuova grammatica; preservazione dei 55 eventi demo; compatibilità schema e parità dei moduli.
- **Moduli del Gioco con corpo confrontato byte per byte:** WorkCustom, WorkCohorts, NutritionCohorts, FoodDistributionEngine, SocialEngine, EventAdapter, FaunaEngine, FaunaKnowledgeV138, HuntingWatch, PredatorIncidentEngine, NativeSlots, NativeSlotRegistry, NativeNarratives, EventLab, RegionEngine, WorldGen, RouteEngine, ExperienceEngine, UnifiedExpeditionContract516.
- **Non eseguiti:** browser reale e click editor, salvataggio e import da sessione reale, partita / decisione / F5, regressioni lunghe, concorrenza multi-tab; necessaria prova su un reale trasferimento e reale arrivo in una regione.

## Problemi, limiti e rollback
- I 36 ricordi significativi e 120 rapporti non sono uno storico esaustivo per regione; le metriche non vanno interpretate come conteggi assoluti.
- Le rotte concluse derivano dal percorso pianificato `data.route.path` conservato dopo un rapporto con superstiti. Non indicano strade fisiche permanenti né provano quanto sia sicuro il viaggio.
- Nessun JSON crea/fonda un campo, sposta persone, applica vittime, genera risorse, rivela regioni o cancella viaggi.
- Backup salvataggio e catalogo 3.3; rollback alla coppia Atlante v5.16/Gioco v1.62.28. Non importare 3.4 nella vecchia coppia.
- `STATO_PROGETTO.md`, `MANIFEST.json` e ufficiali non aggiornati.
- **Blocco successivo:** logistica e trasferimenti/ritorni risorse, oppure, preferibilmente, collaudo end-to-end dei blocchi cumulati prima di introdurre ulteriori operazioni.

## Collaudo manuale essenziale
1. Esportare un JSON 3.4 da Atlante e importarlo in Gioco v1.62.29; confronto tra condizioni e dati veri di un campo vuoto e uno abitato.
2. Migrare persone con il flusso originale, osservare `migration-in`, poi dopo il rientro storico `arrival-reports`, `migrations-completed`, `migrants-arrived`. Verificare le popolazioni reali.
3. Provare spedizione con superstiti e `expedition-route` tra regioni conosciute; prova negativa dopo perdita completa del gruppo.
4. Verificare il trasporto di risorse con `transfer-in` e `transfer-route`, senza mai attribuire trasferimenti a un evento JSON.
5. Provare import schema 3.2 con una direttiva fauna, schema 3.3 con `expedition.evidence`, e migrazione memoria locale v516. Verificare F5 e ledger eventi.

## Addendum — verifica successiva sui file GitHub pubblicati

I cinque file sono stati riletti dal branch `main` e i loro blob SHA sono stati verificati. I corpi `UnifiedSettlementContract517` dei due HTML pubblicati coincidono byte per byte.

**6 prove runtime aggiuntive del validatore reale `UnifiedCatalogRules44.clean`**, estratto dall'HTML Gioco pubblicato con i suoi contratti reali, superate:
1. Catalogo base 3.4 da 16 eventi accettato.
2. Demo 3.4 da 60 eventi accettata.
3. Catalogo legacy 3.3 da 16 eventi accettato.
4. Demo legacy 3.2 da 50 eventi accettata, con una vera direttiva `fauna.hunt.priority`: confermata la correzione di compatibilità.
5. Condizione 3.4 malformata con seconda regione non consentita rifiutata.
6. Nuova condizione `settlement.evidence` infilata in un catalogo 3.3 rifiutata.

**Totale del blocco: 59 controlli preparatori + 6 prove sul validatore reale = 65 controlli positivi.** La parità dei contratti Gioco/Atlante e la presenza dei file sono ulteriori verifiche. Resta invariata l'assenza di collaudi nel browser, importazione reale, decisione/F5 e regressioni multi-alba; le candidate NON sono promosse.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_16_Spedizioni_Conoscenze_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_16_Spedizioni_Conoscenze_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_28_Spedizioni_Atlante_v5_16_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_28_Spedizioni_Atlante_v5_16_CANDIDATO.html)
