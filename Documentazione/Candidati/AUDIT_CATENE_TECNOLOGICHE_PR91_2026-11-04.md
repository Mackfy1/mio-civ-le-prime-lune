# PR #91 — Audit indipendente delle catene tecnologiche e degli esiti (2026-11-04)

**Base verificata:** `fef3162dfb59fc44f8672990eefd46957f98fca5`; PR #91 `sviluppo/preparatore-scenari-dev-fase1`, ancora draft. **Solo analisi statica**: nessuna modifica applicativa, build o test Chromium eseguiti in questo audit.

## Tesi operativa

Non esiste una sola catena tecnologica uniforme. Il codice prevede almeno due percorsi distinti:

1. **Tentativi materiali governati da TechnologyAttemptEngine**: `cucitura-pelli`, `depositi-dedicati`, `conservazione-alimenti`; una decisione EventLab avvia la prova con costi e regione, il motore impiega lavoro/tempo, produce esito e osservazioni, una successiva decisione **esamina** il risultato e prove utili ripetute possono confermare un metodo. Solo allora la decisione di consolidamento può acquisire conoscenza.
2. **Sperimentazioni a progresso e probabilità di TechnologyEngine**: numerose altre tecnologie non botaniche. L'esperimento attivo consuma una quota dell'artigianato e risorse, accumula progresso; `finishDay` tira una probabilità canonica di scoperta una sola volta al giorno, dopo il lavoro di tutte le regioni. Non inventare un registro `TechnologyAttemptEngine` per queste tecnologie.

Agricoltura botanica, sale (`SaltEvaporationEngine`) e cucitura probabilistica richiedono percorsi specializzati: non considerarli automaticamente coperti dal primo adattatore.

## Mappa dei motori e delle invarianti

| Componente | Fonte / comportamento |
| --- | --- |
| `TechnologyAttemptEngine.start(state,t,method)` | `058-technologyattemptengine.jsfrag`: controlla regione, metodo, tentativo concorrente, risultato da esaminare e disponibilità risorse; riserva materiali **all'avvio**, campione reale per conservazione e snapshot dell'ambiente. Per la cucitura resetta il flag probabilistico readyDay dopo l'avvio. |
| `TechnologyAttemptEngine.stepRegion(r,shares)` | Consuma `shares.artigianato` per il lavoro residuo, accumula `elapsed`; completa solo se lavoro e `earliestCompletionDay` sono soddisfatti. La conservazione ha `workRequired=0` ma richiede comunque il trascorrere del tempo. |
| `TechnologyAttemptEngine.complete` | Determina `outcome`, `branch`, `observations`, `usefulResults`, `confirmed` dai metodi, condizioni e osservazioni precedenti; aggiunge il tentativo `done`, svuota `active` e pone `lastAttemptReviewed=false`. |
| `TechnologyAttemptEngine.ensure` | Normalizza strutture e dati legacy, ricostruisce contatori minimi da tentativi conclusi e la conferma dai requisiti canonici. Per depositi, **due prove utili non bastano** senza una prova utile del metodo `dedicated-raised-covered-space`. |
| `TechnologyAttemptEngine.focus` | Mantiene la regione d'origine quando vi è tentativo attivo, esito non esaminato o conferma: non scegliere sempre `main` se la regione cambia. |
| `EventLab` commit | `163-eventlab.jsfrag`: azioni `technology.attempt.start`, `technology.attempt.review` e `technology.discover` sono applicate nel commit della scelta; review consuma il risultato pendente, discover verifica anche `track.confirmed`, assenza tentativo attivo e risultato esaminato. |
| `ProjectCenter.snapshot` | `198-projectcenter.jsfrag`: UI derivata dai registri originali: tentativi attivi, `done` con `lastAttemptReviewed=false`, conoscenze `technologyProgress.discovered`; `projectResults` registra decisioni, NON risultati tecnologici. |
| `TechnologyEngine` | `055-technologyengine.jsfrag`: `experimentAvailable` e `experimentEnabled` distinti da `discovered`; il lavoro è un budget unico (~10% degli artigiani) suddiviso fra sperimentazioni, con spese materiali; `finishDay()` richiama anche `SewingProbabilityEngine.processDay()`. Non alterare la probabilità di scoperta, né dichiarare automaticamente note tecnologie con solo progresso. |

