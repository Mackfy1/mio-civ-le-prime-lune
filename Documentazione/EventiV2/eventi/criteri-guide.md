# Scheda 02 — Il riconoscimento delle guide

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE SUL CODICE di main; test di gioco NON eseguiti.** Data 2026-10-21. ID catalogo: **criteri-guide**; ID runtime: **institution-selection**; motore: SocialEngine. Un evento decisionale formativo dipendente dall'istituzione già scelta in La Prima Voce, **non sedici scelte simultanee**: quattro alternative per ciascuno dei quattro rami.

## A. Provenienza verificabile

- Testi e 16 parametri originali: Modularizzazione/src/gioco/js/17-rischi-spedizioni.js:237-275, SOCIAL_LEADERSHIP_CRITERIA; definizioni istituzioni :229-234 e assi :242-249.
- Generazione narrativa runtime e selezione gruppo: 20-societa.js:209-217 institutionSelectionEvent().
- Resolver: 20-societa.js:219-239 adoptInstitutionSelection(), addPhilosophy(), leadershipLearningMultiplier(); dispatch: :791-792.
- Attivazione e recupero legacy: 20-societa.js:803-813, 33-decisioni-eventi.js nel ramo resolveEvent('first-voice').
- Catalogo: Modularizzazione/src/gioco/dati/unifiedCatalogData.json, id=criteri-guide; registro statico 23-registro-slot-nativi.js:1, :39-65.
- Apprendimento: 07-lavoro-produzione.js:207-260, SkillsEngine; persistenza: 28-stato-salvataggi.js:2, :40-44, :91-104.

## B. Titoli e introduzioni ORIGINALI, per istituzione

**chief** — titolo: «Chi guiderà il nostro popolo?»
> È stato riconosciuto il bisogno di un capo. Ma da cosa dovrà nascere il suo prestigio? La comunità conosce già persone capaci di affrontare difficoltà diverse, e ora deve decidere quali qualità desidera riconoscere in una guida.

**council** — titolo: «Chi prenderà posto nel consiglio?»
> La comunità ha affidato le decisioni a un consiglio. Non basta però riunire alcune persone attorno al fuoco: bisogna decidere perché una voce meriti di essere ascoltata più di un’altra.

**assembly** — titolo: «Come ascolteremo tutte le voci?»
> La comunità ha scelto di discutere le decisioni in assemblea. Ma stare insieme non significa ancora sapere come prendere la parola, come affrontare un contrasto o a chi affidare la preparazione delle scelte.

**guides** — titolo: «Come riconosceremo una guida temporanea?»
> Il popolo ha scelto guide diverse per compiti diversi. Quando una difficoltà richiederà una decisione rapida, come verrà individuata la persona da ascoltare?

La voce iniziale del diario Decisioni, creata nel ramo tick, è «Il riconoscimento delle guide» / «La comunità deve stabilire quale qualità riconoscere nelle proprie guide.»; nel collegamento immediato da resolveEvent il testo è invece «La comunità deve scegliere come riconoscere una guida.» Queste due varianti **non sono intercambiabili**. Il pannello include la frase conclusiva: «La scelta stabilirà come si riconoscono le guide, lasciando intatte le direttive del giocatore. Influenzerà l’orientamento della civiltà; l’eventuale piccolo vantaggio all’apprendimento riguarda soltanto attività realmente svolte.» (33-decisioni-eventi.js, modalEvent).

## C–E. Condizioni, destinatari e sedici scelte

Dal ramo immediato: prima va conclusa La Prima Voce; SocialEngine.adoptInstitution() deve aver impostato institution.id e formative.institution, lasciando formative.institutionSelection=false. Il ramo SocialEngine.tick è attivabile a qualsiasi giorno successivo se S.social.formative.institution=true, !institutionSelection e institution.id esiste: **non ha una soglia numerica 12/3600 propria**, ma resta soggetto ai blocchi generali S.pending, expeditionReports e populations()<=0, e alla precedenza del tutorial scorte/prima voce. Il pending conserva anche institutionId, che deve coincidere con S.social.institution.id; se manca/mismatch la funzione presentation restituisce null. Le scelte riguardano l'intera comunità, non istanziano singole persone né modificano coorti età/sesso.

