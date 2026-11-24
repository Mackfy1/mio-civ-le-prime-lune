# PR #91 — Pacchetto di ripartenza Codex (2026-11-04)

**Scopo**: sessione successiva al reset della finestra Codex. **Stato al checkpoint**: ramo `sviluppo/preparatore-scenari-dev-fase1`, head iniziale `982d43cb8cfa33ae15b0c3dddfc27aa8823e160e` (audit documentale; codice applicativo `fef3162`). PR #91 **draft**, base `sviluppo/audit-requisiti-91-eventi`; **non effettuare merge su main**. Prima di iniziare, rileggere l'head effettivo ed evitare di ripartire da una SHA ormai superata.

## Letture obbligatorie (già individuate, non ricominciare dall'intero repository)

- `Documentazione/STATO_PROGETTO.md`
- `Documentazione/ISTRUZIONI_IA.md`
- `Documentazione/ARCHITETTURA.md`
- `MANIFEST.json`, `ModularizzazioneFase5/manifest.json`
- **Audit specifico**: `Documentazione/Candidati/AUDIT_CATENE_TECNOLOGICHE_PR91_2026-11-04.md`
- Matrice: `Documentazione/Candidati/MATRICE_COPERTURA_PR91.md`
- Rapporto corrente: `Documentazione/Candidati/COLLAUDO_PREPARATORE_SCENARI_PR91.md`

L'HTML standalone è un **prodotto compilato** da 282 frammenti `ModularizzazioneFase5/src/`: modificare i sorgenti, poi ricompilare con `ModularizzazioneFase5/tools/build.py`, non editare la distribuzione.

## Scope del primo commit (MVP: un flusso completo, non tutte le tecnologie)

**Tecnologia pilota**: `conservazione-alimenti`.

Sequenza canonica da verificare:
1. `conservazione-alimenti-primo-tentativo` — popup e scelta reali con tutti i 91 eventi attivi; il codice esistente già sa predisporre il deterioramento e raggiungere l'evento.
2. `EventLab` esegue `technology.attempt.start`: controlli e costi originali `TechnologyAttemptEngine.start`, campione vero `FoodLotEngine`, metodo scelto dal giocatore e ambiente fissato al momento dell'inizio. **Non scegliere per il giocatore un metodo non selezionato**.
3. Creare un replay **DEV-only su clone** che avanzi dal tentativo attivo al suo termine attraverso `TechnologyAttemptEngine.stepRegion` e `complete`. Per conservazione il lavoro materiale della prova è 0, ma la durata è obbligatoria. Non generare tick naturali fittizi, raccolti, consumi o altre decisioni; non cambiare il risultato predeterminato `plannedOutcome`.
4. Rendere eleggibile e aprire tramite dispatcher il vero `conservazione-alimenti-esito`. Il motore registra il risultato **prima** della decisione, che deve effettuare `technology.attempt.review` nel normale handler, una sola volta.
5. Testare `ProjectCenter.snapshot` in tutte le fasi `active`, `done-unreviewed`, `done-reviewed`, senza attribuire automaticamente `confirmed` o `discovered`.

**Non implementare nel primo commit** la conferma a due prove, il consolidamento, la scoperta di tutti i rami, la cucitura, i depositi o le sperimentazioni probabilistiche, a meno che il MVP sia già stabile, testato e resti budget. Consegna un checkpoint funzionante anziché un lavoro grande a metà.

### Regole di gioco da conservare
- `TechnologyAttemptEngine.start` controlla regione originaria, tentativo attivo e `lastAttemptReviewed`, paga i costi una sola volta, riserva un campione coerente e imposta `earliestCompletionDay`.
- `stepRegion` sottrae la quota lavoro dal pool condiviso quando necessaria e conclude solo a tempo/lavoro raggiunti; `complete` scrive `attempts`, `outcome`, `observations`, `usefulResults` e `lastAttemptReviewed=false` (da non impostare manualmente).
- `technology.attempt.review` è **una scelta** eseguita da EventLab; `ProjectCenter.projectResults` registra le scelte, non certifica un successo tecnologico.
- `TechnologyEngine.discover` e `scoperta-*` sono stadi posteriori e separati.
- In `Scenario naturale` non applicare alcun adapter; non falsificare ledger né eventi e non cambiare i 91 eventi canonici o le 176 condizioni.
- Il rollback deve lasciare identiche data, scorte, lotti, tecnologie e registro quando il replay è impossibile.
- La scelta di esito è del giocatore, non dell'adattatore. Eventuali fixture controllate sono solo dati di test, dichiarati esplicitamente.

