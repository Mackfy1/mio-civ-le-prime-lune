# Inventario tecnico — 43 voci native dell’Atlante — v4.5 CANDIDATO

**Data:** 19 ottobre 2026. **Stato:** audit non eseguibile, nessuna promozione. **Fonte:** registri `NativeSlotRegistry` del gioco e `NATIVE_SLOT_REGISTRY` dell’Atlante (43/43 e contenuti identici).

**Sorgente gioco:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_7_Cronache_Native_Atlante_v4_5_CANDIDATO.html` (blob `d1b7a74291f56d22c0d9b562121a148d092e0fc9`).
**Sorgente Atlante:** `Atlante/Candidati/MioCiv_Atlante_v4_5_Cronache_Native_CANDIDATO.html` (blob `aa3fb3fe7256264ed6e6bf7aad56a20e272b662c`).

**Nota critica:** 43 ID non equivalgono a 43 decisioni; 20 voci hanno scelte e 23 sono cronache, avvisi o presentazioni automatiche. Le condizioni di attivazione non sono codificate nel registro degli slot: restano nel motore corrispondente. Le colonne “owner” identificano il percorso da esaminare, non certificano condizioni individuali testate.

## Elenco completo

| N. | ID stabile | Tipo | Scelte | Origine / gestore | Stato | Rischio |
|---:|---|---|---:|---|---|---|
| 1 | `memoria-scorte` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 2 | `prima-voce` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | gia in catalogo 4 4 | alta |
| 3 | `oltre-visibile` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 4 | `primo-patto` | Decisione sociale | 6 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 5 | `primo-boccone` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 6 | `uno-molti` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | gia in catalogo 4 4 | alta |
| 7 | `confini` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 8 | `via-forza` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 9 | `peso-scelta` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 10 | `peso-riforma` | Decisione sociale | 4 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 11 | `predatore-campo` | Decisione su predatore | 3 | PredatorIncidentEngine (fauna e attività realmente svolte) | da migrare | alta |
| 12 | `predatore-caccia` | Decisione su predatore | 3 | PredatorIncidentEngine (fauna e attività realmente svolte) | gia in catalogo 4 4 | alta |
| 13 | `predatore-raccolta` | Decisione su predatore | 3 | PredatorIncidentEngine (fauna e attività realmente svolte) | da migrare | alta |
| 14 | `campo-abbandonato` | Decisione di ritorno | 2 | abandonedReturnEvent | da migrare | alta |
| 15 | `criteri-guide` | Decisione sociale | 16 | SocialEngine (condizioni definite nelle funzioni native) | da migrare | alta |
| 16 | `sped-sentiero` | Decisione di spedizione | 3 | triggerExpeditionEvent / EXP_EVENTS | gia in catalogo 4 4 | alta |
| 17 | `sped-acqua` | Decisione di spedizione | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 18 | `sped-orientamento` | Decisione di spedizione | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 19 | `sped-fauna` | Decisione di spedizione | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 20 | `sped-isolamento` | Decisione di spedizione | 3 | triggerExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 21 | `un-animale-nei-dintorni` | Cronaca nativa | 0 | note (invocazione dal motore nativo) | gia in catalogo 4 4 | bassa |
| 22 | `fame-cibo-disponibile-ma-protetto` | Segnale contestuale | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 23 | `la-vita-segue-il-suo-corso` | Cronaca nativa | 0 | note (invocazione dal motore nativo) | nuovo in catalogo 4 5 | bassa |
| 24 | `origine-esploratori` | Prologo/origine | 0 | OriginEngine | da migrare | media |
| 25 | `origine-mandrie` | Prologo/origine | 0 | OriginEngine | da migrare | media |
| 26 | `origine-nuove-terre` | Prologo/origine | 0 | OriginEngine | da migrare | media |
| 27 | `origine-oltre-orizzonte` | Prologo/origine | 0 | OriginEngine | da migrare | media |
| 28 | `rimedi-insufficienti` | Segnale contestuale | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 29 | `spedizione-richiede-attenzione` | Segnale contestuale | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 30 | `morale-fragile` | Segnale contestuale | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 31 | `tutorial-lavoro` | Tutorial | 0 | WorkTutorial | da migrare | media |
| 32 | `condizioni-avverse` | Osservazione automatica spedizione | 0 | resolveAutomaticExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 33 | `tracce-nel-territorio` | Osservazione automatica spedizione | 0 | resolveAutomaticExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 34 | `materiali-superficiali-osservati` | Osservazione automatica spedizione | 0 | resolveAutomaticExpeditionEvent / EXP_EVENTS | da migrare | alta |
| 35 | `resoconto-spedizione` | Resoconto | 0 | showExpeditionReport | da migrare | media |
| 36 | `la-fame-si-avvicina` | Segnale multi-variante | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 37 | `il-cambio-di-stagione` | Riepilogo stagionale | 0 | SeasonalPlanning | da migrare | media |
| 38 | `situazioni-correnti-v1-41` | Wrapper segnali | 0 | CommunitySignals.current | da migrare | media |
| 39 | `avvicinarsi-dell-inverno-v1-42` | Segnale contestuale | 0 | CommunitySignals / stato della simulazione | da migrare | media |
| 40 | `arrivi-ritorni-trasferimenti` | Cronaca movimenti | 0 | deliverMigration / deliverTransfer / abandoned-return | da migrare | media |
| 41 | `prede-non-trovate` | Avviso caccia | 0 | HuntingWatch.step / current | da migrare | media |
| 42 | `prede-tornate` | Cronaca ripresa caccia | 0 | HuntingWatch.step | da migrare | media |
| 43 | `prelievo-scorte-spedizione` | Cronaca nativa | 0 | note (invocazione dal motore nativo) | nuovo in catalogo 4 5 | bassa |

## Contratti e cautele verificati

- **`memoria-scorte`:** Scelta e memoria del primo orientamento sulle scorte; preservare StockEngine e i valori selezionati.
- **`primo-patto`:** Sei scelte native; eccezioni scene-scarcity / scene-hunting / scene-default collegate al testo dinamico.
- **`primo-boccone`:** Coinvolge diritto alimentare: preservare FoodDistributionEngine e NutritionCohorts.
- **`uno-molti`:** Terza scelta con ID storico e significato di precedenza ai cacciatori effettivamente assegnati.
- **`predatore-caccia`:** Il luogo dipende dal lavoro di caccia effettivamente assegnato; non modificare attivazione.
- **`campo-abbandonato`:** Flusso autonomo di decisione obbligatoria sul campo e rientro.
- **`criteri-guide`:** Sedici ID tecnici suddivisi in quattro istituzioni: non appiattirli in un'unica sequenza visibile.
- **`sped-sentiero`:** Testi diversi per fase viaggio/ritorno; effetto resta nel motore spedizioni.
- **`un-animale-nei-dintorni`:** Già nel catalogo come presentazione, senza azioni.
- **`la-vita-segue-il-suo-corso`:** La funzione tick genera la cronaca al giorno divisibile per 28; solo presentazione migrata.
- **`condizioni-avverse`:** Può aggiungere ritardo e osservazioni di spedizione; solo il testo è collegabile.
- **`tracce-nel-territorio`:** L'osservazione automatica può registrare conoscenza della fauna.
- **`materiali-superficiali-osservati`:** L'osservazione automatica può registrare conoscenza dei materiali.
- **`la-fame-si-avvicina`:** Un ID per due titoli storici distinti: non fare corrispondenza soltanto per titolo.
- **`il-cambio-di-stagione`:** Il testo usa il numero di albe alla stagione successiva; mantenere i valori dinamici.
- **`situazioni-correnti-v1-41`:** Trasformazione comune su più segnali: rischio di applicare patch due volte.
- **`arrivi-ritorni-trasferimenti`:** L'ID copre più messaggi nativi; non imporre un titolo unico.
- **`prede-non-trovate`:** Le segnalazioni richiedono lavoro reale e sequenze di tentativi; non introdurre attivazioni autonome.
- **`prede-tornate`:** Viene prodotta dopo la ripresa delle catture documentata da HuntingWatch.
- **`prelievo-scorte-spedizione`:** Cronaca prodotta dopo apertura delle riserve per una spedizione; gestione reale delle risorse intatta.

## Gruppi incrementali proposti

1. **Già verificati prima della v4.5:** cinque contratti (`prima-voce`, `uno-molti`, `predatore-caccia`, `sped-sentiero`, `un-animale-nei-dintorni`). Motori e handler conservati.
2. **Prima migrazione candidata v4.5:** `la-vita-segue-il-suo-corso` e `prelievo-scorte-spedizione`, solo presentazione della cronaca; nessuna condizione o operazione JSON nuova.
3. **Prossimo gruppo consigliato (NON eseguito):** pochi segnali semplici generati da `CommunitySignals`, uno per volta, confrontando titoli, template, priorità `NativeSlots` e risultati prima/dopo.
4. **Gruppi successivi:** decisioni native con scelte (sociali, predatori, spedizioni), ciascuno con ID/ordine/risultato storico; ultimo `primo-patto` e `criteri-guide` per le diramazioni speciali.

## Regole di migrazione

- Il catalogo gestisce definizioni **presentazionali**; l'attivazione e l'effetto originario restano esattamente dove sono.
- Non convertire `signal`, `chronicle`, `exp-auto`, `origin`, `report`, `tutorial` in decisioni nuove per il solo fatto di essere nel registro.
- ID, ordine delle scelte e handler rimangono invariati. Non risolvere più volte lo stesso evento.
- Per ogni gruppo, confrontare sintassi, salvataggi, JSON import/export, testi dinamici e casi di valore storico `{{originale}}`.
- Il JSON inventario usa il formato `miociv-native-inventory/1.0` **non importabile** e non eseguibile.
