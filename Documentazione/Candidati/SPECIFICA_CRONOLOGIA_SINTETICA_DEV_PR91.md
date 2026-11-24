# PR #91 — Incremento successivo: storia sintetica coerente per la pratica

**Stato:** analisi tecnica e contratto d'implementazione; codice e browser test non ancora eseguiti.  
**Riferimento:** PR #91 @ `1de3240178ee9eb15a174fbd81da7b5d111d6f9b`. Solo DEV in nuovi scenari predisposti. Non toccare il gioco normale.

## Riscontro diretto dei motori

`NormalizedPracticeEngine` (file `057-normalizedpracticeengine.jsfrag`) mantiene `historical`, `days` e `recent` per regione e chiave di pratica. `add(r,key,w,a)` calcola `q=max(0,w)/max(1e-9,a)` e aggiunge `q` allo storico; aumenta `days[key]` di uno se `q>=.03`; aggiunge alla lista `recent` un record `{day:S.day,key,ratio:q}` e conserva i record più recenti di 90 albe. `value` legge i tre indicatori. Il ponte `UnifiedConditionBridge511` invoca `NormalizedPracticeEngine.value` per i requisiti `regione.esperienza_lavoro_storica`, `regione.esperienza_lavoro_recente`, `regione.albe_pratica_lavoro`.

**Rischio da evitare:** `add()` incrementa `days[key]` a ogni chiamata che superi la soglia; NON garantisce autonomamente un solo incremento per alba distinta. Chiamarla trenta volte con la stessa `S.day` falserebbe le albe di pratica. Inoltre l'esperienza recente viene sommata sulle righe presenti in `recent`, e la storia deve essere coerente con la finestra temporale di 90 albe e i limiti del lavoro disponibile.

La guardia extra del primo evento di cucitura usa `SewingProbabilityEngine.ready(region)`, che controlla disponibilità del risultato di un tiro reale `readyDay` e materiali. In `SewingProbabilityEngine.processDay()` il tiro dipende da pratica **pertinente oggi**, materiali disponibili, e da una probabilità propria; non è sufficiente che i requisiti dichiarativi siano true.

## Implementazione in due livelli

### Livello A — Builder di cronologia DEV deterministica, senza sorteggio

1. Progettare dati di input tipizzati: `eventId`, `regionId`, `endDay`, giornate distinte di lavoro e per ciascuna `{day,key,work,availableWork}`, fonte sintetica, motivazione e validazione. Valori numerici finiti, non negativi; `availableWork>0`.
2. **Prima di implementare**, esaminare i punti reali dove il lavoro ordinario chiama `NormalizedPracticeEngine.add`, il calcolo di lavoro disponibile, eventuali chiamate multiple giornaliere per stessa chiave e i normalizzatori di partita. Le giornate di test devono seguire la stessa semantica degli indicatori originali; non dedurre falsamente un giorno unico dove il motore conta chiamate.
3. Costruire una fixture **sintetica etichettata**, per una partita isolata, facendo passare le righe storiche attraverso le API di dominio oppure un ricostruttore DEV con lo stesso contratto e validazione per differenza contro il motore. Non applicare lavoro reale non disponibile, non creare persone, non assegnare tecnologie, prove, raccolti o scorte non rappresentate. Distinguere *pratica pregressa sintetica* da *attività effettivamente simulata* nel report.
4. Garantire coerenza temporale: `startDay <= day <= endDay`, data di partenza del nuovo scenario coerente con l'ultima giornata sintetica, `recent` contenente i soli record che il motore ammetterebbe (90 albe), niente doppi incrementi per giornata dovuti a duplicazioni accidentali. Le soglie `days` devono essere supportate da giornate valide secondo la semantica confermata al punto 2.
5. Validare con i lettori originali il risultato per ogni chiave e ogni soglia; rollback totale su clone se un controllo non passa. Separare `already-satisfied`, `prepared`, `missing`, `not-supported`; non mascherare gli esiti.
6. Il builder opera **solo** dopo le modifiche dell'utente e solo per **nuova partita DEV / Scenario predisposto**. Nessuna modifica alla modalità naturale o al menu ordinario. Non sovrascrivere condizioni manuali incompatibili senza consenso.
7. `scenarioPreparation` versione dichiarata con `historicalFixture` identificabile, riepilogo minimo e guardie non soddisfatte; salvataggio/caricamento non devono eseguire due volte il builder. Preservare compatibilità con `miociv-scenario-preparation/1.0` o migrare in modo versionato.

### Livello B — Guardia della cucitura e attivazione EventLab

1. Non impostare `sewingProbability.readyDay` a mano e non invocare direttamente `EventLab.commit`.
2. Per verificare realmente il tiro, dalla fixture di pratica predisposta consentire `SewingProbabilityEngine.processDay` nelle albe pertinenti **attraverso il normale ordine dei motori** o un test controllato documentato che usi lo stesso percorso. Se per ottenere il tiro occorrono più albe, la preparazione non deve chiamarsi «attivazione iniziale automatica».
3. Con requisiti soddisfatti e tiro pronto, `EventLab.evaluateNow(null,{id:targetId})` resta l'unico punto di attivazione. `EventSchedule59.assess` resta invariato.
4. Separare: prerequisiti dichiarativi mancanti / materiali mancanti / guardia del tiro non pronta / sorteggio schedule non superato / evento attivato. Un test con tiro sfavorevole **non è un errore**.

## Prove minime prima di dichiarare successi

- Invariante specifico: 30 chiamate di pratica nello stesso giorno non devono consentire al nuovo builder DEV di dichiarare 30 albe storiche.
- Storia sintetica valida: >=30 albe crafting.animalMaterials, >=20 albe crafting.fibers, storico >=24/12/10, recente >=3, usando il lettore di `UnifiedConditionBridge511`; verificare che il metodo per costruire il passato non violi la finestra recent.
- Scenario naturale gemello: non aggiunge dati sintetici. Salvataggio e ricarica: stesso numero di albe/esperienza, nessuna duplicazione.
- Scenario predisposto con risorse insufficienti, attrezzature assenti o data incompatibile: diagnosi esplicita, nessun successo spurio.
- Cucitura: test di guardia sfavorevole; test di guardia favorevole reale se conseguibile, con comparazione dei sorteggi e del ledger; il test positivo va marcato `non_eseguito` se non verificato.
- Conservazione: scenario predisposto o naturale che produca deterioramento tramite vero tick; non spacciare cinque tick naturali per una preparazione iniziale del builder.
- Depositi: mantenere i test di autonomia e quota scorte già superati.
- Pipeline standard: build da 282 frammenti, integrità, test contratti, 27 asserzioni, 18 Chromium, snapshot/salvataggio e aperture standalone. Aggiungere test specifici nuovi: non basta rieseguire solo i precedenti.

## Condizioni di accettazione e perimetro

**Primo traguardo**: mostrare un evento canonico con requisiti storici predisposti e verificati da lettori originali **senza falsificare giorni o consumi**. Il traguardo distinto *apertura effettiva del popup di cucitura tramite guardia probabilistica reale* resta subordinato alla corretta gestione delle albe e del tiro. Se il percorso completo non è possibile senza estendere il motore, segnalare il blocco in modo specifico e chiedere approvazione prima di modificare il calendario ordinario.

Non alterare `main`, le PR #86–#90, il catalogo dei 91 eventi, gli algoritmi di probabilità, le coorti, la nutrizione o i salvataggi delle partite naturali. Consegnare HTML candidato scaricabile, test e rapporto; PR #91 sempre in bozza.
