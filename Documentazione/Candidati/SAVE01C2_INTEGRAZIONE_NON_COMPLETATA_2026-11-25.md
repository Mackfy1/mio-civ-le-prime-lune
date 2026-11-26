# SAVE-01C.2 — Integrazione non completata

Base verificata: `7f76ed5ea8b99498aeaabcbee573cedeae74a913`, ramo
`candidate/ricerca03-prime-abitazioni`, PR #95 in bozza.

**IndexedDB non è stato attivato nel Gioco.** Nessuna migrazione avviata,
nessun salvataggio cancellato o riscritto, nessun sorgente applicativo modificato.
Questo rapporto non costituisce una candidata SAVE-01C.2 né una certificazione
dell'integrazione. Restano validi gli artefatti SAVE-01B e SAVE-01C.1 precedenti.

## Controllo mirato effettuato

La ricerca nei soli chiamanti della persistenza ha individuato **92 occorrenze
di `save(...)` e 12 accessi I/O al SaveManager, in 16 frammenti**. Sono occorrenze
testuali, comprese definizioni/wrapper: non un conteggio di transazioni distinte.

Oltre ai file indicati nell'incarico, partecipano al percorso:

- `097-tutorialengine.jsfrag`, `168-worktutorial.jsfrag`: avanzamento e stato dei tutorial;
- `129-nativenarratives.jsfrag`, `131-nativeslots.jsfrag`: archivi narrativi;
- `151-unifiedcatalog44.jsfrag`: installazione dei cataloghi;
- `174-livestockacquisitiond.jsfrag`, `178-routeengine.jsfrag`, `184-cargo_steps.jsfrag`:
  controllori di operazioni che terminano con salvataggi;
- `149-unifiedeventdispatcher.jsfrag`: contratto fra il commit della decisione
  e il dispatcher, anche senza chiamare direttamente `save()`.

Non è stato ripetuto l'audit generale dei motori o il collaudo del backend isolato.

## Incompatibilità della sostituzione locale

### Dispatcher: esito letto prima del completamento

`UnifiedEventDispatcher.handlers['registry-lab']` restituisce il risultato di
`EventLab.commit()`. `resolve()` legge immediatamente `outcome.ok` e gestisce
la WeakMap `claims` in modo sincrono.

Una prova Node/VM sul **vero oggetto del dispatcher**, sostituendo soltanto
il confine EventLab con una Promise controllata, ha osservato:

```json
{"dispatcherReportedSuccess":false,"asyncOperationCompleted":true,"claimRetained":false}
```

La prova non scrive salvataggi: dimostra esclusivamente il disallineamento del
contratto. Un semplice backend asincrono può quindi terminare l'operazione
dopo che il chiamante l'ha già dichiarata rifiutata e ha rimosso la protezione
contro la ripetizione. Occorre attendere il commit anche nel dispatcher e in
tutti i consumatori del suo risultato; non basta cambiare `save()`.

### Sandbox DEV: durata dello scope e stato globale

In `196-mio_civ_save_before_restore.jsfrag`, `run()` esegue le scelte con
una `map()` sincrona, legge subito `EventLab.commit(...).ok` e infine esegue
`persistenceSandbox.close(); S=live` in un `finally` sincrono.

La sola conversione del commit non conserva l'isolamento: lo scope RAM può
terminare mentre operazioni della prova sono ancora pendenti. Convertire
semplicemente `map()` in `Promise.all()` sarebbe inoltre scorretto, perché
le prove condividono e sostituiscono `S`. Servono esecuzione sequenziale
attesa, scope asincrono e adeguamento dei chiamanti del bridge della shell.

### Inizializzazione e ripristino

L'avvio attuale usa `S=load()` nel mezzo della definizione dei moduli; la shell
considera pronto il Gioco al caricamento dell'iframe. È necessario introdurre
una promessa esplicita di disponibilità dopo lettura, validazione ed eventuale
migrazione, impedendo operazioni prima del completamento.

Il ripristino attuale compensa scritture localStorage sincrone. Non è riutilizzabile
come transazione distribuita IndexedDB/localStorage: occorre un journal persistente
del ripristino, verifiche delle revisioni e compensazione verificata anche dopo
un'interruzione della pagina. La coda o un rollback soltanto in RAM non soddisfano
la specifica. Questo protocollo non è ancora implementato.

## Stato e lavoro rimasto

La compatibilità `file://` del backend **non** è il blocco: è già certificata e
non è stata rimessa in discussione. Rimane da implementare la conversione
transitiva dei contratti applicativi, più ampia di una modifica locale del
gestore. Non si dichiara impossibile l'integrazione, ma **non è stata realizzata
in questo intervento** e non va sostituita con Promise interpretate come booleani.

Per completare SAVE-01C.2 sono ancora necessari:

1. Integrazione del sorgente unico del backend nella build e inizializzazione
   del database `MioCiv-Game`, con autorità e migrazione verificate.
2. Barriera condivisa e propagazione di `await` nei controllori, nel dispatcher,
   nel timer, nel bridge e nei cicli DEV, senza mutare formule o probabilità.
3. Adattamento di salvataggio, retry, recupero e unload senza doppie scritture.
4. Protocollo recuperabile di backup/ripristino tra IndexedDB e localStorage.
5. Tutti i 14 scenari di integrazione richiesti, inclusi guasti, schede concorrenti,
   rollback del ripristino e HTML locale; build candidata, manifest e integrità.

**Questi test di integrazione non sono stati eseguiti.** Non sono state avviate
simulazioni naturali o suite cumulative. Nessun nuovo HTML è stato generato:
assegnargli il nome SAVE-01C.2 senza l'integrazione funzionante sarebbe fuorviante.

Nessun merge in main. Nessun SAVE-01D, SAVE-01E o SAVE-01F avviato.
