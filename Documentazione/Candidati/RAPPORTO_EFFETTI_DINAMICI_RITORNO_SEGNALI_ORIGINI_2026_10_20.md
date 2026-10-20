# Collaudo dinamico ritorno, avvisi e origini — 20 ottobre 2026

## Base
Discendente dalla candidata che contiene catalogo canonico e tutte le 43 schede native. Non sono state promosse versioni su main. Tutte le modifiche introdotte in questa fase sono sonde Chromium e documentazione: i proprietari nativi restano invariati.

## Ritorno al campo
Sonda `return_survival_real_migration`: dato un gruppo di 10 persone, rotta reale attraverso una fixture deterministica di 4 albe, provviste zero, confronto `returnSurvival.minimumPercent` = 0% e 70%. `abandonedReturnEvent` offre la scelta; `resolveAbandonedReturn` crea una migrazione con rispettivamente 0 e 7 superstiti, 10 e 3 perdite per fame. Il campo e la migrazione non sono stati bypassati da azioni arbitrarie. PASS.

## Soglie dinamiche
- `prede-non-trovate`: il motore HuntingWatch legge il valore modificato durante la partita (valori 7 e 2).
- `morale-fragile`: con morale 47, soglia 48 mostra `low`, soglia 40 la disattiva.
- `spedizione-richiede-attenzione`: a cibo pari al 60% del fabbisogno di viaggio, soglia 80% produce segnalazione, 40% non la produce.
- `la-fame-si-avvicina`: a scorte liberamente accessibili pari a quattro albe, soglia 5 mostra l'avviso e 3 lo nasconde.
- `avvicinarsi-dell-inverno-v1-42`: a 20 albe dall'inverno con campo in carenza alimentare, soglia 21 attiva il segnale e 19 lo disattiva.
- `condizioni-avverse` e `materiali-superficiali-osservati`: nella risoluzione automatica della spedizione i valori 9 e 8 determinano realmente il progresso differito di osservazione.
- `tracce-nel-territorio`: lettore documentato in `resolveAutomaticExpeditionEvent`, non incluso nella nuova prova dinamica per la dipendenza da fauna osservata; già testata validazione nel blocco precedente.

## Origini
Sonda `origin_four_native_eligibility_preserved`: genera mondi procedurali reali e verifica `OriginEngine.eligible` e `OriginEngine.assign` per tutte le quattro origini. `esploratori` è eleggibile solo con regioni pericolose vicine; `mandrie` richiede fauna erbivora idonea e compatibilità climatica; `nuove-terre` e `oltre-orizzonte` sempre disponibili nel mondo procedurale. La migrazione degli animali è a cura del motore, non di testi JSON.

**Distinzione di design**: le condizioni sono hardcoded in `OriginEngine`; NON sono oggi campi modificabili dell'Atlante. Inoltre l'origine si assegna durante `baseState()`/generazione del mondo, prima della normale importazione del catalogo. Parametrizzare ammissibilità o quantità di fauna richiede esplicita progettazione dell'ordine di inizializzazione e compatibilità dei vecchi salvataggi. Nessuna modifica di meccanica introdotta senza autorizzazione.

## CI e limiti
Pipeline con tutti i test PASS: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39493968807 .

I test sono deterministici e non certificano ogni seme del mondo, tutti i rami di ricongiungimento, la soglia delle tracce con fauna reale o tutti i salvataggi legacy. Le versioni HTML finali restano indipendenti, offline e in stato candidato.
