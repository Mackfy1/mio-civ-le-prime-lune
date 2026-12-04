# SAVE-01B — Persistenza centralizzata e recupero degli errori

Base: PR #95, ramo `candidate/ricerca03-prime-abitazioni`, commit
`0a69d92b92581bca4f20dd6d8b5c4601b1975206`.
HTML precedente: `MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html`,
3.332.306 byte, SHA-256 `a8912a216fd2943100304e33e06f725a81b89e93693c21b8ff05baa7450d5514`.

## Implementazione

- `src/05-script.htmlpart`: unico `MioCivSaveManager` nella shell, condiviso dal
  Gioco. Backend sincrono sostituibile, attualmente localStorage; chiave invariata
  `miociv-v162-unified-pilot-local`. Lettura, serializzazione compatta, scrittura e
  verifica per rilettura; metadati dell'ultimo snapshot valido e massimo 12 errori
  conservati esclusivamente in RAM. Distinzione fra quota, accesso, serializzazione
  e validazione, con nome e messaggio originali, operazione, alba e byte UTF-8.
- `163-eventlab.jsfrag`: caricamento e salvataggio delegati; transazioni per
  conseguenze differite, registrazione e commit. Il fallimento conserva la copia
  da pubblicare; una seconda valutazione non ricalcola gli effetti durante il blocco.
- `176-tech_pie_colors.jsfrag`, `197-suspendedtrials.jsfrag` e
  `198-projectcenter.jsfrag`: conferma degli annunci, rinvio, abbandono e Progetti
  passano dallo stesso gestore, pubblicando lo stato soltanto dopo la scrittura.
- `189-eventactivationinspectorfix4.jsfrag`: arresto del blocco di albe e del timer;
  guardie sui comandi di simulazione e avviso persistente con retry, esportazione
  e diagnostica. Distinti stato RAM non salvato e copia transazionale non pubblicata.
  Il retry salva la copia conservata, senza ripetere lavoro, consumi, scelte o RNG;
  completa solo la rilevazione statistica idempotente dell'alba, se interrotta.
  Il tempo rimane in pausa e una decisione recuperata riapre il popup.
- `196-mio_civ_save_before_restore.jsfrag`: API utilizzabile anche in recupero
  senza partita; protezione dell'iframe uscente mantenuta. I test DEV isolati usano
  un backend RAM circoscritto, senza sostituire Storage o Storage.prototype.
- Ripristino completo instradato nel gestore, con rollback delle scritture e
  diagnostica originale. La libreria persistente dell'Atlante resta separata.
  Il controllo dei backup accetta anche il rinvio dell'intero evento, che nel
  formato corrente non ha `choiceId`; nessun nuovo formato o migrazione introdotti.

Un salvataggio esistente illeggibile/inaccessibile non avvia `baseState()` e non
viene sovrascritto. Rimangono disponibili la shell per il ripristino e l'esportazione
dei byte originali, quando leggibili. Se neppure la lettura è possibile, il limite
viene segnalato. Il recupero non cancella altre chiavi per liberare spazio.

## Verifiche effettivamente eseguite

| Controllo | Esito |
|---|---|
| `python ModularizzazioneFase5/tools/test_save01b_persistenza.py` | PASS, 40 controlli mirati |
| `node ModularizzazioneFase5/tools/test_integrazione_quattro_motori.cjs` | PASS, 29 asserzioni; adattato al gestore reale e al retry esplicito |
| Build canonica, `--strict-release --check`, `test_integrita.py` | PASS, 282 frammenti |
| `node --check` sui 10 script estratti da shell/Gioco/Atlante | PASS |
| `git diff --check` | PASS |

Il test mirato copre: censimento delle scritture, salvataggio/ricaricamento,
errore di quota in una singola alba con arresto del blocco e dell'automatico,
blocco dei successivi avanzamenti, errori di serializzazione/accesso,
retry di modifiche RAM e copie transazionali, mancata duplicazione dei consumi,
registrazione e risoluzione di una decisione tramite dispatcher e clic del popup,
esportazione durante il guasto, rinvio/ricaricamento/ripresa, ripristino dalla shell,
rollback di un ripristino fallito, eventi di unload e recupero da dati illeggibili.
Nessun errore JavaScript osservato. Fixture dichiarative sintetiche; nessuna
certificazione di progressione naturale. Il catalogo canonico rimane a 99 eventi.

La nuova verifica è aggiunta al workflow Fase 5; nessun controllo preesistente è
disabilitato. Le regressioni cumulative rimangono affidate a GitHub Actions,
senza duplicarle localmente. Il relativo risultato è distinto dai PASS locali.

## Artefatto e limiti

`ModularizzazioneFase5/dist/MioCiv_SAVE01B_PERSISTENZA_CANDIDATO_2026-11-25.html`

- Dimensione: **3.342.031 byte**.
- SHA-256: `7fc783b551dcfbe1fe2180b006b84df1d123761d698cc70ad48f86be109f4486`.
- Manifest candidato aggiornato; precedente HTML e release ufficiale conservati.

Il backup reale all'alba 629 non è stato utilizzato; il guasto quota è iniettato
nel backend, non ottenuto saturando il profilo dell'utente. Restano al collaudo
manuale quel backup, l'usabilità dell'avviso e i limiti effettivi dello storage
nel browser dell'utente. Il retry richiede che lo storage sia tornato scrivibile;
l'esportazione resta disponibile se la scrittura continua a fallire.

Nessuna modifica a bilanciamento, conoscenze, probabilità, catalogo o formule dei
motori. Rispettata la separazione fra dati narrativi e meccaniche. Nessun IndexedDB,
compressione, troncamento delle metriche, SAVE-01C/SAVE-01E o merge in main.
La PR #95 rimane una candidata in bozza.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html)
- [MioCiv_SAVE01B_PERSISTENZA_CANDIDATO_2026-11-25.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_SAVE01B_PERSISTENZA_CANDIDATO_2026-11-25.html)
