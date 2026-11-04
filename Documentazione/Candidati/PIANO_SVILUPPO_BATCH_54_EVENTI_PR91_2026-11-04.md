# PR #91 — Sviluppo ampio del preparatore: 54 eventi tecnologici

Data: 2026-11-04. Base: `b6c30337d5d32b8f67f8aa0659f93e615c697f3e`. PR draft, nessun merge.

## Decisione di prodotto

**Obiettivo principale: 54/54 eventi tecnologici testabili da uno scenario DEV riproducibile**, non 54/54 simulazioni end-to-end già eseguite. Non confondere i due indicatori.

- **Testabile**: selezione da Atlante; preparatore dispone di un piano di prerequisiti con origini e motori espliciti; lo esegue mediante motori originali oppure mostra esattamente il blocco residuo; dopo predisposizione è possibile tentare attivazione canonica e controllare scelta/esito. Non dichiarare testabile un evento soltanto perché il preparatore visualizza il motivo del blocco.
- **Certificato E2E**: collaudo browser ha osservato, per evento, requisiti, guardia, attivazione, interfaccia, risoluzione/ack, effetti, ledger e reload.
- Stato attualmente certificato: **12/54** (il nuovo test sugli annunci di abitazioni/ripari al commit `b6c3033` è in verifica: non aumentare il numero senza test verde).

## Catalogo per motore

| Gruppo | Eventi | Motore | Azione condivisa |
|---|---:|---|---|
| Ripari, prime abitazioni | 8 | EquipmentEngine, EventSchedule59 | Adattatore ripari esistente; già 8 E2E |
| Conservazione | 5 | FoodLotEngine, TechnologyAttemptEngine | Adattatore di tentativi ed esito; introdurre supporto selezione ramo/campione |
| Cucitura pelli | 3 | SewingProbabilityEngine, TechnologyAttemptEngine | Prove, attrezzature, consumo, feedback, conferma |
| Depositi dedicati | 4 | StoragePressureHistory, TechnologyAttemptEngine | Pressione scorte, sequenza prove, feedback, conferma |
| Agricoltura | 11 | BotanicalKnowledge, TerritorialCrops, AgriculturalIntervention | Scoperta botanica, campo, crescita, cure, raccolti, cicli |
| Sale | 5 | SalineDepositEngine, SaltEvaporationEngine | Fonte reale, ricognizione, prova evaporazione, ripetizione |
| Annunci scoperte | 18 | Produttore specifico, TechnologyEngine, EventLab | Dispatcher/ack unificato; mai inventare conoscenza |

## Architettura richiesta

1. **Planner parametrico**, alimentato dai requisiti effettivi dei 54 eventi del catalogo e da un registro di `producer` condivisi; non scrivere 54 script personalizzati.
2. Ogni producer dichiara `family`, `supports`, `preconditions`, `prepare`, `simulate/replay`, `validate` e limiti. Riusa adattatori esistenti e invoca esclusivamente motori originali; le unità di lavoro, risorse, durate e scelte restano quelle canoniche.
3. **Sequenze a dipendenze**: prerequisite eventi e conoscenze; espandere la catena a ritroso con rilevamento cicli e report delle cause non supportate; eseguire in ordine topologico, su clone e con rollback se il passo non è verificabile.
4. **Modalità DEV soltanto**, Scenario naturale intatto, nessuna scrittura diretta di `discovered`, `confirmed`, `usefulResults`, `ledger` o esiti probabilistici. Seed deterministico per selezionare casi che passano/falliscono lo scheduler *originale*, senza variare la soglia.
5. Selezione evento -> rapporto visibile: `preparato`, `parzialmente preparato`, `bloccato`, `pronto per dispatcher`, `popup osservato`, `risolto`. Visualizzare prerequisiti mancanti con il relativo producer, non dichiarare completato un passaggio non eseguito.
6. Metodi tecnologici con ramo/sampling: non introdurre alterazioni alle regole di scelta campione; controllare `active.sample`, `plannedBranch` e `plannedOutcome`. Se un metodo non può produrre due prove utili, il piano deve esplicitarlo.

## Tre grandi blocchi di implementazione (non 54 mini-commit)

**BLOCCO A — Planner + produttori sperimentali**: unificare il percorso conservazione/cucitura/depositi e annunci relativi. Riutilizzare fermentazione e ripari; evitare collaudi ripetuti delle tecnologie già certificate.

**BLOCCO B — Produttori agricoltura + sale**: completare contatori da lavoro/campo/raccolto e ciclo saline via motori originali; modellare le stagioni e i vincoli geografici, mai prefabbricare l'esito.

**BLOCCO C — Produttore lavoro tecnologico probabilistico + annunci**: esperimenti autorizzati, lavoro reale, consumi, `TechnologyEngine.finishDay`, annunci `scoperta-*` solo dopo `discovered` autentico. Il primo test fermentazione è già verde; il test annunci abitazioni/ripari è nel checkpoint in verifica.

## Politica test ottimizzata

- **Durante lo sviluppo interno di ciascun blocco:** sintassi/strict build solo se cambia il sorgente HTML, controlli unitari rapidi e smoke su un producer. Nessuna suite Chromium completa ripetuta manualmente dopo ogni piccola modifica.
- **Alla chiusura di ciascun blocco:** UNA suite parametrica sulla totalità degli eventi del blocco con catalogo 91, più regressione dei gruppi già coperti; un report unico in cui ogni ID ha uno stato verificato. Non dichiarare CI verdi prima dei run effettivi.
- **Fine PR:** suite Chromium integrale per 54 eventi, test negativi rappresentativi per ogni famiglia, integrità 282 frammenti, compatibilità salvataggi e assenza di modifiche naturali.
- Il workflow `.github/workflows/verifica-fase5-modulare.yml` può continuare a proteggere i checkpoint pubblicati; ridurre **la frequenza dei commit**, non rimuovere la regressione obbligatoria dai checkpoint.
- Se il test probabilistico ancora in CI fallisce, correggerlo prima di inglobare il suo producer nel piano; non gonfiare i conteggi.

## Reporting di ogni blocco

Riportare: n. eventi **testabili realmente** prima/dopo, n. **E2E certificati** prima/dopo, blocchi e cause, motori riutilizzati, test effettivamente eseguiti, rischi; dist/manifest solo se necessari. Non usare il 25/91 della predisposizione come metrica di 54/54 testabili.

## Istruzione Codex / agente

**Sviluppa un blocco intero per sessione.** Non fermarti per chiedere conferma dopo ciascun evento. Commit a fine blocco coerente e verificato; niente merge in main. Parti dal planner condiviso e dai produttori sperimentali (Blocco A); implementa codice e test e non limitarti all'audit o al piano.
