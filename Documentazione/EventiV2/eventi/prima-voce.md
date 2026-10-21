# Scheda 01 — La Prima Voce

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE SUL CODICE di main; test di gioco NON eseguiti.** Data dell'analisi: 2026-10-21. Fonte tecnica: Gioco v1.62.101, branch main, sorgenti modulari. ID catalogo: **prima-voce**; runtime: **first-voice**. Tipologia: decisione formativa sociale, una volta per partita in condizioni normali; motore proprietario SocialEngine. Questa scheda descrive il comportamento osservato nel codice, non un nuovo sistema già disponibile.

## A. Identità e mappa sorgenti

- Registro: Modularizzazione/src/gioco/js/23-registro-slot-nativi.js:1 (ID stabile, 4 scelte, outcome=true), :39-64 (associazione e patch).
- Catalogo base: Modularizzazione/src/gioco/dati/unifiedCatalogData.json, record id=prima-voce, blob aeae9813e9995df267f62c21f9fc8877dcea6951; i campi title/text/choices del catalogo possono essere segnaposto, NON sono la narrativa nativa.
- Generazione testo: Modularizzazione/src/gioco/js/20-societa.js:199-204, firstVoiceEvent().
- Generazione pending: stesso file :802-808, SocialEngine.tick(), richiamato da 37-impostazioni-interfaccia.js:56.
- Risoluzione ed effetti: 20-societa.js:205-208 e :791-792, adoptInstitution() / resolve().
- Istituzioni predefinite: 17-rischi-spedizioni.js:229-234; punteggi: :249.
- Presentazione e dispatch: 33-decisioni-eventi.js:1-8, :27-90 (modalEvent/resolveEvent); 26-eventi-unificati.js:98-171.
- Salvataggio: 28-stato-salvataggi.js:2, :40-44, :91-104; 20-societa.js:1-17.

## B. Narrazione originale integrale e composizione

Titolo: **La Prima Voce**. Il primo capoverso si determina da ExperienceEngine.ensure().work, ordinato in ordine decrescente per valore (20-societa.js:200). Con attività prevalente registrata e valore >0:

