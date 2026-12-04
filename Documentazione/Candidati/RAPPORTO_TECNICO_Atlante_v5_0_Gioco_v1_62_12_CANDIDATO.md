# Rapporto tecnico — Atlante v5.0 / Gioco v1.62.12 — CANDIDATI

**Data:** 19 ottobre 2026  
**Repository / ramo:** `Mackfy1/mio-civ-le-prime-lune` / `main`  
**Oggetto:** prima nuova **decisione nativa** aggiunta al catalogo dopo i segnali incrementali, esclusivamente per la presentazione. **Nessuna migrazione delle conseguenze.**  
**Esito:** controlli statici, sintassi e test isolati superati come sotto; **test manuali della nuova coppia ancora da effettuare**.  
**Versioni ufficiali protette:** Gioco v1.61 e Atlante v3.1; nessuna promozione.

## 0. Conferma dei test della coppia precedente

Il 19 ottobre 2026 l'utente ha dichiarato **superati tutti e sei i test manuali** della candidata **Atlante v4.9 / Gioco v1.62.11**. Registrato come conferma manuale dell'utente nel rapporto tecnico della stessa coppia, sezione 8, commit `fb7bcfce9c5379b4493fb787572d8289f63f81b5`. La dichiarazione **non** è un test automatico e non equivale a una regressione completa.

## 1. Fonti e integrità dei file

Prima di modificare, recuperati dal repository `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, l'inventario dei 43 eventi, il rapporto v4.9/v1.62.11 e i tre artefatti candidati reali.

| Componente | Base confermata, Git blob | Nuovo candidato e Git blob |
|---|---|---|
| Atlante | v4.9: `f2a554bf41a8ad38bb86ed2814310c1f27b13352` | `Atlante/Candidati/MioCiv_Atlante_v5_0_Scelta_Acqua_CANDIDATO.html` — `6fba0ae89a8cc83a704a9e8768ac0fb9fd533b4c` |
| Gioco | v1.62.11: `b36e183501e5edd9c24c39148ff80d28fe58de51` | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_12_Scelta_Acqua_Atlante_v5_0_CANDIDATO.html` — `ea9079b37833a8e45602521f3b588bd58ce8ce8a` |
| Catalogo | v4.9: `0350af6555d615ab534acc6204b7461ad2735efe` | `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_0_SPED_ACQUA_CANDIDATO.json` — `fda81f92374e4bdb6d7a6a0e6ed7d48825273ef7` |

**Schema:** `miociv-unified-events/2.0`. Totale: **13 `native-presentation`** (di cui cinque con scelte) e **1 `registry`**, `laboratorio-fuoco`. Restano 30 voci dell'inventario originale senza definizione canonica; questo non implica che debbano diventare 30 eventi attivabili.

## 2. Audit del nuovo evento: `sped-acqua`

**ID:** `sped-acqua`, decisione di spedizione; **runtime:** `acqua`; **kind:** `expedition`. `NativeSlotRegistry` e `NATIVE_SLOT_REGISTRY` ne censiscono tre scelte in ordine stabile:

1. `cercare-un-itinerario-meno-esposto` — Cercare un itinerario meno esposto.
2. `proseguire-senza-deviazioni` — Proseguire senza deviazioni.
3. `interrompere-la-ricerca-e-rientrare` — Interrompere la ricerca e rientrare.

**Sorgente dei testi originali:** `EXP_EVENTS.acqua` nel Gioco, con `title`, `text`, `choices` e testi descrittivi completi. `expeditionEventPresentation(p)` costruisce la presentazione nativa. Durante `p.context.phase==='return'` modifica **solo il testo della terza scelta** in «Procedere con maggiore cautela» / «Si impiegano altre albe per affrontare il viaggio di ritorno», mantenendo **indice 2 e ID tecnico**. Il pannello della località corrente è prodotto indipendentemente da `expeditionEventLocationMarkup(p)`, e usa la regione reale, non una destinazione inventata.

**Attivazione nativa, non modificata:** `triggerExpeditionEvent(e,id)` riceve `ctx=expeditionEventContext(e,id)`, controlla pressione e RNG, evita duplicati attraverso `e.triggered`, richiede `ctx.level<=1` per la candidata `acqua`, pesa il componente di rischio `acqua`, rispetta il limite nativo degli eventi decisionali e infine assegna `S.pending={kind:'expedition',eventId:'acqua',expeditionId:e.id,context:{region:id,species,phase:e.phase},day:S.day}`; pausa e salva. Il JSON **non** può intervenire su questi controlli, attivare una seconda istanza o cambiare RNG.