La seguente tabella trascrive i nomi e **tutti i testi delle scelte nel codice**. ID runtime = segmento dopo doppio trattino dell'ID di slot; il gruppo è derivato da institution.id. Delta di default: assi authority (condiviso positivo), force (pacifista positivo), individualism (collettivista positivo), openness (aperta positivo), tradition (riformatrice positiva).

| ID slot completo | Nome pulsante originale | Testo/descrizione originale | Effetto default |
|---|---|---|---|
| chief--forza | Il più forte fra noi | La capacità di fronteggiare un pericolo e difendere il gruppo conta più delle altre qualità. | force -1 |
| chief--saggezza | Il più saggio fra noi | La capacità di ascoltare, giudicare con misura e cercare un accordo guiderà la scelta. | force +1 |
| chief--generosita | Il più generoso | Il popolo riconoscerà chi condivide le risorse e non abbandona chi ha bisogno. | individualism +1 |
| chief--abilita | Il più abile | La guida verrà scelta fra chi sa affrontare i compiti quotidiani e trasmettere ciò che ha imparato. | nessun delta; learningFactor 1.02 |
| council--memoria | Chi custodisce la memoria del popolo | I racconti e le esperienze tramandate saranno la prima fonte di autorevolezza. | tradition -1 |
| council--capacita | Chi ha dimostrato maggiori capacità | Il riconoscimento dipenderà dalle competenze mostrate nel lavoro e nelle difficoltà. | nessun delta; learningFactor 1.02 |
| council--fiducia | Chi gode della fiducia della comunità | Le persone riconosciute per correttezza e attenzione agli altri avranno voce nel consiglio. | individualism +1 |
| council--incarichi | Chi rappresenta i diversi incarichi | Nessuna esperienza pratica dovrebbe restare sempre esclusa dalle decisioni comuni. | authority +1 |
| assembly--parola | Ogni adulto avrà pari diritto di parola | La partecipazione sarà riconosciuta a tutte le persone adulte, senza riservarla a un gruppo ristretto. | authority +1 |
| assembly--accordo | Cercheremo un accordo prima di decidere | I contrasti dovranno essere discussi finché sarà possibile trovare una soluzione condivisa. | force +1 |
| assembly--coinvolti | Ascolteremo soprattutto chi è coinvolto | Chi subirà direttamente le conseguenze di una decisione riceverà particolare attenzione. | individualism -1 |
| assembly--portavoce | Affideremo a turno il compito di parlare | Portavoce diversi prepareranno e riferiranno le questioni, senza appropriarsi stabilmente della guida. | tradition +1 |
| guides--esperienza | Chi conosce meglio il compito | L’esperienza diretta sarà il primo motivo per affidare una responsabilità, e le conoscenze saranno trasmesse ad altri. | nessun delta; learningFactor 1.02 |
| guides--coraggio | Chi ha mostrato coraggio nelle difficoltà | Chi sa affrontare il pericolo senza tirarsi indietro potrà guidare gli altri quando occorre. | force -1 |
| guides--fiducia | Chi ottiene la fiducia delle persone coinvolte | La guida dovrà essere accettata da coloro che prenderanno parte al compito. | individualism +1 |
| guides--rotazione | A turno, perché più persone imparino | Le responsabilità passeranno fra le persone, evitando che restino sempre nelle stesse mani. | authority +1, tradition +1 |

La quarta colonna è la configurazione **default** del motore, non un contratto di personalizzazione già stabilito per il sistema futuro. Per un salvataggio con foundation.criteria sovrascritto e validato, i delta e il fattore possono essere diversi. La descrizione tecnica mostrabile soltanto nelle impostazioni tecniche è generata con i valori di configurazione effettivi (20-societa.js:214-217): elenco degli assi con segno; «nessun asse direttamente modificato» per il dizionario vuoto; se learningFactor>1 mostra il vantaggio percentuale; termina sempre con «Nessuna direttiva modificata.»

