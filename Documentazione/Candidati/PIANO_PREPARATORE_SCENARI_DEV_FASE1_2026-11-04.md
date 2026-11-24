# Preparatore automatico di scenari DEV — Fase 1 (PR di implementazione)

**Stato:** specifica iniziale; codice ancora da implementare e collaudare.  
**Dipendenze:** PR #90 (audit dei 91 eventi) → #89 → #88 → #87 → #86. Base temporanea `sviluppo/audit-requisiti-91-eventi`. Nessun merge in `main`.

## Decisione di prodotto concordata

Il giocatore non deve modificare individualmente i requisiti tecnici di ogni evento. **Modalità predisposta**: sceglie l'evento in Atlante, il sistema propone una configurazione semplice e, dopo che l'utente l'ha eventualmente modificata e confermata, prepara **automaticamente** le condizioni tecniche verificabili **attraverso adattatori autentici dei motori**. **Modalità naturale**: nessuna preparazione sintetica dei requisiti; il motore verifica la partita come si presenta. I due risultati devono essere sempre distinti.

Obiettivo: scenario DEV *internamente coerente*, non un bypass dei controlli EventLab o una dichiarazione artificiale di successo.

## Perimetro della Fase 1

Questa PR implementa prima di tutto il **motore/planner di preparazione**, lo schema di tracciamento, la diagnostica e il collegamento con il flusso Atlante → Gioco già introdotto dalle PR #87–#88. Implementa **solo adattatori realmente verificati** per una famiglia circoscritta (iniziare da conservazione degli alimenti; includere cucitura/pelli e depositi solo dove gli invarianti siano certi dopo audit del relativo motore). Se un adattatore richiede inventare eventi storici, estrazioni probabilistiche o modificare una cache derivata senza origine coerente, marcarlo `non_supportato` in questa PR, senza inserirlo di nascosto.

