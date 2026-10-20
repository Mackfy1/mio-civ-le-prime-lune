# B14B/7C — Il Peso delle Tradizioni: precedenza dei cacciatori configurabile

Data: 20 ottobre 2026. Stato: candidate collaudate, **NON promosse**.

## Basi
- Gioco v1.62.81: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_81_Riforma_Garanzia_B14B7B_CANDIDATO.html`
- Atlante v5.44: `Atlante/Candidati/MioCiv_Atlante_v5_44_Riforma_Garanzia_B14B7B_CANDIDATO.html`
- Nuovo Gioco candidato v1.62.82: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_82_Riforma_Cacciatori_B14B7C_CANDIDATO.html`
- Nuovo Atlante candidato v5.45: `Atlante/Candidati/MioCiv_Atlante_v5_45_Riforma_Cacciatori_B14B7C_CANDIDATO.html`

## Analisi e funzioni
- `SocialEngine.traditionCandidates` include il precedente cacciatori esclusivamente se la scelta de «L'Uno e i Molti» registra `priorita_cacciatori`.
- `FoodDistributionEngine.plan` usa il percorso speciale `hunterPlan` finché il tipo dell'effetto resta `priorita_cacciatori`; al cambio in `garanzia_razione` usa il percorso nativo della quota comune, con cibo effettivamente disponibile.
- `SocialEngine.traditionChanges` legge ora `hunterReform` e forma anteprime per le scelte Adattare/Riformare. Ogni valore percentuale positivo determina `{type:'garanzia_razione',floor:v/100}`; zero determina `{type:'precedente',floor:0}`. Senza il campo si conservano i valori originari 15%/0%.
- `SocialEngine.adoptTradition` mantiene la responsabilità esclusiva del commit, registrando il nuovo tipo di precedenza e la memoria. Il testo della conseguenza riporta la percentuale effettiva.
- `UnifiedCatalogRules44.clean` in entrambe le candidate autorizza `hunterReform` solo su `peso-riforma` con oggetto esatto `{adapt,reform}`, percentuali intere 0–100.
- Editor Atlante: due campi percentuali per le riforme della precedenza, senza autorizzare cambi di professione o parametri eseguibili.

## Collaudo realmente eseguito
- `Test/Candidati/COLLAUDO_B14B_7C.cjs`, workflow `.github/workflows/collaudo-b14b7c.yml`.
- https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39420366563 — **SUCCESS, 40 PASS, 0 FAIL, 0 errori**, letto dai log Chromium job `118619507280`.
- Test nuovo: editor effettivo, percentuali 35% e 0%, esportazione JSON, installazione nel Gioco, anteprima, riforma di un precedente realmente attivo, memoria unica, nessuna mutazione di direttive, scorte o popolazione; otto payload non autorizzati respinti.
- Le 38 regressioni precedenti risultano PASS.

## Residui e rischi
- Non è stato ancora eseguito un confronto nutrizionale numerico fra `hunterPlan` e il nuovo piano sulla stessa popolazione con scarsità e cacciatori attivi: serve un test specifico.
- Resta da configurare la riforma delle scorte e della tutela locale, con controlli regionali e specie.
- L'editor esporta un pacchetto verificato che il test installa mediante l'API nativa browser, senza pilotare il selettore file dell'interfaccia di importazione.
- Non si dichiara la configurabilità di tutti i 43 eventi.
- Nessun aggiornamento alle versioni ufficiali, `MANIFEST.json` o `STATO_PROGETTO.md`. Rollback a v1.62.81 / v5.44.
