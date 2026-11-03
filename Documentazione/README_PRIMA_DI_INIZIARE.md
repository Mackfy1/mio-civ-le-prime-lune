# Mio Civ — Kit di sviluppo condiviso

**Release conservazione alimentare (3 novembre 2026, dopo merge PR #81):** nuovo HTML unificato `Gioco/MioCiv_Le_Prime_Lune_Conservazione_Alimentare_DEFINITIVO_2026-11-03.html`, SHA-256 `b5a963968114d80fff487d00ad3fd702078cd9063ba3a41469169d3741b4c49b`. Sorgenti `ModularizzazioneFase5/src/` (282 frammenti); compilazione verificabile con `python3 ModularizzazioneFase5/tools/build.py --strict-release --check`. La baseline storica Fase 5 del 2 novembre resta invariata e il relativo hash non è stato alterato. CI completa Fase 5 run `41552475911`, pipeline permanente run `41552476215`, entrambe superate. Collaudo naturale essiccazione 241 albe e 395 lotti: superato su storage simulato; altri rami e riapertura salvataggio da progressione naturale non certificati. Report `Documentazione/Candidati/RICONCILIAZIONE_CONSERVAZIONE_2026-11-03.md`.


**Stato corrente: STEP12 consolidato, 3 novembre 2026.** La fonte ufficiale è il repository privato `Mackfy1/mio-civ-le-prime-lune`, ramo `main`. Verificare sempre `MANIFEST.json`, `Documentazione/STATO_PROGETTO.md` e il commit `main` prima di sviluppare.

## Dove lavorare oggi

| Scopo | Percorso |
|---|---|
| Sorgenti da modificare | `ModularizzazioneFase5/src/` |
| Ordine dei 282 frammenti | `ModularizzazioneFase5/manifest.json` |
| Compilazione | `ModularizzazioneFase5/tools/build.py` |
| Test e audit | `ModularizzazioneFase5/tools/` e `.github/workflows/verifica-fase5-modulare.yml` |
| HTML ufficiale per giocare | `Gioco/MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html` |
| Istruzioni per tutte le IA | `Documentazione/ISTRUZIONI_IA.md` |
| Architettura e contratti | `Documentazione/ARCHITETTURA.md` e `Documentazione/Candidati/CONTRATTI_SEI_MOTORI_FASE5_2026-11-02.md` |
| Passaggio a Copilot offline | `Documentazione/COPILOT_TEAMS_GUIDA.md` e `Documentazione/PASSAGGIO_TRA_IA.md` |
| Criteri di promozione | `Documentazione/CHECKLIST_RILASCIO.md` |

Il gioco è distribuito come **un unico HTML standalone contenente Gioco e Atlante**. Il vecchio sistema a due HTML e `Modularizzazione/src/` è materiale storico: non va usato per nuovi interventi sulla Fase 5.

```text
mio-civ-le-prime-lune/
├── MANIFEST.json
├── ModularizzazioneFase5/
│   ├── manifest.json
│   ├── src/                  ← fonte tecnica da modificare
│   ├── tools/                ← build, audit e test
│   ├── dist/                 ← output generato, NON sorgente
│   └── README.md
├── Gioco/
│   └── MioCiv_Le_Prime_Lune_STEP12_Consolidato_DEFINITIVO_2026-11-03.html
├── Documentazione/
│   ├── ISTRUZIONI_IA.md
│   ├── STATO_PROGETTO.md
│   ├── ARCHITETTURA.md
│   ├── COPILOT_TEAMS_GUIDA.md
│   ├── PASSAGGIO_TRA_IA.md
│   ├── CHECKLIST_RILASCIO.md
│   └── REGISTRO_MODIFICHE.md
└── Modularizzazione/       ← struttura STORICA
```

## ChatGPT con GitHub

Si parte dall'ultimo commit ufficiale di `main`. Le modifiche si apportano ai sorgenti in una **branch candidata**. Si controllano differenze, build, test di regressione, compatibilità degli eventi e dei salvataggi. Solo dopo verifica e approvazione si integra su `main` e si aggiorna la documentazione di release.

I frammenti JavaScript sono **script classici con scope condiviso e ordine vincolato**: non sono moduli ESM indipendenti. La build con `--strict-baseline` certifica soltanto la Fase 5 immutata; le modifiche intenzionali richiedono un HTML candidato, impronta nuova e test coerenti.

## Copilot in Teams senza GitHub

Il flusso ufficiale è un **kit completo offline**, comprendente **tutti i sorgenti**, strumenti, manifest, documenti e HTML di riferimento, più `KIT_BASE.json` che identifica il commit `main` d'origine. Copilot potrà affrontare **qualunque modifica richiesta durante la sessione**, non soltanto le funzioni predefinite.

Al termine Copilot restituisce la struttura sorgente aggiornata (ZIP se supportato), changelog e test realmente eseguiti. Quando la consegna torna a ChatGPT, viene confrontata con la base del kit **e con l'ultimo `main`**, riconciliata e integrata tramite PR dopo verifica. Un HTML di Copilot senza i relativi sorgenti non basta per il nuovo processo.

**Attenzione ai limiti di Teams:** allegare uno ZIP non garantisce che Copilot possa leggerne l'intero contenuto. Verificare l'accessibilità dei file e suddividerli quando necessario, senza limitarne in anticipo la portata funzionale. Rispettare le regole aziendali per il trasferimento di sorgenti.

## Dati della partita e dell'Atlante

I salvataggi del browser, il progetto editoriale Atlante e l'HTML compilato sono cose diverse. Un JSON importato localmente non è automaticamente incorporato nei sorgenti. Conservare e trasferire separatamente i JSON necessari; non attribuire al motore dati che non contiene.

## Versioni e documenti storici

I rapporti nelle cartelle `Documentazione/Candidati/` e i file precedenti alla Fase 5 sono conservati per tracciabilità, **non equivalgono a istruzioni correnti**. In caso di divergenza tra documenti storici e istruzioni presenti, seguire `MANIFEST.json`, `STATO_PROGETTO.md` e `ISTRUZIONI_IA.md`, verificando il codice effettivo.
