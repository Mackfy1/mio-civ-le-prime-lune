# Ricognizione tecnica delle 43 schede — Atlante v3.2 CANDIDATO

**Data:** 19 ottobre 2026  
**Stato:** candidato di revisione; `main` conserva come ufficiale **Atlante v3.1** e **gioco v1.61**.  
**Base editor:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`.  
**Candidato prodotto:** `Atlante/Candidati/MioCiv_Atlante_v3_2_Ricognizione_43_Schede_CANDIDATO.html`.  
**Motore verificato:** `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`.

## Risultato e significato dei numeri

- **43/43 schede** hanno un `id` registrato sia nel gioco sia nell'editor, e i due registri sono **identici**. Questo **non** significa che ogni testo storico venga visualizzato o modificato in partita.
- **84 ID di scelta** dichiarati dal registro. I passaggi della guida iniziale sono documentali e non hanno ID di scelta importabili via `NativeSlots`.
- **314 indirizzi dichiarati in origine**, di cui **12 campi non sicuri** (4 etichette, 4 descrizioni e 4 esiti della scheda dinamica `peso-scelta`). La candidata v3.2 espone quindi **302 indirizzi potenzialmente esportabili**: 43 incipit, 33 titoli, 80 etichette, 80 descrizioni, 63 esiti e 3 scene speciali del Primo Patto. Sono conteggi statici, **non test di partita superati**.
- Le `completeNarratives` storiche non equivalgono agli slot importabili: alcune contengono porzioni di sorgente vecchie, frammenti parziali o template dinamici; cambiare il ruolo editoriale non crea un collegamento nel motore.

## Interventi nella candidata v3.2

1. **Trasparenza per ogni scheda.** All'apertura viene mostrato il numero dei campi con indirizzo stabile e il relativo tipo (incipit, titolo, etichette, descrizioni, esiti, scene). Una nota separa esplicitamente la verifica statica da quella in partita.
2. **Esportazione del titolo della guida.** `WorkTutorial.show` usa `NativeSlots.apply('tutorial-lavoro/title', ...)`: in v3.1 questo titolo non era incluso nel JSON stabile perché mancava il tipo `tutorial` dalla whitelist dei titoli esportabili. In v3.2 è incluso.
3. **Titoli solo documentali segnalati.** Dieci schede non hanno un punto d'uso del titolo attraverso l'attuale instradamento `NativeSlots`: il titolo resta modificabile come nome del catalogo, ma l'editor lo indica chiaramente come *non esportato nel gioco*.
4. **Protezione delle scelte dinamiche.** Il motore costruisce le opzioni di `peso-scelta` (evento runtime `tradition-focus`) dai candidati vivi `ctx.candidates`, fino a 15. Il registro ne propone quattro etichette fisse e `NativeSlots.choiceId()` abbina per posizione, non per ID reale dell'accordo. V3.2 considera quindi le quattro etichette, descrizioni ed esiti **solo documentali**, non esportabili come patch stabili; modifiche a quei campi producono un avviso. Una correzione completa richiederà una mappatura sicura nel gioco, con progetto e test di compatibilità separati.
5. **Testi di interfaccia corretti.** Rimossi alcuni riferimenti alla v1.60 nelle sezioni di collegamento e indicato esplicitamente il gioco v1.61.
6. **Salvataggio separato e reversibile.** Chiave `miociv_atlante_eventi_v3_2_candidato`, con fallback a v3.1 e alle chiavi precedenti. Nessuna scheda, ID, regola di gioco, pacchetto di eventi o JSON di partita è stato alterato.

## Arretrato delle trascrizioni storiche: classificazione automatica preliminare

Nelle 43 schede sono stati trovati **335 frammenti di `completeNarratives`**. Applicando le **regole già presenti nell'editor** ai metadati di v3.1, **290** ricevono il ruolo provvisorio `review` («Da identificare») e **55** risultano sospetti con il filtro `nativeSuspect` (possibili residui di codice, linee di sorgente o segnaposto irregolari). Le due categorie possono sovrapporsi. Questi contatori sono **indicatori di lavoro**, non diagnosi che tutti i testi siano sbagliati o inutilizzati. Per esempio, il Primo Patto ha 16 estratti già usati dalla mappatura speciale del suo editor.

Priorità suggerita per revisione *testuale* (numero di estratti etichettati `review`): `uno-molti` **40**, `via-forza` **34**, `confini` **33**, `oltre-visibile` **31**, `peso-riforma` **24**, `situazioni-correnti-v1-41` **22**, `memoria-scorte` **13**, `primo-boccone` **13**, `campo-abbandonato` **10**. Il totale comprende anche testi documentali che potrebbero non dover diventare slot importabili.

Per ciascuno dei frammenti si dovrà verificare: origine/versione effettiva, presenza nel motore v1.61, contesto di visualizzazione, eventuali valori dinamici, slot di destinazione e possibilità di collegamento **senza modificare** il senso o le conseguenze della decisione. Solo dopo questa identificazione si potrà aggiungere una mappatura affidabile, se serve.

## Inventario completo

La colonna *campi* è il numero degli indirizzi dichiarati dal registro v1.61, **non sempre esportabili in sicurezza**: per `peso-scelta` soltanto i 2 campi di titolo e incipit sono considerati esportabili nella candidata (al posto dei 14 dichiarati). Non sono un numero di testi nuovi né un certificato di test in partita.

| # | Scheda | ID stabile | Tipo runtime | Campi | Verifica necessaria |
|---:|---|---|---|---:|---|
| 1 | I primi incarichi comuni | `tutorial-lavoro` | tutorial | 2 | Guida: titolo e primo passo; altri passi documentali |
| 2 | La fame alle nostre spalle | `memoria-scorte` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 3 | La Prima Voce | `prima-voce` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 4 | Oltre il Visibile | `oltre-visibile` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 5 | Il Primo Patto | `primo-patto` | social | 23 | Decisione sociale: scelte ed esiti nativi |
| 6 | A chi dare il primo boccone | `primo-boccone` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 7 | L’Uno e i Molti | `uno-molti` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 8 | Oltre i Nostri Confini | `confini` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 9 | La Via della Forza | `via-forza` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 10 | Il Peso delle Tradizioni — scelta dell’accordo | `peso-scelta` | social | 2* | Decisione sociale: scelte ed esiti nativi |
| 11 | Il Peso delle Tradizioni — riforma | `peso-riforma` | social | 14 | Decisione sociale: scelte ed esiti nativi |
| 12 | Un predatore si avvicina al campo | `predatore-campo` | predator | 11 | Decisione predatori: opzioni ed esiti nativi |
| 13 | Un pericolo durante la caccia | `predatore-caccia` | predator | 11 | Decisione predatori: opzioni ed esiti nativi |
| 14 | Un pericolo durante la raccolta | `predatore-raccolta` | predator | 11 | Decisione predatori: opzioni ed esiti nativi |
| 15 | Il campo è stato abbandonato | `campo-abbandonato` | return | 6 | Evento di ritorno: opzioni senza esito importabile |
| 16 | Il riconoscimento delle guide | `criteri-guide` | social | 50 | Decisione sociale: scelte ed esiti nativi |
| 17 | Il cammino si fa difficile | `sped-sentiero` | expedition | 8 | Scelta spedizione: opzioni senza esito importabile |
| 18 | L’acqua è difficile da trovare | `sped-acqua` | expedition | 8 | Scelta spedizione: opzioni senza esito importabile |
| 19 | Riferimenti incerti | `sped-orientamento` | expedition | 8 | Scelta spedizione: opzioni senza esito importabile |
| 20 | Animali potenzialmente pericolosi | `sped-fauna` | expedition | 8 | Scelta spedizione: opzioni senza esito importabile |
| 21 | Provviste e distanza | `sped-isolamento` | expedition | 8 | Scelta spedizione: opzioni senza esito importabile |
| 22 | Condizioni avverse | `condizioni-avverse` | exp-auto | 1 | Cronaca automatica spedizione |
| 23 | Tracce nel territorio | `tracce-nel-territorio` | exp-auto | 1 | Cronaca automatica spedizione |
| 24 | Materiali superficiali osservati | `materiali-superficiali-osservati` | exp-auto | 1 | Cronaca automatica spedizione |
| 25 | Resoconto del ritorno di una spedizione | `resoconto-spedizione` | report | 1 | Resoconto spedizione: testo contestuale |
| 26 | Un animale nei dintorni | `un-animale-nei-dintorni` | chronicle | 2 | Cronaca per titolo corrente |
| 27 | Razioni ostacolate dalle riserve | `fame-cibo-disponibile-ma-protetto` | signal | 2 | Segnale selezionato per titolo |
| 28 | Provviste ordinarie limitate / Razioni insufficienti | `la-fame-si-avvicina` | signal-multi | 1 | Segnali razioni: instradamento multiplo |
| 29 | Il cambio di stagione | `il-cambio-di-stagione` | season | 1 | Testo stagione: incipit soltanto |
| 30 | La vita segue il suo corso | `la-vita-segue-il-suo-corso` | chronicle | 2 | Cronaca per titolo corrente |
| 31 | Situazioni correnti · fame, ferite, viaggi, morale e caccia | `situazioni-correnti-v1-41` | signals-common | 1 | Testo comune di segnali |
| 32 | Avvicinarsi dell’inverno v1.42 | `avvicinarsi-dell-inverno-v1-42` | signal | 2 | Segnale selezionato per titolo |
| 33 | Arrivi / ritorni / trasferimenti | `arrivi-ritorni-trasferimenti` | migration-chronicle | 1 | Cronaca trasferimenti: titoli riconosciuti |
| 34 | Gli esploratori che non tornano | `origine-esploratori` | origin | 2 | Prologo: titolo e descrizione |
| 35 | Le mandrie oltre le colline | `origine-mandrie` | origin | 2 | Prologo: titolo e descrizione |
| 36 | La ricerca di nuove terre | `origine-nuove-terre` | origin | 2 | Prologo: titolo e descrizione |
| 37 | Oltre l’orizzonte | `origine-oltre-orizzonte` | origin | 2 | Prologo: titolo e descrizione |
| 38 | La caccia non dà risultati: specie autorizzata | `prede-non-trovate` | hunt-warning | 1 | Avvisi caccia: testo contestuale |
| 39 | La caccia alla specie riprende | `prede-tornate` | hunt-return | 1 | Ripresa caccia: cronaca contestuale |
| 40 | Rimedi insufficienti per i feriti | `rimedi-insufficienti` | signal | 2 | Segnale selezionato per titolo |
| 41 | Una spedizione richiede attenzione | `spedizione-richiede-attenzione` | signal | 2 | Segnale selezionato per titolo |
| 42 | Lo spirito della comunità è fragile | `morale-fragile` | signal | 2 | Segnale selezionato per titolo |
| 43 | Prelievo di riserva per la spedizione | `prelievo-scorte-spedizione` | chronicle | 2 | Cronaca per titolo corrente |

## Rischi di mapping verificati con il codice del gioco

**Scelte dinamiche di `tradition-focus` (`peso-scelta`).** Le decisioni sono prodotte da `SocialEngine.traditionCandidates()`, con un elenco ordinato per rilevanza che comprende razioni, garanzia, precedenza ai cacciatori, consuetudini di lavoro, scorte e tutela venatoria (fino a 15 opzioni nell'evento). Il motore `NativeSlots.choiceId()` usa qui il solo indice della scelta e il registro dell'Atlante elenca quattro categorie fisse. **È un possibile collegamento al testo sbagliato**, non soltanto una lacuna documentale. La candidata non genera le 12 patch scelta/descrizione/esito di questa scheda e produce un avviso se sono modificati campi pertinenti. **Attenzione:** il gioco v1.61 può ancora accettare pacchetti legacy contenenti quegli ID; la protezione introdotta riguarda l'esportazione della candidata, non le importazioni arbitrarie nel motore. Una futura correzione al gioco dovrà usare l'ID reale del candidato selezionato anziché la posizione, con migrazione dei vecchi JSON.

**Guida e resoconto spedizione.** `tutorial-lavoro` descrive sei passi editoriali e `resoconto-spedizione` conserva due righe di catalogo aggiuntive, ma i rispettivi registri non dichiarano alcun ID di scelta. Questi elementi ora sono segnalati come **passaggi non giocabili** e le modifiche alle loro etichette non vengono esportate come scelte. Il titolo della guida invece è agganciato tramite `NativeSlots.apply` e ora può essere esportato.

## Riscontro statico dei 335 estratti nel sorgente v1.61

È disponibile anche l'archivio strutturato `Atlante/Candidati/AUDIT_335_ESTRATTI_v1_61_v3_2.json`, con una voce per ciascuno dei 335 estratti, posizione e ID scheda, indizio di corrispondenza, caratteri e possibile presenza di codice.

- **205** estratti: testo identico riscontrato *nel sorgente* del gioco v1.61.
- **43** estratti: primi 72 caratteri ritrovati nel sorgente, ma testo completo non identico.
- **87** estratti: nessuna corrispondenza testuale diretta individuata con quei criteri.
- **55** estratti: segnalati dal filtro esistente `nativeSuspect` come possibili frammenti di codice o espressioni irregolari (la condizione è indipendente dai tre gruppi sopra).

**Interpretazione cauta:** perfino un riscontro esatto nel sorgente può rappresentare codice archivistico, un ramo condizionale non attivato o una stringa usata in un contesto diverso. Un mancato riscontro non prova che il testo sia inesistente: alcuni passaggi vengono composti dinamicamente. La candidata ora mostra questa indicazione anche nella scheda del singolo estratto, senza confonderla con un ID stabile o con un test in partita.

## Punti di attenzione

**Collegamenti condizionati.** Le scelte sociali, le minacce dei predatori e le spedizioni richiedono che il motore costruisca l'evento con il `kind` e l'`eventId` previsti. Molti segnali sono identificati dal titolo generato dal motore. L'identità dei registri non prova da sola tutti questi percorsi.

**Ritorni e spedizioni.** Il gioco v1.61 utilizza `NativeSlots.result` per scelte sociali e incidenti da predatori, non per tutti i tipi di evento. Il registro **non** dichiara esiti importabili per le cinque schede spedizione e per il ritorno al campo: la candidata non finge che esistano.

**Frammenti storici.** Le schede dell'Atlante contengono trascrizioni più antiche della versione attuale. Per renderle davvero personalizzabili bisogna identificare il relativo punto d'aggancio nel codice v1.61, poi proporre una modifica separata e compatibile al gioco: non basta spostarle da «Da identificare» a «Conseguenze».

**Compatibilità.** Il formato dei testi rimane `miociv-native-slots/2.0`; quello dei progetti `miociv-atlas/2.0`. Gli ID tecnici e tutte le 43 schede sono invariati.

## Verifica isolata dei percorsi runtime dichiarati

Utilizzando i metodi `valid()`, `eventId()` e `choiceId()` **estratti direttamente dal gioco v1.61**:

- **302/302 indirizzi** che la candidata offre per l'esportazione sono riconosciuti dal validatore `NativeSlots.valid()`.
- Gli **12 ID di `peso-scelta` esclusi** sarebbero anch'essi accettati dal gioco v1.61: la differenza è la sicurezza semantica della mappatura, non la validità formale.
- Le associazioni `kind`/`eventId` verificate per i principali tipi di decisione (`social`, `predator-incident`, `abandoned-return`, `expedition`) non presentano discrepanze.
- Un test isolato di `stableTextEdits()` dimostra che il titolo della guida viene esportato, i passaggi editoriali e le scelte dinamiche bloccati non vengono esportati, e la descrizione della terza scelta di «L’Uno e i Molti» continua a essere esportabile.
- Questi sono test **di codice**; non certificano l'esito di tutte le scelte né il comportamento del browser.

## Verifiche realmente eseguite

- Parsing del JSON interno della v3.1 e della v3.2: **OK**.
- Parsing V8 dei **2 script** applicativi della candidata: **OK**.
- Confronto degli ID, dell'ordine e dell'intero contenuto di tutte le 43 schede con la v3.1: **identici**.
- Confronto registri `NATIVE_SLOT_REGISTRY` vs `NativeSlotRegistry`: **identici**.
- Esecuzione isolata di `stableTextEdits()` in un test JavaScript: **il titolo modificato della guida viene esportato**; **il titolo del resoconto spedizione non viene esportato**, con avviso.
- Inventario delle 314 posizioni dichiarate: **completato**; 12 disabilitate in v3.2 per ambiguità nella mappatura dinamica `tradition-focus`; 302 rimangono potenzialmente importabili.

## Test ancora da fare

- Verificare con un caso riproducibile che la scheda `peso-scelta` non esporti nessuna patch di scelta, anche quando vengono modificate etichette, descrizioni o esiti; il codice della candidata supera già una prova isolata, ma non è stato testato nel browser.


- Aprire la **candidata v3.2 nel browser** ed esaminare un evento per categoria.
- Esportare e importare nel gioco un JSON che modifichi davvero il titolo della guida iniziale.
- Verificare le descrizioni/esiti dinamici durante le scelte (incluso «L'Uno e i Molti», che l'utente sta provando separatamente).
- Aprire un autentico progetto personalizzato v3.1 nella candidata e verificarne la conservazione.
- Eseguire prove rappresentative di segnali, cronache, prologo e spedizioni; i 314 slot non sono stati testati singolarmente.
- Individuare frammenti storici oggi non collegati da sottoporre a **una futura versione candidata del gioco** (nessuna modifica al motore finché non necessaria e verificata).

**Prossima decisione:** testare l'editor v3.2, poi lavorare per categorie sui frammenti non collegati e su eventuali hook mancanti. Non promuovere la v3.2 senza revisione.
