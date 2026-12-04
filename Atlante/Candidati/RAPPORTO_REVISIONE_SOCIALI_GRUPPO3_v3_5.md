# Mio Civ — Atlante v3.5 CANDIDATO · Revisione eventi sociali — gruppo 3

**Data:** 19 ottobre 2026  
**Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.  
**Gioco ufficiale:** `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html` (GitHub blob SHA `8d5c3cda7a3b81da301e4739d8d5e449e66e0663`). **Non modificato.**  
**Atlante ufficiale:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html` (GitHub blob SHA `10044b146fc54f3ed641a738472ccdff08d40ffe`). **Non modificato.**  
**Base candidata esatta:** `Atlante/Candidati/MioCiv_Atlante_v3_4_Sociali_Gruppo2_CANDIDATO.html` (blob SHA `50d2d08a2741e8af446967fa10bcfda77703ee94`).  
**Nuova candidata integrale:** `Atlante/Candidati/MioCiv_Atlante_v3_5_Sociali_Gruppo3_CANDIDATO.html`.  
**Report precedente:** `Atlante/Candidati/RAPPORTO_REVISIONE_SOCIALI_GRUPPO2_v3_4.md`.  
**Modalità dell'intervento:** solo classificazione editoriale degli estratti, visualizzazione di audit e gestione non distruttiva del salvataggio dell'editor. Nessun intervento su moduli del motore v1.61.

## 1. Avanzamento reale e schede esaminate

| Scheda | Estratti esaminati | Rami/incipit autonomi | Descrizioni di scelte | Esiti o loro parti | Documento tecnico / incerti |
|---|---:|---:|---:|---:|---:|
| `memoria-scorte` — La fame alle nostre spalle | 13 | 0* | 4 | 1 parziale | 8 |
| `primo-boccone` — A chi dare il primo boccone | 13 | 4 | 4 | 0 | 5 |
| `primo-patto` — Il Primo Patto | 16 | 3 | 6 | 6 | 1 |
| **Gruppo** | **42** | **7** | **14** | **7** | **14** |

*In `memoria-scorte` l'incipit storico sembra completo ma contiene numeri di riga dell'estrazione v1.57. **NON è il testo letterale che il gioco visualizza.** È stato conservato esattamente come prima nella sua scheda, classificato `review`, mentre il testo completo pulito della funzione `StockEngine.event().text` **v1.61**, 1628 caratteri, è stato aggiunto in `editorialAudit.runtimeReference` e in una sezione espandibile del pannello di audit, con **sola finalità documentale**. Non diventa un nuovo ID né una patch di default.

**Copertura cumulativa:** dopo v3.3 (2 schede/67 estratti) e v3.4 (3 schede/95 estratti), il totale sale a **8 schede su 43 e 204 estratti storici su 335** esaminati in dettaglio. **35 schede** e **131 estratti** non hanno ancora questa revisione approfondita. Gli estratti classificati come documentali non sono necessariamente errori né pezzi da eliminare.

## 2. La fame alle nostre spalle (`memoria-scorte`)

**Trigger effettivo:** `SocialEngine.tick()`, dalla **terza alba** senza `S.stockTradition.originDone`. L'evento non dipende da una stagione futura; richiede popolazione e assenza di eventi o resoconti bloccanti. Il codice non aggiunge un limite superiore a 3600 in questo ramo.

**Funzioni confrontate:** `StockEngine.event()`, `StockEngine.choose()`, `StockEngine.normalize()`, `StockEngine.plan()`, `StockEngine.canSpend()`, `SocialEngine.tick()`, `SocialEngine.resolve()`, `NativeSlots.present()`, `NativeSlots.result()`.

**Incipit del gioco:** testo continuativo di orientamento sulle quattro politiche (`libero`, `stagionale`, `inverno`, `emergenza`) e sulla politica delle cure già attiva. Le politiche hanno rispettivamente **0, 15, 45 e 30 albe** come limiti di riserva. Risparmiare cibo dipende dalle scorte reali, dal surplus e dal degrado; **nessuna riserva viene creata per effetto della narrazione**.

**Scelte ed esiti:** gli estratti agli indici **3, 5, 7 e 9** sono le quattro descrizioni effettivamente mostrate come `ch[1]`. Gli indici **4, 6, 8 e 10** sono invece note `ch[3]` mostrate **soltanto** in modalità tecnica: non sono esiti. `StockEngine.choose(policy)` abilita tutte le politiche nel pannello ma imposta `S.policy` su **una sola** opzione, registra il precedente culturale e restituisce un risultato composto da una parte variabile e una frase comune. L'indice **12** è solo la seconda parte di quel risultato, non il resoconto completo di una scelta. Gli indici **1, 2, 11**, assieme al vecchio incipit contaminato da numeri di riga (indice 0), restano soltanto documentali.

**Collegamenti esistenti:** `memoria-scorte/intro`, etichette, quattro `choice/<id>/description` e quattro `choice/<id>/outcome` sono validati dal registro; le quattro descrizioni storiche sono referenziate al rispettivo slot. Gli esiti non sono precompilati dal testo `learned`, perché ogni scelta richiede anche la porzione variabile. Il quarto elemento tecnico `ch[3]` non ha un campo importabile dedicato.

**Problemi senza soluzione editoriale autonoma:** l'originale storico con numeri di riga non deve essere trattato come ancora `from`; per sostituire selettivamente un paragrafo senza modificare il resto sarebbe necessario un hook più granulare nel motore. Nella v3.5 non ne è stato aggiunto uno.

## 3. A chi dare il primo boccone (`primo-boccone`)

**Trigger effettivo:** se `social.formative.customs` è già vero e `S.foodCustom.decided` è falso, dall'alba **max(240, giorno del Primo Patto + 35)**. Non è imposta una scadenza a 3600 per questo ramo; sono necessari popolazione e assenza di altra scelta pendente.

**Funzioni confrontate:** `FoodDistributionEngine.event()`, `choose(rule)`, `RULES`, `plan()`, `hunterPlan()`, `SocialEngine.tick()`, `NativeSlots`.

**Incipit e varianti:** la scena è composta da `pactLine` (se il primo Patto esiste, con `pact.name`; altrimenti un testo di fallback utile ai salvataggi) e `memory` (scarsità registrata o nessuna scarsità registrata), poi domanda finale. Quattro descrizioni reali agli indici **6–9**, corrispondenti a `pari`, `giovani`, `adulti`, `fragili`. Gli indici 0, 2, 3 e 4 sono frammenti dei rami dell'incipit; indici 1, 5, 10, 11 e 12 sono frammenti di codice/template, non patch.

**Esiti:** `choose(rule)` restituisce **dinamicamente** `${FoodDistributionEngine.label(rule)}. ${FoodDistributionEngine.RULES[rule].description}`; nessuna dei tredici estratti è un resoconto completo autonomo associabile con certezza. Gli slot `/outcome` esistono ma rimangono con il comportamento originale.

**Precisazione meccanica:** la regola `adulti` assegna precedenza **per età**, non ai lavoratori o ai cacciatori effettivamente in servizio. La nutrizione per sesso e mese d'età e il ramo speciale di `priorita_cacciatori` restano intatti. Gli ID editoriali sono collegati **per posizione** nell'array nativo: un riordino futuro del motore richiederebbe un controllo esplicito.

## 4. Il Primo Patto (`primo-patto`)

**Trigger effettivo:** dopo «Oltre il Visibile», dalla **max(180, alba della scelta spirituale + 35)** alla 3600; la prima consuetudine non dev'essere già registrata. `firstPactContext()` usa scarsità effettiva, dati di caccia e credenze realmente registrate.

**Funzioni confrontate:** `SocialEngine.firstPactContext()`, `firstPactEvent()`, `adoptFirstPact()`, `ExperienceEngine.rankedSpecies()`, `StockEngine.label()`, `NativeSlots.scene()`, `NativeSlots.choiceId()`, `FoodDistributionEngine`.

**Scenari:** gli indici **0, 1, 2** sono scene native esatte da `firstPactEvent()`, nell'ordine scarsità (se registrata), caccia (se registrata e non c'è scarsità), esperienza quotidiana (fallback). **Questi tre rami sono davvero indirizzabili**, attraverso `primo-patto/scene-scarcity`, `scene-hunting`, `scene-default`. Il gioco richiede `from` e mantiene intatti i token `${…}` nell'ancora; l'Atlante v3.5 non cambia tali regole.

**Scelte:** le prime quattro impostano un diritto alimentare fra `pari`, `giovani`, `adulti`, `fragili` (età, non mestiere); `tutela_locale` è opzionale, e appare solo se esiste un animale raro realmente venerato, noto, in regione valida e mai cacciato secondo la memoria del gioco. La scelta `autonomia` è sempre in coda. Ci sono quindi **5 pulsanti, oppure 6 se la tutela è disponibile**. Gli indici 4–9 conservano descrizioni esatte, 10–15 gli esiti, incluso un esito dinamico con specie e luogo.

**Collegamento importante realmente verificato:** `NativeSlots.choiceId('primo-patto',ch,i,p)` legge **`ch[2]`** quando è un ID valido del registro: la scelta `autonomia` rimane quella giusta sia al quinto posto senza tutela sia al sesto con tutela. Diverso dalle scelte statiche di `primo-boccone`/`memoria-scorte` riconosciute per indice.

**Limite tecnico:** il quarto elemento `ch[3]` non è editabile singolarmente; il testo condiviso che compone scena, politica delle scorte e domanda (indice 3) non è un nuovo slot per sé. Il campo `/intro` intero va usato con `{{originale}}` quando si vogliono preservare informazioni su scorte e memoria.

## 5. Modifiche effettivamente effettuate

- **Metadati editoriale** sulle tre schede: `editorRole`, `editorTitle`, `editorCondition`, `editorArchiveStatus`, `editorChoiceId` quando si è identificata davvero la scelta, `editorRuntimeSlot` per le descrizioni e gli esiti realmente identificabili; aggiunte sintesi `editorialAudit` con attivazione, comportamento, funzioni e rischi. **Tutti i 42 testi/label di archivio preservati byte-per-byte nella struttura JSON.**
- **Reference documentale puro:** `memoria-scorte.editorialAudit.runtimeReference` riproduce integralmente la proprietà `StockEngine.event().text` effettiva della v1.61 senza vecchi numeri di riga. Non è stata spostata nella patch `intro`, non genera codici da JSON e non viene eseguita.
- **`renderNativeUnified()`:** segnala chiaramente che il Patto mostra cinque o sei scelte condizionate e non sei obbligatorie; nella sezione di audit presenta inoltre la trascrizione integrale pulita quando disponibile.
- **`renderNativeTextEditor()`:** rende visibile l'avviso sull'ancoraggio `from` nelle tre scene del Primo Patto; mostra i riferimenti agli slot nella documentazione, ma il campo importabile rimane separato.
- **`begin()`:** nuova chiave di salvataggio **`miociv_atlante_eventi_v3_5_candidato`**, con fallback in lettura sulla chiave v3.4 e poi sulle vecchie; mantenuta `mergeAuditMetadataFromBaseline()` che aggiunge soltanto annotazioni mancanti senza riscrivere testi personali.
- Nomi esportazioni e `createdBy` allineati a **v3.5 candidata**; schemi JSON invariati.

**Intatti:** 43 ID e tutte le scelte/ordine/effetti; 335 trascrizioni storiche e loro titoli originari; `MANIFEST.json`; gioco v1.61, Atlante ufficiale v3.1; `NativeSlots`, `NativeNarratives`, `EventAdapter`, `WorkCustom`, `WorkCohorts`, `FoodDistributionEngine`, `NutritionCohorts`, memoria alimentare, salvataggi partita.

## 6. Test realmente eseguiti

1. Recupero dei documenti di governance, candidato v3.4, Atlas v3.1 e blob originale gioco v1.61 dal repository GitHub **main**: riuscito.
2. Validazione e parsing JSON `atlasData` della nuova candidata; **43 eventi**, **335 estratti**, nessun ID o array `choices` alterato rispetto a v3.4: **OK**.
3. Confronto di tutti i campi `intro`, `trigger`, `runtimeSource`, `sourceId`, `conditions`, `actions`, `nativeSlotTexts` e `completeNarratives[].text/.label/.origin` prima/dopo: **immutati**.
4. Parsing JavaScript V8, senza esecuzione di JSON testuali: **2/2 script**, **OK** (ripetuto dopo l'ultima correzione sull'incipit del tutorial scorte).
5. Riscontro dei quattro ID scelta per ciascuna delle tre schede direttamente in `NativeSlotRegistry` e confronto degli ID/editor: **14 ID catalogati complessivi**, con verifica dedicata ai 6 del Primo Patto; i 14 si sommano da 4+4+6.
6. Esecuzione **isolata del vero metodo `NativeSlots.choiceId()` prelevato dal gioco v1.61** con input sintetici: in presenza di tutela mappati nell'ordine `scorte_comuni, sostegno_giovani, sostegno_adulti, sostegno_fragili, tutela_locale, autonomia`; senza tutela `autonomia` riconosciuto correttamente al quinto posto. I quattro ID di `memoria-scorte` e `primo-boccone` sono stati riconosciuti per indice: **OK**.
7. Esecuzione **isolata del metodo `stableTextEdits()` della v3.4 e v3.5**, sui tre eventi, con dati di default e con due variazioni sintetiche ai campi stabili del `primo-boccone`: patch risultanti **identiche**, due patch nella prova con modifiche e nessun collegamento creato da `editorRole`. Nessuna patch automatica dagli estratti storici.
8. Riscontro letterale nel gioco v1.61 dei testi delle scelte e degli esiti del Primo Patto; conferma che l'incipit storico scorte era contaminato da marcatori di riga e che la nuova trascrizione pulita deriva esattamente da `StockEngine.event().text`, lunga **1628 caratteri**. Non è stato scambiato un prefisso coincidente per una frase integrale esatta.
9. Dopo il salvataggio della nuova candidata su GitHub è stata aggiornata **in place con SHA dichiarato** la sola candidata, per correggere la classificazione scorte: nessun file ufficiale toccato. La nuova candidata definitiva è il blob risultante dall'ultimo commit.

## 7. Test mancanti e rischi

- **Nessuna prova browser** completa del file v3.5 (apertura interfaccia, sezioni espandibili, recupero vero salvataggio, export / import del JSON in una partita); sintassi V8 e test isolati non ne sono un sostituto.
- **Nessuna prova gameplay** completa della v1.61: non è verificato che ogni variazione e ogni esito vengano mostrati a schermo durante l'evento.
- La prova personale dell'utente su **«L'Uno e i Molti»** rimane non conclusa finché non comunica il risultato; nessuna conferma è stata presunta.
- Il recupero locale dalla v3.4 a v3.5 è analizzato nel codice ma non è stato testato in un browser con salvataggi reali; effettuare backup JSON.
- Gli ID per `primo-boccone` e `memoria-scorte` sono **posizionali** in `NativeSlots.choiceId()`. Una futura modifica all'ordine nel motore richiederebbe revisione e migrazione.
- Un `intro` sostituito senza `{{originale}}` può eliminare i dettagli contestuali; un `outcome` generico sulle scorte può omettere la politica realmente adottata.
- Nuove possibilità editoriali granulari per `ch[3]` e i rami composti di `FoodDistributionEngine.event()` o `StockEngine.event()` richiederebbero **una futura modifica esplicita al motore**, non effettuata.
- **35 schede** su 43 non ancora revisionate in profondità. La candidata v3.5 **non è stata approvata né promossa**.

**Reversibilità:** aprire la candidata precedente v3.4 conservata nel repository oppure l'Atlante ufficiale v3.1; salvare prima i propri Progetti JSON. Il motore v1.61 non è stato modificato in alcun passaggio.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v3_4_Sociali_Gruppo2_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_4_Sociali_Gruppo2_CANDIDATO.html)
- [MioCiv_Atlante_v3_5_Sociali_Gruppo3_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_5_Sociali_Gruppo3_CANDIDATO.html)
