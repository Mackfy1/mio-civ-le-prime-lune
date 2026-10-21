# PR #18 — Audit migrazione nativi e collegamento a motori (candidata, NON promossa)

**Branch isolata:** `feat/atlante-studio-ui-20261021`. La base ufficiale `main` non è modificata.

## Perimetro e contabilità
- 43 contratti nativi censiti nel registro `NativeSlotRegistry`.
- 4 Origini e 1 Tutorial esclusi dall'editor, conservati nella baseline di validazione.
- 38 eventi nativi ammessi in biblioteca, distinti dagli eventi `registry`.
- **38 accessibili non significa 38 completamente parametrizzabili.**
- 20 contratti di decisione con ID di scelta stabile (11 sociali, 3 predatori, 5 spedizioni, 1 ritorno). Gli altri 18 contratti sono cronache, segnali, report o automatismi con proprietà e proprietari differenti.

## Mutazioni native effettivamente collegate prima e durante PR #18
- `SocialEngine`: `nativeStartDay`, `philosophyPoints`, `collectiveGuaranteePercent`, `foundation`, `customRules`, `tutelaPriority`, riforme `workReform`, `rationReform`, `guaranteeReform`, `hunterReform`, `stockReform`, `protectionReform`, `traditionWeights`.
- `FoodDistributionEngine`: `foodChoiceRules` e distribuzione eseguita dal motore originale.
- `StockEngine`: `reserveDays` (vincoli e soglie originali).
- `PredatorIncidentEngine`: `predatorRiskPercent`; nuovo `disabled` ammesso unicamente sui contratti `kind=predator`, verificato prima di creare `S.pending` e prima di registrare l'incidente. Non altera gli effetti del risolutore.
- Spedizioni e rilevazioni: `expeditionExtraDelay`, soglie `nativeThreshold` lette dagli adattatori originali.
- `CommunitySignals` e avvisi: soglie `nativeThreshold` laddove lette dagli adattatori originali.
- `returnSurvival` e altri campi certificati solo dove letti dal rispettivo motore. Un campo validato ma non letto non è automaticamente considerato un effetto eseguito.
- Per tutti i nativi: `title`, `text`, label/descrizione di scelte con ID invariato; varianti di presentazione di spedizione vincolate a fasi esistenti.

## Nuove funzionalità tecniche
1. **Rimozione editoriale reversibile:** la voce nativa ammessa può essere tolta dal catalogo e successivamente ripristinata nell'Archivio. Il codice motore sopravvive; il validatore non ricrea silenziosamente i cinque record nativi storici rimossi, ma garantisce ancora Tutorial/Origini fuori dall'editor.
2. **Disattivazione effettiva limitata:** solo eventi di incidente predatore, con flag booleano validato sia dal Gioco sia dall'Atlante. Per ogni altro nativo, la UI segnala esplicitamente la mancanza di certificazione e NON offre un pulsante fittizio.
3. **Cronologia decisioni native:** `UnifiedEventDispatcher`, dopo il successo dell'unico risolutore proprietario, registra nel ledger condiviso l'ID della scelta ottenuto da `NativeSlots.choiceId`, senza eseguire nuovamente l'effetto. `WeakMap` impedisce la ripetizione del medesimo oggetto decisione.
4. **Collegamenti misti:** un nativo decisionale può essere sorgente di prerequisiti per un evento programmabile; il destinatario resta programmabile. Sono validi ID nativi e `id#choiceId`; il lettore `civ.evento_completato` usa la storia effettivamente registrata nel Gioco. Due prerequisiti sul medesimo parametro ma con `context` differente sono distinti e non più rifiutati come duplicati.
5. **Controllo cancellazione:** l'editor mostra dipendenti con titolo/ID e chiede conferma, senza cancellare in cascata.
6. **Storia esistente:** le scelte native di salvataggi precedenti all'introduzione del ledger *non possono essere ricostruite retroattivamente*. Nessuna informazione mancante viene inventata.

## Vincoli irrisolti / NON certificati
- Gli oggetti nativi `activation` e `resolution` rimangono immutabili per garantire che i motori originali mantengano il controllo. Una condizione nuova generica, effetto aggiuntivo o differimento non diventa eseguibile su un nativo solo aggiungendo JSON.
- Per la maggior parte dei 38 nativi non sono ancora presenti contratti eseguibili per condizioni arbitrarie, scelte nuove/rimosse, effetti generici, destinatari liberamente cambiabili o nuovi collegamenti **entranti** a eventi nativi.
- Solo i tre incidenti predatore hanno un gate reale di disattivazione. Gli altri proprietari devono integrare un proprio controllo prima che il pulsante possa essere offerto.
- Gli eventi cronaca, segnali, report, migrazioni, caccia e stagioni NON hanno automaticamente una semantica di «scelta completata».
- Non assumere compatibilità certificata per ogni stato legacy o ogni interazione fra coorti, salute, lavoro, scorte, SocialEngine. Mancano prove esaustive per tutti i 38 nativi, inclusi casi di frontiera e fallimenti di salvataggio.
- Il protocollo `civ.evento_completato` riconosce ora le **nuove** decisioni native registrate; non forza un evento nativo a partire e non sostituisce le sue condizioni proprietarie.

## Prove automatiche
La workflow `.github/workflows/collaudo-studio-20261021.yml` esegue build offline, lint/parser, test UI Chromium, salvataggio HTML, cronaca predatori, export/import Studio→Gioco, `test_editor.mjs`, `test_readers.mjs`, `browser_probe.py`. I nuovi test controllano rimozione/ripristino catalogo nativo, toggle predatori, mancata attivazione, collegamento nativo→programmabile, ID ramo, assenza di doppia risoluzione, lettura condizione reale, conservazione del ledger dopo `normalizeSave`.

**Importante:** vedere la conclusione GitHub Actions sulla *SHA finale* prima di attribuire «PASS». Le prove sopra sono descrizioni di test aggiunti, non un certificato universale. `main` non deve essere aggiornata o promossa automaticamente.