## Sequenza osservabile di una prova materiale

1. **Primo evento** (es. «Le pelli che non bastano», «Provviste esposte», «Alimenti che cambiano») viene scelto e risolto dal normale dispatcher; `technology.attempt.start` avvia un tentativo con un metodo. Verificare ledger e costo di apertura, senza avviare direttamente il tentativo su uno stato live se l'obiettivo è testare la scelta.
2. **Prova attiva**: `track.active.status='active'`, `startedDay`, `earliestCompletionDay`, `workRequired/workDone`, `sample` e `cost`. In Progetti deve figurare in corso. Il lavoro può essere limitato dalle altre attività.
3. **Conclusione**: soltanto `stepRegion` e `complete` aggiornano `track.attempts`, esito e osservazioni, impostando `lastAttemptReviewed=false`. Il risultato non è ancora stato *esaminato* dalla comunità. In Progetti va presentato come risultato da esaminare, senza rivelarne anticipatamente l'interpretazione.
4. **Esame**: evento di esito tramite `EventLab` con `technology.attempt.review`; passa `reviewed=true`, `reviewedDay`, `lastAttemptReviewed=true` una sola volta. Non scambiare esito materiale con tecnologia scoperta.
5. **Nuovo tentativo/conferma**: regole specifiche per ramo e metodo. `conservazione-alimenti` può confermare i rami essiccazione/affumicatura/fermentazione con **almeno 2 prove utili per ramo**; `cucitura-pelli` richiede almeno 2 utili **e** osservazioni di foratura, distanza e regolarità; `depositi-dedicati` richiede almeno 2 utili e prova utile di spazio separato rialzato e coperto. Questi controlli derivano da `complete/ensure`, non vanno riprodotti con contatori fittizi.
6. **Consolidamento e scoperta**: una *ulteriore* decisione canonica deve eseguire `technology.discover`, il cui handler verifica `confirmed`, assenza di prova attiva e review effettuata. `TechnologyEngine.discover` marca `discovered`, `discoveredDay` e specifici sblocchi. Gli eventi `scoperta-*` possono richiedere che la conoscenza sia già acquisita e non costituiscono scorciatoie di acquisizione.

## Distinzioni importanti e potenziali rischi

- Non usare `projectResults.status='decision-executed'` per certificare `attempt.done` o conoscenza acquisita.
- Non creare manualmente `track.confirmed`, `usefulResults`, `observations`, `lastAttemptReviewed` o `technologyProgress.discovered` solo per soddisfare i requisiti.
- I tentativi di conservazione fissano `environmentProfile`, `environmentSnapshot`, `plannedBranch` e `plannedOutcome` all'avvio; una successiva variazione meteo non deve retroattivamente modificarne l'esito.
- `track.lastAttemptReviewed=false` impedisce `start` di una nuova prova nelle tre famiglie fino alla vera decisione di esame.
- Regione: `TechnologyAttemptEngine.focus` preserva una prova in corso in un campo diverso dal più popoloso; salvare e ricaricare non deve cambiare campo di lavoro.
- Il ramo `salatura` è presente in `TechnologyEngine.definitions`, ma non compare fra `TechnologyAttemptEngine.preservationBranches`; **verificare il suo percorso specifico tramite sale e l'Atlante** prima di associare la salatura alle conferme di conservazione.
- Il percorso probabilistico dei ripari/edilizia e altri esperimenti ordinari rimane distinto dal ledger dei tentativi materiali. La scoperta probabilistica non deve essere sostituita da un successo deterministico DEV.
- `TechnologyEngine.finishDay` e `SewingProbabilityEngine.processDay` sono già collocati nell'ordine del tick: evitare una seconda chiamata giornaliera durante un replay.

## Proposta per il preparatore DEV

Un unico **orchestratore di fasi tecnologiche** con adapter per le varie sorgenti canoniche, non un adapter per evento.

