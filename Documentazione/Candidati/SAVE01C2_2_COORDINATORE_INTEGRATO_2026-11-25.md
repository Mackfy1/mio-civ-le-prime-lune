# SAVE-01C.2.2 — Coordinatore integrato

Base locale e HEAD PR #95 verificati: `f33732119a6d8111a23d84d36c305a529a4c1617`.
Ramo `candidate/ricerca03-prime-abitazioni`; aggiornamento locale fast-forward,
senza modifiche preesistenti da sovrascrivere. PR da mantenere in bozza.

## Implementazione

Il componente `experimental/save01c2_2/operation-gate.js` è riutilizzato:
**corpo del coordinatore invariato**, aggiornato soltanto il commento relativo
all'inclusione. Il builder incorpora questo sorgente nella shell tramite la
dipendenza `embedded_sources` del manifest: 282 frammenti ordinati e un sorgente
condiviso dichiarato, senza copia indipendente del componente nelle iframe.

La shell crea un unico `MioCivOperations`, condiviso dal Gioco. Gli ingressi
sincroni continuano a restituire i valori originali, senza convertirsi in Promise.
I comandi concorrenti sono respinti **prima** degli effetti, senza accodamento.
`runAsync` mantiene il possesso fino al completamento/rifiuto del lavoro atteso.

- Avanzamento manuale, alba singola e timer usano la stessa barriera. I tick
  interni ricevono il lease dell'avanzamento; il timer non lancia nuovi blocchi
  mentre un'operazione è pendente. I blocchi di albe restano quelli esistenti.
- Pausa e stop non annullano una transazione: sospendono il timer e segnalano
  l'arresto al proprietario. Le nuove albe e la ripresa sono rifiutate dopo lo stop;
  al termine non viene eseguita automaticamente una ripresa richiesta durante il blocco.
- Risoluzione delle decisioni, percorso asincrono esplicito già presente,
  conferme degli annunci, registrazione e commit EventLab sono protetti.
  L'interfaccia ordinaria resta sul percorso sincrono.
- Progetti, sospensioni/riprese e commit SAVE-01B partecipano al lease corrente.
  I booleani dei salvataggi mantengono il significato originale.
- I percorsi DEV ordinari e sperimentali, configurazione, sandbox e ricerca
  della decisione canonica sono protetti. Il sandbox RAM termina prima del rilascio.
- Il bridge protegge sincronizzazione, applicazione/importazione del catalogo,
  preparazione degli scenari, backup e ripristino. Il ripristino completo conserva
  il lease durante la lettura asincrona e lo passa alle operazioni interne.
- I controlli del Gioco sono intercettati prima dei listener applicativi, compresi
  quelli DEV; la pausa resta utilizzabile. Gli importatori verificano nuovamente
  l'assenza di un'operazione critica subito dopo la lettura del file, prima di
  applicare dati. La protezione SAVE-01B resta attiva anche in questa fase.

Le chiamate interne esplicite verificano l'identità del lease; token contraffatti
o scaduti falliscono prima delle mutazioni. Per i chiamanti sincroni già esistenti,
i confini interni di persistenza e controllo riutilizzano il lease della pila sincrona
autorizzata. Tale contesto viene ripristinato in `finally` e **non attraversa await**:
una continuazione asincrona deve fornire esplicitamente il lease ancora valido.
L'API di stato del Gioco espone lo stato RAM del coordinatore.

## File interessati

| File/gruppo | Intervento |
|---|---|
| `src/05-script.htmlpart` | Istanza shell, contesto sincrono autorizzato, confini SaveManager e bridge |
| `163-eventlab.jsfrag` | Alias condiviso e guardia DOM prima dei listener |
| `176-tech_pie_colors.jsfrag` | Propagazione del lease dei controllori, senza cambiare effetti |
| `188-metricsengine.jsfrag` | Solo controllo dell'importazione del profilo dopo la lettura; MetricsEngine invariato |
| `189-eventactivationinspectorfix4.jsfrag` | Timer, blocco delle albe, lease interni e controlli degli importatori |
| `196-mio_civ_save_before_restore.jsfrag` | Facciate degli ingressi, API Gioco, percorsi DEV e callback autorizzati |
| `198-projectcenter.jsfrag` | Confini di persistenza/apertura/sospensione/ripresa/abbandono |
| `tools/build.py`, manifest | Incorporamento riproducibile dell'unico sorgente del coordinatore |
| Test e workflow | Nuovo test browser; harness VM collegato al coordinatore reale; controlli CI aggiunti |
| HTML e documentazione | Nuova candidata compilata e rapporto; precedente HTML conservato |

