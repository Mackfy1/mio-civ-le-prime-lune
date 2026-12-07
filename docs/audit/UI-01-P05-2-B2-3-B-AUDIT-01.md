# P05.2-B2.3-B — AUDIT-01: ritorni particolari e proporzionalità
8 dicembre 2026. Avvio autorizzato con criterio di semplificazione. Base operativa B2.3-A certificata 08f2bc7a10eedd6876de6caf79f85ae6d411e128, release c1f250f8764b27f546b01697b4544375ff811104. Audit statico mirato; non prova dinamica dei percorsi particolari, nessuna modifica dei produttori.

## Confini osservati
Righe riferite alla base audit, sotto ModularizzazioneFase5/src/gioco/runtime.
| Fonte | Evidenza | Conseguenza |
|---|---|---|
| 178-routeengine:205–215, 227–289 | abandonedReturn se superstiti positivi, origine senza residenti e abandonedTo; beforeExpedition escluso; parte dell'avanzamento conoscitivo e il rapporto avvengono prima della risoluzione del gruppo; nome e commit osservazioni condizionati da !abandonedReturn | rapporto non equivale a prova della comunicazione completa |
| 176-tech_pie_colors:462–469 | queueAbandonedReturn conserva gruppo con expeditionId; activateNextReturnDecision, se nessun pending, sceglie 0 automaticamente; altrimenti attesa | ripristino immediato e differito da distinguere |
| 176:478–481 | choice 0 riceve residenti, strumenti e osservazioni, azzera abandonedTo; choice 1 crea migrazione reunion con eventObservations, senza expeditionId, destinazione originale della spedizione o feedId del rapporto | ripristino tematizzato da SIMPLIFICATION-01; ricongiungimento perde la provenienza univoca |
| 184-cargo_steps:156–191 | deliverMigration applica osservazioni soltanto con superstiti; registra arrivo e perdite | non ricostruire identità da giorno, origine, destinazione o numero persone |
| 180-expeditionnarrativedetail:85–98 | commitExpeditionEventObservations può aggiornare conoscenze di regioni diverse dalla destinazione e fauna | hook generico sarebbe ambiguo; evitare copie o spoiler |
| 174-livestockacquisitiond:293–297,394–406 | report/feed senza expeditionId proprio, acknowledge rimuove dalla coda rapporti | non dipendere da rapporto ancora presente né dal titolo |
| 163-eventlab:889–894 e 189-eventactivationinspectorfix4:100–116 | migrazione di pending storici e settleLegacyPending, scelta 0, coda | nessun backfill o riattribuzione al load |
| 189:203–209 | rientri portatori possono usare stessa coda senza expeditionId, rientri e migrazioni prima di ordini trasferimento | nessuna generalizzazione dell'hook ai portatori |
| 054a-narrativememoryengine:161–185, residual-producers.cjs:140–167 | guardie attuali escludono campo abbandonato, richiedono singolo e.id, report/feed nuovi e differenza immediata | mantenere inalterata B2.3-A; non attenuare i predicati |

La raggiungibilità naturale e la frequenza dei percorsi non sono misurate. confirmSettleFlow totale (184:150) vieta gruppi in viaggio, ma departRelocationOrder (184:76–93) è un percorso distinto con marker abandonedTo: non assumere impossibilità del caso. La migrazione choice 1 è un percorso conservato, non attestato come scelta ordinaria raggiungibile nell'attuale runtime; il ripristino automatico è esplicito nel sorgente. Nessun bug di simulazione dedotto dal solo audit.

## Valutazione
1. Il ripristino immediato potrebbe consentire un'associazione in memoria nello stesso stack con e.id, ma richiederebbe distinguere effetti applicati prima/dopo il report, conoscenze in regioni differenti, e un adattatore/test specifico. Se la coda ritarda, servirebbero dati storici aggiuntivi.
2. Il ricongiungimento successivo non conserva il legame expeditionId/report feedId. Una copertura completa richiederebbe trasportare e validare provenienza persistente lungo coda/migrazione/salvataggio/reload, gestire legacy e più gruppi, e riprovare SAVE-01. Non sufficiente un confronto di date o titoli.
3. Il valore narrativo incrementale è limitato: rapporti spedizioni, conoscenze e movimenti canonici continuano a esistere. SIMPLIFICATION-01 esclude già memorie da campi e rioccupazioni. La soluzione proporzionata è mantenere tutti questi ritorni particolari nei registri tematici, senza nuovo tracker, schema o hook. Nessuna rinuncia ai motori né ai rapporti. Una perdita totale resta rapporto, non memoria.

## Proposta — B2.3-B THEMATIC-01
Da approvare esplicitamente prima della chiusura del lotto. Conservare B2.3-A esattamente; ritorni a campo abbandonato (immediati/accodati), ricongiungimenti successivi, portatori e legacy restano tematici; nessun tentativo di riattribuire retroattivamente conoscenze non attestabili. Non modificare advanceKnowledgeFromExpedition, commitExpeditionEventObservations, queue, deliverMigration, normalizzazione, schema, coorti, motori o SAVE-01. Eventuali problemi operativi dei produttori, se dimostrati in collaudo, restano separati dalla selezione narrativa.

## Verifiche negative proposte per B2.3-D
| ID | Attesa |
|---|---|
| B01 | Rientro a campo abbandonato e ripristino automatico: rapporto, residenti, strumenti e osservazioni come baseline, zero nuova memoria di spedizione/campo |
| B02 | Coda/risoluzione storica controllata: nessuna memoria anticipata o backfill; identità, ordine e salvataggio canonici conservati |
| B03 | Ricongiungimento successivo preparato attraverso percorso esistente: osservazioni soltanto secondo regole dei superstiti, nessuna memoria narrativa aggiunta; nessuna asserzione di raggiungibilità naturale |
| B04 | Portatori, movimenti, ripristini e perdite: nessuna memoria territoriale |
| B05 | Differenziale live/raw/authority/RNG e archivio; no nuovi campi né scritture, retry/reload preservati se applicabili |
| B06 | Gate B2.3-A 41/41, adapter, SIMPLIFICATION, B2.1/B2.2, cumulativa sullo SHA effettivo |
B01–B05 nuove prove da predisporre dopo decisione, non PASS. Se fixture legacy incongruente o percorso operativo non raggiungibile, documentare i limiti e non modificare motori per fabbricare un PASS. B2.4 e L4 full complessivo restano obbligatori. Audit completato, proposta di chiusura tematica in attesa di approvazione.

## Decisione approvata — THEMATIC-01
Approvata la proposta di esclusione narrativa dei ritorni particolari: nessun produttore aggiuntivo, nessuna nuova provenienza persistente. Le conoscenze restano nelle sedi canoniche; B2.3-A e SIMPLIFICATION-01 immutati. B2.3-D FINAL-POLISH-01 attua esclusivamente verifiche negative e allineamento CI; [rapporto e gate](../collaudi/UI-01-P05-2-B2-3-FINAL-POLISH-01.md). Certificazione subordinata all'esito dei gate.
