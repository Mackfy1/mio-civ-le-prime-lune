# Rapporto tecnico — Atlante v4.9 / Gioco v1.62.11 — CANDIDATI

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.  
**Classificazione:** estensione narrativa incrementale di **un singolo segnale nativo**; condizioni ed effetti originali intatti.  
**Esito:** sintassi, validazioni, compatibilità e test isolati superati, entro i limiti esposti. **Test manuali della nuova coppia ancora da confermare.**  
**Ufficiali invariati:** **Gioco v1.61** e **Atlante v3.1**. **Nessuna promozione**, nessuna modifica al manifest o allo stato ufficiale.

## 0. Conferma della candidata precedente

L'utente ha confermato che **tutti e sei i test manuali** richiesti per Atlante v4.8 / Gioco v1.62.10 sono **superati**. La dichiarazione è registrata separatamente dai test tecnici nel rapporto `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v4_8_Gioco_v1_62_10_CANDIDATO.md`, sezione 9 (commit `cc064c2d9911e47b516156481b33a74176f8f9c3`). La conferma manuale non equivale a una regressione completa del gioco.

## 1. Provenienza verificata da GitHub

Prima dello sviluppo recuperati nuovamente: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, inventario dei 43 eventi originali v4.5, rapporto tecnico v4.8/v1.62.10 e **sorgenti candidati reali**. Nessuna ricostruzione di codice da chat.