## Risultati effettivi

| Verifica eseguita | Esito |
|---|---|
| `node ModularizzazioneFase5/tools/test_operation_gate.cjs` | PASS, 46 asserzioni originali in Node |
| `python ModularizzazioneFase5/tools/test_operation_gate_browser.py` | PASS, 43 controlli nella build reale |
| `python ModularizzazioneFase5/tools/test_save01b_persistenza.py` | PASS, tutti i 40 controlli |
| `node ModularizzazioneFase5/tools/test_integrazione_quattro_motori.cjs` | PASS, 29 asserzioni; harness usa il coordinatore reale |
| `python ModularizzazioneFase5/tools/test_dev_avanzamento_ordinario_ui.py` | PASS, 6 guardie e percorso UI prima/durante la ricerca, albe 123→139 |
| Build canonica, `--strict-release --check`, `test_integrita.py` | PASS |
| `node --check` dei 10 script incorporati | PASS |
| Smoke aggiuntivo `file://`, offline, Chromium completo Windows | PASS, lease interno, un'alba, 99 eventi, nessun errore JS |
| Catalogo canonico, dispatcher di base e TechnologyAttemptEngine | Sorgenti identici byte per byte alla base |

Nel browser sono verificati clic manuali, almeno due intervalli reali del timer
durante il possesso, pausa e ripresa, rifiuti senza accodamento, lease validi/
contraffatti/scaduti, direttive e DEV concorrenti, protezione del sandbox,
controllo dopo lettura asincrona, bridge e ripristino. La prova di decisione usa
un risolutore ritardato controllato che termina con **EventLab.commit originale**:
nessun consumo prima del completamento, un solo consumo reale (20→19 legname),
ledger unico, snapshot persistito e nessun possesso implicito dopo await.

Sono inoltre verificati conferma di un annuncio, avanzamento ordinario DEV
con 1–7 tick effettivi e un'alba sperimentale DEV con TechnologyAttemptEngine
originale. Fixture sintetiche minime, anche per materiali e decisioni: **non**
certificano una nuova scoperta naturale. Nessuna campagna aggiuntiva o suite
cumulativa locale. La pipeline mantiene tutti i controlli esistenti e aggiunge
coordinatore e integrazione browser; il suo esito va distinto dai PASS locali.

La prima CI dell'integrazione (`45605270737`, commit `93acd7c`) ha segnalato
un'estrazione fragile nel vecchio harness VM del test DEV: cercava la firma
esatta `advanceAgriculture()` e non trovava più il confine dopo l'aggiunta del
lease opzionale. L'harness ora individua il nome della funzione senza dipendere
dai parametri e verifica esplicitamente entrambi i confini prima dell'estrazione.
Nessuna asserzione rimossa. Il test interessato è stato rieseguito integralmente:
sei impedimenti con motivo, clic prima e durante lo studio, arresto sulle decisioni,
probabilità canonica 8% e lavoro/progresso originali, tutti PASS. La correzione
riguarda soltanto il test e non cambia l'HTML o l'identità dell'artefatto.

## Artefatto e limiti

`ModularizzazioneFase5/dist/MioCiv_SAVE01C2_2_COORDINATORE_CANDIDATO_2026-11-25.html`

- Dimensione: **3.356.846 byte**.
- SHA-256: `b26edfb52a3af2d6e39d3a1f6996e83d5cfb6c77d1ec8f6cd86c3004e9f53ebe`.
- Il precedente HTML SAVE-01B e le release ufficiali non sono sovrascritti.

Il backend attivo resta localStorage, chiave e formato invariati. Nessuna
attivazione, migrazione o prova aggiuntiva del backend IndexedDB. Nessuna modifica
a formule, lavoro, coorti, conservazione, ricerca, probabilità o catalogo dei 99 eventi.
Le protezioni e il recupero SAVE-01B restano operativi nei test mirati eseguiti.

Il coordinatore è per singola shell e in RAM: non è un mutex fra schede o processi.
Non rende asincrono l'I/O esistente, non aggiorna le revisioni di un database e
non implementa SAVE-01C.2.3. Le operazioni future con await dovranno usare runAsync
e propagare il lease; nessun nuovo backend può essere inserito implicitamente
nelle API sincrone. Il controllo delle albe conserva l'ordine dei motori originale.

Nessun merge in main; PR #95 mantenuta in bozza.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_SAVE01C2_2_COORDINATORE_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01C2_2_COORDINATORE_CANDIDATO_2026-11-25.html)
