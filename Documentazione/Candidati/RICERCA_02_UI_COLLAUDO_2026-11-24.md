# PR #92 — Consolidamento UI RICERCA-02

Base effettiva: `e90d1c0`, ramo `sviluppo/ricerca02-evaporazione-sale`. Implementato l’incarico UI-01–UI-13; segnalazioni originarie conservate nel registro. Destinazione della PR invariata: `candidate/ricerca02-scorte-visibili`. Nessun merge o modifica a `main`.

## Sorgenti modificati

- `170-cave_tracks`: proiezione delle conoscenze regionali, distinzione acqua dolce/salmastra e visibilità subordinata ai fatti conosciuti.
- `189-eventactivationinspectorfix4`: dicitura della fonte inesauribile nel Laboratorio DEV, stock finito mantenuto per depositi solidi. La scorciatoia Spazio ora rispetta summary e controlli interattivi: il test mirato aveva dimostrato che intercettava la chiusura da tastiera. Nessuna modifica alla gestione economica del laboratorio.
- `086-saltevaporationengine`: **soltanto `narrative()`**, senza date nella prosa né ripetibilità anticipata. Verificata identità di tutto il codice precedente a questa funzione rispetto alla base.
- `198-projectcenter`: durata effettiva `completedDay-startedDay` e condizioni `weather` proiettate nei campi del diario; argilla nei costi registrati. Dati assenti restano non registrati.
- `176-tech_pie_colors`: filtri di conoscenza nella direttiva anche in DEV; testo approvato del sale naturale; riquadro evaporazione subito nel gruppo sale, inizialmente chiuso; priorità professionale e interna distinte, diagnosi, riepilogo e aggiornamento dei testi senza perdere focus/impostazioni.
- `188-metricsengine`: subtotale materiali di base, sottovoci rientrate, altre scorte e legname separati. Aggregati e dettagli regionali accessibili per materiali, provviste, conservazione, processi termici e combustibile; dettagli degli insediamenti richiudibili. Sei KPI demografici verificati identici alla base, anche mediante confronto del sorgente. Pannelli tecnici non regionali esclusi dalla conversione.
- `001-part.htmlfrag`: stile comune di details/summary e sottovoci. Nessun controllo reso più piccolo per comprimere la schermata.
- Test mirato `test_ui_ricerca02.py`; adeguato il controllo statico di `test_evaporazione_sale.cjs` affinché distingua le modifiche autorizzate alle viste delle scorte dal codice DEV rimasto invariato.

Nessuna modifica a catalogo, formule, esiti, costi, durate, lavoro, conoscenze acquisite, salvataggi o normalizzazione. La famiglia della salatura resta separata. Le quantità mostrate sono proiezioni delle scorte originali; il legname non viene sommato a `r.material`.

## Risultati effettivi

| Controllo | Esito |
| --- | --- |
| Build 282 frammenti, check strict-release, integrità e manifest | PASS |
| Sintassi dei frammenti JS modificati; `git diff --check` | PASS |
| Contratti esistenti `test_contratti_motori.cjs` | PASS |
| Quattro gruppi DOM deterministici `test_ui_ricerca02.py` | PASS: conoscenze/laboratorio; narrativa/diario; direttiva, diagnostica e preferenze; scorte/comunità. Inclusi uso Enter/Spazio, apertura indipendente, regioni inizialmente chiuse e nessuna modifica delle scorte dal rendering. |
| Integrazione ridotta `test_evaporazione_integrazione.py` | PASS: osservazione, due prove al fuoco, resoconti, scoperta, produzione di 0,600 sale e salvataggio/ricaricamento; estrazione solida indipendente. Fixture controllata, non certificazione naturale. |
| `test_salatura_mirato.cjs`, `test_sale_pasti.cjs` | PASS |
| Errori JavaScript nel test DOM mirato | Nessuno osservato |

Non eseguiti: collaudo visivo completo, campagne naturali lunghe, suite browser cumulative, matrici estese. Nessun fallimento residuo nei controlli eseguiti. Il precedente errore nella prova da tastiera è stato corretto e il controllo interessato ripetuto con esito positivo.

## Limiti della diagnosi e collaudo manuale

La quota mostrata per l’evaporazione è esplicitamente una **stima con le priorità attuali sul lavoro dell’ultima alba**. Non promette lavoro futuro: nuove direttive, riserve domestiche, pericoli e condizioni della comunità possono cambiare la ripartizione effettiva. Senza storico la UI dichiara il dato non registrato; nessuna quantità inventata. I controlli non assegnano lavoro né attivano automaticamente la professione.

L’utente deve verificare leggibilità desktop/tablet, disposizione dei riquadri, narrativa, gerarchia delle scorte e comprensibilità dei messaggi. Tutte le voci del registro restano in attesa di approvazione visiva. La candidata non è promossa a release.

## HTML autonomo

`ModularizzazioneFase5/dist/MioCiv_RICERCA02_EVAPORAZIONE_SALE_UI_CANDIDATO_2026-11-24.html`

- Dimensione: **3.277.398 byte**.
- SHA-256: `e0babdf549822fd12212d21acdf16f98f07afaada98ce13401c73aeecf2527d6`.
- Manifest candidato aggiornato. HTML precedenti preservati; il commit di consegna identifica univocamente la build.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA02_EVAPORAZIONE_SALE_UI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA02_EVAPORAZIONE_SALE_UI_CANDIDATO_2026-11-24.html)
