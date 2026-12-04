# RICERCA-03 — Rifiniture, blocco A (RIF-A + RIF-D)

Base certificata: `f8754510e0b4533f6a08320d604f1de9168ae31a`, PR #95 in bozza, CI #192 (41/41). Nessun merge.

## Modifiche

- Quattro inneschi delle Prime abitazioni: costruttori invece di artigiani. Le alternative di «Una struttura che resista» sono «Consolidare le pratiche conosciute» e «Approfondire le osservazioni». Gli ID, l'ordine, le condizioni, l'attivazione, le azioni e gli effetti sono immutati. Nessun cambiamento a Ripari durevoli, che usa ancora il budget Artigianato per le prove.
- Nel ramo decisionale di modalEvent() compare una sola volta «Il tempo rimane sospeso fino alla tua decisione.», anche nei casi con spiegazioni specifiche. Le spiegazioni sociali, predatori, spirituali e tecnologiche sono conservate. Rimosso il vecchio testo sulle opzioni rischiose. Il ramo scoperta e i controllori di risoluzione sono identici alla base.
- Esteso il test deterministico esistente test_ricerca03_progressiva.py con controlli sulla terminologia, sulle scelte effettivamente visualizzate, sul messaggio unico nelle decisioni e sulla sua assenza nell'annuncio. Nessuna verifica precedente rimossa.

## Riproducibilità

Il terminale non risolve github.com. Usata l'integrazione GitHub: ricostruiti tutti i 282 frammenti dai byte della build certificata, con verifica di ogni SHA Git del sorgente (e delle 6 dipendenze incorporate) contro l'albero del commit base. La serializzazione e concatenazione riproducono le regole di tools/build.py; la ricompilazione della base è identica byte per byte e SHA-256. I due sorgenti sono stati modificati dopo la verifica; nuovo output ricompilato dai frammenti. Il builder Python canonico non è stato cambiato: la CI deve riprodurre e verificare il nuovo HTML con --strict-release --check.

Controlli effettivamente superati prima del commit: 282/282 SHA Git; 6/6 SHA Git delle dipendenze; base 3.455.810 byte, SHA-256 b6277a99d719fc33e51ba0972e18d2d8987ed6bee81eab226dfe8decdcd94427; differenza semantica del progetto canonico limitata ai testi di quattro eventi, 99 eventi e 71 tecnologie; due soli frammenti prodotto modificati; ramo scoperta e risoluzione invariati; unico messaggio temporale nel renderer decisionale.

Output: `ModularizzazioneFase5/dist/MioCiv_RICERCA03_RIFINITURE_A_CANDIDATO_2026-11-26.html`
- Byte: 3455878
- SHA-256: `ca9dc2626caffc599c9b84e206c570eb5e5607c68e2a4031c1773337d6dee51f`

Non eseguiti nel terminale: builder Python sui nuovi sorgenti, browser e pipeline cumulativa. La verifica CI esistente resta invariata e include il controllo del builder e il test esteso. Questa consegna è un checkpoint A, non una candidata finale delle rifiniture B/C.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_RIFINITURE_A_CANDIDATO_2026-11-26.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_RIFINITURE_A_CANDIDATO_2026-11-26.html)
