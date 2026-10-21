# Rapporto candidato — Atlante Studio, nuova interfaccia indipendente
_Data: 21 ottobre 2026 · Branch: `feat/atlante-studio-ui-20261021` · PR: #18 (draft) · Base: `feat/registro-universale-collaudo-20261021` / PR #17_

## Fonti consultate
- `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `Documentazione/STATO_PROGETTO.md`, `MANIFEST.json`.
- `Modularizzazione/README.md`; configurazioni, sorgenti Atlante, registro condiviso e prove PR #17.
- Motori e contratti preservati: `UnifiedCatalogRules44` (`miociv-unified-events/3.5`), `UnifiedConditionBridge511`, `EventSchedule59`, `UnifiedSocialContract512`, `UnifiedHealthContract513`, `UnifiedWorkContract514`, `UnifiedFaunaContract515`, `EventAdapter`, `EventLab`, registri nativi e salvataggi esistenti.

## Architettura implementata
**Vista:** `Modularizzazione/src/atlante/js/14-studio-eventi.js` e `src/atlante/css/studio-06.css`. Nuova app full-page con struttura radicalmente distinta dal vecchio `catalog44Dialog`: rail Edit/Mappa/Archivio/Registro, biblioteca filtrabile, workspace con tab Identità, Attivazione, Destinatari, Scelte, Collegamenti, Verifica. Il vecchio editor resta nel bundle per compatibilità ma non viene visualizzato dopo bootstrap riuscito dello Studio. Se manca il ponte, il vecchio percorso non viene nascosto.

**Backend riutilizzato:** `AtlasCatalogAPI` esposta all'interno della closure `12-validatore-catalogo.js`; unico catalogo e unica chiave `miociv-atlante-catalogo-v529`. `apply` valida PRIMA di persistere con `UnifiedCatalogRules44.clean`, notifica la mappa e rifiuta un oggetto invalido. `AtlasStudioContracts` espone i riferimenti agli stessi costruttori/validatori preesistenti (nessuna loro replica).

**Serializzazione:** schema esistente `miociv-unified-events/3.5`; non aggiunti nuovi campi incomprensibili al Gioco. Eventi nativi `native-presentation` separati da nuovi `registry`; archivio delle 43 schede storico/documentali non promosso implicitamente a codice eseguibile.

**Condizioni ed effetti:** lettori organizzati in categorie leggibili; confronto numerico/enum/bool/testo, ambito globale o campo dove supportato, probabilità, ricorrenza, massimi. Prerequisiti `civ.evento_completato` e `ID#scelta`, con controllo cicli sul backend. Scelte con requisiti e fino a quattro effetti per scelta, operazioni enumerate dal registro condiviso e parametri costruiti dai contratti. Operazioni reali applicate dal solo Gioco, nessun secondo esecutore nella UI.

## Test effettivamente eseguiti
Workflow di PR #18 `Mio Civ - Atlante Studio UI autonoma`, run [39565712365](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39565712365), **success**:
1. `python3 Modularizzazione/tools/build.py --allow-changes` → PASS gioco (invariato), PASS Atlante nuovo; due HTML offline.
2. `node --check .../14-studio-eventi.js`, `test_static.mjs`, build --check con --allow-changes → PASS. Parsing 5 script Atlas e 5 JSON; registro 125 lettori / 22 operazioni coincidente nel Gioco e nell'Atlante.
3. `test_studio.mjs` → PASS nel browser Chromium: nuova UI (vecchio pannello nascosto), 2 eventi creati tramite veri controlli, narrazione, soglia `regione.cibo_accessibile < 50`, requisiti scelta, azioni, catena scelta-specifica, mappa, salvataggio locale, validatore.
4. `test_studio_game.mjs` → **PASS**, workflow [39566156263](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39566156263): creazione di due eventi direttamente dai controlli del nuovo Studio, importazione del JSON validato nel Gioco, applicazione reale dei due effetti (−1 scorta alimentare, +1 morale), verifica della scelta disponibile, catena basata sulla risposta, controllo cicli, persistenza ledger e assenza di duplicazione dopo ricaricamento.
5. `test_editor.mjs` → PASS Chromium: crea eventi tramite vecchio percorso *ancora presente nel bundle per test legacy*, valida e importa JSON nel Gioco, applica consumo di cibo e modifica morale reali, conserva ledger e impedisce raddoppio dopo reload.
6. `test_readers.mjs` → PASS sui lettori reali, più `browser_probe.py` → PASS (smoke, salvataggi e aperture).
7. Gli HTML candidati sono stati caricati come artefatto Action e rigenerati sul solo ramo Studio in seguito a test verdi. `main` non modificato.

