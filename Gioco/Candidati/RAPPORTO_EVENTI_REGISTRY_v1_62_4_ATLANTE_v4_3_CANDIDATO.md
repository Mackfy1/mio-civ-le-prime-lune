# Mio Civ — Eventi laboratorio realmente eseguibili · Atlante v4.3 / Gioco v1.62.4 — CANDIDATO

**Data:** 19 ottobre 2026 · **Repository:** `Mackfy1/mio-civ-le-prime-lune` · ramo `main`. **Non ufficiale**.
**Ufficiali invariati:** Gioco v1.61, Atlante v3.1, MANIFEST, STATO_PROGETTO.

## Origini obbligatorie controllate

- `Documentazione/STATO_PROGETTO.md`
- `Documentazione/ISTRUZIONI_IA.md`
- `Documentazione/ARCHITETTURA.md`
- `MANIFEST.json`
- Rapporti candidati `RAPPORTO_DISPATCHER_UNICO_v1_62_2_CANDIDATO.md`, `RAPPORTO_LABORATORIO_EVENTI_v4_2_CANDIDATO.md`.

**Base integrale specifica del gioco**: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_3_Laboratorio_Atlante_v4_2_CANDIDATO.html`, Git blob `e9633325504047a947c9e551acbe4d4e03ea5ac6`.
**Base integrale dell'Atlante**: `Atlante/Candidati/MioCiv_Atlante_v4_2_Laboratorio_Eventi_CANDIDATO.html`, Git blob `3ca6073e5419baffeb1844c02d1d770417e5afef`.

Riscontro manuale precedente (utente, screenshot): laboratorio v4.2 con alba 14, condizione alba ≥ 10 e popolazione ≥ 20 correttamente valutate; visualizzazione della conseguenza **simulata**, che non prova ancora alcun effetto in partita. Correzione di formato numerico ora mostra due decimali.

## Nuove candidate complete

- `Atlante/Candidati/MioCiv_Atlante_v4_3_Laboratorio_Eventi_Eseguibili_CANDIDATO.html`, blob Git `3ab643edf3d6703c27bc235cc8571c5e46303f98`.
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_4_Registro_Eventi_Atlante_v4_3_CANDIDATO.html`, blob Git `cf718c4d4ea8f62b458efbd8899c628fb6952222`.
- `Atlante/Unificati/MioCiv_Laboratorio_Eventi_v4_3_Eseguibili_CANDIDATO.json`, blob Git `4fee04838e374eaeefc9a0df615b392101ba2908`.

## Funzioni e modifiche

