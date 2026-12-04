# SAVE-01C.2.4a — Inizializzazione e caricamento asincroni

Base verificata: `a957d0d2ced41f22d7fea026a5e0352631263ac3`, PR #95 in bozza, ramo `candidate/ricerca03-prime-abitazioni`. Working tree inizialmente pulito. Nessun merge o attivazione IndexedDB; localStorage resta operativo. Nessuna modifica a catalogo, motori, probabilità, formule o narrazione.

## Implementazione

- `src/05-script.htmlpart`: readAsync/readRawAsync condividono parsing, validazione e diagnostica con read; retry dei caricamenti attende il callback del Gioco. Una chiave corrente non leggibile non consente fallback. Un originale precedentemente rilevato non può sparire ed essere interpretato come nuova partita. Conservati originali ed esportazione di emergenza. Storage editoriale distinto dalla persistenza della partita.
- `src/gioco/runtime/163-eventlab.jsfrag`: loadAsync legge la chiave storica soltanto in assenza della corrente; normalizzazione originale su copia, validazione prima/dopo. Il driver dei contesti isolati può ripristinare anche le definizioni territoriali ad ogni confine asincrono.
- `src/gioco/runtime/189-eventactivationinspectorfix4.jsfrag`: sequenza esplicita booting/loading/normalizing/persisting/ready/recovery con lease. Un solo bind e initRegionLab; nessun timer avviato. Popup/resoconto/tutorial presentati dopo la disponibilità effettiva, indipendentemente da DOMContentLoaded. Scrittura iniziale attesa e omessa quando la candidata non cambia.
- Creazione nuovo mondo: generazione su candidata con ripristino delle definizioni precedenti; pubblicazione dello stato e installazione del mondo soltanto dopo conferma del commit. Retry della copia già elaborata, senza generazione o motori ripetuti. Configuratore DEV iniziale riutilizzato; attemptNewScenarioAsync usa un contesto RAM privato e lo stesso preparatore certificato, con una sola scrittura finale reale.
- `src/gioco/runtime/190-atlaspersistentlibrary.jsfrag`: corpo installFlow condiviso con install sincrono; attesa esplicita per l'installazione iniziale nella partita.
- `src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag`: status applicativo, applyAsync per la sincronizzazione iniziale e contesto opzionale del preparatore; API sincrone residue conservate.
- Shell: disponibilità dell'API separata da operatività e recupero. Nessun backup ordinario/test/preparazione prima di ready. Sincronizzazione iniziale rivalutata dopo rilascio del lease, Atlante autorevole. In recovery rimangono accessibili diagnostica, export originale, retry e ripristino autorizzato. Il protocollo distribuito di sincronizzazione/ripristino non è implementato.

## Collaudo effettivo

`python ModularizzazioneFase5/tools/test_save01c24a_boot.py`: **27 controlli mirati PASS** su Chromium reale e build canonica.

Comprendono prima apertura, lettura ritardata, API disponibile prima dei dati, ordine iframe inverso e ordinario, blocco di mutazioni/backup/test prematuri, assenza di timer, parità con normalizeSave, precedenza chiavi, riapertura di una decisione prodotta dal dispatcher dopo DOMContentLoaded, dati corrotti e accesso negato senza nuova partita, originale esportabile, retry asincrono, scomparsa inattesa, errore di normalizzazione, nuovo mondo fallito con geografia precedente, retry senza rigenerazione, nuovo mondo procedurale riuscito, resoconto spedizione, Progetti attivi/sospesi, fallback storico, nuovo DEV con replay edilizio originale e una scrittura finale, coerenza territoriale dopo await, bind/initRegionLab una sola volta e assenza di errori JavaScript. Verificato inoltre ripristino autorizzato dalla shell durante recovery con localStorage nativo.

Il backend fixture rifiuta letture e scritture sincrone della partita: gli ingressi convertiti devono usare l'adattatore asincrono reale del gestore. Le fixture dichiarano risorse iniziali, record di Progetti/resoconti e guasti controllati; non certificano campagne naturali. La decisione usa un evento fixture validabile e lo scheduler originale. Il replay edilizio utilizza i motori esistenti.

Build canonica **282 frammenti PASS**; strict-release/check e integrità **PASS**; sintassi **10 script PASS**. Contratti dei motori esistenti **PASS**. Suite cumulative demandate a GitHub Actions. Eventuali adeguamenti di attese storiche vengono pubblicati dopo il checkpoint coerente sorgenti/build/manifest.

La normalizzazione applicativa rimane quella precedente: default dei campi mancanti, migrazioni storiche di cataloghi/ledger, recupero dei consolidamenti e normalizzazione delle metriche. Non introdotte nuove migrazioni. Il tempo è sempre sospeso all'avvio.

## Dipendenze residue e limiti

- C.2.4b: ulteriori ingressi non compresi in questo blocco non convertiti automaticamente.
- C.2.5: importFile del Gioco, activateImportedFixture, transact e ripristino multiarchivio, import/export editoriali e sincronizzazioni ordinarie restano transitori sincroni. Il nuovo avvio e il lease ne impediscono l'esecuzione prematura; il ripristino autorizzato dalla shell resta disponibile in recovery.
- read/load/save e install mantengono facciate sincrone per quei chiamanti. beforeunload/pagehide/visibilitychange non convertiti; non scrivono durante un avvio senza stato disponibile o in persistenza bloccata.
- Non certificati crash del browser, quota reale esaurita, altri browser o nuove campagne naturali. Nessuna migrazione o disponibilità IndexedDB dedotta dal probe localStorage.
- Un errore inatteso di preparazione, distinto dal fallimento del commit finale, rimane in recovery con candidata originale esportabile: non si ripete automaticamente il preparatore.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_SAVE01C2_4a_AVVIO_ASINCRONO_CANDIDATO_2026-11-25.html`

**3.398.083 byte**, SHA-256 `edb2305370b26aa02e6b8088e28023a7ddff26ee360f06a30ab223e475e4e60f`.

HTML certificato C.2.3c e manifest ufficiale preservati. C.2.4b, C.2.5 e C.2.6 non avviati. Esito CI e commit conclusivo nella PR e nella consegna.

## Verifica successiva al checkpoint

Checkpoint coerente `8bd1400` pubblicato prima degli adeguamenti storici. La CI 45676446360 si è fermata nell’attesa di gameReady del test SAVE-01B su caricamento corrotto: il nuovo contratto segnala correttamente gameRecovery. Adeguate soltanto le attese specifiche dei casi di recupero, senza eliminare asserzioni. **40 controlli SAVE-01B PASS** localmente, compreso ripristino da salvataggio corrotto.

Aggiunte verifiche mirate dell’unicità del tutorial e della nuova partita DEV naturale con risorsa manuale: **27 controlli C.2.4a PASS** conclusivi. Prodotto, HTML e manifest invariati dopo il checkpoint. Nuova CI riportata nella PR e nella consegna.

La CI 45676853670 ha superato SAVE-01B, avvio e blocchi asincroni precedenti, poi ha rilevato tre callback storici del preparatore che leggevano S subito dopo il clic Nuovo mondo. Aggiunta l’attesa del coordinatore, anche nel caso ordinario separato; tutte le asserzioni di storia, risorse, catena salina e ledger preservate. Riprodotti isolatamente i tre callback esatti: configuratore standard, override manuale e fonte salmastra/cronaca con ledger unico **PASS**. Nessuna suite cumulativa locale ripetuta e nessuna modifica ulteriore a HTML/manifest.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_4a_AVVIO_ASINCRONO_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_4a_AVVIO_ASINCRONO_CANDIDATO_2026-11-25.html)