## F. Percorso fino alle modifiche reali

Bottone scelta → resolveEvent(i) → UnifiedEventDispatcher.resolve → SocialEngine.resolve(..., ch[2]) → SocialEngine.adoptInstitutionSelection(choice). Questa funzione:
1. normalizza S.social; se manca institution.id o formative.institutionSelection è già true, **ritorna** «Il criterio di riconoscimento è già stato deciso.»;
2. cerca il criterio nel solo gruppo identificato da institution.id; se non esiste ritorna stringa vuota;
3. sceglie tuning dalla proprietà opzionale S.unifiedCatalog.events[id=prima-voce].foundation.criteria[istituzione][choice], altrimenti usa deltas e learningFactor del codice;
4. scrive S.social.institution.selection={id: option.id, name, text, day:S.day, deltas:{...}, learningFactor:(learningFactor||1)};
5. scrive S.social.formative.institutionSelection=true;
6. per ogni coppia axis/value invoca SocialEngine.addPhilosophy(axis,value), che ignora assi non riconosciuti e limita ogni score nell'intervallo **[-9,+9]**;
7. costruisce l'esito «[option.text] Da oggi questo criterio accompagnerà [istituzione minuscola] nelle decisioni della comunità. Non cambia le direttive di lavoro.»; aggiunge, se il fattore >1: « Le conoscenze apprese praticando le attività cresceranno leggermente più in fretta.»;
8. chiama remember('criterio-guida', «[option.name]. [esito]») e note('cronaca','Il riconoscimento delle guide',esito); ritorna l'esito, poi decorabile da NativeNarratives/NativeSlots.

**Dipendenza indiretta certificata dalla lettura del codice:** 20-societa.js:237-239 restituisce un moltiplicatore tra 1 e 1.05 solo se il valore persistito >1 e numerico. SkillsEngine.update() lo applica a moraleFactor per l'**incremento positivo netto** delle abilità effettivamente praticate (07-lavoro-produzione.js:209-260). La formula evolve() è: positive = learning*use*(1-x/100) (o versione speciale manualità); negative = loss*neglect*(x/100); base=clamp(x+positive-negative,0,100); se base-x>0 allora after=clamp(x+(base-x)*moraleFactor(morale)*learningFactor,0,100); altrimenti after=base. moraleFactor(morale)=clamp(0.9+clamp(morale,0,100)/500,0.9,1.1). La scelta non aumenta immediatamente le abilità, non assegna lavoratori, non incrementa risorse e non altera la nutrizione. Le abilità rimangono clamp [0,100]. Sono documentati anche l'eccezione manualità e l'assenza degli esploratori dal lavoro del campo (07-lavoro-produzione.js:212-258).

### Override ammesso dal catalogo attuale

Il campo foundation è conservato in **prima-voce**, non in criteri-guide. In 25-validatore-catalogo.js:35 il validatore accetta authorityPoints completi con quattro interi -9..9 e facoltativamente criteria per gruppi e ID previsti. Ogni override ha esattamente deltas e learningFactor: delta su cinque assi ammessi con interi [-3,+3], learningFactor [1,1.05]; non cambia la presenza dei quattro rami né il loro numero di scelte. Assenza di override → valori originali sopra. Tale dettaglio è essenziale per ricostruire la lettura dei parametri correnti e non fissare i default in modo erroneo.

## G. Salvataggio, idempotenza e vecchie partite