> Le prime albe hanno visto la comunità dedicarsi soprattutto [all'attività scelta]. Fra gli incarichi del campo e i bisogni di chi vi abita, cresce la necessità di riconoscere chi debba coordinare le scelte comuni.

L'espressione tra parentesi quadre è esplicativa, NON testo letterale: la sostituzione avviene tramite dizionario, riportato sotto. In mancanza di esperienza positiva:

> Nelle prime albe, fra le necessità del campo e le decisioni quotidiane, emerge il bisogno di riconoscere una forma di coordinamento.

Secondo capoverso fisso:

> A chi affidare le decisioni comuni? Nessuna scelta crea un potere assoluto: le persone potranno continuare a sostenere o contestare le decisioni della guida.

Dizionario della frase dinamica, in ordine: raccolta → «alla raccolta»; caccia → «alla caccia»; artigianato → «all’artigianato»; estrazione → «all’estrazione»; coltivazione → «alla coltivazione»; pesca → «alla pesca»; allevamento → «all’allevamento». Per una chiave sconosciuta viene usato «alle attività quotidiane». L'ordinamento usa la prima coppia con valore massimo; in caso di parità prevale l'ordine di enumerazione dell'oggetto work. La memoria di esperienza non è inventata retroattivamente: vedere ExperienceEngine.

Testo di apertura della cronaca decisionale (20-societa.js:808): «La comunità deve riconoscere una prima forma di coordinamento.»

### Le quattro scelte originali

| Indice runtime | ID catalogo/slot | Testo pulsante | Descrizione originale | Argomento del motore |
|---|---|---|---|---|
| 0 | riconoscere-un-capo-trib | Riconoscere un capo tribù | Una guida stabile assume il coordinamento della comunità. | chief |
| 1 | formare-un-consiglio-degli-esperti | Formare un consiglio degli esperti | Più persone riconosciute per esperienza condividono le responsabilità. | council |
| 2 | riunire-un-assemblea-comunitaria | Riunire un’assemblea comunitaria | Le decisioni principali vengono discusse collettivamente. | assembly |
| 3 | affidarsi-a-guide-temporanee | Affidarsi a guide temporanee | La responsabilità cambia secondo il compito e le competenze. | guides |

La descrizione della scelta (secondo elemento della tripla runtime) è anche l'esito di base ritornato da SocialEngine.resolve; l'esito può essere decorato da NativeNarratives/NativeSlots e apparire nella voce delle Decisioni (33-decisioni-eventi.js:55-63). Il testo di memoria generato da adoptInstitution è «La comunità ha riconosciuto [un/un’/delle] [istituzione in minuscolo] come prima forma di organizzazione.», con articolo deciso in base all'ID. La scelta non produce automaticamente un'altra cronaca di tipo cronaca, ma marca/aggiunge la voce di tipo decisioni; vedere sezione G.

## C. Condizioni di attivazione e precedenze

SocialEngine.tick() deve essere raggiunto durante un'alba (37-impostazioni-interfaccia.js:56) e supera subito se: esiste S.pending; ci sono rapporti di spedizione da mostrare; populations() <= 0. Il precedente test prioritario nello stesso tick è **La fame alle nostre spalle** (stock-first-memory): se non completato, questo evento prende il posto della Prima Voce anche oltre l'alba 12. Dopo tale test, occorrono congiuntamente:
1. S.social.formative.institution falso;
2. S.day >= (valore opzionale S.unifiedCatalog.events[id=prima-voce].nativeStartDay, oppure 12);
3. S.day <= 3600.
Il validatore ammette nativeStartDay intero da 1 a 3600 (25-validatore-catalogo.js:26). Nessuna probabilità/cooldown dedicato è presente in questo ramo; il completamento è il flag. Non esistono nell'evento restrizioni per sesso, tecnologia, morale o risorse (oltre al controllo generale di popolazione positiva). Non è garantito che parta esattamente all'alba 12 se un altro evento pendente ha precedenza.

S.pending risultante: {kind:'social', eventId:'first-voice'}. La presenza di un'istituzione, se non riconciliata con formative.institution, non è di per sé la guardia del primo evento: preservare entrambi i dati.

## D. Destinatari

L'evento riguarda **l'intera comunità** attraverso S.social. Non identifica un individuo leader né crea ruoli separati per età/sesso. Il riferimento alle esperienze di lavoro è aggregato (ExperienceEngine.ensure().work). Popolazione tramite populations() comprende regioni, spedizioni e migrazioni (28-stato-salvataggi.js:120-121), non una singola regione.

## E–F. Scelte, operazioni e scritture meccaniche

Il percorso è: bottone con data-choice indice → resolveEvent(i) → UnifiedEventDispatcher.resolve → handler social → SocialEngine.resolve(p,i,ch) → SocialEngine.adoptInstitution(ch[2]) (20-societa.js:791-792, :205-208).

Per ogni chiave chief/council/assembly/guides, adoptInstitution:
- verifica esistenza in SOCIAL_INSTITUTIONS, altrimenti esce senza effetto;
- normalizza S.social e scrive S.social.institution = {id, chosenDay:S.day, origin:'La Prima Voce', status:'attiva', selection:null, ...metadati dell'istituzione};
- scrive S.social.philosophy.authority = item.orientation;
- scrive S.social.philosophyScores.authority = S.unifiedCatalog[id=prima-voce].foundation.authorityPoints[id] se presente, altrimenti INSTITUTION_AUTHORITY_POINTS[id], altrimenti 0;
- scrive S.social.formative.institution=true e institutionSelection=false;
- chiama SocialEngine.remember('institution', testo), che aggiunge {day,kind,text} a S.social.memory e taglia la lista oltre 100 elementi (20-societa.js:18).

| id | Nome istituzione | Orientamento | Punteggio authority predefinito | Durata | Autorità |
|---|---|---|---:|---|---|
| chief | Capo tribù | accentrato | -3 | Stabile, riformabile | Prevalentemente accentrato |
| council | Consiglio degli esperti | condiviso | +1 | Stabile, composizione variabile | Condiviso fra poche figure |
| assembly | Assemblea comunitaria | condiviso | +2 | Continua, convocata quando necessario | Condiviso nella comunità |
| guides | Guide temporanee | distribuito | +3 | Temporanea, secondo il compito | Distribuito secondo i compiti |

Altri metadati salvati per ogni istituzione (17-rischi-spedizioni.js:230-233): legitimacy, scope, reaction. Sono testi informativi distinti dalla meccanica. Il valore authority viene **assegnato**, non sommato. Nessuna quantità di cibo, salute, lavoro, popolazione, morale o scorta cambia direttamente. Una configurazione valida foundation.authorityPoints (quattro interi -9..9) può modificare il punteggio, senza cambiare il proprietario della funzione: 25-validatore-catalogo.js:35. Gli altri assi sociali restano invariati.

### Effetto concatenato NON trascurabile

Conclusa la scelta, resolveEvent rileva first-voice e istituzione esistente con formative.institutionSelection falsa; genera subito S.pending={kind:'social',eventId:'institution-selection',institutionId:...}, registra una voce Decisioni «Il riconoscimento delle guide», salva e apre il secondo evento **senza avanzare un'altra alba** (33-decisioni-eventi.js:70-77 circa, individuare il blocco tramite stringa eventId==='first-voice'). Anche SocialEngine.tick() dispone dello stesso ramo di recupero per salvataggi legacy (20-societa.js:809-813). Questo collegamento è essenziale per l'equivalenza.

## G. Persistenza, salvataggi e compatibilità

- Stato persistente: S.social.institution (inclusi selection=null), S.social.philosophy.authority, S.social.philosophyScores.authority, S.social.formative.institution, S.social.formative.institutionSelection=false, S.social.memory; S.feed con la scelta annotata; S.pending successivo.
- S.social iniziale è generato da SocialEngine.initial() (20-societa.js:1-2); normalize() ricompone defaults e, quando manca philosophyScores nei vecchi salvataggi, ricava authority da INSTITUTION_AUTHORITY_POINTS[istituzione] (20-societa.js:3-17). Il punteggio configurato non può quindi essere recuperato perfettamente da un vecchio file che non lo conservava.
- baseState() usa social:SocialEngine.initial(), pending:null; normalizeSave() usa SocialEngine.normalize (28-stato-salvataggi.js:2,44).
- Save locale pilota: miociv-v162-unified-pilot-local; load() tenta prima tale chiave e poi miociv-v110-social-local, non sovrascrive il salvataggio v1.61 (28-stato-salvataggi.js:91-104).
- Il salvataggio ordinario non manuale viene eseguito con save(true) al termine della decisione e nel passaggio concatenato; save() senza internal è bloccato mentre pending è presente. I dati dell'istituzione sono nel JSON S.
- Il dispatcher evita un doppio trattamento della **stessa identità di oggetto pending nella sessione** con WeakMap; non è una prova transazionale di idempotenza attraverso ricaricamenti o schede concorrenti (26-eventi-unificati.js:139-171). Per il nuovo sistema serve conservare lo stato dei passaggi completati e fare prove su reload.
- Il risultato narrativo predefinito è filtrabile da NativeNarratives e NativeSlots, che non devono duplicare gli effetti.

## H. Collegamenti e dipendenze

Predecessore operativo: La fame alle nostre spalle (per precedenza tick); esperienza lavorativa già registrata determina la variante narrativa. Successore **immediato**: Il riconoscimento delle guide (vedi scheda criteri-guide). S.social.institution influisce sulle future rappresentazioni sociali, ad esempio institutionVoice() (20-societa.js:20-25). Tutte le successive scelte formative si appoggiano a formative.institution; la religione aspetta almeno il giorno configurato/100 e 30 albe dopo chosenDay (20-societa.js:814-817). Nessun lavoratore viene riassegnato da questa scelta.

## I. Separazione delle responsabilità

**Sostituibili in futuro come dati:** titolo, introduzione e varianti, etichette/descrizioni delle 4 scelte, link narrativo, identificazione del trigger in un nuovo formato purché equivalente. **Da preservare come meccanica:** SocialEngine.normalize/initial/remember, adozione dell'istituzione o sua futura operazione equivalente, punteggi filosofia, accesso alle esperienze reali, dispatcher/risoluzione protetta, concatenamento criteri-guide, persistenza del salvataggio, rendering/cronaca fino a migrazione dimostrata. **Misti da separare:** SocialEngine.firstVoiceEvent, SocialEngine.tick e resolveEvent: contengono sia narrazione/trigger sia salti di stato. I servizi Shared non vanno cancellati perché una scheda non li usa.

## J. Specifica di ricostruzione FUTURA, non implementata

Richiede un evento decisionale globale con ID stabile, funzione di eleggibilità composita (popolazione>0, non pendente, nessun report, istituzione non formata, alba configurata..3600, precedenza scorte); un lettore dell'esperienza aggregata per comporre l'introduzione; quattro scelte con payload chief/council/assembly/guides; un'operazione atomica/validata equivalente a adoptInstitution, senza applicare manualmente la stessa modifica nell'interprete; una memoria sociale e registrazione Decisioni; follow-up obbligatorio immediato su criteri-guide; conservazione dei vecchi flag e dei profili. Se il futuro modello separa la meccanica, l'esecuzione deve essere una e una sola.

## K. Banco di prova per equivalenza (SOLO PROGETTATO)

1. Da S iniziale giorno 11, stock tradition già completata, popolazione >0, senza pending: nessuna Prima Voce; giorno 12: un pending first-voice e una nota Decisioni.
2. A giorno 12 con stockTradition.originDone falso: deve comparire prima stock-first-memory. Dopo risoluzione, la Prima Voce dovrà essere eleggibile.
3. Senza attività registrate: intro generico; con lavoro prevalente di caccia: intro «alla caccia»; gestire pareggi tra attività.
4. Quattro test separati delle scelte, confrontando integralmente institution (compresi legitimacy/duration/scope/reaction), filosofia, memoria, feed, e che nessuna risorsa/lavoratore/morale sia modificato.
5. Asserire che dopo ogni scelta compare subito institution-selection della sottoclasse corretta, mantenendo pausa e velocità.
6. Salvataggio e ricaricamento prima della scelta, tra le due scelte e dopo entrambe; verificare che non riappaiano scelte concluse e che i campi su vecchi save vengano ricostruiti senza perdere le coorti.
7. Config nativeStartDay e foundation.authorityPoints valide e fuori limiti; verificare successo/rifiuto e invarianti.
8. Doppio click e reentrancy; scelta inviata una sola volta; replay legacy v1.61 e nuova partita.

**Esecuzione effettiva in questa fase:** lettura statica delle funzioni e dei JSON del branch main. **NON ESEGUITI:** browser, gameplay, test automatici, salvataggi storici reali. Non si può ancora dichiarare equivalenza runtime.