1. **Schema v0.2:** `miociv-event-lab/0.2`, `mode='registry-ready'`; il vecchio `miociv-event-lab/0.1` / `preview-only` rimane importabile ma **non attivabile**. L'Atlante v4.3 recupera le bozze locali v4.2 (se presenti) e le esporta esplicitamente nel nuovo formato. La validazione tipizzata resta identica nei due HTML.
2. **Attivazione intenzionale**: importare un JSON non attiva automaticamente eventi. In Impostazioni → Laboratorio → «Attiva eventi del laboratorio in partita» conferma il passaggio; il comando è reversibile per le **nuove** attivazioni.
3. **Stato nel salvataggio partita**: `S.eventLab={pack,enabled,ledger}`, inizializzato in `baseState()` e normalizzato in `normalizeSave()`; il catalogo importato è congelato nella partita per non cambiare retroattivamente durante una decisione obbligatoria. La chiave partita resta `miociv-v162-unified-pilot-local`; gli ufficiali non sono letti né sovrascritti.
4. **Attivazione una sola volta**: `EventLab.evaluateNow()` dopo `SocialEngine.tick()` e `EventAdapter.evaluateNow()`, senza interferire con eventi pendenti. Richiede tutte le condizioni; vieta ID collidenti con eventi nativi o pacchetti; registra `status='pending'` e occorrenza `registry:<eventId>:1`, salvataggio simultaneo di pending e ledger; un record esistente vieta riattivazione.
5. **Presentazione**: `pendingEventData()` gestisce `kind='registry-lab'` via `EventLab.event()`; conserva testo e scelte del JSON. `modalEvent()` indica che è una decisione di laboratorio.
6. **Dispatcher unico**: `UnifiedEventDispatcher.handlers['registry-lab']` delega a `EventLab.commit()`; il normale `resolveEvent()` riconosce `outcome.committed` ed esce senza passare di nuovo per le risoluzioni native o duplicare la cronaca.
7. **Commit atomico per singola chiave**: `EventLab.commit()` prepara su clone JSON dello stato i `morale.delta` (-5…+5) e `chronicle.add` e segna la scelta, l'esito `ledger.status='done'` e `pending=null`. Usa **una** `localStorage.setItem` per scrivere lo stato completo; soltanto dopo successo adotta il clone in memoria. Se la scrittura fallisce, lo stato e gli effetti in memoria restano invariati e la decisione pendente è ripetibile.
8. **Morale**: la variazione aggiorna `S.morale`; il successivo `CivEngine.syncGlobalMorale()` del motore v1.61 la integra sulle comunità attive. La formattazione nell'Atlante e nel gestore usa due decimali in italiano. `CivEngine` non è stato riscritto.

**Compatibilità:** `UnifiedEvents` 1.1 per i 5 eventi originari resta intatto. `EventAdapter`, `NativeSlots`, `NativeNarratives`, nutrizione/coorti, cibo, socialità, predatori, spedizioni e il ciclo economico restano sugli stessi percorsi nativi. Nessun nuovo tipo di operazione è disponibile oltre alle due whitelist del laboratorio. Lo schema laboratorio è ancora separato dallo schema unificato 1.1 (passaggio transitorio, da convergere in uno schema successivo).

## Test realmente eseguiti

- Parsing JavaScript dei 1 script del gioco e 4 script dell'Atlante: PASS.
- Validator 0.2 in entrambi gli HTML identico (confronto estratto fino alla parentesi di chiusura del registro). Pacchetto 0.2 accettato; 0.1 legacy resta preview-only; modalità incoerenti e op sconosciute rifiutate.
- Unit test isolati su `EventLab` reale con `S`, localStorage simulato e handler stub: import non abilita, toggle abilita, evento eleggibile (alba 14) crea pending, commit modifica una sola volta 52,810744…→54,810744…, crea cronaca e ledger done; evento non ricompare dopo caricamento del JSON salvato; condizioni non soddisfatte non attivano; salvataggio del catalogo fallito lascia lo stato precedente. **14/14 pass** nel gruppo.
- Test dell'effettivo `resolveEvent()` insieme al dispatcher e `EventLab`, con stubs per gli altri moduli: commit unico, reload senza riattivazione, mancato salvataggio senza mutazioni in memoria, decisione pendente ripristinata e risolta una volta. **4/4 pass**.
- Verifiche statiche di regressione: `SocialEngine`, `PredatorIncidentEngine`, `NutritionCohorts`, `FoodDistributionEngine`, spedizioni e interprete unificato 1.1 immutati nel campione; ciclo `tick` modificato soltanto aggiungendo `EventLab.evaluateNow()`. Il precedente test di confronto stringhe tra validatori aveva erroneamente incluso il commento tra i moduli; ristretto all'intero oggetto `EventLabRules`, risultato **identico**.

**Test mancanti:** browser completo della nuova coppia, download/upload reale del JSON, prova in partita di soglie e morale effettivo al giorno dopo, cronaca e ricarica manuale, prova di quota storage piena nel browser, prove di lunga durata e combinazioni con altri eventi. Non promuovere a ufficiale per i test isolati.

## Limiti da affrontare prima dell'ufficialità

