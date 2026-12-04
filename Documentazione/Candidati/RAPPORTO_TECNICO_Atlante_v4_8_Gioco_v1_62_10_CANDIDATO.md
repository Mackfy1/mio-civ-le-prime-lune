# Rapporto tecnico — Atlante v4.8 / Gioco v1.62.10 — CANDIDATI

**Data:** 19 ottobre 2026  
**Repository e ramo:** `Mackfy1/mio-civ-le-prime-lune` / `main`  
**Oggetto:** un solo segnale nativo non decisionale, `avvicinarsi-dell-inverno-v1-42`.  
**Esito:** test statici e isolati superati; **test manuali di questa nuova coppia non ancora svolti**.  
**Ufficiali, invariati:** Gioco **v1.61**, Atlante **v3.1**; nessuna promozione.

## 0. Conferma della candidata precedente

Il 19 ottobre 2026 l'utente ha dichiarato superati **tutti e sei i test manuali** della coppia **Atlante v4.7 / Gioco v1.62.9**. La conferma è registrata nel rapporto tecnico precedente, sezione 8: `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v4_7_Gioco_v1_62_9_CANDIDATO.md`. La dichiarazione è distinta dai controlli statici automatici e **non** equivale a una regressione completa della simulazione. Le precedenti candidate non diventano ufficiali.

## 1. Sorgenti reali e file pubblicati

Prima di intervenire riletti: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, inventario 43 eventi originali v4.5 e rapporto v4.7/v1.62.9.

