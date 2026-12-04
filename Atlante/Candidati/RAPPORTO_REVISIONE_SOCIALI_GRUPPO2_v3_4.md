# Mio Civ — Atlante v3.4 CANDIDATO · revisione tecnica e narrativa, gruppo 2

**Data:** 19 ottobre 2026  
**Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.  
**Gioco di riferimento ufficiale:** `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html` (SHA blob GitHub `8d5c3cda7a3b81da301e4739d8d5e449e66e0663`). **NON MODIFICATO.**  
**Atlante ufficiale per confronto:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html` (SHA blob `10044b146fc54f3ed641a738472ccdff08d40ffe`). **NON MODIFICATO.**  
**Base candidata esatta:** `Atlante/Candidati/MioCiv_Atlante_v3_3_Sociali_Gruppo1_CANDIDATO.html` (SHA blob `8819b885828070261c0737ebc1c54e59a89c91fe`).  
**Nuova candidata:** `Atlante/Candidati/MioCiv_Atlante_v3_4_Sociali_Gruppo2_CANDIDATO.html`.  
**Rapporto precedente conservato:** `Atlante/Candidati/RAPPORTO_REVISIONE_SOCIALI_GRUPPO1_v3_3.md`.

## 1. Copertura effettiva del lavoro

**Revisione diretta delle funzioni v1.61 e degli estratti narrativi di 3 schede, 95 estratti storici in totale.** La copertura cumulativa con la v3.3 è **5 schede su 43**, **162 estratti su 335** analizzati in dettaglio. Le altre 38 schede attendono ancora revisione narrativa approfondita.

| Scheda | Estratti esaminati | Identificati come incipit/rami | Descrizioni o varianti di scelta | Risultati narrativi | Archivio/da revisionare |
|---|---:|---:|---:|---:|---:|
| `oltre-visibile` | 31 | 10 | 4 | 5 (1 formula condivisa + 4 versioni legacy) | 12 |
| `peso-riforma` | 24 | 4 | 12 (legate al target, non 12 pulsanti) | 0 (esiti costruiti in runtime) | 8 |
| `uno-molti` | 40 | 10 | 4 | 4 | 22 |
| **Totale** | **95** | **24** | **20** | **9** | **42** |

**Non confondere:** 53 identificazioni contestuali (24+20+9) **non** significano 53 nuovi slot, e i 42 «archivio» includono sia codice palesemente non narrativo sia frammenti da conservare come prova storica. Gli slot stabili pertinenti ai 53 estratti sono **20 indirizzi unici**, non 53: 8 per `oltre-visibile`, 4 per `peso-riforma`, 8 per `uno-molti`. **Nuovi agganci nel motore: zero.** Sono stati registrati metadati di destinazione e usabilità nell'Atlante.

## 2. Oltre il Visibile — `oltre-visibile`

**Trigger verificato:** `SocialEngine.tick()`, a partire da `Math.max(100,(social.institution?.chosenDay||12)+30)`, fino all'alba 3600, se istituzione presente, interpretazione non già scelta, popolazione maggiore di zero e nessuna decisione pendente/rapporto spedizione bloccante.

**Funzioni lette:** `SocialEngine.religiousCandidates()`, `religiousContext()`, `beyondVisibleEvent()`, `beliefPresentation()`, `adoptBelief()`; poi `NativeSlots.present()`, `NativeSlots.result()`, `pendingEventData()`, `modalEvent()`, `resolveEvent()`.

**Quando e quali testi vengono mostrati:** `religiousCandidates()` raccoglie temi realmente sostenibili dalle osservazioni e dal territorio (fauna cacciata, predatori noti, fauna rara, terra, acque, vegetazione, cielo, clima, focolare; stagioni come alternativa/fallback). `religiousContext()` estrae un candidato con probabilità ponderata, senza inventare fenomeni soprannaturali. `beyondVisibleEvent()` sceglie una scena fra 10, aggiunge la domanda e produce quattro descrizioni di scelta che contengono il soggetto dinamico `${subject}`. `adoptBelief()` salva un'interpretazione e costruisce l'esito tramite `beliefPresentation()`, seguito dal ricordo dell'assenza di riti e prescrizioni.

**Estratti riconosciuti:** indici 0–9 sono scene specifiche; 10–13 descrizioni dei quattro pulsanti; 15 contiene la formula condivisa di risultato, non un esito statico; 18–21 sono **soltanto** resoconti speciali `theme==='seasons'` per compatibilità. **Estratti 16, 17, 29, 30 provengono da `firstVoiceEvent()`, non da questo evento!** Non sono stati eliminati né ricollocati senza tracciabilità. Il frammento 23 rappresenta una sottoparte della scena meteorologica, non una variante importabile autonoma. Gli altri spezzoni di sorgente restano archiviati.

**Slot effettivi:** quattro descrizioni `/choice/<id>/description`, quattro esiti `/choice/<id>/outcome`, oltre al titolo, all'incipit e alle etichette già documentati. Lo slot outcome **non permette** di modificare separatamente la versione del testo per ognuno dei dieci temi; senza `{{originale}}` una patch statica può cancellare il soggetto realmente osservato. Nessun effetto sulla meccanica religiosa.

## 3. Il Peso delle Tradizioni — riforma — `peso-riforma`

**Trigger verificato:** fase successiva (eventualmente preceduta da `tradition-focus`) quando l'alba è almeno `Math.max(3150,(social.forceChoice?.day||2880)+90,(social.foreignChoice?.day||1800)+90)` ed entro 3600, con orientamenti precedenti completati. Più candidati reali richiedono prima la selezione dell'accordo.

**Funzioni lette:** `SocialEngine.traditionCandidates()`, `traditionContext()`, `traditionFocusEvent()`, `traditionChanges()`, `traditionEvent()`, `adoptTradition()`.

**Incipit reale:** alterna accordo applicabile o memoria senza norma ancora valida, poi scarsità documentata oppure sua assenza. **Descrizioni variabili:** `traditionChanges(target)` costruisce le opzioni «Adattare» e «Riformare» per **tipo e stato attuali del patto**. Razioni, garanzia alimentare, precedenza ai cacciatori, autorizzazioni di lavoro, scorte e tutela venatoria seguono rami diversi. I 12 frammenti classificati `choice` si riferiscono a **quattro** pulsanti e a diverse condizioni di target, non sono dodici pulsanti contemporanei. Gli esiti sono prodotti dopo la scelta in `adoptTradition()` e **non** appaiono integralmente tra i 24 estratti storici.

**Caso cacciatori:** `traditionChanges('cacciatori')` ammette di adattare la precedenza a una quota comune fino al 15%, oppure abolirla. `adoptTradition()` modifica `social.collectiveChoice.effect` soltanto se l'effetto attuale è ancora `priorita_cacciatori`, conserva il debito nutrizionale e registra la riforma. L'Atlante non deve simulare tale intervento con un cambio testuale.

**Limite importante:** i campi stabili descrizione/esito sostituiscono l'intera opzione per posizione, **non** il singolo ramo `target.kind`. Per variare indipendentemente i testi di razioni/cacciatori/lavoro senza perdere la corrispondenza semantica servirebbero nuove chiavi dinamiche nel motore, previa progettazione e migrazione. La scheda separata `peso-scelta` continua a non esportare patch di scelta a causa dell'associazione insicura per indice.

## 4. L’Uno e i Molti — `uno-molti`

**Trigger verificato:** `SocialEngine.tick()` da alba `Math.max(720,(social.firstPact?.chosenDay||180)+90)` fino a 3600, con Patto già affrontato e orientamento collettivo non deciso.

**Funzioni lette:** `SocialEngine.collectiveContext()`, `collectiveEvent()`, `adoptCollective()`, `FoodDistributionEngine`, `NativeSlots.present()`, `NativeSlots.result()`.

**Incipit attuale:** combina attività prevalenti registrate, conseguenza del Primo Patto e albe di scarsità note. Il testo conclusivo cita **tre possibilità**: aiuto comune, precedenza ai cacciatori, permanenza delle regole esistenti. Le quattro scelte tecniche sono, in ordine, `comune`, `autonomia`, `reciprocita`, `aperto`.

**Correzioni di classificazione:** indici 0–8 e 10 sono scene condizionali; 26/28/30/32 sono le descrizioni realmente prodotte; 12/14/13/15 (riordinati secondo la scelta!) sono i quattro resoconti. Indici 27/29/31/33 rappresentano invece `choices[i][3]`: sono note tecniche visibili soltanto in modalità tecnica, NON gli esiti post-scelta. Gli indici 11 e 25 riportano una vecchia frase conclusiva che omette i cacciatori; sono **storici superati**. L'indice 34 conserva una riga storica in cui `reciprocita:.15`: nel sorgente ufficiale v1.61 **`reciprocita:0`** e il ramo `effect.type='priorita_cacciatori'` applica la precedenza ai soli cacciatori assegnati. L'estratto superato resta archiviato e segnalato come tale; non è stato cancellato.

**Compatibilità:** ID storico della terza scelta `garantire-un-primo-aiuto-senza-impo` conservato; significa ora «Nutrire prima chi va a caccia» nella posizione `reciprocita` del motore. La v3.4 **non modifica** il testo della scelta ufficiale v3.1 né il JSON della singola patch già previsto dalla base v3.2/v3.3. Le razioni vengono prelevate realmente dalle scorte; il diritto alimentare del Primo Patto si applica al cibo rimanente.

**Test dell'utente:** la comparsa dell'evento in partita e gli effetti delle scelte **non risultano ancora confermati**; non dichiararli superati.

## 5. Funzioni e dati modificati NELL'ATLANTE (NON nel gioco)

1. `atlasData.events` per le tre schede: campi `editorRole`, `editorTitle`, `editorCondition`, `editorChoiceId` quando documentabile, `editorRuntimeSlot` quando verificato, `editorArchiveStatus`; aggiunto `editorialAudit` leggibile con attivazione e limiti. I **95 testi storici** e tutti gli ID/effetti/etichette originali sono invariati.
2. `confini` e `via-forza`: ripristinata la corretta versione **storica delle trascrizioni v1.57** nel campo `runtimeSourceVersion`, che la v3.3 aveva impropriamente portato a 1.61. La verifica del collegamento continua a riferirsi al **motore v1.61**.
3. `renderNativeTextEditor()`: presenta l'ID stabile pertinente **come riferimento documentale** quando esiste e indica lo stato storico; non lo scambia con un campo di patch.
4. `renderNativeUnified()`: nuova sezione tecnica espandibile per vedere attivazione, funzioni, testi realmente mostrati, limiti e rischi degli eventi esaminati.
5. `mergeAuditMetadataFromBaseline()` nuova funzione conservativa: sui vecchi progetti letti da browser integra **solo metadati mancanti** prendendoli dalla nuova baseline, senza toccare `completeNarratives[].text`, etichette già personalizzate o `nativeSlotTexts`. Richiamata da `begin()`.
6. `begin()`: nuova chiave locale separata `miociv_atlante_eventi_v3_4_candidato` con fallback prioritario alla vecchia chiave candidata `miociv_atlante_eventi_v3_2_candidato`, quindi v3.1 e precedenti.
7. Nomi dei JSON di esportazione e `createdBy` aggiornati a v3.4. **Schemi invariati:** `miociv-atlas/2.0`, `miociv-native-slots/2.0`, `miociv-native-texts/1.0` e pacchetto eventi.

**Meccaniche, codice e documenti ufficiali NON modificati:** `SocialEngine`, `NativeSlots`, `NativeNarratives`, `EventAdapter`, `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, salvataggi partita, `MANIFEST.json`, Atlante ufficiale v3.1 e gioco ufficiale v1.61.

