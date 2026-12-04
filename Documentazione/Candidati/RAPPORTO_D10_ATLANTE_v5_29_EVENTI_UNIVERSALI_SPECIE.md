# RAPPORTO D10 — Mio Civ · Atlante v5.29 / Gioco v1.62.55 CANDIDATI

**Data:** 20 ottobre 2026 · **STATO:** candidati tecnici, NON approvati né promossi.

## Fonti e catena di versione

- Repository ufficiale: `Mackfy1/mio-civ-le-prime-lune` (`main`).
- **Atlante di partenza:** `Atlante/Candidati/MioCiv_Atlante_v5_28_Pascolo_Mandrie_CANDIDATO.html`; blob Git `a7a3acab1c99d2f958aaeb5811595bdd7ef0aa48`.
- **Gioco di partenza:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_54_Cattura_Ricambio_Regionale_CANDIDATO.html`; blob Git `58b29166debc716efc32a9443c1504a8ddae89f5`.
- **Atlante nuovo:** `Atlante/Candidati/MioCiv_Atlante_v5_29_Eventi_Universali_Specie_CANDIDATO.html`; blob Git **`dd4a31d5fc4a39567bf9476c2c40c4f3de1944a4`**; commit finale `a4f565a0f31b0ba38c01b6d67f9ed6b554c0678d`.
- **Gioco nuovo:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_55_Eventi_Universali_Specie_CANDIDATO.html`; blob Git **`bf9563431df719f1d4ecb19dba76ddd6f6023ce5`**; commit finale `06fc30c1f2eb7fb025e8f6d91001b9704cca90e9`.
- Gioco ufficiale **v1.61** e Atlante ufficiale **v3.1** invariati. Resta intatta anche la candidata v5.28.
- La precedente linea **Atlante v3.2** creata per errore NON è stata utilizzata come base.

## Contratto di evento universale

Aggiunto all'editor un nuovo operatore `species.match`, che verifica contemporaneamente, **per la stessa specie**, i criteri:
- `target`: insediamento più popoloso (`main`) oppure regione abitata `r1`–`r10`.
- `species`: `any` oppure nome di una delle 23 specie realmente previste dalla fauna.
- `minCoexistDays`: 0–7200 albe; coabitazione **cumulativa** tra abitanti umani e fauna presente nella stessa regione.
- `minKnowledge`: 0–100; lettura di `S.speciesExperience.knowledge[speciesName]`.
- `requirePresence`: presenza regionale reale; quando richiesto, almeno un equivalente animale vivo.
- `requireHunted`: caccia reale in una precedente alba, usando `S.social.experiences.species[speciesName].hunted>0`. **Memoria della civiltà globale**, non soltanto della regione.
- `requireLocked`: richiedere lo stato di specie ancora da sbloccare.
- `minAptitude`: soglia 0–1 applicata alla **sola addomesticabilità esistente** in `EXCEL_FAUNA_MODEL.species`.

Il motore richiede comunque una **identificazione locale affidabile** della specie: nessuna specie nascosta nello stato ecologico viene rivelata al giocatore per effetto di un evento narrativo.

L'Atlante offre un nuovo tipo di operazione `breeding.unlock`, parametrizzato per via `preda | commensale | diretta`. L'azione opera esclusivamente su `S.domestication.species[nome]`, con aggiornamento dello sblocco generale. Non crea animali, non aumenta arbitrariamente la competenza, non anticipa generazioni e non accredita progressi biologici.

La compatibilità qualitativa fra specie e via è classificata attraverso **liste editoriali**, senza introdurre un ulteriore coefficiente biologico. La classificazione è conservativa ma necessita revisione contenutistica per la plausibilità storica e il «realismo alternativo» delle specie difficili.

## Struttura, migrazione ed esecuzione

- Schema catalogo `miociv-unified-events/3.5`; l'importazione del precedente schema `3.4` viene migrata in modo dichiarativo conservativo.
- Catalogo v5.29 include l'evento esempio `presenza-ormai-familiare`, con 3 scelte, `{{specie}}` e tutti i parametri modificabili dall'editor.
- Nuova chiave locale editor `miociv-atlante-catalogo-v529`, con lettura delle modifiche esistenti v5.28 e precedenti **senza cancellarle**. Per una sessione v5.28 migrata è aggiunto il modello v5.29 solo se non esiste già; se il modello è eliminato intenzionalmente nella v5.29 non viene reinserito.
- Per il gioco, nuova area persistente `S.speciesCoexistDays[regionId][speciesName]`, aggiornata una sola volta per alba, solo con insediamento abitato e presenza animale regionale. Il salvataggio con dati vecchi parte da zero: **non si fabbrica cronologia retroattiva**.
- Nuovi eventi vengono schedulati con ledger per `eventId@speciesName`, senza interferire con ledger storici `eventId`; limite «once» vale **una volta per specie**, anche se la precedente scelta non ha sbloccato l'allevamento.
- Token dinamico `{{specie}}` risolto nel testo e nelle scelte in gioco. Il record pendente salva `speciesName` e `ledgerId` per mantenere identità dopo salvataggio/ricaricamento.
- Eventi e pacchetti rimangono disabilitati fino a **importazione e attivazione esplicite del catalogo nel gioco candidato**. Lo schema 3.5 non è eseguibile nel gioco ufficiale v1.61.
- Le 43 schede documentali storiche dell'Atlante e i contratti dei testi nativi sono conservati; 17 eventi nel catalogo unificato v5.29 (16 dalla base v5.28, 1 esempio nuovo).

