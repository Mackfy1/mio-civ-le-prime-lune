# Mio Civ — Atlante v4.0 · Interprete eventi unificati · Rapporto CANDIDATO

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.  
**Ufficiali IMMUTATI:** gioco v1.61 e Atlante v3.1; `STATO_PROGETTO.md`, `MANIFEST.json` e registro rilasci NON aggiornati.  
**Richiesta:** avviare un nuovo sistema per editare gli eventi direttamente nell'Atlante e importarli nel gioco. La compatibilità con partite storiche NON è obiettivo di questo pilota; resta essenziale non alterare accidentalmente il gioco ufficiale.

## 1. Artefatti pubblicati

| Artefatto | Percorso esatto | Git blob SHA |
|---|---|---|
| Atlante candidato v4.0 | `Atlante/Candidati/MioCiv_Atlante_v4_0_Eventi_Unificati_PILOTA_CANDIDATO.html` | `7653912747b8433a80cc738e23323514c21b0155` |
| Gioco candidato v1.62 | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_Interprete_Atlante_v4_PILOTA_CANDIDATO.html` | `1e07975d9e3116eeb7d548e6bd76660950fe6bca` |
| Catalogo fonte dei cinque eventi pilota | `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_0_PILOTA.json` | `5f18a98a39c412ca3dc3a63b695259d0e2da25d0` |

Il catalogo JSON viene incorporato come dato iniziale in entrambe le candidate; il nuovo editor v4 ne modifica una copia locale e ne esporta una versione completa. Il JSON esportato può essere importato nel gioco v1.62. Il catalogo conservato su GitHub rappresenta la baseline del pilota, non viene automaticamente sovrascritto dalle modifiche fatte nel browser.

## 2. Che cosa funziona ADESSO

**Formato** `miociv-unified-events/1.0` con record `{id,mode,kind,runtime,title,text,choices,variants}` e `mode='native-presentation'`.

- Testi e opzioni dei cinque eventi pilota sono definiti in dati strutturati che l'Atlante v4 espone attraverso il nuovo pulsante **«✧ Editor eventi v4»**. Il pulsante **«↓ Eventi unificati v4»** esporta un JSON importabile.
- Il motore v1.62 aggiunge **`UnifiedEvents`**, un interprete *solo di presentazione*, e un pannello **Impostazioni → Gestisci eventi unificati v4 (JSON)** per importare, sospendere e ripristinare il catalogo.
- L'interprete accetta solo gli ID attesi, conserva ordine e numero delle scelte e utilizza i veri ID risolti da `NativeSlots.choiceId`; **non modifica i riferimenti tecnici `ch[2]`** né il quarto campo tecnico `ch[3]`.
- Il sistema esistente continua ad attivare gli eventi: **`SocialEngine`, `PredatorIncidentEngine`, motore delle spedizioni, `NativeSlots`, `NativeNarratives`, `EventAdapter`**. L'interprete unificato interviene nel punto `pendingEventData()` **dopo** la costruzione nativa dell'evento e per le cronache in `note()`. Le conseguenze native continuano in `resolveEvent()` e non vengono duplicate.
- Testo semplice con segnaposto whitelisted: `{{originale}}`, `{{giorno}}`, `{{regione}}`, `{{specie}}`. Il testo viene poi trattato come normale narrazione ed escapato dalla UI esistente; **nessun `eval`, `new Function` su JSON o codice da import**.
- Variante condizionale del solo tipo **`when.phase='return'|'travel'|'search'`** per eventi di spedizione; in `sped-sentiero` la terza etichetta e descrizione in ritorno vengono selezionate senza alterare l'ID tecnico o la conseguenza nativa.
- L'archivio editoriale delle 43 schede e 335 estratti resta nell'Atlante, ma la **nuova interfaccia v4 governa soltanto cinque eventi**. I 43 eventi NON sono ancora stati rifatti integralmente.

## 3. Cinque casi pilota

| ID | Tipo | Presentazione controllata dall'Atlante | Meccanica che resta nel gioco |
|---|---|---|---|
| `prima-voce` | decisione sociale | titolo, intro, 4 label e descrizioni | istituzione, punteggi e secondo passaggio `institution-selection` |
| `uno-molti` | società/nutrizione | titolo, intro, 4 label/descrizioni, terza etichetta sulla precedenza reale ai cacciatori | `SocialEngine`, `FoodDistributionEngine` e `NutritionCohorts` v1.61 |
| `predatore-caccia` | incidente | titolo, intro contestuale, 3 scelte | incidente, rischio, ferite, calo lavoro in `PredatorIncidentEngine` |
| `sped-sentiero` | spedizione | titolo, intro, 3 scelte + terza scelta condizionale al ritorno | rischio e conseguenze reali di viaggio in `applyExpeditionEventChoice` |
| `un-animale-nei-dintorni` | cronaca | titolo e testo della nota, con segnaposto contestuali | generazione della cronaca dopo un avvistamento reale |

**Gli esiti e gli effetti NON sono editabili nell'Atlante v4 pilota.** Questo è intenzionale: l'obiettivo iniziale è verificare un collegamento robusto tra definizioni e motore. Il futuro supporto a nuove azioni dovrà usare handler espliciti, tipizzati e verificati, con una sola applicazione della conseguenza. Non siamo ancora all'architettura finale di tutte le 43 schede.

## 4. Modifiche al gioco (confronto con v1.61)

- Nuovo `<script id='unifiedEventsData' type='application/json'>` con la stessa baseline dei cinque eventi.
- Nuovo oggetto `UnifiedEvents`: `clean`, `current`, `install`, `reset`, `templateOk`, `field`, `present`, `chronicle`, `manager`. Schemi e token rigidamente limitati.
- In `pendingEventData()`: risultato di `NativeNarratives.present` e `NativeSlots.present` passato a `UnifiedEvents.present` per la sola narrativa. Eventi sconosciuti o pacchetti disattivati usano il vecchio percorso.
- In `note()`: trasformazione facoltativa e selettiva della cronaca «Un animale nei dintorni» dopo il filtro `NativeSlots.chronicle`, preservando tutte le altre note.
- In `showSettings()` e nel binding degli input: gestione importazione/sospensione/ripristino del pacchetto.
- In `load()` e `save()` della **sola candidata v1.62**: nuova chiave locale `miociv-v162-unified-pilot-local` senza lettura della chiave partita ufficiale `miociv-v110-social-local`. Vecchie partite e relativo salvataggio non vengono importati o sovrascritti automaticamente.

**Nessuna riscrittura** di `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `SocialEngine.resolve`, `PredatorIncidentEngine.resolve`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `WorldGen`. Il flusso `resolveEvent` non è cambiato. Campioni di 3.000 caratteri dell'inizio dei 15 moduli principali sono identici al gioco ufficiale: il confronto è statico, non un test di regressione esaustivo.

