# P05.2-B2.4-C — RESTORE-01 / C1 SINGLE-IMPORT
8 dicembre 2026. Avvio autorizzato dopo TRANSACTION-01 certificata 4edba8799640ffd0bc6eb41b04e45930c958a5c4. D06 definitivo, R01/R02/R03 chiuse nei rispettivi perimetri. Nessuna modifica runtime, schema, HTML, manifest, workflow o SAVE-01. Gate esistente, marker dedicato; 64 B2.3 + 13 diagnostic01 + 30 diagnostic02 conservati.
 
## Audit dei percorsi
189:641–667 GameInitialization.importGame controlla autorizzazione della partita corrente e schema prima della conferma sintetica; normalizeSave su clone, context isolato per eventuale attivazione, MetricsEngine.capture, nuova validazione, persist con publish dopo successo. 054a:14–20 migrate preserva storia valida e invalida continuità in DEV/sintetico; store.prepareCandidate origini passive senza batch. 05-script checkGame valida sezione narrativa opzionale prima di modificare authority. 189:594 persist chiama commitAsync, retry pubblica candidata preparata. Non presupporre uguaglianza al raw di input: normalizzazione e metriche sono canoniche.
 
05-script:738–784 ripristino portatile decode, validazione, conferma, backup, prepareRestore, transactAsync, journal e reload; non coincide con import singola partita. R07/C2 successivo; riutilizzare test_save01c25b_browser.py (interruzione dopo partita/canonico, fence seconda sessione, ripresa journal), test_save01c26_recovery.py (abort/CAS, verifica dopo commit) e C24b migration (boot localStorage -> IndexedDB). Nessuna dichiarazione anticipata di PASS.
 
## C1 — Matrice predisposta
| ID | Verifica |
|---|---|
| C1.01 | import reale con archivio storico valido (memoria recente da rientro e fondamentale da acquisizione preparata), singola scrittura, input immutato, parità completa baseline/candidata |
| C1.02 | rifiuto versione, duplicazione ID, data futura senza mutazione live/raw/authority/RNG e zero scritture |
| C1.03 | import legacy con tecnologia acquisita e fatti precedenti, archivio vuoto dalla data corrente, niente backfill/continuità inventata |
| C1.04 | quota su import valido, una candidata emergenza identica al successo, rollback, retry bytes canonici e reload archivio, entrambe build |
| C1.05 | annullamento effettivo del dialogo sintetico, conferma successiva, singolo commit e nessuna memoria artificiale; rientro effettivo successivo con archivio preservato |
| C1.06 | regressioni esistenti, marker separato P052_B24_RESTORE_C1_PASS, nessun errore pagina |
 
Fixture: storico derivato dai produttori già esercitati, non righe inventate; import legacy rimuove solo la sezione narrativa; input sintetico preparato contiene rientro e evento trigger-source non attivabile artificialmente, non prova dell'attivazione guidata. C1 non certifica restore portatile, boot/migrazione fisica, concorrenza o recupero journal. C2 proposto: backup completo con archivio valido e legacy, invalid schema prima di overwrite, journal before/after, interruzione, ripresa idempotente, fence seconda sessione, lifecycle senza scritture, verifica dopo commit durevole e CAS; confrontare storico esatto su authority e dopo normalizzazione. C3 se necessario copertura attivazione guidata/legacy boot; D GATE-01 integrato. R04/R05/R06/R08 in collaudo nel perimetro C1, R07 aperta, R09 complessiva non certificata. Correzioni funzionali solo dopo diagnosi dimostrata e autorizzazione.

## C1 FIX-01 ATOMIC-IMPORT (8 dicembre 2026)
48042280396: predicato one_exact_write fallito su entrambe le build. 48046740132: due commit effettivi sulla stessa chiave, rev 2→3→4; catalogo 1→99 eventi, differenze eventLab/unifiedCatalog. Errore #2: import true, stato intermedio durevole, originale sostituito; retry 4/4 e reload dopo retry 4/4. Difetto preesistente, non regressione P05.2. Causa sorgente: fase ready in GameInitialization.publish riattiva updateGameReadiness/syncInitialFromEditor; syncFromEditorFlow richiama applyAsync/installFlow che esegue ordinarySaveFlow. FIX-01 circoscritta a import sintetico: attivazione originale nel contesto isolato, preparazione privata con validatori Atlante/Gioco e protezione decisioni/prove, validazione prima di persist. Il gate della candidata richiede singola scrittura, originale preservato su quota, emergenza completa, retry/reload, assenza seconda scrittura, storia non vuota con continuità invalidata. Baseline storica mantenuta come controllo negativo, non dichiarata conforme. Nessun avvio C2, nessuna promozione prima di gate e cumulativa. La prova quota non simula interruzione fisica IndexedDB; reload dopo retry distinto da riavvio a freddo senza recupero.

## Certificazione C1 — 8 dicembre 2026
C1.01–06 PASS; FIX-01 32/32, C1 33/33, gate e cumulativa 48049960532 PASS. [Certificazione e matrice](../audit/UI-01-P05-2-B2-4-C1-CERTIFICAZIONE.md). C2 autorizzata sul ramo isolato, nessun PASS anticipato.
