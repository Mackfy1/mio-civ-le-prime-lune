# RICERCA-01 — Collaudo naturale integrato

## Base e metodo

PR #91 in bozza, ramo `sviluppo/preparatore-scenari-dev-fase1`. Sorgente e HTML collaudati al commit `d55434a1cc7d3ab36125cb433cc75550dae6dafd`. Il commit di consegna aggiunge questo rapporto. L'HTML candidato da 282 frammenti ha SHA-256 `6b4dae9445ac5b99eee2675e822ea59d4dd729c4440384a82f5d5e995d3ebf2d`.

Chromium e Playwright hanno azionato i controlli ordinari. La partita è stata generata con Nuova partita, mondo procedurale, seed `MC-MW186KXB-1WDD5`, origine automatica risolta in «Nuove terre». I campioni, le scelte, l'avanzamento, le politiche e i viaggi sono passati dalla UI. Le letture dello stato servivano a raccogliere dati. Nessuno scenario DEV. Le tre campagne partono dallo stesso mondo per confrontare le direttive. La diramazione di viaggio riparte dal backup naturale dell'alba 24 della campagna mista.

Partenza in Terra dei Primi Fuochi (r1), clima tropicale, popolazione 40, cibo 160, legna 18, materiali 12, capacità domestica 10. Cinghiale e topo avvistati, capra e leopardo ignoti. Indice di flora osservata 80. Nessuna tecnica scoperta, nessun progetto aperto, direttive di conservazione su fresco. Catalogo canonico di 91 eventi.

## Campagne e decisioni

| Campagna | Direttive | Esito all'alba 360, dopo 359 avanzamenti |
| --- | --- | --- |
| A, ordinaria | Raccolta e caccia a priorità 1, artigianato 3, estrazione 4. Raccolta commestibile 1, legna 4, medicinali 3. | Essiccazione a 28. Tre prove utili al focolare su alimenti vegetali. Scorte nulle alla scoperta e popolazione scesa a zero a 360. |
| B, ravitaillement | Raccolta 1, caccia 2, artigianato ed estrazione disattivati. Raccolta orientata al commestibile, legna e medicinali disattivati. | 40 abitanti, 23,661 unità di cibo e legna esaurita. 50 prove concluse, una attiva dal giorno 356. Il banco ha continuato a scegliere nuove prove alla revisione. Nessuna acquisizione. |
| C, mista | Come B per le attività, con raccolta di legna a priorità 2. Alla conferma utile di un ramo ancora ignoto, scelta di esaminare senza avviare una nuova prova. | Essiccazione a 22. Cinque prove utili concluse. 40 abitanti, scorte a zero alla fine e trattamento reale ancora osservabile su piccole eccedenze. |

Nelle decisioni generali si è privilegiata una scelta di adozione o riconoscimento, altrimenti la prima disponibile. Nelle prove alimentari si è preferito il focolare, scegliendo un vegetale per l'essiccazione e cercando carne o pesce dopo l'acquisizione. Quando la prova non era fattibile si è usata la rinuncia canonica. Non è stata certificata la ripresa volontaria di una decisione rinviata nella partita naturale. La suite controllata verifica rinvio e ripresa.

## Audit delle condizioni

