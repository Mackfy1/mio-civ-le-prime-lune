# Mio Civ — Atlante v5.20: consolidamento flow chart ed editor
**Data:** 19 ottobre 2026  
**Stato:** CANDIDATO NON APPROVATO — non certificato nel browser.

## 1. Provenienza verificata
- Repository: `Mackfy1/mio-civ-le-prime-lune`, branch `main`.
- Sorgente immutata: `Atlante/Candidati/MioCiv_Atlante_v5_19_FlowChart_Editor_Integrato_CANDIDATO.html`, blob `92a8d064eaff5e355acd97d756b6ae2f38880ce4`.
- Nuova candidata: `Atlante/Candidati/MioCiv_Atlante_v5_20_FlowChart_Editor_Consolidato_CANDIDATO.html`, blob `80d710ab0675e0bf7854379e187956ebd7278ae1`.
- Gioco di controllo, **non modificato**: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html`, blob `089f071b4c4f3cae9b6a8df89054afdced6dc9c6`.
- Letti: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json` e rapporto v5.19.
- Ufficiali invariati: **Gioco v1.61, Atlante v3.1**; non modificati `STATO_PROGETTO.md`, `MANIFEST.json` e i file ufficiali.

## 2. Problemi accertati nella sorgente v5.19
**A. Riposizionamento indesiderato della camera del grafo.** Il metodo `AtlasBridge519.onCatalogChanged()` chiamava sempre `renderGraph()` e pianificava `fitGraph()`: operazioni sull'editor, inclusa la selezione di un elemento di catalogo, ricalcolavano pan e zoom. L'inizializzazione pianificava inoltre un fit che poteva prevalere sul focus iniziale `prima-voce`. `close()` e `maximize()` aggiungevano altri ricalcoli. Questi sono comportamenti direttamente ricavabili dai controller; **l'effetto visivo nel browser reale resta da collaudare**.

**B. Doppio percorso editoriale nell'inspector storico.** La v5.19 conservava i comandi `Modifica`, `Duplica` e `Nuovo` del vecchio editor insieme al pulsante per l'editor unificato. La distinzione fra schede documentali e contratti nativi autorizzati rischiava di risultare confusa.

**C. Corsia registry scomoda da raggiungere.** Era inclusa nel grafo a partire da quota Y=2180, sotto i nodi storici (Y max=1980), ma non esisteva un comando di navigazione diretta.

## 3. Correzioni v5.20
1. `AtlasBridge519.onCatalogChanged()` ridisegna il grafo **senza** adattamento automatico della camera.
2. `open()`, `close()` e `maximize()` usano ora `relayout(change)` per conservare il **centro in coordinate del mondo** quando la larghezza della mappa cambia (editor affiancato, espanso, chiuso); nessun ricalcolo automatico tramite `fitGraph()`. Il pulsante di centratura originale resta disponibile.
3. Nuovo pulsante della mappa **✦ Vai ai nuovi eventi** (`focusRegistry520`) e metodo `focusRegistry()`: porta al primo nodo registry. I nuovi eventi rimangono privi di archi inventati.
4. Il vecchio inspector apre la **lettura**, non un secondo editor. La selezione azzera `editing`; `renderInspector` riapplica il ponte anche ai successivi ridisegni della scheda; l'inspector storico nasconde `Modifica`, `Duplica`, `Nuovo`, e `fsEdit` non è accessibile. Le schede native collegate usano **Modifica nel catalogo**. Le tre ulteriormente autorizzate richiedono ancora **Collega scheda nativa**. Le altre 25 restano documentali.
5. Nuova persistenza `miociv-atlante-catalogo-v520`, con lettura conservativa delle chiavi v519, v518, v517 e precedenti. Nessuna chiave vecchia viene cancellata.
6. Aggiornate etichette versione, nome dell'esportazione e testo del ripristino alla v5.20.

**Parti JavaScript modificate:** script storico di interfaccia / inspector (`selectEvent` e `renderInspector` collegati all'editor storico); controller dell'editor unificato (`AtlasBridge519`, inizializzazione `focusRegistry520`, chiave, dialoghi e nome export). Gli script originari di `renderGraph`, `fitGraph` e i dati degli eventi sono rimasti immutati.

## 4. Integrità e test realmente eseguiti
- **PASS — parsing statico V8:** tutti i 9 blocchi script HTML (JavaScript tramite `new Function`, JSON tramite `JSON.parse`).
- **PASS — struttura HTML:** 124 ID senza duplicati; pulsante nuovo con ID unico.
- **PASS — JSON invariati:** `atlasData` e `unifiedCatalogData` byte per byte rispetto alla v5.19; 43 schede, 26 collegamenti, 16 eventi del catalogo, di cui 1 registry; schema `miociv-unified-events/3.4`.
- **PASS — confronto statico col Gioco v1.62.29:** il `unifiedCatalogData` incorporato nell'Atlante v5.20 è identico al `unifiedCatalogData` predefinito della candidata Gioco v1.62.29 (non prova il funzionamento dell'importazione).
- **PASS — perimetro del diff degli script:** solo script JS n. 2 e n. 8 modificati (indici zero-based), nessun blocco JSON riscritto.
- **PASS — runtime V8 isolato con oggetti DOM simulati:** `onCatalogChanged()` ridisegna senza chiamare `fitGraph()`; `focusRegistry()` trova `laboratorio-fuoco` e aggiorna la trasformazione; `relayout()` conserva il centro in apertura, chiusura, espansione e ritorno all'affiancamento in un mock di larghezze 1000/500/0 px; test aggiuntivo PASS: chiusura dell'editor da una vista diversa dalla mappa con ricostruzione dello stato di trasformazione, senza perdere punto centrale e livello di zoom.
- **PASS — runtime V8 isolato con DOM simulato:** classificazione di 15 schede native collegate, 3 nativamente autorizzate ma non collegate (`sped-isolamento`, `predatore-campo`, `predatore-raccolta`), 25 documentali; il pulsante collegato apre il percorso di catalogo, la scheda documentale non ottiene pulsante, una scheda autorizzata apre il percorso per collegamento esplicito. I tre comandi legacy sono rimossi dall'inspector simulato.
- **PASS — pubblicazione GitHub:** nuova candidata riletta dal repository tramite blob.