**Risoluzione originale, non modificata:** `UnifiedEventDispatcher` conserva l'owner `expedition:'applyExpeditionEventChoice'`. Il ramo `applyExpeditionEventChoice(e,p,index)` per `event==='acqua'` gestisce:
- indice 0: `e.delay += 2`, registra osservazione su acqua (+4) e cronaca del viaggio;
- indice 1: rischio di ferite/perdite attraverso `expeditionLoss(e,...,.025,.18,23)`;
- indice 2: nella fase ritorno +2 albe e cronaca; altrimenti `requestReturn` per interrompere la ricerca.

Alcune conoscenze accumulate non vengono consegnate al campo prima del rientro con superstiti. Non sono stati cambiati questa regola, la determinazione del rischio, gli handler, le mutazioni su `S` o il ledger del laboratorio.

## 3. Nuovo contratto di sola presentazione

Aggiunto un singolo `native-presentation` al catalogo v5.0 con:
- `id:'sped-acqua'`, `kind:'expedition'`, `runtime:'acqua'`, `activation:{mode:'native',engine:'expeditionFlow',key:'acqua'}` e `resolution:{mode:'native',engine:'applyExpeditionEventChoice'}`;
- `title:'{{originale}}'`, `text:'{{originale}}'`;
- tre `choices` con gli ID elencati sopra, stesso ordine, `label:'{{originale}}'`, `description:'{{originale}}'`;
- una variante `fase-ritorno`, `when:{phase:'return'}`, che modifica soltanto label/description della terza scelta, inizialmente `{{originale}}`.

**Perché i placeholder sui campi iniziali:** permettono al testo originale realmente composto dal motore (e alle patch pregresse `NativeSlots`) di rimanere identico, anche nella fase del ritorno. Le modifiche esplicite nell'Atlante possono poi prevalere campo per campo. Le definizioni JSON **non** contengono azioni meccaniche eseguibili. L'uso di un'etichetta alternativa della terza scelta non cambia l'indice risolto.

**Altri cambiamenti nei file candidati:**
- Nuovo JSON canonico embedded identico in Gioco e Atlante.
- `UnifiedCatalogRules44.clean` aggiornato soltanto nel controllo di baseline da **12 a 13**, mantenendo il validatore condiviso e le invarianti su ID/ordine, varianti ed engine.
- Aggiornati i soli riferimenti di versione dei pannelli e il nome del file JSON esportato dall'Atlante.
- Non modificati `EXP_EVENTS`, `expeditionEventPresentation`, `triggerExpeditionEvent`, `applyExpeditionEventChoice`, `UnifiedEventDispatcher`, `NativeSlots`, `normalizeSave`, `FoodDistributionEngine`, `NutritionCohorts` o gli altri sistemi del Gioco.

## 4. Test tecnici **realmente eseguiti**

| Verifica | Esito | Precisazioni |
|---|---|---|
| Parsing V8 dei 5 script eseguibili Atlante e del singolo script Gioco; JSON interni validi | **SUPERATO** | Sintassi, non runtime nel browser |
| Confronto JSON esterno vs `unifiedCatalogData` dei due HTML | **IDENTICO** | Stesse 14 definizioni |
| Validatore `UnifiedCatalogRules44.clean` del Gioco, confronto con quello dell'Atlante | **SUPERATO** | Implementazione identica, 13 contratti nativi coerenti |
| Import isolato dei cataloghi v4.9 e v4.8 | **SUPERATO** | Ricostruiti i contratti mancanti e preservati integralmente gli elementi importati; UI non testata |
| 6 mutazioni del JSON (ID scelta alterato, ordine invertito, azione aggiunta a una scelta nativa, proprietario errato, fase impossibile, template JS non ammesso) | **RESPINTE** | Integrità del contratto |
| Presentazione nativa `expeditionEventPresentation` + `NativeSlots.present` + `UnifiedEvents.present` nelle fasi `outbound`, `search` e `return` | **SUPERATO** | Test isolati su oggetti sintetici; con default, presentazione invariata e terza scelta del ritorno intatta |
| Patch storiche `NativeSlots` e override catalogo su titolo/testo/prima scelta/terza scelta del ritorno | **SUPERATO** | Placeholder e priorità verificati in isolamento |
| `UnifiedEventDispatcher.resolve` reale con handler nativo **simulato/stub** | **SUPERATO** | Una chiamata soltanto per lo stesso `pending`; retry rifiutato; proprietario del contratto alterato rifiutato. **Non prova gli effetti veri** |
| Confronto sorgenti base v1.62.11 vs nuova candidata | **IDENTICI per i blocchi nativi controllati** | `NativeSlotRegistry`, dispatcher, presentazione, generazione ed effetti delle spedizioni, normalizzazione; nessuna modifica intenzionale alle meccaniche |

**Non eseguiti:** riproduzione di trigger casuali nel browser, ciclo completo di spedizione fino al ritorno, applicazione reale delle conseguenze sotto RNG del gioco, persistenza browser/partita, regressione completa. Non confondere i test del dispatcher con stub con l'esecuzione del motore completo.

## 5. Sei test manuali richiesti — NUOVA candidata

