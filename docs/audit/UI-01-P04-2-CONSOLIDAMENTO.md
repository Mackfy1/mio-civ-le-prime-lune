# UI-01 P04.2 — Consolidamento e gate tecnico

3 dicembre 2026 · **P04.2 conclusa e certificata nel perimetro candidato.** Ramo esclusivo `candidate/ui-01`. P04 nel suo complesso non certificata; P04.3–P04.6 ancora da eseguire.

## Identità della candidata e delle evidenze

- Base progettuale P04.1: `cde9f70a1324b4e5d4b841c21364797684456d4a`. Candidata approvata graficamente GUI-ICONS-01, pubblicata da Codex con 26 file in `07f5b7d67bcb23d5773d704c890d8e3f741c688c`. Accettazione dell'utente registrata nel [rapporto GUI-ICONS-01](../collaudi/UI-01-P04-2-GUI-ICONS-01.md), non attestazione individuale di tutti gli scenari.
- FIX-01 certificata: `f0ce9e69fff3ec25428837aac78a3c6ce93e02e4`. Quattro soli file rispetto alla candidata approvata: CSS, manifest Fase 5, nuovo HTML e [rapporto FIX-01](../collaudi/UI-01-P04-2-FIX-01.md). Il precedente gate cumulativo 47112611878 si era fermato in P01.5C sullo scorrimento DEV; FIX-01 esclude DEV dalle regole GUI-COMPACT-01, senza modifiche ai test o ai motori. Grafica ordinaria approvata preservata.
- [HTML candidato esatto](https://github.com/Mackfy1/mio-civ-le-prime-lune/raw/f0ce9e69fff3ec25428837aac78a3c6ce93e02e4/ModularizzazioneFase5/dist/MioCiv_UI01_P04_2_GUI_ICONS_01_FIX_01_CANDIDATO.html), 3.837.100 byte, SHA-256 `bd5001e30f44209738542d5cce40b544f0d3f1990754b65d95631aaa7cc96d8e`, 285 frammenti. Manifest Fase 5 blob `734a0d8733ef31a8ac3e8a7ac5775da9b54ada26`; manifest ufficiale blob `e1dda008b1a9dc54a68d5552a1a91b1be96f77de`. La dicitura storica di gate pendenti nel manifest Fase 5 è superata da questo rapporto; il manifest è mantenuto identico per conservare le evidenze del commit certificato.

## Gate remoti verificati

| Suite | Run / job | Esito |
|---|---|---|
| Cumulativa UI-01 | [47117747919](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117747919) / 144293218115 | SUCCESS, tutti gli step pertinenti P01–P04.2 completati |
| Regressione canonica L4 | [47117748152](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47117748152) / 144293220010 | SUCCESS, 39/39, 1010,777 s netti |

Log e stati verificati direttamente su GitHub sul medesimo commit FIX-01. Registro TEST-01, integrità e riproducibilità, contratti, P01.2–P01.5C, P02.2–P02.5 incluso PERF-01, P03.2A–P03.4 e P04.2 PASS. P01.5C 127/127, intestazione e chiusura DEV ferme alle tre risoluzioni previste; P04.2 17/17 gruppi VM, 13/13 controlli Chromium, nessun errore pagina in P04.2. L4 TEST01_FINAL complete_pass=true, count=39; profilo full, effective_browser=true, adaptive_exclusion_authorized=false. Cronologia sintetica 631,102 s su limite invariato 900 s, margine 268,898 s; PERF-02 resta separato. Catalogo 99 eventi. Nessuna nuova esecuzione richiesta per il consolidamento puramente documentale.

## Riconciliazione circoscritta

| Perimetro | Evidenza | Esito |
|---|---|---|
| UX.1 | Panoramica globale/regionale, censimento residenti e viaggiatori, accessi canonici, difficoltà locali e confronto territori | Accettazione grafica e P04.2 VM/browser PASS |
| UX.2 | Bisogni per macro-gruppi, alimentazione, ripari, indumenti, riscaldamento e cure pertinenti; valori osservati e attuali distinti, zero/missing, scelta razioni distinta dalla carenza | P04.2 VM/browser, contratti osservativi e grafica approvata |
| P04-A01 lato P04.2 | Router P01.4 e collaudi cumulativi, collegamento infrastrutture, ritorno con dettaglio e ambito, pausa e purezza | PASS nel perimetro testato; raccordi futuri da completare |
| P04-A02 lato P04.2 | Fixture di due campi, carenza locale, dati parziali e alba iniziale; categorie pertinenti; esclusione delle scorte disabitate dalla nuova vista anche tecnica | PASS nel perimetro testato; audit trasversale e rioccupazione nelle viste risorse da completare in P04.5 |
| P04-A16 lato P04.2 | Consultazione live/raw/RNG invariata, differenziale esatto dei produttori regionali per tre albe rispetto a P03, SAVE-01 e retention 360 nei gate | PASS nel perimetro testato |
| Standard grafici e DEV | FINAL-POLISH-01/02, GUI-COMPACT-01, GUI-ICONS-01 accettate; FIX-01 circoscritta a DEV; P01.5C 127 PASS, P04.2 smoke 13 PASS | Accettato e gate PASS; scenari manuali individuali non attestati restano tali |

## Decisioni permanenti e prossimo perimetro

Riutilizzare ManagementIcons (14 pittogrammi SVG locali, monocromatici oro antico, affiancati a etichette leggibili) e GUI-COMPACT-01: intestazione compatta con contenuto scorrevole separato, uso dello spazio orizzontale, indicatori principali chiari, macro-gruppi distinguibili, testi naturali e non ridondanti, approfondimenti quando necessari. Conservare router canonico, contesto, focus e scroll. Il menu DEV mantiene il layout specifico certificato; decisioni e resoconti narrativi non assoggettati alla compressione gestionale.

Prossimo intervento P04.3: UX.3 Alimentazione, UX.4 Salute, UX.5 Protezione e ripari e R2 (zero/missing nella preesistente protezione Artigianato), secondo la [specifica attuativa](../specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md). R1, filtro scorte trasversale e completamento risorse in P04.5; UX.6–9 in P04.4; riconciliazione integrale P04-A01–17, manuale pertinente e gate finali in P04.6. STOCCAGGIO-01, PERF-02, P05/P06 separati, non avviati da questo consolidamento. Nessuna nuova formula o meccanica autorizzata.

Consolidamento di soli Markdown: nessun sorgente, HTML, manifest, registro TEST-01, workflow o test modificato; riuso dei risultati del commit certificato, non attribuzione di nuovi test al commit documentale. Rapporto in docs/audit per non attivare inutilmente la cumulativa che osserva docs/collaudi; nessuna modifica alle condizioni dei workflow. Main invariato a `7bd8abf65f88648c9b97aefebe170268668eb05d`, nessun merge.
