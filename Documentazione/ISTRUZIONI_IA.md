# Istruzioni di lavoro per ChatGPT e Copilot — Mio Civ

**UI-01 P02.4B — candidata locale, gate tecnico aperto (30 novembre 2026).** Implementati consuntivi osservativi lavoro, morale e abilità ai produttori, prima dell’abbandono; VM differenziale 13/13 PASS. Base `91a67d097befc9305093158936ae020e0c3a4a35`. Pubblicazione su `candidate/ui-01` e CI cumulativa + L4 `[cert-full]` ancora necessarie; browser locale bloccato alla navigazione, nessuna certificazione P02.4B/P02.4/P02 o promozione main. Evidenze e limiti: `docs/collaudi/UI-01-P02-4B.md`.

**P02.4A — Gate tecnico PASS (FIX-01), 30 novembre 2026.** Runtime `e380ee0b143e30fb6cf25d6ba9cf90e13af02c27`, collaudato su `90e2a21d210623ddb7a0e6cfdb501ffcf9db4351`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273885) P01 365/365, P02.2 VM 19/19 e browser 12/12, P02.3 VM 15/15 e browser 27/27, P02.4A VM 15/15 e browser 30/30, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46501273703) 39/39, 806,502 s netti, nessuna esclusione. Ricollocazione reale albe 11–14: censimenti e passaggi riconciliati, stato operativo e raw identici escluso soltanto observations.demography, nutritionHealth preservato, reload IndexedDB e fallimento/retry senza duplicazione verificati. Delta raw finale +936 byte (registro 922 byte), fixture breve. [Rapporto](../docs/collaudi/UI-01-P02-4A.md). P02.4B autorizzata dal gate tecnico, non ancora implementata; P02.4 complessiva e P02 non certificati, main invariato.

**P02.3 — Gate tecnico PASS, 30 novembre 2026.** Candidata `f4fd943d40793379333714316fd25d2c710be014`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127897) P01 365/365, P02.2 VM 19/19 e differenziale storico 12/12, P02.3 VM 15/15 e browser 27/27, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46480127885) 39/39, 844,332 s netti, nessuna esclusione. Scenario deterministico Excel albe 10→13: stato operativo e raw identici escluso il nuovo root observations, pasto/cure riconciliati, molteplicità ferite, reload IndexedDB e fallimento commit/retry senza duplicazione verificati. Delta raw a fine alba 13 +1734 byte; incremento osservato 541 byte/alba fra 11 e 13 in questa fixture. [Rapporto](../docs/collaudi/UI-01-P02-3.md). P02.4 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica o manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.2 — Gate tecnico PASS, 30 novembre 2026.** Candidata `3d031bfd0a8e0980be2172cf19b5ddf5ab8c11a8`; [CI cumulativa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607459) P01 365/365, contratti osservativi 19/19 gruppi VM, differenziale P02.2 12/12, zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46473607464) 39/39, 940,768 s netti, nessuna esclusione. Differenziale controllato Excel da alba 10 a 13: stato operativo e raw persistito identici, registro non creato automaticamente, probe sintetico opzionale conservato da SAVE-01 IndexedDB anche dopo reload. Payload iniziale UTF-8 201172 byte identico. [Rapporto](../docs/collaudi/UI-01-P02-2.md). P02.3 autorizzata dal gate tecnico, non ancora implementata; nessuna modifica grafica in P02.2, nessun nuovo manuale grafico necessario. P02 complessivo non certificato, main invariato.

**P02.1 — 30 novembre 2026:** completato l'audit statico mirato e documentati i contratti logici OBS-01–OBS-12, catalogo iniziale, confini causali e matrice delle prove. [Rapporto P02.1](../docs/audit/UI-01-P02-1-FONTI-E-CONTRATTI.md). Nessuna modifica runtime, schema fisico o prova P02; prossimo P02.2, definizione del registro minimo, proiezioni pure e baseline differenziale. P01 certificata, P02 in corso, main invariato. Le tranche interne P02.2–P02.6 sono una suddivisione tecnica di attuazione; Q01/Q02 restano P03.

**P01 — GATE DI PACCHETTO PASS, 30 novembre 2026.** Candidata certificata per il perimetro P01: `eaf670c7e6121e99c9b33f4179fce96fe2c9a1a5`. [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113836) 365/365 (8+8+24+121+77+127), zero page errors; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46466113849) 39/39 PASS, 800,274 s netti, nessuna esclusione. Collaudo manuale riferito dal giocatore FIX-02 33/33 e finale FIX-05 10/10, nessuna osservazione finale; MA-01–MA-04 chiuse. La revisione F01 conserva gestionali/DEV scuri e narrazione in pergamena. P02 è in corso: audit P02.1 documentato, P02.2, P02.3 e P02.4A gate tecnico PASS, P02.4B prossimo. Conservare router, memoria transitoria, pausa, guardie operative, modalità indipendenti, salvataggi e motori. Non equivale a certificazione globale UI-01, L1 o promozione main; main resta `7bd8abf65f88648c9b97aefebe170268668eb05d`.

I checkpoint seguenti sono storici e superati dallo stato di gate sopra.

> **Checkpoint candidato P01.4 FIX-02 — 30 novembre 2026.** Gate tecnico PASS sul commit `a7ae49bd024d71fb11bec7b990097976ebe10ca3`: [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46425504394) P01.2 8/8, P01.3 8/8, P01.4 24/24 browser; [L4 canonica](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46425504473) 39/39 PASS. [Rapporto](../docs/collaudi/UI-01-P01-4.md). Prossima tranche P01.5: fondazioni grafiche e riorganizzazione delle superfici. Restano aperti gate complessivo P01, collaudo manuale e compatibilità desktop; nessuna certificazione L1 o promozione a main. TEST-01 senza esclusioni.