1. **Atlante v5.0:** aprire `sped-acqua` e verificare tre scelte nello stesso ordine; verificare la variante della terza in `return`. Esportare un catalogo con 13 nativi + 1 nuovo e nome `v5_0_SPED_ACQUA`.
2. **Gioco v1.62.12:** ottenere una decisione nativa «L’acqua è difficile da trovare» tramite spedizione con condizioni adatte; verificare pausa, regione realmente interessata, tre scelte e assenza di decisioni duplicate. L'evento dipende da pressione e RNG, perciò **non è garantito in una breve partita**.
3. **Fase di ritorno:** incontrando `acqua` in ritorno (oppure con un salvataggio di prova compatibile che contenga il `pending` legittimo), verificare che solo la terza scelta visualizzi «Procedere con maggiore cautela», mantenendo comportamento di rallentamento originale. Non alterare gli ID o il contesto della partita per forzare l'esito in una partita importante.
4. **Personalizzazioni:** cambiare in Atlante un titolo, il testo, la prima scelta e la terza in ritorno; importare e verificare `{{originale}}` e le patch pregresse `NativeSlots`, senza cambiare indici/handler.
5. **Esiti e persistenza:** risolvere una scelta una volta sola, verificare gli effetti nativi (ritardo, osservazione, ferite/perdite o rientro a seconda della scelta), salvare/ricaricare ed escludere applicazioni doppie. Controllare anche il ledger preesistente di `laboratorio-fuoco`.
6. **Compatibilità e regressione mirata:** importare con backup un catalogo v4.9 personalizzato; verificare mantenimento dei 12 nativi precedenti, dei dati dell'evento `registry`, e il funzionamento di scorte, nutrizione, lavoro, demografia, predatori e spedizioni in più albe rispetto alla candidata precedente.

**Test manuali v5.0/v1.62.12:** IN ATTESA DI CONFERMA. La verifica di un raro evento casuale può richiedere più tentativi o un fixture di test riproducibile; non indicare esito positivo se non osservato.

## 6. Strategia futura per le decisioni native — non eseguita

Questa migrazione **non** autorizza la sostituzione di `applyExpeditionEventChoice` con operazioni JSON. Prima di farlo occorrerà una prova controllata dei sei rami (tre scelte in fase standard e ritorno), fissando RNG e stato di spedizione, confrontando side effects (ritardi, log, osservazioni, feriti, morti, rientro), salvataggi, idempotenza e contesto regionale. Non sovrapporre una seconda risoluzione al dispatcher.

Nel breve periodo è ragionevole migrare altre presentazioni semplici una per volta. L'obiettivo di aggiungere **nuovi ID nativi** senza rigenerare il Gioco non è ancora raggiunto: il validatore possiede baseline di 13 ID. Trattare eventuale whitelist estensibile come un cambiamento architetturale separato con prova di sicurezza e compatibilità, senza confonderlo con migrazioni narrative.

## 7. Limitazioni, rollback e ufficiali

- Importare cataloghi vecchi completa dal baseline i binding non presenti ma può sostituire personalizzazioni più recenti non incluse nell'import: esportare prima.
- Modifiche testuali esplicite senza `{{originale}}` possono nascondere riferimenti o sfumature del contesto; non autorizzano nuove meccaniche.
- Il test isolato dimostra solo che la **presentazione** conserva la forma e che il contratto impedisce la sostituzione dell'handler, non la piena equivalenza end-to-end dei risultati.
- **Rollback:** usare Atlante v4.9, Gioco v1.62.11, Catalogo v4.9 con i blob Git della tabella. Conservare la partita e i JSON personali prima di importare.
- **Invariati:** HTML ufficiali v1.61/v3.1, `Documentazione/STATO_PROGETTO.md`, `MANIFEST.json`. Nessuna promozione effettuata.

## 8. Conferma successiva dei test manuali — 19 ottobre 2026

L'utente ha confermato esplicitamente: **tutti e sei i test manuali della coppia candidata Atlante v5.0 / Gioco v1.62.12 sono superati**. La conferma riguarda la checklist del §5, inclusa la fase di ritorno e la conservazione delle scelte native. È classificata come **conferma manuale riferita dall'utente**, distinta dalle verifiche tecniche isolate del §4; non rappresenta né test automatizzati aggiuntivi né una **regressione completa** del gioco.

**Decisione:** la coppia v5.0/v1.62.12 costituisce la base candidata manualmente confermata per il successivo sviluppo incrementale. **Nessuna promozione ufficiale.** Le versioni ufficiali restano **Gioco v1.61 e Atlante v3.1**. Il manifest, lo stato ufficiale e gli HTML ufficiali non vengono modificati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_0_Scelta_Acqua_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_0_Scelta_Acqua_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_12_Scelta_Acqua_Atlante_v5_0_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_12_Scelta_Acqua_Atlante_v5_0_CANDIDATO.html)
