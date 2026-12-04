# Mio Civ — B14B/12D · Primo Boccone e verifica sottocasi sociali
Data 20 ottobre 2026. Stato: candidate NON collaudate.

## Basi e pubblicazioni
Partenza cumulativa: Gioco v1.62.95 / Atlante v5.58. Pubblicati:
- Gioco v1.62.96: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_96_Primo_Boccone_B14B12D_CANDIDATO.html` — commit `2961a85240b7b995a3db9716eb2bd502dfc9a7db`.
- Atlante v5.59: `Atlante/Candidati/MioCiv_Atlante_v5_59_Primo_Boccone_B14B12D_CANDIDATO.html` — commit `0f15f6046cb154e46b99af418404cee8591483ed`.

## Integrazione nuova
- `primo-boccone.foodChoiceRules` opzionale, quattro chiavi ESATTE `pari`, `giovani`, `adulti`, `fragili`, ciascuna vincolata ai quattro tipi di regola già disponibili in `FoodDistributionEngine.RULES`.
- Default mappatura identitaria (ognuna applica il proprio valore); nessuna migrazione degli ID/ordine delle scelte.
- Editor Atlante, due validatori `UnifiedCatalogRules44.clean`, descrizione dinamica della conseguenza nel motore `FoodDistributionEngine` e risoluzione `SocialEngine.resolve` collegati ai valori reali. La scelta continua a generare una sola chiamata a `FoodDistributionEngine.choose` e una sola memoria.
- Non si modificano cibo totale, assegnazioni di lavoro, popolazioni, sesso/età, debito nutrizionale; restano possibili mappature con più scelte che producono lo stesso diritto, scelta editoriale esplicita.

## Audit dei sottocasi e limiti
- **Prima Voce/Criteri delle Guide**: matrice unica in `prima-voce.foundation`, controllo incrociato di lettura `SocialEngine.leadershipConfiguration` e 16 opzioni dinamiche, non creare seconda matrice.
- **Primo Patto**: le quattro consuetudini alimentari e priorità locali esistenti passano tramite `SocialEngine.adoptFirstPact`, `FoodDistributionEngine` e regole locali; gli altri rami del patto non sono convertiti in un secondo motore.
- **Uno e Molti**: garanzia percentuale già configurata in 12C; precedenza esclusiva dei cacciatori effettivamente assegnati rimane in `FoodDistributionEngine.hunterPlan`, non esporre assegnazioni fittizie.
- **Peso della Scelta**: `SocialEngine.traditionCandidates()` costruisce esclusivamente precedenti sostenuti dai dati reali (razioni, garanzia, caccia, lavoro, riserve e protezione); `chooseTraditionFocus` rivalida il target, non consentire di inserire target inventati nel catalogo.
- **Peso delle Tradizioni**: sei gruppi di riforma preesistenti rimangono nel proprietario `SocialEngine.traditionChanges/adoptTradition`; `WorkCustom`, `StockEngine`, `FoodDistributionEngine` restano responsabili delle rispettive modifiche.
- **Memoria delle Scorte**: `StockEngine.choose` applica una delle politiche native, `StockEngine.days` usa i tre obiettivi configurati in 12C, prelievi autorizzati e protezioni rimangono distinti dal testo.
- **Oltre il Visibile**: `SocialEngine.adoptBelief` salva origine culturale, descrizione e memoria senza effetti materiali, riti o poteri soprannaturali. Nessun ulteriore parametro meccanico sicuro rilevato in questo ramo.
- **Confini/Via della Forza**: punteggi sociali già parametrizzati in 12A; orientamenti e narrazioni di fatti futuri sono memorie, non generano altre tribù, battaglie né aggressori.

## Verifiche
È stato letto il sorgente integrale della base da GitHub e verificati i punti d'esecuzione citati. Per la candidata pubblicata: controllo statico di presenza di mappatura, editor e validatori e conservazione delle modifiche 12B/12C; nessun test dinamico eseguito.
NON ESEGUITI: parsing sintattico completo, Chromium, simulazione, import/export, migrazione cataloghi, tutte le 11 catene di attivazione, regressioni. I 76 PASS storici NON coprono queste versioni.

## Condizioni aperte
Il collaudo finale delle 11 schede NON è concluso. L'uso di mappature non identitarie in Primo Boccone richiede particolare verifica del testo presentato attraverso NativeSlots: gli override narrativi potrebbero nascondere la descrizione dinamica. Verificare la compatibilità della migrazione dei cataloghi con i nuovi campi opzionali e le serializzazioni numeriche dell'Atlante. Non promuovere queste versioni.

## Repo e futuro
Nessun HTML ufficiale, MANIFEST o STATO_PROGETTO modificato. Famiglie successive: predatori, spedizioni, ritorni, origini e segnali.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_59_Primo_Boccone_B14B12D_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_59_Primo_Boccone_B14B12D_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_96_Primo_Boccone_B14B12D_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_96_Primo_Boccone_B14B12D_CANDIDATO.html)