## 5. Modifiche all'Atlante

- Copia integrale della v3.6 (43 schede e archiviazioni conservate); titolo e chiave dell'editor storico aggiornati per il ramo v4 candidato.
- Editor separato `unifiedV4Dialog` per i cinque record; form di testo/label/description e variante di ritorno per le spedizioni. Non permette di cambiare ID, ordine, numero di scelte e binding.
- Esportazione completa `MioCiv_Eventi_Unificati_v4_0_CANDIDATO.json` con schema definito; backup dei testi v4 attraverso esportazione dedicata. Salvataggio dei cinque record in `miociv_atlante_unificati_v4_0_candidato`, separato dall'archivio tradizionale.
- L'esportazione precedente dei soli slot (`miociv-native-slots/2.0`), dei nuovi eventi (`miociv-event-pack/2.0`) e dei progetti (`miociv-atlas/2.0`) rimane disponibile **come percorso legacy/di archivio**, non va confusa con il nuovo pacchetto unificato.

## 6. Test eseguiti

**Controlli realmente eseguiti in isolamento con codice recuperato da GitHub:**

1. Parsing V8 dei **3 script applicativi dell'Atlante** e dell'unico script del nuovo gioco: tutti compilano sintatticamente.
2. Parsing del JSON di baseline: 5 eventi, 14 scelte tecniche e 1 variante di ritorno.
3. Validator dell'editor: baseline accettata; segnaposto standard accettati; token non whitelist o malformati rifiutati; riordinare scelte, cambiare il tipo runtime, aggiungere eventi e usare una fase non ammessa viene rifiutato.
4. `UnifiedEvents.clean()`: baseline accettata; ID arbitrari, ordine scelta alterato, binding runtime diverso, fase variante non valida, scelta variante inesistente ed eventi extra rifiutati.
5. `UnifiedEvents.present()` su un evento sintetico `first-voice`: modifica correttamente le descrizioni senza toccare `ch[2]`, `ch[3]` e l'oggetto d'ingresso.
6. Spedizione `sentiero`: simulazione fase `travel` e `return`; solo al ritorno la terza etichetta/descrizione usa la variante, **mantenendo lo stesso indice e ID tecnico**.
7. `UnifiedEvents.install()` con un JSON sintetico modificato: pacchetto accettato; `{{giorno}}`, `{{regione}}` e `{{originale}}` interpolati come previsto. Sospensione della presentazione restituisce l'evento nativo originale; ripristino riattiva la baseline.
8. Cronaca: la trasformazione interviene solo sulle note di tipo `cronaca` con titolo corrispondente, non sulle decisioni.
9. Confronto statico dei primi 3.000 caratteri dei moduli core descritti e comparazione nel sorgente degli hook coinvolti: nessuna modifica sostanziale a quei moduli rispetto alla v1.61.
10. I veri `NativeSlotRegistry` e `NativeSlots.eventId` del gioco riconoscono i quattro percorsi nativi decisionali utilizzati nel pacchetto e tutti i 14 ID scelta in ordine.