S.social.institution.selection, S.social.formative.institutionSelection e S.social.philosophyScores sono persistiti dentro S e conservati da normalizeSave() → SocialEngine.normalize(). Anche i contenuti in S.social.memory, S.feed, S.pending sono nello stato. SocialEngine.normalize() porta formative.institutionSelection a true quando trova institution.selection e flag falso (20-societa.js:16), evitando di ripresentare il criterio in una partita legacy completata. Le partite con institution scelta ma selection non presente devono poter recuperare l'evento attraverso SocialEngine.tick() senza rifare La Prima Voce. La decisione immediata viene salvata internamente con save(true).

Il guard di adoptInstitutionSelection ritorna testo se già completato; la UI evita il doppio dispatch della **stessa** pending via WeakMap, ma per la migrazione futura è necessario un test specifico su reload e su tentativi duplicati. Non affermare un'idempotenza cross-session non verificata. Le patch dell'Atlante per le scelte devono usare il prefisso corretto: NativeSlots.choiceId() genera institutionId + '--' + ch[2] (23-registro-slot-nativi.js:48-51), **non** l'indice 0-3 fra tutti e sedici.

## H–I. Dipendenze e classificazione

**Predecessore necessario** La Prima Voce, inclusa l'impostazione dei metadati dell'istituzione; **successori indiretti:** orientamenti sociali futuri che leggono i punteggi, SkillsEngine.update se learningFactor>1. Non ci sono altri eventi direttamente generati da adoptInstitutionSelection. L'assenza di effect sui lavori è deliberata. Dati sostituibili: titoli, intro, etichette, descrizioni, configurazione di delta/fattori entro limiti, messaggi. Meccaniche da preservare: SocialEngine.normalize, adoptInstitutionSelection o comando equivalente univoco, addPhilosophy, SkillsEngine.update/evolve e la sua integrazione, persistenza e sincronizzazione feed. Funzione mista: institutionSelectionEvent() (narrativa e diagnostica insieme); SocialEngine.tick() e resolveEvent() (collegamento e meccanica).

## J. Contratto richiesto al FUTURO sistema dichiarativo

Requisiti: evento successore obbligatorio solo quando institution.id esiste e selection non è completata; destinatario globale; discriminante a quattro rami basata su institution.id persistito (non un controllo arbitrario su sesso/coorti); 4 scelte per ramo con ID runtime e ID slot storici conservati; un effetto validate-and-commit dell'istituzione e di ciascun delta; regola di apprendimento futura che legge la configurazione persistita SENZA duplicare il motore SkillsEngine; note e memorie idempotenti; recupero dei vecchi salvataggi con sola institution. Tutto ciò è una **specifica documentale, non codice implementato**.

## K. Test di equivalenza (PROGETTATI, non eseguiti)

- Per ciascuna delle quattro istituzioni, presentare esattamente il titolo/intro e 4 scelte pertinenti; nessuna scelta proveniente da un altro gruppo.
- Eseguire 16 casi (4×4) sullo stesso stato di prova isolato: confrontare selection, punteggi prima/dopo, memoria, note e invarianza di risorse, morale, direttive, popolazione e coorti.
- Casi limite punteggio -9/+9, clamp e assi inattesi; override di deltas/learningFactor valido/invalido e fattore default 1.
- Verificare con una giornata produttiva **reale** che learningFactor 1.02 migliori soltanto i delta positivi netti; nessun guadagno con attività senza pratica e nessuna moltiplicazione di perdite.
- Salvare/riprendere in tre punti: prima di Prima Voce, tra le due decisioni, dopo criteri-guide. Confrontare vecchio salvataggio institution già scelta e flag institutionSelection mancante; evitare doppie cronache/effetti.
- Pending con institutionId incongruente o inesistente: evento non presentabile, nessun effetto spurio; verificare la schermata/modal e il recupero.
- Test di override slot/chOICE con gli ID chief--... etc.; assicurare presentazione corretta anche usando testi personalizzati. Test doppio click.

**Eseguiti:** sola analisi statica del codice di main. **Non eseguiti:** test con Chromium, suite regressione, vecchi salvataggi reali e prove di equivalenza con un nuovo motore (che non esiste ancora).
