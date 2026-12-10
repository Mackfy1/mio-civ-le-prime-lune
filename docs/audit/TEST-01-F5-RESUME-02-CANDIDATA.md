# TEST-01 F5 RESUME-02 — preparazione della candidata locale

Protocollo `7c27b9dac0408a3c4d37e46f4324616c75bcedd9`, R01–R07. Base `bc98e325946df77073275be0d7f28f2700005116`, tree `dc8ff31e23fb7aa117fbace0e7304a39af05c1c8`. Checkout e ZIP del primo tentativo preservati; nessuna ripresa cross-commit dei cinque PASS.

R01: censiti i 76 descrittori e 124 sorgenti/ausiliari, inclusa l’espansione dei due job legacy. Otto occorrenze producer di sette report a percorso fisso nel checkout; 68 occorrenze persistenti complessive includendo artefatti esterni, log, screenshot, JSON di laboratorio/configurazione/registro e trasferimenti legacy. Distinti input, output persistenti, temporanei source-owned, cache/profili browser esterni e condizioni/cleanup. I 39 comandi storici e tutti i 76 gate rimangono identici. Nessuna esecuzione della suite durante il censimento.

R02/G17: adattatore minimo nel runner esistente, limitato a `certification`. Definizioni esatte producer/fase/scope/percorso/schema e ambiente nel piano; snapshot per occorrenza collegati alle ricevute append-only, con commit/tree/plan, SHA256, dimensioni e mode. Percorsi consumer conservati; sovrascrittura dell’audit consentita solo dal producer dichiarato dopo archiviazione della generazione precedente. Verifica prima/dopo ogni comando, fra fasi e alla finalizzazione. Respinti preesistenti, estranei (anche ignorati), drift input/index/mode, path traversal, symlink/escape, deriva output/archive e scritture anticipate. I temporanei/cache nativi sono esterni e dichiarati come artefatti ambientali, mai eccezioni Git. CORE `snapshot`, C2/C3, binding PRE/POST e altri profili invariati; nessuna modifica ignore o pulizia retroattiva.

R03/G18: unicamente il literal di terminazione dell’audit corretto in newline reale. Contenuto, percorso, asserzioni e exit semantics invariati. Microprova AST dell’espressione originale: identità semantica, un solo documento, terminazione esatta; difetto originario preservato. Nessun audit reale extra necessario.

R04: 19 casi distinti PASS (18 principali + caso esterno estraneo), zero browser/tick. Il solo positivo impattato dall’ultima guardia esterna ripetuto e PASS. Primo FAIL della fixture preservato: XDG isolato cambiava lookup Chromium; fissata esplicitamente la cache già qualificata, senza reinstallare o cambiare protezioni. Non ripetute batterie CORE/F3/C5 o strict/analyzer.

Il worktree nuovo è stato inizialmente creato nel percorso host prescritto; l’host Git non risolve il gitdir WSL e il mount Windows imponeva mode 755 a 1343 file. Trasferito su filesystem Linux e riparato il collegamento worktree; mode ripristinati dall’indice, `core.filemode=true` mantenuto. Nessuna modifica di sistema/mount o guardia attenuata.

R05: candidato da congelare dopo questa preparazione; hash aggiornati soltanto per runner, audit, nuovi helper/contratto e relativa policy. Nessun cambio a workflow/pin congelati, runtime, HTML/manifest di gioco, test funzionali storici o CI-OPT-01. G15/G16/H01 restano con i limiti attestati; nessun PASS hosted dichiarato.

R06: un solo ulteriore tentativo autorizzato (primo storico già consumato/FAIL). I cinque controlli iniziali saranno rieseguiti nel nuovo piano. Stop al primo FAIL senza retry. Nessuna certificazione o attivazione F6; nessun push/merge/promozione.
