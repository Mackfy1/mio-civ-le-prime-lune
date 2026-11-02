# Fase 5 — modularizzazione in lavorazione (non promossa)

La versione ufficiale di `main` rimane `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`.

Prima separazione lossless prodotta localmente dal RAR utente del 2 novembre 2026:
- Sorgente locale estratta: 3.072.648 byte, SHA-256 `01db279642462c60f7065572e0e0ed2422209207551a0768454e13f1354f22fc`.
- Versione ufficiale `main`: 3.072.645 byte, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.
- Parti separate: contenitore, stile, barra, catalogo eventi, template Gioco, template Atlante, formato salvataggi portabili.
- Build ricostruita byte per byte; parsing JSON dei tre payload; controllo sintassi degli script del contenitore superati.
- **Non ancora** suddivisi i singoli motori interni. Non ancora eseguiti browser, 100 albe, salvataggi o import/export.

L'archivio con i sorgenti e lo script di build è stato consegnato nella conversazione ChatGPT; non è stato copiato sul repository perché l'interfaccia di GitHub disponibile non consente il caricamento diretto dell'archivio binario e l'HTML ufficiale integrale non è stato leggibile tramite fetch.

**Questo branch non è una release e non va unito a main** finché la modularizzazione completa non viene verificata e pubblicata.
