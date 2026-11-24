# RICERCA-01 — Candidata feedback alimentare (5 novembre 2026)

Base verificata: `7da45c4442b413b962535040b60fc171aec42ece`.
Ramo: `candidate/ricerca01-feedback-conservazione-20261105`. Non incorporata in main.

## Modifiche ai sorgenti
- `058-technologyattemptengine.jsfrag`: le sette categorie sono provabili con ciascuno degli otto metodi; anche lotti di bassa qualità possono essere sperimentati, ma un campione già molto alterato restituisce un esito scarso. Nessun costo artificiale nuovo. La matrice considera profilo ambientale e categoria, congelati al momento dell'avvio. I metodi di asciugatura in clima freddo non danno esito utile. Affumicatura con carne/pesce può rimanere possibile anche al freddo, perché il calore proviene dal focolare.
- `015-part.jsfrag`: i tre consolidamenti passano a `delivery=discovery`, con scelte vuote; gli esiti parziali e scarsi portano indizi contestuali. Gli ID non sono cambiati.
- `163-eventlab.jsfrag`: interpola gli indizi del tentativo realmente completato in entrambe le vie di presentazione dell'evento.

## Controlli realmente eseguiti
- Lettura e confronto dei sorgenti sul ramo, verifica delle definizioni dichiarative e dei renderers.
- Esecuzione isolata del metodo reale `outcomeFor` e di `candidateCategories`: 8 metodi × 7 categorie × 4 ambienti = 224 combinazioni, 59 utili / 92 parziali / 73 scarse. Tutti i risultati nel dominio atteso; nessuna categoria esclusa da alcun metodo.
- Verifica che in `cold` i quattro metodi `sun`, `sun-thin`, `air`, `air-raised` non diano esiti utili.
- Verifica dichiarativa dei tre eventi di scoperta; il frammento `atlasData` mantiene 12 eventi, non coincide da solo con il catalogo canonico complessivo da 91.

## NON certificato / blocchi
- Non è stato possibile scaricare e ricompilare integralmente i 282 frammenti in questa sessione: il connettore limita le operazioni aggregate e l'ambiente container non riesce a clonare il repository privato.
- Nessun HTML nuovo è stato generato. I campi `release_sha256`, `release_bytes` e il percorso `output` del manifest Fase5 restano quelli preesistenti; non rappresentano queste modifiche.
- Non sono stati eseguiti build.py, Chromium, simulazioni di 2 prove utili per ramo, trigger delle tre scoperte, verifica ledger, salvataggi o regressioni dell'intero catalogo.
- Non dichiarare questa candidata definitiva né integrare in main prima della build e del collaudo.

## Collaudo necessario
1. Compilare dai 282 frammenti con `python3 ModularizzazioneFase5/tools/build.py` dopo aver predisposto un nuovo output candidato, aggiornando hash/byte del nuovo artefatto.
2. Eseguire `test_integrita.py`, pipeline, contratti, suite Chromium e test per i tre rami; verificare l'acquisizione reale nel dispatcher senza duplicazioni.
3. Testare riattivazione dei tentativi dopo prima e seconda scoperta, senza esaurimento prematuro dell'evento iniziale.
4. Provare ogni categoria/metodo in clima freddo, mite, umido e asciutto; verificare riserve di campioni, costi e qualità del feedback.
5. Non è richiesto il recupero dei vecchi salvataggi per questo intervento.


## Completamento locale

Build e collaudo successivi sono registrati in [COLLAUDO_RICERCA_01_FEEDBACK_2026-11-05.md](COLLAUDO_RICERCA_01_FEEDBACK_2026-11-05.md). Il manifest Fase 5 identifica ora un nuovo HTML candidato compilato dai 282 frammenti.