## Parti ancora mancanti — vietato dichiarare completamento
- **Categoria eseguibile** e **varianti narrative condizionali generali**: il modello 3.5 non le rappresenta. I 43 archiviati possiedono categorie *documentali*, non proprietà runtime per i nuovi eventi.
- **AND/OR semplice: IMPLEMENTATO NELLA CANDIDATA**: il Gioco interpreta `conditionMode: 'or'` e mantiene AND predefinito per cataloghi precedenti. **Alberi annidati** non implementati e differiti, non bloccanti per l'uso iniziale.
- **Destinatari supportati**: editabili nella scheda Destinatari per ciascuna azione con target / sex / band; nessun destinatario astratto non supportato.
- **Effetti differiti PARZIALMENTE IMPLEMENTATI**: morale.delta e stock.(food|wood|material|medicinal|forage).delta dopo 1–720 albe. Altri effetti non differibili.
- **Diagnostica su stato reale: PRIMA IMPLEMENTAZIONE**. Il Gioco calcola il rapporto con EventLabRules.preview, contratti specialistici e EventSchedule59 sul proprio S e lo esporta in JSON; l'Atlante lo importa in sola lettura. Non esiste ancora un canale live fra i due HTML né una simulazione eseguibile di tutte le 22 operazioni nella vista Atlante.
- **Cronache con scelte**: non supportate dallo schema; decisioni fino a 4 scelte. Rimozione dati nativi proibita.
- **Migrazioni esaustive di salvataggi reali storici, tutte le 11 scelte sociali e tutte le interazioni fra motori**: non certificate.

## Uso e rollback
Aprire `Modularizzazione/dist/MioCiv_Atlante_Modulare_CANDIDATO.html` della branch Studio, creare/validare/esportare il catalogo, importarlo in `Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html` e provare nel Gioco. Esportare le modifiche prima di cambiare browser, macchina o origine file. Per rollback usare i due HTML della branch base PR #17; non cancellare localStorage. Il nuovo Studio condivide la chiave del catalogo PR #17 e **non** esegue migrazioni distruttive. Non promuovere la PR senza collaudo funzionale esteso e approvazione.

## Obiettivo operativo del 22 ottobre 2026 — uso iniziale in ufficio
**Perimetro della candidata utilizzabile:** nuovo Studio; soli eventi programmabili nella biblioteca; 125 lettori e 22 operazioni documentati; creazione/modifica di eventi e scelte; condizioni AND/OR non annidate e famiglie specialistiche secondo contratto; prerequisiti e collegamenti; importazione/esportazione; esecuzione nel Gioco mediante il file HTML candidato aggiornato.

**Test automatici già verdi:** workflow [39571564962](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39571564962): Chromium nuova UI, editor→Gioco, reader, regressione, salvataggi. Il test editor comprende selezione OR e creazione di una condizione nutrizionale; il test motore confronta risultati AND/OR sullo stesso stato.

**Criteri di via libera operativo ancora richiesti:** aprire *entrambi* gli HTML dello stesso artefatto; creare e modificare un evento realistico; esportare JSON, importare nel Gioco, verificare attivazione/scelta/effetti, salvare e ricaricare; ripetere con almeno un evento di seguito; provare import di progetto preesistente e confermare che il lavoro locale non vada perso. Le prove automatiche già verdi non sostituiscono questo collaudo manuale di uso quotidiano.

**Fuori perimetro del primo uso:** OR annidati, conseguenze differite arbitrarie, target universali non dichiarati, varianti narrative generiche, simulatore integrato nello Studio, certificazione di tutti i salvataggi storici. NON estendere queste capacità senza supporto di schema e Gioco. Non modificare main / non promuovere automaticamente la candidata.

**Backup di lavoro:** esportare periodicamente il JSON dall'Atlante; non contare solo sul localStorage di un file HTML aperto da una cartella diversa. Conservare copia dello ZIP candidato e usare il Gioco incluso nello stesso pacchetto.

