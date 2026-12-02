# UI-01 P03.2A — attestazione finale

2 dicembre 2026. Integra il [rapporto implementativo](../../docs/collaudi/UI-01-P03-2A.md) senza modificare il runtime certificato.

- Commit iniziale: `edef5606a39b526fdcf6f495e7c292c4b79ed313`.
- [Commit del codice e degli artefatti certificati](https://github.com/Mackfy1/mio-civ-le-prime-lune/commit/c5180af840fb21b23fa273379b8a6ddc3078cb3d): `c5180af840fb21b23fa273379b8a6ddc3078cb3d`, messaggio richiesto `[cert-full]`.
- Ramo pubblicato: `candidate/ui-01`. La successiva attestazione è esclusivamente documentale; sorgenti, test, manifest e HTML sono quelli verificati nel commit citato.
- [Cumulativa UI-01 — SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46870392205): pacchetti P01/P02 e nuovi **29 gruppi VM / 57 controlli Chromium P03.2A**, senza page errors. Log dei nuovi contatori e payload effettivamente verificati.
- [L4 canonica — SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46870392307): **39/39**, `complete_pass: true`, **1087,096 secondi netti**; cronologia sintetica **676,650 s**, entro il timeout originario di 900 s. Nessun aumento dei timeout o esclusione adattiva.

## Consegna e compatibilità

Writer nei soli produttori effettivi di `052-equipmentengine.jsfrag`; estensione, lettori e retention in `188a-observations.jsfrag`. I lotti completati sono flussi interi acquisiti alla fonte. `construction` v1 opzionale conserva quantità per famiglia/tecnica, capacità effettivamente prodotta, lavoro, materiali, progressi, riparazioni, conversioni e recuperi separati. Non è un numero di edifici superstiti.

Stessa candidata e stesso commit IndexedDB: nessuna nuova chiave, salvataggio autonomo, clonazione integrale o modifica al retry. Legacy senza evidenza rimane mancante; versioni future restano intatte, letture e preview protette non registrano fatti. Vista ordinaria regionale limitata agli abitanti e conoscenze pertinenti. Statistiche recenti limitate a 360 albe, senza cancellare stato operativo o fatti fondamentali.

Build strict, sintassi di 11 script, integrità/riproducibilità, contratti, integrazione quattro motori (29 asserzioni), pipeline e cumulativa locale: PASS. Impronte TEST-01 aggiornate, 162 test censiti; nessuna asserzione sostanziale rimossa. Le sole proiezioni aggiunte ai differenziali storici riguardano il nuovo campo contabile autorizzato; social, feed e tutti i registri precedenti restano confrontati.

Peso misurato: +389 byte all'alba 11, +650 alla 12, +1019 alla 16 nel browser controllato. Nella prova canonica VM a 818 albe, +46284 byte rispetto alla stessa retention precedente; parità degli altri dati. Nella fixture di un tipo/tecnica: crescita ~342 byte/alba prima del limite e 360 righe conservate a 818. Il ciclo sintetico delle registrazioni misura ~0,54 s comprensivo di craft/VM/retention, non costo puro del writer o benchmark di velocità. Dettagli ed evidenze nel rapporto e in `docs/collaudi/UI-01-P03-2A-LOCALE.json`.

## Recupero del debito B/C

Riusata la sonda del ramo diagnostico, checkpoint `96e9eb4`, in worktree separato. Gli HTML storici B/C e il test canonico originale sono stati verificati tramite SHA-256; nessun sorgente della simulazione è stato modificato. La sola sonda controlla `Math.random` con LCG, seed 19, conserva e ripristina lo stato del PRNG ai reload e registra le estrazioni. Patch della sonda e impronta sono incluse nell'[evidenza compatta](UI01_P03_2A_DIAGNOSTICA_2026-12-02.json).

**PASS effettivo:** entrambi i replay canonici completati; hash e valori B/C identici ai checkpoint **10, 100, 250, 500, 818**, prima/dopo i reload e negli stati live/persistiti. **18 confronti incrociati per percorso, zero differenze**, hash delle catture verificati. L'unica proiezione storica resta `observations.protectionStock`: social e feed non esclusi. Le estrazioni corrispondono esattamente: 0 a 10/100, 1 a 250/500/818, stato finale PRNG `1045530198`; stesso stato prima/dopo i reload.

Il caricatore delle due versioni storiche applica le stesse normalizzazioni (69 differenze al primo reload dentro ciascuna variante); non sono state mascherate o classificate come uguaglianza byte-per-byte prima/dopo il reload. Il confronto B/C resta invece integralmente uguale. La verifica deterministica richiesta per il debito storico è recuperata; non prova equivalenza fra partite con sequenze casuali diverse e non modifica la casualità del prodotto.

## Artefatto e limiti

[HTML candidato completo](https://github.com/Mackfy1/mio-civ-le-prime-lune/raw/c5180af840fb21b23fa273379b8a6ddc3078cb3d/ModularizzazioneFase5/dist/MioCiv_UI01_P03_2A_CANDIDATO.html).

Percorso: `ModularizzazioneFase5/dist/MioCiv_UI01_P03_2A_CANDIDATO.html`.

**3723813 byte**, SHA-256 `3aeaec9b6aac7dad170d5096a7b3a74756f59e7cd1bf2442c0de3a1151fa8acf`.

Nessuna variazione operativa rilevata nei differenziali e nella L4. Preservati formule, probabilità, coorti, nutrizione, distribuzione, motori sociali/eventi, migrazioni/spedizioni, cataloghi, router, pause e protezioni dei comandi. Main non modificato, nessun merge o promozione. Il gate riguarda **P03.2A soltanto**: non certifica P03.2B, equivalenza lotto/edificio, Q02, grafici finali o interfacce future. Nessun ulteriore sviluppo avviato.
