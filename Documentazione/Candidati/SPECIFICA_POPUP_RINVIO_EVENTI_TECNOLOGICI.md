# Correzione mirata — Popup e rinvio degli eventi tecnologici

**Stato:** specifica per Codex, implementazione ancora da eseguire.  
**Dipendenza:** PR #88 commit `747dc93296faf2c62a59d4578ef93004fc365ec7`, a sua volta dipendente da #87 e #86.  
**Base temporanea:** `sviluppo/attivazione-evento-bersaglio-c`; non effettuare merge in `main`.

## Difetto verificato e regola concordata

L'evento canonico **Alimenti che cambiano**, attivato naturalmente all'alba 6 nella partita esaminata, è stato trasferito direttamente in Progetti senza mostrare il popup narrativo iniziale. Non è il comportamento voluto.

**Regola vincolante:** ogni evento tecnologico decisionale si apre nel popup ordinario con **tutte le scelte previste dall'Atlante**. Solo il giocatore, dopo aver visto narrazione, opzioni e disponibilità effettive, può decidere di eseguire una scelta oppure di rinviare l'evento. Nessun trasferimento automatico nei Progetti prima di tale decisione. Il rinvio volontario è disponibile anche se le risorse sono sufficienti.

**Rinvio dell'evento, non della scelta:** al momento della ripresa le opzioni devono essere mostrate tutte e le verifiche correnti ripetute. Una scelta evidenziata/tentata non è vincolante. Nessuna risorsa o effetto si applica durante il rinvio.

## Causa identificata nel codice

`ModularizzazioneFase5/src/gioco/runtime/198-projectcenter.jsfrag` avvolge `EventLab.evaluateNow` e chiama `ProjectCenter.onActivate()` quando arriva un evento `registry-lab` con `projectCategory==='technology'`. `onActivate()` aggiunge automaticamente il pending a `S.activeProjects`, assegna `startedDay` e poi imposta `next.pending=null`, impedendo il popup.

`ModularizzazioneFase5/src/gioco/runtime/197-suspendedtrials.jsfrag` oggi `SuspendedTrials.offer()/suspend(index)` crea una sospensione legata a `choiceId`; `resume(i)` esegue direttamente quella scelta mediante `EventLab.commit`. Questo NON rispetta la nuova regola di libertà alla ripresa.

Sono da esaminare anche `163-eventlab.jsfrag`, `189-eventactivationinspectorfix4.jsfrag`, `198-projectcenter.jsfrag` (`ProjectCenter.show/act`), le funzioni che mostrano il popup ordinario, il blocco progressione per `S.pending`, il ripristino del salvataggio e il comportamento della PR C su target sintetico.

## Flusso corretto

