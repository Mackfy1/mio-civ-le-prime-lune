# Documentazione Mio Civ — Le Prime Lune

**Stato corrente:** Fase 5 unificata Gioco + Atlante (2 novembre 2026). Fonte ufficiale GitHub: `main`. Prima di intervenire leggere `MANIFEST.json`.

## Documenti operativi (ordine consigliato)

1. [README_PRIMA_DI_INIZIARE.md](README_PRIMA_DI_INIZIARE.md) — mappa corrente del progetto e delle cartelle.
2. [STATO_PROGETTO.md](STATO_PROGETTO.md) — base ufficiale, decisioni approvate e verifiche realmente eseguite.
3. [ISTRUZIONI_IA.md](ISTRUZIONI_IA.md) — regole per ChatGPT, Copilot e sviluppatori.
4. [ARCHITETTURA.md](ARCHITETTURA.md) — Fase 5 e dipendenze del codice.
5. [MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md](MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md) — principi vincolanti di design.
6. [CHECKLIST_RILASCIO.md](CHECKLIST_RILASCIO.md) — verifiche prima di promuovere una release.
7. [REGISTRO_MODIFICHE.md](REGISTRO_MODIFICHE.md) — storia delle versioni.

## Passaggio con Copilot senza GitHub

- [COPILOT_TEAMS_GUIDA.md](COPILOT_TEAMS_GUIDA.md) — **guida attuale**: kit offline completo, gestione modifiche arbitrarie, rientro e riconciliazione.
- [PASSAGGIO_TRA_IA.md](PASSAGGIO_TRA_IA.md) — formato di consegna e tracciabilità.
- [ISTRUZIONI_PROGETTO_CHATGPT.txt](ISTRUZIONI_PROGETTO_CHATGPT.txt) — istruzioni sintetiche per questo progetto.

**Non utilizzare** [ISTRUZIONI_COPILOT_OFFLINE_20261022.md](ISTRUZIONI_COPILOT_OFFLINE_20261022.md) come procedura attiva: è storico della modularizzazione precedente.

## Sorgenti, prove e archivi storici

La fonte tecnica per **nuove modifiche** è `ModularizzazioneFase5/src/`; il compilatore produce un singolo HTML autonomo. La cartella `Modularizzazione/` con due HTML separati è storica. `Candidati/` contiene documenti tecnici e report di versioni precedenti: sono utili come evidenza, ma **non prevalgono** sulle istruzioni correnti o sul codice effettivo.

**Aggiornamento documentale:** non modifica il gameplay, i motori, i salvataggi o l'HTML ufficiale. La realizzazione fisica del nuovo ZIP completo per Copilot è un'attività distinta.
