# UI-01 P03.4 — FINAL-POLISH-01

2 dicembre 2026. **Candidata locale, non pubblicata e non certificata.** La sezione 11 dell'incarico richiede autorizzazione esplicita `PUBBLICA` prima del push. Nessuna promozione main, nessun P03.5.

## Base e perimetro

- Repository `Mackfy1/mio-civ-le-prime-lune`, ramo esclusivo `candidate/ui-01`.
- Base documentale verificata dopo fetch/fast-forward: `00083ad522a164a90eae8beec0014cbbae03727f`.
- Runtime differenziale: `816c8943e173dcfa8ccc8a06f1276a573574c486`, HTML precedente preservato con SHA-256 `b241371f92207db9ef79df26fc788ab2425675e705874ce851f70157db1916c0`.
- Main remoto protetto verificato: `7bd8abf65f88648c9b97aefebe170268668eb05d`. Nessun checkout, commit o aggiornamento di main.
- Riferimento vincolante: [specifica UX.1–UX.5 / FP01–FP11](../specifiche/UI-01-P03-4-FINAL-POLISH-01.md). Contratti UX-01, NUM-01, Q01/Q02, INF/OBS, GUI, SAVE-01 conservati.
- Motori, produttori, coorti, priorità, eventi, migrazioni, persistenza e dati fondamentali non modificati. La cache Python non tracciata già presente è stata conservata.

## Audit mirato e riuso

La presentazione precedente era concentrata in `188b-infrastructureview.jsfrag` e CSS `001-part.htmlfrag`. Riutilizzati `InfrastructureInventory`, `ObservationReader`, ricette `ConstructionTechniqueEngine`, helper `constructionRepairStatus`, `NavigationRouter`, `PauseCoordinator` e collegamenti canonici introdotti in P03.4. Nessuna nuova fonte operativa o nuova registrazione. Il catalogo conserva identità famiglia/tecnica; numero e nominale non vengono dedotti dalla capacità.

L'audit ha rilevato: numeri generici a due decimali, posti frazionari nel riepilogo, titolo della scheda duplicato, tabelle immediate, storico generale ripetuto e Indietro sticky sovrapponibile al contenuto. La copertura dell'aggregato misurato era etichettata `missing` pur avendo valori validi: corretto esclusivamente il risultato della proiezione UI in `measured`. Nessuna scrittura nell'inventario.

La verifica canonica dei danni su una copia normalizzata poteva raccontare zero quando il dato attuale non era registrato. Il comando UI ora verifica la disponibilità del dato prima di invocare il helper: se manca, comunica la non determinabilità; non inventa un esito e non modifica il motore.

## Modifiche UX.1–UX.5

| Schermata | Revisione |
|---|---|
| UX.1 Panoramica | KPI immediati per strutture, posti interi locali e residenti; nominale e rapporto di capacità espliciti, confronto anche senza deficit, criticità locali, famiglie compatte espandibili. Utilizzo, risultati dell'alba e andamento separati. Due grafici A09 caricati su richiesta; tabella storica in ulteriore approfondimento chiuso |
| UX.2 Tipologie | Categorie funzionali solo se conosciute; schede cliccabili con quantità, funzione e condizioni; titolo unico. Quattro approfondimenti: Come si costruisce, Dove si trovano, Cura e manutenzione, Origine della conoscenza. Conoscenza senza esemplari conservata; attribuzioni incerte non distribuite artificialmente fra tecniche |
| UX.3 Opere | KPI dei lotti avviati e nuove strutture completate nel periodo misurato. Barra solo con lavoro efficace/requisito positivo; niente falso 100%, denominatore mancante esplicito, residuo/scorte in approfondimento. Completamenti e conversioni separati; nessuna scorta scarsa trasformata in causa storica dimostrata |
| UX.4 Manutenzione | Autorizzazione, priorità e provenienza generale/regionale leggibili; zero come — e inattività volontaria. Schede delle famiglie con capacità/danni e preferenze. Verifica esplicita pura per famiglia, risultati dell'alba separati, lavoro assegnabile distinto dall'impiego reale. Nessun intervento o preview automatici |
| UX.5 Territori | KPI di insediamenti, residenti e strutture; schede territoriali con posti/residenti e carenze locali anche con surplus globale. Confronti limitati alla funzione pertinente; clic sulla scheda apre la stessa Panoramica regionale. Famiglie e capacità in dettaglio, nessuna nuova mappa |

