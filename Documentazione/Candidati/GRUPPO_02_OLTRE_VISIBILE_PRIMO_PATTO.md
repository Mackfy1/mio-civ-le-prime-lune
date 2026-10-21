# Secondo gruppo di eventi storici — Oltre il Visibile e Il Primo Patto
Data: 22 ottobre 2026. Stato: specifica tecnica preliminare, **non implementato**.

## Fonti originali
Branch storica `feat/eventi-v2-documentazione-20261021`:
- `Documentazione/EventiV2/eventi/oltre-visibile.md`
- `Documentazione/EventiV2/eventi/primo-patto.md`
Motore ufficiale: `Modularizzazione/src/gioco/js/20-societa.js` su `main`.

## Dipendenze e sequenza
1. La Prima Voce già istituisce `social.formative.institution`. Oltre il Visibile deve attendere almeno il giorno 100 e 30 giorni dalla data di fondazione; mai partire senza una regione abitata.
2. Oltre il Visibile presenta quattro interpretazioni `spiriti`, `divinita`, `sacro`, `simbolico`. Conservare il contesto `SocialEngine.religiousContext()` e il sorteggio ponderato *una sola volta* nel pending; narrazione distinta per tutti i dieci temi ammessi. La scelta simbolica non è una credenza religiosa.
3. Il Primo Patto parte dopo `social.formative.religion`, non prima del giorno 180 e almeno 35 giorni dopo `social.religiousOrigin.day`; non attivarlo senza regione abitata.
4. Le quattro alternative alimentari applicano i diritti reali tramite `SocialEngine.adoptFirstPact` e `FoodDistributionEngine`; l'opzione `tutela_locale` è mostrata solo quando una specie rara è veramente conosciuta, oggetto di credenza religiosa e mai cacciata, in una regione valida. L'alternativa `autonomia` non crea un nuovo diritto.

## Contratto dichiarativo da implementare
- Predicato di tempo relativo all'evento fondativo, con lettura di stato effettivo, validato in Atlante e Gioco.
- Operazioni esplicite `social.belief.adopt` e `social.first-pact.adopt`: lista chiusa di ID scelta; mutazione unica sulla copia di stato; controlli idempotenza e precondizioni, nessun handler eseguito da JSON.
- Contesto persistito per scena ponderata e selezione animale sacro; condizioni di scelta verificate anche al commit, senza creare un predatore o un animale mai osservato.
- Test browser per tempi, tutte le varianti, salvataggio pending, quattro interpretazioni e cinque/sei scelte del Patto; effetti su alimentazione, scorte, caccia locale e verifica delle coorti.

## Importante
Non ripristinare i vecchi eventi nativi o `NativeSlots`. Non associare semplicemente una descrizione testuale a `food.rights.apply`: non riprodurrebbe `firstPact` e i flag formativi. Non introdurre `L’Uno e i Molti` finché i prerequisiti reali del Patto non funzionano.
