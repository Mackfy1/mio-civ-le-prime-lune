# Modularizzazione della Fase 5 — terza iterazione, candidata

**Base:** file ufficiale `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`; 3.072.645 byte, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.

La conversazione ChatGPT del 2 novembre 2026 ha prodotto l'archivio `MioCiv_Fase5_MODULARIZZAZIONE_MOTORI_CANDIDATA_2026-11-02.zip` con una scomposizione **lossless** in 276 parti ordinate; tra queste 176 sezioni nominali del runtime principale del Gioco e 33 dell'Atlante, più UI/CSS/JSON. Il builder Python ricrea esattamente il singolo HTML ufficiale. Nessuna modifica di gameplay.

**Test eseguiti:** verifica SHA-256 e build byte-identica; `node --check` sugli script applicativi ricostruiti (stessa build del precedente collaudo); smoke browser Chromium con entrambi gli iframe avviati e zero errori all'avvio; menu nuova partita e generazione partita aperti.

**Test incompleti:** 100 albe di gioco naturale bloccate da una decisione narrativa non ancora risolta dal test automatizzato. Mancano prove scelte, import/export, salvataggio/ricaricamento, sincronizzazione dei progetti tecnologici. L'assenza del completamento dei test NON certifica la regressione di gameplay.

**Importante:** i frammenti sono parti serializzate `.jsonpart` di script classici, **non** moduli JavaScript con API isolate. Dipendono dall'ordine originale. Questo passaggio non completa ancora la separazione delle dipendenze fra motori.

**Stato di pubblicazione:** il report è nel ramo candidato. I sorgenti sono nell'archivio della conversazione e **non sono stati ancora caricati su GitHub**. Non è stata eseguita alcuna modifica a `main`. Non effettuare merge senza importare prima i sorgenti e i test, verificarli e ottenere approvazione.