### NUM-01 e precisione

Nuovo oggetto condiviso `PresentationNumbers`, nello stesso modulo di presentazione: conteggi sicuri, persone attraverso il formatter canonico `populationInt`, posti per difetto, priorità, quantità frazionarie, precisione tecnica, rapporti e avanzamento. Zero numerico e — di priorità distinti; negativi piccoli e quantità positive piccole non diventano zero. Rimossi gli zeri decimali superflui.

Le frazioni ordinarie usano fino a quattro decimali, con tre cifre significative per quantità inferiori a 0,01; la Vista tecnica conserva il valore numerico interno in forma testuale. È precisione di presentazione, non una soglia di gioco. Un lavoro incompleto che avrebbe la stessa stringa arrotondata del requisito viene mostrato come `< requisito`, insieme al residuo, invece di apparire completato. Percentuali troncate al decimo, senza arrotondamento a 100% di un lotto incompleto; nessuna barra con denominatore assente o nullo.

Per i posti: somma dei difetti **locali**, non difetto della somma globale. Caso verificato: 11 strutture / nominale 44 / effettivo 41,60 → 41 posti interi, 40 residenti, 94,5% della capacità nominale. Due capacità locali di 0,6 non producono un posto disponibile trasferibile. La barra usa capacità registrate non arrotondate; posti e capacità restano dimensioni distinte. Protezione frazionaria osservata esposta come copertura equivalente, non come persone inventate. Nessun valore formattato rientra in una formula operativa.

### Navigazione e grafici

Indietro occupa spazio nel normale flusso anziché restare sticky sopra schede e titoli. È l'unico adeguamento CSS condiviso fuori dal pannello; verificato anche nelle schermate P01.5B e P03.3. Chiusura, memoria transitoria, contesto, espansioni, scroll e protezioni canoniche conservati.

Assi e legende dei grafici usano token del tema gestionale, griglia leggibile e linee distinguibili anche per tratteggio. Il test misura contrasto del testo almeno 4,5:1 nelle fixture. Campioni mancanti interrompono le linee. Nessun periodo predefinito aggiunto, nessuna modifica della retention 360 o dei dati permanenti. Lo storico generale è nella sola Panoramica; le altre aree vi rimandano nello stesso ambito.

## File modificati e motivazione

| File | Motivazione |
|---|---|
| `ModularizzazioneFase5/src/gioco/runtime/188b-infrastructureview.jsfrag` | Formatter semantici, proiezioni UI e cinque renderer; dati, ricette, preview e rotte canonici riutilizzati |
| `ModularizzazioneFase5/src/gioco/001-part.htmlfrag` | Componenti compatti, gerarchia e grafici scuri, correzione Indietro nel flusso |
| `ModularizzazioneFase5/tools/test_ui01_p03_4_view.cjs` | Tutti i gruppi precedenti conservati, riferimento runtime P03.4; nuovi casi NUM, copertura e attribuzione dopo conversioni |
| `ModularizzazioneFase5/tools/test_ui01_p03_4_browser.py` | Asserzioni precedenti mantenute; selettori adeguati ai dettagli approvati, nuovi casi FP, screenshot, confronto raw letterale e chiusura/riapertura pagina |
| `ModularizzazioneFase5/manifest.json` | Nuovo artefatto e impronta; identità della release ufficiale non modificata |
| `docs/collaudi/registro-test.json` | Impronte ed evidenze dei soli due test modificati; nessuna esclusione |
| `.github/workflows/collaudo-ui01-p01-2.yml` | Solo aggiunta screenshot agli artifact; step, gate, timeout e condizioni di esecuzione invariati |
| HTML, questo rapporto, JSON locale e sette PNG | Consegna autonoma e prove riproducibili |

Non modificati i file motore 046/047/051/052/087/188a, dispatcher, controller temporali, eventi, SAVE-01 o le schermate canoniche collegate.

## Matrice FP01–FP11

