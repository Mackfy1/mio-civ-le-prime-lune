# PR #88 — Attivazione mirata del bersaglio

Dopo la creazione riuscita del nuovo scenario sviluppatore da Atlante, il Gioco registra un bersaglio sintetico versionato e lo consuma all'avvio. Il dispatcher EventLab riceve un filtro per ID distinto dalla modalità istituzionale esistente. Il filtro non sostituisce il catalogo e non cambia prerequisiti, scelte, calendario, estrazione o limiti del ledger. L'esito viene scritto sullo stato corrente anche quando EventLab sostituisce lo stato. Il caricamento non invoca il tentativo.

L'esito positivo apre la finestra ordinaria. L'esito negativo apre gli strumenti DEV con motivo e requisiti mancanti. Il pannello resta disponibile dagli strumenti DEV. Eventi assenti, nativi, con trigger proprietario o di sola cronaca sono segnalati come non supportati. Una decisione pendente è preservata. Il collaudo ha evidenziato che la riapertura di una decisione salvata poteva precedere l'inizializzazione di SuspendedTrials. Il popup al caricamento ora aspetta DOMContentLoaded.

## Collaudo

- Build strict dai 282 frammenti, integrità, pipeline con mutazione, contratti, integrazione con 27 asserzioni e Chromium persistente 18/18 superati. Catalogo canonico uguale alla PR B, 91 eventi.
- Fixture editoriale Chromium con un evento decisionale aggiunto solo nel profilo di test. Unico bersaglio e unica voce nel ledger, popup ordinario, ricaricamento con decisione pendente, risoluzione e secondo ricaricamento senza duplicazione. Conferma → Modifica → Conferma conserva il bersaglio e il requisito di popolazione viene rivalutato.
- Requisito mancante e probabilità non superata distinti. Seme DEV-C-PROBABILITY, probabilità 1% della fixture ed estrazione confrontata con EventSchedule59.roll. Nessuna alterazione della probabilità del catalogo canonico.
- Evento canonico di cucitura non attivato con esperienza mancante. Verificati rifiuto di ID assente e categoria non supportata e conservazione di una decisione già pendente in una fixture isolata.
- Nuova partita ordinaria, nuova DEV senza bersaglio e diagnostica guidata/naturale senza attivazione mirata. La preparazione non modifica la partita corrente. Nessun errore JavaScript sulla build finale nelle prove mirate.

HTML candidato: ModularizzazioneFase5/dist/MioCiv_Fase5_ATTIVAZIONE_EVENTO_C_CANDIDATO.html.
SHA-256: 588601b5b943d8997f1b58fd0e85a4d0d68585c58767ca9e5b510472c0174240.
Restano il collaudo manuale e gli adattatori per prerequisiti complessi già fuori ambito nella PR B.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_Fase5_ATTIVAZIONE_EVENTO_C_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_Fase5_ATTIVAZIONE_EVENTO_C_CANDIDATO.html)
