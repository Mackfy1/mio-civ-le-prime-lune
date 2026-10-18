# Stato ufficiale — Mio Civ — Le Prime Lune

**Snapshot:** 18 ottobre 2026  
**Versione gioco di riferimento:** **v1.61, Coorti, nutrizione e tradizioni + Atlante v3.0**.  
**Versione Atlante di riferimento:** **v3.0, Slot stabili**.  
**Ultima promozione attestata nel kit:** snapshot iniziale; non sono stati applicati ulteriori cambiamenti ai due HTML per costruire il kit.

## File ufficiali di questo snapshot

- `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`
- `Atlante/MioCiv_Atlante_degli_Eventi_v3_0_Slot_Stabili.html`

Gli hash esatti sono riportati in `MANIFEST.json` alla radice del repository. **Questo elenco va aggiornato a ogni nuova versione approvata.**

## Componenti presenti nel codice del gioco

| Sistema | Stato rilevato dalla sorgente |
|---|---|
| Mondo procedurale / scenario di riferimento | `WorldGen`, modelli regionali integrati e scenario Excel a 10 regioni |
| Fauna ed ecosistemi | `FaunaEngine`, rigenerazione/risorse, predazione e dispersione |
| Economia e lavoro | `EconomicVBA`, `WorkEngine`, raccolta, attrezzatura, agricoltura, allevamento, pesca |
| Coorti di lavoro | `WorkCohorts`, ripartizione per fascia d’età e sesso |
| Consuetudini del lavoro | `WorkCustom`, permessi per tipo di attività e sesso, senza professioni individuali |
| Nutrizione v1.61 | `NutritionCohorts`, debito medio per mese d’età × sesso; collegamento a lavoro, fertilità e rischio |
| Diritto alimentare | `FoodDistributionEngine`, regole precedenti e ramo di precedenza ai cacciatori effettivamente assegnati |
| Eventi sociali | `SocialEngine`, scelte formative e memoria |
| Nuovi eventi importati | `EventAdapter`, formato `miociv-event-pack/2.0` |
| Testi originali | `NativeSlots`, formato `miociv-native-slots/2.0` |
| Vecchi testi importati | `NativeNarratives`, formato `miociv-native-texts/1.0` |
| Partite | Stato applicativo `S`; esportazione/importazione JSON e salvataggio nel browser |

**Questa tabella attesta la presenza del codice, non una validazione esaustiva di tutte le combinazioni di gioco.**

## Verifica di coerenza iniziale

- Il registro degli slot stabili compare **in entrambi i file** ed elenca **43 schede**; in questo snapshot le due strutture coincidono.
- Il gioco impiega il salvataggio locale `miociv-v110-social-local`; le personalizzazioni degli slot usano inoltre `miociv-native-slots-global-v2`.
- L’Atlante v3.0 conserva il lavoro editoriale nel browser con chiave `miociv_atlante_eventi_v3_0`.
- L’esportazione **“Testi collegati al gioco”** dell’Atlante usa il formato `miociv-native-slots/2.0`, importabile dal gestore **“Testi con ID stabili”** del gioco.
- Sono stati verificati automaticamente presenza dei registri e sintassi JavaScript. **Non è stata completata una nuova campagna di test browser per questo kit.**

## Problemi aperti / rischi documentati

**P1 — Disallineamento narrativo in “L’Uno e i Molti”.** La scheda dell’Atlante v3.0 descrive ancora una terza opzione di garanzia alimentare al **15%**; nella v1.61 quella posizione del motore corrisponde a **“Nutrire prima chi va a caccia”**, con effetto `priorita_cacciatori`. Anche il registro degli ID mantiene il vecchio nome tecnico della terza scelta perché la mappatura di questo evento è ancora **per posizione**. Prima di personalizzare quella terza scelta nell’Atlante, occorre aggiornare e testare insieme gioco ed editor, evitando rotture dei vecchi JSON. Questo disallineamento è **reale**, non soltanto cosmetico.

**P2 — Copertura degli slot non uniforme.** Le 43 schede hanno una voce di registro, ma non tutti i frammenti storici estratti dall’Atlante sono collegati a una posizione effettivamente modificabile del gioco. Le schede vecchie e i campi “testi da identificare” non garantiscono sostituzioni visibili.

**P3 — Dati narrativi del browser separati dal codice.** I testi personalizzati tramite import e le modifiche editoriali dell’Atlante non sono automaticamente inclusi negli HTML di questa cartella. Nessun JSON personale definitivo è incluso nello snapshot.

**P4 — Compatibilità futura.** La lettura di vecchie partite e dei JSON esterni va verificata dopo qualsiasi intervento su schema di stato, sistemi nutrizionali, eventi o salvataggi. Non è sufficiente la sola sintassi valida.

## Candidato Atlante in verifica — 18 ottobre 2026

- **Versione candidata (non ufficiale):** Atlante v3.1, allineamento «L’Uno e i Molti», revisione ChatGPT su proposta Copilot.
- **File:** `Atlante/Candidati/MioCiv_Atlante_v3_1_Allineamento_Uno_e_Molti_REVISIONATO_CANDIDATO.html`
- **Motore di riferimento:** gioco v1.61, invariato.
- **Verifiche statiche:** 43 eventi conservati; ID stabili invariati; sintassi dei due script JavaScript verificata tramite parsing V8; JSON incorporato valido; confronto con scheda ufficiale e motore; simulazione della migrazione dei dati v3.0 e dei campi personalizzati.
- **Modifiche mirate:** corretti riferimenti all'esportazione JSON (gioco v1.61 e Atlante v3.1); ripristinato l'esito dinamico tramite `{{originale}}`; aggiornata la sorgente documentale dell'evento dal motore v1.61; introdotta una chiave locale separata con migrazione dei valori standard, lasciando intatti i testi personali non corrispondenti alla vecchia baseline.
- **Test mancanti:** apertura nel browser, prova con un vero progetto JSON esportato dalla v3.0, modifica dei campi collegati, esportazione/importazione dei testi nel gioco, verifica del testo dinamico durante un evento effettivo.
- **Decisione:** non promuovere finché le prove interattive non sono completate. La versione ufficiale resta v3.0.

## Prossima attività consigliata

Riallineare **L’Uno e i Molti** nell’Atlante (testi, effetti documentati, ID della terza scelta e strategia di migrazione), senza cambiare le meccaniche di nutrizione della v1.61. Poi aggiungere test di regressione delle scelte e dell’importazione dei testi.

## Da aggiornare alla prossima consegna

```text
Ultima versione candidata:
Versione approvata:
File ufficiale gioco:
File ufficiale Atlante:
Documento aggiornato da:
Data:
Test eseguiti:
Problemi aperti:
```