## 6. Test realmente eseguiti

- Riletti direttamente dal repository i documenti ufficiali e i file v3.1 / v3.3 / v1.61: **OK**.
- Recuperato l'HTML v3.4 pubblicato da GitHub; parsing del JSON integrato: **OK**, **43 schede**, **335 estratti preservati**.
- Confronto pre/post v3.3-v3.4 di `id`, `choices` (etichette, ID, effetti, ordine), `intro`, `trigger`, `runtimeSource`, `sourceId`, `nativeSlotTexts` e `completeNarratives[].text/.label`: **identici**. Solo metadati editoriali, versione e funzionalità dell'editor sono cambiati.
- Script applicativi dell'HTML v3.4: **2/2** compilati sintatticamente dal motore JavaScript V8 con `new Function`, **senza eseguirli né eseguire JSON narrativi**.
- Confronto statico degli ID del registro v1.61 con i quattro ID di ognuna delle tre schede: **12/12 corrispondenti**. Non è un test di esecuzione degli eventi.
- Verifica testuale di estratti narrativi scelti nel codice ufficiale, inclusi testi condizionati, esiti e descrizioni: passati i riscontri letterali/prefisso previsti dal controllo automatico. Una corrispondenza parziale non è una verifica runtime.
- **Test isolato del vero metodo `stableTextEdits()`:** confronto tra v3.3 e v3.4 sui tre eventi, con e senza una modifica aggiuntiva al testo della terza scelta; i pacchetti di patch e gli avvisi restano **identici**. La base include già una patch sulla descrizione della terza scelta di `uno-molti`; nessuna patch è stata creata dai metadati dei 95 estratti.
- **Test isolato del vero metodo `mergeAuditMetadataFromBaseline()`:** con un vecchio progetto simulato, testo storico personalizzato, titolo editoriale personalizzato e `nativeSlotTexts.intro` personalizzato sono tutti rimasti **invariati**; i metadati di audit mancanti sono stati integrati. La classificazione preesistente di `confini` è rimasta invariata.

