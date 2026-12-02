# UI-01 P03.3 — Manutenzione automatica, contratto attuativo Q02

2 dicembre 2026. Base documentale `10e624860aff99b58b985ef3fca7a05c4e61d143`; P03.2B certificata su `0e7b1fa45b50f4df59b9db3fda0fe79b39a6f74d`. Vincolanti B07–B12, INF-01–12, OBS-01–12, Q01.1–8, SAVE-01. Q02.1–7 approvate dal giocatore; Q02.8 riformulata per decisione esplicita: «non c'è bisogno della compatibilità con vecchie partite». Questo è il perimetro approvato di progettazione, non un'implementazione.

## 1. Decisioni

- Q02.1: manutenzione predefinita attiva nelle nuove partite. La priorità della professione Costruzione resta 0; nessun lavoro automatico se la professione non è autorizzata.
- Q02.2: Nuove opere=1, Manutenzione=1, indipendenti; mantenere algoritmo corrente, precedenze e quote effettive.
- Q02.3: preferenze repairBuildings iniziali tutte 1; ordine canonico a parità di priorità. Non cambiare priorità infrastructure o constructionGroups delle nuove opere. Pari priorità non equivale a ripartizione uniforme.
- Q02.4: ereditarietà generale/regionale, override espliciti compreso 0, ripristino dell'eredità e delle preferenze predefinite. Un solo comando canonico; nessuna gestione per edificio individuale.
- Q02.5: interventi subordinati a territorio abitato, danno reale, direttive, professione, consuetudini, lavoro e materiali effettivi, sospensione e smontaggio pertinenti. Niente nuova quota o lavoro gratuito.
- Q02.6: coefficienti di deterioramento invariati, patrimonio disabitato persistente senza manutenzione; Q01 invariata.
- Q02.7: acquisire separatamente cause effettive di deterioramento e impedimenti effettivi alla riparazione; distinguere fotografia attuale, fattibilità e consuntivo dell'alba. Mai dedurre una causa dal solo mancato intervento.
- Q02.8 (revisione): non è richiesta la compatibilità con le vecchie partite per questa modifica. Nessuna migrazione dedicata per riprodurre il vecchio default maintenance=0 o le precedenti preferenze implicite; partire dal nuovo default. Non riscrivere gli override espliciti. Non cancellare salvataggi, non rimuovere indiscriminatamente normalizzatori/versioni già esistenti, non cambiare SAVE-01, il patrimonio Q01 o la gestione di missing/unsupported. Resta obbligatoria persistenza e ricarica delle partite create con la nuova candidata e delle relative direttive. Non garantire caricabilità di vecchie partite. Questa è la delimitazione operativa prudenziale della rinuncia alla compatibilità, non una revoca generale di tutti i contratti di persistenza.

## 2. Intervento minimo sui produttori

Fonte EquipmentEngine in 052-equipmentengine.jsfrag: directiveDefaults, globalSetting, setting, setDirective, migrateRepairDirectives, ensure, constructionDemand, repair, construct. Cambiare esclusivamente default constructionPolicy.maintenance da 0 a 1 e repairBuildings da priorità delle nuove opere a 1 per tutte le tipologie. Verificare che inizializzazione reale, configuratore DEV nuova partita, lettori e ripristino default convergano sulla stessa fonte. BaseState (163) mantiene Costruzione=0; non aggiungere autorità lavorativa o forzare l'attivazione tramite normalizeSave. Non creare override regionali per rappresentare un valore ereditato. Per valore esplicito 0 usare semantica nullish già esistente, non fallback con ||. Le direttive nuove opere e relative priorità restano identiche; evitare che il cambio dei default influenzi altre migrazioni o controlli. Non occorre conservare il significato dei fallback mancanti nelle vecchie partite.