**Non eseguiti:** apertura manuale dei due HTML in browser, installazione reale JSON nel browser del gioco, prova dell'evento dell'alba 12 in una partita reale, gioco fino all'Uno e i Molti, simulazione completa della spedizione, prova delle conseguenze reali e della cronaca; nessun test su salvataggi storici (deliberatamente fuori ambito). I test isolati non costituiscono un test end-to-end.

## 7. Prova manuale consigliata

1. Scaricare e aprire **Atlante v4.0 candidato** nel browser.
2. Premere **«✧ Editor eventi v4»**, aprire `prima-voce`, modificare la prima etichetta in «Riconoscere un capo tribù — TEST V4» e usare **«↓ Eventi unificati v4»**.
3. Scaricare e aprire **Gioco v1.62 CANDIDATO**, nuova partita (salvataggio locale separato). In **Impostazioni → Gestisci eventi unificati v4 (JSON)** importare il JSON v4.
4. All'attivazione de «La Prima Voce» (dall'alba 12, secondo condizioni native) verificare l'etichetta di prova, tutte le quattro scelte e che, scegliendo, si attivi la successiva decisione sui criteri di guida **una sola volta**.
5. Ripristinare il JSON predefinito e, in una prova separata, verificare la variante di ritorno della spedizione e le scelte dell'Uno e i Molti. Le modalità di sospensione/ripristino servono al confronto con il motore nativo.

## 8. Roadmap prima di una promozione

- **Fase 1 (questo rilascio):** prova del formato, dell'editor e dell'interprete con cinque esempi in categorie diverse.
- **Fase 2:** separazione formale di condizioni e conseguenze con registry di handler *whitelisted*, simulatore di contesti nell'Atlante e test di regressione dei primi cinque.
- **Fase 3:** migrazione per famiglie dei restanti eventi originali (decisioni sociali, predatori, spedizioni, prologhi, segnali, cronache, tutorial), senza duplicare attivazioni e risoluzioni.
- **Fase 4:** l'Atlante governa in modo unico tutti i testi e le definizioni importabili. Solo una successiva versione verificata potrà sostituire i vecchi agganci nel gioco. Il formato potrà evolvere con migrazioni esplicite e test.

**Giudizio:** progresso concreto verso la fonte unica degli eventi, ma **NON è ancora un interprete generale di condizioni e azioni** e **NON elimina ancora la necessità dei test**. Entrambi gli HTML sono **CANDIDATI**. Le versioni ufficiali rimangono v1.61 (gioco) e v3.1 (Atlante).

## Correzione successiva — gestione eventi unificati

**Segnalazione utente:** il pulsante «Gestisci eventi unificati v4 (JSON)» nelle Impostazioni del gioco candidato non apriva la finestra.

**Causa individuata nel codice:** `bind()` usa un listener delegato che chiama `e.target.closest(selector)`. I quattro handler `manageUnifiedEvents`, `importUnifiedEvents`, `toggleUnifiedEvents` e `resetUnifiedEvents` erano presenti, ma gli ID mancavano dal selettore: il listener usciva prima di raggiungerli.

**Correzione applicata alla sola candidata v1.62:** aggiunti i quattro ID alla lista di selettori dell'handler delegato. Nessuna funzione di calcolo, salvataggio, nutrizione, lavoro, scelta o conseguenza modificata.

**Verifiche realmente eseguite:** parsing JavaScript del gioco candidato, confronto del selettore delegato con i quattro ID degli handler, controllo che pulsante e input di importazione esistano nel sorgente, rilettura del blob aggiornato su GitHub (`035eee5cb94216ea94baf24463cb639ed4c9e3c3`). **Non eseguito test manuale in browser:** l'utente deve riaprire il nuovo HTML e provare i quattro comandi. La candidata resta tale; ufficiali invariati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_0_Eventi_Unificati_PILOTA_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_0_Eventi_Unificati_PILOTA_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_Interprete_Atlante_v4_PILOTA_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_Interprete_Atlante_v4_PILOTA_CANDIDATO.html)
