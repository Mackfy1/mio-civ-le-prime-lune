# Pilot migrazione — Un animale nei dintorni

## Contratto nativo verificato

ID `un-animale-nei-dintorni`; kind `chronicle`; runtime titolo `Un animale nei dintorni`; nessuna scelta; presentazione tramite `note('cronaca', title, description, regionId)`. Il binding è nel `NativeSlotRegistry` e nel catalogo `unifiedCatalogData.json`; non nell'array `NativeContracts53.approved`.

**Proprietario reale:** `Modularizzazione/src/gioco/js/18-incidenti-predatori.js`, metodo `PredatorIncidentEngine.tick(r,id)`.

## Sequenza effettiva

1. Non procede con decisione pendente o regione senza popolazione.
2. Calcola pressione dei predatori dalle popolazioni fauna, aggressività e densità; usa una probabilità limitata.
3. Seleziona predatore e contesto (`campo`, `raccolta`, `caccia`) secondo il lavoro del giorno.
4. Registra l'avvistamento in `FaunaKnowledgeV138.record`.
5. Calcola separatamente la probabilità di aggressione.
6. **Se non c'è aggressione**, costruisce testo specifico per contesto con nome regione/specie, richiama `this.record(...,'avvistamento',0,0,description)`, che incrementa contatori `ExperienceEngine` e registra `ExperienceEngine.log`, poi `note('cronaca','Un animale nei dintorni',description,id)`.
7. Se c'è aggressione apre invece `S.pending.kind='predator-incident'` e usa gli eventi con scelta; NON è il caso da migrare qui.

**Conseguenze del caso cronaca:** nessuna scelta e nessuna nuova mutazione causata da `note`. Gli effetti reali appartengono alla scoperta e al record del motore e **non devono essere duplicati** nell'evento programmabile.

## Confronto differenziale

**Già riusabile:** editor di cronache `delivery='chronicle'`, rendering testo statico, narrativa, esportazione/importazione, ledger e storico. Non basta: il normale scheduler di EventLab genera un evento autonomo e indipendente, con rischio di seconda cronaca.

**Esiste nel motore, non esposto:** payload runtime `{regionId,species,location,description,day}`; trigger atomico di conclusione avvistamento senza aggressione; nota in feed con area corretta. `UnifiedEvents` e `NativeSlots` gestiscono già testo di *presentazione* nativo, ma non trasformano il caso in evento programmabile unico.

**Da implementare nell'infrastruttura:** contratto `onEngineSignal`/origine controllata per le cronache, binding editor per fonte del segnale e dati di contesto, template con variabili validate (regione/specie/luogo/testo) e sostituzione atomica della sola emissione. Non deve essere una condizione periodica che legge `ExperienceEngine.inc.last`, perché produrrebbe duplicati o perderebbe eventi multipli.

## Criterio per la sostituzione

- Il motore predatori resta l'unico responsabile di rilevamento, probabilità, esperienza e fauna.
- L'unico punto di emissione trasmette un segnale evento con payload validato; un solo consumatore produce la cronaca.
- La definizione programmabile dell'Atlante sceglie testo e presentazione; il percorso nativo `note` non è eseguito quando la nuova definizione prende in carico il segnale.
- Copertura test deterministica: un avvistamento => una cronaca e un solo aggiornamento fauna/esperienza; aggressione => nessuna cronaca di avvistamento e decisione nativa invariata; catalogo importato/persistito; assenza di definizione => fallback da definire esplicitamente.
- Nessun bisogno di conservare vecchi salvataggi. Mantenere invece coerenza dei nuovi salvataggi.

## Stato

**Audit concreto verificato. Migrazione del codice NON ancora eseguita.** Non disattivare `note` senza il bridge di eventi: si perderebbe la cronaca. Non aggiungere una cronaca `registry` a trigger giornaliero, perché introdurrebbe doppie emissioni.
