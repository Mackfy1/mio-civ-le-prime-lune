# SAVE-01C.2.3b — Ciclo temporale e controllori ordinari asincroni

## Checkpoint e ambito

Base verificata locale/remota: `5f0443323fa419bfa33db70cee2039f9101a7cea`, PR #95 in bozza, ramo `candidate/ricerca03-prime-abitazioni`. Working tree inizialmente pulito. Candidata del 25 novembre 2026; nessun merge.

**localStorage resta attivo.** IndexedDB non attivato. SaveManager, PersistenceFlow, dispatcher e coordinatore certificati sono riutilizzati senza riscriverne i componenti. Nessuna dipendenza aggiunta al prodotto. Catalogo, tecnologie, formule, probabilità, costi e formato dei salvataggi invariati.

## Contratti introdotti

- `tickAsync(lease=null): Promise<boolean>` usa lo stesso `tickFlow` del tick sincrono. `true` significa che l'alba è stata elaborata e non ci sono decisioni/resoconti pendenti; `false` significa indisponibilità, arresto o errore di persistenza, come per tick. Un'alba può essere già elaborata anche quando il risultato è false: non va rieseguita durante il recupero.
- `advanceAsync(days,auto=false,lease=null)` acquisisce un solo lease per il blocco, massimo **720** albe. Successo ordinario senza valore, come advance; false per blocco/errore. I tick interni ricevono lo stesso lease. Nessun accodamento.
- `saveAsync(internal=false,lease=null): Promise<boolean>` conserva le autorizzazioni di save/canSave, il blocco unload e la distinzione fra stato corrente non persistito e copia transazionale. Usa esclusivamente commitAsync e il recupero SAVE-01B già disponibile.
- Il timer usa un solo timeout seriale. Attende advanceAsync prima di pianificare un nuovo intervallo completo. Gli intervalli durante un'operazione non vengono recuperati; un coordinatore occupato viene ignorato senza toast. Una generazione invalida i callback dopo pausa/cambio velocità. Un'eccezione interrompe il timer.
- `pause` resta sincrono e immediato: la pausa del giocatore richiede stop, annulla le intenzioni precedenti di ripresa e invalida il timer. Le pause interne narrative usano un helper distinto e non richiedono stop al coordinatore. L'operazione indivisibile iniziata termina; la successiva alba non parte. Dopo un await il lease viene verificato e un'eventuale pausa prevale anche su una copia pubblicata successivamente.
- `OrdinaryCommands` acquisisce il lease prima di preparare le modifiche su copia e usa PersistenceFlow per i confini di salvataggio. Le varianti sincrone continuano a eseguire gli stessi generatori. Le chiamate interne usano yield* oppure descrittori con lease esplicito, senza un contesto implicito durante await.
- I listener interessati attendono il risultato effettivo. In caso di rifiuto/errore i controlli vengono riconciliati con i valori precedenti e lo stato reale; non viene eseguita una seconda modifica. I messaggi successivi al save non vengono pubblicati se il commit fallisce.

## Ordine e cadenza

Il corpo dei motori dell'alba è unico. Restano nell'ordine originale: lavoro/ecologia/infrastrutture, demografia/viaggi, avvisi stagionali, SocialEngine, conseguenze differite EventLab, EventAdapter, attivazione EventLab e metriche. I due punti EventLab usano le varianti async quando chiamati dal percorso async; EventAdapter.evaluateNow è sincrono e non scrive lo storage.

**Nessun nuovo save obbligatorio per alba.** Senza eventi, tre o sette albe producono un solo salvataggio finale. Le scritture intermedie EventLab restano quelle originali; con un'attivazione intermedia e il finale si osservano due scritture. Il test confronta esattamente stato, sequenza dei risultati casuali e payload di tutte le scritture sync/async.

Nota circoscritta: `saveSeedPolicy` prima modificava la politica e applicava i vincoli, ma non chiamava save. L'ingresso ora attende una sola scrittura della configurazione; nessuna formula o applicazione delle riserve è cambiata. È una scrittura del comando del giocatore, non una nuova cadenza dell'alba.

## File e chiamanti convertiti

