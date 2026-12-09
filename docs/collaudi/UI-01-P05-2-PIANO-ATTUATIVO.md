# UI-01 — P05.2 — Cronaca e archivio fondamentale: avvio attuativo
6 dicembre 2026. Avvio autorizzato dal giocatore dopo la [chiusura P05.1](../audit/UI-01-P05-1-CERTIFICAZIONE-FINALE.md). Base `251d0e1323041517cd8b1437777f443928926fd9`; gate L4 47495330813 e cumulativa 47495331007 sul commit certificato 12677ab4199df892a02dda38db2fff963132dfd3, riutilizzabili come baseline, NON come certificazione del futuro runtime P05.2. HTML base SHA256 1049381876dd2767514c4da4f0017a59808b92c008ba489ed28ee4bf4af6d8d2. Main protetto. Questo documento registra avvio/preparazione, non implementazione o nuovo gate.

## Contratti vincolanti
[Specifica](../specifiche/UI-01.md#ui-01d--cronaca-avvisi-e-decisioni-1212), [audit e UX](../audit/UI-01-P05-1-AUDIT-E-PIANO.md), [decisioni approvate](../audit/UI-01-P05-1-DECISIONI-TECNICHE.md). Tranche P05.2: D02–D05, D10/D12 pertinenti, UX.2–3, TD02–05/10/12. Classificazione esplicita per ID e contesto dei 99 eventi e delle comunicazioni effettive; tre livelli (tematico, temporaneo, fondamentale). Nessun punteggio d'importanza universale, nessuna promozione per sola gravità. Selezione A approvata: fondazioni e trasformazioni effettive attestate, acquisizioni whitelist, prima conservazione effettiva quando ordine attestato, crisi solo con conseguenza fondamentale approvata; nessun automatismo per tutti i sociali o tecnologici, nessuna ricostruzione inventata. B: 180 albe e 180 voci temporanee contemporaneamente, 12 iniziali e incrementi 12, archivio permanente senza tetto, pagine 24, 128 KiB temporanee come segnale di revisione (non cancellazione supplementare); parametri subordinati al delta reale. Retention osservazioni 360 invariata. C/D ed eccezioni nuove restano P05.3/4; UX.1 e integrazione complessiva/collegamenti P05.5; P05.6 certificazione intera fase.

## Ricognizione sorgenti sulla base certificata
Percorsi relativi a ModularizzazioneFase5/src/gioco/runtime; riferimenti verificati per lettura via GitHub, non esecuzione.
| Frammento | Confine esistente / rischio | Intervento da verificare in checkout |
|---|---|---|
| 165-seasonalplanning.jsfrag:79 | note passa per NativeSlots/UnifiedEvents, crea ID via iteration, cap feed 180 | separare presentazione narrativa dal registro tecnico; non sopprimere effetti o alterare iteration/RNG |
| 163-eventlab.jsfrag:101,322,436,455,461,583,622 | inserimenti diretti anche su next/state, occurrenceKey/registryEventId presenti in vari percorsi | mappare i produttori e registrare fatti selettivi nello stesso commit causale; non aggiungere secondo resolver |
| 163:802,986–987 | normalizeSave, save/saveAsync | migrazione minima idempotente e compatibile; confine SAVE-01 reale, non scrittura in render |
| 176-tech_pie_colors.jsfrag:628–629 | decisionEntry ricercata per titolo e aggiornata | non rompere lookup preesistente; eventuale correzione identità decisioni di P05.4 non anticipata |
| 174-livestockacquisitiond.jsfrag:170,270,296,414–424 | NavigationRouter, modal e report feedId, showFeedEvent | riuso router/pausa, preservare rapporti e lookup esistenti, nuova proiezione memoria pura |
| 168-worktutorial.jsfrag:381–388 | renderRight usa S.feed e contatori misti | intervenire solo su vista Cronaca UX.2–3; nessun nuovo contatore decisioni/avvisi in questa tranche |
| 188a-observations.jsfrag:553,719 | ObservationRetention, fundamental | riuso fatti autentici; non confondere passaggi aggregati con singoli avvenimenti, non toccare retention P02 |
| 189-eventactivationinspectorfix4.jsfrag:233,684 | prune osservazioni e raccordo SaveManager | eventuale pruning memoria nel candidato transazionale prima del commit, preservare guardie F19–22 e authority |
| 149,197,198 e 05-script | dispatcher, sospensioni, progetti, shell | preservare identità, ledger, coda, retry, fonti tematiche ed eccezioni |
Il feed attuale è condiviso con decisioni e rapporti: vietato sostituirlo o ridurlo indiscriminatamente per ottenere Cronaca più corta. Un archivio narrativo può referenziare fatti canonici; persistenza supplementare solo per attributi storici non ricostruibili, senza copia di ledger/stato. Evitare ID basati su titolo/render time e duplicati tra recente e permanente.

## Ordine di implementazione proposto (sotto-tranche operative, non nuove decisioni di gioco)
1. P05.2-A — Mappatura completa produttori e consumer effettivi, matrice ID/contesto/destinazione; selettore puro testabile; test di classificazione, assenza spoiler e ordinari.
2. P05.2-B — Registrazione atomica dei fatti, identità, migrazione legacy, deduplica e retention; sorgenti canoniche, invarianti di simulazione/RNG e SAVE-01. Separare esplicitamente le misure di peso temporanee e permanenti.
3. P05.2-C — UX.2–3: data/titolo/anteprima due righe, riquadro cliccabile, pergamena completa, archivio selettivo, filtri/combinazioni/ordine e ritorno preservato; consultazione estesa in pausa, categorie realmente note, territorialità storica e testo non riscritto.
4. P05.2-D — Collaudi integrati, misure Q05.1-B, pubblicazione candidata su candidate/ui-01 solo dopo ricomposizione canonica build strict; gate mirati e cumulativa, L4 full per consolidamento secondo protocollo. Valutazione delle misure e collaudo grafico prima di chiusura. Nessuna riduzione di test o timeout.

## Matrice minima di collaudo da implementare (non ancora eseguita)
| ID | Accettazione |
|---|---|
| P052-01 / TD02 | 99 ID, classificazione per delivery/fatto/contesto, classificazione sconosciuta non promuove automaticamente |
| P052-02 / TD03 | guarigioni/nascite/riparazioni ordinarie non saturano Cronaca; conteggi e dati tematici conservati |
| P052-03 / TD04 | verifica entrambe le soglie temporanee ai confini 179/180/181, fondamentali non eliminati, no copie tra viste |
| P052-04 / TD04/10 | prima acquisizione conservazione e fondazioni reali, decisione/autorizzazione distinta da esito; rifiuti e prove ordinarie non fondamentali |
| P052-05 / TD04/05 | data e nome storico fedeli, territori abbandonati ricordabili senza esporre gestione nascosta; no retrodatazione o spoiler legacy |
| P052-06 / TD05 | 12 iniziali, incrementi 12, archivio 24, periodi chiusi, filtri combinati/azzerabili, ordinamento, zero risultati, ritorno filtri e scroll |
| P052-07 / TD10/12 | identità stabile, retry e reload senza duplicazioni; fallimento scrittura non pubblica memoria non confermata; preservare report feedId |
| P052-08 / TD12 | confronto stessa fixture/seed/azioni, live/raw/RNG identici dopo proiezione esclusivamente dei campi nuovi autorizzati; motori, ledger e decisioni invariati |
| P052-09 / TD12 | checkpoint 10/100/360/361/500/818, multi-territorio/dense e legacy; byte UTF-8 totali e delta sezioni, serialize/parse/clone, IndexedDB write/read/reload, render/ricerca/paginazione |
| P052-10 | regressione audit P05.1-E 44 + 106, cumulativa UI-01, L4 full canonica; zero errori pagina e nessuna esclusione adattiva |
Risultati attesi non sono risultati osservati. Non alterare asserzioni storiche salvo adattamenti espliciti e motivati per soli nuovi campi informativi, senza riduzione di copertura; test precedenti preservati.

## Limite operativo
In questa sessione il checkout locale via git ls-remote fallisce con Could not resolve host: github.com; nessun repository eseguibile montato. Il connettore permette lettura e pubblicazione documenti, non un ambiente di build o test. Non è stato modificato runtime, manifest, HTML, test o workflow; nessun nuovo gate avviato. Avvio progettuale operativo registrato; implementazione effettiva richiede checkout eseguibile (Codex o copia repo). P05.3–6 e P06 non avviate.

## Aggiornamento attuativo — 7 dicembre 2026
P05.2-A, B1 e B2.1 certificate nei rispettivi perimetri. B2.2 e NATIVE-ROLLBACK-01 chiusi con [CERTIFICATION-01](../audit/UI-01-P05-2-B2-2-CERTIFICAZIONE.md), gate 47859896496 mirato/cumulativo PASS sullo SHA pubblicato. Progettazione B2.3 autorizzata: audit produttori spedizioni/ritorni/territori, identità storica e provenienza causale, momento di commit atomico, no backfill/duplicazioni, compatibilità rapporti, coorti e SAVE-01; proposta matrice e gate da sottoporre a nuova approvazione prima di qualsiasi modifica funzionale. B2.4/B3/C/D restano aperte; L4 full e certificazione P05.2 complessiva non anticipati.

## Revisione B2.3 SIMPLIFICATION-01 — approvata
Rimuovere l'integrazione delle memorie degli insediamenti e la ricerca di continuità storica. Lotti rivisti: A esiti ordinari delle spedizioni; B ritorni particolari e conoscenze differite (solo se causalmente attestabili, altrimenti tematici); C classificatore territoriale tematico (anticipato da SIMPLIFICATION-01); D collaudi integrati/certificazione. La matrice T05–T10 dell'AUDIT-01 è aggiornata: abbandono, rioccupazione, fondazione di campo, trasloco, ritorno portatori e preparazioni non generano memorie territoriali; restano i controlli del motore e dei rapporti, senza nuovo tracker. T01–04/T11–14 restano vincolanti; T06 verifica esclusivamente eventuale sapere differito dopo prova causale, non fondazione. [Revisione](../audit/UI-01-P05-2-B2-3-SIMPLIFICATION-01.md). Nessuna integrazione dei produttori autorizzata da questa sola revisione.

## Aggiornamento B2.3-A — 8 dicembre 2026
[Certificazione](../audit/UI-01-P05-2-B2-3-A-CERTIFICAZIONE.md) e FIX-01 PASS sullo SHA pubblicato; avvio B2.3-B autorizzato come verifica di attribuzione causale e proporzionalità. Se ritorni particolari/sapere differito richiedono modifiche sproporzionate, mantenere rapporti tematici; decisione esplicita prima di chiusura del lotto. B2.3-D, B2.4 e successive fasi non anticipate.

## B2.3-B/D — FINAL-POLISH-01 approvato
THEMATIC-01 definitivo: ritorni particolari e osservazioni differite tematici; nessun tracker, nessun nuovo produttore, nessuna modifica runtime. B2.3-D collaudi negativi B01–B06, regressioni B2.3-A e CI-ALIGN-01, [matrice](UI-01-P05-2-B2-3-FINAL-POLISH-01.md). Gate ancora da acquisire, B2.4 non avviata.

## Aggiornamento B2.3 — 8 dicembre 2026
[Certificazione complessiva](../audit/UI-01-P05-2-B2-3-CERTIFICAZIONE.md): B01–B06 PASS, 64/64 browser, CI-ALIGN-01 PASS, cumulativa sullo SHA effettivo. B2.3 chiusa e promozione autorizzata. B2.4 avvio audit dei percorsi causali/transazionali ordinari, sincroni, restore e legacy, preservare SAVE-01 e motori; nessuna integrazione non attestata. P052-07/08 e P052-09/10 complessivi, B3/C/D, L4 full restano da completare nei rispettivi perimetri.

## B2.4 — INVENTORY-01 approvato
Ordine A/B/C/D e matrice R01–R09 approvati; [inventario](../audit/UI-01-P05-2-B2-4-INVENTORY-01.md) e censimento diagnostico del manifest, nessuna modifica runtime. R01 da acquisire; B TRANSACTION-01 successivo, C RESTORE-01, D GATE-01.

## Aggiornamento B2.4-A — 8 dicembre 2026
[Certificazione](../audit/UI-01-P05-2-B2-4-A-CERTIFICAZIONE.md) INVENTORY-01/FIX-01 e R01 statico PASS, censimento 224 righe. TRANSACTION-01 autorizzata per diagnostica comparativa dei comandi ordinari e contesti sync supportati; R02–R09 da completare. Nessuna correzione funzionale implicita.

## Aggiornamento B2.4-B — 8 dicembre 2026
[Certificazione TRANSACTION-01](../audit/UI-01-P05-2-B2-4-B-CERTIFICAZIONE.md), D06 approvato. Matrice vigente: R01 chiusa statica; R02 chiusa ordinari verificati; R03 chiusa (authority async, RAM sync diagnostico); R04 PASS comando ordinario e transazioni precedenti, recovery restore residuo; R05 fondazione PASS, legacy residuo; R06 import aperta; R07 restore e concorrenza aperta; R08 operativo PASS, import sintetico residuo; R09 regressioni PASS parziale, C/D da completare. RESTORE-01 avvio, nessuna modifica funzionale anticipata.


## Aggiornamento B2.4-C1 — 8 dicembre 2026
[Certificazione SINGLE-IMPORT](../audit/UI-01-P05-2-B2-4-C1-CERTIFICAZIONE.md), release cc17625b6fd318c1defb3619aeb6b11cb34d404e; promozione autorizzata, C2 PORTABLE-RESTORE autorizzata sul ramo tecnico. R07 aperta; matrice aggiornata nella certificazione. D GATE-01 successivo.

## Aggiornamento B2.4-C2 — 8 dicembre 2026
[Certificazione C2.1/C2.2](../audit/UI-01-P05-2-B2-4-C2-CERTIFICAZIONE.md), release f852fb4f6239b4fc6039770670f129962f2f5d2c; R07 chiusa, promozione autorizzata. C3 RESIDUAL-AUDIT-01 solo ricognizione dei percorsi sintetici, nessuna modifica runtime o nuovo collaudo autorizzato implicitamente; D successivo.

## Aggiornamento B2.4-C3 — 8 dicembre 2026
[Certificazione C3 FIX-01 e RESTORE-01](../audit/UI-01-P05-2-B2-4-C3-CERTIFICAZIONE.md), release 8e78c8a83eeb91841551a19a553d7c4b4e4f2ae3; R08 chiusa nel perimetro; R09 PASS da consolidare con B2.4-D GATE-01 autorizzato. B3 misure, C UI, D/L4 full complessivo restano successivi.

## Chiusura P05.2-B2 — 8 dicembre 2026
[Certificazione B2](../audit/UI-01-P05-2-B2-CERTIFICAZIONE-FINALE.md), [GATE-01](../audit/UI-01-P05-2-B2-4-D-CERTIFICAZIONE.md), R01–R09 chiuse, promozione autorizzata. B3 avvio progettuale protocollo Q05.1-B; P052-09 misure, P052-06 interfaccia e P052-10 L4 full restano aperti.

## Aggiornamento B3.1 — 9 dicembre 2026
[Certificazione BASELINE-01 FIX-01](../audit/UI-01-P05-2-B3-1-CERTIFICAZIONE.md), M01 206/206, regressione 428/428. Promozione autorizzata, B3.2-A–E approvata; avvio A soltanto. P052-09 resta aperto, C/D non anticipati.
