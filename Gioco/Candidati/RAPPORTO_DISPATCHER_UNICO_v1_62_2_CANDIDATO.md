# Mio Civ — Dispatcher unico v1.62.2 · Rapporto CANDIDATO

**Data:** 19 ottobre 2026 · **Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.
**Approvazione:** NO. **File ufficiali:** rimangono gioco v1.61 e Atlante v3.1, non modificati.
**Riscontri utente della precedente coppia (v4.1 / v1.62.1):** 3/3 verifiche manuali SUPERATE: editor e anteprima, apertura/importazione, Prima Voce e passaggio consecutivo.

## 1. Base, artefatti e hash di origine

- Base precisa: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_1_Contratti_Atlante_v4_1_CANDIDATO.html` — blob Git `f7f49906416bb99a0accb5e5ba1f3452a4b7cab6`.
- Nuova candidata: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_2_Dispatcher_Unico_Atlante_v4_1_CANDIDATO.html` — blob Git `f90375c84a0b3dc410693ae80003b19b70430058`.
- Atlante compatibile NON MODIFICATO: `Atlante/Candidati/MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html`.
- JSON compatibile NON MODIFICATO: `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_1_CANDIDATO.json`, schema `miociv-unified-events/1.1`.
- Ufficiali v1.61 e v3.1: versioni documentate da `MANIFEST.json` e `Documentazione/STATO_PROGETTO.md`.
- Documenti letti prima dell'intervento: `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, rapporto v4.1.

## 2. Cosa è cambiato

Inserito `UnifiedEventDispatcher` nella candidata gioco v1.62.2, con un **unico punto di ingresso per risolvere le scelte**:

- `resolveEvent()` chiama `UnifiedEventDispatcher.resolve(S.pending, ev, indice, scelta)`; il vecchio blocco `if/else` che applicava gli effetti è stato rimosso da `resolveEvent` e le sue operazioni sono collocate nei sei adapter nativi del dispatcher.
- Registro di funzioni riconosciute **nel codice fidato**: `EventAdapter.resolve` (legacy), `resolveAbandonedReturn`, `applyExpeditionEventChoice`, `SocialEngine.resolve`, `PredatorIncidentEngine.resolve` e callback `MILESTONES` nativo. Il dispatcher sceglie solo il tipo di evento già previsto dal motore; non invoca nomi di funzioni forniti dal JSON.
- Per i quattro eventi pilota decisionali, convalida del proprietario di risoluzione dichiarato da `UnifiedEvents`: deve coincidere con il registro locale di handler. L'evento cronaca `un-animale-nei-dintorni` non ha una risoluzione tramite scelta e continua tramite `note()`.
- Protezione in memoria `WeakMap` riferita all'oggetto `S.pending`, con stati `running`, `done`, `uncertain`: una stessa decisione non può invocare due volte l'handler. La scelta rifiutata da `EventAdapter.resolve` può essere riprovata senza esecuzione; errori in fase di risoluzione bloccano i retry automatici per non duplicare effetti potenzialmente parziali.
- La registrazione della scelta nella cronaca, i passaggi consecutivi, le finestre, il salvataggio e la ripresa della velocità **rimangono nel medesimo codice a valle di `resolveEvent`**.

**Importante:** si tratta di un dispatcher delle RISOLUZIONI. L'ATTIVAZIONE continua ad appartenere ai vecchi motori; nessuna nuova condizione, scelta o conseguenza è eseguibile da JSON. Non dichiarare conclusa l'architettura definitiva.

## 3. Test realmente eseguiti (isolamento con sorgente effettiva)

