# Mio Civ — Rapporto tecnico candidato Atlante v5.5 / Gioco v1.62.17

**19 ottobre 2026 — SOLO CANDIDATO, NON PROMOSSO.** Repository `Mackfy1/mio-civ-le-prime-lune`, ramo `main`.

## Base verificata
Atlante v5.4 aggiornato con anteprima interattiva (blob `aec2e46dc3375c50fcfa08bbfc2ed7ab034f789d`), Gioco v1.62.16 (blob `b70e99f3709d5f66eb96200347db9c9eea72a63e`). Documenti consultati: `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json` e rapporto candidato v5.4. Versioni ufficiali **inalterate**: gioco v1.61, Atlante v3.1. Ultima coppia con approvazione manuale: v5.1 / v1.62.13.

## File nuovi
- `Atlante/Candidati/MioCiv_Atlante_v5_5_Condizioni_Risorse_CANDIDATO.html` (blob `2a7cb5f3054e4d104a0d9eabc9f214824637d755`).
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_17_Condizioni_Risorse_Atlante_v5_5_CANDIDATO.html` (blob `7224f2b09f4b890f8fb1e455708a56f4651ff405`).
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_5_CONDIZIONI_RISORSE_CANDIDATO.json` (blob `279741073849bd3f8d38adc0bca1198a407a438c`).
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_5_SOGLIE_SCORTE_CANDIDATO.json` (blob `f7a3cc5f2a18c2dc2a33a15089378d0d9be5c59b`).

## Funzioni modificate e novità
Contratto dati dichiarativo `miociv-unified-events/2.2`. `UnifiedCatalogRules44.clean` accetta schemi 2.0, 2.1 e 2.2 e fino a cinque condizioni distinte. Sono disponibili `day.lte`, `population.lte` e otto condizioni sulle scorte (`stock.food`, `stock.wood`, `stock.material`, `stock.medicinal`; ognuna con `.gte` e `.lte`). Le condizioni 2.1 restano invariate.

Nuovo `UnifiedCatalogFacts55.stocks`: legge e somma in modo non mutante i valori regionali di `food`, `wood`, `material`, `medicinal` da `S.regions`. Questa è una quantità globale di scorta presente nelle regioni e **non** la disponibilità alimentare per coorte dopo l'applicazione del diritto alimentare o delle razioni. `EventLab.evaluateNow` e `EventLab.manager` passano i dati reali a `EventLabRules.preview`, che interpreta in modo tipizzato `.gte` e `.lte`.

Editor Atlante: selettore guidato per tutte le quattordici condizioni, massimo cinque condizioni per evento, e anteprima interattiva con alba, popolazione, morale, cibo, legname, materiali e medicinali. I sette valori di prova non toccano la partita. Il catalogo esterno di base conserva i 15 eventi nativi e il registry originario. L'esempio contiene due ulteriori eventi: cronaca automatica sul cibo rimasto e decisione sul legname.

`UnifiedCatalog44.importable` accetta anche i cataloghi 2.1, migrandoli nella nuova coppia; importare un file 2.2 nella vecchia v5.4 non è supportato. I ledger, `EventLab.commit`, le regole di applicazione del morale, le meccaniche native, i salvataggi e la loro chiave restano invariati.

## Test tecnici realmente eseguiti
- Parsing con V8 dei **5 script JS e 4 JSON embedded** dell'Atlante, e **1 JS e 3 JSON embedded** del Gioco: superato.
- Validazione catalogo base (16 record) ed esempio (20 record), con entrambi i validatori Atlante/Gioco: superato.
- Migrazione in isolamento del catalogo 2.1 e 2.0, 16 record conservati in entrambi: superato.
- Anteprima isolata delle condizioni di scorta: cibo 81 con `<=80` fallisce, cibo 80 supera, legname 18 con `>=10` supera e legname 9 fallisce; popolazione 61 con massimo 60 fallisce: superato.
- Evento con cinque condizioni distinte: validato.
- Rifiuto di un'azione sconosciuta `eval` e di una condizione sconosciuta `stock.gold.gte`: superato.
- JSON incorporati con schema 2.2 coerenti con il catalogo esterno: superato.

**Non eseguiti:** test DOM/browser, salvataggi personali reali, attivazione end-to-end delle nuove cronache e decisioni durante albe vere, verifiche di persistenza cross-session, regressione generale del motore. I test della v5.4 documentati nel rapporto precedente non sono attribuiti alla nuova versione.

## Sei test manuali da eseguire
1. Nell'Atlante creare una decisione e una cronaca con nuove condizioni di scorta e verificare editor, titoli, scelta degli operatori e limite delle cinque condizioni.
2. Provare i sette valori dell'anteprima, verificando i confini esatti senza mutare la partita.
3. Esportare il JSON 2.2; importarlo nel Gioco v1.62.17 e provare anche importazione 2.1 e 2.0.
4. Abilitare gli eventi nuovi, in una partita di prova, e raggiungere il requisito della cronaca: verificare singola emissione, ledger, mancata ripetizione dopo salvataggio/ricarica.
5. Provare la decisione basata sul legname: verificare pending, scelta, morale e cronaca una volta soltanto; ricaricare.
6. Provare su backup di salvataggi precedenti e controllare eventi nativi, predatori, spedizioni, popolazione, `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, decisioni e salvataggi. Rimangono inoltre pendenti le prove delle candidate v5.2–v5.4.