Algoritmo attuale in 028-economicvba e 052-equipmentengine: weight(p)=1/p se p>0, 0 altrimenti; 1 è massimo, 4 minimo. Costruzione riceve il lavoro solo mediante WorkEngine/WorkCohorts (043, 087), dopo impegni effettivi; smontaggio e ricerca sottraggono il lavoro pertinente. Definire B come quota residua effettiva al confine construct; newPossible e hasRepair sono fattibilità canoniche, non garanzia di realizzazione. Con entrambi fattibili il budget di manutenzione è B*wM/(wM+wN); se soltanto manutenzione fattibile usa B come limite, se soltanto nuove opere fattibili niente manutenzione. Eseguire riparazione prima delle opere nuove; budget per nuove opere, quando fattibili, = B - lavoro realmente usato dalla manutenzione. Conservare l'asimmetria corrente: non introdurre redistribuzione inversa dopo la costruzione. Non alterare la preview né costi, fattori di manualità, ricette, soglia numerica di lavoro, ordinamento tra tecniche, riserve, costi e recuperi dello smontaggio, regole di fattibilità o successione delle operazioni. Pari preferenze manutenzione seguono ordine EquipmentEngine.infra: ripari, abitazioni, consolidate, specializzate, stoccaggio, contenimento, poi tecniche nell'ordine esistente. Nessuna priorità automatica in base a danno, percentuale, rischio o popolazione.

Esempio illustrativo: B=12, priorità nuove opere 2, manutenzione 1, entrambe fattibili: budget manutenzione 8, quota iniziale nuove opere 4. Se la manutenzione consuma 3, restano 9 alle nuove opere se fattibili. Non confondere lavoro equivalente con persone o con capacità. Nessun budget aggiuntivo; zero lavoro equivale a zero riparazione.

## 3. Deterioramento, condizioni e territorialità

Preservare wearHousing: ripari .004 (.002 se ripari-durevoli), abitazioni .001, consolidate .0005, specializzate .0003; triplo nei disabitati. InfrastructureTerritorialWear: .0005 abitato e .002 disabitato per storage, containment e productive dove esistente. Non introdurre nuove distruzioni. Ripari in smontaggio/sospensione: rispettare le condizioni attuali anche con maintenance attiva; non estendere il blocco alle altre famiglie senza motivo canonico. Conservare la precedenza delle operazioni, il bilancio di recuperi e la persistenza nell'abbandono/rioccupazione. Non mostrare patrimonio disabitato nella gestione ordinaria; osservazione interna tecnica come già autorizzata. Q01: capacità nominale e numero non aumentano per riparazione; danno e capacità si riconciliano secondo i produttori.

## 4. Dati di causa e copertura

Riutilizzare ProtectionStockObservations, registri operazioni di P03.2A, patrimonio/lettori Q01, WorkLifeObservations, consuntivi e le fonti effettive del lavoro. Non introdurre motore o storico parallelo. Lavorare nel percorso canonico di danno/riparazione e nelle decisioni effettive di disponibilità e assegnazione. Separare:
- Deterioramento naturale effettivamente applicato: famiglia/tecnica, fase e quantità quando registrate; se non misurato, missing.
- Direttiva professione/maintenance/tipologia esplicitamente inattiva, consuetudine incompatibile, sospensione ripari/smontaggio, assenza di danno riparabile, indisponibilità effettiva di lavoro e materiali; altri fattori solo se riscontrati dal produttore. Cause concorrenti ammesse, non presumere una causa unica. Risorsa limitante solo se dimostrata nella valutazione effettiva delle ricette/stock, non da delta di scorte o una preview generica.
- Fattibilità attuale su copia: informativa, non attestazione di quanto avvenuto nell'alba; usare/estendere constructionRepairStatus (176) e/o lettori canonici senza scrittura. Non chiamare la preview per inventare motivazioni retroattive.
- Consuntivo: lavoro assegnato e usato, capacità ripristinata, materiali reali, nessuna duplicazione dei consuntivi P03.2A; acquisire solo campi mancanti al confine reale. Non sommare capacità incompatibili. Zero, missing, hidden, unsupported, not_applicable distinti; priorità zero volontaria non equivale a criticità.
- Quando l'attività non è chiamata perché la professione non riceve quota, acquisire la causa solo nel percorso decisionale reale pertinente. Non creare una seconda simulazione delle quote. Non aggiungere copie integrali o chiamate ripetute della preview per ogni tipologia/alba.
- Finestra 360 albe, storici minimi e versionati; non modificare fatti fondamentali, patrimonio permanente, salvataggi aggiuntivi o retention. Nessuna persistenza durante consultazione/preview; stesso candidato SAVE-01, retry senza ripetere operazioni.
- Interfaccia definitiva rinviata a P03.4. Limitarsi a lettori e correttezza semantica dei controlli esistenti (tipologia, non singolo edificio); nessun nuovo layout, grafico o avviso persistente.

