# SAVE-02A — Registro iniziale, non conclusivo

Baseline: `58effe5dcb3e38f1caba027db350a947ebdcbbe0`. Workflow Fase 5 e mirato positivi sul baseline.
Nessuna modifica a gioco, Atlante, catalogo, manifest o test esistenti.
L'inventario statico separato è un ausilio: le corrispondenze lessicali non dimostrano raggiungibilità né correttezza transazionale.

## Copertura

1155 file tracciati, 49 directory (1204 voci dell'albero), 47 workflow, 282 parti del manifest e 8 sorgenti incorporati.
51 test Python/CJS in ModularizzazioneFase5/tools: 34 menzionati nei due workflow principali, 17 non menzionati.
24 test della modularizzazione precedente e 2 del Laboratorio Ricerca da classificare separatamente.
L'elenco completo delle menzioni per tutti i workflow viene prodotto dallo scanner.

## Registro
| ID | Priorità | Evidenza | Stato | Proposta |
|---|---|---|---|---|
| A01 | P2 | test_direttive_ereditarieta.py:56; test_fibre_iniziali.py:24; test_interfaccia_politiche.py:116; test_ui_direttive_rifiniture.py:37; test_ui_ricerca02.py:55 leggono la chiave legacy | Accertato | Lettura autorevole async e verifica del risultato del commit |
| A02 | P1 | 17/51 test non menzionati nei due workflow principali | Accertato come lacuna di inventario, non di copertura funzionale | Dimostrare equivalenze o includere in suite straordinaria |
| A03 | P2 | test_interfaccia_politiche.py verifica 91 eventi invece di 99 | Accertato | Verifica contro manifest canonico |
| A04 | P2 | test_direttive_ereditarieta.py, test_ui_direttive_rifiniture.py, test_ui_ricerca02.py: dispatchEvent seguito da asserzioni immediate; test_interfaccia_politiche.py: click seguiti da letture | Accertato come rischio nei test | Attesa coordinatore, riferimenti riacquisiti |
| A05 | P2 | src/05-script.htmlpart: readRaw() restituisce lastGood/originalRaw con authority attiva; test SAVE e operation_gate usano cache | Accertato come distinzione semantica | Conservare controlli cache e aggiungere lettura fisica dove richiesta |
| A06 | P1 potenziale | 196-mio_civ_save_before_restore.jsfrag: apply, flushSnapshot, tick e controparti async | Da verificare raggiungibilità | Inventario dei chiamanti, mantenere solo percorsi sync intenzionali |
| A07 | P1 potenziale | 163-eventlab.jsfrag: PersistenceFlow pubblica nuovo S dopo commit; riferimenti regionali possono diventare obsoleti | Da verificare per chiamante | Riacquisire riferimenti dopo await, test di fallimento/rollback |
| A08 | P1 potenziale | 189-eventactivationinspectorfix4.jsfrag: import legacy EventLab/UnifiedEvents/NativeSlots/NativeNarratives | Da verificare visibilità e intenzione | Escludere percorsi disabilitati intenzionalmente o migrare quelli raggiungibili |
| A09 | P2 potenziale | normalizeSave accede a o.extraction prima della guardia null | Da verificare input validati | Controllare precondizioni prima di cambiare il codice |

## Esclusioni intenzionali
localStorage della libreria Atlante, preferenze UI, ricevute/guardie di migrazione e ripristino, fixture legacy e test che verificano assenza di doppie scritture non sono automaticamente difetti.
UnifiedEvents.toggle/install ed EventLab.install sono esplicitamente disabilitati: non costituiscono un bug di persistenza senza prova di un percorso UI attivo.
Funzioni sincrone di sandbox/fixture non sono automaticamente obsolete.

## Criteri di chiusura
1. Inventario automatico completo senza errori e classificazione dei candidati.
2. Verifica della raggiungibilità dei gestori UI e dei chiamanti sync.
3. Verifica delle transazioni e riferimenti dopo commit, rollback e retry.
4. Matrice test: applicabile, sostituito con evidenza, storico, obsoleto, non verificato.
5. Registro definitivo con priorità, causa e soluzione. Nessuna correzione durante SAVE-02A.

Stato: aperto. Nessun P0 accertato; assenza di P0 non dimostrata.
