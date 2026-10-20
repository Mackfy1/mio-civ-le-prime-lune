# B14B/7A — Il Peso delle Tradizioni: riforma dei diritti alimentari
Data: 20 ottobre 2026. Stato: candidate verificate, **NON promosse**.

## Basi e candidate
- Partenza Gioco v1.62.79: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_79_Riforma_Binding_B14B6B_CANDIDATO.html`.
- Partenza Atlante v5.42: `Atlante/Candidati/MioCiv_Atlante_v5_42_Riforma_Binding_B14B6B_CANDIDATO.html`.
- Arrivo Gioco v1.62.80: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_80_Riforma_Razioni_B14B7A_CANDIDATO.html`.
- Arrivo Atlante v5.43: `Atlante/Candidati/MioCiv_Atlante_v5_43_Riforma_Razioni_B14B7A_CANDIDATO.html`.

## Audit e motivazione
`SocialEngine.traditionCandidates` seleziona sei famiglie operative: `razioni`, `garanzia`, `cacciatori`, `accesso_lavoro`, `scorte`, `tutela`. `SocialEngine.traditionChanges` predispone in modo nativo le riforme e `adoptTradition` ne cura risoluzione e memoria. Il ramo `razioni` modifica il diritto persistente in `S.foodCustom.rule`, letto dal `FoodDistributionEngine`: non modifica le quantità di provviste.

## Interventi
- `UnifiedCatalogRules44.clean` in Gioco e Atlante: proprietà opzionale `rationReform` esclusivamente del binding storico `peso-riforma`, con oggetto esatto `{adapt,reform}`; valori ammessi `pari`, `giovani`, `adulti`, `fragili`, senza campi aggiuntivi.
- `SocialEngine.traditionChanges`: le due decisioni per il precedente di tipo `razioni` leggono i parametri del catalogo e generano descrizioni coerenti; in assenza dei parametri mantiene le alternative native.
- Editor Atlante: due selettori dedicati ai diritti alimentari nella scheda `peso-riforma`.
- Risoluzione e commit restano nel ramo nativo `SocialEngine.adoptTradition`; non si aggiungono motori paralleli.

## Collaudi eseguiti
- `Test/Candidati/COLLAUDO_B14B_7A.cjs`, `.github/workflows/collaudo-b14b7a.yml`.
- GitHub Actions https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39419036975 — **SUCCESS, 36 PASS, 0 FAIL, 0 errori**, verificato nei log del job 118615099533.
- Prova browser: selettori editor, JSON realmente esportato, installazione nel Gioco, anteprima dinamica e scelta di riforma, `FoodDistributionEngine` come sistema di diritto persistente, nessuna creazione di cibo/persone, replay senza doppia applicazione.
- Test di rigetto valori mancanti, sconosciuti, array, campi non permessi.
- Le 34 regressioni precedenti restano verdi.

## Residui e rischi
- La scelta del precedente `razioni` richiede che un diritto alimentare sia stato realmente fondato. La parametrizzazione **non** permette riforme di un sistema inesistente.
- Le altre famiglie (garanzia, cacciatori, scorte e tutela) restano da configurare, con particolare attenzione ai vincoli di stato locali, alla nutrizione e alla memoria.
- La suite prova il percorso di esportazione dell'Atlante e installa il pacchetto con API nativa browser: non è un'interazione fisica con l'input-file dell'interfaccia di importazione.
- Non si afferma che tutti i 43 eventi siano configurabili.
- File ufficiali, `MANIFEST.json` e `STATO_PROGETTO.md` non modificati; rollback a v1.62.79 / v5.42.
