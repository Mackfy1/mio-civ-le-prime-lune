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

I vettori completi di prova sono descritti nelle schede dei tre eventi. Mancano ancora test runtime di tutti i 16 contratti documentati; per i **restanti 27 contratti** mancano anche le schede approfondite. Le Origini e il Tutorial hanno ora piani test individuali statici, non test effettivi. Non dichiarare la compatibilità dei salvataggi certificata prima del confronto con partite reali.


## Matrice definitiva delle prove da eseguire per tutti i 43 contratti

**Tutte le 43 prove seguenti sono SOLO PROGETTATE, stato NON ESEGUITO.** Sono riproduzioni distinte; i controlli statici S-01–S-08 sopra non vanno conteggiati come prove eseguite.

| Test | Scheda / ID | Prova richiesta | Stato |
|---|---|---|---|
| T-001 | [`prima-voce`](eventi/prima-voce.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-002 | [`primo-patto`](eventi/primo-patto.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-003 | [`uno-molti`](eventi/uno-molti.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-004 | [`predatore-caccia`](eventi/predatore-caccia.md) | Riprodurre presenza fauna, location, RNG e 3 decisioni; confrontare ferite, coorti, lavoro | **NON ESEGUITO** |
| T-005 | [`sped-sentiero`](eventi/sped-sentiero.md) | Riprodurre fase/terreno/pressione, 3 scelte e rientro; confrontare ritardi, perdite e osservazioni | **NON ESEGUITO** |
| T-006 | [`un-animale-nei-dintorni`](eventi/un-animale-nei-dintorni.md) | Trigger note() e interpolazione, nessuna mutazione causata dal rendering | **NON ESEGUITO** |
| T-007 | [`la-vita-segue-il-suo-corso`](eventi/la-vita-segue-il-suo-corso.md) | Trigger note() e interpolazione, nessuna mutazione causata dal rendering | **NON ESEGUITO** |
| T-008 | [`prelievo-scorte-spedizione`](eventi/prelievo-scorte-spedizione.md) | Trigger note() e interpolazione, nessuna mutazione causata dal rendering | **NON ESEGUITO** |
| T-009 | [`rimedi-insufficienti`](eventi/rimedi-insufficienti.md) | Tutte le soglie, severità, letture reali e nessuna modifica dello stato | **NON ESEGUITO** |
| T-010 | [`morale-fragile`](eventi/morale-fragile.md) | Tutte le soglie, severità, letture reali e nessuna modifica dello stato | **NON ESEGUITO** |
| T-011 | [`spedizione-richiede-attenzione`](eventi/spedizione-richiede-attenzione.md) | Tutte le soglie, severità, letture reali e nessuna modifica dello stato | **NON ESEGUITO** |
| T-012 | [`avvicinarsi-dell-inverno-v1-42`](eventi/avvicinarsi-dell-inverno-v1-42.md) | Tutte le soglie, severità, letture reali e nessuna modifica dello stato | **NON ESEGUITO** |
| T-013 | [`fame-cibo-disponibile-ma-protetto`](eventi/fame-cibo-disponibile-ma-protetto.md) | Tutte le soglie, severità, letture reali e nessuna modifica dello stato | **NON ESEGUITO** |
| T-014 | [`sped-acqua`](eventi/sped-acqua.md) | Riprodurre fase/terreno/pressione, 3 scelte e rientro; confrontare ritardi, perdite e osservazioni | **NON ESEGUITO** |
| T-015 | [`sped-orientamento`](eventi/sped-orientamento.md) | Riprodurre fase/terreno/pressione, 3 scelte e rientro; confrontare ritardi, perdite e osservazioni | **NON ESEGUITO** |
| T-016 | [`sped-fauna`](eventi/sped-fauna.md) | Riprodurre fase/terreno/pressione, 3 scelte e rientro; confrontare ritardi, perdite e osservazioni | **NON ESEGUITO** |
| T-017 | [`peso-riforma`](eventi/peso-riforma.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-018 | [`sped-isolamento`](eventi/sped-isolamento.md) | Riprodurre fase/terreno/pressione, 3 scelte e rientro; confrontare ritardi, perdite e osservazioni | **NON ESEGUITO** |
| T-019 | [`predatore-campo`](eventi/predatore-campo.md) | Riprodurre presenza fauna, location, RNG e 3 decisioni; confrontare ferite, coorti, lavoro | **NON ESEGUITO** |
| T-020 | [`predatore-raccolta`](eventi/predatore-raccolta.md) | Riprodurre presenza fauna, location, RNG e 3 decisioni; confrontare ferite, coorti, lavoro | **NON ESEGUITO** |
| T-021 | [`memoria-scorte`](eventi/memoria-scorte.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-022 | [`oltre-visibile`](eventi/oltre-visibile.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-023 | [`primo-boccone`](eventi/primo-boccone.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-024 | [`confini`](eventi/confini.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-025 | [`via-forza`](eventi/via-forza.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-026 | [`peso-scelta`](eventi/peso-scelta.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-027 | [`criteri-guide`](eventi/criteri-guide.md) | Riprodurre trigger e ogni scelta disponibile, confrontare S.social, motori derivati e save/reload | **NON ESEGUITO** |
| T-028 | [`campo-abbandonato`](eventi/campo-abbandonato.md) | Ritorno campo abbandonato con/no route, popolazione, età e merci dopo reload | **NON ESEGUITO** |
| T-029 | [`origine-esploratori`](origini/origine-esploratori.md) | Stesso seed e world, assegnazione, prologo e reload, nessun doppio world/fauna/persone | **NON ESEGUITO** |
| T-030 | [`origine-mandrie`](origini/origine-mandrie.md) | Stesso seed e world, assegnazione, prologo e reload, nessun doppio world/fauna/persone | **NON ESEGUITO** |
| T-031 | [`origine-nuove-terre`](origini/origine-nuove-terre.md) | Stesso seed e world, assegnazione, prologo e reload, nessun doppio world/fauna/persone | **NON ESEGUITO** |
| T-032 | [`origine-oltre-orizzonte`](origini/origine-oltre-orizzonte.md) | Stesso seed e world, assegnazione, prologo e reload, nessun doppio world/fauna/persone | **NON ESEGUITO** |
| T-033 | [`tutorial-lavoro`](tutorial/tutorial-lavoro.md) | Sei step e risultati veri con nuove/vecchie partite, direttive e coorti invariate | **NON ESEGUITO** |
| T-034 | [`condizioni-avverse`](eventi/condizioni-avverse.md) | Validare trigger senza pending, emissione/ritardo e trasferimento delle conoscenze al rientro | **NON ESEGUITO** |
| T-035 | [`tracce-nel-territorio`](eventi/tracce-nel-territorio.md) | Validare trigger senza pending, emissione/ritardo e trasferimento delle conoscenze al rientro | **NON ESEGUITO** |
| T-036 | [`materiali-superficiali-osservati`](eventi/materiali-superficiali-osservati.md) | Validare trigger senza pending, emissione/ritardo e trasferimento delle conoscenze al rientro | **NON ESEGUITO** |
| T-037 | [`resoconto-spedizione`](eventi/resoconto-spedizione.md) | Rapporto da 0/1/multi superstiti, priorità modal e nessuna falsa scoperta | **NON ESEGUITO** |
| T-038 | [`la-fame-si-avvicina`](eventi/la-fame-si-avvicina.md) | Scorte protected vs hungry, soglia nativeThreshold, note periodica distinta | **NON ESEGUITO** |
| T-039 | [`il-cambio-di-stagione`](eventi/il-cambio-di-stagione.md) | Confini di stagione e memoria metrica con storico sufficiente/insufficiente | **NON ESEGUITO** |
| T-040 | [`situazioni-correnti-v1-41`](eventi/situazioni-correnti-v1-41.md) | Composizione titoli e patch comune vs specifiche senza duplicare | **NON ESEGUITO** |
| T-041 | [`arrivi-ritorni-trasferimenti`](eventi/arrivi-ritorni-trasferimenti.md) | Percorso, manifest età/sesso, merci, portatori e ritorni abbandonati | **NON ESEGUITO** |
| T-042 | [`prede-non-trovate`](eventi/prede-non-trovate.md) | Specie identificata e lavoro caccia>0, soglia e reset dopo 14 giorni | **NON ESEGUITO** |
| T-043 | [`prede-tornate`](eventi/prede-tornate.md) | Cattura dopo avviso, cancellazione watch e nessuna preda inventata | **NON ESEGUITO** |

### Criteri minimi per passare da «documentato» a «certificato»

Per ognuna delle 43 righe: stato S iniziale serializzato, seed e eventuale controllo del RNG (incluso Math.random nei contesti culturali), trigger osservato, log del vecchio Gioco, scelta e write-set, salvataggio/reload, stesso test sul nuovo interprete, confronto differenziale dell'intero JSON preservando coorti età/sesso, lavoro, nutrizione e salute. Segnalare ogni divergenza di presentazione separatamente da quella meccanica. Per gli avvisi che non generano azioni deve essere dimostrata l'invarianza degli stati al rendering.

Il registro è completo come **piano dei test**, non come **risultato**.