## 5. Matrice di collaudo P03.3

| ID | Asserzioni minime |
|---|---|
| M01 | Nuova partita reale e DEV: Costruzione 0, nuove opere 1, manutenzione 1, tutte le preferenze manutenzione 1; priorità nuove opere immutate. |
| M02 | Attivare Costruzione, danno e risorse disponibili: manutenzione organica senza comando individuale. Nessuna riparazione con professione zero. |
| M03 | Entrambe fattibili: priorità 1/1 e 2/1, quote reali e lavoro non usato, unica attività fattibile, entrambe non fattibili; nessuna redistribuzione inversa aggiunta. |
| M04 | Override 0 generale e regionale, valori 1–4, eredità, ripristino; indipendenza di territori e delle due direttive; pari precedenza in ordine canonico. |
| M05 | Consuetudini/coorti, lavoro insufficiente, riserve e impegni, risorse limitanti (materiale, legna, fibre, argilla, pietra ove previste); rispetto bilancio di lavoro e stock; nessuna duplicazione del costo. |
| M06 | Smontaggio, sospensione e trasferimento; riparazioni non interferiscono con recuperi; nessun nuovo lotto o alterazione di E/N Q01. |
| M07 | Usura naturale abitato/disabitato, tecniche, zero manutenzione in abbandono, rioccupazione reale; visibilità ordinaria. |
| M08 | Danno vs impedimento, fattibilità vs consuntivo, cause effettive/ignote, zero vs missing, lettori puri e nessuna anticipazione tecnologica. |
| M09 | Nuova candidata SAVE-01: persistenza di direttive e override espliciti (incluso zero), IndexedDB/reload, fallimento e retry esatti, versioni sconosciute non riscritte. Nessun requisito di migrazione dedicata di vecchie partite. |
| M10 | Retention 359/360/361/818, registro compatto e patrimonio permanente Q01, misure byte/tempi. |
| M11 | Differenziale deterministico contro P03.2B con identiche direttive effettive: identità operativa e dei registri preesistenti, sola proiezione esplicita dei nuovi campi osservativi. RNG controllato attraverso reload, social/feed inclusi. Separatamente misurare effetto autorizzato del nuovo default, non richiedere identità di due politiche diverse e non proiettare via gli effetti reali. |
| M12 | Contratti e integrazioni, tutti i test cumulativi, regressione canonica L4 39/39, build strict, integrità e registro TEST-01. Nessun timeout aumentato o esclusione adattiva. |

Per i test storici che confrontano una candidata precedente con default diversi, inizializzare esplicitamente entrambe le fixture con le stesse direttive effettive per l'obiettivo di parità; preservare le asserzioni e aggiungere verifiche indipendenti del nuovo default. Non rendere tutti i test del nuovo default artificialmente equivalenti al vecchio, non omettere campi operativi dal differenziale. Documentare esattamente eventuali adeguamenti di fixture e motivazioni. Non ripetere il replay diagnostico B/C già risolto se non necessario.

## 6. Consegna

Implementazione circoscritta, senza anticipare P03.4 o P03.5, senza nuova meccanica non approvata. Candidata `ModularizzazioneFase5/dist/MioCiv_UI01_P03_3_CANDIDATO.html`; manifest e impronte TEST-01 aggiornati. Collaudi VM e Chromium mirati, misure e differenziale; pubblicazione atomica solo su candidate/ui-01 con [cert-full], cumulativa e L4 integrali su GitHub. ChatGPT può supervisionare gate e consolidamento, non è necessario impiegare Codex per monitoraggio o riscritture documentali. Main protetto. Se serve un'altra decisione di bilanciamento, esplicitare il limite, non inventare regole. Stato: progettazione approvata, implementazione da avviare, nessun PASS P03.3 anticipato.
