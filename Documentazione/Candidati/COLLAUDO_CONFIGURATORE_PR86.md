# PR #86 — Verifica finale del configuratore sviluppatore

Base revisionata: c20b6f5f22c64606d3c5f82b844131477006f6aa. La release STEP12 ufficiale e il catalogo canonico dei 91 eventi restano invariati.

- 188-metricsengine.jsfrag: il draft ordinario parte dalle abilità iniziali del motore e senza tecnologie selezionate. Il piano alimentare è condiviso da nuova partita e applicazione al campo corrente. Quest’ultima richiede conferma, aggiorna scorte, legname e materiali comuni, conserva la quota animale, il mondo e la popolazione, e salva tramite il percorso esistente.
- Il totale base scala proporzionalmente i lotti. Le quantità per categoria prevalgono sul risultato della scala, zero elimina la categoria. Le categorie nuove usano FoodLotEngine.add. Il motore sincronizza totali e composizione, conserva metadati e limita la riserva alla quantità residua. La schermata mostra base, override e totale sul campo attuale. In un mondo nuovo la composizione ordinaria dipende dal generatore. Le sementi DEV si aggiungono dopo il piano.
- Manifest Fase 5 e dist/MioCiv_Fase5_CONFIGURATORE_DEV_A_CANDIDATO.html aggiornati. SHA-256 61f7b8e7a6e91910320d40dca33d9127317293ce9bbd734048ad9fbac5b93cc3.

## Collaudo

Build, integrità, pipeline con mutazione, contratti, integrazione (27 asserzioni) e Chromium (18/18) superati. Prova mirata Chromium: selezione Scarse/Abbondanti/Normali, export JSON e reimportazione con confronto dell’intero draft, rifiuto di schema errato, salvataggio, chiave estranea e popolazione fuori limite. Stato della partita identico prima e dopo l’importazione del profilo. Conferma/Modifica preserva il draft e la seconda conferma avvia il generatore Excel con la popolazione aggiornata a 39. Verificato anche Ripristina valori ordinari.

Fixture alimentare controllata con tre lotti: aumento da 10 a 20, riduzione da 10 a 3, azzeramento, aggiunta di 7 in categoria assente, override simultanei e controllo senza override. Applicazione reale alla partita corrente e ricaricamento: 30 alimenti da piano più 8 sementi, legname 11, materiali comuni 5. Verificati conservazione, qualità, danno, specie, data, vitalità e riserva ridotta da 8 a 3. Nessun errore JS. Il totale esatto di un nuovo mondo prima della sua generazione resta fuori dall’anteprima. Nessun collaudo naturale lungo, collegamento Atlante o attivazione automatica in questa fase.

## Correzione finale — applicazione selettiva

La partita corrente riceve soltanto i valori diversi dal draft iniziale. La selezione di un profilo risorse rende esplicite tutte le sue quantità e l'importazione di un profilo rende espliciti i suoi campi supportati. Il ripristino dei valori ordinari azzera il confronto. Un override alimentare senza cambio del totale parte dai lotti correnti. Se non cambia alcun campo alimentare, i lotti non vengono riscritti. Le aggiunte di sementi richiedono una quantità esplicita.

Tre prove Chromium indipendenti hanno modificato soltanto legname, una competenza o una tecnologia. In ogni prova, confronto prima e dopo l'applicazione e dopo il ricaricamento di competenze, tecnologie verificate, scorte, lotti con sementi e riserva, popolazione, seme e modalità mondo. Tutte superate. Nuova partita dal configuratore senza modifiche: valori ordinari e nessuna eredità delle tecnologie del test. Build, integrità, pipeline locale, contratti, 27 asserzioni d'integrazione e 18/18 controlli browser superati.

HTML candidato aggiornato: SHA-256 73f8afb04a9452e58212aae5cc4a0d88a66b79e37df920f24e17bd05e9d4f313.

## Rifinitura grafica

Griglie responsive per scorte, categorie, abilità e tecnologie. Le specie botaniche raggruppano conoscenze e sementi. Tutte le sezioni restano espandibili. Etichette italiane per le categorie, istruzioni per vuoto/zero/valore positivo e strumenti JSON raggruppati. CSS limitato al configuratore, diagnostica invariata.

Chromium a 1440, 768 e 390 px: griglie rispettivamente a 2–3, 2 e 1 colonna. Righe interattive di almeno 44 px, zero controlli tagliati al bordo e nessuno scroll orizzontale del configuratore. Ricerca, lettura ed esportazione JSON della diagnostica verificate alle tre larghezze. Passano build, integrità, pipeline, contratti, 27 asserzioni di integrazione, 18/18 controlli Chromium e la prova mirata con profilo JSON, conferma/modifica, applicazione alla partita corrente e nuova partita personalizzata.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_Fase5_CONFIGURATORE_DEV_A_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_Fase5_CONFIGURATORE_DEV_A_CANDIDATO.html)