## Limitazioni, rischi, rollback
Le soglie sono **globali**, non regionali. Non sono supportate ripetizioni automatiche dello stesso evento: il ledger continua a consumare l'ID una volta. Le condizioni di scorta non prelevano, non assegnano e non modificano risorse: le nuove operazioni sulle risorse richiedono contratti separati. Soglie intere da zero a un milione; il motore confronta i quantitativi numerici reali, l'anteprima richiede interi. Le personalizzazioni JSON e salvataggi vanno sottoposti a backup prima di prove manuali.

Per rollback usare Atlante v5.4, Gioco v1.62.16 e catalogo 2.1, tutti conservati. Nessuna modifica a `STATO_PROGETTO.md`, `MANIFEST.json` o agli HTML ufficiali.

## Aggiornamento prove manuali — 19 ottobre 2026 (conferme dell'utente)

**Ambiente:** Atlante v5.5 / Gioco v1.62.17, catalogo dimostrativo importato con soglie di prova; verifiche riferite dall'utente durante la sessione, non automatizzate dall'IA. Versioni ancora candidate.

| Verifica osservata | Esito dichiarato | Limite della conferma |
|---|---|---|
| Anteprima della cronaca `scorte-che-si-assottigliano`, alba minima 2 e scorta cibo al massimo 1.000.000 | **Confermato visivamente**: nell'Atlante indica «CONDIZIONI SODDISFATTE» con valori di prova alba 14 e cibo 160 | Non verifica ancora i confini delle soglie (es. 80/81) né tutte le famiglie di condizioni |
| Emissione reale della cronaca «Le provviste si assottigliano» nel Gioco | **SUPERATO secondo conferma dell'utente**: la voce è comparsa in cronaca dopo il test in partita | Soglia del cibo volutamente elevata per renderla raggiungibile; non misura comportamento con scarsità reale |
| Assenza di duplicazione della cronaca mentre la partita continua | **SUPERATO secondo conferma dell'utente**: «non riappare» | Non è esplicitamente confermata la prova di refresh/ricarica pagina o persistenza fra sessioni |
| Attivazione della decisione «Il consiglio della legna» | **SUPERATO secondo conferma dell'utente**: si presenta con le scelte | Non sono state registrate misure tecniche del ledger |
| Scelta «Prepararsi insieme» | **SUPERATO secondo conferma dell'utente**: il morale aumenta, appare la cronaca «Il villaggio si è organizzato per usare il legname con prudenza.» e la decisione non si ripresenta | La persistenza dopo refresh e la regressione complessiva restano da verificare |

