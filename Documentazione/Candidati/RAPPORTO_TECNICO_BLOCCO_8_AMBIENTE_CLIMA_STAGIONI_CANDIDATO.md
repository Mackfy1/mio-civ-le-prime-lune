# MIO CIV — BLOCCO 8 — Ambiente, clima e stagioni
**19 ottobre 2026 — CANDIDATI NON APPROVATI.**

## Sorgenti
- Gioco base: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html`; blob `089f071b4c4f3cae9b6a8df89054afdced6dc9c6`.
- Atlante base: `Atlante/Candidati/MioCiv_Atlante_v5_20_FlowChart_Editor_Consolidato_CANDIDATO.html`; blob `80d710ab0675e0bf7854379e187956ebd7278ae1`.
- Gioco candidato: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_30_Ambiente_Clima_Stagioni_CANDIDATO.html`; blob `1ea0e5d26bad88d5d2c00f0b4b2d473002e2e636`.
- Atlante candidato: `Atlante/Candidati/MioCiv_Atlante_v5_21_Ambiente_Clima_Stagioni_CANDIDATO.html`; blob `80c1d0907d95b52d703620fad2cba01a94cd2e42`.
- Documenti consultati: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`.
- Ufficiali NON modificati: Gioco v1.61 e Atlante v3.1. Branch `main`.

## Ricognizione: cosa era già presente
- Il Gioco ha già `tempo.stagione` e `tempo.albe_alla_stagione` nel contratto condiviso `UnifiedConditionBridge511`; il clima e il terreno sono disponibili **nella funzione** `EventAdapter.readParam`, ma non erano selezionabili nell'elenco di `state.check`.
- `EventAdapter.readParam('regione.terreno')` e `EventAdapter.readParam('regione.clima')` leggono `EXCEL_REGION_MODEL.regions[r.id]` soltanto quando `r.known >= 2`. Le condizioni regionali `state.check` richiedono una regione abitata nel contesto scelto.
- Nessuna nuova simulazione del clima, produzione ecologica o scrittura di dati ambientali è necessaria o autorizzata per questa integrazione.

## Modifica realizzata
**Un solo contratto esteso, condiviso da Atlante e Gioco:** `UnifiedConditionBridge511.specs`, con due condizioni `state.check`:
1. `regione.terreno`: enum di terreno conosciuto, valori `Prateria`, `Pianura`, `Collina`, `Montagna`, `Deserto`, `Tundra`, `Palude`, `Costa`.
2. `regione.clima`: enum di clima conosciuto, valori `Freddo`, `Temperato`, `Tropicale`, `Arido`, `Artico`.

Nell'Atlante le nuove condizioni compaiono automaticamente nell'editor guidato sotto il gruppo **Ambiente** del parametro reale; l'operatore seleziona regione, confronto `eq/ne` e valore. Una nota indica il requisito della regione abitata e livello conoscenza almeno 2. `tempo.stagione` e `tempo.albe_alla_stagione` continuano a funzionare con gli stessi contratti precedenti. Schema catalogo **invariato** `miociv-unified-events/3.4`.

Atlante v5.21 usa chiave locale `miociv-atlante-catalogo-v521` con recupero conservativo della chiave v520 e di tutte le precedenti; nessun dato locale storico viene cancellato. Aggiornati titoli e nome dell'esportazione JSON; nel Gioco modificato il titolo descrittivo.

## Comportamenti protetti
- Un territorio disabitato non è selezionabile come fonte positiva della condizione regionale.
- Terreno e clima ignoti (`known < 2`) non attivano un evento.
- Nessun comando per modificare terreno, clima, piovosità, risorse, stagione o rigenerazione naturale.
- Nessun motore duplicato. `WorldGen`, `RegionEngine`, `FaunaEngine`, `FoodDistributionEngine`, `NutritionCohorts`, `WorkCustom`, `WorkCohorts`, `NativeSlots`, `EventAdapter` e i salvataggi restano nelle rispettive sorgenti originali. Nel Gioco cambia solo l'elenco di parametri riconosciuti dalla whitelist `UnifiedConditionBridge511` e il titolo HTML.

## Test realmente eseguiti — PASS
- Parsing V8 di 4 blocchi script Gioco e 9 Atlante: JavaScript e JSON validi.
- Contratti `UnifiedConditionBridge511.specs` identici in Gioco e Atlante (56 parametri).
- Test isolato con stato simulato e reader controllato: terreno e clima sconosciuti `known=1` non soddisfano le condizioni, entrambi soddisfano le condizioni con `known=2` e valori corrispondenti.
- Regione non abitata non soddisfa `regione.terreno`.
- Valore enum del clima non ammesso è rifiutato dalla validazione.
- I cataloghi base JSON di Atlante e Gioco rimangono identici: 16 eventi, schema 3.4.
- File candidati pubblicati sul repository e SHA di entrambi riletti.

## Test NON eseguiti
- Importazione manuale del JSON Atlante → Gioco.
- Visualizzazione e scelta effettiva dell'evento condizionato da un clima/terreno durante la partita.
- F5, persistenza e salvataggi reali, browser responsive, click dell'editor, test multitab.
- Regressioni complete dei sistemi del Gioco; vecchi workflow di GitHub Actions lunghi non avviati.
- Test di completa conoscenza territoriale sulle varie transizioni `r.known` reali anziché mock.

## Limiti / sviluppi successivi
Questo è il **primo incremento sicuro del blocco 8**: integra tre dimensioni ambientali già esistenti (stagione, terreno, clima). Non integra ancora condizioni basate su valori ecologici quantitativi o disponibilità naturale degli stock regionali, che richiedono ricognizione sul campo e contratti propri; né introduce effetti per modificare il clima. Non presentare il blocco 8 come copertura completa di tutte le componenti ambientali.

## Rischi e rollback
Letture del terreno/clima usano la conoscenza della regione per non rivelare informazioni ignote. Verificare manualmente la correttezza del livello 2 e gli ID territoriali in partita. Il rollback ripristina i due file candidati precedenti (Gioco v1.62.29 e Atlante v5.20). Esportare prima il JSON dalla v5.21: l'Atlante v5.20 non legge automaticamente la nuova chiave v521. Non promuovere i candidati senza approvazione e collaudo.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_20_FlowChart_Editor_Consolidato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_20_FlowChart_Editor_Consolidato_CANDIDATO.html)
- [MioCiv_Atlante_v5_21_Ambiente_Clima_Stagioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_21_Ambiente_Clima_Stagioni_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_29_Insediamenti_Atlante_v5_17_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_30_Ambiente_Clima_Stagioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_30_Ambiente_Clima_Stagioni_CANDIDATO.html)