## File bersaglio per l'implementazione

- `ModularizzazioneFase5/src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`: registry `scenarioAdapters`, `prepareScenarioRequirements`, commit del clone e report.
- `058-technologyattemptengine.jsfrag`: usa i metodi esistenti `start/stepRegion/complete/focus`; modificare solo se un difetto comprovato lo richiede.
- `163-eventlab.jsfrag`: handler canonico `technology.attempt.start/review/discover`, dispatcher, ledger; **evitare modifiche se non indispensabili**.
- `198-projectcenter.jsfrag`: vista derivata dai registri, non inventare nuovi stati persistenti.
- `150-eventlabrules.jsfrag` e contratti `UnifiedConditionBridge511/EventAdapter`: verificare condizioni `conservazione-alimenti-esito` con `EventLabRules.preview`.
- `ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py`: estendere la suite Chromium già esistente, non aggiungere un secondo runner duplicato.

## Test chiave e criteri di accettazione

- **Positivo**: da una partita di prova con catalogo intero, evento iniziale → scelta → prova `active` → esatta durata canonica → `done-unreviewed` → popup esito → scelta `review` → `done-reviewed`; effetti e ledger corretti.
- **Negativo tempo**: alla prima alba non ancora sufficiente, prova ancora attiva e esito non eleggibile.
- **Negativo duplicazioni**: save/reload in `active`, `done-unreviewed`, `done-reviewed`; nessun replay ripetuto, nessuna seconda detrazione o secondo ledger.
- **Negativo vincoli**: campione mancante, scorte insufficienti, tentativo concorrente, regione non più valida e blocco del nuovo tentativo prima dell'esame.
- **Risultato**: `plannedOutcome`, ramo e osservazioni corrispondono alle condizioni fissate in partenza; nessuna conclusione inventata dalle UI.
- **Regressione naturale**: stesso catalogo, nessuna preparazione se `mode='natural'`, primo tick ordinario successivo integro.
- **Report**: distinguere requisiti preimpostati, eleggibilità evento, popup aperto, scelta registrata e verifica di persistenza. Non aumentare la copertura dei 91 se il nuovo adapter non rende davvero soddisfacibili condizioni del catalogo.

Eseguire test mirati mentre si lavora; una sola build finale strict, integrità, contratti e suite browser pertinenti. Aggiornare HTML candidato, `ModularizzazioneFase5/manifest.json`, matrice e rapporto solo dopo modifiche effettive. Se il MVP non passa, fermarsi, documentare causa riproducibile e lasciare la PR draft.

## Sessioni successive (solo dopo MVP positivo)

1. Ciclo **due prove utili dello stesso ramo → review di ciascuna → conferma `confirmed`** secondo `TechnologyAttemptEngine`.
2. Decisione canonica `conservazione-consolidamento-essiccazione` (poi affumicatura/fermentazione) → `technology.discover` → `scoperta-*`, con verifica dei vincoli di conoscenza e del primo tick ordinario.
3. Riutilizzo del controller per `depositi-dedicati` (metodo specifico `dedicated-raised-covered-space` richiesto) e `cucitura-pelli` (osservazioni sequenziali per foratura/distanza/regolarità).
4. Studi separati per tecnologie a progresso `TechnologyEngine.experiment/finishDay`, botanica, sale e produttori dei 27 segnali nativi.

## Commandi di orientamento (non una lista di audit da rieseguire)

```bash
git status --short
git rev-parse HEAD
python -B ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py
python -B ModularizzazioneFase5/tools/test_cronologia_sintetica_dev.py --matrix Documentazione/Candidati/MATRICE_COPERTURA_PR91.md
```

L'ultimo comando **riscrive la matrice**: eseguirlo solo quando la classificazione o il test di attivazione sono cambiati.

**Definition of done della prima finestra:** un commit coerente con prova `conservazione-alimenti` da `active` a `done-reviewed`, test positivo + negativo + reload con i 91 eventi, report breve, CI verde e **nessun merge**.
