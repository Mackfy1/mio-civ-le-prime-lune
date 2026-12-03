# UI-01 P04.4 — Consolidamento e gate tecnico

3 dicembre 2026 · **P04.4 conclusa e certificata nel perimetro candidato.** Ramo esclusivo `candidate/ui-01`. P04 nel complesso non ancora certificata; P04.5 e P04.6 non avviate.

## Identità, approvazione e artefatto

- Base P04.3 consolidata `f875bdff6d236780db6073578975e50f6dada8ce`; P04.4 iniziale `740a2ff26b3451539ed9d707e6b179ec8744da24` ([rapporto](../collaudi/UI-01-P04-4.md)).
- FINAL-POLISH-01 `9c26bd6d266fb999e42991c3dd208e20e6382b29`: [24 rifiniture](../collaudi/UI-01-P04-4-FINAL-POLISH-01.md), DE.01–04, MO.01–05, AB.01–05, CL.01–08, NA.01–02. Approvazione definitiva del giocatore delle quattro schermate e della navigazione comune dopo revisione delle immagini. Nessuna ulteriore rifinitura richiesta. Accettazione visiva nel perimetro mostrato, non attestazione manuale di ogni stato, interazione o viewport.
- Commit di certificazione `7267394356108b9c5e2c1c6f17c1791a3c0c18f2`: rispetto al runtime approvato solo STATO_PROGETTO, rapporto FINAL-POLISH-01 e campo release_status del manifest Fase 5. HTML, sorgenti, registro TEST-01, test e workflow identici.
- [HTML approvato](https://github.com/Mackfy1/mio-civ-le-prime-lune/raw/9c26bd6d266fb999e42991c3dd208e20e6382b29/ModularizzazioneFase5/dist/MioCiv_UI01_P04_4_FINAL_POLISH_01_CANDIDATO.html), 3.876.913 byte, 285 parti, SHA-256 `34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5`, confermato dalle build strict remote. Manifest Fase 5 blob `28c6939abd9f225d97ac674cf80885d9d83e6b3a`, manifest ufficiale blob `e1dda008b1a9dc54a68d5552a1a91b1be96f77de`. La dicitura pendente nel manifest Fase 5 del commit certificato è superata da questo rapporto; mantenere il manifest identico per non attivare nuovi gate ridondanti.

## Gate remoti verificati

| Suite | Run / job | Esito |
|---|---|---|
| Cumulativa UI-01 | [47171173361](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173361) / 144484631776 | SUCCESS |
| Regressione canonica L4 | [47171173314](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47171173314) / 144484632267 | SUCCESS, 39/39, 1001,677 s netti |

Log e stati verificati direttamente sullo stesso commit. Registro TEST-01, build strict, integrità, contratti, P01–P03, PERF-01, P04.2–4 PASS. Le denominazioni P04.2 degli step includono i test estesi: P04_2_VM_PASS 17, P04_3_VM_PASS 26, P04_3_POLISH_VM_PASS 11, P04_3_POLISH02_VM_PASS 10, P04_4_VM_PASS 34, P04_4_POLISH01_VM_PASS 18 (totale 116/116). P04_2_SMOKE_PASS 92 (77 precedenti + 15 FINAL-POLISH-01), zero errori pagina nei controlli P04. Differenziale completo live/raw/RNG contro P04.3 certificata su tre albe autentiche per versione, reload IndexedDB, chiusura e riapertura PASS nel perimetro provato. L4 TEST01_FINAL complete_pass=true, count=39; profilo full, effective_browser=true, adaptive_exclusion_authorized=false, Full reference unchanged. Nessuna nuova esecuzione per il consolidamento puramente documentale.

## Riconciliazione del perimetro

| Criterio | Evidenza e risultato |
|---|---|
| UX.6 / P04-A06 | Censimento corrente, residenti e viaggiatori senza doppio conto; piramide per donne/uomini e sei fasce, totali osservati, note di copertura solo quando necessarie; nascite e decessi da fatti registrati, saldo naturale distinto, movimenti/passaggi e variazioni da decisioni separati. Storico su richiesta, fino a 360 albe, lacune non interpolate. PASS nel perimetro testato. |
| UX.7 / P04-A07 | Stato globale canonico attuale distinto dai trend regionali dell’ultima alba, fattori favorevoli/sfavorevoli osservati e link contestuali. Nessun trend globale o descrittore locale inventato; numeri ed effetti dettagliati soltanto tecnici. PASS nel perimetro testato. |
| UX.8 / P04-A08 | Nove chiavi canoniche secondo conoscenza, applicazioni note e inattive, Manualità unica, esperienza locale distinta da conoscenze condivise; griglia responsiva, icone condivise, approfondimenti indipendenti. Nessuna soglia/percentuale o livello qualitativo inventato; numeri tecnici indipendenti da DEV. PASS nel perimetro testato. |
| UX.9 / P04-A09 lato P04.4 | Abitanti distinti dalle unità di lavoro, potenziale e capacità fisica oggi dai motori su copia; privazioni/ferite attestate; assenza di limitazioni soltanto con diagnostica completa, non da uguaglianza arrotondata. Capacità operativa dell’ultima alba separata, morale numerico tecnico. Collegamenti a WorkDashboard e direttive, nessuna duplicazione del lavoro operativo. PASS nel perimetro; previsto/svolto/non usato/interrotto resta P04.5. |
| P04-A01 e A02 lato P04.4 | Nuove rotte gestionali e accessi equivalenti popolazione/morale, territorio, Indietro, dettagli, collegamenti operativi, stato/trend territoriali, dati mancanti e conoscenze. PASS nei controlli pertinenti; integrazione globale in P04.6. |
| P04-A16 lato P04.4 | Purezza live/raw/RNG, lettori e copie senza nuovo registro, differenziale contro P04.3, reload e riapertura, regressioni precedenti e SAVE-01 ripetute; retention 360. PASS nel perimetro testato. |
| GUI-COMPACT-01 / GUI-ICONS-01 / UX-01 / NUM-01 | 24 rifiniture approvate; etichette di navigazione abbreviate, titoli completi, griglia abilità a tre/due colonne verificata, link e sezioni morale affiancati, indicatori coerenti, unità e fasi esplicite. Layout DEV e motori preservati. |

## Limiti informativi e osservazioni future

- Nascite, decessi e spostamenti non registrati non sono convertiti in zero: il collaudo visivo mostrava dati mancanti, non assenza accertata di eventi. Nessuna ricostruzione dalla differenza di popolazione.
- Non esistono descrittori qualitativi canonici del livello delle abilità né descrittori locali autorizzati del morale. Eventuale rappresentazione narrativa del progresso delle abilità è un tema futuro da progettare e approvare separatamente; non autorizza nuovi livelli, soglie, indici o modifiche ai motori. Il trend globale resta non inventato; il fattore numerico del morale sul lavoro rimane tecnico.
- PERF-02: cronologia sintetica DEV PASS 623,516 s su 900 s, margine 276,484 s. Confronto: P04.2 631,102 s, P04.3 892,397 s (margine 7,603 s). L4 netta: P04.2 1010,777 s, P04.3 1425,240 s, P04.4 1001,677 s. Il risultato attuale riduce il rischio osservato in questa esecuzione, ma non dimostra causalità o miglioramento strutturale rispetto ai runner precedenti. PERF-02 rimane aperta e separata; niente aumento timeout o ripetizione del gate superato.

## Prossimo perimetro e conservazione

P04.5: UX.10 Panoramica delle risorse e attività, UX.11 Scorte alimentari, UX.12 Scorte materiali, UX.13 Il lavoro del campo, UX.14 Produzione e lavorazioni, UX.15 Spedizioni e logistica, R1 e filtro trasversale scorte secondo [specifica attuativa](../specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md). P04-A10–15, parte restante A09 e parti pertinenti A01/A02/A16. Audit dei percorsi effettivi prima del codice: ogni vista del giocatore, anche tecnica, header, confronto, grafico, tooltip e percorso legacy deve escludere ogni risorsa dei territori disabitati, senza renderne deducibili le quantità. Conservare stato interno e scorte recuperabili alla rioccupazione. Risorse naturali territoriali, scorte possedute nei campi abitati e carichi effettivamente in viaggio rimangono distinti. UX.11 rappresenta la protezione effettiva delle scorte, non un nuovo limite di accumulo; STOCCAGGIO-01 resta separato. R1 modifica solo la dicitura delle priorità dei tipi costruttivi. P04.6 riconcilia tutti i criteri P04-A01–17, incluso il filtro trasversale; nessuna certificazione complessiva P04 anticipata. PERF-02, P05/P06 separati.

Consolidamento di soli Markdown: nessuna modifica a sorgenti, HTML, manifest, registro TEST-01, workflow o test; riuso dei gate del commit certificato. Rapporto in docs/audit come per P04.2–3, per evitare esecuzioni ridondanti. Main invariato a `7bd8abf65f88648c9b97aefebe170268668eb05d`, nessun merge.
