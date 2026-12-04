# Mio Civ — B14B/11F · Configurazione soglie e progressi nativi

Data: 20 ottobre 2026.

## Candidate cumulative
- Gioco `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_92_Soglie_Native_B14B11F_CANDIDATO.html`
- Atlante `Atlante/Candidati/MioCiv_Atlante_v5_55_Soglie_Native_B14B11F_CANDIDATO.html`

## Campi aggiunti e consumatori reali
| Evento | Proprietà opzionale | Limite | Valore precedente | Consumatore |
|---|---|---|---|---|
| prede-non-trovate | nativeThreshold | 1–30 | 4 | HuntingWatch.threshold |
| morale-fragile | nativeThreshold | 0–100 | 43 | CommunitySignals.morale |
| spedizione-richiede-attenzione | nativeThreshold | 0–200 (%) | 85 | CommunitySignals.expedition |
| avvicinarsi-dell-inverno-v1-42 | nativeThreshold | 1–89 albe | 21 | SeasonalPlanning.signal |
| la-fame-si-avvicina | nativeThreshold | 1–30 albe | 3 | CommunitySignals.food |
| condizioni-avverse | nativeThreshold | 0–20 progresso | 3 | resolveAutomaticExpeditionEvent |
| tracce-nel-territorio | nativeThreshold | 0–20 progresso | 4 | resolveAutomaticExpeditionEvent |
| materiali-superficiali-osservati | nativeThreshold | 0–20 progresso | 4 | resolveAutomaticExpeditionEvent |

Tutti i campi sono convalidati nei due `UnifiedCatalogRules44.clean`, aggiunti all'editor Atlante e letti dal motore già esistente. Sono facoltativi: i cataloghi precedenti adottano il default. Nessuna nuova risorsa, popolazione o azione duplicata.

## Quadro complessivo
- 3 schede con configurazioni precedenti (prima-voce, primo-patto, peso-riforma).
- 1 ritorno, 3 predatori, 5 decisioni spedizione, 8 soglie/progressi automatici = 17 schede con **almeno un campo meccanico introdotto** nei blocchi 11B–11F.
- In totale 20 schede con **almeno un parametro meccanico nel catalogo**, non tutte le variabili dei motori.
- Le rimanenti 23 schede non hanno attualmente campi meccanici specifici nel catalogo. Alcune sono pure cronache, segnali derivati, report e tutorial; alcune sociali/origini hanno logica nativa che potrebbe richiedere ulteriore configurazione, previa valutazione degli invarianti.
- Audit per ID: `Documentazione/Candidati/AUDIT_B14B11E_TUTTE_43_SCHEDE_2026_10_20.md`.

## Rischi aperti prima di considerare completata la consegna
- Le quattro origini procedurali e ulteriori orientamenti sociali non sono ancora completamente parametrizzati.
- Alcuni eventi meccanici richiedono ancora parametri distinti per singola scelta (non solo ritardi/rischi generali).
- Assicurare il tipo numerico della serializzazione dell'editor, verificare il numero di albe realmente penalizzate, import/export e formula dei valori.
- **Test non eseguiti su Gioco 1.62.89–1.62.92 / Atlante 5.52–5.55**, per decisione di eseguire il collaudo dopo l'integrazione. I 76 PASS storici appartengono a Gioco 1.62.88/Atlante 5.51.

## Protezioni
Nessuna promozione, `MANIFEST.json`, `STATO_PROGETTO.md` e file ufficiali intatti. Rollback: candidate precedenti 1.62.88/5.51. Una voce «scheda presente» **non** equivale a «parametri tutti configurabili».


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_55_Soglie_Native_B14B11F_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_55_Soglie_Native_B14B11F_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_92_Soglie_Native_B14B11F_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_92_Soglie_Native_B14B11F_CANDIDATO.html)
