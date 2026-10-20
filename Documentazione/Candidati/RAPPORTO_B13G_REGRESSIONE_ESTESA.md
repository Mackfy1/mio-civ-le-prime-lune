# Mio Civ — Blocco 13G: regressione estesa
Data: 20 ottobre 2026. Stato: prove B13G aggiuntive superate, regressione estesa complessiva ancora parziale.

## Sorgenti utilizzate
- Gioco candidato v1.62.67, blob f984b1f87814adcc797c914d61b491a6948a5ff0.
- Atlante candidato v5.32, blob d0a9479e6adf504f17a1a271b1dc388d17c7f65a.
- Suite Test/Candidati/COLLAUDO_B13A_B13B.cjs; workflow .github/workflows/collaudo-b13a-b13b.yml.
- Esecuzione: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39403727832 — SUCCESS, 18 PASS, 0 FAIL, 0 errors.

## Prove B13G aggiunte e riuscite
1. EventSchedule59: primo evento repeat ammissibile, pending non riattivabile, cooldown a tre albe rispettato, seconda occorrenza permessa dopo cooldown, massimo di due occorrenze imposto.
2. EventSpeciesContract529.matchAll: due specie con evidenze locali diverse in r1 e r2 mantengono l'identificazione per regione e la lista dei candidati non introduce specie estranee.
3. normalizeSave: partendo da copia di stato con speciesExperience e speciesCoexistDays assenti, vengono ripristinati i campi previsti senza mutare S live.

## Perimetro e rischi
La prova del calendario usa EventSchedule59 direttamente, non una vera progressione di centinaia di albe con tutte le interazioni di EventLab. La prova multi-regione è un fixture controllato con specie individuate; non certifica la riproduzione biologica né le migrazioni nel tempo. La prova dei salvataggi usa dati sintetici derivati dalla candidata, non un vero file JSON salvato dalla versione ufficiale storica. Resta non eseguita la prova negativa attraverso i controlli UI Atlante (le operazioni illegali sono già rifiutate dal validatore Gioco). Rimangono necessari collaudi multi-alba, importazione di salvataggi storici autentici, più regioni con risorse e popolazioni dinamiche e controllo UI negativo prima della promozione.
Nessun HTML modificato, nessuna promozione, MANIFEST invariato.
