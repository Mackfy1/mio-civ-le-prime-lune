# Mio Civ — Blocco 14B: eventi storici interamente configurabili

**Stato:** specifica tecnica iniziale basata su codice reale; implementazione NON completata. Data: 20 ottobre 2026.
**Priorità richiesta:** portare gli eventi storici nel nuovo Atlante, consentendo di modificare meccaniche, condizioni, parametri e conseguenze. La retrocompatibilità con vecchi cataloghi non è un obiettivo di questo blocco.

## Sorgenti accertate
- Gioco candidato v1.62.67: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_67_Ordine_Eventi_B13_CANDIDATO.html`; blob `f984b1f87814adcc797c914d61b491a6948a5ff0`.
- Atlante candidato v5.33: `Atlante/Candidati/MioCiv_Atlante_v5_33_Etichette_Catalogo_B14A_CANDIDATO.html`.
- Inventario `Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_6_CANDIDATO.md`: 43 schede, 20 decisionali, 23 non decisionali; classificazione basata sull'epoca v4.6 (da verificare in sorgenti correnti).
- Mappatura `Documentazione/Candidati/MAPPATURA_MECCANICHE_GIOCO_ATLANTE_v5_10_CANDIDATO.md`.

## Problema di architettura confermato
I record `native-presentation` consentono di personalizzare `title`, `text`, etichette e descrizioni delle scelte e le varianti testuali di spedizione. `UnifiedCatalogRules44.clean` impone uguaglianza esatta del record `activation` e `resolution` con il contratto di riferimento e richiede l'insieme invariato di ID delle scelte: NON sono configurabili dal catalogo. Il runtime nativo risolve in modo imperativo tramite SocialEngine, PredatorIncidentEngine, expeditionFlow, CommunitySignals e altri sistemi. Permettere semplicemente di editare il JSON non modificherebbe il comportamento del gioco e rischierebbe effetti duplicati.

## Obiettivo verificabile
Per ciascuno dei 43 eventi storici rendere disponibili nell'Atlante:
1. Identità e testi: titolo, narrazione, messaggi di esito, scelte e varianti.
2. Attivazione: prerequisiti, soglie, tempi, frequenze, probabilità, regioni/specie coinvolte; opzioni possibili definite dagli effettivi valori di gioco.
3. Decisioni: scelte abilitabili dove previsto, costi e prerequisiti, obiettivi e opzioni consentite dal rispettivo motore.
4. Conseguenze: parametri editabili delle operazioni riconosciute, effetti su risorse, salute, morale, lavoro, popolazione, conoscenze, politica ecc. Nessuna esecuzione di JavaScript importato.
5. Interfaccia: editor unico con categorie comprensibili, spiegazioni delle unità, vincoli min/max, anteprima del risultato e segnalazione di proprietà non ancora collegate.
6. Validazione: verificare contratti identici Gioco/Atlante, salvataggio, esportazione e applicazione reale.

**Non tutti gli eventi hanno scelte**: le 23 schede non decisionali comprendono avvisi, cronache, origini, tutorial, rapporti e eventi automatici. Non vanno trasformati automaticamente in decisioni indipendenti. Ogni evento conserva il proprio contesto e il suo motore produttore.

## Architettura candidata (da implementare incrementalmente)
- Introduzione di una descrizione dichiarativa `native-config` con `nativeId`, `engine`, `trigger`, `parameters`, `choices` e `outcomes`; la forma esatta va determinata per ciascun tipo di evento.
- Registro di **adapter per famiglia di runtime**, non un generico eval: `SocialEngine`, `PredatorIncidentEngine`, `expeditionFlow`, `CommunitySignals`, `OriginEngine`, `WorkTutorial`, `SeasonalPlanning`, avvisi e cronache.
- Il motore originario è l'unico proprietario della decisione e del commit. L'adapter legge parametri validati prima dell'attivazione e applica la scelta **una sola volta** nel normale percorso; non creare un secondo evento `registry` in parallelo.
- Ogni proprietà dell'editor ha un contratto preciso: tipo, unità, intervallo, valore predefinito, proprietario, percorso della lettura e della modifica nello stato, serializzazione e prova funzionale.
- Eseguire l'editor soltanto su proprietà implementate nel runtime; le altre devono essere classificate esplicitamente come *non ancora configurabili* e mai mostrate come operative.
- I dati esportati sono un catalogo dichiarativo, senza script o funzioni importate. Le trasformazioni dovranno rispettare gli invarianti delle coorti età/sesso, `WorkCustom`/`WorkCohorts`, `NutritionCohorts`, distribuzione alimentare e politiche native.
- Valutare un nuovo schema esplicito (es. 4.0) e due nuove candidate incrementali; nessuna promessa di compatibilità storica adesso.

## Sequenza implementativa suggerita
1. **14B/1 Inventario operativo**: verificare l'elenco e la classificazione correnti dei 43 ID, le loro funzioni reali di attivazione, risoluzione, effetti, soglie e dipendenze; distinguere eseguibile, solo editoriale e dinamico.
2. **14B/2 Contratto condiviso**: implementare una scheda tipizzata per le proprietà modificabili, validata da Gioco e Atlante; test di rifiuto di parametri non autorizzati.
3. **14B/3 Sociali (decisioni)**: integrare i primi eventi di SocialEngine con parametri meccanici reali, senza duplicare risultati e conservando il carattere delle scelte.
4. **14B/4 Predatori, caccia e fauna**: probabilità e requisiti biologici solo dove i motori li prevedono; coerenti con popolazioni regionali e lavoro effettivo.
5. **14B/5 Spedizioni**: frequenza, fasi, costi, perdite, requisiti e ricompense realmente applicabili.
6. **14B/6 Cronache, avvisi, origini, tutorial, migrazioni e stagioni**: modelli configurabili appropriati alle schede non decisionali.
7. **14B/7 Revisione completa**: 43/43 eventi classificati e associati a campi funzionali, test di editor → export → installazione → attivazione → scelta → effetto; verificare mancata duplicazione, rollback e salvataggi.

## Principali rischi
- Effetti già scritti nei motori: un `actions` aggiuntivo farebbe doppio conteggio.
- Alcuni parametri non sono semplici soglie: cambiare una scelta sociale o di spedizione può richiedere modifiche mirate alle funzioni originali, non solo dati JSON.
- Le cronache non devono diventare generatori autonomi di risorse o popolazioni.
- "Tutte le funzioni" non significa permettere JS arbitrario o qualsiasi campo di stato; significa rendere editabile **ogni parametro di comportamento appartenente al contratto dell'evento**, con controlli reali e convalida.
- Lo storico inventario v4.6 non certifica la situazione di tutte le 43 schede nelle candidate correnti: ripetere l'audit prima di ogni modifica runtime.

## Confini della consegna
Questo documento definisce il lavoro e accerta l'attuale blocco nel validatore, ma **non modifica ancora** `UnifiedCatalogRules44`, SocialEngine o l'editor. Nessuna candidata software nuova è stata prodotta dal 14B e nessuna promozione effettuata.


## Integrazione fondamentale — eventi fondativi e istituzioni (20 ottobre 2026)

Gli eventi sociali storici non sono necessariamente semplici variazioni di una statistica. Possono **inizializzare strutture permanenti della civiltà**: istituzioni, consuetudini, filosofia sociale, credenze, memorie, diritti, regole di distribuzione e forme di autorità. Il catalogo editoriale deve riconoscere esplicitamente questa semantica.

### Categorie da mappare per ciascuna scelta
- **Fondazione / inizializzazione**: un'istituzione o consuetudine compare per la prima volta nello stato persistente.
- **Transizione / riforma**: un sistema già fondato cambia, con precondizioni e compatibilità controllate.
- **Effetto quantitativo**: morale, scorte, salute, lavoro, alimentazione e simili.
- **Dipendenze future**: nuove condizioni di accesso a decisioni, pratiche o eventi successivi, comprese le conseguenze culturali.
- **Cronaca e presentazione**: testi che descrivono effetti applicati dai motori, senza applicarli di nuovo.

### Vincoli progettuali
1. **Una sola inizializzazione**: per le strutture uniche, il motore deve impedire rifondazioni involontarie e duplicazioni al replay, reload o a una nuova occorrenza.
2. **Coerenza con stato storico**: se una civiltà ha già una forma istituzionale, una scelta di fondazione può richiedere un'esplicita transizione, non sovrascrivere il dato.
3. **Parametri con significato**: l'editor presenta alternative, criteri e conseguenze realmente interpretabili dai motori; niente generico set arbitrario di chiavi di stato.
4. **Dipendenze integrate**: un cambiamento di consuetudine deve essere letto dagli stessi sistemi che governano lavoro, distribuzione alimentare, filosofia e eventi sociali, senza una copia parallela del dato.
5. **Catalogazione degli invarianti**: documentare per ogni evento stato inizializzato, stato modificato, prerequisiti, opzioni ammissibili, condizioni successive ed effetti derivati.
6. **Il runtime resta autorevole**: i parametri dichiarativi modificano una sola esecuzione dell'evento originale; nessun nuovo evento registry che ripeta la fondazione.

### Primo ambito operativo
Prima di implementare l'editor universale, mappare gli eventi sociali inizializzatori di SocialEngine (istituzioni, credenze, consuetudini e scelte collettive), e verificare le ripercussioni su FoodDistributionEngine, WorkCustom, NutritionCohorts e sulle altre parti interessate. Non assumere che tutte le famiglie seguano lo stesso contratto.
