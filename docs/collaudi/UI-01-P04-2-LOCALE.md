# UI-01 P04.2 — Candidata locale, verifica mirata

Base documentale `cde9f70a1324b4e5d4b841c21364797684456d4a` (candidate/ui-01). Specifica P04.1: [UX.1–15](../specifiche/UI-01-P04-1-SPECIFICA-ATTUATIVA.md).

**Stato: candidata locale da verificare manualmente; non pubblicata, non certificata.**

## Intervento
- 188c-communityview: panoramica Comunità e bisogni, lettori ObservationReader P02, quantità con PresentationNumbers, territorio abitato, criticità locali, confronto, selezione, dettagli e collegamenti. 174: riconoscimento route locale; 176: ingresso bisogni; 188: ingresso panoramica e rimozione dell'esplicito dato sulle provviste disabitate nella vecchia panoramica risorse; 001: CSS circoscritto alle due viste. Nessuna modifica di motori o produttori, nessuna nuova registrazione. Nuovo frammento nel manifest.
- UX.3–9 non anticipate: Alimentazione/Salute/Protezione rimandano ai bisogni o alla popolazione legacy, Morale e Popolazione alle viste esistenti, Capacità lavorativa mostra forze fisiche attuali e apre WorkDashboard. Abilità non ha ancora una vista ordinaria autonoma: scheda non operativa, da completare in P04.4. I collegamenti legacy globali non costituiscono nuove schermate regionali complete. Rimangono da verificare con il browser contesto, focus, scroll, pausa e decisioni pendenti. Il filtro complessivo delle scorte legacy e storiche rimane P04.5; i dati dei campi disabitati sono esclusi dalle nuove due viste, non si attesta ancora l'intero requisito trasversale. R1/R2 non anticipati.

## Evidenze realmente eseguite
- Baseline build strict-release check: PASS 284 parti, 3805270 byte, c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2.
- Build canonica candidata e strict-release --check: PASS 285 parti, 3822254 byte, SHA-256 `3ca0813c259961cba85413d7f6166f0e97e63636b1ff2bc877ace3041b57e7f0`.
- test_integrita.py: PASS. test_contratti_motori.cjs: PASS (sei gruppi stampati dallo script, compresi 224 esiti feedback e 56 selezioni).
- test_ui01_p01_5b_overview.cjs: PASS 6 gruppi; aggiornate le asserzioni di presentazione superate e l'impronta nel registro, nessuna esclusione. La nuova vista è esercitata dal test con stub dati; confronto effettivo nel test seguente.
- test_ui01_p04_2_view.cjs: PASS 12 gruppi, runtime canonico estratto dall'HTML; involucro DOM simulato. Alba iniziale, censimento, letture senza mutazione live/RNG, territorio abbandonato/tecnico, dati prodotti dall'alba reale, calore/cottura, campi con copertura parziale, rotta locale, razione scelta e fallimento. Differenziale esatto di JSON.stringify(S) confrontato come oggetto con P03.4 FIX-02 su tre albe regionali native (12–14) a identica casualità controllata. Non è regressione completa né verifica IndexedDB/raw.
- Tentativo di smoke Chromium: BLOCCATO prima del caricamento (ERR_BLOCKED_BY_ADMINISTRATOR). Nessuna asserzione browser raggiunta. Lo script è incluso per futura esecuzione locale. Nessun aggiramento della restrizione.
- Non eseguiti: collaudo visivo, navigazione reale, SAVE-01 reale, cumulativa UI-01 e L4 integrale. Gate pendenti. Nuovo test P04.2 non ancora integrato nel workflow/registro; da registrare prima del gate, con criteri canonici TEST-01 e senza diminuire copertura. P03 resta certificata sulla base precedente. Nessuna modifica a main.

## Manuale mirato
Aprire HTML candidato in una nuova partita di prova; non sovrascrivere una partita importante. Controllare Comunità e Bisogni; alba iniziale, una o più albe, due campi se disponibili, filtro difficoltà, dettagli indipendenti, Indietro e X, link e territorio, Vista tecnica, salvataggio/riapertura. Segnalare problemi di leggibilità e navigazione. Non attestare scenari non provati.
