# Mio Civ — Rapporto tecnico candidato Atlante v5.8 / Gioco v1.62.20

**Data:** 19 ottobre 2026. **Branch:** `main`. **Stato:** CANDIDATI, NON PROMOSSI.

## Basi esatte e documentazione consultata

Letti su GitHub prima delle modifiche `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_7_Gioco_v1_62_19_CANDIDATO.md`.

- Gioco base `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_19_Regionale_Riserve_Atlante_v5_7_CANDIDATO.html` — blob `348696ed24b3af0602fae7115e0bfd7043f568c6`.
- Atlante base `Atlante/Candidati/MioCiv_Atlante_v5_7_Regionale_Riserve_CANDIDATO.html` — blob `19ccd3929ac1bc1af8df8f5483532cbac51ff1ba`.
- Cataloghi base ed esempio v5.7, recuperati da `main`.

## Obiettivo implementato

Aggiungere effetti dichiarativi di **arrivo/partenza di abitanti** nelle decisioni dell'Atlante, conservando la distribuzione per **età mensile e sesso**. Nessun evento può modificare soltanto il totale `pop` senza riallineare le coorti. La nuova azione non rappresenta automaticamente nascite o decessi.

Schema **`miociv-unified-events/2.5`**:
```json
{"op":"population.delta","value":3,"target":"r1","sex":"f","band":"16-49"}
```
- `value`: intero diverso da zero da **−100 a +100**. Positivo = nuovi arrivi; negativo = partenze.
- `target`: `main` (insediamento abitato più popoloso) oppure `r1`…`r10`; solo insediamenti effettivamente abitati, niente trasporto implicito da un territorio all'altro.
- `sex`: `m`, `f`, come le coorti del motore. Non sono supportate assegnazioni generiche a sessi casuali da eventi JSON.
- `band`: `0-5`, `6-11`, `12-15`, `16-49`, `50-59`, `60+`. Sono le sei fasce native del motore.
- I campi sono obbligatori, senza proprietà aggiuntive. Operazioni sconosciute o valori non ammessi vengono rifiutati; non è eseguito codice da cataloghi JSON.

## Codice Gioco modificato

- **`DemographicEventDelta58`** (nuovo): verifica formato dichiarativo, regione abitata, coerenza di `ageMonths`, `sexMonths` e `pop`, disponibilità del sesso/fascia richiesta.
- Arrivi: crea un manifesto di persone intere distribuite nei mesi della fascia tramite la routine esistente **`DemographyV119.distribute`** e applica l'ingresso mediante **`DemographyV119.add`**. Il sesso non è randomizzato. La media del debito nutrizionale delle nuove persone è inizializzata a zero: si tratta di una *convenzione esplicita*, non di una memoria pregressa ricostruita.
- Partenze: usa **`DemographyDiscrete.choose`** per selezionare in modo riproducibile solo individui disponibili della fascia e del sesso richiesti; aggiorna `sexMonths`, poi usa **`DemographySex.sync`** per riconciliare `ageMonths`, giovani/adulti e totale. Le celle nutrizionali svuotate non trattengono debiti fantasma.
- Dopo le modifiche il modulo verifica il nuovo totale e aggiorna la media del debito se è presente `nutritionMonths`, poi passa da **`HealthEngine.normalize`**.
- **`UnifiedCatalogRules44`** (immutato per nativi, rafforzato per nuove operazioni): adotta lo schema 2.5, ammette e normalizza i cataloghi 2.0, 2.1, 2.2, 2.3 e 2.4. **`UnifiedCatalog44.importable`** include anche 2.4.
- **`EventLab.commit`**: mantiene una copia integrale dello stato, valida ogni azione, applica le conseguenze solo alla copia, salva `localStorage` e successivamente sostituisce `S`. Nuovo registro di audit nel ledger: `demographicChanges`; mantiene `resourceChanges` e la protezione una tantum. Se un'azione fallisce, nessuna delle azioni già simulate viene confermata.
- Anteprima tecnica: il Gioco può simulare gli effetti demografici e delle scorte sulla copia dello stato corrente.
- Restano invariati il significato dei ledger, le chiavi di salvataggio e i comportamenti degli eventi nativi.

