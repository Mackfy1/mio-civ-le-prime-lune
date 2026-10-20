# B14B/7B — Il Peso delle Tradizioni: garanzia alimentare comune configurabile

Data: 20 ottobre 2026. Stato: candidate collaudate, **NON promosse**.

## Versioni di partenza e arrivo
- Gioco base v1.62.80: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_80_Riforma_Razioni_B14B7A_CANDIDATO.html`.
- Atlante base v5.43: `Atlante/Candidati/MioCiv_Atlante_v5_43_Riforma_Razioni_B14B7A_CANDIDATO.html`.
- Gioco nuovo v1.62.81: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_81_Riforma_Garanzia_B14B7B_CANDIDATO.html`.
- Atlante nuovo v5.44: `Atlante/Candidati/MioCiv_Atlante_v5_44_Riforma_Garanzia_B14B7B_CANDIDATO.html`.

## Analisi e meccanica
- `SocialEngine.traditionCandidates` ammette il precedente `garanzia` solo quando `collectiveChoice.effect.type==='garanzia_razione'` e la quota è positiva.
- `SocialEngine.traditionChanges` prepara `adapt` e `reform`. È stata aggiunta la lettura di `guaranteeReform` dal binding `peso-riforma`. Le percentuali intere di Atlante sono divise per 100 per il motore nativo.
- `SocialEngine.adoptTradition` resta l'unico proprietario del commit, modificando `collectiveChoice.effect.floor` e la memoria della decisione una sola volta.
- `FoodDistributionEngine` usa `clamp(effect.floor,0,1)`, limita la prima quota a quanto disponibile e assegna il resto secondo il diritto alle razioni. Nessuna creazione di risorse.
- In assenza del campo si mantiene il vecchio comportamento dei target nativi.

## Editor e validazione
- `UnifiedCatalogRules44.clean` in entrambi i file autorizza la sola proprietà opzionale `guaranteeReform` di `peso-riforma` nella forma esatta `{adapt,reform}`, con percentuali intere da 0 a 100.
- L'Atlante offre due campi numerici in `peso-riforma` per i valori Adattare e Riformare.
- Nessun JavaScript viene eseguito dal JSON importato.

## Test veramente eseguiti
- `Test/Candidati/COLLAUDO_B14B_7B.cjs` e `.github/workflows/collaudo-b14b7b.yml`.
- Run https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39419744356 **SUCCESS: 38 PASS, 0 FAIL, 0 errori**, verificato nel log job `118617419600`.
- Test dedicati: editor Atlante, selezione 40% e 25%, JSON esportato, installazione catalogo nel gioco, anteprime 40/25, decisione nativa sul precedente realmente esistente, persistenza della quota e blocco dei replay, nessuna creazione di cibo o persone. Rifiuti: valori nulli, oggetti incompleti, array, negativi, oltre 100, frazionari, stringhe e campi extra.
- Superate anche le 36 prove precedenti di regressione.

## Limiti e passaggi successivi
- La percentuale configura la garanzia *esistente*: non fonda automaticamente un precedente assente.
- Questa suite verifica l'applicazione del parametro; manca una prova dedicata che misuri la ripartizione numerica di una scarsità dopo una riforma con percentuale non predefinita.
- Restano da parametrizzare i rami `cacciatori`, `scorte` e `tutela` di `Il Peso delle Tradizioni`, senza duplicare il `FoodDistributionEngine`, `StockEngine` o le direttive venatorie regionali.
- Versioni ufficiali, `MANIFEST.json` e `STATO_PROGETTO.md` invariati; rollback alle candidate precedenti v1.62.80/v5.43.
