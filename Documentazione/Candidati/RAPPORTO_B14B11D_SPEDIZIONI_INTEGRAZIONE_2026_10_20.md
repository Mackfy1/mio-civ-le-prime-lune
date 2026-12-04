# Mio Civ — Blocco 14B/11D · Integrazione incrementale spedizioni

**Data:** 20 ottobre 2026. **Attività:** modifica dei motori nativi, degli schemi e dell'editor. **Nessun collaudo eseguito sulle nuove candidate**, come richiesto.

## Nuove candidate cumulative
- Gioco `v1.62.91`: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_91_Spedizioni_Parametriche_B14B11D_CANDIDATO.html`
- Atlante `v5.54`: `Atlante/Candidati/MioCiv_Atlante_v5_54_Spedizioni_Parametriche_B14B11D_CANDIDATO.html`

## Interventi effettivi
- Conservati i parametri già aggiunti in 11B e 11C: `returnSurvival.minimumPercent` per `campo-abbandonato` e `predatorRiskPercent` per `predatore-campo`, `predatore-caccia`, `predatore-raccolta`.
- Per i cinque eventi decisionali nativi di spedizione (`sped-sentiero`, `sped-acqua`, `sped-orientamento`, `sped-fauna`, `sped-isolamento`) aggiunto `expeditionExtraDelay` intero 0–5.
- Validazione in `UnifiedCatalogRules44.clean` negli HTML di Gioco e Atlante, editor numerico nell'Atlante, collegamento a `applyExpeditionEventChoice()` (motore nativo).
- Il campo assente ha default 0; gli effetti di rischio, osservazioni, ritardi originali, conoscenze e scorte rimangono gestiti dal motore nativo. Il ritardo aggiuntivo è applicato una volta al momento della scelta, non durante la presentazione.
- Nessun ID, ordine di scelta o `resolution.engine` modificato.

## Estensione vs completezza
Questo blocco amplia la configurabilità meccanica su **9 schede distinte** tra 11B, 11C e 11D (1 ritorno, 3 predatori, 5 spedizioni), oltre alle tre precedentemente configurabili. **Non sono stati integrati tutti i possibili parametri di queste schede**, né ogni variante meccanica di tutte le 43 schede.

Le restanti schede sono in molti casi narratori automatici, segnali o cronache senza scelte. Richiedono un'analisi del motore sorgente prima di decidere quali soglie, variabili e tempi siano esportabili come parametri editoriali. Riferimento `MATRICE_B14B11A_43_EVENTI_INTEGRAZIONE_2026_10_20.md`.

## Attività differite
Collaudi della nuova coppia di HTML su editor, serializzazione numerica, validazione, import/export, default, casi limite, conseguenze reali, salvataggi e regressioni. Non attribuire i precedenti 76 PASS alle versioni 1.62.91/5.54.

**Nessuna promozione**. `STATO_PROGETTO.md`, `MANIFEST.json` e file ufficiali invariati; rollback alla coppia collaudata 1.62.88/5.51.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_54_Spedizioni_Parametriche_B14B11D_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_54_Spedizioni_Parametriche_B14B11D_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_91_Spedizioni_Parametriche_B14B11D_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_91_Spedizioni_Parametriche_B14B11D_CANDIDATO.html)
