# Mio Civ — rapporto tecnico | Atlante v5.7 / Gioco v1.62.19 (CANDIDATI)

**Data:** 19 ottobre 2026 · **Ramo:** main · **Stato:** candidati, NON promossi.

## Basi certe
Consultati prima dell'intervento STATO_PROGETTO.md, ISTRUZIONI_IA.md, ARCHITETTURA.md, MANIFEST.json e il rapporto candidato v5.6/v1.62.18. Sorgenti reali su main:
- Atlante v5.6: blob `779ed2d15c757c72ddd02c38d2335211abcf93ef`.
- Gioco v1.62.18: blob `620317e946321a9e3e7df9af44074a6ec1ae5537`.

## Risultato
Catalogo unificato **miociv-unified-events/2.4** con migrazione conservativa dei cataloghi 2.0, 2.1, 2.2 e 2.3; gli eventi nativi mantengono handler e collegamenti invariati.

Azione di risorsa già esistente, formato storico:
```json
{"op":"stock.food.delta","value":-3}
```
Continua ad applicare la regola globale v5.6: aggiunte al villaggio abitato più popoloso, prelievi sulle scorte disponibili dei villaggi abitati nell'ordine deterministico. Non si preleva cibo protetto.

Formato nuovo, **solo per cataloghi 2.4**:
```json
{"op":"stock.food.delta","value":-3,"target":"r1"}
```
Il nuovo campo obbligatoriamente validato `target` accetta `global` (comportamento storico), `main` (insediamento abitato più popoloso) o `r1`…`r10` (regione specifica realmente abitata); non sono ammessi ID sconosciuti o campi arbitrari. Le quantità restano intere da -1000 a -1 / da +1 a +1000. Le riserve protette non vengono prelevate e le aggiunte non diventano automaticamente protette. Prelievi insufficienti e destinazioni non abitate comportano rifiuto di tutta la scelta. Nessun codice eseguibile dai JSON.

## Modifiche circoscritte
- **UnifiedCatalogRules44:** validatore rafforzato per target e schema 2.4; quello stesso testo è in Atlante e Gioco; le azioni stock dei cataloghi 2.3 migrano senza trasformazioni arbitrarie.
- **ResourceEventDelta57:** motore dichiarativo condiviso, usa **ResourceEventDelta56** senza modificarlo per le operazioni globali; per le regionali verifica presenza di campo abitato, scorte locali, cibo libero e protectedFood; torna una contabilità dei prelievi per ID di regione.
- **EventLab.commit:** conserva la transazione su copia di `S`, scrittura localStorage prima del commit, ledger singolo; aggiunge elenco `resourceChanges` al ledger per audit.
- **ResourceEventPreview57:** esegue su copia delle regioni, senza modificare le scorte reali. La pagina tecnica del Gioco riporta per regione il risultato o il rifiuto.
- **Atlante:** menu "Destinazione della risorsa" su ciascuna azione; anteprima con valori di prova per abitanti, cibo totale, cibo protetto, legname, materiali e medicinali delle regioni rilevanti; disponibilità e rifiuti valutati dal medesimo motore. Il totale globale delle condizioni viene calcolato sommando lo scenario, come nel Gioco.
- **Persistenza:** nuova chiave `miociv-atlante-catalogo-v57`, recupero conservativo dalla chiave v56 e v44, senza cancellazioni. Invariata la chiave del salvataggio del Gioco.
- **Catalogo demo:** 20 eventi, di cui due nuovi testano l'assegnazione regionale `r1`, `r2`, il bersaglio `main` e il rifiuto in assenza di popolazione. Le due dimostrazioni precedenti v5.6 restano nel catalogo.

## Test realmente effettuati
- Parsing V8 di tutti gli script non JSON e JSON incorporati nell'Atlante e nel Gioco: **PASS**.
- Comparazione testuale del validatore e dei motori di prelievo/anteprima fra Atlante e Gioco: **PASS**.
- 45/45 verifiche statiche e di contratto JavaScript, tra cui fixture multi-insediamento, scorte protette, prelievo globale storico, target specifico e principale, rifiuto su regione non abitata, prelievo insufficiente, simulazione atomica multi-azione, validazione delle forme non ammesse, importazione cataloghi 2.2/2.3 e confronto di **19 moduli conservati**: **PASS**.
- Nessun test integrato completo Playwright/Chromium del browser e nessun test con salvataggi personali: **NON ESEGUITI**. Simulazioni da 100 e 360 albe **non eseguite su richiesta dell'utente**. Il precedente risultato di 30 albe si riferisce alla coppia v5.5/v1.62.17, non alla nuova candidata.