| Sorgente runtime Fase 5 | Funzioni / ingressi |
| --- | --- |
| `097-tutorialengine.jsfrag` | Corpi condivisi di start/next/previous/skip/unlock; inizializzazione conserva le facciate sync |
| `163-eventlab.jsfrag` | saveAsync, ordinarySaveFlow, OrdinaryCommands, riconciliazione dei controlli respinti; EventLab/PersistenceFlow certificati riutilizzati |
| `168-worktutorial.jsfrag` | start/select/finish/exit e osservazione di una vera alba; legna, priorità depositi, trattamenti, sementi e sale nei pasti |
| `174-livestockacquisitiond.jsfrag` | Direttive mandrie, presa visione/continuazione dei resoconti, pausa/ripresa narrativa con lease; formule di acquisizione non modificate |
| `176-tech_pie_colors.jsfrag` | Direttive unificate/globali/regionali, costruzione/manutenzione, produzione del sale, priorità artigianali, cure agricole e semina; pausa interna dei popup |
| `178-routeengine.jsfrag` | Avvio spedizione e liberazione delle provviste: solo confini di persistenza, effetti originali condivisi |
| `184-cargo_steps.jsfrag` | Conferma/annullamento trasferimento campo, fondazione/migrazione e trasferimento risorse: solo coordinamento/persistenza; meccaniche originali invariate |
| `189-eventactivationinspectorfix4.jsfrag` | tickFlow/advanceFlow, timer, comandi alba/settimana/stagione; listener ordinari di politiche, razioni, scorte, preferenze, professioni, direttive regionali, costruzione e attività |
| `196-mio_civ_save_before_restore.jsfrag` | Raccordo pausa interna e priorità della richiesta del giocatore; facciate sync DEV conservate |

Tutti i file sopra si trovano in `ModularizzazioneFase5/src/gioco/runtime/`. Le varianti pubbliche `*Async` sono ingressi espliciti; le chiamate interne fra controllori condividono i generatori, senza acquisire una barriera indipendente. Non vengono convertiti in Promise i metodi sincroni originali.

Test nuovo: `ModularizzazioneFase5/tools/test_save01c23b_time.py`. Workflow esistente esteso con il nuovo test, senza rimuovere controlli. I due test preesistenti di avanzamento DEV e feedback alimentare attendono il rilascio osservabile del coordinatore dove il click non è più sincrono; asserzioni conservate.

## Chiamanti sincroni residui — per C.2.3c / fasi successive

