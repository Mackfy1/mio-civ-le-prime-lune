# Rapporto tecnico — Mio Civ Atlante v3.6 CANDIDATO

**Data:** 19 ottobre 2026. **Ramo:** `main` — repository privato `Mackfy1/mio-civ-le-prime-lune`.
**Base:** `Atlante/Candidati/MioCiv_Atlante_v3_5_Sociali_Gruppo3_CANDIDATO.html` (SHA Git `319ae1ea71d0753131a8316725e5f968a7089225`).
**Nuovo HTML:** `Atlante/Candidati/MioCiv_Atlante_v3_6_Revisione_Completa_43_Schede_CANDIDATO.html` (SHA Git `872322be94b949b41399f3448d4d8f8dad8b8461`).
**Gioco di riferimento:** `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`, blob Git `8d5c3cda7a3b81da301e4739d8d5e449e66e0663`.
**Stato ufficiale invariato:** gioco v1.61; Atlante v3.1. Nessuna promozione della candidata.

## 1. Risultato e contatori

- **43/43 schede** munite di nota `editorialAudit`: le 8 della v3.5 conservate, altre **35 schede** dotate ora di nota statica contro la sorgente v1.61.
- **335/335 estratti storici** classificati e conservati, 204 dalle versioni precedenti e **131 analizzati in questa sessione**. Nessuno è diventato direttamente codice o patch per effetto della sola classificazione.
- **43 ID e tutti gli ID/ordine delle scelte conservati**; `completeNarratives[].text`, `.label`, `.origin` invariati rispetto a v3.5; `intro`, `choices`, `conditions`, `actions`, `nativeSlotTexts`, `trigger` invariati.
- **302 indirizzi potenzialmente esportabili** in v3.5 (con 12 campi dinamici bloccati per `peso-scelta`); **296 indirizzi potenzialmente esportabili in v3.6** dopo blocco prudenziale di 6 slot per le terze scelte condizionali delle spedizioni. Questo è un conteggio di schemi, NON di collegamenti verificati durante il gameplay.
- **Nuovi agganci creati nel gioco: zero.** Collegamenti runtime individuali verificati end-to-end: **zero nuovi**, non perché tutti falliscano, ma perché non si è condotta una prova in partita.
- **Collegamenti disabilitati cautelativamente: 6 nuovi**, più 12 già esclusi. **Estratti riscritti/recuperati come nuovi testi canonici: zero**; riferimenti storici originali preservati.

## 2. Registro completo delle 43 schede

**Lettura tabella:** «Slot teorici» indica il numero di indirizzi validabili ed esportabili dall'editor, non patch già create o percorsi runtime di ogni variante provati. «Documentali» include tutti gli estratti storici, persino quelli con riferimento a uno slot. «Senza aggancio» conta frammenti marcati come tali, non il numero completo degli hook che sarebbe possibile progettare.