1. Quando il dispatcher attiva un evento tecnologico decisionale, lascia `S.pending` coerente col ledger e mostra il popup **ordinario** con narrazione e tutte le opzioni. Non aggiungerlo automaticamente a Progetti e non cancellare `S.pending`.
2. Il popup mostra per ciascuna opzione le informazioni disponibili sui costi e sui prerequisiti della scelta, distinguendo *fattibile ora*, *non fattibile* e *non verificabile* senza inventare dati. Se la decisione fallisce per requisiti, spiegare il motivo originale, mantenere la decisione disponibile, non consumare risorse e permettere di cambiare opzione o rinviare.
3. Un comando esplicito **Rimanda evento / sperimentazione** deve registrare l'intera decisione (riferimento evento, occurrenceKey, ledgerId, eventuali contesti necessari), non una sola `choiceId`. Se il catalogo definisce `deferrable!==true`, rispettare la regola esistente o segnalarne il vincolo; non rendere rinviabili eventi ordinari arbitrariamente.
4. Il rinvio conserva il ledger in stato coerente, libera `S.pending` solo dopo persistenza riuscita e rende possibile proseguire con le albe. Non va conteggiato come scelta eseguita, scoperta o risultato tecnologico. Ripetere il comando non deve duplicare il progetto.
5. Il Progetto rinviato appare nella sezione **Progetti** con etichetta e stato appropriati (es. «Decisione tecnologica rinviata»), senza essere spacciato per sperimentazione già avviata. Deve poter essere ripreso dal giocatore.
6. **Riprendi** riapre il popup completo dell'evento con tutte le opzioni attualmente disponibili; non esegue automaticamente la scelta pregressa. Le risorse e condizioni vanno riverificate al momento di ciascuna conferma attraverso i motori originali. Se un'opzione è divenuta non valida, mostra il limite senza perdere il progetto.
7. Una scelta confermata applica effetti esattamente una volta tramite `EventLab.commit`, aggiorna il ledger e rimuove l'eventuale promemoria di rinvio nella stessa transazione sicura. Non cancellare o duplicare `projectResults` o `technologyAttempts` esistenti.
8. Salvataggio/ricaricamento con popup pendente: ricostruire il popup, nessuna duplicazione; salvataggio/ricaricamento con evento rinviato: il promemoria resta riprendibile con tutte le opzioni. Evitare blocchi delle albe quando il rinvio è stato confermato.
9. Supportare salvataggi precedenti con record `suspendedTrials` che contengono `choiceId`: garantire lettura e comportamento sicuri e dichiarare se si esegue migrazione; nessun reset di altri salvataggi. Compatibilità con `activeProjects` preesistenti, come l'evento Alimenti che cambiano registrato in una partita prima della correzione: non duplicarlo né trasformarlo forzatamente in una scelta già conclusa.
10. **PR C:** quando il tentativo mirato genera un evento tecnologico, non deve risultare `activated` falso soltanto perché il wrapper ha cancellato `S.pending`; l'esito e il popup devono essere coerenti. Non modificare i controlli di eleggibilità, date, probabilità e target dell'evento.

## Cosa non cambiare

Non modificare il catalogo dei 91 eventi, testi/opzioni o JSON narrativi, probabilità, esperienza lavorativa, scorte o motori di simulazione. Conservare struttura dei Progetti, funzionalità di eventi non tecnologici e distinzione fra modalità DEV e partita ordinaria. Non implementare in questa PR gli adattatori avanzati del configuratore.

Non risolvere il problema forzando l'apertura di un secondo popup postumo dopo l'azzeramento di `S.pending`; correggere il flusso effettivo e le transazioni in modo coerente.

## Test obbligatori

- **Alimenti che cambiano** in partita naturale: popup alla sua attivazione con tutte le opzioni, non compare in Progetti prima di una decisione esplicita.
- Opzione fattibile: commit normale; opzione non fattibile: nessun consumo e spiegazione, popup ancora utilizzabile.
- Rinvio esplicito dell'intero evento, con risorse sufficienti e insufficienti; nessun effetto né risorsa consumati; avanzamento albe possibile.
- Ricaricamento di popup pendente e di rinvio; ripresa visualizza tutte le scelte e una scelta alternativa può essere eseguita.
- Annullamento/abbandono del rinvio: ledger coerente e nessun evento bloccato o duplicato.
- Save storico con `activeProjects` e/o `suspendedTrials.choiceId`, migrazione compatibile e nessuna regressione.
- Evento non tecnologico, eventi `discovery`, progetti già in corso: non cambiano comportamento.
- Test mirato PR C con evento tecnologico: esito coerente con decisione realmente creata e apertura popup; test negativo «Le pelli che non bastano» resta non attivato per esperienza mancante.
- Build 282 frammenti, integrità, contratti, 27 asserzioni integrazione, 18/18 Chromium, prove browser mirate e pipeline. Test realmente eseguiti e mancanti documentati.

## Consegna

Aggiornare questa PR in bozza con sorgenti modulari, manifest, HTML candidato e rapporto tecnico. Descrivere precisamente cambiamenti a `ProjectCenter`, `SuspendedTrials` e popup, compatibilità con salvataggi precedenti e risultati reali dei test. Nessun merge in `main`, non modificare direttamente l'HTML ufficiale STEP12. Leggere `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, manifest prima dell'intervento.