**Prima tranche (più sicura e riutilizzabile):** testare l'intera catena `tentativo materiale → completamento → esame` per **una** tecnologia pilota, suggerita `conservazione-alimenti` o `depositi-dedicati`, che nel configuratore già dispone di un evento iniziale predisponibile. In test automatizzato, partire dall'evento canonico, effettuare la scelta tramite EventLab, creare una cronologia DEV **solo per il lavoro/tempo che effettivamente passa per TechnologyAttemptEngine.stepRegion**, e utilizzare il vero handler dell'esito per esaminare. Ogni fase deve essere validata dai lettori originali prima della pubblicazione del clone. Distinguere in report stati `active`, `done-unreviewed`, `done-reviewed`, `confirmed`, `discovered`.

**Seconda tranche:** ripetere un metodo idoneo e variarne la scelta secondo regole esistenti per dimostrare la conferma, quindi passare da un vero evento canonico di consolidamento. Non forzare ripetizioni dello stesso metodo in modo incoerente e non simulare scelte mai avvenute. È accettabile una fixture di partenza DEV **esplicitamente descritta** come storia pregressa costruita da vere transizioni, con provenance e log, ma non un ledger sintetico di eventi mai eseguiti.

**Terza tranche:** percorso probabilistico di `TechnologyEngine.experiment/finishDay`, con test favorevole e sfavorevole a PRNG controllato **solo nella suite**, conservando la probabilità originale; casi botanici e sale sono domini separati e vanno stimati dopo un audit mirato dei loro produttori.

## Collaudi mirati da preparare per Codex

1. Avvio positivo/negativo con risorse sufficienti, assenti, attrezzatura mancante, decisione già pendente e prova già attiva in un'altra regione.
2. Costi pagati **una sola volta** all'avvio; work `shares.artigianato` consumato una sola volta/alba, durata canonica; nessun completamento anticipato neppure con lavoro completo.
3. Risultato `done-unreviewed` persistente; seconda prova **rifiutata** prima della review; scelta esito unica e ledger unico; poi nuova prova ammessa.
4. Per conservazione: prova utile, parziale o inefficace in base al campione e all'ambiente registrati all'avvio; stato della qualità e sample coerenti dopo reload.
5. Due prove utili di conservazione stesso ramo, conferma, decisione canonica di consolidamento, `discoveredDay`, sblocco effettivo; controllo negativo con un solo utile.
6. Per cucitura: sequenza osservazioni `piercing-observed`, `margin-distance-confirmed`, `regular-spacing-confirmed` e >=2 utili; senza sequenza coerente nessuna scoperta.
7. Per depositi: 2 utili generiche senza `dedicated-raised-covered-space` non devono bastare; un test positivo con quel metodo utile e conferma.
8. Salvataggio e reload in tutte le fasi; `ProjectCenter.snapshot` deve mostrare stati differenti coerenti. Con catalogo intero attivo, nessun doppio popup o evento nel ledger.
9. Verifica assenza totale di replay/fixture sintetica in `Scenario naturale`; regressioni dei motori e del catalogo 91 eventi; nessuna alterazione della distribuzione delle probabilità.
10. Riportare per evento **prerequisiti**, **stato materiale**, **esito visto**, **scelta di esame**, **conferma**, **conoscenza acquisita**, **popup/ledger end-to-end** senza equipararli.

## Questioni ancora aperte, da risolvere con lettura mirata prima delle modifiche

- Mappatura esatta di `regione.tentativo_tecnologico_*` e `regione.evidenza_tecnologica` nelle estensioni `UnifiedConditionBridge511/EventAdapter`; verificare caso multi-regione.
- Individuare in CivEngine il punto di chiamata di `stepRegion` e `finishDay`, e la relazione con `EventLab` e `ProjectCenter` al primo tick post-replay.
- Verificare come la UI aggiorni `SuspendedTrials` in caso di esito pronto: non modificare la semantica delle decisioni rinviate.
- Verificare nella matrice e nel catalogo quale evento mostra ogni esito e ogni consolidamento, per prevenire duplicati e collisioni con altri eventi.
- Accertare se il ramo `salatura` richiede esclusivamente la filiera `SaltEvaporationEngine` (non dedurre dai nomi).

**Conclusione:** proporre a Codex prima il percorso **prova materiale → esito → esame** sul pilota, poi le conferme e il consolidamento, poi i motori probabilistici. Il presente documento risparmia la ricognizione generale dei motori, ma non sostituisce il collaudo esecutivo.

**Nessun merge in main.**