- Parsing JavaScript del singolo script applicativo del nuovo HTML con motore V8: SUPERATO.
- Diff/confronto testo: la parte successiva alla fase di effetto di `resolveEvent` è identica alla candidata v1.62.1; campioni contigui da 5000 caratteri dei moduli `SocialEngine`, `PredatorIncidentEngine`, `NutritionCohorts`, `FoodDistributionEngine`, `applyExpeditionEventChoice`, `pendingEventData`, `note` rimangono identici. Queste sono verifiche statiche, non test di simulazione esaustivi.
- Test isolati `UnifiedEventDispatcher` (9/9 SUPERATI): scelta social / expedition / predator / atlas / abandoned-return / milestone, uno e un solo effetto per l'oggetto pending; spedizione inesistente non applica effetti; contratto alterato rifiutato; handler con eccezione non riattivato.
- Test isolati del **vero `resolveEvent`** abbinato al dispatcher e a stub dei motori (7/7 SUPERATI): Prima Voce ⇒ `institution-selection` una volta, Uno e Molti una sola risoluzione/salvataggio, predatore una volta, sentiero una volta/log una volta, EventAdapter una volta, milestone una volta, chiamata duplicata intercettata anche se invocata direttamente.
- Precedente verifica manuale v4.1/v1.62.1 del giocatore: SUPERATA 3/3, **non** attribuirla alla nuova candidata.

## 4. Test non svolti e rischi

- **NON ESEGUITO** test end-to-end in browser del nuovo HTML v1.62.2: apertura, importazione, partita, gestione reale delle scelte e conseguenze misurate prima/dopo.
- **NON ESEGUITI** test quantitativi di nutrizione, cacciatori assegnati, perdita/ferite da predatori, ritardi/provviste spedizione, timeline lunga e salvataggio/ricarica dopo interruzioni.
- La protezione `WeakMap` è valida **finché l'HTML è aperto e l'oggetto pending è lo stesso**; non è un ledger persistente cross-session, non garantisce transazioni atomiche dopo crash né copre stati di gioco creati da script esterni.
- Se una risoluzione nativa genera un'eccezione dopo effetti parziali, la partita resta prudenzialmente bloccata sulla scelta e richiede diagnosi, non retry. Da testare il flusso di recupero prima della promozione.
- Il motore tradizionale `EventAdapter` possiede già un proprio ledger per gli eventi aggiunti legacy. Il nuovo dispatcher non lo modifica.
- Per i nuovi eventi autonomi serve un futuro registro chiuso di azioni e condizioni, con scelta esclusiva `native` **oppure** `registry`, idempotenza persistente e test di rollback/atomicità. Non implementare un secondo esecutore a fianco di `resolveEvent`.

## 5. Prossima verifica manuale raccomandata

Aprire l'Atlante v4.1 (invariato) e il **nuovo gioco v1.62.2**. Importare il JSON v4.1, iniziare una nuova partita; verificare l'esito di `La Prima Voce` e il passaggio a `criteri-guide`, `L'Uno e i Molti` e la precedenza nutrizionale reale, una spedizione con `Il cammino si fa difficile`, un incidente predatore quando si verifica. Annotare esito e stato prima/dopo delle singole scelte. I quattro tipi sono sufficienti per prima prova, non per approvazione definitiva.

**Rollback:** usare la candidata gioco v1.62.1 insieme all'Atlante v4.1; non è necessario ripristinare file ufficiali perché non sono stati toccati.

## Aggiornamento prova manuale — 19 ottobre 2026

**Riscontro del giocatore sulla candidata v1.62.2:** gli eventi «La Prima Voce» e «L’Uno e i Molti» **compaiono correttamente**. Registrato come test positivo per la **visualizzazione dei due eventi**. La risposta non distingue lo stato prima/dopo delle conseguenze né fornisce misure di effetti applicati una volta sola; **non costituisce prova quantitativa dell'idempotenza o della corretta nutrizione**. Nessuna promozione alle versioni ufficiali.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_1_Contratti_Anteprima_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_1_Contratti_Atlante_v4_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_1_Contratti_Atlante_v4_1_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_2_Dispatcher_Unico_Atlante_v4_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_2_Dispatcher_Unico_Atlante_v4_1_CANDIDATO.html)