| Ruolo | Base immutata (Git blob) | Nuovo candidato (Git blob) |
|---|---|---|
| Atlante HTML | v4.7: `f5a60e14a189ea37e960b776d40b51dfdaa9df9b` | `Atlante/Candidati/MioCiv_Atlante_v4_8_Avviso_Inverno_CANDIDATO.html` — `9a7aca8a480cedd59b7cb0dde46c07bc1634dbc5` |
| Gioco HTML | v1.62.9: `96e577013ac206668ac8b8f119801f1e058ae322` | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_10_Avviso_Inverno_Atlante_v4_8_CANDIDATO.html` — `39b20910c07bc66cd0ee20d599e17ab1b6442c0e` |
| Catalogo unificato | v4.7: `6147189b449566a6cea691acae2c3eaf28f2dd23` | `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_8_AVVISO_INVERNO_CANDIDATO.json` — `08b7e045ab17682e2905111865d94481115e0936` |

Il catalogo v4.8 ha schema `miociv-unified-events/2.0`, **11 record `native-presentation` + 1 `registry`** (`laboratorio-fuoco`). L'inventario originale contiene 43 voci; **32 non sono ancora collegate al catalogo**, senza implicare che tutte debbano diventare eventi attivabili. Nessun file candidato precedente è stato eliminato.

## 2. Scelta del segnale e verifica del flusso nativo

**ID stabile:** `avvicinarsi-dell-inverno-v1-42`  
**Registro:** `NativeSlotRegistry[id]` ha `kind='signal'`, `runtime='I lunghi freddi si avvicinano'`, zero scelte, nessun outcome.

**Punto che produce il contenuto:** `SeasonalPlanning.signal()`.  
- `SeasonalPlanning.next()` restituisce `left=90-daySeason()`, indice della prossima stagione `(season()+1)%4`, nome e alba d'inizio.
- Nessun segnale se `n.index!==3` (prossima stagione non inverno), `n.left>21` (oltre 21 albe) o `n.left===0`.
- Per ogni regione abitata `r.pop>0`, controlla `need=CivEngine.ration(CivEngine.ensure(r))`, scarta fabbisogno non positivo, e usa **solo scorte prelevabili** `StockEngine.free(r)`. Regione fragile se `available/need < Math.min(12,n.left)`.
- Nessun avviso senza regioni fragili. Con almeno una, genera un oggetto con `kind:'food'`, `severity:'attention'`, titolo originario costante e testo dinamico.
- La narrazione comprende **numero di albe**, **uno o due nomi di campi**, eventuale formula **«e in altri campi»**, e precisa che si tratta di un confronto con le necessità presenti, **non** di una previsione di carestia/tempesta.

**Percorso di esposizione:** `CommunitySignals.current()` chiama `SeasonalPlanning.signal()` una volta, inserisce nel proprio elenco **solo** l'oggetto restituito se non null, poi applica `NativeSlots.bulletin(item)` e `UnifiedEvents.bulletin(original,patched)`. La corrispondenza con il catalogo si fa sul **titolo originale del runtime** e non su quello già personalizzato. `NativeSlots.commonSignal` può avere una patch generale ulteriore: il catalogo di default con `{{originale}}` non la rimuove.

**Contratto canonico aggiunto:**

```json
{
  "id": "avvicinarsi-dell-inverno-v1-42",
  "mode": "native-presentation",
  "kind": "signal",
  "runtime": "I lunghi freddi si avvicinano",
  "title": "{{originale}}",
  "text": "{{originale}}",
  "choices": [],
  "variants": [],
  "activation": {
    "mode": "native",
    "engine": "SeasonalPlanning.signal",
    "key": "I lunghi freddi si avvicinano"
  },
  "resolution": {"mode": "none", "engine": ""}
}
```

**Meccaniche:** non sono stati aggiunti effetti e non sono state modificate le condizioni di produzione, le scorte, la stagione, `CommunitySignals`, `SeasonalPlanning`, `UnifiedEventDispatcher` o il ledger. Il JSON è solo dato narrativo, mai codice eseguibile. `activation` descrive il proprietario nativo, non programma un secondo trigger.

## 3. Modifiche effettuate ai tre artefatti

1. Inserita una definizione nativa nel JSON v4.8; invariati tutti gli altri record v4.7.
2. Incorporato il **medesimo** JSON in `unifiedCatalogData` dei due HTML.
3. Adeguato esclusivamente il conteggio della baseline di `UnifiedCatalogRules44.clean` da **10 a 11**, lasciando intatta la whitelist delle azioni e la validazione degli ID nativi.
4. Aggiornati i titoli e le diciture editoriali da v4.7 a v4.8 e il titolo del Gioco da v1.62.9 a v1.62.10.
5. Corretto un riferimento ereditato nell'Atlante: il file esportato dal catalogo unificato non porta più il fuorviante nome `MioCiv_Eventi_Unificati_v4_4_CANDIDATO.json`, ma `MioCiv_Eventi_Unificati_v4_8_AVVISO_INVERNO_CANDIDATO.json`. **Il formato e la logica di esportazione restano invariati.** Nessun altro intervento sui meccanismi di import/export.

## 4. Test tecnici effettivamente eseguiti

| Test | Esito | Portata reale |
|---|---|---|
| Parsing V8 di tutti gli script dell'Atlante (5 JS) e del Gioco (1 JS); parsing dei JSON HTML | **SUPERATO** | Sintassi; non runtime browser |
| Confronto strutturale dei due `unifiedCatalogData` con il JSON esterno | **SUPERATO** | Tre contenuti canonici identici prima della pubblicazione |
| `UnifiedCatalogRules44.clean` reale sulla v4.8 | **SUPERATO** | 12 record corretti, baseline 11 nativi |
| Importazione isolata v4.7 e v4.6 nello stesso validatore v4.8 | **SUPERATO** | 12 record dopo normalizzazione, preservazione dei record originari v4.7, riempimento binding assenti; **non UI browser** |
| Manomissioni: placeholder JavaScript non autorizzato, runtime falso, scelta/azione in segnale, ID duplicato | **RESPINTE** | Test negativi della validazione JSON |
| `SeasonalPlanning.signal()` reale isolato con dipendenze simulate | **SUPERATO** | 9 scenari: stagione non pertinente, 22/21/20/1/0 albe, scorte sufficienti/insufficienti e 3 campi fragili; nessuna mutazione dello stato simulato |
| `NativeSlots.bulletin` + `UnifiedEvents.bulletin` reali isolati | **SUPERATO** | Titolo precedente preservato col default, patch generale e `{{originale}}` mantenuti, override Atlante esplicito prevalente, gravità invariata |
| Confronto testuale di `SeasonalPlanning` e `CommunitySignals` tra v1.62.9 e v1.62.10 | **IDENTICI** | Funzioni produttrici non modificate |

Le prove sono state eseguite in ambiente JavaScript isolato **con dati di test**, non in una partita browser completa. Le validazioni su cataloghi v4.5 e precedenti sono documentate nel rapporto v4.7 e restano da rieseguire sul nuovo percorso UI se necessario.

## 5. Sei controlli manuali richiesti alla nuova candidata

1. **Atlante:** aprire v4.8, verificare `avvicinarsi-dell-inverno-v1-42` nell'elenco dei nativi, esportare il JSON e controllare che contenga 11 nativi e 1 evento aggiuntivo, col nuovo nome corretto del file.
2. **Comparsa nel Gioco:** in una partita di prova avvicinarsi a una finestra di 1–21 albe prima dell'inverno con almeno un campo fragile, cioè con scorte effettivamente prelevabili inferiori a `Math.min(12,albeMancanti)` giorni di razione. Verificare che l'avviso appaia una sola volta nel riepilogo dei segnali correnti, senza attivare decisioni.
3. **Assenza e limiti:** verificare l'assenza dell'avviso quando mancano più di 21 albe, la prossima stagione non è inverno o tutte le scorte accessibili bastano. La soglia a 0 albe esclude il segnale come da motore.
4. **Personalizzazioni:** modificare titolo e testo nell'Atlante; importare nel Gioco; confrontare `{{originale}}` e un testo esplicitamente sostitutivo. Verificare che restino leggibili il numero di albe, le regioni e gli eventuali altri campi quando si usa il placeholder; controllare anche una patch legacy `NativeSlots`.
5. **Compatibilità e decisioni:** importare un catalogo v4.7 con personalizzazioni dopo averne fatto backup; controllare che i dieci nativi già presenti e `laboratorio-fuoco` siano conservati. Verificare che la decisione completata resti nel ledger dopo salvataggio e caricamento, senza nuovo effetto; all'importazione, i nuovi eventi vengono sospesi intenzionalmente.
6. **Regressione mirata:** far avanzare albe e controllare segnali salute, morale e spedizioni insieme all'inverno, senza duplicati; verificare che lavoro, alimentazione, demografia e spedizioni funzionino con le stesse condizioni della v1.62.9.

**Stato manuali per questa coppia:** non ancora confermati. Richiedere conferma esplicita prima di qualunque promozione.

## 6. Compatibilità, rischi e debito tecnico

- Il testo dinamico è fondamentale: una personalizzazione che **omette** `{{originale}}` può nascondere destinazioni e numero di albe, pur non cambiando la simulazione.
- `NativeSlots` e la patch comune dei segnali restano operative; una modifica esplicita del catalogo può legittimamente prevalere sul titolo storico. Esportare prima i profili personalizzati.
- Il catalogo usa un'unica struttura logica canonica, ma una **copia integrata** nei due HTML è ancora necessaria per fornire file autonomi. La corrispondenza va verificata a ogni consegna.
- **Debito architetturale da non nascondere:** attualmente la baseline della validazione passa da 10 a 11 ogni volta che si registra un nuovo binding nativo. Questo richiede ancora la generazione di un HTML del Gioco aggiornato; il traguardo «modificare/aggiungere eventi dall'Atlante senza ritoccare HTML» è raggiunto per le definizioni già ammesse e per gli eventi `registry` importati, **non ancora per l'ampliamento dei binding nativi**. Futuro intervento separato: progettare una whitelist di contratti nativi preautorizzati dal registro dei 43 slot, con valida associazione ID/kind/runtime/owner e nessun evento eseguibile nuovo; prototipare e testare rigorosamente prima della sostituzione della baseline fissa.
- Il controllo sul salvataggio reale (storage del browser, riavvio, ledger e combinazioni di stato) resta da confermare manualmente.

## 7. Piano decisioni native (non attuato)

Prima di spostare qualsiasi effetto da un handler nativo a un interprete tipizzato: inventario read/write e RNG, snapshot dello stato prima/dopo, varianti narrative, ID e ordine dei pulsanti, rollback e idempotenza del `UnifiedEventDispatcher`/ledger. Convertire una sola decisione a basso rischio alla volta soltanto dopo equivalenza completa; lasciare `primo-patto` e `criteri-guide` per ultime. Mai JavaScript nel JSON o due proprietari concorrenti della stessa risoluzione.

## 8. Rollback e mancata promozione

Per rollback usare la tripla già testata **Atlante v4.7 / Gioco v1.62.9 / Catalogo v4.7** ai percorsi candidati della tabella. Non cancellare file o salvataggi; esportare prima JSON e partita.

Non modificati `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`, `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`, `Documentazione/STATO_PROGETTO.md` o `MANIFEST.json`. **Nessuna promozione senza consenso dell'utente.**

## 9. Conferma successiva dei test manuali — 19 ottobre 2026

L'utente dichiara esplicitamente che **tutti e sei i test manuali** elencati nella sezione 5, relativi alla coppia candidata **Atlante v4.8 / Gioco v1.62.10**, sono **superati**. Registrazione della dichiarazione dell'utente, senza log granulari aggiuntivi: questa conferma non sostituisce i controlli tecnici isolati della sezione 4 e **non equivale a una regressione completa del gioco**. I rischi e limiti della sezione 6 permangono.

**Conseguenza:** la coppia v4.8/v1.62.10 è base candidata manualmente confermata per il successivo intervento. **Nessuna promozione**: gli ufficiali restano **Gioco v1.61 / Atlante v3.1**; `MANIFEST.json` e `Documentazione/STATO_PROGETTO.md` rimangono invariati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_8_Avviso_Inverno_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_8_Avviso_Inverno_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_10_Avviso_Inverno_Atlante_v4_8_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_10_Avviso_Inverno_Atlante_v4_8_CANDIDATO.html)