## Incremento 21 ottobre — Destinatari ed effetti differiti
- Scheda Destinatari: modificabili direttamente target, sesso e fascia di età se previsti dall'operazione. Le opzioni provengono dai contratti esistenti.
- Scelte: Differisci e Immediato su morale e scorte, ritardo da 1 a 720 albe; vecchi eventi restano immediati.
- Validazione schema: nuovi delayDays fuori range o su operazioni non certificate sono rifiutati tanto dall'Atlante quanto dal Gioco.
- EventLab.commit: le azioni differite entrano in S.eventLab.deferred, nel salvataggio atomico della decisione. Un identificatore univoco collega evento, occorrenza, scelta e posizione azione.
- EventLab.processDeferred: esegue ogni alba soltanto righe pending scadute; applica i motori esistenti, salva esito done o failed con lo stato nello stesso snapshot; dopo ricaricamento non duplica.
- normalizeSave: inizializza la coda nei salvataggi precedenti e conserva le voci concluse.
- Test Chromium: modifica destinatari; attiva/disattiva ritardo; validazione; commit vero -> scadenza -> effetto -> salvataggio -> ricaricamento -> nessuna duplicazione.
- Limitazioni: differiti non universali per tutte le 22 operazioni; contesto interamente reale ma tutte le interazioni specialistiche e salvataggi storici non certificati esaustivamente. Nessuna modifica su main.

## Banco di prova su partita reale (candidato)
- Nel Gioco, il gestore EventLab include il pulsante Esporta diagnosi reale per Atlante.
- Il report miociv-event-diagnostic/1.0 contiene alba, stato di attivazione del laboratorio, verifiche (valore osservato / soglia / esito), esito dei limiti di ricorrenza, disponibilità delle scelte e operazioni dichiarate per ciascun evento del catalogo presente nel salvataggio S.
- Nell'Atlante, Editor → Verifica → Carica diagnosi del Gioco importa il report e lo mostra per evento. Nessun import diretto dello stato completo S e nessuna modifica del salvataggio della partita.
- NON confondere l'anteprima dichiarativa degli effetti con una simulazione atomica delle variazioni di tutte le risorse. Il report è una fotografia della partita al momento dell'esportazione; rigenerarlo dopo cambi di stato o di catalogo.
- CI Studio Chromium con prova aggiuntiva sulla mancata mutazione di S e compatibilità E2E: run 39575332194, successo.

## Miglioramenti narrativa e mappa — 21 ottobre 2026
- Anteprima narrativa con testi completi e descrizioni delle scelte. Documentazione visibile dei segnaposto runtime supportati (giorno, regione, specie), senza promettere varianti condizionali non gestite dallo schema.
- Mappa programmabile: selezione sorgente/destinazione/scelta, creazione e rimozione dei prerequisiti reali civ.evento_completato, verifica di limiti (max 5), duplicati e cicli tramite validatore condiviso.
- Test browser: rimozione e ricreazione link dalla mappa, persistenza su catalogo, compatibilità editor→Gioco e smoke. Workflow 39576429458 verde.
- Limiti dichiarati: niente categorie runtime, varianti condizionali multiple o trascinamento fisico dei nodi; niente nuovi effetti per collegamenti visivi. Tutto resta candidato in PR #18; main non modificato.

## Collaudo finale candidato — 21 ottobre 2026
Revisione verificata: `2dd139b5b1c56e0f59e3f36447a6ee79a0ae516e`. **Build modulare** GitHub Actions [39576968975](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39576968975): success. **Collaudo browser** [39576968926](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39576968926): success alla seconda esecuzione. La prima esecuzione fallì per timeout del processo Chromium, non per fallimento delle asserzioni. Artefatto [12334522918](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39576968926/artifacts/12334522918) con entrambi gli HTML candidati (scadenza automatica 4 novembre).

**Verifiche verdi:** compilazione sorgenti, UI Studio, costruzione eventi, AND/OR, condizioni specialistiche e Registro, destinatari e differimenti circoscritti, mappa causale, importazione nel Gioco, attivazione e scelta, effetti sulle risorse, ledger senza raddoppio dopo ricaricamento, diagnosi non mutante, smoke e salvataggi. Nuova regressione: normalizeSave di vecchio stato senza coda differita, conservazione dei record già conclusi.

**Limite di certificazione:** non provati tutti i salvataggi storici reali e ogni combinazione di coorti/social/fauna/spedizioni; non presente simulazione completa dei 22 effetti nell'Atlante; non tutte le capacità universalmente differibili. Richiesto ancora collaudo manuale su salvataggio autentico e flusso editoriale completo in un browser dell'utilizzatore. La candidata **non è promossa a main**, non deve essere chiamata versione ufficiale definitiva. Prima dell'uso continuativo esportare un backup JSON dall'Atlante, salvare la partita separatamente e usare Gioco e Atlante dallo stesso pacchetto.
