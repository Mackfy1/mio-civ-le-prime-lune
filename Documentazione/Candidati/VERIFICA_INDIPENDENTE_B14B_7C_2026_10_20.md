# Verifica indipendente B14B/7C — 20 ottobre 2026

**Stato: completato e collaudato nelle candidate; non promosso.**

## Fonte verificata
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_82_Riforma_Cacciatori_B14B7C_CANDIDATO.html`
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_45_Riforma_Cacciatori_B14B7C_CANDIDATO.html`
- Suite: `Test/Candidati/COLLAUDO_B14B_7C.cjs`
- Workflow: `.github/workflows/collaudo-b14b7c.yml`
- Esecuzione GitHub: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39420366563
- Head SHA testato: `646b28747f3e732bb72613b37d10a1328c993841`; risultato `completed/success`.
- Job `chromium` 118619507280: log letto direttamente, `{"status":"passed","passed":40,"failed":0,"errors":0}`, pubblicazione artifact ID 12262883116.
- Commit successivo di sola documentazione riscontrato: `e9b5ce095aec`.
- Rapporti esaminati: `RAPPORTO_B14B_7B_GARANZIA_ALIMENTARE.md` e `RAPPORTO_B14B_7C_PRECEDENZA_CACCIATORI.md`.

## Ambito confermato dai test
- Configurazione `hunterReform` nell'Atlante; esportazione catalogo, installazione nel Gioco e applicazione della riforma tramite il motore nativo.
- Verifica anteprime, memoria e prevenzione del replay.
- Rigetto dei payload fuori contratto.
- Regres­sioni precedenti comprese nella stessa suite.

**Importante:** il run già esistente è stato verificato dai log, non rieseguito da questa revisione. Il controllo non equivale a promozione delle candidate.

## Lavoro residuo prioritario
1. Nuovo test dinamico quantitativo con identica popolazione, scorte, assegnazioni di caccia e disponibilità iniziali: confronto `FoodDistributionEngine.plan` in `priorita_cacciatori` e in `garanzia_razione` (es. 35%). Controllare conservazione delle risorse, quote per coorte, carenza e `NutritionCohorts`; senza assumere equivalenza degli esiti.
2. Riforma configurabile delle **scorte**: identificare il precedente nativo, il proprietario `StockEngine`, l'eventuale differenza fra regola e quantità fisica, e i limiti dell'editor. Applicare un solo commit nel `SocialEngine`.
3. Riforma configurabile della **tutela locale**: verificare il binding con direttive regionali e specie prima di esporre parametri; impedire modifiche globali involontarie.
4. Per entrambi: nuova coppia di versioni progressive, validazione rigorosa Gioco/Atlante, prova Chromium editor → export → installazione → scelta → stato → salvataggio → replay, workflow e rapporto dedicati.

## Protezioni
- Nessuna modifica in questa verifica a Gioco, Atlante, `MANIFEST.json`, `STATO_PROGETTO.md` o versioni ufficiali.
- Non dichiarare 43/43 eventi configurabili: il lavoro è incrementale.
- Rollback del 14B/7C alle candidate v1.62.81 / v5.44.