- Il primo evento richiede almeno cinque albe con deterioramento osservato, assenza di prova attiva o da esaminare e almeno una tecnica fra essiccazione, affumicatura e fermentazione ancora ignota. Il motore registra un'alba solo se `qualityLoss` è positivo. Evento ripetibile con cooldown di 15 albe, più la sospensione di 20 dopo la rinuncia volontaria.
- Le opzioni canoniche sono sole, aria, focolare e contenitore. Le revisioni possono offrire varianti. Il motore verifica costi e campione effettivo. Due prove utili per lo stesso ramo producono conferma, poi revisione e consolidamento con scelta esplicita, in assenza di altra prova attiva. Il focolare distingue carne/pesce da altri alimenti. Il contenitore può dare fermentazione con categoria e condizioni idonee.
- La salatura richiede `TechnologyEngine.known('salatura')` per la direttiva, oltre alla scorta di sale per il trattamento. L'annuncio richiede già quella conoscenza. Il collegamento fra la tecnica di evaporazione e la conoscenza richiesta è il divario documentato dall'audit precedente. Qui non è stato riprodotto un blocco naturale della salatura.
- L'evento iniziale dei depositi richiede esperienza artigianale storica 16, recente 3 e 40 albe di pratica, esperienza edilizia storica 10 e 25 albe di pratica, autonomia 30 albe, quota protetta inferiore al 40%, e nessuna prova di deposito o conoscenza pregressa. La campagna B ha raggiunto scorte consistenti ma aveva disattivato l'artigianato. La C non ha raggiunto le condizioni congiunte. L'infrastruttura dedicata rimane certificata solo nelle fixture.
- Per fondare occorrono campo di destinazione conosciuto, vuoto e raggiungibile, almeno due viaggiatori, capienza sufficiente e provviste accessibili commisurate alla rotta. La matrice DEV resta distinta da questo collaudo, con 91 eventi e 176 condizioni nella suite.

## Diario delle evidenze

| Alba | Regione e passaggio | Evidenza |
| --- | --- | --- |
| 6 | r1, evento «Alimenti che cambiano» e primo focolare nella C | Cinque albe osservate, 82,613 unità dopo la decisione. Campione vegetale 0,587, legna 0,8, fibre 0,2. Il costo nominale indicava 2 di lavoro, il tentativo di conservazione registrava lavoro effettivo richiesto 0 e durata 7. Prova attiva ripristinata dal backup. |
| 13 → 20 | r1, esame e seconda prova | Radici e tuberi, campione 1, legna 0,8 e fibre 0,2, altre 7 albe. Due esiti utili. Esame della seconda prova con rinuncia a una terza immediata. |
| 22–23 | r1, acquisizione | Scelta «Stabilire l’Essiccazione» a 22, annuncio a 23. Backup dopo acquisizione e dopo aver alzato i semi e cereali di una posizione nelle priorità. |
| 24 | r1, prime applicazioni ordinarie | Consumo umano 6,66 registrato. Umidità 81%. Carne 2,489 → 1,543, perdita 0,946. Vegetali 0,841 → 0,521, perdita 0,319. Fallimenti con danno e qualità registrati. Deposito 10 protette e 30,818 esposte dopo il trattamento, scarto 1,625, scorta risultante 39,194. |
| 24 e 40 | r1 → r14, diramazione esplorativa | Due partenze ordinarie con 8 unità ciascuna e andata stimata di 2 albe. La conoscenza dei percorsi di r14 è arrivata al livello 2. |
| 119 | r1 → r14, fondazione | Due persone, rotta di 25,35 km e 3 albe. Prelevate 5 unità, con 0,942 rimaste all'origine. Distinta con carne e vegetali essiccati, oltre a porzioni fresche. Backup in viaggio. |
| 120 | r1, campagna C principale | Essiccazione riuscita della carne, 2,780 unità in ingresso e in uscita, umidità 79%, perdita immediata zero. |
| 122 | r14, arrivo | 3 unità accreditate, 2 consumate nel tragitto. Carne essiccata 1,666 e vegetali essiccati 0,332, con qualità, danno e stato di trattamento della partenza. Priorità dei depositi e direttive ereditate. Backup dopo l'arrivo. |

Su 48 albe campionate nella C, il bilancio protetto + esposto − scarto = scorte finali si chiude entro 2,85×10⁻¹⁴ unità. Nelle letture della memoria, 54 applicazioni distinte osservate, di cui 4 riuscite e 50 fallite. Il conteggio è un minimo osservato, perché la memoria sovrascrive i risultati precedenti della stessa combinazione. Massimo input campionato 3,191 unità per combinazione. Il vincolo di 8 non è risultato saturato in partita naturale. Nessun errore JavaScript nelle tre campagne e nella diramazione.