## Rischi noti
- Il menu di destinazione esiste per tutte le regioni r1…r10, ma una scelta verso un territorio senza abitanti non può creare un insediamento e sarà rifiutata. Non vengono trasferite automaticamente risorse fra regioni; `main` dipende dalla popolazione al momento della risoluzione.
- Il piano delle scorte del Gioco è più articolato della sola disponibilità istantanea (deperimento, politica, consumo alimentare): il contratto v5.7 preserva `protectedFood` ed interviene sulle scorte, senza simulare albe future o cambiare la politica alimentare. Il preview valuta lo stato corrente o lo scenario di prova, non le produzioni future.
- Condizioni stock globali non garantiscono capienza nella regione bersaglio. Predisporre una scelta alternativa priva di prelievi quando una decisione può risultare impossibile.
- Nessuna protezione cross-tab sull'unico localStorage storico; la transazione è atomica nella singola scheda.
- La struttura delle coorti e il motore alimentare non sono stati modificati.

## Collaudo manuale minimo consigliato
1. Aprire Atlante v5.7. In **Catalogo unificato** importare il JSON dimostrativo v5.7 e selezionare "La legna della prima valle". Vedere `target = r1`, modificare nel pannello prova abitanti e legname di r1 e confermare i risultati nell'anteprima.
2. Nel pannello della simulazione porre cibo totale di r1 a **24** e protetto a **20**, poi creare/provare una scelta con consumo di **5 cibo** diretto a r1. Deve risultare **rifiutata** (soltanto 4 unità libere); provare con 4 per vedere il successo senza intaccare la riserva.
3. Esportare dall'Atlante, importare il catalogo nel Gioco v1.62.19, attivare i nuovi eventi, risolvere "La legna della prima valle" con aggiunta di 7 legname a r1; verificare la modifica senza alterazione delle altre regioni e il ledger completato.
4. F5 e avanzamento: nessuna seconda applicazione. Verificare inoltre l'importazione di un catalogo v2.3 precedente e le sue azioni senza `target` (comportamento globale preservato).

**Ritorno indietro:** usare Atlante v5.6 / Gioco v1.62.18, archiviati in `Candidati`, senza toccare il manifest.

**Consegne:**
- `Atlante/Candidati/MioCiv_Atlante_v5_7_Regionale_Riserve_CANDIDATO.html`
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_19_Regionale_Riserve_Atlante_v5_7_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_7_REGIONALE_RISERVE_CANDIDATO.json`
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_7_REGIONALE_RISERVE_CANDIDATO.json`
- `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_7_Gioco_v1_62_19_CANDIDATO.md`

**Nessuna promozione:** ufficiali Atlante v3.1 / Gioco v1.61 intatti. Non modificati STATO_PROGETTO.md e MANIFEST.json.

## Post-pubblicazione — verifica dedicata alle importazioni storiche (19 ottobre 2026)

Il controllo incrociato ha identificato e corretto nel **Gioco candidato** una whitelist di `UnifiedCatalog44.importable` che ometteva la forma precedente **2.3**. La whitelist ora include esplicitamente **2.0, 2.1, 2.2, 2.3 e 2.4** (oltre alle migrazioni già previste per i formati nativi). Correzione pubblicata nel commit `d09124e721f5070e65af57f9649a983344803c7c`.

**5/5 nuovi test di importazione PASS, realmente eseguiti** direttamente contro il metodo `UnifiedCatalog44.importable` estratto dall'HTML candidato pubblicato, con fixture controllate per `document`, `NativeSlotRegistry` e `NativeContracts53`: cataloghi 2.0, 2.1, 2.2, 2.3 normalizzati tutti al nuovo schema **2.4** mantenendo 16 eventi; catalogo dimostrativo 2.4 accettato con **20 eventi**. Distinguere questi test isolati dai test in browser non svolti. Il precedente risultato **45/45** resta valido: totale incrementale **50 verifiche superate (45 + 5)**, senza attribuire nuove prove al browser.

Le versioni ufficiali e il manifest restano invariati.

## Riscontro manuale dell'utente — 19 ottobre 2026

Dopo la consegna della coppia **Atlante v5.7 / Gioco v1.62.19**, l'utente ha risposto **«ok funziona»** alla proposta di verifica manuale (editor e catalogo dimostrativo, scelta regionale di risorse nel Gioco). Si registra un **riscontro manuale positivo dichiarato dall'utente**, senza attribuire specifici valori misurati o singoli sottotest non descritti esplicitamente.

**Portata della conferma:** non sono stati comunicati screenshot, misure di scorte prima/dopo per r1 e altri insediamenti, né conferme separate dell'esecuzione del test F5, dell'importazione di cataloghi storici reali o di casi limite con cibo protetto. Tali prove non possono essere considerate esaustivamente documentate sulla sola base del riscontro sintetico. Restano validi i **50 test automatici isolati** documentati sopra e i limiti dei test browser non automatizzati.

**Nessuna promozione richiesta:** la coppia v5.7/v1.62.19 resta **CANDIDATA**. Gioco v1.61 e Atlante v3.1 restano ufficiali; `STATO_PROGETTO.md`, `MANIFEST.json` e i file ufficiali non sono modificati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_7_Regionale_Riserve_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_7_Regionale_Riserve_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_19_Regionale_Riserve_Atlante_v5_7_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_19_Regionale_Riserve_Atlante_v5_7_CANDIDATO.html)
