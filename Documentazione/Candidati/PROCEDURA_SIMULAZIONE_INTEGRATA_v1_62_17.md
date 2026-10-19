# Mio Civ — procedura simulazione integrata automatica (candidata)

**Data:** 19 ottobre 2026. **Ambito:** soltanto il Gioco candidato v1.62.17 e il catalogo dimostrativo Atlante v5.5; versioni ufficiali inalterate.

## Avvio da GitHub (nessun software da installare sul PC)
1. Aprire [Actions — Simulazione integrata Mio Civ candidato](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/workflows/simulazione-integrata-mio-civ.yml).
2. Selezionare **Run workflow** sul ramo `main`.
3. Impostare **albe** su `30` (rapida), `100` (standard) o `360` (estesa); selezionare **mondo** `excel` o `procedurale`.
4. Avviare. Il workflow usa Chromium headless, un'origine HTTP locale privata del runner e i veri moduli dell'HTML candidato.
5. Aprire l'esecuzione per vedere i log; nella sezione **Artifacts** scaricare `mio-civ-simulazione-integrata-<ID>`.
6. Aprire `rapporto.json` per leggere esito, errori, avvisi, cronologia albe, decisioni automatiche e copertura. `salvataggio-finale.json` contiene la partita; `errore.png` appare soltanto in caso di fallimento.

**Primo avvio consigliato:** 30 albe, scenario Excel. Se verde e con copertura soddisfacente, provare 100 albe e poi 360; infine almeno 30 albe con mondo procedurale.

## Comportamento dei test
- Partita **isolata**, creata ex novo con seed fisso; nessun accesso a partite personali o salvataggi esistenti.
- Importa attraverso il contratto del Gioco il catalogo dimostrativo v5.5; abilita i nuovi eventi una sola volta. La prima scelta disponibile è risolta con l'opzione di indice 0 e annotata nel rapporto: **è una policy automatica di test, non una raccomandazione narrativa.**
- Ogni alba avanza tramite la logica effettiva `advance(1)`; le prime tre interazioni col tempo esercitano anche il pulsante reale. Decisioni e resoconti bloccanti passano attraverso i relativi comandi della UI.
- Valida per ogni alba: coerenza fra abitanti, fasce d'età e sesso; scorte non negative e riserve non superiori al totale; consumo non oltre la razione prevista; distribuzione pari al consumo registrato; non negatività di lavoro, fauna e debito nutrizionale; attività totalmente vietate non eseguite; morale valido; assenza di duplicazione delle cronache automatiche nel feed corrente.
- Tenta di avviare una vera spedizione disponibile, seguendo preparazione e partenza; controlla poi avanzamento/rientro attraverso i registri e i rapporti.
- Ricarica la pagina in checkpoint diversi: confronta alba, popolazione, scorte e ledger, per individuare problemi di persistenza.
- Se una regressione viene rilevata, il workflow fallisce e lascia il rapporto con l'alba dell'errore.

## Copertura che non si può fingere
- Il ramo predatori è **condizionale**: se nessun incidente avviene nella partita simulata, il rapporto contiene un avviso e non dichiara testato quel tipo di decisione.
- Anche le spedizioni possono risultare impossibili nello stato reale scelto: il rapporto indica `not_possible_in_current_state`, non una falsa conferma di successo. Per una prova esaustiva occorrerà una fixture che assicuri condizioni legittime di avvio.
- Un test che finisce senza errori non prova l'equilibrio del gioco, la qualità dell'esperienza o l'esattezza di qualsiasi parametro numerico; gli invarianti controllano errori strutturali, non ogni scelta di design.
- Non vengono coperti qui la migrazione da tutti i vecchi salvataggi personali, le combinazioni di ogni scelta e la regressione grafica approfondita.
- L'introduzione del workflow sul ramo `main` **non prova di per sé** che un runner GitHub lo abbia concluso: verificare la schermata Actions. Non chiamare «superata» la simulazione finché il suo log non conferma PASS.

## File e rollback
- Script: `Test/Candidati/SIMULAZIONE_INTEGRATA_v1_62_17.cjs`.
- Workflow: `.github/workflows/simulazione-integrata-mio-civ.yml`.
- Suite di unità complementare: `Test/Candidati/REGRESSIONE_GIOCO_v1_62_17.cjs`.

Il test usa dipendenze esterne **soltanto nel runner** (Playwright / Chromium). Non aggiunge librerie al Gioco standalone e non altera `STATO_PROGETTO.md`, `MANIFEST.json`, gli HTML ufficiali né le candidate già pubblicate. Per rollback disabilitare/eliminare soltanto workflow e script di test.