| Componente | Base candidata confermata (blob Git) | Nuovo file completo e blob Git |
|---|---|---|
| Atlante | v4.8 `9a7aca8a480cedd59b7cb0dde46c07bc1634dbc5` | `Atlante/Candidati/MioCiv_Atlante_v4_9_Riserve_Protette_CANDIDATO.html` — `f2a554bf41a8ad38bb86ed2814310c1f27b13352` |
| Gioco | v1.62.10 `39b20910c07bc66cd0ee20d599e17ab1b6442c0e` | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_11_Riserve_Protette_Atlante_v4_9_CANDIDATO.html` — `b36e183501e5edd9c24c39148ff80d28fe58de51` |
| Catalogo JSON | v4.8 `08b7e045ab17682e2905111865d94481115e0936` | `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_9_RISERVE_PROTETTE_CANDIDATO.json` — `0350af6555d615ab534acc6204b7461ad2735efe` |

Schema canonico invariato: `miociv-unified-events/2.0`. Il catalogo ora ha **12 definizioni `native-presentation` + 1 definizione `registry` eseguibile** (`laboratorio-fuoco`). Delle 43 voci censite, **31** non sono ancora rappresentate nel catalogo. L'inventario originale è documentale: non va importato come definizione eseguibile.

## 2. Inventario del segnale prescelto e percorso esatto

**ID nativo:** `fame-cibo-disponibile-ma-protetto` (voce 22 dei 43 ID).  
**Registro del Gioco:** `NativeSlotRegistry[id]` → `kind:'signal'`, `runtime:'Razioni ostacolate dalle riserve'`, `choiceIds:[]`, `outcome:false`.  
**Titolo di emissione:** «Razioni ostacolate dalle riserve». Il **`kind` dell'oggetto visualizzato** rimane **`food`**; `kind:'signal'` è la tipologia del **contratto editoriale**, non una mutazione dell'oggetto runtime.

**Proprietà della generazione:** `CommunitySignals.food()` consulta le regioni abitate `r.pop>0`, `CivEngine.ensure(r)`, `CivEngine.ration(c)`, `r.food`, `StockEngine.held(r)` e `c.last`.

La funzione originale calcola:
- `need = Math.max(0, CivEngine.ration(c))` e ignora i campi con `need<=0`;
- `protectedNow = StockEngine.held(r)`, `available = Math.max(0, food-protectedNow)`, `days = available/need`;
- `restricted = protectedNow>0 && c.last?.lastAlba===S.day && !!c.last.stockRestricted`;
- `hungry = c.last?.lastAlba===S.day && !!c.last.rationShortfall`;
- **l'elemento entra nell'elenco soltanto se** `(days<3 && c.last?.lastAlba===S.day) || hungry`. Quindi **non basta avere scorte protette**: se il cibo accessibile è abbondante e non risulta fame nell'ultima alba, questo segnale non compare.

`CommunitySignals.current()` sceglie il titolo in ordine `f.restricted ? 'Razioni ostacolate dalle riserve' : f.hungry ? 'Razioni inferiori alla scelta del popolo' : 'Provviste ordinarie limitate'`. La gravità è indipendente dalla protezione: `f.hungry ? 'critical' : 'attention'`.

**Testi variabili:** nel ramo `f.restricted` il testo esplicita il nome del campo e la presenza di una quota di magazzino tutelata, proponendo l'autorizzazione di un prelievo senza annullare la politica. Negli altri rami usa `fmt(f.days,1)` e la distanza gestionale fra campi. Le quantità del gioco NON sono modificate dal testo.

L'oggetto passa ancora da `NativeSlots.bulletin(item)`, inclusa l'eventuale patch condivisa `situazioni-correnti-v1-41/intro`, poi da `UnifiedEvents.bulletin(original,patched)`, che identifica la definizione tramite **titolo nativo originale**. Con `{{originale}}` la personalizzazione legacy viene preservata; un valore editoriale volutamente diverso può prevalere sul titolo.

## 3. Attenzione: una cronaca distinta non viene migrata

Nel ciclo giornaliero esiste anche `note('avvisi','FAME: CIBO DISPONIBILE MA PROTETTO',...)`, dopo controllo su `r.civ.last.stockRestricted`, con stato `S.stockAlerts` per limitarne l'emissione a una volta ogni circa 12 albe per campo. Questa **è una cronaca storica distinta dal segnale corrente** e non coincide col suo titolo/runtime stabile.

**Decisione architetturale:** questa candidata collega **soltanto** il segnale attivo `CommunitySignals.current()`. Nessuna modifica a `note()`, `S.stockAlerts`, `NativeSlots.chronicle` né all'emissione della cronaca storica. Se il giocatore vede contemporaneamente un segnale attivo e una voce di cronaca, questo è un comportamento preesistente di due percorsi nativi diversi, **non** una seconda attivazione introdotta dal catalogo.

## 4. Definizione aggiunta e differenze effettive

```json
{
  "id": "fame-cibo-disponibile-ma-protetto",
  "mode": "native-presentation",
  "kind": "signal",
  "runtime": "Razioni ostacolate dalle riserve",
  "title": "{{originale}}",
  "text": "{{originale}}",
  "choices": [],
  "variants": [],
  "activation": {
    "mode": "native",
    "engine": "CommunitySignals.current",
    "key": "Razioni ostacolate dalle riserve"
  },
  "resolution": {"mode": "none", "engine": ""}
}
```

- Un solo nuovo record nel JSON v4.9, immediatamente prima del record `registry`. Gli altri record originali sono conservati.
- Incorporato identico JSON `unifiedCatalogData` negli HTML completi di Gioco e Atlante.
- Solo adeguamento della baseline del validatore `UnifiedCatalogRules44.clean` da **11 a 12** in entrambi gli HTML; whitelist azioni e contratti decisionali non modificati.
- Aggiornate le etichette di versione e il nome del JSON esportato dall'Atlante a `MioCiv_Eventi_Unificati_v4_9_RISERVE_PROTETTE_CANDIDATO.json`.
- Corretta nel testo descrittivo del gestore del Gioco l'espressione obsoleta «I cinque eventi originali» in «Le definizioni native», senza modificare le regole.
- **Non** modificati `CommunitySignals`, `StockEngine`, `FoodDistributionEngine`, `NutritionCohorts`, `WorkCohorts`, `WorkCustom`, `NativeSlots`, `UnifiedEventDispatcher`, handler, risoluzioni, salvataggi e ledger.

## 5. Test automatici e isolati REALMENTE eseguiti

| Controllo | Esito | Portata |
|---|---|---|
| Parsing di 1 script JS eseguibile del Gioco, 5 script JS dell'Atlante e script JSON interni | **SUPERATO** | Sintassi V8, non avvio browser |
| JSON esterno vs `unifiedCatalogData` dei due HTML | **IDENTICO** | Confronto JSON strutturale integrale |
| Validatori `UnifiedCatalogRules44` di Gioco e Atlante | **IDENTICI** | Confronto testuale dell'intera implementazione |
| Esecuzione isolata di `UnifiedCatalogRules44.clean` su v4.9 | **SUPERATO** | 12 nativi + 1 nuovo, ID/kind/runtime/ordine validi |
| Accettazione v4.8 e v4.7 dal nuovo validatore | **SUPERATO** | Normalizzati a 13 record, preservati i record di input; non prova UI reale |
| Test negativi JSON: runtime errato, template non ammesso, scelta/azione inserita in un segnale, ID duplicato | **TUTTI RESPINTI** | Validazione di sicurezza |
| Esecuzione di `CommunitySignals.food/current` originali con stato e dipendenze simulate | **SUPERATO** | 8 casi: riserva protetta con fame; fame senza riserva; scorte ordinarie limitate; ultima alba precedente; scorte sufficienti; nessuna riserva; riserva protetta senza fame (gravità attention); campo disabitato; nessuna mutazione dello stato del test |
| `NativeSlots.bulletin` e `UnifiedEvents.bulletin` estratti dalla sorgente e provati con `{{originale}}` | **SUPERATO** | Patch titolo/intro e patch comune conservate; override catalogo volutamente diverso prevale; `severity` originale invariato |
| Confronto testuale con la v1.62.10 | **SUPERATO nei blocchi controllati** | `CommunitySignals`, `NativeSlots` e porzioni individuate dei dispatcher/salvataggi senza nuove modifiche; nessuna meccanica toccata nell'intervento |

**Cosa NON dimostrano questi test:** equivalenza dell'intera simulazione, tutti i rami di `StockEngine`, comportamento sotto concorrenza tra schede, salvataggi reali tra sessioni, percorso completo di import/export nel browser o regressione di altre meccaniche. Queste restano prove manuali.

## 6. Test manuali da eseguire — nuova coppia v4.9/v1.62.11

1. Aprire Atlante v4.9, identificare il nuovo ID, esportare il JSON e verificare **12 nativi + 1 nuovo** e il nome del file v4.9.
2. In Gioco v1.62.11 produrre un caso di **riserve protette che ostacolano razioni**; controllare la comparsa del segnale «Razioni ostacolate dalle riserve», una sola riga nell'elenco corrente per il relativo campo, con testo dinamico coerente.
3. Distinguere tre situazioni: scorte protette senza insufficienza (nessun avviso), insufficienza ma **nessuna** riserva protetta (titolo diverso), e scorte protette con difficoltà senza `rationShortfall` (avviso **attention**, non automaticamente **critical**).
4. Personalizzare titolo/testo nell'Atlante, importare nel Gioco; verificare `{{originale}}`, patch pregresse `NativeSlots` e patch generale dei segnali. Controllare che la gravità e le risorse non cambino.
5. Importare un catalogo v4.8 personalizzato previo backup, verificare che le definizioni precedenti rimangano integre e che il ledger di `laboratorio-fuoco` già concluso continui a prevenire nuovi effetti al salvataggio/ricaricamento.
6. Eseguire diverse albe confrontando la cronaca storica `FAME: CIBO DISPONIBILE MA PROTETTO` e il segnale corrente; verificare intervallo di emissione storico, assenza di una nuova duplicazione e coerenza di lavoro, nutrizione, demografia, spedizioni e diritto alimentare con la candidata v1.62.10.

**Test manuali di v4.9/v1.62.11: da confermare.** Nessuna dichiarazione di completamento anticipata.

## 7. Compatibilità, rischi, rollback

- L'importazione di un catalogo precedente ricostruisce il binding mancante dal nuovo baseline, ma **può sovrascrivere personalizzazioni recenti non incluse nel JSON importato**: esportare i profili prima.
- Una narrazione sostitutiva senza `{{originale}}` può nascondere i riferimenti dinamici al campo; non altera di per sé le meccaniche, ma può rendere meno comprensibile la situazione.
- Il segnale corrente è distinto dall'avviso di cronaca con cadenza in `S.stockAlerts`. Non estendere al secondo flusso il binding senza audit specifico.
- La candidata usa ancora HTML autonomi con JSON incorporato e baseline fissa. **Resta il debito architetturale:** l'aggiunta di un nuovo ID nativo richiede di rigenerare entrambi gli HTML; i testi dei binding già riconosciuti possono invece essere aggiornati con il JSON. Un futuro intervento architetturale dedicato può valutare contratti preautorizzati, ma **non** è stato affrontato insieme a questa migrazione.
- Eventuali test su salvataggi storici molto vecchi non sono prerequisito attuale; i salvataggi candidati e il ledger moderno vanno invece protetti e testati.

**Rollback:** usare Atlante v4.8, Gioco v1.62.10 e catalogo v4.8 ai percorsi candidati immutati; salvare prima partita e JSON. Nessun file precedente è stato rimosso.

**Ufficiali protetti:** `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`, `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`, `Documentazione/STATO_PROGETTO.md`, `MANIFEST.json` **invariati**.

## 8. Conferma successiva — sei test manuali SUPERATI (19 ottobre 2026)

L'utente conferma esplicitamente l'esito positivo di **tutti e sei i test manuali** richiesti per la coppia **Atlante v4.9 / Gioco v1.62.11**, descritti alla sezione 6. La conferma viene registrata come **prove manuali riferite dall'utente**, senza inventare log granulari né trasformarle in test automatici o **regressione completa del gioco**. Restano valide le limitazioni della sezione 7.

**Nessuna promozione ufficiale:** la coppia v4.9 / v1.62.11 è soltanto una candidata manualmente confermata, utilizzabile come base per la prossima candidata. Restano ufficiali **Gioco v1.61** e **Atlante v3.1**; `MANIFEST.json`, `Documentazione/STATO_PROGETTO.md` e gli HTML ufficiali sono invariati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_9_Riserve_Protette_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_9_Riserve_Protette_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_11_Riserve_Protette_Atlante_v4_9_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_11_Riserve_Protette_Atlante_v4_9_CANDIDATO.html)
