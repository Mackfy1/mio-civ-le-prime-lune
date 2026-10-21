# Atlante Studio pulito e Gioco interoperabile — Candidata

**21 ottobre 2026.** Branch `feat/atlante-studio-senza-eventi-20261021`, PR #20, in bozza. Derivazione **diretta da `feat/atlante-studio-ui-20261021` / PR #18**, non dal vecchio Atlante della branch main e non dalla PR #19. `main` è intatto.

## Cosa viene conservato
- L'interfaccia a pagina intera `14-studio-eventi.js` con Editor, Mappa, Archivio, Cronologia e Registro, con schede Identità, Attivazione, Destinatari, Scelte, Collegamenti, Verifica.
- Il registro condiviso `registro-universale.json`, invariato rispetto alla PR #18: **125 parametri e 24 operazioni** dichiarate nella stessa forma per Gioco e Studio.
- Il Gioco sviluppato parallelamente allo Studio, con `EventLab`, verifiche di attivazione, scelte, conseguenze dirette, effetti differiti per le operazioni supportate, salvataggio atomico/ledger e report diagnostici.
- Motori e simulazione originali: coorti per età/sesso, lavoro, nutrizione/debito, distribuzione del cibo, salute, fauna, spedizioni, economia e socialità.

## Eventi rimossi
- `src/gioco/dati/unifiedCatalogData.json`, `src/atlante/dati/unifiedCatalogData.json`: **zero eventi** (prima contenevano rispettivamente 47 e 48 record, di cui 43 nativi in ciascuno).
- `src/atlante/dati/atlasData.json`: **zero eventi e zero collegamenti iniziali** (prima 43 e 26); conservati i parametri, l'elenco delle azioni e le meccaniche.
- `src/gioco/dati/unifiedEventsData.json`, `src/atlante/dati/unifiedV4Data.json`: **zero eventi pilota**.
- `src/gioco/dati/eventLabData.json`, `src/atlante/dati/eventLabData.json`: **zero bozze** dimostrative.
- `NativeSlotRegistry`, `NativeContracts53`, `NativeSlots`, `NativeNarratives` e `UnifiedEvents`: nessun catalogo nativo o adattatore testuale operativo; conservate soltanto le interfacce nominali di compatibilità e backup dei vecchi dati.
- L'archivio visuale dello Studio ora elenca soltanto gli eventi programmabili. Le diciture che promettevano ancora eventi nativi conservati sono state eliminate.

## Lavoro sui motori senza eventi narrativi obbligatori
- `SocialEngine`: non genera più le decisioni sociali storiche; conserva memorie, stato e audit.
- `StockEngine`: rende le politiche disponibili anche senza l'evento di apertura, conservando scorte e politiche.
- `PredatorIncidentEngine`: continua a simulare incontri e possibili danni, ma applica automaticamente una risposta prudente invece di aprire una scelta nativa.
- Spedizioni: rischi, osservazioni e conseguenze restano reali; viene applicata la prima opzione prudente già implementata, senza finestra evento.
- Rientri in campi abbandonati: ripristino del campo mediante funzioni preesistenti, senza decisione obbligatoria.
- Origini: generazione e attivazione mondo/fauna/spedizione iniziale preservate; prologo non visualizzato automaticamente. Tutorial lavoro non si apre da solo, ma rimane raggiungibile manualmente.

## Migrazione e salvataggi
- Lo Studio nuovo usa una chiave locale separata `miociv-atlante-studio-v2-pulito`; non reimporta automaticamente i cataloghi dalla vecchia interfaccia.
- I salvataggi del Gioco vengono normalizzati rimuovendo i 43 nativi e, una sola volta, i quattro eventi dimostrativi di Studio (`laboratorio-fuoco`, `avvistamento-fauna`, `governo-fondazione`, `governo-riconoscimento`), preservando gli altri eventi personalizzati e i ledger.
- Le decisioni native rimaste in `S.pending` sono separate e chiuse meccanicamente al successivo avanzamento, senza assegnare norme sociali mai scelte dal giocatore.
- Nessun dato del vecchio browser viene cancellato direttamente. Per evitare conflitti tra versioni, conservare un backup JSON dei salvataggi storici.

## Test effettivi
Workflow dedicato `.github/workflows/atlante-studio-pulito-20261021.yml`:
- genera **entrambi** gli HTML standalone dal sorgente Studio/Gioco;
- controlla parsing e i sette pacchetti di eventi inizialmente vuoti;
- esegue in Chromium `test_studio_clean.mjs`: apri Studio completo con zero eventi, crea un evento dalla UI, aggiungi un'azione reale, valida il JSON, importalo nel Gioco, attivalo, esegui la scelta, verifica che il morale aumenti e che la partita venga salvata;
- prova i lettori veri con `test_readers.mjs`;
- esegue `browser_probe.py`: apertura, salvataggi, import/export, cataloghi vuoti, avanzamento senza eventi e verifica del rientro legacy, secondo le sonde disponibili;
- conserva artefatti HTML e aggiorna gli hash `config` solo dopo i test superati.

**Non confondere con certificazione esaustiva:** non sono ancora coperti tutti i salvataggi reali storici, migliaia di albe e ogni combinazione delle 24 operazioni con tutti i motori. Il fallback automatico dei rischi NON riproduce tutte le vecchie scelte umane. PR #20 rimane in bozza, da non unire automaticamente a `main`.

## Fonti originali
- Studio precedente: PR #18 `feat/atlante-studio-ui-20261021` e `Documentazione/Candidati/RAPPORTO_ATLANTE_STUDIO_2026_10_21.md`.
- Eventi storici: branch `feat/eventi-v2-documentazione-20261021`, cartella `Documentazione/EventiV2/`.
- Pulizia precedente della vecchia UI: PR #19; **questa nuova candidata usa PR #18** e conserva il Gioco avanzato che ne interpreta il catalogo.
