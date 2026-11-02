# Integrazione CivEngine, SocialEngine, EventAdapter e ProjectCenter — 2 novembre 2026

**Ambito:** test automatici su sorgenti reali del ramo `candidate/modularizzazione-fase5-20261102`. La versione ufficiale `main` resta invariata.

## Sviluppo effettuato

Creato `ModularizzazioneFase5/tools/test_integrazione_quattro_motori.cjs` e aggiunta la sua esecuzione alla pipeline `.github/workflows/verifica-fase5-modulare.yml`.

I test caricano i metodi esistenti con `node:vm`, senza ricopiare le implementazioni. Vengono utilizzati sostituti espliciti soltanto per le dipendenze non disponibili in isolamento (inizializzazione demografica, DOM, memorizzazione, `EventLab.commit`). **Nessun codice del gameplay è stato modificato.**

## Esiti

1. **PASS CivEngine ↔ SocialEngine:** il morale mondiale viene calcolato ponderando la popolazione delle regioni; un effetto sociale con delta positivo aggiorna correttamente il morale regionale e complessivo; viene conservata una memoria sociale.
2. **PASS EventAdapter ↔ SocialEngine:** una scelta dichiarativa valida con effetto `morale_varia` viene applicata, il ledger registra una conclusione e l'evento configurato `once` non è più ammissibile alla rivalutazione. Il registro e la memoria sopravvivono a un round-trip JSON.
3. **PASS ProjectCenter:** un evento tecnologico pendente viene convertito in Progetto senza duplicare il riferimento; la conversione conserva il ledger e persiste una copia dello stato.
4. **PASS SuspendedTrials:** la sospensione tramite metodo reale conserva una sola scelta e non consuma risorse; l'evento resta nel registro pendente. Il JSON salvato viene ricaricato nel contesto di test.
5. **PASS confine di commit simulato:** un errore della persistenza fa fallire la ripresa senza rimuovere la prova; un successivo commit accettato elimina il promemoria, registra un solo risultato e impedisce una seconda ripresa.

CI di riferimento: [GitHub Actions run 41517788206](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/41517788206). Tutti gli step di test segnalati superati, inclusi baseline, mutazione controllata, sintassi e contratti precedenti.

## Limiti e rischi residui

- **`EventLab.commit` è sostituito da un double controllato in questa prova.** Le garanzie atomiche del commit reale non sono state ricertificate dalla nuova suite; i test di browser precedenti restano riferimenti parziali.
- **Persistenza:** il test verifica serializzazione JSON e comportamento di un adattatore `localStorage` simulato, non il salvataggio persistente fra chiusure reali del browser.
- **EventAdapter.resolve:** il controllo di unicità delle occorrenze viene verificato attraverso `available(...)` e il ledger `once`. Il metodo `resolve` non dimostra da solo protezione da invocazioni ripetute dirette; occorre verificare che tutti i chiamanti rispettino il gate prima della promozione.
- Non sono state effettuate 100 albe con le nuove prove in CI, né la sincronizzazione reale Atlante–Gioco con un progetto sospeso attraverso un browser persistente.
- Questa è una suite d'integrazione **parziale** e non certifica API isolate per gli oggetti dello script classico.

## Stato

**Candidata ancora da non promuovere a `main`**. I contratti principali sono più verificabili, ma rimangono il commit reale e i percorsi browser da certificare. Nessuna modifica ai motori o ai salvataggi ufficiali.
