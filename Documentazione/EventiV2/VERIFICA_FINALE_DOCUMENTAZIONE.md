# Verifica conclusiva — documentazione originale EventiV2

**Data audit:** 2026-10-21. **Risultato:** censimento e ricostruzione statica dei 43 contratti presenti in `NativeSlotRegistry` / `unifiedCatalogData.json` completati; **certificazione runtime ancora non eseguita**.

## Evidenza dei 43 file

Nel repository privato ufficiale, branch `feat/eventi-v2-documentazione-20261021`, è stata verificata l'esistenza e leggibilità via GitHub delle **43 schede collegate nell'INDICE_CENSIMENTO.md**:

- **38 file** `Documentazione/EventiV2/eventi/*.md` — eventi sociali, predatori, spedizioni, eventi automatici, cronache, segnali, report e rientro da campo abbandonato;
- **4 file** `Documentazione/EventiV2/origini/*.md` — le quattro Origini;
- **1 file** `Documentazione/EventiV2/tutorial/tutorial-lavoro.md` — tutti i sei passaggi e la schermata risultati, con sorgente originale delle schermate.

Gli ID sono stati confrontati staticamente: **43** voci native-presentation nel catalogo, **43** chiavi del NativeSlotRegistry, **43** righe dell'indice e **43** schede presenti. Zero ID mancanti dal confronto. Il catalogo contiene inoltre **un record `registry` non nativo** (`laboratorio-fuoco`), escluso correttamente dai 43.

Le schede conservano condizioni, scelte e conseguenze originali, di norma con Appendice riportante funzioni sorgente, e rimandi a motori, dati persistenti e test futuri. Non tutte le schede costituiscono singoli testi narrativi statici: dove vi sono template dinamici, servono i parametri dello stato per riprodurre le parole mostrate durante una partita.

## Controllo dell'isolamento dei cambiamenti

Il confronto GitHub `main...feat/eventi-v2-documentazione-20261021` effettuato al momento dell'audit restituisce **status ahead, ahead_by=78, behind_by=0, filesReported=53, zero file al di fuori di Documentazione/EventiV2/**. Non risultavano quindi differenze nei moduli del Gioco, dell'Atlante, nei dati JS o nei manifest del ramo main. Le nuove schede e aggiornamenti sono **documentali**, nessun merge o PR implementativa è stata eseguita.

La base sorgente storica pin è il commit `e56ade937a42655a6e1d3673a199cedad708067f`, con blob SHA dei 40 frammenti JS, 3 JSON, configurazione e guide nel documento [SNAPSHOT_FONTI_ORIGINALI.md](SNAPSHOT_FONTI_ORIGINALI.md). La versione potrà essere consultata anche se main cambia. Se cambia il codice dopo tale commit, va specificato se la differenza è un bugfix o un cambio comportamentale rispetto alla fotografia del 2026-10-21.

## Documenti di navigazione e controllo

- [INDICE_CENSIMENTO.md](INDICE_CENSIMENTO.md): 43 righe, link diretto a ogni scheda.
- [MANUALE_RICOSTRUZIONE.md](MANUALE_RICOSTRUZIONE.md): visione d'insieme, procedure e limiti.
- [MATRICE_DIPENDENZE.md](MATRICE_DIPENDENZE.md): tutti i 43 owner, input, scritture e legami.
- [MAPPA_CONDIZIONI_EFFETTI.md](MAPPA_CONDIZIONI_EFFETTI.md): tutti i 43 trigger e conseguenze.
- [CATALOGO_NARRATIVO_ORIGINALI.md](CATALOGO_NARRATIVO_ORIGINALI.md): localizzazione originale di 43 famiglie di testi.
- [MECCANICHE_CONDIVISE.md](MECCANICHE_CONDIVISE.md): proprietari di meccaniche da preservare.
- [ORIGINI_MECCANICHE_CONDIVISE.md](ORIGINI_MECCANICHE_CONDIVISE.md): generazione scenario vs prologo.
- [REGISTRO_TEST_EQUIVALENZA.md](REGISTRO_TEST_EQUIVALENZA.md): 43 casi individuali **NON ESEGUITI**, più i controlli statici.
- [RICOGNIZIONE_EXTRA_CATALOGO.md](RICOGNIZIONE_EXTRA_CATALOGO.md): ulteriori emissioni narrative di motore **non ancora classificate esaustivamente**.

## Problemi già emersi senza modificarli

1. `peso-scelta`: il runtime produce fino a 15 candidati fra consuetudini effettive, contro 4 choiceIds del vecchio registro.
2. `campo-abbandonato`: il runtime può mostrare un solo pulsante, benché il registro storico ne preveda due.
3. `memoria-scorte`: i giorni di riserva sono configurabili, mentre la narrativa originale ha valori fissi (15/45/30).
4. `peso-riforma`: un messaggio del ramo politica generale è espresso con stringa non interpolata contenente un segnaposto letterale.
5. `primo-patto`: l'opzione tutela fauna compare solo con esperienza/credenza realmente documentata; una scelta alimentare del Patto può rendere non necessario `primo-boccone`.
6. `oltre-visibile`: il contesto culturale usa una selezione `Math.random()` ponderata, diversa dal PRNG seed del WorldGen e dalle spedizioni.
7. Le segnalazioni `CommunitySignals` possono esistere accanto a note `S.feed` periodiche senza essere la stessa emissione. Renderizzare un segnale non deve riapplicare una cronaca o una conseguenza.
8. Le spedizioni comunicano le osservazioni al campo solo alle condizioni del motore del rientro; mai accreditare scoperte alla sola scelta in viaggio.

Tutti i punti sono **osservazioni statiche**: la gravità pratica e l'equivalenza devono essere misurate con test.

## Decisione di sicurezza per le fasi successive

**Non eliminare ancora i riferimenti agli eventi nativi dal Gioco o dall'Atlante.** La documentazione consente di progettare una migrazione più affidabile, ma da sola non dimostra che il comportamento possa essere riprodotto.

Ordine consigliato:
1. Chiudere la classificazione delle emissioni extra catalogo e dei loro owner, evitando di convertirle automaticamente in nuove decisioni.
2. Definire formato dati/eventi con condizioni tipizzate, lettori reali, effetti autorizzati, collegamenti e ledger persistente; lasciare invariati i motori e i dati delle partite.
3. Realizzare banco di prova che esegua le 43 schede sul **vecchio Gioco** usando scenari riproducibili, salvataggi legacy e test di coorti/nutrizione/salute.
4. Implementare esecutore dichiarativo e confrontare old/new per ogni scelta, situazione e ricaricamento; correggere i mismatch uno alla volta.
5. Solo dopo certificazione e possibilità di rollback, disattivare gli attivatori legacy ed eliminare i riferimenti narrativi nativi ridondanti, senza cancellare le meccaniche sottostanti.

**Limite dichiarato di questa fase:** nessun test browser reale, test automatico di gameplay, confronto differenziale old/new o migrazione di salvataggi è stato eseguito. La documentazione non equivale a un nuovo Atlante funzionante.