## Matrice di certificazione

| Percorso | Stato | Evidenza o limite |
| --- | --- | --- |
| Deterioramento, osservazione, primo evento e prove ordinarie | **CERTIFICATO NATURALMENTE** | Cinque albe osservate e popup a 6, spesa, durata, esiti e revisione. |
| Essiccazione e applicazione | **CERTIFICATO NATURALMENTE** | Acquisizione a 22 nella C, fallimento a 24 e riuscita osservata a 120. |
| Affumicatura e fermentazione | **CERTIFICATO SOLO IN TEST CONTROLLATO** | La B ha osservato otto risultati utili di fermentazione, continuando le prove alla revisione. Nessuna adozione nelle campagne. Il backup reale dell'alba 147 parte da affumicatura già confermata e costituisce una regressione separata. |
| Salatura alimentare | **NON RAGGIUNTO** | La catena di evaporazione è coperta in fixture, distinta dallo sblocco della salatura alimentare. |
| Capacità domestica, priorità e bilancio | **CERTIFICATO NATURALMENTE** | Capienza 10, priorità modificate e ripristinate, quote e scarti misurati. |
| Depositi dedicati, riserva sementi, foraggio e separazione controllata delle porzioni | **CERTIFICATO SOLO IN TEST CONTROLLATO** | Copertura tecnica dei casi mirati. Nessuna scoperta dei depositi e nessun esercizio naturale isolato degli altri casi. |
| Fondazione, trasporto e persistenza | **CERTIFICATO NATURALMENTE** | r1 → r14, quantità aggregate e proprietà dei lotti verificate. Ripristino in viaggio e dopo l'arrivo. |
| Politiche regionali e memoria | **CERTIFICATO NATURALMENTE** per applicazione, memoria ed eredità. **CERTIFICATO SOLO IN TEST CONTROLLATO** per direttive divergenti, rinforzi, stati operativi completi e limite iniziale locale saturo | Osservazione e politica ereditata nella diramazione. Nessun confronto naturale dei quattro stati o delle prime applicazioni in due campi. |
| Trasferimento separato, doppia consegna e migrazione totale | **CERTIFICATO SOLO IN TEST CONTROLLATO** | La fondazione naturale ha usato la migrazione ordinaria. |

## Persistenza, regressioni e giudizio

Il backup completo è stato esportato e reimportato prima dell'acquisizione, durante una prova, dopo acquisizione, dopo la modifica delle priorità, dopo un trattamento, durante la migrazione e dopo l'arrivo. I confronti hanno incluso alba, popolazione, scorte e lotti del campo osservato, politiche, priorità, ricerca e conoscenze. Per il viaggio, l'arrivo dopo ripristino ha verificato la consegna della distinta e l'eredità nel nuovo campo. Il backup di arrivo da 3.881.369 byte ha SHA-256 `920efe80242f4490370fafed19a39465d08c00419cf768e9f61c94c57fd2ab49`. I checkpoint rimangono fuori dal repository.

Superati build strict, integrità, audit JavaScript, pipeline locale, contratti, 27 asserzioni d'integrazione, 18 controlli Chromium nativi e regressione sul backup reale dell'alba 147. Superata anche la suite cumulativa Chromium con i 91 eventi e le regressioni RICERCA-01. Il run Fase 5 della build collaudata ha esito positivo ed è [41940924993](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/41940924993).

**Pronto con riserve** per ulteriore revisione. È osservato l'intero percorso naturale dell'essiccazione fino all'arrivo dei lotti in una colonia e al ripristino. Il collaudo non certifica le altre tre tecniche, la costruzione di depositi dedicati o la sostenibilità generale della comunità. Lo stesso mondo ha prodotto esiti diversi a seconda delle direttive. Nessun nuovo difetto o regressione dimostrati nel perimetro provato. Nessuna modifica al codice o alla candidata.