## Atlante v5.8

- Nuova azione guidata **«＋ Abitanti»** con quantità firmata, scelta del sesso, della fascia e del villaggio.
- Interfaccia senza necessità di scrivere JSON. I campi di tipo e le quantità vengono validati con lo stesso codice `UnifiedCatalogRules44` del Gioco.
- Anteprima per insediamenti di prova con scorte e coorti simulate modificabili. Il modulo di simulazione del solo Atlante visualizza le conseguenze aggregate e verifica la disponibilità del sesso/fascia; non pretende di generare l'identica selezione dei mesi d'età che farebbe il Gioco su una partita reale.
- Chiave locale nuova `miociv-atlante-catalogo-v58` con recupero conservativo delle versioni v57, v56 e v44. Nessuna cancellazione dei progetti precedenti.
- Nuovo catalogo base 2.5 (16 eventi), catalogo demo 2.5 (22 eventi). I due eventi aggiuntivi sono: **«Viandanti al confine»** (+3 femmine adulte e +2 maschi adulti presso `main`) e **«La partenza delle cercatrici»** (−2 femmine adulte da `r1`); entrambi presentano alternative senza conseguenze.

## Test realmente eseguiti — risultati

**53/53 verifiche PASS** mediante caricamento isolato dei moduli JavaScript estratti dagli HTML candidati effettivamente pubblicati:
- Parsing V8: Atlante 5 script JS + 4 JSON, Gioco 1 JS + 3 JSON.
- Il validatore `UnifiedCatalogRules44` è identico testualmente nei due HTML.
- Accettazione cataloghi 2.0, 2.1, 2.2, 2.3, 2.4, 2.5 e verifica dei 22 eventi demo. Prove dei legacy mediante fixture derivate dai dati ufficiali; **non** file personali storici del browser.
- Rifiuto di 0, decimali, oltre limite, sesso/fascia non ammessi, target globali/arbitrari, proprietà o azioni sconosciute.
- **Moduli nativi reali estratti da GitHub** `DemographyV119`, `DemographySex`, `DemographyDiscrete` e `NutritionCohorts` in fixture con dipendenze controllate: arrivi, partenze, preservazione del totale mensile e sessuale, media del debito, prelievi insufficienti, sesso inesistente, territori disabitati e arrivi nella fascia 60+.
- Confronto di 19 moduli fondamentali con il Gioco v1.62.19, tutti **identici testualmente**: `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `HungerEngine`, `SocialEngine`, `PredatorIncidentEngine`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `UnifiedEventDispatcher`, `CivEngine`, `DemographyV119`, `DemographySex`, `FaunaEngine`, `WorkEngine`, `RegionEngine`, `OriginEngine`, `NativeContracts53`.

**9/9 verifiche aggiuntive PASS** sulla reale routine **`EventLab.commit`** estratta dall'HTML pubblicato, con fixture di dipendenze dichiarate: ingresso reale nelle coorti (+2), ledger `done`, audit `demographicChanges`, cronaca, chiusura `pending`, corrispondenza col salvataggio, mancata riapplicazione di una scelta, salvataggio fallito e assenza di mutazioni dopo tale fallimento.

**Totale: 62/62 verifiche isolate superate.**

**NON ESEGUITI:** avvio integrale nel browser reale, import/export manuale nell'interfaccia, F5 su una partita reale personalizzata, regressione di tutti i casi combinati di nutrizione, lavoro, predatori e spedizioni, simulazione di 30 albe sulla nuova versione, test di 100 e 360 albe (sospesi per decisione dell'utente). Non usare i precedenti risultati Playwright della v1.62.17 come attestazione della v1.62.20.

## Rischi e limitazioni aperte

1. Arrivi e partenze sono eventi esterni: non modificano direttamente indicatori di nascite, morti o trasferimenti. Non esiste un archivio dei viandanti partiti oltre al ledger e alle cronache degli eventi.
2. I nuovi arrivi ricevono **debito alimentare iniziale zero** nel manifesto; questo modello non descrive migranti già denutriti. Non viene creato cibo per i nuovi arrivati, e il fabbisogno aumenta al successivo calcolo alimentare del motore.
3. Le partenze campionano persone nel gruppo selezionato; non scelgono individui persistenti, professioni o biografie. Può essere raggiunta popolazione zero in un insediamento; l'azione non fonda una nuova comunità su territori disabitati.
4. Per salvataggi malformati con coorti non inizializzate l'azione viene rifiutata anziché ricostruire arbitrariamente una popolazione. La normale migrazione di `normalizeSave()` resta al suo posto.
5. L'anteprima dell'Atlante usa coorti *dimostrative*: se una partita ha composizione diversa, l'applicabilità reale deve essere controllata nel Gioco.
6. Il sistema resta atomico nella singola scheda/salvataggio `localStorage`; non esiste una transazione cross-tab.
7. Alcuni test hanno usato mock di `HealthEngine.normalize` o altri servizi per isolare il codice demografico: le prove PASS non equivalgono a una regressione integrata di tutti i moduli.

## Mini test manuale proposto

1. Aprire Atlante v5.8. Importare il catalogo dimostrativo 2.5, selezionare **«Viandanti al confine»**, verificare i due effetti `+3` femmine 16–49 / `+2` maschi 16–49. Modificare le quantità di prova e verificare anteprima.
2. Esportare il catalogo dall'Atlante; importarlo nel Gioco candidato v1.62.20 e **attivare i nuovi eventi**.
3. Alla decisione «Viandanti al confine», scegliere **«Accogliere tre donne e due uomini adulti»**. Il totale dell'insediamento destinatario deve crescere di **5**, rispettando l'età/sesso; non deve comparire un corrispondente +5 alle nascite naturali.
4. Alla «Partenza delle cercatrici» provare −2 donne adulte da r1: cambia la popolazione solo se ci sono abbastanza residenti nella categoria. Con disponibilità insufficiente la scelta deve essere rifiutata e deve restare disponibile l'alternativa senza costi.
5. Verificare dopo **F5** che la modifica resti salvata e non sia applicata una seconda volta. Provare su copia di partita, non sul salvataggio personale principale.

## Consegna e rollback

- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_8_Demografia_CANDIDATO.html`
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_20_Demografia_Atlante_v5_8_CANDIDATO.html`
- Catalogo base: `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_8_DEMOGRAFIA_CANDIDATO.json`
- Catalogo esempio: `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_8_DEMOGRAFIA_CANDIDATO.json`
- Rapporto: `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_8_Gioco_v1_62_20_CANDIDATO.md`

Per rollback, usare la precedente coppia candidata **Atlante v5.7 / Gioco v1.62.19**. Il catalogo 2.5 non va importato nelle precedenti candidate; lo schema precedente 2.4 è ancora supportato dalla nuova coppia.

**Nessuna promozione:** file ufficiali Gioco v1.61 e Atlante v3.1, `STATO_PROGETTO.md` e `MANIFEST.json` rimasti inalterati.

## Riscontro manuale positivo — 19 ottobre 2026

Dopo la consegna delle candidate **Atlante v5.8 e Gioco v1.62.20**, l'utente ha comunicato **«ok funziona»** in risposta alla prova manuale proposta sui nuovi effetti demografici. Registrato come **riscontro manuale positivo dell'utente** sull'incremento; la risposta non specifica i valori misurati di ogni coorte, né documenta separatamente F5, salvataggi personalizzati, importazioni storiche o casi limite. Non attribuire automaticamente a questi sottotest lo stato “verificato manualmente”.

Restano validi i **62/62 controlli automatici isolati** documentati nel presente rapporto. La coppia v5.8/v1.62.20 resta **CANDIDATA**, non promossa. Nessuna modifica alle versioni ufficiali (Gioco v1.61, Atlante v3.1), a `MANIFEST.json` o a `STATO_PROGETTO.md`.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_7_Regionale_Riserve_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_7_Regionale_Riserve_CANDIDATO.html)
- [MioCiv_Atlante_v5_8_Demografia_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_8_Demografia_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_19_Regionale_Riserve_Atlante_v5_7_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_19_Regionale_Riserve_Atlante_v5_7_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_20_Demografia_Atlante_v5_8_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_20_Demografia_Atlante_v5_8_CANDIDATO.html)
