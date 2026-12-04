# Rapporto tecnico — Atlante v4.7 / Gioco v1.62.9 — CANDIDATI

**Data:** 19 ottobre 2026  
**Repository:** `Mackfy1/mio-civ-le-prime-lune`, `main`  
**Stato:** nuovo gruppo di un solo segnale non decisionale; statici/isolati superati; **test manuali non ancora effettuati**.  
**Ufficiali:** Gioco v1.61, Atlante v3.1 (invariati).

## 1. Sorgenti e destinazioni

| Ruolo | Partenza (Git blob) | Nuovo candidato |
|---|---|---|
| Atlante | v4.6 `f9777690ffe7e8e57a7d6ab3ffb20ca3c6f38ad5` | `Atlante/Candidati/MioCiv_Atlante_v4_7_Segnale_Spedizioni_CANDIDATO.html` |
| Gioco | v1.62.8 `cbf1a83206a28252668459e88a917225c1d28711` | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_9_Segnale_Spedizioni_Atlante_v4_7_CANDIDATO.html` |
| Catalogo | v4.6 `aeaa89bc3a187c45444f0c9b0094778641c680bc` | `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_7_SEGNALE_SPEDIZIONI_CANDIDATO.json` |

I file v4.6 restano disponibili per rollback. Rapporto tecnico precedente: `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v4_6_Gioco_v1_62_8_CANDIDATO.md`.

## 2. Inventario tecnico del segnale selezionato

**ID:** `spedizione-richiede-attenzione` (registro di 43 voci).  
**Kind:** `signal`; 0 scelte; titolo runtime originale «Una spedizione richiede attenzione».  
**Generazione effettiva:** `CommunitySignals.expedition()` costruisce, da `S.expeditions`, i dati per spedizioni con almeno una tra `injured>0`, `hungerDays>0` o provviste insufficienti. La stima locale usa `survivors * DAILY_RATION * Math.max(1, remainingExpeditionDays(e))`, con `lowFood = need > 0 && e.food / need < .85`. `CommunitySignals.current()` compone l'avviso con titolo fisso; `severity` è `critical` per `hunger` oppure `lowFood`, altrimenti `attention`.  
**Testo variabile originale:** «Il gruppo diretto a [destinazione] segnala: [feriti, privazioni alimentari, provviste scarse]. Le condizioni della spedizione sono descritte nel suo resoconto». Le componenti sono composte in funzione di `injured`, `hunger`, `lowFood`.  
**Dipendenze:** `S.expeditions`, `remainingExpeditionDays()`, `DAILY_RATION`, `displayName()`, resoconti e stato reale di spedizione.  
**Rischi:** perdere il luogo o le combinazioni dinamiche sostituendo completamente il testo; sovrascrivere titoli precedentemente importati da `NativeSlots`; ricreare un secondo segnale, alterare gravità o far scattare un evento di scelta.  
**Mitigazione:** nuova definizione soltanto `native-presentation`, `choices:[]`, `resolution:{mode:'none',engine:''}`, `activation:{mode:'native',engine:'CommunitySignals.current',key:'Una spedizione richiede attenzione'}`, con `title` e `text` iniziali `{{originale}}`. Nessuna modifica a `CommunitySignals` o al motore delle spedizioni.

## 3. Modifiche strettamente necessarie

- Aggiunto l'ID nativo nel catalogo, davanti agli eventi `registry`; 10 definizioni native più `laboratorio-fuoco`. Nessun JavaScript nel JSON.
- Aggiornati i dati `unifiedCatalogData` incorporati in **entrambi** gli HTML, in modo identico al catalogo esterno.
- Adeguato `UnifiedCatalogRules44.clean` da 9 a 10 voci di baseline in entrambi gli HTML; non modificati i vincoli sulle scelte, gli handler, gli effetti, i tipi permessi o le regole JSON. Preservata l'importazione dei cataloghi precedenti con completamento dei nuovi binding di default.
- Aggiornati i riferimenti editoriali di versione alla v4.7 e il titolo del Gioco alla v1.62.9.
- `CommunitySignals`, `UnifiedEventDispatcher`, `normalizeSave`, `NativeSlots`, `EventLab` e gli altri motori non sono stati modificati da questo intervento.

## 4. Verifiche tecniche realmente eseguite

1. Parsing V8 di tutti gli script JavaScript eseguibili nell'Atlante candidato e nello script del Gioco candidato: **superato**; non equivale a runtime browser.
2. JSON esterno letto e confrontato strutturalmente con `unifiedCatalogData` dei due HTML: **identici**.
3. Eseguita la funzione reale `UnifiedCatalogRules44.clean` isolata sul nuovo JSON con baseline ricostruita: **11 record validi** (10 native, 1 nuovo).
4. Eseguita la stessa funzione sul catalogo v4.5 (blob `e72e24dae034fe403ffa8207974c6f3604ede739`): **11 record dopo normalizzazione**, con i suoi 8 record originari conservati integralmente e nuovi binding completati dal baseline.
5. Confermata esistenza del binding `spedizione-richiede-attenzione` nel `NativeSlotRegistry` del Gioco; contratto di tipo `signal` senza scelte.

**Non eseguiti:** apertura del nuovo HTML in browser, simulazione di spedizioni, importazione tramite UI reale, riapertura della partita, persistenza effettiva del ledger dopo logout/riavvio, partita lunga e regressione complessiva.

## 5. Test manuali richiesti (separati)

1. Aprire Atlante v4.7; controllare la nuova voce e l'esportazione del JSON canonico (10 native + 1 nuovo).
2. Avviare Gioco v1.62.9 con nuova partita e provocare naturalmente una spedizione con feriti e/o scorte scarse; verificare che l'avviso appaia una sola volta nell'elenco attivo, con gravità corretta e dettagli (destinazione e problemi) intatti.
3. Personalizzare nel catalogo **solo** titolo e testo del segnale (provare `{{originale}}`), importarlo e verificare la visualizzazione senza mutazioni a equipaggio, giorni mancanti, cibo o effetti delle spedizioni.
4. Verificare la precedenza di una patch precedente `NativeSlots` e il comportamento con titolo catalogo volutamente differente; esportare il vecchio profilo prima di sovrascriverlo.
5. Importare nel Gioco v1.62.9 un catalogo v4.5, verificare preservazione delle precedenti personalizzazioni e verifica dei nuovi binding di default. Salvare/ricaricare una partita con `laboratorio-fuoco` già deciso e controllare che il ledger impedisca un secondo effetto.
6. Provare un normale ciclo di gioco con avanzamento delle albe, menu spedizioni, dati nutrizionali e lavoro; confrontare la stessa sequenza con v1.62.8 se possibile.

## 6. Strategia di migrazione progressiva delle decisioni native — proposta, NON eseguita

- **Fase A: sola presentazione.** Per ogni decisione confrontare ID, ordine delle scelte, titolo, testo, variante e testo dinamico. Lasciare `activation` e `resolution` puntati al motore originale. Introdurre una sola decisione pilota alla volta, con confronto nello stesso stato e nella stessa condizione di apparizione.
- **Fase B: audit degli effetti.** Per ciascuna scelta enumerare read/write su stato della partita, RNG, cronaca, salvataggi e condizioni successive; introdurre fixture ripetibili e confronto stato prima/dopo tra handler storico e interprete candidato. Gli effetti multipli o non tipizzati rimangono nativi.
- **Fase C: operazioni tipizzate.** Tradurre al JSON soltanto effetti per cui esistono comandi autorizzati ed equivalenza dimostrata. Mai `eval`, `new Function`, né codice importato. Nessun nuovo handler parallelo.
- **Fase D: risoluzione unica.** Un unico owner per decisione sotto `UnifiedEventDispatcher`, con ledger persistente e prevenzione della doppia scrittura. Prove su errore, retry, reload, file importati e decisione già risolta.
- **Fase E: avanzamento prudente.** Preferire decisioni a poche scelte e senza effetti complessi. `primo-patto` (sei scelte, scene dinamiche) e `criteri-guide` (sedici ID e gruppi istituzionali) devono restare per ultime. Proteggere l'ID storico della terza scelta `uno-molti` e la precedenza ai cacciatori effettivamente assegnati.

**Criterio di avanzamento:** nessuna sostituzione di handler nativo prima di prova concreta della completa equivalenza funzionale, idempotenza e salvataggi.

## 7. Limitazioni e rollback

- Le nuove definizioni non emettono segnali autonomamente. Il catalogo `{{originale}}` mantiene i dati dinamici; testi sostitutivi senza placeholder possono celarli, pur senza alterare le meccaniche.
- Come per la v4.6, modifiche del catalogo importato possono sostituire personalizzazioni locali non precedentemente esportate; effettuare backup dei JSON.
- Rollback: usare gli HTML e il catalogo v4.6 documentati nel rapporto precedente, senza toccare ufficiali o manifest.
- **Non promuovere** i tre file v4.7/v1.62.9 senza una nuova conferma dei test manuali dell'utente.

## 8. Conferma successiva dell'utente — 19 ottobre 2026

L'utente conferma esplicitamente: **«tutti e sei i test manuali della coppia candidata Atlante v4.7 / Gioco v1.62.9 sono superati»**. I sei test sono quelli elencati nel §5 (Atlante ed esportazione, comparsa del segnale di spedizione, personalizzazione `{{originale}}`, precedenza `NativeSlots`, import catalogo v4.5 e ledger, ciclo di albe con gli altri sistemi).

**Classificazione:** test manuali **riferiti dall'utente**, esito positivo complessivo; non ci sono log granulari, fixture o screenshot allegati. Restano separati dai test tecnici/statici effettivamente eseguiti e **non** costituiscono una regressione completa della simulazione. Le limitazioni residue del §7 rimangono valide.

**Decisione di rilascio:** **nessuna promozione**. Ufficiali immutati: **Gioco v1.61, Atlante v3.1**; `STATO_PROGETTO.md`, `MANIFEST.json` e gli HTML ufficiali non vanno modificati. La coppia v4.7/v1.62.9 è la base candidata verificata per la prossima migrazione incrementale.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_7_Segnale_Spedizioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_7_Segnale_Spedizioni_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_9_Segnale_Spedizioni_Atlante_v4_7_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_9_Segnale_Spedizioni_Atlante_v4_7_CANDIDATO.html)
