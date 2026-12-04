# Registro delle modifiche — Mio Civ

## REPO-CLEAN-01 — 5 dicembre 2026

Manutenzione del solo ramo candidato `candidate/ui-01`, commit certificato `f346700683b51fb10e0d4f5c7b5f107f05d0efdf`: 195 HTML storici e un pyc rimossi dal tree, 40 branch obsoleti e un artefatto duplicato eliminati, politica permanente di conservazione introdotta. File storici recuperabili da Git; nessuna riscrittura. [Rapporto e gate finali](../docs/audit/REPO-CLEAN-01.md): cumulativa PASS, L4 39/39 PASS, nessuna esclusione adattiva, SHA-256 dell'HTML invariato. Main invariato, nessuna modifica meccanica o promozione di release.

## Release ufficiale RICERCA-03 — 27 novembre 2026

**Versione approvata e consolidata su main** tramite PR #99, merge `e5d89d54b5e591111951a4c4ac6330e34ac3c56f`. HTML standalone Gioco + Atlante: [MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html](../Gioco/MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html); 3.578.268 byte, SHA-256 `3bb25a4ba2c7f99aa6452ec5a7a367dcb3e9d398e4a2065e8c15c8d78d1f4a00`, blob Git `0010104e853ebf5763fecdd5894a6e6c3980b7bb`. Origine certificata `f3af186c3e72af091b5b1f264510f558202af26f`, 282 frammenti; copia byte-identica del dist già compilato. La baseline storica Fase 5 resta immutata.

Comprende RICERCA-01/02/03, conservazione e salatura, evaporazione del sale, produzione e costruzione, ricerca progressiva Prime abitazioni, territorio e MIGRAZIONE-01, persistenza IndexedDB, Atlante/Laboratorio, EFG e FINAL-POLISH-01. Catalogo 99 eventi e 71 tecnologie. TEST-01 resta osservativo: L1 verificata soltanto per Prime abitazioni / researchIntro; nessuna esclusione adattiva autorizzata.

Collaudo manuale finale PASS riferito dal giocatore il 27/11/2026. [CI completa](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006813031): 39/39 PASS; [inventario/L1](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812866): 3/3 casi DOM e 28/28 contratti EFG; [mirato](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812993): SUCCESS. Evidenze: [rapporto](../docs/collaudi/evidenze/final-polish-01-f3af186.json). Non si certificano tutte le traiettorie naturali né il recupero dei vecchi salvataggi; verifica post-merge da registrare separatamente dall'evidenza pre-merge. Prossima priorità: UI-01, senza nuove funzionalità durante la chiusura del ciclo. [Roadmap](ROADMAP.md).

## Release STEP12 consolidata — 3 novembre 2026

La distribuzione è `Gioco/MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html`, SHA-256 `bcf88e274eaa13a86a6e21b7da377c7bc04d242c9f6bb7b9961c407cc2982923`, 3.099.403 byte. Origine `be6bfc85c9e754f189f98b451e9d0e457eff5c93`. Build dai 282 frammenti Fase 5 identica alla candidata collaudata. Il manifest alla radice identifica il prodotto distribuito. Il manifest Fase 5 identifica anche l'output di verifica in dist e la baseline storica.

La release incorpora cucitura STEP12, costi ed esiti dei Progetti, allineamento dei controlli delle risorse e rimozione dei due renderer storici dell'Atlante. Il progetto canonico conserva i 91 eventi. La release di conservazione alimentare e la baseline del 2 novembre sono archiviate come riferimenti storici.

GitHub Actions ha superato i controlli Fase 5 nel run 41732542082 e build e browser della pipeline permanente nel run 41732542061. In partita naturale sono stati osservati attivazione, avvio e completamento di tentativi. Consolidamento, acquisizione e produzione naturale dei capi cuciti restano fuori dalla certificazione. La sincronizzazione è verificata nei percorsi di editor, sospensione e ripresa collaudati.

## 2026-11-03 — Integrazione conservazione alimentare