**Prima di scrivere adattatori:** leggere `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `ModularizzazioneFase5/manifest.json` e l'audit `Documentazione/Candidati/AUDIT_REQUISITI_91_EVENTI_2026-11-04.md`. Ispezionare API e invarianti di `NormalizedPracticeEngine`, `TechnologyAttemptEngine`, `FoodLotEngine`, `SewingProbabilityEngine`, `CivEngine`, `EventLabRules`, `EventSchedule59`, `ProjectCenter`, `SocialEngine`, `save/normalizeSave`. Nessun setter fittizio.

## UX

1. **Prepara partita di test** dall'Atlante apre il configuratore esistente con nome dell'evento, impostazioni semplici già disponibili e il riepilogo del preparatore.
2. Due modalità chiare:
   - **Scenario predisposto** (default quando si arriva da «Prepara partita di test»): applica le modifiche dell'utente, poi usa gli adapter supportati e solo allora tenta una volta l'evento bersaglio. Non alterare casualità e calendario.
   - **Scenario naturale**: non applica adapter sintetici; mantiene i parametri configurati dall'utente e verifica normalmente l'eleggibilità. Nessun evento viene garantito.
3. Evitare di visualizzare decine di campi per esperienza, contatori derivati, registri, ready flags e scelta esiti. I dati tecnici possono comparire soltanto in un **riepilogo compatto di diagnostica** (per esempio `preparato`, `già soddisfatto`, `non supportato`, `non soddisfatto`). Espandere i dettagli solo su richiesta. Non dichiarare «preparato» prima che lo stato reale sia stato verificato dopo l'applicazione.
4. Le scelte manuali restano editabili; non sovrascriverle silenziosamente (inclusi i valori necessari a un evento, se l'utente decide di lasciarli insufficienti). In presenza di conflitto, segnalare quale requisito rimane incompatibile e perché.
5. **Partenza normale** e salvataggi non sintetici non devono essere toccati. Se si entra nel configuratore manualmente senza evento bersaglio, non attivare preparazione automatica.

## Contratto dati e fase di applicazione

Definire contratto versionato per `scenarioPreparation`: `eventId`, `mode` (`prepared` o `natural`), `plan` con requisiti richiesti, `applied`/ `skipped`, origini e invarianti, `validation` (esito reale EventLabRules più guardie disponibili), `attempt` collegato al ledger di PR C. Vietato persistere funzioni/codice e duplicare gli eventi del catalogo.

Sequenza obbligatoria:
- Atlante verifica ID e sincronizzazione catalogo; genera suggerimenti trasparenti, senza mutare `S` della partita corrente.
- Utente modifica e conferma il draft.
- Il Gioco crea il **nuovo** scenario e applica il draft con gli engine originali.
- Soltanto se modalità `prepared`, eseguire adapter supportati in ordine dichiarato **prima** di `MioCivEventTestV5.attemptNewScenario()`. Per modalità `natural` saltarli tutti.
- Validare e registrare lo stato ottenuto *dopo* gli adapter; distinguere `soddisfatto`, `mancante`, `non_supportato`, `incerto`.
- Il singolo tentativo originale usa `EventLab.evaluateNow(null,{id})` senza allargare i candidati, bypassare `day.gte`, `EventSchedule59.assess` o guardie native. Distinguere probabilità sfavorevole da prerequisiti mancanti.
- Persistenza: non ripetere adapter o tentativo dopo reload. Se un passaggio fallisce, fallire senza esito falso, senza lasciare una partita corrompibile o decisioni duplicate; documentare rollback/sicurezza.

**Date e storia:** la nuova partita parte all'alba 1. Non alterare soltanto `S.day` per sbloccare un evento: se il tempo è un requisito, segnalarlo non supportato fino a un adattatore calendario coerente. Non fabricare ledger di eventi precedenti né una cronologia di eventi risolti. Non impostare manualmente `SewingProbabilityEngine.readyDay` per simulare un tiro riuscito: verificare invece se il dominio offre un percorso di preparazione di fixture conforme; altrimenti `non_supportato`.

## Prima tranche raccomandata e criteri di prova

### Conservazione: `conservazione-alimenti-primo-tentativo`
Condizioni dichiarative: `regione.esperienza_conservazione_albe >= 5`, `civ.conservazione_sperimentabile = true`, nessun tentativo attivo o da raccontare. Mappare da registri originali quando disponibili; verificare precondizioni alimentari e rimandi a progetti precedenti. Se il contatore è un derivato storico e non esiste API per sintetizzarlo coerentemente, non modificarlo arbitrariamente: fornire diagnosi e un adapter di prova controllato soltanto se giustificato.

### Cucitura: `cucitura-pelli-primo-tentativo`
Esperienza storica/recente, albe per sottocategorie, attrezzature, stato tentativo **più guardia `SewingProbabilityEngine.ready()`**. Il raggiungimento delle soglie `state.check` non basta; senza un adattatore affidabile per la guardia segnalare chiaramente che lo scenario è solo parzialmente preparabile.

### Depositi: `depositi-dedicati-osservazione`
Esperienza crafting/construction, autonomia alimentare, quota protetta, assenza di tentativi; verificare coerenza della contabilità alimentare e dei registri del lavoro. Nessun progresso storico inventato.

## Collaudi

- Per ogni requisito con adapter: verifica positiva, negativa, modifica utente incompatibile, salvataggio/ricaricamento, invarianti delle coorti, risorse e ledger; nessun secondo tentativo.
- Stesso evento in modalità predisposta/naturale: nessuna preparazione in modalità naturale.
- Esempi 1: conservazione alimentare se supportabile; 2: cucitura con guardia supplementare; 3: depositi con più domini; 4: evento sociale `day.gte` (non basta fissare day); 5: evento con triggerSource (non supportato in questo percorso).
- Nessuna regressione dei 91 eventi, popup PR #89, eventi rinviati/ripresi, PR #88, salvataggi storici, CORS/file HTML unico, JSON profili PR #86.
- Build 282 frammenti; contratti, pipeline locale, 27 asserzioni integrazione, 18 controlli Chromium e test mirati. Segnalare test realmente eseguiti/non eseguiti, risultati e problemi residui. Non forzare dati per far passare test.
- Collaudo manuale su HTML candidato, prima di merge.

## Consegnare

Codice modulare, HTML candidato ricompilato, manifest, rapporto aggiornato che distingua adapter **realmente operativi** da quelli soltanto progettati. Non fare merge in `main` e mantenere PR in bozza. Questa specifica non autorizza la modifica di probabilità/regole di gameplay o la creazione di storie fittizie spacciate per partita naturale.

**Criterio finale:** semplicità dell'interfaccia e onestà del motore: il preparatore configura solo ciò che può dimostrare coerente; gli altri requisiti restano esplicitamente non supportati finché non si aggiunge un adapter verificato.
