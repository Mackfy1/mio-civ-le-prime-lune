# Mio Civ — B14B/1: parametri fondativi delle istituzioni
Data: 20 ottobre 2026. **22 test Chromium superati su 22**, GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39406998916

## Candidate prodotte
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_68_Istituzioni_B14B_CANDIDATO.html`.
- `Atlante/Candidati/MioCiv_Atlante_v5_34_Istituzioni_B14B_CANDIDATO.html`.

## Implementazione
Per il solo evento nativo storico `prima-voce` è supportata una proprietà facoltativa dichiarativa `foundation.authorityPoints` con quattro chiavi obbligatorie `chief`, `council`, `assembly`, `guides`; ogni valore deve essere intero nell'intervallo da -9 a +9. Il validatore del catalogo unificato nel Gioco e nell'Atlante accetta questo campo **solo** su `prima-voce` e ne rifiuta struttura e valori diversi; le altre schede native rimangono protette. La struttura non richiede modifiche al catalogo incorporato: in assenza della proprietà restano i valori nativi (-3, +1, +2, +3).

Nell'editor Atlante quattro campi numerici configurano i punteggi. `SocialEngine.adoptInstitution()` conserva l'intero percorso nativo di fondazione e di scelta e legge il valore validato dal catalogo già installato soltanto per il punteggio `social.philosophyScores.authority`. L'inizializzazione dell'istituzione, memoria, stato formativo e conseguenze secondarie restano a `SocialEngine`; nessuna seconda azione registry.

## Prova
Playwright: apertura Atlante, selezione nativa `prima-voce`, modifica del valore per il capo da -3 a -5, esportazione JSON reale e installazione nel Gioco. Chiamata `SocialEngine.adoptInstitution('chief')`: verifica esistenza istituzione, stato formativo e punteggio -5. Risultato finale run #39406998916: **22 PASS, 0 FAIL, 0 errors**.

## Limiti
**Solo il primo parametro reale di una singola famiglia.** Non sono ancora editabili tutte le soglie di attivazione, criteri delle leadership, fondazione credenze e consuetudini, né tutti gli effetti e condizioni degli altri 42 eventi storici. Il test attiva il motore nativo di fondazione direttamente, non percorre la decisione visuale di partita. Le candidate non sono promosse; file ufficiali, salvataggi esistenti e `MANIFEST.json` invariati. Retrocompatibilità dei cataloghi storici non prioritaria secondo richiesta utente.