- Il commit su **un unico valore localStorage** protegge il normale riavvio di una singola scheda, ma non è una transazione atomica fra tab concorrenti, non offre protezione da crash di sistema/file system e non include verifiche di versione tipo compare-and-swap. Evitare due finestre della stessa partita contemporaneamente.
- Il ledger registra **una occorrenza per ID per partita**; modificare e reimportare un ID già completato non lo riattiva (intenzionale). Creare nuova partita oppure nuovi ID per ulteriori eventi.
- La variazione globale del morale viene risincronizzata con i campi abitati all'alba successiva, secondo il motore nativo; non equivale a modificarli direttamente uno per uno al momento della scelta.
- Le attivazioni non sono istantanee al comando di importazione: sono valutate alla **prossima alba**, dopo gli altri eventi e solo in assenza di obblighi pendenti.
- Mancano editor per molti tipi di condizione, conseguenze avanzate, collegamenti, esiti alternativi ed editor di varianti; roadmap successiva deve convergere verso un catalogo unificato e non lasciare due formati permanenti.

## Test manuale consigliato

1. Apri Atlante v4.3 → «Laboratorio v4.3», modifica un testo. Imposta `day.gte=10`, e verifica che la popolazione necessaria sia disponibile. Esporta `MioCiv_Laboratorio_Eventi_v4_3_CANDIDATO.json`.
2. Apri Gioco v1.62.4 → Impostazioni → Laboratorio → Importa JSON (nuovo 0.2), quindi premi «Attiva eventi del laboratorio in partita». Chiudi il pannello.
3. Avanza di una alba (o più se non ancora raggiunta la soglia), lasciando completare prima eventuali scelte native. L'evento «Il consiglio presso il fuoco» deve aprirsi come decisione obbligatoria.
4. Annota il morale immediatamente prima; scegli «Ascoltare»; morale atteso = morale iniziale +2 (con clamp 100), una riga di scelta e una cronaca; non un secondo effetto dopo il refresh.
5. Ricarica la stessa partita nella stessa scheda/profilo browser: l'evento non deve ricomparire e il ledger deve essere conservato.
6. Se il JSON precedente 0.1 viene importato, il gioco deve lasciare disabilitata l'attivazione.

**Rollback**: usare Atlante v4.2 e Gioco v1.62.3 precedenti; non serve recuperare versioni ufficiali, mai modificate.

## Riscontro manuale successivo — 19 ottobre 2026

L'utente ha confermato **«ok funziona»** dopo le istruzioni per il test pratico con Atlante v4.3 e Gioco v1.62.4. Si registra quindi **esito manuale positivo riferito dall'utente sul percorso proposto** (importazione/attivazione di un nuovo evento di laboratorio e relativo utilizzo nel gioco, secondo la prova richiesta).

**Limite di evidenza:** il riscontro è sintetico, senza numeri prima/dopo né dettagli individuali sui passaggi. Non attribuire automaticamente una misura autonoma del +2 sul morale, una prova indipendente del ledger dopo refresh, né copertura dei casi d'errore in browser. Tali dettagli rimangono da documentare con una prova specifica prima della promozione. Nessun file ufficiale è stato modificato o approvato.

**Passo architetturale consigliato:** progettare uno schema unificato versionato con definizioni native e registry nello stesso catalogo; consolidare le validazioni e gli ID stabili. Non duplicare l'esecuzione delle decisioni e mantenere un solo dispatcher.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_2_Laboratorio_Eventi_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_2_Laboratorio_Eventi_CANDIDATO.html)
- [MioCiv_Atlante_v4_3_Laboratorio_Eventi_Eseguibili_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_3_Laboratorio_Eventi_Eseguibili_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_3_Laboratorio_Atlante_v4_2_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_3_Laboratorio_Atlante_v4_2_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_4_Registro_Eventi_Atlante_v4_3_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_4_Registro_Eventi_Atlante_v4_3_CANDIDATO.html)
