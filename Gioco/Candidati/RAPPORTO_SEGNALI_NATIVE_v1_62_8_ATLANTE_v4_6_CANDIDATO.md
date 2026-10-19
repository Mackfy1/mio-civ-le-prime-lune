# Mio Civ — Segnali nativi nel Catalogo Unificato · Atlante v4.6 / Gioco v1.62.8 — CANDIDATO

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune` ramo `main`. **Stato:** CANDIDATO, NON ufficiale. **Ufficiali invariati:** Gioco v1.61 e Atlante v3.1, come specificato da `MANIFEST.json`.

## Evidenza e origine

L'utente ha confermato **5/5 test manuali superati per Atlante v4.5 / Gioco v1.62.7**. Questa conferma è uno stato di collaudo della coppia precedente e **non** dimostra il funzionamento della nuova candidata in browser.

Prima di intervenire, controllati:
- `Documentazione/STATO_PROGETTO.md`, blob `6a70f9ef17fa35303091b69303265b4f08e19397`;
- `Documentazione/ISTRUZIONI_IA.md`, blob `96f1a122cf365bc8ce5d4be46f0fbe0e129f65e2`;
- `Documentazione/ARCHITETTURA.md`, blob `0d4eb6e706d84ad2ec34fb3768045d3707058a2a`;
- `MANIFEST.json`, blob `3e8671a23a7f9a073b8965112e2de49f74f3d180`.

**Base immutata prima dell'intervento:**
- Atlante v4.5 `Atlante/Candidati/MioCiv_Atlante_v4_5_Cronache_Native_CANDIDATO.html` — Git blob `aa3fb3fe7256264ed6e6bf7aad56a20e272b662c`;
- Gioco v1.62.7 `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_7_Cronache_Native_Atlante_v4_5_CANDIDATO.html` — Git blob `f6bc74849569a725ac1fd040e6b188865e082bf0`;
- Catalogo v4.5 `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_5_CRONACHE_NATIVE_CANDIDATO.json` — Git blob `e72e24dae034fe403ffa8207974c6f3604ede739`.

**Nuovi artefatti candidati completi, presenti su GitHub:**
- Atlante v4.6 `Atlante/Candidati/MioCiv_Atlante_v4_6_Segnali_Nativi_CANDIDATO.html` — Git blob `f9777690ffe7e8e57a7d6ab3ffb20ca3c6f38ad5`;
- Gioco v1.62.8 `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_8_Segnali_Nativi_Atlante_v4_6_CANDIDATO.html` — Git blob `cbf1a83206a28252668459e88a917225c1d28711`;
- Catalogo unico v4.6 `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_6_SEGNALI_NATIVE_CANDIDATO.json` — Git blob `aeaa89bc3a187c45444f0c9b0094778641c680bc`;
- Nuovi inventari `Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_6_CANDIDATO.md` e `.json`.

## Scelta del gruppo e codice letto

Il registro `NativeSlotRegistry` comprende 43 ID: 20 con almeno una scelta e 23 voci senza scelte. Dopo il collaudo v4.5, due **segnali nativi non decisionali** sono migrati esclusivamente come `native-presentation` nel catalogo:

1. **`rimedi-insufficienti`** — titolo nativo `Rimedi insufficienti per i feriti`. Proprietario: `CommunitySignals.health()` e `CommunitySignals.current()`. Il motore verifica feriti nei campi e insufficienza delle piante medicinali rispetto al fabbisogno; assegna `kind='population'`, `severity='critical'` quando le cure sono insufficienti. Il catalogo non decide quanti feriti, medicinali o cure esistono.
2. **`morale-fragile`** — titolo nativo `Lo spirito della comunità è fragile`. Proprietario: `CommunitySignals.morale()` e `CommunitySignals.current()`. Il motore crea il segnale con `S.morale < 43`, e assegna gravità `critical` quando `S.morale < 30`. Il catalogo non modifica il morale reale e non crea controversie immaginarie.

Contratti JSON: `mode='native-presentation'`, `kind='signal'`, `runtime` e `activation.key` originali, `activation.engine='CommunitySignals.current'`, `resolution={mode:'none',engine:''}`, scelte e varianti vuote, titolo/testo default `{{originale}}`.

## Modifiche limitate

- **Atlante:** inseriti due record nel documento canonico v4.6, modificabili nell'interfaccia già esistente. Aggiornate le etichette visibili della versione; ID tecnici, dati storici e pannelli di compatibilità rimangono intatti.
- **Gioco:** aggiunta `UnifiedEvents.bulletin(original,patched)` per sostituire solo `title` e `text` di segnali nativi riconosciuti. Si usa `original.title` per ricondurre il segnale all'ID stabile anche se `NativeSlots.bulletin()` ne ha già personalizzato il titolo. Nessuna sostituzione di `kind`, `severity`, `region` o di altri campi.
- **CommunitySignals.current():** modificata **una sola riga**: da `items.map(item=>NativeSlots.bulletin(item))` a `items.map(item=>UnifiedEvents.bulletin(item,NativeSlots.bulletin(item)))`. Il calcolo di `food()`, `health()`, `morale()`, `expedition()`, `HuntingWatch.current()` e `SeasonalPlanning.signal()` resta invariato.
- **Validatore condiviso:** accetta una baseline di 9 contratti nativi, con gli stessi 5 ID storici obbligatori. I 2 segnali sono contratti opzionali nel JSON importato precedente: un catalogo v4.5 con 7 native e un registry viene completato con i due record predefiniti, senza cancellare personalizzazioni o nuove definizioni. Il limite resta 95 nuovi eventi di registro.
- **Salvataggi:** `S.unifiedCatalog` è l'unico catalogo attivo; `S.eventLab.ledger` resta indipendente dalle definizioni e non viene ripristinato durante import. `UnifiedEventDispatcher` e `EventLab` conservano le stesse logiche.

## Precedenza narrativa conservativa

Ordine: il motore crea il segnale → `NativeSlots.bulletin` applica testo/titolo legacy e il wrapper `situazioni-correnti-v1-41` → `UnifiedEvents.bulletin` applica eventuale personalizzazione esplicita del catalogo. Il titolo originale è usato per scegliere l'ID; se il catalogo conserva il default `{{originale}}`, lascia intatto ciò che ha già restituito `NativeSlots`. Esempio: un vecchio titolo personalizzato tramite `morale-fragile/title` continua a comparire, mentre un titolo esplicitamente riscritto nel nuovo Atlante ha precedenza. Tutte le descrizioni dinamiche rimangono intatte se il catalogo usa il default.

**Importante:** i testi dei segnali vengono calcolati ogni volta che `CommunitySignals.current()` viene letto dall'interfaccia. La modifica non ripercorre la cronaca storica e non altera il motore.

## Prove realmente eseguite

**14/14 test isolati V8 PASS** con `NativeSlots`, `UnifiedEvents` e `CommunitySignals` reali, dipendenze di simulazione sostituite da stub controllati. Coprono: presenza/assenza del segnale solo secondo la condizione nativa, gravità e campi invariati, testo del morale con dettagli alimentari, allarme medicinale con dati regionali dinamici, assenza di allarme medico quando le cure bastano, vecchi titoli e descrizioni `NativeSlots`, wrapper `situazioni-correnti-v1-41`, cambiamenti intenzionali del catalogo, nessuna mutazione di stato da semplice presentazione, conversione vecchio JSON v4.5, blocco di contratti manipolati e preservazione dei 7 precedenti record.

**Controlli statici dopo lettura dei file GitHub:** 18 verifiche superate su 19 inizialmente tentate; la verifica fallita pretendeva uguaglianza byte-per-byte di **tutto** l'oggetto `EventLab`, ma nella candidata erano state cambiate esclusivamente **due etichette visibili di versione**. Un confronto successivo ha dimostrato che, tolte soltanto quelle sostituzioni editoriali, il blocco `EventLab` è identico. Sono stati inoltre verificati: `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `SocialEngine`, `PredatorIncidentEngine`, `FaunaEngine`, `WorldGen`, `UnifiedEventDispatcher`, `tick`, `baseState`, `normalizeSave`, `save` byte-identici. Tutti gli script JavaScript (5 Atlante e 1 Gioco) superano il parsing.