| Gruppo | Evidenza locale | Stato residuo |
|---|---|---|
| FP01 | Cinque aree, quattro combinazioni DEV/tecnica, stati informativi distinti, purezza, no spoiler | Accettazione della comprensibilità manuale |
| FP02 | 11/44/41,60, percentuale 94,5%, persone/strutture/priorità intere, —, frazioni piccole anche negative, -0, avanzamento quasi completo; snapshot invariato | Nessun difetto aperto nel perimetro provato |
| FP03 | Identità unica, conoscenza senza esemplari, quattro dettagli, ricette contestuali, due tecniche senza duplicare il conteggio dopo conversione, depositi senza posti abitativi | Combinazioni di tutte le tecniche non esaustive |
| FP04 | Lavoro positivo, barra corretta e <100%, requisito assente senza barra, scorte zero senza causa inventata, completamenti e conversioni separati | Nessuna campagna naturale ripetuta |
| FP05 | Priorità regionali 0/inherit, danni mancanti non convertiti a zero, verifica esplicita pura; 20 rendering con zero preview, una richiesta con una sola chiamata | Riutilizzati i contratti canonici di riparazione, non modificati |
| FP06 | Abbandono/rioccupazione, due campi, surplus globale e carenza locale, frazioni non trasferite, stesse rotte regionali | Snapshot dichiarati di interfaccia |
| FP07 | Clic reali, ritorno con espansioni/scroll/storico, focus, decisione pendente e resoconto protetto, stato/raw invariati | Collaudo manuale pertinente |
| FP08 | Due grafici su richiesta, tabella chiusa, testo contrastato, lacune e fasi, prova di rendering di 360 righe | Nessun nuovo periodo o P06 |
| FP09 | 1280×720, 1366×768, FHD, QHD, 4K e ultrawide; titolo lungo, tastiera, focus, comandi e Indietro senza sovrapposizioni anche scorrendo; sette screenshot | Vero zoom browser 90/110/125% e giudizio visivo del giocatore |
| FP10 | Cinque passi VM, tre albe browser; stesso stato/RNG, tutte le aree e preview, JSON live e **raw letterale** identici senza esclusioni; IndexedDB/reload e chiusura/riapertura pagina | Non equivale a nuovo test di riavvio del processo browser o file:// |
| FP11 | Suite mirate, contratti, integrazione, strict/integrità/sintassi/pipeline e TEST-01 PASS | Pubblicazione autorizzata, cumulativa e L4 integrali **pendenti**; 39/39 richiesti dopo PUBBLICA |

Risultati: **26 gruppi VM e 94 controlli Chromium FINAL-POLISH-01 PASS**, zero page errors. P01.5B **6 VM / 77 Chromium PASS**; P03.3 **28 VM / 15 Chromium PASS**; contratti motori PASS; integrazione **29 asserzioni PASS**. Audit sintassi **11 script**, pipeline di build, integrità e riproducibilità strict PASS.

I 19 gruppi VM precedenti e tutte le asserzioni semantiche del browser precedente sono conservati. Aggiornamenti legittimi: apertura esplicita di Risorse e lavoro, Origine della conoscenza e Panoramica per lo storico; testi approvati invece delle vecchie righe; selettore dell'esito limitato al pannello per non confonderlo con il toast. Nessun clic forzato, attesa arbitraria, aumento timeout, fixture iniziale ridotta, esclusione di campi o indebolimento di gate.

Fixture iniziale completa con 99 eventi. I casi numerici approvati e le condizioni limite sono snapshot aggiuntivi dichiarati solo nei test, ripristinati prima del differenziale. Non sono valori del prodotto né prove di progressione naturale. La diagnostica conta le chiamate alla preview senza modificarne l'esito; rimosso l'involontario richiamo di una funzione restituita da `evaluate` usando un blocco con ritorno void. Nessun difetto applicativo speculativo.

