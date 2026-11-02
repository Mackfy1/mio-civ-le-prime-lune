# Modularizzazione Fase 5 — seconda fase (candidata, non rilasciata)

**Fonte verificata:** `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html` su main.

Differenza del file RAR utente: nell'HTML iniziale l'intestazione diceva `CANDIDATO`; sostituendola con `Fase 5` si ottengono esattamente **3.072.645 byte**, SHA-256 **c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee**, identici al MANIFEST ufficiale.

**Artefatto creato nella conversazione ChatGPT:** `MioCiv_Fase5_MODULARIZZAZIONE_INTERNA_CANDIDATA_2026-11-02.zip`. Comprende manifest, script Python di build, frammenti serializzati di Gioco e Atlante e HTML risultante. Suddivisione lossless in **80 parti**: struttura, UI, CSS, blocchi JSON, blocchi JS e ulteriori segmenti di script molto grandi.

**Controlli eseguiti:**
- Concatenazione di tutti i frammenti e confronto SHA-256: PASS, identico all'HTML ufficiale.
- Controllo `build.py --check`: PASS.
- Node.js `--check` di tutti gli script JS in Gioco, Atlante e shell: PASS.
- Chromium Playwright `set_content`: caricamento Gioco e Atlante PASS; zero pageerror all'avvio.
- Tre script JSON incorporati risultano non validi come JSON puro già nell'originale: il test li ha registrati, non trasformati.

**NON verificati:** 100 albe, scelte eventi, sync cataloghi durante sperimentazioni sospese, import/export e salvataggi reali.

**Limite architetturale:** i JS interni sono frammenti serializzati, non ancora moduli software autonomi con API/dipendenze esplicite. Le porzioni più estese sono divise a confini di nuova riga, preservando l'ordine. Qualsiasi modifica deve aggiornare hash, test e documentazione in modo controllato.

**Stato GitHub:** in questo ramo è presente soltanto la relazione. I sorgenti modulari sono stati prodotti nell'archivio conversazione ma non caricati nel repository. Non fondere il ramo né aggiornare main finché sorgenti e test non sono pubblicati e approvati.