**Non eseguiti:** avvio browser della nuova coppia, download e import file tramite interfaccia, creazione naturale delle due condizioni in una partita completa, verifica di più campi e più spedizioni contemporanee, regressione integrale dei sistemi di gioco, uso in più schede concorrenti. I test con stub non equivalgono a una prova manuale o end-to-end.

## Test manuali consigliati per l'utente

1. Aprire Atlante v4.6 → **Catalogo eventi unificato v4.6**: devono essere presenti le voci `Rimedi insufficienti per i feriti` e `Lo spirito della comunità è fragile` con campi Titolo/Narrazione.
2. Cambiare il titolo del segnale morale in **«Spirito da sostenere»** e il suo testo in **«Alba {{giorno}}: {{originale}}»**, poi esportare il catalogo. Verificare che lo schema sia `miociv-unified-events/2.0` e contenga **10 eventi** (9 nativi + 1 registry).
3. Gioco v1.62.8 → nuova partita → Impostazioni → **Gestisci catalogo unico eventi** → Importa JSON. Il pannello deve riportare **9 nativi / 1 nuovo**.
4. Quando il morale **è inferiore a 43**, aprire la vista dove compaiono le condizioni della comunità. Il titolo personalizzato e il testo con alba corrente devono essere presenti; se il morale è pari/superiore a 43, l'avviso specifico non deve esserci. Non occorre attivare gli eventi registry.
5. Per il segnale sanitario, usare una partita/prova in cui ci siano feriti e medicinali insufficienti. Verificare che il segnale `Rimedi insufficienti per i feriti` mostri dettagli reali, senza modificare il numero dei feriti o le scorte.
6. Confrontare una prova senza testo personalizzato e una con nuovo titolo; verificare che segnalazioni estranee (`Persone in convalescenza`, caccia, scorte, spedizioni) restino inalterate.
7. Reimportare il catalogo v4.5 della coppia precedente; l'import deve integrare **automaticamente le due definizioni nuove**, senza cambiare l'evento del consiglio già risolto nel ledger.

## Rischi e rollback

- I segnali possono essere difficili da riprodurre manualmente in una partita sana. Evitare di inventare eventi o modificare risorse soltanto per produrli; usare situazioni reali già verificabili e salvare backup prima delle prove.
- I vecchi editor/pannelli compatibili (`NativeSlots`, laboratorio e vecchio editor V4) restano nel file per continuità: **non sono una seconda fonte canonica delle definizioni v2**, ma la loro presenza può confondere. Non eliminarli in questa piccola migrazione; un riordino UI separato è auspicabile.
- Se in futuro si amplia l'editor verso varianti dinamiche di segnali, non convertirle in azioni eseguibili o nel registro `EventLab` senza revisione specifica.
- Eventi nativi presenti nel catalogo: **9/43**; da migrare: **34**. Non migrare tutti simultaneamente.
- **Rollback:** utilizzare la precedente coppia Atlante v4.5 / Gioco v1.62.7 e il catalogo v4.5 (file candidati conservati). Gli ufficiali v1.61/v3.1 non sono stati toccati.

**Promozione ufficiale:** non richiesta e non effettuata.
