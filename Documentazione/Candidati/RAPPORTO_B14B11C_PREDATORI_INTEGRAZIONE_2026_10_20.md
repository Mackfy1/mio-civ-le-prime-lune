# Mio Civ — Blocco 14B/11C · Parametri nativi predatori

Data: 20 ottobre 2026. **Implementazione candidata, test differiti come richiesto dall'utente.**

## Candidate HTML pubblicate
- Gioco `v1.62.90`: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_90_Predatori_Parametrici_B14B11C_CANDIDATO.html`
- Atlante `v5.53`: `Atlante/Candidati/MioCiv_Atlante_v5_53_Predatori_Parametrici_B14B11C_CANDIDATO.html`

## Parametri realmente collegati
- Conservata l'integrazione precedente `campo-abbandonato.returnSurvival.minimumPercent` (0–100; fallback storico 35) sia in editor, schema, anteprima che risolutore.
- Aggiunta l'impostazione `predatorRiskPercent` (intero 0–200, fallback 100) **alle tre schede native** `predatore-campo`, `predatore-caccia`, `predatore-raccolta`.
- Modificati i due validatori `UnifiedCatalogRules44.clean`, editor Atlante e singolo risolutore proprietario `PredatorIncidentEngine.resolve`: scala i rischi di ferita e morte delle scelte, senza sovrascrivere i limiti 0–1 o aggiungere un secondo risolutore. Penalità al lavoro, attivazioni, demografia e altri sistemi non vengono spostati nel JSON.
- Default 100 mantiene le probabilità originarie e compatibilità dei cataloghi senza proprietà.

## Ambito reale
Le 43 schede mantengono il collegamento narrativo. La fase 11B–11C ha esteso **quattro ulteriori schede** con controlli meccanici (una di ritorno, tre di predatori), oltre alle tre già configurabili in partenza. **Questo non equivale a completare tutte le 43 schede**; 23 schede senza scelte non devono artificialmente avere risolutori o effetti personalizzati. La matrice di 43 è `MATRICE_B14B11A_43_EVENTI_INTEGRAZIONE_2026_10_20.md`.

## Collaudo differito
Nessun Chromium Actions eseguito sulle nuove candidate; i precedenti 76 PASS erano riferiti alla base 1.62.88/5.51. Da collaudare poi sintassi, payload Atlante→Gioco, confini dei campi 0/100/200, replay, salvataggio, effetto sulle probabilità, demografia, test regressivi.

## Sicurezza
Nessuna modifica ai file ufficiali, `STATO_PROGETTO.md` o `MANIFEST.json`. Rollback alle candidate v1.62.88 e v5.51.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_53_Predatori_Parametrici_B14B11C_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_53_Predatori_Parametrici_B14B11C_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_90_Predatori_Parametrici_B14B11C_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_90_Predatori_Parametrici_B14B11C_CANDIDATO.html)
