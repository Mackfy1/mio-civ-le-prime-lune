# SAVE-02C — verifiche funzionali residue

Baseline: `1bdf8f4820c11707b2c31bde60343605e9ee06a5`. Stato: avviato, nessuna correzione runtime ancora applicata.

| ID | Evidenza statica | Verifica prevista |
|---|---|---|
| A06 | syncFromEditorFlow usa applyAsync nel percorso automatico; API sync ancora esposte | Import Atlante, sincronizzazione ordinaria, rifiuto sync a catalogo modificato, commit e rilettura autorevole |
| A07 | PersistenceFlow pubblica S a ogni commit riuscito; rendering può inizializzare campi | Confronto integrale RAM/IDB su 12 comandi già testati, successo/ritardo/errore/retry; esame successivo dei comandi multi-commit |
| A09 | normalizeSave accede a extraction prima della guardia; loadAsync e importGame validano prima | Input null, array, primitivi, versione e territorio errati attraverso importGame; nessuna modifica o revisione |

Primo lotto: estensione della matrice SAVE-02A tramite confronto integrale dello stato serializzato e ingressi invalidi del Gioco e del backup. Differenze non ignorate: classificare eventuali campi derivati prima di correggere. I percorsi multi-commit e la copertura universale dei chiamanti non sono ancora attestati. Nessun aggiornamento del bilanciamento, nessuna modifica preventiva al gioco. Non consolidare prima di SAVE-02D/E.
