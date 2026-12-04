# Mio Civ — Collaudo naturale integrato della conservazione alimentare
**Data:** 2026-11-03
**Versione:** `MioCiv_Conservazione_Alimentare_CORRETTO_CANDIDATO_2026-11-03.html`
**Stato:** test integrato riuscito sul percorso di essiccazione; candidato non promosso a `main`.

## Metodo
- Browser Chromium headless tramite Playwright; HTML unificato caricato come contenuto locale con i due iframe effettivi Gioco/Atlante.
- Archivio localStorage simulato in RAM perché l'ambiente di esecuzione blocca la persistenza locale delle origini `about:blank`/`srcdoc`; nessuno stato della partita è stato precompilato.
- Avanzamento esclusivamente con il `tick()` del Gioco; nessuna manipolazione di alba, clima, risorse, popolazione, evidenze, esperimenti o tecnologie.
- Decisioni prese mediante i dispatcher originali (`resolveEvent`, `acknowledgeDiscovery`, `ProjectCenter.act`), con scelta standard della prima opzione disponibile per gli eventi ordinari. Nelle sperimentazioni si è continuato con il percorso essiccazione, scegliendo **Non rischiare altre provviste** per esaminare l'ultimo risultato senza avviare una nuova prova dopo avere raccolto le evidenze.
- La politica è stata impostata tramite il vero pannello Politiche, con selezione HTML e click dell'azione di salvataggio.
- Il test è non deterministico fra esecuzioni: il campione alimentare casuale, il clima e le simulazioni naturali possono produrre sequenze diverse.

## Esito riuscito, esecuzione completa di 241 albe
| Passaggio | Risultato osservato |
|---|---|
| Nuova partita | Alba 1, 40 abitanti, 91 eventi nel catalogo |
| Evento iniziale sulla conservazione | Attivato alba 6 |
| Prima prova dal menu Progetti | Avviata alba 6, consumando campione e materiali in base ai requisiti |
| Prove ripetute e riesame | Serie di prove naturali, senza sovrascritture degli esiti |
| Consolidamento dell'essiccazione | Evento concluso alba 77 |
| Scoperta dell'essiccazione | Evento confermato alba 78 |
| Politiche | Pannello visibile; opzioni `Nessun trattamento` ed `Essiccato naturalmente` |
| Applicazione | `seedsGrains = naturalDried` salvato dalla UI |
| Persistenza nello stato di gioco | Direttiva presente in `S.settings.foodPreservation` fino alla fine del test |
| Trattamenti successivi | 395 lotti con metodo `naturalDried` nell'insediamento principale all'alba 241 |
| Avanzamento | Alba 241, 39 abitanti, nessun evento obbligatorio pendente |
| Errori JavaScript | Nessuno registrato durante il test |

## Osservazioni e rischi
1. **Importante:** in una precedente esecuzione, l'evento di consolidamento è apparso mentre era già attiva un'altra sperimentazione. L'azione «Stabilire l'Essiccazione» è stata correttamente rifiutata dal motore perché richiede assenza di prove attive e ultimo risultato riesaminato. Va verificato specificamente che il giocatore riceva una spiegazione comprensibile e possa scegliere «Continuare a sperimentare» senza rimanere bloccato; la precedente esecuzione aveva tentato due volte la scelta impossibile e il test era stato fermato per evitare decisioni automatiche non autorizzate.
2. La prova completa riguarda **l'essiccazione**; gli altri rami (affumicatura, salatura, fermentazione) non sono stati percorsi in modo naturale in questa esecuzione.
3. Il test ha confermato l'applicazione effettiva nei lotti, non ha certificato singolarmente ogni consuntivo giornaliero delle quantità perse/riuscite (già coperto dai test unitari precedenti).
4. Lo storage simulato in RAM è una limitazione infrastrutturale: non equivale al test di ripresa da salvataggio dopo chiusura/riapertura browser.
5. L'Atlante è stato caricato ma non è stato oggetto di una prova funzionale autonoma d'editing/import-export.
6. Il catalogo può riaprire nuove ipotesi dopo l'acquisizione dell'essiccazione per consentire altri rami: è comparso un successivo progetto iniziale all'alba 79, rimasto facoltativo.

## Verdetto
**SUPERATO** il percorso naturale osservato: evento → scelta → prova → esiti → consolidamento → scoperta → Politiche → trattamento effettivo delle scorte fino all'alba 241.

**NON ANCORA CERTIFICATO** il comportamento di tutti e quattro i rami e della persistenza su storage reale. Conservare lo stato di candidato e non promuovere automaticamente a `main`.

---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Conservazione_Alimentare_CORRETTO_CANDIDATO_2026-11-03.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_Conservazione_Alimentare_CORRETTO_CANDIDATO_2026-11-03.html)