**Ancora pendenti e non dichiarati superati:** esportazione/importazione di un catalogo 2.0 e 2.1 reale con dati storici; verifica completa delle 14 condizioni con test di confine; assenza di duplicati dopo refresh o ripristino da salvataggio; regressione di popolazione, lavoro, nutrizione, distribuzione alimentare, predatori e spedizioni; conferme manuali pregresse delle coppie v5.2–v5.4.

**Nessuna promozione:** ufficiali invariati Gioco v1.61 e Atlante v3.1; `STATO_PROGETTO.md` e `MANIFEST.json` non modificati.

## Aggiornamento ulteriore — conferma manuale dopo ricaricamento (19 ottobre 2026)

L'utente ha confermato positivamente la prova proposta dopo l'ultimo aggiornamento: **F5/ricarica del Gioco**, conservazione delle cronache già pubblicate («Le provviste si assottigliano» e la conseguenza del «Consiglio della legna»), ulteriore avanzamento della simulazione **senza riattivazione dei due eventi precedentemente conclusi né riapplicazione del bonus morale**. Durante l'avanzamento sono comparsi i successivi eventi programmabili «Il consiglio presso il fuoco» e «La via condivisa», coerenti con il catalogo dimostrativo.

**Esito delle verifiche manuali ora confermate dall'utente:** emissione cronaca automatica, decisione con effetto su morale e cronaca, assenza di duplicazioni dopo avanzamento, **persistenza dopo refresh** e progressione verso ulteriori eventi del catalogo. Non è stato fornito il numero esatto di alba per questi due eventi aggiuntivi; la conferma non equivale a una verifica formale di tutti i limiti di soglia, né alla prova di tutte le possibili scelte.

**Restano da eseguire, senza inferire risultati:** importazione manuale dei cataloghi storici 2.0/2.1, prova completa dei sette controlli dell'anteprima ai confini, regressione estesa su nutrizione, lavoro, demografia, spedizioni e predatori; eventuali test manuali pendenti delle v5.2, v5.3 e v5.4.

**Decisione di rilascio invariata:** Atlante v5.5 / Gioco v1.62.17 restano candidati. Nessuna promozione degli ufficiali, nessun cambiamento a `STATO_PROGETTO.md` o `MANIFEST.json`.

## Aggiornamento test manuali di regressione — Lavoro e consuetudini (19 ottobre 2026)

L'utente ha eseguito nel **Gioco candidato v1.62.17** la prova mirata sul divieto dell'attività Raccolta, mantenendo operative le altre attività. Risultati riferiti:

| Misura | Prima del divieto | Dopo il divieto |
|---|---:|---:|
| Lavoro sulla Raccolta (valore mostrato in UI tecnica) | 12,91 | 0 |
| Produzione Raccolta (valore mostrato in UI tecnica) | 4,50 | 0 |
| Altre attività | — | Continuano a funzionare |

**Esito: SUPERATO secondo conferma manuale dell'utente**, relativamente al divieto globale sulla Raccolta nella partita provata. Il motore non ha assegnato lavoro né produzione all'attività vietata, mentre le altre attività restano operative. Questo sostiene la regressione positiva di `WorkCustom` / assegnazione lavorativa nel caso testato.

**Limiti:** nessuna misura dettagliata delle singole coorti età/sesso, nessuna prova delle consuetudini «solo maschi»/«solo femmine» o di tutte le attività, nessuna prova deterministica a parità di seed, né verifica quantitativa della riallocazione; pertanto non equivale a regressione generale di `WorkCohorts`.

**Prossima prova richiesta:** razioni e distribuzione reale del cibo, con valori tecnici di fabbisogno, quota prevista e consumo effettivo; resta pendente la regressione di nutrizione per coorti.

**Rilascio invariato:** Atlante v5.5 / Gioco v1.62.17 rimangono candidati. Ufficiali Gioco v1.61 e Atlante v3.1 intatti; non modificare `STATO_PROGETTO.md` o `MANIFEST.json`.