## Test realmente eseguiti

1. Parsing completo degli script incorporati nelle candidate GitHub: **Gioco 1 script JS + 3 JSON, Atlante 5 JS + 4 JSON: PASS**.
2. **19 controlli funzionali sul codice vero**, estratto dalla candidata del gioco: selezione Capra, risoluzione con sblocco per Capra, progressione separata Mucca, declino per Mucca, assenza di nuova ricorrenza, blocco del Lupo sulla via `preda`, sostituzione token, nessun trasferimento fittizio di animali, nessun incremento di conoscenza, ledger separati. **PASS**.
3. **10 controlli reali sul validatore Atlante:** accettazione schema 3.5, 17 eventi, esempio, compatibilità Capra e incompatibilità Lupo per `preda`, migrazione da schema 3.4, rifiuto di soglie negative, rifiuto di sblocchi privi di `species.match`, evento a specie fissa. **PASS**.
4. **6 controlli sul frammento reale di conteggio albe** estratto dal gioco: 23 specie per 360 albe condivise, doppia chiamata nella stessa alba senza doppio conteggio, assenza di avanzamento nelle regioni disabitate, assenza di incremento senza fauna, ripresa normale su specie rimaste. **PASS** (722 chiamate simulate al frammento, non 722 simulazioni complete).
5. Analisi statica conservativa: restano presenti WorldGen, RegionEngine, FaunaEngine, CivEngine, LivestockEngine, SpeciesExperience, DomesticationProgressA, CaptureEngine, NutritionCohorts, FoodDistributionEngine, SocialEngine, EventAdapter, NativeSlots, NativeNarratives e UnifiedCatalog44. **PASS per presenza, non equivalente a test di regressione funzionale**.

## Test NON eseguiti e limiti

- **Non** è stato eseguito un ciclo reale completo in Chromium con interfaccia e salvataggi reali; l'integrazione end-to-end degli HTML va collaudata manualmente.
- I test del motore hanno eseguito funzioni originali estratte dagli HTML pubblicati con dipendenze regionali simulate (mock), NON hanno validato ogni sottosistema del gioco.
- Non è stato importato un vero salvataggio v1.61 di un utente. Normalizzazione e migrazione sono state esaminate a livello statico/isolato, non collaudate su browser autentico.
- Le liste di vie biologicamente ammissibili sono una prima proposta narrativa da rivedere per ciascuna specie.
- La conoscenza è condivisa nella civiltà; la cattura storica è globale, mentre presenza e convivenza sono regionali. Questa scelta rispecchia i dati disponibili e può essere affinata.
- Il contatore misura albe **cumulative** di coabitazione, non necessariamente consecutive né interazioni pacifiche osservate; se si vuole la convivenza consecutiva o attiva occorrerà una meccanica separata.
- Il gioco continua a usare la formula di domesticazione biologica provvisoria v1.62.54; questa modifica NON la sostituisce.
- Nel gioco ufficiale v1.61 i nuovi effetti e controlli di specie **non sono importabili/eseguibili**.

## Passi di collaudo per l'utente

1. Aprire l'Atlante v5.29, nella sezione Catalogo unificato, scegliere `presenza-ormai-familiare`; modificare Y, X e opzioni; esportare il JSON.
2. Aprire **soltanto il gioco candidato v1.62.55**; importare il JSON e attivare esplicitamente gli eventi nuovi.
3. Con animali identificati, coabitazione sufficiente, conoscenza adeguata e catture storiche, verificare scelta e sblocco per la specie selezionata.
4. Ripetere con seconda specie; verificare registro separato e salvataggi, poi testare condizioni non soddisfatte.
5. Non promuovere né sovrascrivere alcun file ufficiale prima dell'approvazione del collaudo.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_28_Pascolo_Mandrie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_28_Pascolo_Mandrie_CANDIDATO.html)
- [MioCiv_Atlante_v5_29_Eventi_Universali_Specie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_29_Eventi_Universali_Specie_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_55_Eventi_Universali_Specie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_55_Eventi_Universali_Specie_CANDIDATO.html)