Payload `canonicalInitialProject` identico byte per byte al runtime di riferimento; HTML precedente conservato. Il confronto include tutti i campi, social/feed, registri e stringhe raw persistite. La ricarica e la riapertura riguardano il documento IndexedDB nello stesso contesto Chromium, non una promessa aggiuntiva sui vecchi salvataggi.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_UI01_P03_4_FINAL_POLISH_01_CANDIDATO.html`

- **3.796.840 byte**, incremento **22.588 byte** rispetto al runtime di riferimento.
- SHA-256: `d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8`.
- Autonomo, risorse del componente tutte incorporate, nessuna dipendenza obbligatoria online. Vecchi HTML intatti.

## Misure indicative

[Dati e impronte locali](UI-01-P03-4-FINAL-POLISH-01-LOCALE.json).

- 20 rendering della Panoramica: **49,6 ms** complessivi, un campo, zero preview e nessuna mutazione.
- Storico VM di 360 campioni: **58,30 ms**, HTML **58.242 byte**, due grafici e tabella chiusa; stato invariato. Snapshot replicati per misurare il rendering, non 360 albe simulate.
- Tre albe: riferimento **91,26 / 66,26 / 77,47 ms**, candidato **91,66 / 62,56 / 70,57 ms**. Campione breve e variabilità ambientale: non certificazione statistica di prestazioni.
- Raw finale **527.340 byte per entrambi**, delta **0**; RNG identico, 2 estrazioni e stato finale 8.325.565.
- Nessuna nuova funzione richiamata dal tick ordinario, serializzazione dello stato per disegnare o copia integrale aggiuntiva. Preview canonica regionale soltanto su richiesta. PERF-02 non avviato.

## Screenshot rappresentativi

Acquisiti con Chromium a 1920×1080; ispezionati durante lo sviluppo. Sono fixture automatiche, non attestazioni del collaudo del giocatore.

- [UX.1 — Panoramica, esempio 11/44/41,60](evidenze/ui01-p034-final-polish-01/UX1-panoramica.png)
- [UX.1 — Grafici e legenda](evidenze/ui01-p034-final-polish-01/UX1-andamento.png)
- [UX.2 — Catalogo](evidenze/ui01-p034-final-polish-01/UX2-catalogo.png)
- [UX.2 — Scheda e quattro approfondimenti](evidenze/ui01-p034-final-polish-01/UX2-scheda.png)
- [UX.3 — Opere](evidenze/ui01-p034-final-polish-01/UX3-opere.png)
- [UX.4 — Manutenzione](evidenze/ui01-p034-final-polish-01/UX4-manutenzione.png)
- [UX.5 — Due territori, surplus e carenza locale](evidenze/ui01-p034-final-polish-01/UX5-territori.png)

## Adattamenti e lacune dichiarate

Anteprime attuate attraverso componenti canonici, non importate come codice dimostrativo. Nessuna checkbox tecnica o scelta di scenari aggiunta al gioco. Costi e tempi del prototipo non copiati. Funzioni non abitative usano unità proprie. Conteggio per tecnica sconosciuto dopo conversione esplicitato soltanto quando pertinente; nessuna redistribuzione del totale della famiglia.

Occupazione dei singoli edifici, uso per tecnica e durata futura non vengono inventati. La copertura osservata della protezione non è un censimento di occupanti. Se manca il danno, la verifica è non determinabile; se manca il requisito di lavoro, nessuna barra. Causa di un mancato avanzamento soltanto da registrazioni effettive, non dalla sola scorta corrente. Nessun nuovo livello di gravità, integrità o strategia suggerita.

Restano il collaudo manuale delle cinque schermate, il vero zoom del browser, combinazioni non esaustive di tecniche/territori e i gate remoti del commit autorizzato. Backup completo, riavvio del processo browser e file:// non sono stati nuovamente collaudati per questa revisione di rendering; SAVE-01 è immutato. Nessuna garanzia aggiuntiva di compatibilità o certificazione globale P03.

## Pubblicazione e ripresa

Commit locale con messaggio richiesto: `UI-01 P03.4 FINAL-POLISH-01: revisione UX infrastrutture e NUM-01 [cert-full]`.

**Prima del push attendere PUBBLICA.** Dopo autorizzazione: ricontrollare remoto e main, pubblicare soltanto `candidate/ui-01`, acquisire run ID/tentativi/esiti della cumulativa e L4 integrali, mantenendo requisito canonico 39/39. Non dichiarare certificazione prima di gate, manuale e accettazione. Nessun P03.5 o altro pacchetto avviato.


## Aggiornamento — pubblicazione, gate verificati e collaudo manuale (2 dicembre 2026)

Le dichiarazioni di candidata locale e gate pendenti sopra riportate appartengono alla fase precedente al push. Il commit runtime `497bc7137c19e5fcce8c3d55e9f50beb2e140d5d` è pubblicato sul solo ramo `candidate/ui-01`; main `7bd8abf65f88648c9b97aefebe170268668eb05d` verificato invariato. Compare con `00083ad522a164a90eae8beec0014cbbae03727f`: un commit, 17 file; soli sorgenti UI 001 e 188b, workflow +1 riga per screenshot, nessun file motore.

- [Cumulativa UI-01 46957339924](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46957339924), job 143735254334, tentativo 1 SUCCESS, 6m57s complessivi, log 26 VM e 94 Chromium, pageErrors []; differenziale live/raw integrale, 527.340 byte per entrambi, RNG 8.325.565/2 chiamate; 20 rendering 40,7 ms, storico 360 campioni 47,333 ms (misure indicative).
- [L4 46957340137](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46957340137), job 143735253091, tentativo 1 SUCCESS, 23m39s complessivi, TEST01_FINAL complete_pass true, count 39, net_seconds 1368,078. Cronologia sintetica 859,953 s su limite 900 (margine 40,047 s); PERF-02 separato, non bloccante. Hash/dimensione build confermati nei log: 3.796.840 byte / `d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8`. Nessun nuovo test eseguito nel consolidamento documentale.

### Evidenze manuali del giocatore

| Verifica | Esito e limite |
|---|---|
| Panoramica | Screenshot: 11 strutture, 41 posti, 36 residenti, nominale 44, 94,5%; PASS visivo, linguaggio da rifinire. |
| Approfondimenti/storico | Screenshot: fabbisogno scoperto 0, due risultati vuoti ripetuti; due grafici scuri leggibili, lacune, tabella chiusa; PASS visivo con osservazioni. |
| Tipologie | Catalogo PASS visivo; scheda 11 strutture/44 posti, ricetta 4/2/2/2, distribuzione e manutenzione aperte; Origine della conoscenza ancora chiusa negli screenshot. PASS parziale scheda. |
| Opere | Screenshot con zero lavori e zero completamenti; PASS per situazione senza opere, non collaudo manuale di lavori attivi. |
| Manutenzione | Screenshot direttiva disattivata, capacità persa 2,4009; poi direttiva attiva priorità 3, 0 danni, verifica esplicita nessun danno, ultima alba recupero 0,3513 e usura 0,1753, nessun impedimento; 11 strutture invariate e capacità 44/44. PASS recupero osservato; nessun esito screenshot di preview con danni e direttiva sospesa. |
| Territori | Un territorio, 36 abitanti, 11 strutture, 41 posti, 113,8%, deterioramento visibile; PASS visivo con un territorio. |
| Navigazione | Il giocatore conferma conservazione degli approfondimenti dopo Indietro; PASS riferito per tale comportamento, non tutti i link/scroll manualmente riprodotti. |
| Salvataggio/riapertura | Il giocatore conferma funzionamento; PASS riferito, non nuova ispezione indipendente di raw manuale. |
| Zoom reale | Il giocatore risponde «ok zoom» alla richiesta 90/100/110/125%; accettazione riferita, nessuna evidenza separata per singolo livello. |

Nessun malfunzionamento bloccante osservato. Rimangono verifiche manuali parziali/non riprodotte (origine della conoscenza, opere incomplete, più territori, abbandono/rioccupazione, altri link/decisioni); prove automatiche nei limiti FP01–FP11 già superate. Non dichiarare certificazione completa.

Il giocatore approva tutte FIX.01–FIX.10 dopo il ciclo visivo. [Specifica attuativa FIX-01](../specifiche/UI-01-P03-4-FINAL-POLISH-01-FIX-01.md). Prossimo intervento: sola rifinitura UI con Codex, nuovi gate e accettazione manuale mirata. P03.5 e main non promossi.