## Aggiornamento test manuale — Razioni alimentari (19 ottobre 2026)

L'utente conferma che, nel Gioco candidato v1.62.17, impostando **«Sopravvivere con il minimo» (50%)** al posto di **«Mangiare secondo il bisogno» (100%)**, **il cibo richiesto / razione desiderata viene dimezzato**. **ESITO POSITIVO PARZIALE** per la risposta della politica `RationPolicy` sulla richiesta di cibo.

**Non ancora verificati esplicitamente:** i valori di cibo effettivamente distribuito e consumato rispetto alla quantità prelevabile, l'impossibilità di creare risorse, la corretta contabilizzazione delle riserve protette, la progressione del debito nutrizionale per coorte età/sesso, e gli effetti effettivi su lavoro e mortalità. Non dichiarare superato l'intero sottosistema `FoodDistributionEngine` / `NutritionCohorts` sulla sola base del dimezzamento delle razioni richieste.

**Prossimo controllo:** leggere nel pannello tecnico del Cibo il rapporto fra «Razione desiderata nell'ultima alba» ed «Effettivamente distribuito», verificando che la seconda non superi la prima e che le scorte non diventino negative. Nessuna promozione delle versioni ufficiali.

## Aggiornamento — prima suite di regressione automatica isolata (19 ottobre 2026)

L'utente ha confermato inoltre che, con **razioni al 50%**, i campi **«Razione desiderata nell'ultima alba»** ed **«Effettivamente distribuito»** hanno lo stesso valore. È una verifica manuale positiva in condizioni di approvvigionamento sufficiente; **non prova la correttezza del limite in scarsità**.

### Esecuzione tecnica effettiva
Sono stati letti direttamente da GitHub gli HTML integrali della candidata **Gioco v1.62.17** (blob `7224f2b09f4b890f8fb1e455708a56f4651ff405`) e della precedente **v1.62.16** (blob `b70e99f3709d5f66eb96200347db9c9eea72a63e`). I moduli effettivi, estratti dalla sorgente e caricati in ambiente JavaScript V8 isolato con dipendenze controllate, hanno superato **63 controlli su 63, nessun fallimento**.