**P01 FINAL-GATE FIX-05 — 30 novembre 2026:** base `29707b3da3c2fbaa2ef20f0ec5732cc3f2202f5f`. [CI mirata FIX-04](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46464552552): P01.2/3/4/5A/5B PASS, C FAIL su scheda iniziale DEV (1280×720). [L4 FIX-04](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46464552482): 24 PASS, 1 FAIL (`test_dev_avanzamento_ordinario_ui`, pulsante non visibile), 14 non raggiunti. Il callback diretto del banner trasmetteva MouseEvent interpretato come regione; raccordo esplicito senza argomenti e selezione Risorse solo per parametro stringa non vuoto. Nessun cambiamento grafico o operativo, nessuna asserzione rimossa; L4 invariata salvo aggiornamento confronto storico esatto. Candidata FIX-05 locale; CI completa e manuale DEV/MA-04 ancora obbligatori. P01 non certificata, P02 non avviata, main invariato.

**P01 FINAL-GATE FIX-04 — 30 novembre 2026:** base `34bd35e45859dad00253e86f63d9b60dc5b91031`, [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46458973076) 320/320, zero page errors, [L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46458973032) 39/39 (784,798 s). Collaudo manuale FIX-02 33/33; in FIX-03 screenshot confermano centratura e pergamena visivamente, DEV da rifinire; nessuna conferma esplicita MA-04. Intervento approvato solo DEV: schede esclusive con tastiera, header e X stabili, scroll interno, campi compatti, selezione temporanea conservata al refresh e azzerata alla chiusura. Controlli e azioni canoniche unici, nessuna modifica a motori, palette narrativa o persistenza. Candidata FIX-04 locale; CI completa e manuale DEV/MA-04 ancora obbligatori. P01 non certificata, P02 non avviata, main invariato.

**P01 FINAL-GATE FIX-03 — 30 novembre 2026:** base `80f2cc51da0be6042c56823844a45c7984919e6d`, [CI mirata](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46449434159) 290/290, zero page errors, [L4](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46449433822) 39/39, 946.282 s; manuale utente 33/33 PASS funzionali, con MA-01 centratura, MA-02 DEV, MA-03 revisione F01 pergamena confermata. FIX-03 locale; pubblicazione, CI cumulativa e manuale mirato ancora necessari. P01 non certificata, P02 sospesa, main invariato.

