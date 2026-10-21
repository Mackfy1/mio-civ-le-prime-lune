# Registro controlli ed equivalenza — 2026-10-21

## Controlli realmente eseguiti in questa fase

| ID | Tipo | Procedura | Risultato | Ambito |
|---|---|---|---|---|
| S-01 | statico su dati ufficiali | JSON.parse(unifiedCatalogData.json); conteggio mode | PASS: 44 record, 43 native-presentation, 1 registry (laboratorio-fuoco) | Solo censimento |
| S-02 | statico su dati ufficiali | JSON.parse(NativeSlotRegistry), estrazione oggetto da 23-registro-slot-nativi.js | PASS: 43 chiavi | Solo registro |
| S-03 | statico confronto | Differenza insiemistica tra 43 catalogo nativo, 43 registry, 43 righe di INDICE_CENSIMENTO.md | PASS: zero ID mancanti in ciascuna direzione | Non dimostra semantic coverage |
| S-04 | statico lettura codice | Traccia first-voice: SocialEngine.tick → firstVoiceEvent → SocialEngine.resolve → adoptInstitution → concatenamento | PASS: call graph ricostruito e trascritto | Non simula esecuzione |
| S-05 | statico lettura codice | Traccia institution-selection → addPhilosophy → SkillsEngine.update | PASS: chiamate e formule individuate | Non verifica valori runtime |
| S-06 | statico lettura codice | Traccia stock-first-memory → StockEngine.choose/plan → Politiche e flags | PASS: chiamate, default e override individuati | Non testa distribuzione reale |
| S-07 | statico lettura codice | Analisi OriginEngine.assign/activate/show, condizioni quattro Origini, effetto mandrie ed esploratori | PASS: schede con puntatori alle fonti originali | Non testa seed, migrazione fauna o spedizione |
| S-08 | statico lettura codice | Lettura WorkTutorial 306-422 e conservazione esatta delle sette varianti di show() | PASS: tutte le stringhe del sorgente archiviate | Non esegue UI o avanzamento alba |

Questi PASS attestano **corrispondenza statica o lettura verificabile**. Non sono test browser, gameplay, regressioni né comparazioni vecchio-vs-nuovo.

## Test progettati, NON ESEGUITI

| ID | Oggetto | Stato iniziale e azione | Output da confrontare | Stato |
|---|---|---|---|---|
| E-01 | memoria-scorte | Giorno 2→3, stock originDone=false, popolazione positiva | pending, precedenze, feed | Da eseguire |
| E-02 | memoria-scorte | Quattro scelte separate da stesso save pulito | policy, known, originDone, customs/memory/feed, scorte invariate al commit | Da eseguire |
| E-03 | memoria-scorte | Save legacy privo di stockTradition | normalization, originChoice partita-precedente, no replay | Da eseguire |
| E-04 | prima-voce | Giorno 11→12, stock completato | pending, intro, four choices, ordine | Da eseguire |
| E-05 | prima-voce | Quattro istituzioni, stessi dati iniziali | metadati, scores, next pending immediato, nessun effetto a risorse/coorti | Da eseguire |
| E-06 | criteri-guide | Quattro sottotipi × quattro scelte | ID, delta, selection, memory/feed, persistenza | Da eseguire |
| E-07 | criteri-guide | Apprendimento con valore >1 e attività praticata/non praticata | delta effettivi SkillsEngine, nessun moltiplicatore su perdite | Da eseguire |
| E-08 | resilienza | Doppio clic, reload tra le due decisioni | nessun doppio effetto, niente perdita di pending/velocità | Da eseguire |
| E-09 | integrità trasversale | Replay con veri salvataggi v1.61 e pilota v1.62 | regioni, coorti sesso/età, nutrizione, cibo, salute, lavoro, morale | Da eseguire |
| E-10 | personalizzazione | NativeSlots, UnifiedEvents, override foundation/nativeStartDay/reserveDays | presentazione coerente con ID e nessun secondo handler effetti | Da eseguire |

I vettori completi di prova sono descritti nelle schede dei tre eventi. Mancano ancora test runtime di tutti gli 8 contratti documentati; per i **restanti 35 contratti** mancano anche le schede approfondite. Le Origini e il Tutorial hanno ora piani test individuali statici, non test effettivi. Non dichiarare la compatibilità dei salvataggi certificata prima del confronto con partite reali.