| # | ID / scheda | Componente o funzione | Attivazione | Estratti esaminati | Slot teorici | Documentali | Superati | Senza aggancio | Rischio o limite |
|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | `tutorial-lavoro` · I primi incarichi comuni | WorkTutorial.show, observe | Alla nuova partita (prima delle decisioni formative); guida volontariamente richiamabile. Sei passi operativi più resoconto della vera  | 7 | 2 | 7 | 0 | 6 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 2 | `memoria-scorte` · La fame alle nostre spalle | SocialEngine.tick -> StockEngine.event / StockEngine.choose -> NativeSlots.present / NativeSlots.r | Da S.day >= 3 quando S.stockTradition.originDone è falso; con popolazione presente e nessun evento pendente o rapporto di spedizione bl | 13 | 14 | 13 | 0 | 0 | L'incipit si sostituisce globalmente, senza scene separate. Dettagli choices[i][3] non hanno slot. Il testo dell'esito contiene una prima parte variabile policy |
| 3 | `prima-voce` · La Prima Voce | SocialEngine.firstVoiceEvent, adoptInstitution | Dall’alba 12 (entro alba 3600), se non esiste ancora una prima istituzione. | 7 | 14 | 7 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 4 | `oltre-visibile` · Oltre il Visibile | SocialEngine.religiousCandidates / religiousContext / beyondVisibleEvent / adoptBelief / beliefPre | Da alba max(100, social.institution.chosenDay + 30) fino a 3600; prima istituzione presente, interpretazione spirituale non ancora scel | 31 | 14 | 31 | 0 | 0 | Nessuno slot per sostituire indipendentemente i dieci temi né per la singola descrizione del clima. I quattro slot scelta descrizione e outcome esistono, ma cam |
| 5 | `primo-patto` · Il Primo Patto | SocialEngine.firstPactContext / firstPactEvent / adoptFirstPact; NativeSlots.scene('primo-patto',b | Dall'alba max(180,(religiousOrigin.day//100)+35) fino a 3600; dopo interpretazione spirituale, prima consuetudine non ancora affrontata | 16 | 23 | 16 | 0 | 0 | Qui i sei ID di scelta sono riconosciuti tramite ch[2], non attraverso il numero del pulsante. L'ID tutela_locale resta stabile anche se la voce facoltativa è a |
| 6 | `primo-boccone` · A chi dare il primo boccone | SocialEngine.tick -> FoodDistributionEngine.event / FoodDistributionEngine.choose -> FoodDistribut | Dopo social.formative.customs quando S.foodCustom.decided è falso, da max(240,(firstPact.chosenDay//180)+35), popolazione presente e ne | 13 | 14 | 13 | 0 | 0 | Il diritto alimentare classifica sei fasce di età. La regola adulti non riserva il cibo ai lavoratori o ai cacciatori reali. La priorità per cacciatori, se succ |
| 7 | `uno-molti` · L’Uno e i Molti | SocialEngine.collectiveContext / collectiveEvent / adoptCollective / FoodDistributionEngine / Nati | Alba max(720, social.firstPact.chosenDay + 90) fino a 3600, dopo una prima consuetudine/Patto, senza orientamento collettivo già deciso | 40 | 14 | 40 | 0 | 0 | L'ID editoriale della terza scelta resta 'garantire-un-primo-aiuto-senza-impo' ma corrisponde a ch[2] con valore runtime reciprocita: NON rinominarlo. La patch  |
| 8 | `confini` · Oltre i Nostri Confini | SocialEngine.foreignEvent / foreignContext / adoptForeign | Dall’alba 1800, almeno 90 albe dopo L’Uno e i Molti e dopo di esso; entro 3600. | 33 | 14 | 33 | 0 | 0 | Contesto e condizioni dipendono dal codice |
| 9 | `via-forza` · La Via della Forza | SocialEngine.forceEvent / forceContext / adoptForce | Dall’alba 2880 e almeno 90 albe dopo Oltre i Nostri Confini, entro 3600. | 34 | 14 | 34 | 0 | 0 | Contesto e condizioni dipendono dal codice |
| 10 | `peso-scelta` · Il Peso delle Tradizioni — scelta dell’accordo | SocialEngine.traditionFocusEvent, chooseTraditionFocus | Dall’alba 3150, almeno 90 albe dopo Confini e Forza, entro alba 3600; appare il passaggio di selezione soltanto con più consuetudini op | 4 | 2 | 4 | 0 | 0 | Opzioni di consuetudine dinamiche: quattro ID storici non corrispondono semanticamente alle candidature; scelta per posizione NON sicura. |
| 11 | `peso-riforma` · Il Peso delle Tradizioni — riforma | SocialEngine.traditionCandidates / traditionContext / traditionChanges / traditionEvent / adoptTra | Dall'alba max(3150, forceChoice.day + 90, foreignChoice.day + 90) fino a 3600, dopo scelte Confini e Forza; se più accordi validi esist | 24 | 14 | 24 | 0 | 0 | Slot 14 campi per la riforma, ma non esistono slot distinti per ciascun tipo di accordo o ciascun effetto della riforma. Le scelte possono cambiare WorkCustom,  |
| 12 | `predatore-campo` · Un predatore si avvicina al campo | PredatorIncidentEngine.event, resolve | Un animale aggressivo presente raggiunge l’area del campo; solo se esistono abitanti e nessun’altra scelta pendente. | 1 | 11 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 13 | `predatore-caccia` · Un pericolo durante la caccia | PredatorIncidentEngine.event, resolve | Una battuta di caccia in corso incontra un predatore realmente presente. | 1 | 11 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 14 | `predatore-raccolta` · Un pericolo durante la raccolta | PredatorIncidentEngine.event, resolve | Raccoglitori attivi incontrano un animale aggressivo. | 1 | 11 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 15 | `campo-abbandonato` · Il campo è stato abbandonato | abandonedReturnEvent, resolveAbandonedReturn | Un gruppo rientra al campo di partenza ormai abbandonato e il suo luogo di ricongiungimento è altrove. | 10 | 6 | 10 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 16 | `criteri-guide` · Il riconoscimento delle guide | SocialEngine.institutionSelectionEvent, adoptInstitutionSelection | Immediatamente dopo La Prima Voce; il contenuto dipende dall’istituzione scelta. | 4 | 50 | 4 | 0 | 4 | Quattro tipi di istituzione, ognuno con quattro scelte. ID costruito con istituzione e ID scelta, non solo indice. |
| 17 | `sped-sentiero` · Il cammino si fa difficile | EXP_EVENTS.sentiero, expeditionEventPresentation | Terreno e difficoltà del percorso. | 8 | 6 | 8 | 0 | 0 | Al ritorno la terza scelta cambia etichetta e descrizione: due slot necessitano di protezione editoriale. |
| 18 | `sped-acqua` · L’acqua è difficile da trovare | EXP_EVENTS.acqua, expeditionEventPresentation | Territori con acqua interna scarsa; fabbisogno e rischio. | 8 | 6 | 8 | 0 | 0 | Al ritorno la terza scelta cambia etichetta e descrizione: due slot necessitano di protezione editoriale. |
| 19 | `sped-orientamento` · Riferimenti incerti | EXP_EVENTS.orientamento, expeditionEventPresentation | Conoscenza dei percorsi sotto livello 2 e terreno complesso. | 8 | 6 | 8 | 0 | 0 | Al ritorno la terza scelta cambia etichetta e descrizione: due slot necessitano di protezione editoriale. |
| 20 | `sped-fauna` · Animali potenzialmente pericolosi | EXP_EVENTS.fauna, expeditionEventPresentation | Specie aggressiva realmente presente nella regione attraversata. | 8 | 8 | 8 | 0 | 0 | Gli otto frammenti sono condivisi fra cinque eventi; un testo esatto può appartenere a un altro evento. |
| 21 | `sped-isolamento` · Provviste e distanza | EXP_EVENTS.isolamento, expeditionEventPresentation | Provviste rispetto al viaggio restante; isolamento e possibilità di sostentamento. | 8 | 8 | 8 | 0 | 0 | Gli otto frammenti sono condivisi fra cinque eventi; un testo esatto può appartenere a un altro evento. |
| 22 | `condizioni-avverse` · Condizioni avverse | resolveAutomaticExpeditionEvent, NativeSlots.apply | Durante il viaggio, quando la stagione o l’ambiente rendono il cammino difficile. | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 23 | `tracce-nel-territorio` · Tracce nel territorio | resolveAutomaticExpeditionEvent, NativeSlots.apply | Durante la ricerca, in presenza di fauna ancora non riconosciuta. | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 24 | `materiali-superficiali-osservati` · Materiali superficiali osservati | resolveAutomaticExpeditionEvent, NativeSlots.apply | Durante la ricerca, quando il territorio presenta materiali di superficie. | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 25 | `resoconto-spedizione` · Resoconto del ritorno di una spedizione | showExpeditionReport, expeditionNarrativeSummary | Al ritorno o alla conclusione di una spedizione. | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 26 | `un-animale-nei-dintorni` · Un animale nei dintorni | PredatorIncidentEngine.tick, note, NativeSlots.chronicle | Avvistamento di un animale presente che non provoca una minaccia concreta. | 6 | 2 | 6 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 27 | `fame-cibo-disponibile-ma-protetto` · Razioni ostacolate dalle riserve | CommunitySignals.current, NativeSlots.bulletin | Segnale attuale: razione effettivamente insufficiente e cibo protetto presente; il giocatore può autorizzare il prelievo. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 28 | `la-fame-si-avvicina` · Provviste ordinarie limitate / Razioni insufficienti | CommunitySignals.current, NativeSlots.bulletin | Segnale attuale se scorte ordinarie <3 albe di fabbisogno o razione effettiva inferiore alla scelta; distingue razionamento volontario  | 1 | 1 | 1 | 1 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 29 | `il-cambio-di-stagione` · Il cambio di stagione | SeasonalPlanning.headline, NativeSlots.apply | Al cambio di ogni stagione, circa ogni 90 albe. | 1 | 1 | 1 | 1 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 30 | `la-vita-segue-il-suo-corso` · La vita segue il suo corso | note, NativeSlots.chronicle | Ogni 28 albe. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 31 | `situazioni-correnti-v1-41` · Situazioni correnti · fame, ferite, viaggi, morale e caccia | CommunitySignals.current, commonSignal | Monitoraggio dinamico dei campi e spedizioni: scorte ordinarie, fame, feriti e medicinali, morale, spedizioni, prede senza catture e pe | 22 | 1 | 22 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 32 | `avvicinarsi-dell-inverno-v1-42` · Avvicinarsi dell’inverno v1.42 | SeasonalPlanning.signal, bulletin | Quando l’inverno è vicino e le provviste di almeno un campo sono fragili. | 9 | 2 | 9 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 33 | `arrivi-ritorni-trasferimenti` · Arrivi / ritorni / trasferimenti | deliverMigration, deliverTransfer, NativeSlots.chronicle | Al completamento di viaggi e spostamenti reali. | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 34 | `origine-esploratori` · Gli esploratori che non tornano | OriginEngine.description/title, NativeSlots.origin | Selezionato su una nuova partita soltanto se compatibile con il mondo procedurale e le sue condizioni reali. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 35 | `origine-mandrie` · Le mandrie oltre le colline | OriginEngine.description/title, NativeSlots.origin | Selezionato su una nuova partita soltanto se compatibile con il mondo procedurale e le sue condizioni reali. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 36 | `origine-nuove-terre` · La ricerca di nuove terre | OriginEngine.description/title, NativeSlots.origin | Selezionato su una nuova partita soltanto se compatibile con il mondo procedurale e le sue condizioni reali. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 37 | `origine-oltre-orizzonte` · Oltre l’orizzonte | OriginEngine.description/title, NativeSlots.origin | Selezionato su una nuova partita soltanto se compatibile con il mondo procedurale e le sue condizioni reali. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 38 | `prede-non-trovate` · La caccia non dà risultati: specie autorizzata | HuntingWatch.step/current, NativeSlots.bulletin/chronicle | Dopo quattro albe di Caccia realmente lavorata, con priorità positiva per una specie localmente identificata e nessuna cattura, una sol | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 39 | `prede-tornate` · La caccia alla specie riprende | HuntingWatch.step, NativeSlots.chronicle | La caccia registra nuovamente una cattura effettiva di una specie per cui era già attivo l’avviso. | 1 | 1 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 40 | `rimedi-insufficienti` · Rimedi insufficienti per i feriti | CommunitySignals.health/current, NativeSlots.bulletin | Feriti realmente presenti e medicinali locali insufficienti rispetto alle cure previste. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 41 | `spedizione-richiede-attenzione` · Una spedizione richiede attenzione | CommunitySignals.expedition/current, NativeSlots.bulletin | Spedizione realmente in corso con feriti, privazioni alimentari oppure provviste scarse rispetto al viaggio. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 42 | `morale-fragile` · Lo spirito della comunità è fragile | CommunitySignals.morale/current, NativeSlots.bulletin | Morale globale sotto 43: distingue gravità e richiama eventuale fame o perdite realmente registrate. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |
| 43 | `prelievo-scorte-spedizione` · Prelievo di riserva per la spedizione | StockEngine.releaseExact, note, NativeSlots.chronicle | Solo dopo l’azione esplicita del giocatore nella preparazione della spedizione, se il cibo ordinario manca ma la riserva è sufficiente. | 1 | 2 | 1 | 0 | 0 | Gli estratti originali sono documentali: il registro NativeSlots non ne dimostra automaticamente l'esecuzione. |

**Nota sugli slot:** 296 indirizzi contati con il registro del candidato; il gioco v1.61 riconosce strutturalmente `title`, `intro`, `choice/{id}/label|description|outcome` quando previsti e tre scene del Primo Patto. La validità formale non prova che il campo arrivi al componente giusto in ogni situazione.

## 3. Corrispondenze e classi editoriali

Conteggio globale delle etichette aggiunte/ereditate: `storico`: 136; `mancante`: 10; `collegato`: 48; `dinamico`: 139; `superato`: 2.

- `collegato`: estratto annotato come riferimento a uno slot, ma va modificato nel campo stabile distinto (non importare l'estratto).
- `dinamico`: testo o template costruito dal motore in base alla partita; la trascrizione storica non costituisce un ramo editabile separatamente.
- `storico`: parte di archivio o sorgente da preservare, che può non essere la frase mostrata.
- `superato`: testo precedente che non corrisponde più alla presentazione v1.61.
- `mancante`: per intervenire su quel dettaglio servirebbe un nuovo aggancio nativo.

## 4. Verifiche di codice e scoperte importanti

1. **`NativeSlots.eventId()`** identifica `social`, `predator-incident`, `expedition`, `abandoned-return` tramite identificativi e contesto. Cronache, segnali, origini, guida e automatici seguono invece percorsi `chronicle`, `bulletin`, `origin`, `apply`.
2. **`peso-scelta`:** `traditionFocusEvent()` costruisce sino a 15 candidature correnti mentre i quattro ID storici sono posizionali. Restano **12 campi non esportati** per evitare patch collegate al patto sbagliato.
3. **`criteri-guide`:** `institutionSelectionEvent()` crea quattro scelte per una delle quattro istituzioni. `NativeSlots.choiceId()` usa l'ID istituzione e `ch[2]` per costruire il codice `institutionId--choiceId`; 16 codici nel registro, solo quattro visibili alla volta.
4. **Spedizioni:** `expeditionEventPresentation()` modifica etichetta e descrizione della terza scelta di `sentiero`, `acqua`, `orientamento` durante la fase `return`. La candidata blocca l'esportazione di **tre etichette e tre descrizioni**, ma ne conserva i valori nell'editor. Le cinque schede storiche di spedizione condividono gli stessi otto estratti: l'appartenenza alla scheda è stata annotata senza alterare i testi.
5. **Predatori:** `PredatorIncidentEngine.tick()` genera rischi da animali e lavoro reali; un estratto storico riepilogativo non è una stringa nativa intera. Conseguenze e rallentamenti dipendono dalla risoluzione.
6. **Tutorial:** `WorkTutorial.show()` applica `/title` e `/intro` soltanto al primo paragrafo della prima schermata; non agli altri passi.
7. **Rapporto spedizione:** `showExpeditionReport()` usa solo `resoconto-spedizione/intro` per la sintesi, mentre rapporto dettagliato, avviso nessun testimone e controlli restano nativi.
8. **Segnali/cronache:** `NativeSlots.bulletin()` e `chronicle()` filtrano alcuni titoli esatti; `commonSignal()` applica un testo su tutti i segnali, non su singoli frammenti del pannello.

## 5. Modifiche dell'Atlante candidato

- `atlasData.version` da `3.5-candidato` a `3.6-candidato`; note `editorialAudit` per 35 schede e categorie `editorAuditCategory` per tutti i 335 estratti. Gli estratti non sono stati sostituiti.
- `renderNativeTextEditor()`: mostra categorie **TESTO COLLEGATO, TESTO DINAMICO, TESTO STORICO, TESTO SUPERATO, COLLEGAMENTO MANCANTE** dove il metadato è presente. I campi normali d'esportazione sono separati dalle trascrizioni.
- `nativeReturnChoiceAmbiguous()` e `stableTextEdits()`: non esportano terza etichetta/descrizione delle tre spedizioni con variante di ritorno. `nativeSlotInventory()` riflette l'esclusione.
- Chiave locale nuova `miociv_atlante_eventi_v3_6_candidato`, fallback a v3.5 e versioni precedenti; `mergeAuditMetadataFromBaseline()` conserva i nuovi metadati; nomi di export aggiornati a v3.6.
- **Nessuna variazione al motore**, alle politiche delle scorte, alle coorti per età/sesso, ai dati nutrizionali, ai risultati delle decisioni, ai salvataggi delle partite o agli HTML ufficiali.

## 6. Test effettuati e test assenti

**Eseguiti in questa sessione:** recupero documentazione e sorgente v1.61 e candidata v3.5; parsing JSON della v3.6; controllo numero schede (43), estratti (335), audit (43) e nuovi estratti (131); confronto completo di `id`, `title`, `choices`, `intro`, `conditions`, `actions`, `nativeSlotTexts`, `trigger` rispetto alla baseline e di `completeNarratives[].text/label/origin`; sintassi JavaScript V8 dei **due script applicativi**; pubblicazione della candidata su GitHub e lettura successiva con SHA Git verificato.
**Analisi del sorgente**, non test di esecuzione: `NativeSlots`, `SocialEngine`, `PredatorIncidentEngine`, `EXP_EVENTS`, `WorkTutorial`, `CommunitySignals`, `SeasonalPlanning`, `HuntingWatch`, `OriginEngine`; percorso delle scelte condizionali e patch di ritorno.
**Non eseguiti:** test completo in browser; test di `stableTextEdits()` in ambiente isolato dopo la nuova protezione; import/export reale `miociv-native-slots/2.0`; test runtime isolati di tutti i rami; migrazione di progetti personali; prove di gameplay. In particolare, la terza scelta «Nutrire prima chi va a caccia» in una partita vera NON è confermata dall'utente.

## 7. Compatibilità, rischi e prossimi interventi

- Importare un JSON di patch da un altro generatore può aggirare le esclusioni editoriali per `peso-scelta` e terze opzioni di spedizione; il motore v1.61 non possiede un controllo semantico per fase/accordo.
- Le nuove categorie di audit sono metadati editoriale: vecchie versioni dell'Atlante potrebbero non conservarli se ri-esportano i progetti. Salvare un backup JSON prima delle prove.
- Per editing granulare: considerare in **una futura revisione approvata del motore** hook semantici alle candidature dinamiche, fasi delle spedizioni, passaggi tutorial, campi tecnici `choices[i][3]`, rami dei pannelli di segnalazione e stagioni.
- La classificazione statica di ogni estratto non equivale a provare che tutte le scelte si visualizzino in ogni contesto: l'Atlante v3.6 resta **CANDIDATO**.
- Reversibilità: riaprire v3.5 candidata; la v3.1 ufficiale e il gioco v1.61 non sono stati modificati. Nessuna modifica a `MANIFEST.json`, `STATO_PROGETTO.md` o `REGISTRO_MODIFICHE.md`.

**Stato di fine sessione:** audit statico completo 43/43 e 335/335, collegamenti runtime ancora da testare e certificare in browser/partita.

---

## Appendice — verifiche successive del 19 ottobre 2026

**Esiti comunicati dall'utente (test manuali nel browser, non ripetuti dall'IA):** 6/6 prove dichiarate superate:

1. Apertura generale dell'Atlante e navigazione.
2. Scheda «La Prima Voce».
3. Scheda «Il Peso delle Tradizioni — scelta dell'accordo».
4. Scheda «Il cammino si fa difficile».
5. Scheda «I primi incarichi comuni».
6. Modifica, conservazione al salvataggio ed esportazione dei testi collegati.

**Test isolati eseguiti da ChatGPT DOPO la prima pubblicazione del rapporto, sul codice effettivo della candidata v3.6 (senza modificare il gioco):**

- `stableTextEdits()` originale della v3.6 con dati di default: **1 patch** (descrizione della terza scelta di `uno-molti`), zero avvisi. ID accettato dal validatore nativo.
- Modifica sintetica dell'etichetta di una scelta di `prima-voce`: **2 patch** (quella predefinita più quella nuova), zero avvisi; ID della nuova patch corretto.
- Modifica sintetica delle scelte archivistiche di `peso-scelta`: **nessuna patch delle scelte** e avviso generato.
- Modifica sintetica di etichetta e descrizione della terza scelta nelle tre schede `sped-sentiero`, `sped-acqua`, `sped-orientamento`: **nessuna patch dei campi ambigui** e avviso per ciascun evento. Una scelta non ambigua di `sped-sentiero` genera invece la patch prevista.
- `NativeSlots.clean()` e `NativeSlots.apply()` del motore v1.61, con pacchetto sintetico valido: patch accettata e testo applicato.
- `NativeSlots.present()` con evento sociale sintetico `first-voice`: modifica di introduzione e prima etichetta correttamente applicata; le altre scelte rimangono inalterate.
- `NativeSlots.choiceId()`: quattro sottoistituzioni di `criteri-guide` riconosciute per ID semantico; `autonomia` del `primo-patto` riconosciuta anche al quinto posto.
- `mergeAuditMetadataFromBaseline()` su progetto v3.5 **simulato e personalizzato**: testo storico e titolo editoriale personalizzati conservati; nuova categoria di audit integrata.

**Limitazioni dei test:** tutti i test con stato sintetico sono isolati e non simulano intere albe, salvataggi reali, browser del gioco o conseguenze delle decisioni. L'esportazione manuale dell'Atlante è riuscita secondo l'utente, ma **non risulta ancora verificato l'import reale del nuovo JSON nel gioco v1.61** né la comparsa del testo personalizzato durante un evento attivato in partita. Non è stato ancora comunicato il test gameplay di «Nutrire prima chi va a caccia».

**Stato dopo questi controlli:** v3.6 resta **CANDIDATA**, con interfaccia testata positivamente dall'utente e alcuni percorsi di patch validati isolatamente. Questo aggiornamento riguarda soltanto il rapporto candidato e non promuove la versione ufficiale.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v3_5_Sociali_Gruppo3_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_5_Sociali_Gruppo3_CANDIDATO.html)
- [MioCiv_Atlante_v3_6_Revisione_Completa_43_Schede_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_6_Revisione_Completa_43_Schede_CANDIDATO.html)