**Release conservazione alimentare (3 novembre 2026, dopo merge PR #81):** nuovo HTML unificato `Gioco/MioCiv_Le_Prime_Lune_Conservazione_Alimentare_DEFINITIVO_2026-11-03.html`, SHA-256 `b5a963968114d80fff487d00ad3fd702078cd9063ba3a41469169d3741b4c49b`. Sorgenti `ModularizzazioneFase5/src/` (282 frammenti); compilazione verificabile con `python3 ModularizzazioneFase5/tools/build.py --strict-release --check`. La baseline storica Fase 5 del 2 novembre resta invariata e il relativo hash non è stato alterato. CI completa Fase 5 run `41552475911`, pipeline permanente run `41552476215`, entrambe superate. Collaudo naturale essiccazione 241 albe e 395 lotti: superato su storage simulato; altri rami e riapertura salvataggio da progressione naturale non certificati. Report `Documentazione/Candidati/RICONCILIAZIONE_CONSERVAZIONE_2026-11-03.md`.


## 2026-11-02 — Revisione delle istruzioni tecniche e protocollo completo Copilot offline

- **Tipo:** solo documentazione e metadati, senza cambi al gioco, sorgenti modulari, build, salvataggi, catalogo o HTML.
- **Guida operativa unica:** `COPILOT_TEAMS_GUIDA.md` e `PASSAGGIO_TRA_IA.md` sostituiscono le istruzioni che richiedevano di modificare direttamente un HTML o ricostruire due HTML.
- **Capacità richiesta a Copilot:** potere lavorare su qualsiasi parte del progetto in un kit offline completo; nessuna preselezione vincolante dei moduli. Imporre commit base esatto e consegna di file sorgenti modificati, changelog e test realmente eseguiti. Rientro su GitHub tramite confronto a tre vie e PR.
- **File aggiornati:** `README_PRIMA_DI_INIZIARE.md`, `README.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `STATO_PROGETTO.md`, `COPILOT_TEAMS_GUIDA.md`, `ISTRUZIONI_COPILOT_OFFLINE_20261022.md` (marcato storico), `PASSAGGIO_TRA_IA.md`, `CHECKLIST_RILASCIO.md`, `ISTRUZIONI_PROGETTO_CHATGPT.txt`, `MANIFEST.json` e presente registro.
- **Evidenza preesistente:** Fase 5 su `main` da PR #79 (merge `3ba6e6544f097996b05773d64efeca8d2946793c`), HTML di riferimento SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`. Certificazione Chromium del caso prova sospesa `41520037772` (18/18), con limiti espliciti.
- **Non svolto:** generazione di un ZIP Copilot reale, importazione in Teams e test di lettura allegati. Il protocollo documentale **non costituisce** attestazione del kit già esistente.
- **Documenti storici:** rimangono archiviati senza rimozione della cronologia; i loro percorsi e consigli di sviluppo non prevalgono sulla Fase 5 corrente.


## 2026-11-02 — Adozione dei sorgenti Fase 5 unificata come base tecnica

- **Tipo:** cambiamento del processo tecnico, non nuova versione di gioco né nuova meccanica.
- **Fonte di sviluppo:** `ModularizzazioneFase5/src/` con ordine dichiarato in `ModularizzazioneFase5/manifest.json` e compilatore `ModularizzazioneFase5/tools/build.py`.
- **HTML ufficiale conservato:** `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`, 3.072.645 byte, SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.
- **Verifiche:** build byte-identica; controllo statico, motori tecnologia/alimentazione, integrazione Civ/Social/Eventi/Progetti, browser Chromium HTTP con persistenza nativa, `EventLab.commit` reale e sincronizzazione dopo sospensione: run `41520037772` SUCCESS, 18/18 controlli browser.
- **Protezione dello storico:** la pipeline dei due HTML precedenti mantiene i test legacy ma non può più pubblicare automaticamente artefatti storici su `main`.
- **Limiti:** 282 frammenti classici, non API ESM indipendenti; test del caso tecnologico con condizione controllata valida, non verifica della progressione naturale; future release richiedono nuova versione, nuovi hash e test dedicati.
- **Compatibilità:** nessuna modifica ai motori, al catalogo incorporato, ai salvataggi o all'HTML giocabile in questa adozione.
- **Rollback:** ripristinare il commit precedente tramite Git, con baseline HTML Fase 5 già immutata.


## 2026-11-02 — Promozione ufficiale della Fase 5 unificata su main

- **Sorgente approvata:** `MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html` generata e chiusa nella sessione Fase 5.
- **Percorso pubblicato:** `Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html`.
- **Contenuto:** Gioco e Atlante in un unico HTML; Progetti come interfaccia delle sperimentazioni; barra comprimibile minima; rimozione della sezione duplicata dal Laboratorio tecnico; catalogo Atlante autorevole rispetto a quello di partita.
- **Aggiornamento archivio:** `MANIFEST.json`, `STATO_PROGETTO.md`, istruzioni di base. Vecchi file preservati; nessun reset forzato della cronologia.
- **Verifiche non concluse:** sincronizzazione con progetti aperti/sospesi; collaudo completo degli strumenti sviluppatore. La versione è approvata quale baseline, non certificata priva di difetti.


Questa è la cronologia **a partire dal nuovo metodo di lavoro**. Le versioni storiche precedenti non vengono ricostruite a memoria come se il registro fosse esaustivo.

## 2026-10-18 — Rilascio ufficiale Atlante v3.1 «L’Uno e i Molti»

- **IA / operatore:** Copilot (prima candidata), ChatGPT (revisione e pubblicazione), utente (test browser / esportazione / importazione).
- **File sorgente esatto:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_0_Slot_Stabili.html` e candidata revisionata in `Atlante/Candidati/`.
- **File approvato:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html` (SHA-256 nel `MANIFEST.json`).
- **Modifiche:** terza scelta dell'evento «L’Uno e i Molti» allineata al motore v1.61 (`priorita_cacciatori`); identità degli ID stabili mantenuta; testo di esito dinamico tramite `{{originale}}`; metadati, nomi JSON e salvataggi locali allineati alla versione v3.1 con fallback sui precedenti archivi.
- **Moduli invariati:** HTML del gioco v1.61 e le sue meccaniche; tutte le altre 42 schede dell'Atlante; schema `miociv-native-slots/2.0` e `miociv-atlas/2.0`.
- **Test eseguiti:** confronto dei 43 eventi e dei registri; JSON incorporato e sintassi JS validi; simulazione mirata della migrazione degli standard v3.0; utente ha confermato apertura e terza scelta corretta nell'Atlante candidato; JSON di testo collegato analizzato (1 patch valida, 0 avvisi), importazione nel gioco v1.61 confermata con «1 collegamento stabile».
- **Test non eseguiti:** visualizzazione della scelta in una partita con evento effettivamente attivato; prova di migrazione di un vero progetto v3.0 personalizzato; apertura e prova dei comandi del file ufficiale finale dopo il cambio dei metadati.
- **Esito:** approvata come versione ufficiale dell'editor sulla base dei test disponibili, con le limitazioni sopra documentate.
- **Reversibilità:** precedente editor v3.0 recuperabile dalla cronologia GitHub; candidata v3.1 rimasta in `Atlante/Candidati/`. Il gioco v1.61 non è cambiato.

---

## 2026-10-18 — Revisione candidata Atlante v3.1 «L’Uno e i Molti»

**Tipo:** revisione ChatGPT della candidata consegnata da Copilot, non nuova versione ufficiale.

**Percorso:** `Atlante/Candidati/MioCiv_Atlante_v3_1_Allineamento_Uno_e_Molti_REVISIONATO_CANDIDATO.html`

**Modifiche:** preservati i 43 ID delle schede; corrette le etichette v1.61 delle esportazioni; mantenuto il risultato dinamico già presente nel gioco mediante `{{originale}}`; allineato l'estratto di codice dell'evento al motore v1.61; isolata la memoria locale della candidata e predisposta una migrazione non distruttiva dei campi predefiniti v3.0.

**Controlli svolti:** lettura del repository; confronto con l'Atlante v3.0 e il gioco v1.61; parsing JSON e sintassi JavaScript con V8; simulazione della migrazione dei valori standard e della conservazione di un titolo personalizzato.

**Controlli non svolti:** test nell'interfaccia browser, esportazione/importazione reale dei JSON, prova dell'evento giocando. Nessuna modifica ai due HTML ufficiali.

**Esito:** candidata in verifica, non approvata.

---

## 2026-10-18 — Allineamento iniziale del repository GitHub

**Tipo:** manutenzione di documentazione e controlli, senza modifiche al gioco o all'Atlante.

**Operazioni:** adeguati i percorsi del manifest e dei documenti alle cartelle con iniziale maiuscola su GitHub; aggiornate le istruzioni del repository; aggiunta la verifica SHA-256/dimensioni dei due HTML allo script `Strumenti/verifica_base.py`.

**Verifiche eseguite:** su una copia locale con la struttura GitHub, integrità SHA-256 e dimensioni di entrambi gli HTML, corrispondenza dei 43 registri narrativi, sintassi degli script JavaScript con Node.js. **Nessun nuovo test interattivo di gameplay.**

**Stato:** manutenzione del kit; la baseline ufficiale rimane v1.61 e Atlante v3.0.

---

## 2026-10-18 — Baseline documentale · Kit 1.0

**Tipo:** organizzazione del progetto.  
**Base ufficiale:** gioco v1.61 unificato con Atlante v3.0; Atlante v3.0 con slot stabili.

**Operazioni:** creati il kit di documentazione, l’inventario e il controllo statico di riferimento. I due HTML sono stati **copiati senza cambiamenti**.

**Controlli:** confrontati i registri dei 43 eventi; verificata la sintassi degli script JavaScript. Non sono stati svolti nuovi test interattivi completi: l’ambiente di test blocca la navigazione Chromium ai file locali e agli indirizzi di prova.

**Problema rilevato:** nell’Atlante la terza scelta de «L’Uno e i Molti» fa ancora riferimento a una garanzia del 15%, mentre nel motore v1.61 quella posizione applica `priorita_cacciatori`.

**Stato:** base iniziale per futuri passaggi fra IA.

---

## Modello per ogni futura versione

```markdown
## AAAA-MM-GG — vX.YY — Titolo

- **IA / operatore:** ChatGPT, Copilot o manuale
- **File sorgente esatto:**
- **File prodotto:**
- **Obiettivo della modifica:**
- **Moduli / funzioni toccate:**
- **Meccaniche preservate:**
- **Compatibilità (partite, Atlante, JSON):**
- **Test realmente eseguiti e risultati:**
- **Test non eseguiti / rischi residui:**
- **Esito:** candidata / approvata / rifiutata
- **Reversibilità:** nome della versione precedente da ripristinare
```

Non scrivere «tutti i test superati» quando è stata verificata soltanto la sintassi.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_Atlante_v3_1_Allineamento_Uno_e_Molti_REVISIONATO_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_1_Allineamento_Uno_e_Molti_REVISIONATO_CANDIDATO.html)