**NON eseguiti:** apertura in un browser reale; prova DOM e CSS end-to-end; zoom/drag effettivi con mouse; filtri con dati utente, multitouch/mobile; importazione/esportazione fisica del JSON; migrazione con salvataggi reali v519/v518/v517; inserimento di nuove decisioni in una partita; evento nativo nel Gioco; effetti e persistenza della decisione dopo **F5**; multi-tab; prestazioni con molti eventi. Non eseguiti GitHub Actions da 100 e 360 albe.

## 5. Compatibilità e rischi
- **Gioco:** nessuna modifica al Gioco; catalogo iniziale identico a quello della sua candidata v1.62.29. Compatibilità strutturale sì, comportamento end-to-end ancora da provare.
- **Meccaniche:** nessun motore originale del gioco alterato. `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `SocialEngine`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `FaunaEngine`, `HuntingWatch`, `PredatorIncidentEngine`, `RouteEngine`, `ExperienceEngine` ed `EventLab` rimangono nel Gioco non modificato. Presenza del codice ≠ collaudo delle meccaniche.
- **Persistenza:** v520 legge v519 senza cancellarla; tornando alla v519, però, il vecchio codice non leggerà automaticamente i nuovi salvataggi v520. Prima di un rollback esportare il JSON aggiornato.
- **Cambio di interfaccia intenzionale, da approvare:** il vecchio editor delle schede storiche è stato reso non accessibile dalla normale UI; per le 25 documentali resta solo la consultazione, fino a un futuro contratto autorizzato. Nessun dato editoriale preesistente viene eliminato.
- **Navigazione:** la mappa rimane interattiva mentre l'editor è affiancato su schermi sufficientemente larghi; su viewport stretti il CSS passa alla modalità a tutto schermo. La resa reale richiede verifica.
- Il nuovo pulsante porta al **primo** evento registry, non costituisce ancora un navigatore per scegliere tra molti nuovi eventi; il grafo continua a mostrare tutti i nodi registry.

## 6. Collaudo manuale richiesto prima della promozione
1. Aprire la v5.20: verificare mappa iniziale, tutti i nodi storici, archi, zoom, trascinamento, centratura, filtri, cronologia, archivio, meccaniche e parametri.
2. Selezionare `prima-voce`, aprire `Modifica nel catalogo`, cambiare testo, verificare selezione/filtri e camera durante apertura, fullscreen, affiancamento e chiusura.
3. Selezionare `tutorial-lavoro`: resta solo documentale; nessuna operazione nativa arbitraria. Selezionare `sped-isolamento`: richiede collegamento esplicito.
4. Premere ✦, verificare `laboratorio-fuoco` nella corsia registry; creare un evento nuovo, salvare, modificare titolo, controllare aggiornamento del nodo senza nuovi archi.
5. Esportare JSON schema 3.4, importarlo nell'Atlante e quindi nel Gioco v1.62.29; attivare una scelta reale, verificare effetti e persistenza dopo F5, controllare l'assenza di conseguenze duplicate.
6. Ripetere importazioni reali con profili v5.19 e v5.18 esportati e conservati.

## 7. Rollback
Tornare all'HTML v5.19 (blob `92a8d064eaff5e355acd97d756b6ae2f38880ce4`) o alla v5.17 del repository senza toccare il Gioco v1.62.29. Prima esportare il catalogo corrente dalla v5.20; i dati sotto la chiave locale v520 non saranno letti automaticamente da una versione più vecchia. Nessun file ufficiale è stato sovrascritto.

**Decisione richiesta:** approvare o correggere il comportamento del pannello, la consultazione delle schede documentali e l'accesso alla corsia registry dopo collaudo manuale. Non promuovere prima di queste verifiche.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_19_FlowChart_Editor_Integrato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_19_FlowChart_Editor_Integrato_CANDIDATO.html)
- [MioCiv_Atlante_v5_20_FlowChart_Editor_Consolidato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_20_FlowChart_Editor_Consolidato_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html)