**P01 FINAL-GATE FIX-02 — 30 novembre 2026:** base `21b050a`; L4 39/39, P01.5A 121/121 e B 77/77 PASS; C fallita su tipografia narrativa. Correzione CSS circoscritta e diagnostica rafforzata; [rapporto e manuale](../docs/collaudi/UI-01-P01-5C.md#final-gate-fix-02--30-novembre-2026). Gate aperto, nuova CI e manuale da completare; P02 sospesa.

**P01 FINAL-GATE FIX-01 — checkpoint storico — 30 novembre 2026:** base `c058517`; CI mirata e L4 fallite per geometria pannelli e sovrapposizione banner DEV. Correzione circoscritta preparata, [rapporto e nuove evidenze](../docs/collaudi/UI-01-P01-5C.md#final-gate-fix-01--30-novembre-2026). Gate P01 aperto: CI cumulativa, L4 e manuale da completare; P02 sospesa, main invariato.

**P01.5A/B/C — lavorazione storica precedente alla pubblicazione c058517:** shell a due fasce, compressione e preferenze dei pannelli, contatori, panoramiche Comunità/Risorse e attività, superfici gestionali estese e consolidamento dei dialoghi narrativi e componenti interni scuri. [P01.5A](../docs/collaudi/UI-01-P01-5A.md) · [P01.5B](../docs/collaudi/UI-01-P01-5B.md) · [P01.5C](../docs/collaudi/UI-01-P01-5C.md). Build e contratti VM verificati localmente; pubblicazione c058517 completata, browser e L4 falliti, manuale aperto. Uniformazione completa, dati P02 e gate P01 non certificati.

**Vincolo per P01.5:** partire dal checkpoint P01.4 certificato, preservare router, memoria transitoria fuori S, PauseCoordinator, Operations, SaveManager e guardie E11/D09; preferenze grafiche separate dalla partita. Applicare E01/E02/E09/E12 e F01–F06 secondo specifica e piano, senza anticipare dati P02 o meccaniche P03–P06. Nessun clic forzato o riduzione delle asserzioni; collaudi desktop e manuali ancora necessari.

## UI-01 — audit e piano approvati il 30 novembre 2026

Stato del ramo documentale `design/ui-01`: 66/66 decisioni, audit statico, Q01 (contabilità aggregata delle strutture) e Q02 (manutenzione automatica nel lavoro dei costruttori) e piano complessivo approvati dal giocatore. [Specifica e decisioni Q01/Q02](../docs/specifiche/UI-01.md), [rapporto tecnico](../docs/audit/UI-01-AUDIT-TECNICO.md), [matrice 66](../docs/audit/UI-01-MATRICE-66.md), [inventario eventi e comunicazioni](../docs/audit/UI-01-INVENTARIO-EVENTI.md), [piano implementativo e collaudi](../docs/specifiche/UI-01-PIANO-IMPLEMENTATIVO.md). Questi riferimenti sono obbligatori per la futura lavorazione; le formulazioni storiche di audit/piano aperti sono superate dall'approvazione del 30 novembre. I dettagli tecnici Q01/Q02 si definiscono e verificano in P03, senza inventare parametri o dati storici.

Ordine P01 fondazioni, P02 dati e persistenza, P03 infrastrutture/manutenzione, P04 comunità/risorse/lavoro, P05 Cronaca/Avvisi/Decisioni, P06 statistiche e uniformazione. P01 concluso sul ramo candidato con FIX-05, gate di pacchetto PASS. P02 in corso — P02.1 documentata, P02.2, P02.3 e P02.4A gate tecnico PASS, prossimo P02.4B: lavoro, morale e abilità; poi P02.4C protezione, combustibile e scorte, compatibilità e parità degli esiti, senza nuovi motori, formule, punteggi, soglie arbitrarie o anticipazione di Q01/Q02. TEST-01 osservativo, esclusioni disabilitate; gate canonico e approvazione prima di promozione.

## Release ufficiale RICERCA-03 — 27 novembre 2026

**Versione approvata e consolidata su main** tramite PR #99, merge `e5d89d54b5e591111951a4c4ac6330e34ac3c56f`. HTML standalone Gioco + Atlante: [MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html](../Gioco/MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html); 3.578.268 byte, SHA-256 `3bb25a4ba2c7f99aa6452ec5a7a367dcb3e9d398e4a2065e8c15c8d78d1f4a00`, blob Git `0010104e853ebf5763fecdd5894a6e6c3980b7bb`. Origine certificata `f3af186c3e72af091b5b1f264510f558202af26f`, 282 frammenti; copia byte-identica del dist già compilato. La baseline storica Fase 5 resta immutata.

Comprende RICERCA-01/02/03, conservazione e salatura, evaporazione del sale, produzione e costruzione, ricerca progressiva Prime abitazioni, territorio e MIGRAZIONE-01, persistenza IndexedDB, Atlante/Laboratorio, EFG e FINAL-POLISH-01. Catalogo 99 eventi e 71 tecnologie. TEST-01 resta osservativo: L1 verificata soltanto per Prime abitazioni / researchIntro; nessuna esclusione adattiva autorizzata.

Collaudo manuale finale PASS riferito dal giocatore il 27/11/2026. [CI completa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006813031): 39/39 PASS; [inventario/L1](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812866): 3/3 casi DOM e 28/28 contratti EFG; [mirato](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812993): SUCCESS. Evidenze: [rapporto](../docs/collaudi/evidenze/final-polish-01-f3af186.json). Non si certificano tutte le traiettorie naturali né il recupero dei vecchi salvataggi; verifica post-merge da registrare separatamente dall'evidenza pre-merge. Priorità successiva alla release: UI-01, ora in corso sul ramo candidato. [Roadmap](ROADMAP.md).

## Release STEP12 consolidata — 3 novembre 2026

La distribuzione è `Gioco/MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html`, SHA-256 `bcf88e274eaa13a86a6e21b7da377c7bc04d242c9f6bb7b9961c407cc2982923`, 3.099.403 byte. Origine `be6bfc85c9e754f189f98b451e9d0e457eff5c93`. Build dai 282 frammenti Fase 5 identica alla candidata collaudata. Il manifest alla radice identifica il prodotto distribuito. Il manifest Fase 5 identifica anche l'output di verifica in dist e la baseline storica.

La release incorpora cucitura STEP12, costi ed esiti dei Progetti, allineamento dei controlli delle risorse e rimozione dei due renderer storici dell'Atlante. Il progetto canonico conserva i 91 eventi. La release di conservazione alimentare e la baseline del 2 novembre sono archiviate come riferimenti storici.

GitHub Actions ha superato i controlli Fase 5 nel run 41732542082 e build e browser della pipeline permanente nel run 41732542061. In partita naturale sono stati osservati attivazione, avvio e completamento di tentativi. Consolidamento, acquisizione e produzione naturale dei capi cuciti restano fuori dalla certificazione. La sincronizzazione è verificata nei percorsi di editor, sospensione e ripresa collaudati.

**Release conservazione alimentare (3 novembre 2026, dopo merge PR #81):** nuovo HTML unificato `Gioco/MioCiv_Le_Prime_Lune_Conservazione_Alimentare_DEFINITIVO_2026-11-03.html`, SHA-256 `b5a963968114d80fff487d00ad3fd702078cd9063ba3a41469169d3741b4c49b`. Sorgenti `ModularizzazioneFase5/src/` (282 frammenti); compilazione verificabile con `python3 ModularizzazioneFase5/tools/build.py --strict-release --check`. La baseline storica Fase 5 del 2 novembre resta invariata e il relativo hash non è stato alterato. CI completa Fase 5 run `41552475911`, pipeline permanente run `41552476215`, entrambe superate. Collaudo naturale essiccazione 241 albe e 395 lotti: superato su storage simulato; altri rami e riapertura salvataggio da progressione naturale non certificati. Report `Documentazione/Candidati/RICONCILIAZIONE_CONSERVAZIONE_2026-11-03.md`.


> **Riferimento storico — 2 novembre 2026.** Il repository `Mackfy1/mio-civ-le-prime-lune`, ramo `main`, è la fonte ufficiale. `MANIFEST.json` distingue la fonte di **sviluppo**, `ModularizzazioneFase5/src/` con `ModularizzazioneFase5/manifest.json`, dall'**HTML ufficiale per giocare**, `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`. Non modificare direttamente l'HTML compilato; compilare dai sorgenti e usare una branch candidata. Il vecchio percorso `Modularizzazione/src/` e i due HTML separati sono storici. I frammenti non sono moduli ESM indipendenti. Copilot Teams, senza accesso a GitHub, riceve un kit completo identificato da un commit e restituisce sorgenti e changelog (vedi `COPILOT_TEAMS_GUIDA.md`).


Queste istruzioni sono destinate a **qualsiasi IA** che modifichi il codice. Leggi prima `STATO_PROGETTO.md` e usa **sempre il file ufficiale più recente**, non una versione recuperata da una chat passata.

## 1. Principi non negoziabili

1. **Non inventare il comportamento del motore.** Leggi il codice effettivo; distingue ciò che è implementato da ciò che è soltanto documentato o progettato.
2. **Modifica minima e mirata.** Tocca solo le funzioni necessarie alla richiesta. Non riscrivere interi moduli per comodità, non ripristinare codice da versioni precedenti e non introdurre modifiche collaterali non richieste.
3. **Conserva gli invarianti del gioco.** Popolazione, sesso/età aggregati, risorse reali, lavoro, razioni, effetti delle decisioni e dati della partita devono restare coerenti. Un cambiamento puramente narrativo non deve applicare nuovi effetti meccanici.
4. **Non sovrascrivere le novità v1.61:** `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, il debito nutrizionale per sesso/mese e la precedenza reale ai cacciatori devono rimanere funzionanti, se non sono l’oggetto esplicito della richiesta.
5. **Compatibilità narrativa:** preserva `NativeSlots`, `NativeSlotRegistry` e lo schema `miociv-native-slots/2.0` finché non esiste una migrazione esplicita approvata. Conserva inoltre il supporto legacy `NativeNarratives` / `miociv-native-texts/1.0` e il pacchetto eventi `miociv-event-pack/2.0` quando non richiesto diversamente.
6. **Niente eventi doppi.** Gli eventi originali mantengono il motore nativo. I pacchetti importati non devono riattivare una seconda copia della medesima scelta o applicare due volte le conseguenze.
7. **Non eseguire codice da testi importati.** Il testo degli eventi è dato narrativo: nessun `eval`, `new Function` o esecuzione di contenuti JSON. I segnaposto dinamici vanno trattati in modo sicuro.
8. **Non proclamare un test non eseguito.** Distingui: verifica di sintassi, controllo statico, prova nel browser, test di gioco e copertura incompleta. Se un ambiente blocca il browser, dichiaralo.
9. **Consegna artefatti reali:** se l’utente chiede un HTML modificato, fornisci un file HTML completo, non soltanto istruzioni o frammenti, a meno che l’ambiente non lo permetta e tu lo dica esplicitamente.
10. **Feedback critico:** segnala incongruenze e rischi anche quando l’utente propone una soluzione apparentemente semplice; non rassicurarlo senza verifica.

## 2. Prima di modificare

Verifica e scrivi nel rapporto:
- Nome e versione del **file di partenza esatto**.
- Moduli / funzioni coinvolti e loro dipendenze.
- Quali meccaniche devono rimanere identiche.
- Se la richiesta riguarda **testi originali**, **nuovi eventi**, **regole della simulazione**, **interfaccia** oppure **salvataggi**.
- Incompatibilità conosciute e limitazioni residue: la scheda «L’Uno e i Molti» è allineata nell'Atlante v3.1, ma l'ID storico della terza scelta e il collegamento posizionale v1.61 devono essere preservati (vedi `STATO_PROGETTO.md`).

Se manca un file indispensabile, chiedilo invece di ricrearlo. Se sono presenti più versioni con lo stesso numero, identifica la base dal **contenuto**, non solo dal nome.

## 3. Protocollo di intervento

1. Conserva una copia immutata della sorgente.
2. Cerca le funzioni e i flussi pertinenti, compresi import/export, migrazione dei salvataggi e punti in cui i testi vengono effettivamente mostrati.
3. Applica una modifica limitata. Mantieni nomi e ID tecnici esistenti quando non è prevista una migrazione.
4. Verifica la sintassi JavaScript di ogni script applicativo. Se possibile, prova in browser: avvio, salvataggio/import, scelta obbligatoria, scenario relativo alla modifica.
5. Confronta il nuovo HTML con la sorgente; documenta le differenze significative e verifica che funzioni non coinvolte non siano scomparse.
6. Aggiorna il registro modifiche e lo stato del progetto **solo dopo** che la nuova versione viene dichiarata ufficiale. Nel frattempo crea una proposta per entrambi.

## 4. Distinguere i JSON

- **`miociv-native-slots/2.0`:** sostituisce i testi collegati a slot stabili dell’Atlante v3.1, non cambia le meccaniche.
- **`miociv-native-texts/1.0`:** compatibilità con precedenti sostituzioni basate sulle frasi, meno affidabili.
- **`miociv-event-pack/2.0`:** pacchetti di nuovi eventi supportati dall’adattatore, con condizioni e azioni approvate.
- **`miociv-atlas/2.0`:** progetto editoriale dell’Atlante, non equivalente al JSON dei soli testi.
- **JSON della partita:** contiene stato di gioco; non è un aggiornamento al sorgente.

**Importare un JSON nel browser ≠ incorporarlo nell’HTML.** Se è richiesta l’integrazione permanente dei testi, chiedi il JSON esatto e registra la strategia di incorporazione; non fingere che il file HTML sia stato aggiornato solo perché il browser ha accettato un import.

## 5. Criteri di consegna

Restituisci sempre, con il file:
- **Base usata** e nuovo nome/versione.
- **Cosa è cambiato**, indicando funzioni o moduli.
- **Cosa è rimasto intatto**, indicando le verifiche realmente effettuate.
- **Test eseguiti** ed esito, separati dai test ancora da svolgere.
- **Compatibilità/migrazione**: vecchi salvataggi, Atlante, JSON.
- **Eventuali problemi noti** e istruzioni per tornare alla versione precedente.

## 6. Gestione delle due IA

Una IA alla volta modifica la **stessa linea ufficiale**. Non lavorare in parallelo su due versioni divergenti senza chiedere una fusione esplicita e controllata. La nuova base diventa ufficiale **solo dopo verifica e approvazione**; nel frattempo è una candidata. Le chat non sono l’archivio principale.


## 7. Fonte tecnica, build e interoperabilità offline (Fase 5)

- **Sviluppo:** `ModularizzazioneFase5/src/` e `ModularizzazioneFase5/manifest.json` ordinato (282 frammenti); non cambiare scope o ordine senza controllo delle dipendenze. Il `manifest` in radice identifica la fonte attiva.
- **Build:** `python3 ModularizzazioneFase5/tools/build.py --check` per l'HTML corrente; `--strict-baseline --check` certifica esclusivamente la Fase 5 originale **immutata**, non va manipolata cambiando hash a posteriori. Nuova funzione = nuova candidata, nuovo hash/artefatto, test applicabili e PR.
- **Test:** `python3 ModularizzazioneFase5/tools/test_integrita.py`, `node ModularizzazioneFase5/tools/test_contratti_motori.cjs`, `node ModularizzazioneFase5/tools/test_integrazione_quattro_motori.cjs`, GitHub Actions `.github/workflows/verifica-fase5-modulare.yml` e collaudo Chromium dove disponibile. Non attestare 100 albe o compatibilità legacy senza test specifici realmente eseguiti.
- **Distribuzione:** un **solo HTML standalone Gioco + Atlante**; l'HTML ufficiale Fase 5 resta archiviato come baseline, invariato fino a release approvata.
- **Copilot offline:** riceve l'intera struttura con `KIT_BASE.json` (commit base GitHub), può svolgere **qualsiasi** modifica in una sessione. Deve consegnare sorgenti completi modificati o intero kit, percorsi, changelog e test. ChatGPT riconcilia col `main` attuale, verifica e propone PR; non sovrascrivere direttamente `main`.
- **Storico:** `Modularizzazione/src/`, i due HTML separati e le istruzioni precedenti al 2 novembre 2026 non costituiscono la fonte per ulteriori modifiche Fase 5. Vedi `COPILOT_TEAMS_GUIDA.md` e `PASSAGGIO_TRA_IA.md`.

## Vincolo progettuale trasversale — Scoperta e conoscenza (27 ottobre 2026)

**Obbligatorio per qualsiasi IA e contributore:** prima di progettare o modificare tecnologie, eventi, condizioni, interfaccia della conoscenza o simulazioni collegate, leggere e rispettare integralmente [MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md](MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md). Questo documento integra i principi non negoziabili già presenti e prevale sulle proposte narrative incompatibili; non sostituisce il codice effettivo né autorizza modifiche non richieste.

- Il giocatore apprende assieme alla comunità: nessuna anticipazione di tecnologie, probabilità, formule o certezze sconosciute alla civiltà.
- Separare sempre fenomeni reali, osservazioni, ipotesi anche false, esperienza, conoscenza acquisita e capacità tecnologiche.
- Progettare eventi come occasioni di osservazione, decisione e sperimentazione, non come sblocchi automatici. Fallimenti e risultati devono fornire indizi comprensibili senza divulgare dati nascosti.
- Non imporre agricoltura, sedentarietà o una progressione tecnologica lineare; preservare alternative nomadi, venatorie, di pesca, raccolta e miste.
- Atlante = dati dichiarativi modificabili; Gioco = verifica e simulazione; operazioni tipizzate validate, mai codice eseguibile nel JSON o duplicazione degli effetti dei motori.
- Procedere tecnologia per tecnologia: scheda originale → prerequisiti e osservazioni → motori e operazioni → eventi e scelte → integrazione e test. Distinguere progetto, implementazione e certificazione.

**Verifica obbligatoria nei rapporti:** dichiarare esplicitamente se la modifica rispetta ciascun vincolo pertinente e motivare ogni eccezione prima di proporla all'utente. Nessuna versione candidata diventa ufficiale soltanto in virtù di questo aggiornamento documentale.

## Durata standard e conclusione della partita — decisione del 27 ottobre 2026

**Decisione progettuale approvata:** una partita standard di Mio Civ — Le Prime Lune termina al compimento di **300 anni simulati** secondo il calendario effettivamente implementato nel Gioco. L'estinzione della comunità può concludere la partita anticipatamente.

La conclusione presenta un **epilogo storico** fondato sui fatti registrati (popolazione, conoscenze, istituzioni, territorio, migrazioni, cultura e crisi), senza attribuire automaticamente una vittoria al raggiungimento di una soglia demografica o tecnologica. La crescita fino a circa 1.000–2.000 abitanti è un possibile esito, non una condizione di vittoria e non un risultato garantito. Nomadismo e altre traiettorie di sviluppo restano valide.

**I 300 anni sono un orizzonte di bilanciamento**, non un calendario di sblocco delle tecnologie e degli eventi: le scoperte dipendono da esperienza, ambiente, opportunità e decisioni. Evitare progressi forzati per raggiungere il termine. La durata reale della sessione dipenderà dalle velocità di avanzamento e dalle pause decisionali.

**Stato tecnico:** decisione documentata; non attestare che la condizione di fine partita o l'epilogo siano già implementati. Prima di intervenire sul motore verificare il calendario e il passaggio delle albe, i salvataggi e il comportamento di fine partita; introdurre la modifica in una candidata separata, con test appropriati.

### Tempo assoluto e calendario conosciuto — integrazione del 27 ottobre 2026

- **Tempo assoluto del motore:** dalla prima alba fino al massimo di **300 anni complessivi**, conteggiati secondo il calendario interno reale del Gioco. Questo limite non dipende da tecnologie, eventi, calendari adottati o perdita delle conoscenze; non va azzerato o posticipato.
- **Percezione della comunità:** inizialmente il giocatore vede soltanto riferimenti temporali effettivamente conosciuti (albe, stagioni, ricorrenze). Non esporre un anno assoluto onnisciente nell'interfaccia ordinaria.
- **Misurazione degli anni:** il conteggio calendariale esplicito emerge da una o più conoscenze/tecnologie da progettare nell'Atlante con osservazioni, prove e condizioni coerenti; non rappresenta uno sblocco automatico a data fissa.
- **Epoca del calendario:** quando la comunità adotta una datazione, il calendario visibile può partire da un nuovo riferimento (es. Anno 1 della prima datazione), senza rivelare retroattivamente i decenni assoluti trascorsi. Eventuali revisioni o calendari alternativi non mutano il tempo simulato.
- **Fine partita:** raggiunti 300 anni assoluti, il Gioco conclude e genera l'epilogo; non è necessario che la comunità abbia imparato a contare gli anni. L'epilogo può utilizzare i dati storici interni, distinguendo la ricostruzione finale dal sapere posseduto durante la partita.

**Stato:** principio progettuale vincolante; il calendario culturale e il blocco automatico a 300 anni non sono per questo dichiarati implementati o testati.


## Protocollo di collaudo HTML autonomi — 27 ottobre 2026

**Problema riscontrato:** l'ambiente del browser automatizzato può bloccare l'apertura diretta degli HTML via `file://` e, in alcuni ambienti, anche l'accesso a un server locale. Questo blocco non dimostra un difetto del Gioco o dell'Atlante.

**Procedura alternativa verificata in una sessione di Chromium:** caricare il **contenuto HTML** del file direttamente in una pagina del browser di test (per esempio con l'API di navigazione al contenuto / `setContent` del framework di automazione disponibile), senza aprire `file://` e senza richiedere un server HTTP locale. In quella sessione sia Atlante sia Gioco hanno mostrato l'interfaccia all'avvio senza errori JavaScript; **questo non certifica** import/export, simulazione o gameplay.

**Per le nuove sessioni:** rileggere questa procedura, verificare che Chromium e il caricamento del contenuto siano effettivamente disponibili nell'ambiente corrente e dichiarare quali test sono stati realmente eseguiti. Non fingere di avere il browser o attribuire ogni errore al sandbox. Se la procedura non è disponibile, riportare il limite e usare test statici/unitari, senza dichiarare il collaudo browser riuscito.

**Sequenza minima di certificazione candidata:** (1) validità sintattica e strutturale degli HTML e dei cataloghi; (2) apertura reale Atlante e Gioco nel browser con registrazione di errori e console; (3) esportazione Atlante e importazione Gioco con gli eventi ufficiali; (4) almeno 100 albe di partita nuova, comprese velocità del tempo, comparsa eventi, decisioni e loro risoluzione; (5) salvataggio/ricaricamento e controllo dei sistemi modificati; (6) report con test superati, falliti e non eseguiti. Nessuna promozione alla versione ufficiale sulla sola base dell'avvio.


## Protocollo di collaudo essenziale per lo sviluppo candidato — 24 novembre 2026

**Per ogni nuova chat o incarico Codex, leggere prima di scegliere i test** [`PROTOCOLLO_COLLAUDO_ESSENZIALE.md`](PROTOCOLLO_COLLAUDO_ESSENZIALE.md). Il protocollo minimizza i test automatici ridondanti e i token: build, integrità, contratti, prove deterministiche e una breve integrazione, mentre l'utente effettua i test manuali UI. Per lo sviluppo candidato prevale sulle liste storiche più estese e sulla «Sequenza minima di certificazione candidata» del 27 ottobre qui sopra; **non** elimina la necessità di verifiche più ampie quando si propone la release definitiva o una modifica a `main`. Non inferire successi di test non eseguiti.

## Contratti permanenti UI-01 — decisioni progettuali del 27 novembre 2026

Riferimento: [specifica UI-01](../docs/specifiche/UI-01.md), ramo di progettazione `design/ui-01`. E, C, B, D, A e F approvati (66 decisioni, sei blocchi); progettazione e audit statico conclusi, piano implementativo e piano dei collaudi approvati il 30 novembre 2026; esecuzione dei collaudi operativi aperta. Questi requisiti si aggiungono ai principi di scoperta e conoscenza, non li sostituiscono e non attestano un'implementazione.

**Visibilità tecnologica (E05):** obbligatoria per ogni futura tecnologia e conoscenza. Specificare fonte canonica, stato sconosciuto (nessuno spoiler), osservato (solo indizi riconosciuti), sperimentazione (prove effettive), acquisizione (informazioni e comandi sbloccati), acquisita ma inattiva (conoscenza ancora consultabile). Conoscenza di risorsa distinta da capacità di trasformazione. Applicare a tutte le superfici informative e distinguere Vista giocatore, tecnica e DEV; verificare assenza di anticipazioni, comparsa corretta e persistenza delle conoscenze. Nessuna nuova soglia o effetto meccanico per esigenze UI.

**Futuri bisogni (C02/C12):** per ogni nuovo bisogno specificare identificativo, categoria, natura innata/acquisita/aspettativa qualitativa, condizioni di comparsa e soddisfacimento, mezzi disponibili, effetti su salute, morale e altri effetti (anche assenti), ambito territoriale, persistenza e adattamento, vista ordinaria, diagnostica tecnica, collegamenti canonici. Bisogni innati non dipendono da tecnologie; nuovi mezzi non generano automaticamente nuove aspettative; una necessità insoddisfatta non sparisce soltanto perché mancano i mezzi. Nuove meccaniche richiedono approvazione separata. Non anticipare bisogni futuri.

**Architettura informativa:** fonte unica e comando canonico unico, collegamenti contestuali con territorio, riepilogo/criticità visibili e approfondimenti chiusi alla nuova apertura, Indietro ripristina contesto; nessuna mutazione durante consultazione. Pausa automatica dei menù gestionali con ripristino rispettoso delle decisioni e di SAVE-01. Vista tecnica e DEV indipendenti. Interfaccia desktop/portatili; palette verde scuro, oro antico, avorio e mappa pergamena, contrasto da verificare. Distinguere scorte e consumo, bisogni e condizioni risultanti, capacità abitativa e protezione, stato e tendenza, abilità e tecnologie, capacità lavorativa e produttività; nessun indice artificiale dei bisogni. Non nascondere criticità locali, non duplicare popolazione in movimento, non trattare dati mancanti come favorevoli. Verificare il codice effettivo e la granularità delle metriche prima di presentarle; eventuali registrazioni osservative senza effetti sulla simulazione, con valutazione della persistenza e dei costi.

**Metodo:** aggiornare la specifica al termine di ogni blocco approvato, conservando decisioni e considerazioni esplicite; roadmap separata per ipotesi future. Non implementare esempi illustrativi o decisioni aperte. Non avviare implementazione UI-01 prima della conclusione progettuale, audit e definizione dei collaudi; candidata separata e gate canonico prima della promozione. TEST-01 resta osservativo con esclusioni disabilitate.

### Contratto permanente delle infrastrutture (B01–B12, INF-01–INF-12)

Per ogni futura infrastruttura applicare il [contratto INF completo](../docs/specifiche/UI-01.md#contratto-infrastrutturale-permanente-inf). Documentare identità/classificazione (01), visibilità tecnologica (02), realizzazione organica (03), funzioni e proprietà (04), deterioramento (05), manutenzione (06), territorialità (07), gestione aggregata (08), informazioni al giocatore (09), collegamenti canonici (10), Vista tecnica/DEV (11), persistenza e collaudo (12). Proprietà specifiche secondo funzione; motivare inapplicabilità, niente modello rigido o dati inventati.

**Sviluppo organico e aggregato:** il giocatore governa la civiltà attraverso direttive collettive, non i singoli edifici. Nessun ordine, coda manuale, priorità o registro individuale ordinario; mantenere identità interne necessarie. Costruzione e manutenzione distinte; manutenzione automatica con preferenze per tipologia facoltative e generalità/territorialità coerenti. Verificare e neutralizzare eventuali override individuali residui con transizione esplicitamente specificata. Opere uniche soltanto possibile eccezione futura approvata separatamente, non anticipare categorie o motori.

**Territorialità:** vista ordinaria Infrastrutture solo territori abitati (anche totali, filtri, dettagli, collegamenti); strutture abbandonate persistono e si deteriorano naturalmente, rioccupazione mostra condizioni effettive. Non congelare o cancellare per assenza di abitanti; rispettare smontaggio effettivo e accessibilità. Nessuna nuova formula di usura o logistica implicita. Conoscenze acquisite consultabili anche senza esemplari. Non confondere capacità globale con disponibilità locale.

**Informazioni:** cinque aree B01, classificazione per funzione principale/complementari con identità e conteggi unici, icone e testo (non illustrazioni o miniature), scheda progressiva e confronto facoltativo tra tipologie conosciute. Distinguere integrità, funzionalità, capacità nominale/effettiva, utilizzo, fabbisogno, lavoro e risultati. Spiegare cause effettive del mancato avanzamento, del deterioramento e della mancata riparazione; non prescrivere strategia ottimale. Storici/diari aggregati e dati reali, niente cause, soglie, proprietà o occupazione inventate. Collegamenti contestuali e pausa secondo E. Prima di implementare audit e specifica operativa degli interventi B05/B08/B10 sul motore, se necessari; collaudi mirati e regressione canonica. Non confondere approvazione progettuale con implementazione o certificazione.

### Contratto permanente Memorie e presagi (D01–D12, MEM-01–MEM-12)

Applicare a ogni futura funzionalità il [contratto MEM completo](../docs/specifiche/UI-01.md#contratto-permanente-mem): identità/natura (01), destinazione (02), rilevanza/conservazione (03), visibilità progressiva (04), tempo/fedeltà storica (05), territorialità (06), aggregazione (07), ciclo di vita avvisi (08), decisioni e tempo (09), conseguenze/link (10), interfaccia e accessi (11), persistenza/prestazioni/collaudo (12). Dichiarare non applicabilità; proprietà specifiche per tipo, non modello rigido. Definire criteri contestuali verificabili; nessun punteggio universale, nuova soglia o effetto implicito.

**Memoria selettiva:** tre schede indipendenti; Cronaca recente narrativa, archivio permanente esclusivamente per avvenimenti davvero fondamentali (D04 modificata), attività ordinarie nei registri tematici aggregati; non copiare integralmente Cronaca/diari o stati di gioco. Preservare fatti storici e calendario conosciuto al momento; filtri progressivi senza spoiler; non cancellare memorie fondamentali per anzianità. Limiti temporanei e peso reale da misurare; proteggere dati tecnici necessari ai motori e SAVE-01. Non alterare frequenza o effetti degli eventi per pulire messaggi.

**Avvisi:** criteri specifici per condizione, gravità e territorio, non ogni inefficienza; scelte volontarie rispettate, conseguenze effettive comunque segnalabili; criticità locali non nascoste. Un episodio persistente aggiornabile, riconoscimento distinto dalla risoluzione, peggioramento significativo richiama attenzione, ricomparsa dopo vera risoluzione nuovo episodio. Notifiche superiori temporanee solo per nuove criticità gravi o loro peggioramenti significativi, richiudibili senza eliminare avviso laterale; nessuna pausa o espansione automatica, niente ripetizioni, raggruppare simultanee. Contatore attivi distinto da novità, accesso compresso. Nessun archivio permanente ordinario degli avvisi. B10 rispettato, cessata pertinenza non equivale a riparazione.

**Decisioni:** obbligatorie inibiscono ogni avanzamento anche chiudendo la finestra, consultazione protetta senza mutazioni gestionali fino a risoluzione, rivalidazione requisiti, dispatcher canonico e commit protetti; coordinare pausa manuale, menù, decisioni e sicurezza SAVE-01, rispettare precedenze, mai ripresa indebita. Preservare pendenti e blocchi a riapertura, nessuna doppia risoluzione. Non trasformare scoperta automatica o avviso in scelta. Scelte risolte conservate selettivamente in sedi pertinenti, distinguere scelta da effetti immediati e risultati effettivamente osservati; nessuna causalità inventata o spoiler. Collegamenti precisi e bidirezionali con E03/E07/E09/E11, fonti e comandi unici, D09 protetta, vista tecnica/DEV distinte.

**Prima dell'implementazione:** audit dei 99 eventi della base e comunicazioni motori, criteri e storici reali, identità e persistenza avvisi, notifiche e dispatcher, pause e percorsi mutanti, misurazione peso salvataggi; definire i collaudi TD01–TD12 della specifica. Nessuna attestazione di implementazione, nessun nuovo epilogo o sistema di rinvio implicito. TEST-01 osservativo, regressione canonica obbligatoria. UI-01A ora approvato; audit e collaudi prima di implementare.

### Contratto permanente delle statistiche (A01–A12, STAT-01–STAT-12)

Applicare a ogni futura meccanica il [contratto STAT completo](../docs/specifiche/UI-01.md#contratto-permanente-stat): identità/unità/fonte (01), necessità (02), fonte unica (03), natura/aggregazione (04), visibilità E05 (05), tempo/copertura (06), territorialità/accessibilità (07), conservazione (08), rappresentazione essenziale (09), viste (10), consultazione non mutante (11), persistenza e test (12). Motivare non applicabilità; nessun nuovo grafico o storico automatico per ogni tecnologia; riusare fonti e componenti. Nessun indice artificiale, previsione certa, dato mancante convertito in zero o causalità dedotta dalla sola coincidenza temporale.

**Perimetro grafico:** A01–A05 C, A06–A09 A, A10 C, A11 A, A12 C. Grafici contestuali e osservatorio condiviso; demografia essenziale, scorte disponibili e andamento, distribuzione lavoro ultima alba e storico complessivo, numero strutture e capacità abitativa rispetto ai residenti; riepiloghi e registri per altre condizioni, risultati e manutenzione. Non cancellare approfondimenti C05/C07/C09/B06 o requisiti C04/C10/B09: storici pertinenti anche in forma tabellare/narrativa. Niente grafici sistematici per ogni professione/tipologia, contabilità analitica universale, cursori/zoom/annotazioni avanzati obbligatori. Confronti sintetici, due territori o due periodi compatibili; periodi rapidi/personalizzati e granularità adattiva. E07/E09/E11 e D09, leggibilità, unità e legenda, HTML autonomo. Vista tecnica complementare e DEV indipendente.

**Conservazione:** per metrica, fondamentali dalle origini con aggregazione multilivello; operative selettive; diagnostica limitata o corrente. Stati non sommati, flussi sommabili, rapporti con componenti/pesi, min/max e copertura ove pertinenti; nessuna media di medie non ponderata, nessun doppio conteggio. Durate e soglie prototipali non definitive; misurare byte e prestazioni IndexedDB, inventariare MetricsEngine, faunaMetrics, WorkDashboard e dipendenze operative prima di ridurre. Consolidamento incrementale atomico o equivalente SAVE-01, retry/reload senza perdita o duplicazione; non ridurre dati operativi, esperimenti, conoscenze, contatori o memorie fondamentali. Non creare registrazioni per semplice consultazione. B10 ed E04: accessibilità e ambiti reali, nessuna esposizione di stato corrente nascosto dei territori abbandonati; distinguere trasferimento, trasformazione, produzione, consumo; persone diverse da unità di lavoro. Formalizzare TA01–TA12 e riconciliazione operativa prima della candidata; TEST-01 osservativo, gate canonico e collaudo manuale mirato. Sei blocchi conclusi sul ramo design; nessuna implementazione anticipata.

### Contratto permanente dell'interfaccia grafica (F01–F06, GUI-01–GUI-12)

Applicare a ogni futura funzionalità il [contratto GUI completo](../docs/specifiche/UI-01.md#contratto-permanente-gui): identità cromatica (01), tipografia (02), riuso componenti (03), icone (04), densità/spaziature (05), desktop adattivo (06), comportamenti (07), visibilità E05 (08), leggibilità/accessibilità (09), separazione funzionale (10), offline/prestazioni/licenze (11), estendibilità e collaudo (12). F01 A, F02–F06 C; niente temi narrativi chiari o temi per macrosezione/epoca. Palette E05, mappa cartografica distinta, accenti funzionali con testo/simbolo e contrasto verificato; serif titoli principali/narrazione, sans-serif quantità/gestione/controlli, cifre allineate e precisione di presentazione distinta da calcoli. Font e dimensioni prototipali da verificare.

**Componenti e comportamento:** centralizzare proprietà grafiche (CSS condiviso) e componenti canonici, stesso simbolo/aspetto/comportamento per funzione; gerarchia dei pulsanti, testo esplicito per decisioni/azioni complesse, stati hover/focus/selezione/inattività/elaborazione pertinenti, protezioni SAVE-01. Sezioni espandibili con intestazione cliccabile e piccolo ▾/▴, riepiloghi e criticità visibili; priorità 0 come –, generale/ereditata/override locale distinguibili e ripristino singolo, override 0 non ereditato. Nessun comando alternativo, no spoiler o categorie vuote. Densità compatta operativa, ordinaria gestionale, narrativa ariosa; evitare contenitori ridondanti; comandi raggiungibili, scorrimento indipendente, ordine logico. Desktop/portatili: unica struttura adattiva alla viewport, Full HD riferimento, minimo 1280×720 candidato da verificare, limiti pannelli non definitivi, spazio aggiuntivo alla mappa. Ricordare disposizione pannelli laterali e fascia informativa superiore dopo riapertura, non espansioni interne/consultazione E09. Scala generale solo da valutare rispetto a zoom browser; avviso dimensioni insufficienti non bloccante, nessuna nuova pausa, decisioni e sicurezza accessibili. Vista tecnica e DEV riconoscibili e indipendenti.

**Metodo permanente:** individuare sede/fonte e visibilità, verificare riuso prima di creare componenti, motivare/documentare estensioni e non applicabilità, catalogo tecnico non menù giocatore (sede da audit, nessuna nuova sezione Atlante implicita). Rendering non ricalcola motori, nessuna formula o mutazione implicita; HTML autonomo offline, licenze font/icone e prestazioni verificate. Audit CSS, componenti, asset, contrasto, breakpoint/viewport, preferenze, DEV/Atlante; formalizzare TF01–TF06 e verifiche trasversali RICERCA-03/MIGRAZIONE-01/SAVE-01. Progettazione UI-01 66/66 conclusa sul ramo design: prima dell'implementazione audit complessivo e piano dei pacchetti con dipendenze e collaudi, candidata separata, TEST-01 osservativo, regressione canonica obbligatoria e collaudo manuale mirato, promozione soltanto autorizzata. Nessuna attestazione di implementazione o certificazione.