Verifiche incluse:
- `RationPolicy`: fattori normali (100%), moderati (90%), ridotti (75%), minimi (50%) e fallback per valori sconosciuti.
- `FoodDistributionEngine.plan`: disponibilità nulla, insufficiente, sufficiente ed eccedente, per ciascuno dei quattro diritti alimentari; verifica del vincolo «distribuito <= disponibile e fabbisogno», dell'assenza di allocazioni negative e del limite del bisogno per fascia. Verificati inoltre gli effetti delle precedenze per giovani, adulti, fragili e distribuzione proporzionale.
- `FoodDistributionEngine.hunterPlan`: precedenza dei cacciatori attivi su fixture di assegnazione lavorativa, senza creazione di cibo né consumo in assenza di provviste.
- `WorkCustom` / `WorkCohorts`: divieto totale Raccolta, assegnazione esclusiva a uomini/donne, ripristino generale, rifiuto di attività inesistenti e conservazione della somma delle capacità di lavoro allocate.
- `NutritionCohorts` / `HungerEngine`: debito distinto per mese d'età e sesso; crescita per scarsità ripetuta, recupero con alimentazione piena e assenza di debito se ben nutriti; relazione fra fame e capacità di lavoro; vincoli sul rischio.
- `DemographyV119` / `DemographySex`: somma delle fasce e conteggio per sesso coerenti con una popolazione di prova.
- Confronto testuale esatto di **19 moduli** fondamentali fra v1.62.16 e v1.62.17, tutti risultati identici: `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `HungerEngine`, `SocialEngine`, `PredatorIncidentEngine`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `UnifiedEventDispatcher`, `CivEngine`, `DemographyV119`, `DemographySex`, `FaunaEngine`, `WorkEngine`, `RegionEngine`, `OriginEngine`, `NativeContracts53`.

### Portata reale e limiti
**63/63 = prove statiche e di unità con fixture controllate: non 63 albe simulate nel Gioco integrale.** Non eseguiti in questa sessione: avvio dell'HTML completo in browser con le sue dipendenze effettive, simulazione end-to-end di centinaia di albe, evoluzione reale di fauna e predatori, migrazione completa salvataggi storici e regressione visiva. I test isolati sono stati eseguiti realmente; non è stata pubblicata una suite CI autonoma su GitHub.

**Prossima priorità:** costruire o eseguire una regressione integrata headless sull'HTML completo e trasformare le verifiche ripetibili in una suite mantenuta. L'Atlante v5.5 e il Gioco v1.62.17 restano candidati; Gioco v1.61 e Atlante v3.1 ufficiali invariati.

## Infrastruttura di regressione riutilizzabile — 19 ottobre 2026

Ora pubblicati sul ramo `main`, **senza modifiche al gioco o all'Atlante**:
- Suite Node.js 20+: `Test/Candidati/REGRESSIONE_GIOCO_v1_62_17.cjs`, commit `d856490231d0f5ab69c69d1a90a027de79ed8780`. Legge i due HTML candidati reali dal repository, estrae i moduli e usa `node:vm` con fixture controllate. Contiene **63 verifiche**, compresa invarianza di 19 moduli.
- GitHub Actions: `.github/workflows/regressione-mio-civ-v1-62-17.yml`, commit `e621ba2cd9ecd29e5929851c91ea988bd894daf9`. Predispone test su push che alterino la suite o gli HTML di base, e avvio manuale `workflow_dispatch`; Node.js 22, verifica sintattica e test.

**Verifica effettuata:** il sorgente della suite pubblicata è stato riletto da GitHub, verificato mediante parsing JavaScript V8 ed eseguito in un ambiente JavaScript con sostituti controllati per `node:fs`, `node:path`, `node:vm`, caricando i contenuti esatti dei due blob GitHub: **63/63 PASS**. La logica e i casi della suite sono dunque stati provati; **non è ancora confermata un'esecuzione effettiva su runner GitHub Actions/Node.js né il risultato del workflow GitHub**. Controllare la scheda Actions prima di dichiarare verde la CI.

L'estensione futura consigliata è una suite *headless browser* che simuli albe vere con salvataggio, spedizioni e predatori: il presente script rimane limitato al comportamento in isolamento dei moduli specificati. L'implementazione dei test non promuove Atlante v5.5 o Gioco v1.62.17 allo stato ufficiale.

## 19 ottobre 2026 — Automazione della simulazione integrata (artefatti pubblicati)

Su autorizzazione dell'utente è stata aggiunta una suite di **test end-to-end separata dai sorgenti applicativi**:
- `Test/Candidati/SIMULAZIONE_INTEGRATA_v1_62_17.cjs` (commit `368274453bbeba8464bc5d06f7e720b5a7e3a06f`), Playwright/Chromium headless, HTTP locale del solo runner, 30/100/360 albe su Excel o mondo procedurale con seed predefinito.
- `.github/workflows/simulazione-integrata-mio-civ.yml` (commit `44e9325f34232e27f6cd2d4f9239594dcc70e118`), esecuzione manuale con parametri e prova predefinita su modifiche ai file testati, caricamento degli artefatti anche a fronte di un fallimento.
- `Documentazione/Candidati/PROCEDURA_SIMULAZIONE_INTEGRATA_v1_62_17.md` (commit `737233636674c62acd73022308a929f478d94800`) per avvio, report e limitazioni.

### Copertura dello script
Usa l'HTML candidato **integrale e invariato**, una partita isolata creata da `baseState`, catalogo dimostrativo validato/importato con `UnifiedCatalog44.install`, abilitazione `EventLab.enable`, avanzamento `advance(1)`, risposta mediante i pulsanti reali `.modal-choice`, e salvataggio `save/load` con reload browser. Verifica ad ogni alba conteggi demografici, coorti età/sesso, risorse e riserve, razioni distribuite, lavoro, fauna, debito nutrizionale se presente, morale, cronache automatiche non duplicate nel feed. Tenta una spedizione con partenza reale dalla UI, seguendo poi progressione, rapporti e rientro ove raggiungibile. Registra decisioni, metriche giornaliere e copertura effettiva dei casi condizionali. Produce `rapporto.json`, `salvataggio-finale.json` e screenshot in caso di errore.

**Verifiche effettivamente eseguite ora:** pubblicazione e rilettura di script e workflow su GitHub; sintassi JavaScript dello script integrato validata da V8 (`new Function`); configurazione YAML ispezionata; integrità e base sorgente confermate. **NON risulta ancora attestata un'esecuzione end-to-end su Chromium/GitHub runner:** gli endpoint GitHub qui disponibili non restituiscono la cronologia delle esecuzioni `push`, né una prova PASS del nuovo workflow; il controllo combinato del commit ha restituito nessuno stato. È pertanto una **suite predisposta, non una regressione integrata già superata**. Verificare la prima esecuzione nella pagina GitHub Actions e correggere la suite se il primo run identifica problemi.

**Rischi residui espliciti:** l'esito automatizzato non prova il ramo dei predatori se nessuna decisione predatoria si verifica; non prova il rientro se nessuna spedizione è legittimamente avviabile; una sequenza automatica di scelte con indice 0 non copre tutte le diramazioni; niente convalida estetica del browser o migrazione di salvataggi personali precedenti.

**Sorgenti applicativi e ufficiali intatti.** Nessuna promozione di Atlante v5.5 / Gioco v1.62.17, nessuna modifica a `STATO_PROGETTO.md` o `MANIFEST.json`.

## Primo artefatto reale di simulazione integrata — run #2 (19 ottobre 2026)

**Run:** `39279382282` (avvio manuale); artifact `mio-civ-simulazione-integrata-39279382282`, ID `12198372979`, 60.660 byte, SHA-256 ZIP dichiarato da GitHub `90590f11e706c14dde6f440214d607c368769f5eece4a775f9aa8b064f35036e`.

**Evidenza recuperata direttamente:** ZIP scaricato dal repository tramite GitHub connector, con `rapporto.json` e `salvataggio-finale.json` letti e ispezionati. Il rapporto registra **`status: "passed"`**, `targetAlbe:30`, **30 albe realmente campionate (da giorno 2 al giorno 31)**, **0 errori**, 6 decisioni risolte (3 del laboratorio Atlante, 3 sociali), 2 cronache automatiche, ledger da 5 eventi, 3 checkpoint di reload, una spedizione avviata e conclusa (3 partiti e 3 sopravvissuti; durata 13 albe, con archivio finale di una spedizione). Stato finale: 40 residenti, 40,98 unità Cibo, morale 56,16; nessuna decisione pendente.

**Limiti e discrepanze da investigare:** il rapporto elenca un warning perché non si è presentato alcun incidente predatorio (ramo non testato); la spedizione registrata ha `region: r1`, cioè la regione iniziale, e quindi **non copre una spedizione verso una regione distinta**. Il job GitHub, interrogato tramite API nonostante la presenza dell'artifact, risulta ancora **`queued`**, senza conclusion e senza passaggi/log disponibili; l'artifact e il suo risultato PASS sono reali ma **non equivalgono alla conferma dello stato verde del workflow**. Non dichiarare ufficialmente completata la CI finché la discrepanza queued/artifact non è risolta.

**Prossimo passo:** consultare l'eventuale aggiornamento della pagina Actions; ripetere 100 albe e 360 albe dopo aver verificato il primo job; aggiungere casi mirati per predatori e spedizioni fuori r1. Gli HTML ufficiali e candidati rimangono immutati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_5_Condizioni_Risorse_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_5_Condizioni_Risorse_CANDIDATO.html)
