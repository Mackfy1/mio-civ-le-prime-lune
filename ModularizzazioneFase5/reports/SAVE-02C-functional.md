# SAVE-02C — verifiche funzionali residue

Baseline: `1bdf8f4820c11707b2c31bde60343605e9ee06a5`. Stato: avviato, nessuna correzione runtime ancora applicata.

| ID | Evidenza statica | Verifica prevista |
|---|---|---|
| A06 | syncFromEditorFlow usa applyAsync nel percorso automatico; API sync ancora esposte | Import Atlante, sincronizzazione ordinaria, rifiuto sync a catalogo modificato, commit e rilettura autorevole |
| A07 | PersistenceFlow pubblica S a ogni commit riuscito; rendering può inizializzare campi | Confronto integrale RAM/IDB su 12 comandi già testati, successo/ritardo/errore/retry; esame successivo dei comandi multi-commit |
| A09 | normalizeSave accede a extraction prima della guardia; loadAsync e importGame validano prima | Input null, array, primitivi, versione e territorio errati attraverso importGame; nessuna modifica o revisione |

Primo lotto: estensione della matrice SAVE-02A tramite confronto integrale dello stato serializzato e ingressi invalidi del Gioco e del backup. Differenze non ignorate: classificare eventuali campi derivati prima di correggere. I percorsi multi-commit e la copertura universale dei chiamanti non sono ancora attestati. Nessun aggiornamento del bilanciamento, nessuna modifica preventiva al gioco. Non consolidare prima di SAVE-02D/E.

## Primo lotto validato

[Workflow 45832318092 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45832318092), commit `4111c2ed42850ae8c3f48c02a30a2f5200d3f1da`: 36 sessioni integrali, 12 retry, 7 input invalidi. L'inizializzazione tardiva durante le viste è stata rilevata in tutte le fixture sintetiche e separata dal punto di partenza dei comandi; non è stata ignorata. A07 validato limitatamente ai 12 comandi; A09 nei sette casi. A10: mutazioni di consultazione da classificare su mondo ordinario; A11: checkpoint integrali nelle transazioni concatenate. A06: inventario chiamanti canonici, distinzione tra wrapper storici e ingressi operativi. Nessuna correzione runtime prima delle evidenze.

## Secondo lotto validato e A10

[Workflow 45833422826 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45833422826): 7/7 job. 123 controlli SAVE-01C.2.3a/b/c, cinque checkpoint integrali senza divergenze. A06: cinque riferimenti diretti rilevati, quattro asincroni e una alternativa sync esplicita; nessun difetto nei chiamanti diretti, non prova esaustiva di alias indiretti. A11: validato nei casi multi-commit esaminati. A10: confermata creazione di registri tecnologici vuoti durante rendering ordinario e consultazione, nessuna acquisizione o consumo. Correzione candidata: TechnologyEngine.read e progressive.read, SaltEvaporationEngine.read; letture/diagnostica senza ensure, scritture esplicite invariate. Test stretti su registri mancanti/esistenti, viste normali, fixture a confronto integrale senza commit compensativo. Resta da validare la modifica e rigenerare manifest/dist canonici prima di SAVE-02D. Nessun cambio a catalogo, costi, probabilità o progressione deliberata.

## Chiusura SAVE-02C

Candidata funzionale validata: `2aa0aefe64e0807d58c02b00210ba777b6af2a53`. Manifest e HTML consolidati in `698ca72d29da3545dc360450061bbd16ea58ebd1` (solo due file aggiornati dal workflow). SHA-256 release: `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`; 3530729 byte, 282 parti canoniche.

- [Funzionali 8/8 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45834829695).
- [Regressioni residuali PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45834829529).
- [Transazioni PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45834829722).
- [Compilazione PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45834829846).
- [Consolidamento PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/45835204490).

A10 chiusa nei percorsi esaminati: rendering iniziale e doppia apertura dei tre pannelli senza mutazioni RAM né scritture IDB; letture di registri assenti e popolati, scritture esplicite e matrice transazionale superate. A06: nessun difetto nei cinque chiamanti diretti, non prova universale degli indiretti; A07/A09/A11 validati nei casi documentati. Nessun P0 accertato. SAVE-02C chiusa entro questo perimetro, non certificazione assoluta di assenza di bug. SAVE-02D avviata sul ramo candidato; main invariato.