## 7. Test NON svolti, richieste separate al motore, rischi

- Nessuna sessione browser completa della v3.4 (apertura schede, save, export/import reale). Il parsing sintattico e il test isolato non equivalgono a ciò.
- Nessun salvataggio personale v3.2/v3.3 reale migrato in browser; la prova è simulata e limitata alle funzioni testate.
- Nessun evento sociale delle tre nuove schede eseguito in una partita con verifiche di tutti i temi e target.
- L'esportazione dei 20 ID documentati in questo gruppo **non** è una prova che un loro testo modificato venga mostrato in una partita effettiva.
- Lo schema stabile non offre slot per i singoli rami di `scenes[theme]`, per i target dinamici della riforma, né per `choices[i][3]`. Servirebbero un progetto di versionamento di `NativeSlots` e nuove destinazioni nel motore; interventi **proposti e non eseguiti**.
- Rischio editoriale: sostituzioni `/intro` o `/outcome` prive di `{{originale}}` possono eliminare dinamiche di territorio, memoria, patto o cibo; per descrizioni della riforma, possono persino dichiarare una regola differente da quella realmente modificata.
- Per massima sicurezza conservare un backup del progetto prima di aprire la nuova candidata. La migrazione automatica dei metadati non cancella i testi; tuttavia non è stata testata interattivamente su progetti storici reali.

**Conclusione:** v3.4 resta **CANDIDATA**, senza nuova promozione, con 5/43 schede revisionate in dettaglio e nessuna modifica alle meccaniche. Prossimo gruppo: `memoria-scorte`, `primo-boccone` e altri sociali, poi schede non sociali. Prima di approvare la candidata occorre il controllo browser ed eventuali prove di partita. La versione ufficiale resta v3.1.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v3_3_Sociali_Gruppo1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_3_Sociali_Gruppo1_CANDIDATO.html)
- [MioCiv_Atlante_v3_4_Sociali_Gruppo2_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_4_Sociali_Gruppo2_CANDIDATO.html)
