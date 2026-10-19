# Inventario dei 43 collegamenti nativi · Atlante v4.6 / Gioco v1.62.8 · CANDIDATO

**Stato:** audit non eseguibile. **Ufficiali invariati:** Gioco v1.61 e Atlante v3.1. Il precedente collaudo **5/5** confermato dall'utente riguarda esclusivamente Atlante v4.5 / Gioco v1.62.7.

**Gioco analizzato:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_8_Segnali_Nativi_Atlante_v4_6_CANDIDATO.html`, blob `cbf1a83206a28252668459e88a917225c1d28711`.
**Atlante analizzato:** `Atlante/Candidati/MioCiv_Atlante_v4_6_Segnali_Nativi_CANDIDATO.html`, blob `f9777690ffe7e8e57a7d6ab3ffb20ca3c6f38ad5`.
**Catalogo canonico:** `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_6_SEGNALI_NATIVE_CANDIDATO.json`, blob `aeaa89bc3a187c45444f0c9b0094778641c680bc`.

Inventario: **43** voci, di cui **20** decisionali e **23** non decisionali. **9** già nel catalogo come `native-presentation`; **34** ancora da migrare. Esiste inoltre **1 evento nuovo registry** («Il consiglio presso il fuoco»), che non fa parte delle 43 voci originali.

## Inventario completo

| # | ID nativo | Categoria | Scelte | Proprietario dell'attivazione | Stato | Rischio |
|---:|---|---|---:|---|---|---|
| 1 | `memoria-scorte` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 2 | `prima-voce` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | gia in catalogo 4 4 | alta |
| 3 | `oltre-visibile` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 4 | `primo-patto` | social | 6 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 5 | `primo-boccone` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 6 | `uno-molti` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | gia in catalogo 4 4 | alta |
| 7 | `confini` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 8 | `via-forza` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 9 | `peso-scelta` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 10 | `peso-riforma` | social | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 11 | `predatore-campo` | predator | 3 | PredatorIncidentEngine (fauna e attività realmente svolte) | da migrare | alta |
| 12 | `predatore-caccia` | predator | 3 | PredatorIncidentEngine (fauna e attività realmente svolte) | gia in catalogo 4 4 | alta |
| 13 | `predatore-raccolta` | predator | 3 | PredatorIncidentEngine (fauna e attività realmente svolte) | da migrare | alta |
| 14 | `campo-abbandonato` | return | 2 | abandonedReturnEvent | da migrare | alta |
| 15 | `criteri-guide` | social | 16 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 16 | `sped-sentiero` | expedition | 3 | triggerExpeditionEvent / EXP_EVENTS | gia in catalogo 4 4 | alta |
| 17 | `sped-acqua` | expedition | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 18 | `sped-orientamento` | expedition | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 19 | `sped-fauna` | expedition | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 20 | `sped-isolamento` | expedition | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 21 | `un-animale-nei-dintorni` | chronicle | 0 | note (invocazione dal motore nativo) | gia in catalogo 4 4 | bassa |
| 22 | `fame-cibo-disponibile-ma-protetto` | signal | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 23 | `la-vita-segue-il-suo-corso` | chronicle | 0 | note (invocazione dal motore nativo) | nuovo in catalogo 4 5 | bassa |
| 24 | `origine-esploratori` | origin | 0 | OriginEngine | da migrare | media |
| 25 | `origine-mandrie` | origin | 0 | OriginEngine | da migrare | media |
| 26 | `origine-nuove-terre` | origin | 0 | OriginEngine | da migrare | media |
| 27 | `origine-oltre-orizzonte` | origin | 0 | OriginEngine | da migrare | media |
| 28 | `rimedi-insufficienti` | signal | 0 | CommunitySignals / stato della simulazione | nuovo in catalogo 4 6 | media |
| 29 | `spedizione-richiede-attenzione` | signal | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 30 | `morale-fragile` | signal | 0 | CommunitySignals / stato della simulazione | nuovo in catalogo 4 6 | media |
| 31 | `tutorial-lavoro` | tutorial | 0 | WorkTutorial | da migrare | media |
| 32 | `condizioni-avverse` | exp-auto | 0 | resolveAutomaticExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 33 | `tracce-nel-territorio` | exp-auto | 0 | resolveAutomaticExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 34 | `materiali-superficiali-osservati` | exp-auto | 0 | resolveAutomaticExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 35 | `resoconto-spedizione` | report | 0 | showExpeditionReport | da migrare | media |
| 36 | `la-fame-si-avvicina` | signal-multi | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 37 | `il-cambio-di-stagione` | season | 0 | SeasonalPlanning | da migrare | media |
| 38 | `situazioni-correnti-v1-41` | signals-common | 0 | CommunitySignals.current | da migrare | media |
| 39 | `avvicinarsi-dell-inverno-v1-42` | signal | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 40 | `arrivi-ritorni-trasferimenti` | migration-chronicle | 0 | deliverMigration / deliverTransfer / abandoned-return | da migrare | media |
| 41 | `prede-non-trovate` | hunt-warning | 0 | HuntingWatch.step / current | da migrare | media |
| 42 | `prede-tornate` | hunt-return | 0 | HuntingWatch.step | da migrare | media |
| 43 | `prelievo-scorte-spedizione` | chronicle | 0 | note (invocazione dal motore nativo) | nuovo in catalogo 4 5 | bassa |

## La migrazione nuova (solo presentazione)

- **`rimedi-insufficienti`**: il motore `CommunitySignals.current` genera il segnale **Rimedi insufficienti per i feriti** quando `CommunitySignals.health()` trova insufficienti riserve medicinali rispetto al fabbisogno locale; `kind='population'`, `severity` rimangono native. Il catalogo non inventa feriti né modifica le risorse.
- **`morale-fragile`**: il motore `CommunitySignals.morale()` calcola `S.morale < 43` per il segnale **Lo spirito della comunità è fragile**; severità critical se `S.morale < 30`. Il catalogo non modifica morale o cronologia.

La nuova interfaccia applica il testo dopo `NativeSlots.bulletin(item)` e usa **il titolo originale** per scegliere l'ID: eventuali titoli personalizzati tramite vecchi slot non impediscono la mappatura. I valori base del catalogo sono `{{originale}}`, quindi mantengono il contenuto dinamico e le personalizzazioni precedenti. La personalizzazione esplicita nel nuovo Atlante ha precedenza sul vecchio slot.

## Avvertenze

- Le voci originali senza scelte non devono diventare automaticamente nuovi eventi attivabili; osservazioni e avvisi rimangono nei rispettivi motori.
- Registro ID/ordine 43/43 identico fra Atlante e gioco, senza migrazione automatica di tutti gli eventi.
- Fanno parte della linea **candidata** la scheda Markdown e il JSON di inventario; lo schema dell'inventario `miociv-native-inventory/1.0` non è mai un import eseguibile.
- La coppia v4.6/v1.62.8 richiede un collaudo manuale browser prima di ulteriori migrazioni.
