# RICERCA-03 — integrazione canonica Laboratorio di bilanciamento

Base candidata rifiniture B: f47f5331ff71c2218c985269dfc2325f284c985d. Il laboratorio LAB-01–08 era assente dalle candidate perché il vecchio build-atlas-dev.py iniettava il codice dopo compile_html(). Ora il manifest incorpora i sorgenti nell'Atlante canonico; la CLI reimporta lo stesso modello, e il vecchio comando DEV genera una copia della stessa build senza doppia iniezione.

- Scheda permanente Tecnologie → Laboratorio di bilanciamento; navigazione originale conservata.
- Modello matematico invariato; vecchi default sperimentali conservati; preset esplicito RICERCA-03 per Prime abitazioni con coefficienti LAB-08, riferimento storico Artigianato distinto. Non equivale a una previsione completa del runtime.
- Nessuna modifica a Gioco, formule canoniche, persistenza, cataloghi, dispatcher o salvataggi.
- HTML ricostruito dalla candidata B (SHA e serializzazione verificati), sostituendo solo i due frammenti Atlante interessati. Il manifest e il compilatore dichiarano le stesse sostituzioni; la verifica byte-per-byte del compilatore Python è affidata alla CI.
- Verifiche eseguite nel runtime JS isolato: sintassi UI, mediane 192 (default), 286 (LAB-08), 192/55/32 (confronto). Il collaudo Chromium completo e la verifica canonica devono risultare PASS nella pipeline: non sono stati eseguiti localmente perché il container non può raggiungere GitHub. Il browser test confronta report CLI, catalogo, stato gioco, JSON persistito e revisione IndexedDB prima/dopo.
- Candidata: dist/MioCiv_RICERCA03_LABORATORIO_CANDIDATO_2026-11-26.html; 3522494 byte; SHA-256 c5db29dc63db2094a7ace8c30cef22f364197a0573f70fa02f0fc98fb1027696. Nessuna promozione a main.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_LABORATORIO_CANDIDATO_2026-11-26.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_LABORATORIO_CANDIDATO_2026-11-26.html)