| File / funzione | Motivo |
| --- | --- |
| `163-eventlab.jsfrag`: save, canSave, load, baseState e API EventLab sync | Compatibilità di inizializzazione, caricamento, DEV e test diretti |
| `189-eventactivationinspectorfix4.jsfrag`: tick/advance | Facciate transitorie sincrone; i pulsanti del giocatore e il timer chiamano le varianti async |
| `189-eventactivationinspectorfix4.jsfrag`: confirmNewWorld, importFile, eventPackFile, cataloghi/testi importati, beforeunload | Inizializzazione, import/restore/editor e ultimo tentativo sincrono di salvataggio all'uscita non convertiti globalmente |
| `188-metricsengine.jsfrag`: devCommit, applyDeveloperSetup e laboratorio DEV | Esclusi da C.2.3b |
| `196-mio_civ_save_before_restore.jsfrag`: sandbox, advanceChain/advanceAgriculture, preparatori e API MioCivUnifiedGame di tick/flush/apply/restore | Contratti sync necessari a DEV, bridge e ripristino; backend rimane sincrono |
| `174-livestockacquisitiond.jsfrag`: LivestockAcquisitionD.attempt/transfer e laboratorio regionale, ramo prologo di closeModal | Laboratorio DEV / inizializzazione ancora transitori |
| `129-nativenarratives`, `131-nativeslots`, `151-unifiedcatalog44`, `190-atlaspersistentlibrary` | Importazione/editor/libreria e bridge non ancora convertiti |
| TutorialEngine e WorkTutorial: API originali | I chiamanti di inizializzazione/DEV rimangono sync; i controlli ordinari convertiti usano Flow/*Async |
| Shell: backup/ripristino/sincronizzazione e backend | Nessuna migrazione o conversione globale in questo blocco |

Nessuna API sincrona è collegata a un adattatore async. Il seam async dei test rimane separato dal backend sincrono e non viene serializzato.

## Test realmente eseguiti

| Test | Esito |
| --- | --- |
| `test_save01c23b_time.py` su build canonica in Chromium | **40 PASS** |
| `test_save01c23a_async.py` | **41 PASS** |
| `test_save01b_persistenza.py` | **40 PASS** |
| Build canonica `--strict-release --check` / integrità | PASS, 282 frammenti |
| Sintassi degli script compilati | PASS, 10 script |
| Diff / confronto file fuori perimetro | Catalogo, motori di simulazione, gestori certificati e HTML precedente preservati |

### Copertura dei 20 requisiti di collaudo

1. Clic reale per singola alba e salvataggio finale.
2. Clic settimana: sette albe reali.
3. Parità integrale sync/async su tre albe con PRNG controllato: JSON, numero di estrazioni e payload identici.
4. Scrittura finale ritardata con lease mantenuto.
5–6. Timer reale ×5: 520 ms durante scrittura pendente (oltre due intervalli), nessuna sovrapposizione e nessun recupero degli intervalli.
7. Pausa reale durante scrittura finale e richiesta durante commit intermedio; nessuna alba successiva o ripresa involontaria.
8. Cambio ×1 → ×5 con una sola alba/una sola scrittura nel periodo osservato; callback obsoleti fermati dopo pausa.
9. Evento decisionale fixture attivato durante l'alba: arresto all'alba 2, ledger unico e scrittura intermedia più finale.
10. Arresto con resoconto preesistente e con un segnale di resoconto aggiunto dopo il vero SocialEngine.tick nell'alba: una sola alba.
11. Decisione/popup reale della fixture: ripresa del singolo timer alla velocità precedente; pausa del giocatore prevalente nell'altra prova.
12. Fallimento del commit differito intermedio: niente salvataggio finale, candidato esportabile.
13. Fallimento del save finale dopo sette albe realmente elaborate.
14. Retry senza nuove albe, produzione o estrazioni; conseguenza differita una sola volta.
15. Cadenza originale e confronto dei payload; un commit precedente riuscito non viene annullato o ripetuto.
16–17. Doppio clic e direttiva concorrente rifiutati; select riconciliata al valore reale.
18–19. Priorità professionale reale su copia, scrittura ritardata, fallimento e recupero; controlli edilizi globali/regionali verificati anche con conteggio separato delle scritture sync/async (zero scritture sync nascoste).
20. tick/save e facciate residue mantengono risultati sincroni. L'alba della guida è verificata anche tramite il suo pulsante effettivo, con resoconto mostrato dopo il save.

Le condizioni iniziali, il PRNG della prova di parità, l'evento decisionale controllato e i guasti sono fixture sintetiche dichiarate. I motori dell'alba non vengono sostituiti. Il segnale di resoconto aggiunto dopo il vero SocialEngine.tick è una fixture di arresto, non la certificazione di una spedizione naturale completa. I clic e le selezioni sono eseguiti nel browser reale; i salvataggi passano dal gestore e da localStorage reale, con seam ritardato solo dove esplicitato.

## Adeguamento circoscritto dopo il primo run CI

Il run `45650046801` ha superato i nuovi test, SAVE-01B e i controlli precedenti, poi ha rilevato un'assunzione sincrona nel test dei campioni (`test_cronologia_sintetica_dev.py`, controllo del rinvio). Il test inviava change del campione e cliccava subito la scelta/rinvio mentre la persistenza era ancora pendente; inoltre conservava un riferimento regionale antecedente alla pubblicazione della copia.

Adeguati solo i test: attesa del coordinatore dopo change, riacquisizione della regione corrente prima di rimuovere i lotti della fixture, medesima attesa nella suite feedback alimentare. Le asserzioni preesistenti sono conservate (303 e 20). Un controllo locale isolato ha verificato campione persistito, rifiuto del lotto scomparso e rinvio con campione salvato: **3 verifiche PASS**, nessuna suite cumulativa o campagna ripetuta. Codice del prodotto, HTML e manifest non cambiano per questa correzione.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_SAVE01C2_3b_CICLO_ORDINARIO_CANDIDATO_2026-11-25.html`

- **3.379.627 byte**.
- SHA-256: `9c930fb844b54fbe3ccd304a17b6a7c8a1f19fc5482bbf3347266af6e534e3fa`.
- Precedente HTML certificato SAVE-01C.2.3a e manifest ufficiale conservati integralmente.
- 99 eventi canonici, nessuna tecnologia aggiunta o modificata.

## Limiti

Nessuna nuova campagna naturale locale, nessun collaudo IndexedDB o file:// ripetuto. I 720 giorni sono il limite originale mantenuto nel codice, non una nuova campagna da 720 albe certificata. Non è stata ripetuta localmente la suite cumulativa: GitHub Actions mantiene tutti i controlli e il suo URL/esito viene riportato nella PR e nella consegna. Le operazioni DEV/import/bridge residue della tabella restano volutamente sincrone.

Nessun bilanciamento o formula cambiato per rendere possibile l'asincronia. Nessuna cancellazione di scritture confermate o riesecuzione dei motori nel recupero. **SAVE-01C.2.3c non avviato**, nessun merge in main; candidata soggetta a revisione.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_3b_CICLO_ORDINARIO_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_3b_CICLO_ORDINARIO_CANDIDATO_2026-11-25.html)
