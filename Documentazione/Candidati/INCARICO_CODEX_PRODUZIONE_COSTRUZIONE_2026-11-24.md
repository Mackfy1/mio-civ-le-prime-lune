# Incarico Codex — Integrare Produzione e Costruzione come professioni autonome

**Aggiornamento:** implementato e verificato con collaudo essenziale. Vedere `COLLAUDO_PRODUZIONE_COSTRUZIONE_2026-11-24.md`; approvazione visiva e promozione ancora in attesa.

**Ramo:** `sviluppo/ricerca02-evaporazione-sale`; PR #92 deve restare in bozza. Nessun merge in `main` e nessuna promozione della candidata senza test manuale dell'utente.

## Fonti da leggere PRIMA del codice

1. `Documentazione/Candidati/PROGETTAZIONE_DIRETTIVA_PRODUZIONE_2026-11-24.md` (decisioni approvate)
2. `Documentazione/Candidati/AUDIT_LAVORO_NUOVA_PRODUZIONE_2026-11-24.md`
3. `Documentazione/Candidati/ANALISI_PRIORITA_NOVE_PROFESSIONI_2026-11-24.md`
4. `Documentazione/Candidati/PROGETTAZIONE_OPERATIVA_PRODUZIONE_COSTRUZIONE_2026-11-24.md`
5. `Documentazione/PROTOCOLLO_COLLAUDO_ESSENZIALE.md`
6. Registro UI-01–UI-15 e rapporto UI del 24 novembre, per **preservare** le modifiche e non perdere NAR-15 (narrativa preistorica) ancora da implementare.

## Lavoro richiesto

### Fase A — Completa l'audit di dipendenze

Localizza effettivamente `baseState`, `S.unlocked`, `allowedActions`, `renderPriorities`, `effectivePriorities`, priorità globali e locali, salvataggi, coorti, contratti Atlante, statistiche, ogni luogo in cui Artigianato assume la costruzione o Estrazione assume l'evaporazione. Registra l'analisi concisamente nel rapporto di sviluppo, *non* in enormi log. Identifica eventuali eccezioni del lavoro d'emergenza e delle prove sperimentali.

### Fase B — Due professioni autonome

Aggiungi `produzione` e `costruzione` a `WORK_NAMES` e ai livelli collegati (etichette, priorità, lavoro, consuetudini, selettori, coorti, metriche, grafici, contratti eventi), senza alterare formule di peso (`priority 1 => 1`, 2=>1/2, 3=>1/3, 4=>1/4, 0 inattiva). La professione senza attività eseguibili deve essere inattiva per il riparto. Nessuna attivazione prematura di Produzione prima della tecnologia o priorità 0 modificata arbitrariamente.

### Fase C — Evaporazione come Produzione, con lavoro per fasi

- Direttiva propria Produzione, riquadri leggibili/espandibili per lavorazioni tecnologicamente conosciute, separata da Estrazione.
- Usa esclusivamente `shares.produzione`, mai `shares.estrazione`. Conserva la tecnologia e la catena di scoperta.
- Macchina a stati e progressi parziali: sole 1 preparazione + attesa minima di 10 albe senza lavoro + 0,2 raccolta; fuoco lavoro totale di 3 distribuito in almeno 2 albe attive, mantenendo proposta 1 preparazione / 2 riscaldamento salvo incompatibilità motivata. Non imporre 3 lavoro in una sola alba; se una quota giornaliera è minore, registra progresso reale parziale.
- Solo lavoro eseguito consuma risorse; sospensione in caso di legna o quota insufficienti, nessuna produzione gratuita. Legna nominale 0,8 per lotto al fuoco completato con percorso base; nel primo modello distribuire in proporzione alla fase riscaldamento e rendere esplicita la semplificazione. **Non aggiungere nuovi costi per riaccensione o perdite non concordati**, annotare eventuali problemi fisici.
- Per fuoco, nessuna maturazione automatica per sola scadenza del calendario. Per sole, l'attesa è fisica, ma la raccolta resta lavorativa. Stabilire correttamente comportamento con priorità 0, cambio metodo a lotto avviato, sorgente indisponibile, più regioni, salvataggio a metà fase.
- Esiti, clima e rendimenti già definiti restano invariati salvo necessità tecnica documentata. Mantieni la produzione sale solido con Estrazione.

### Fase D — Costruzione e manutenzione

- La quota autonoma `shares.costruzione` finanzia nuove opere, ampliamenti, manutenzione e riparazioni; `shares.artigianato` rimane esclusiva per oggetti e attrezzature. Evita duplicare i motori `EquipmentEngine`, `InfrastructureTerritorialWear`, `ConstructionPlanningEngine`, `InfrastructureTechniqueEngine`.
- Conserva usura passiva senza costo lavorativo; qualsiasi manutenzione/riparazione *attiva* deve usare lavoro dei Costruttori. Non introdurre riparazioni automatiche gratuite.
- Proponi/implementa una politica di ripartizione interna fra manutenzione e nuove costruzioni **visibile e controllabile**, senza scelta nascosta che consuma sempre la quota; utilizza dove possibile priorità delle infrastrutture già esistenti.
- Il costo materiale, avanzamenti a lotti, riduzioni da tecnologia, regole di ripari e sicurezza rimangono invariati salvo adattamenti esplicitamente giustificati.
- Individua l'eventuale lavoro per ripari d'emergenza, smontaggio e traslochi; nessuna duplicazione o attività senza budget. Mantieni invariata la logica del deterioramento.

### Fase E — UI, informazioni e non-regressione

- Mostra le nove professioni solo se sbloccate, priorità generale e per regione, descrizioni corrette. Direttiva Produzione e Direttiva Costruzione hanno controlli coerenti con il resto.
- `workByActivity` e grafici contano Produzione e Costruzione **una sola volta**; le sotto-voci evaporazione/manutenzione sono dettagli non additivi.
- Diagnosi di blocco distinguono lavoro insufficiente, combustibile, attesa passiva e indisponibilità materiali.
- Preserva tutte le correzioni UI e le conoscenze preistoriche; la revisione NAR-15 può essere incorporata solo se chiaramente distinta, senza mostrare misure moderne al giocatore.

### Fase F — Collaudi essenziali

Compila, verifica manifest e integrità, contratti dei motori, alcuni test deterministici mirati, un'integrazione breve. Casi obbligatori: 9 professioni, tutte priorità uguali, priorità zero, solo Produzione attiva con Estrazione ferma e viceversa, consumo legna/lavoro per fasi, pause e ripresa, sole senza lavoro nei giorni di attesa, costruzione senza artigianato, artigianato senza costruzione, usura/manutenzione, coorti e consuetudini, più regioni, salvataggio e ricaricamento. **No campagne naturali lunghe o suite Chromium cumulative** salvo fallimento concreto. Utente farà il collaudo visivo.

## Output atteso

Commit sul ramo, PR #92 sempre in bozza, HTML completo candidato nuovo, manifest aggiornato, breve rapporto con esito dei test, diff ragionato e limiti noti. Non fare merge in main. Se una scelta di comportamento importante fosse indeterminata, scegliere la soluzione conservativa coerente con la specifica e **documentarla come ipotesi**, senza alterare meccaniche precedentemente concordate di nascosto.
