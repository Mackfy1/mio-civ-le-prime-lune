# Audit statico — 91 eventi canonici Atlante → Gioco

**Data:** 4 novembre 2026. **Fonte esatta:** `ModularizzazioneFase5/src/02-script.htmlpart`, elemento `canonicalInitialProject`, commit `a98cdd09acce9e7637e8549e45dd6f3429665a75` della catena PR #86–#89. Il catalogo contiene **91 eventi**; non usare l'archivio storico `Modularizzazione/src/atlante/dati/atlasEmbeddedProjectData.json` per questa verifica perché contiene un catalogo diverso (61 eventi). Nessun evento è stato modificato da questo audit.

**Metodo:** analisi statica dell'oggetto `project.catalog.events` e confronto con gli adattatori esistenti in `188-metricsengine.jsfrag`, `196-mio_civ_save_before_restore.jsfrag`, il dispatcher `163-eventlab.jsfrag` e la lettura `133-unifiedconditionbridge511.jsfrag`. Non è una verifica browser dei singoli 91 eventi né una dimostrazione di raggiungibilità naturale. I requisiti ulteriori non descritti nelle condizioni dichiarative sono trattati come guardie del dispatcher e degli effetti.

## Numeri verificati

- **91 eventi registry:** 51 `decision`, 21 `discovery`, 19 `chronicle`.
- **176 condizioni dichiarative:** 37 `day.gte`, 139 `state.check`; nessun `conditionMode:'or'` nel catalogo letto.
- **27 eventi `triggerSource`**: 9 decisioni e 18 cronache legate a segnali nativi, non preparabili con il normale tentativo mirato della PR C.
- **64 eventi privi di `triggerSource`**: 42 decisioni, 21 scoperte, 1 cronaca tutorial. La PR C tenta esplicitamente solo decisioni e scoperte, non cronache.
- **49 eventi a occorrenza singola**, 42 ripetibili.
- **83 probabilità 100%**, **8 probabilità 8%** (4 eventi prime abitazioni e 4 ripari durevoli). Una probabilità del 100% non elimina controlli nativi, storico, calendario e requisiti.
- I 18 eventi `scoperta-*` richiedono `civ.tecnologia_conosciuta=true`. La possibilità di impostare un flag tecnologico nel DEV **non equivale** automaticamente a un adattatore di precompilazione dalla scheda dell'evento.

## Matrice delle famiglie

| Famiglia | Eventi | Requisiti dominanti | Intervento preferito |
|---|---:|---|---|
| Istituzioni e società | 9 | Controlli di data, formazione sociale, cronologia delle decisioni; popolazione configurabile; allineamento SocialEngine/ledger necessario. | Adapter cronologia/eventi, stato sociale, calendario |
| Segnali naturali e cronache | 28 | 27 eventi con triggerSource nativo più tutorial iniziale; non trasformare un segnale ambientale in un normale requisito di EventLab. | Test segnale nativo dedicato |
| Cucitura delle pelli | 3 | Esperienza per crafting/sottocategorie, albe di pratica, attrezzi, stati di tentativo/evidenza; guardia extra SewingProbabilityEngine.ready. | Adapter motore di dominio + verifica integrità |
| Prime abitazioni | 4 | Ripari costruiti, occupazione, lavoro, capacità; 8% di probabilità per ciascun evento del gruppo. | Adapter motore di dominio + verifica integrità |
| Ripari durevoli | 4 | Storia costruzione/occupazione/smontaggio/recupero; 8% di probabilità per ciascun evento del gruppo. | Adapter motore di dominio + verifica integrità |
| Depositi | 4 | Crafting, construction, autonomia alimentare, scorte protette, tentativi ed evidenza. | Adapter motore di dominio + verifica integrità |
| Agricoltura | 11 | Riproduzione, germinazione, campi e cicli agricoli; richiede coerenza dei registri agronomici. | Adapter motore di dominio + verifica integrità |
| Conservazione degli alimenti | 5 | Esperienza di conservazione, possibilità di prova, tentativi ed evidenze specifiche. | Adapter motore di dominio + verifica integrità |
| Sale | 5 | Fonte salina, evaporazione/prove, ripetibilità e conoscenza del processo. | Adapter motore di dominio + verifica integrità |
| Scoperte tecnologiche | 18 | 18 eventi discovery con condizione civ.tecnologia_conosciuta=true; la scoperta non coincide con una decisione, va riconosciuta nel popup. | Riconoscere scoperta e popup, mapping conoscenze |

## Cosa sa fare davvero il configuratore PR A/B/C

**Draft e controlli esistenti:** popolazione (1–2000), mondo/seme, cibo/legname/materiali, categorie lotti, abilità, tecnologie scoperte, botanica e sementi, autorizzazione alla semina. In PR B, la funzione `prepare()` mappa automaticamente soltanto parametri di popolazione e stock (`civ.popolazione`, `regione.abitanti`, `civ.cibo_totale`, `regione.cibo`, `regione.legname`, `regione.materiali`, più operatori stock legacy). Fra le condizioni presenti nei **91 eventi**, **soltanto `civ.popolazione` coincide direttamente con questa mappatura automatica**. Non equiparare la presenza dei checkbox tecnologici alla precompilazione automatica dei 28 `civ.tecnologia_conosciuta`.

La nuova partita sviluppatore parte all'alba 1: non esiste ancora un adapter sicuro per impostare calendario, albe trascorse o archivi storici. In PR C `attemptNewScenario()` esegue il tentativo **una sola volta** e richiede una decisione/scoperta realmente pendente, senza forzare prerequisiti o probabilità.

## Guardie extra oltre ai prerequisiti dichiarativi

- `EventLab.evaluateNow` rifiuta eventi con `triggerSource`, una decisione già pendente, rapporti spedizione in attesa, cataloghi invalidi, attivazione registrata nella stessa alba.
- Per `cucitura-pelli-primo-tentativo`: anche con tutte le soglie `state.check` rispettate, `SewingProbabilityEngine.ready(region)` richiede il segnale maturato e le scorte necessarie. Modificare soltanto esperienza storica non basta.
- Le scelte con azioni agricole possono richiedere `AgriculturalIntervention.selectTarget`; i flag agricoli senza un campo reale idoneo non bastano.
- Fondazione/riconoscimento guide e alcune opzioni sociali verificano condizioni ulteriori di `SocialEngine`; non inventare ledger eventi precedenti.
- `EventSchedule59.assess` regola eleggibilità, ricorrenze e probabilità; gli 8 eventi edilizi al 8% non vanno resi certi nel test.
- Per le `discovery`, `EventLab` crea `S.pending.kind='registry-discovery'`, che richiede presa visione. Non confonderle con decisioni o cronache.
- Le cronache `triggerSource` passano da eventi nativi e non sono equivalenti a chiamare `EventLab.evaluateNow` sul medesimo ID.

## Piano di adapter raccomandato

**Fase 1 — Requisiti materiali e pratica verificabile.** Ispezionare prima le API reali di `NormalizedPracticeEngine`, lavoro storico/recente, `TechnologyAttemptEngine`, attrezzature artigiano e registri storici dei ripari. Ogni adapter sintetico deve creare uno stato **internamente coerente** e dichiarato DEV. Nessuna scrittura arbitraria di indicatori derivati o di cache. Collaudo iniziale: `cucitura-pelli-primo-tentativo`, `depositi-dedicati-osservazione`, `conservazione-alimenti-primo-tentativo`. Per cucitura distinguere esplicitamente la guardia probabilistica supplementare.

**Fase 2 — Calendario e progressione sociale.** Adapter orologio con `day`, stagione e meccanismi già esistenti, senza saltare/rigiocare eventi o inserire falsi effetti; stato sociale e catena degli eventi attraverso motori e ledger coerenti. Scelta consapevole dell'utente fra simulazione controllata delle albe o fixture sintetica validata e chiaramente etichettata. Collaudo `governo-fondazione`, `primo-patto`, `primo-rito`.

**Fase 3 — Costruzioni e sperimentazioni.** Adattatori di costruzione/occupazione/smontaggio/recupero, evidenze tecnologiche e cicli dei tentativi; mantenere integrità di inventari, infrastrutture e registri di esito. Collaudo di tutti gli 8 eventi edilizi, compresa estrazione 8%.

**Fase 4 — Agricoltura e sale.** Generare campi, osservazioni, cicli agricoli, fonti saline e prova di evaporazione attraverso API dei rispettivi motori; preservare geologia naturale e distinzione sale solido/salamoia. Collaudo di 11 eventi agricoli e 5 del sale.

**Fase 5 — Eventi a segnale nativo, cronache e discovery.** Definire un test controllato dei segnali dal motore d'origine, non uno pseudo-trigger EventLab. Distinguere test di cronaca dal popup di scoperta e dalle scelte. Verificare separatamente i 27 eventi a segnale, il tutorial e 18 scoperte tecnologiche.

## Criteri di sicurezza e accettazione

- Ogni riga del pannello DEV indica `precompilato`, `modificabile`, `stato derivato`, `richiede storia`, `segnale nativo` oppure `non supportato`, con valore attuale/obiettivo quando verificabili.
- Suggerimenti non possono produrre esiti falsi: nessuna manipolazione del ledger di risoluzione, nessun salto della probabilità, nessun consumo/evento duplicato.
- Salva/carica/esporta/importa devono preservare stato sintetico e intento del bersaglio; la ricarica non ritenta l'evento.
- Un evento con requisiti soddisfatti ma probabilità non estratta deve risultare **non attivato per estrazione**, distinto da requisiti mancanti.
- Per ogni adapter: fixture positiva/negativa, simulazione naturale di confronto, controllo integrità del salvataggio, regressioni delle PR #86–#89.
- Nessun merge in `main` finché non vi siano test e collaudo manuale.

## Inventario evento per evento

Legenda: **D** decisione; **S** scoperta; **C** cronaca. `segnale` indica triggerSource nativo. Le condizioni di seguito sono quelle **dichiarate** nel catalogo; il dispatcher può avere ulteriori guardie.

| # | Famiglia | Evento (ID) | Tipo | Prob. | Requisiti dichiarativi |
|---:|---|---|---|---:|---|
| 1 | Istituzioni e società | `governo-fondazione` | D | 100% | alba ≥ 12; civ.popolazione gte 1; civ.formativa_istituzione eq false |
| 2 | Istituzioni e società | `governo-riconoscimento` | D | 100% | civ.formativa_istituzione eq true; civ.evento_completato [governo-fondazione] eq true |
| 3 | Istituzioni e società | `primo-patto` | D | 100% | alba ≥ 20; civ.evento_completato [governo-riconoscimento] eq true; civ.formativa_patto eq false |
| 4 | Istituzioni e società | `uno-molti` | D | 100% | alba ≥ 60; civ.formativa_patto eq true; civ.formativa_collettivo eq false |
| 5 | Istituzioni e società | `confini-gruppo` | D | 100% | alba ≥ 90; civ.formativa_collettivo eq true; civ.formativa_confini eq false |
| 6 | Istituzioni e società | `via-forza` | D | 100% | alba ≥ 120; civ.formativa_forza eq false |
| 7 | Istituzioni e società | `peso-tradizione` | D | 100% | alba ≥ 150; civ.formativa_tradizioni eq false |
| 8 | Istituzioni e società | `origine-sacro` | D | 100% | alba ≥ 180; civ.formativa_religione eq false |
| 9 | Istituzioni e società | `primo-rito` | D | 100% | alba ≥ 195; civ.evento_completato [origine-sacro] eq true |
| 10 | Segnali naturali e cronache | `caccia-battute-infruttuose` | C · segnale | 100% | alba ≥ 1 |
| 11 | Segnali naturali e cronache | `prede-tornate` | C · segnale | 100% | alba ≥ 1 |
| 12 | Segnali naturali e cronache | `avvistamento-fauna` | C · segnale | 100% | alba ≥ 1 |
| 13 | Segnali naturali e cronache | `predatore-presso-campo` | D · segnale | 100% | alba ≥ 1 |
| 14 | Segnali naturali e cronache | `predatore-durante-caccia` | D · segnale | 100% | alba ≥ 1 |
| 15 | Segnali naturali e cronache | `predatore-durante-raccolta` | D · segnale | 100% | alba ≥ 1 |
| 16 | Segnali naturali e cronache | `spedizione-ostacolo-sentiero` | D · segnale | 100% | alba ≥ 1 |
| 17 | Segnali naturali e cronache | `spedizione-difficolta-acqua` | D · segnale | 100% | alba ≥ 1 |
| 18 | Segnali naturali e cronache | `spedizione-perdita-orientamento` | D · segnale | 100% | alba ≥ 1 |
| 19 | Segnali naturali e cronache | `spedizione-incontro-fauna` | D · segnale | 100% | alba ≥ 1 |
| 20 | Segnali naturali e cronache | `spedizione-isolamento` | D · segnale | 100% | alba ≥ 1 |
| 21 | Segnali naturali e cronache | `spedizione-richiede-attenzione` | C · segnale | 100% | alba ≥ 1 |
| 22 | Segnali naturali e cronache | `condizioni-avverse` | C · segnale | 100% | alba ≥ 1 |
| 23 | Segnali naturali e cronache | `tracce-nel-territorio` | C · segnale | 100% | alba ≥ 1 |
| 24 | Segnali naturali e cronache | `materiali-superficiali-osservati` | C · segnale | 100% | alba ≥ 1 |
| 25 | Segnali naturali e cronache | `resoconto-spedizione` | C · segnale | 100% | alba ≥ 1 |
| 26 | Segnali naturali e cronache | `campo-abbandonato` | D · segnale | 100% | alba ≥ 1 |
| 27 | Segnali naturali e cronache | `arrivi-ritorni-trasferimenti` | C · segnale | 100% | alba ≥ 1 |
| 28 | Segnali naturali e cronache | `la-fame-si-avvicina` | C · segnale | 100% | alba ≥ 1 |
| 29 | Segnali naturali e cronache | `razioni-ostacolate-riserve` | C · segnale | 100% | alba ≥ 1 |
| 30 | Segnali naturali e cronache | `rimedi-insufficienti-feriti` | C · segnale | 100% | alba ≥ 1 |
| 31 | Segnali naturali e cronache | `cambio-stagione` | C · segnale | 100% | alba ≥ 2 |
| 32 | Segnali naturali e cronache | `lunghi-freddi-si-avvicinano` | C · segnale | 100% | alba ≥ 1 |
| 33 | Segnali naturali e cronache | `spirito-comunita-fragile` | C · segnale | 100% | alba ≥ 1 |
| 34 | Segnali naturali e cronache | `provviste-aperte-viaggio` | C · segnale | 100% | alba ≥ 1 |
| 35 | Segnali naturali e cronache | `situazioni-correnti` | C · segnale | 100% | alba ≥ 1 |
| 36 | Segnali naturali e cronache | `tutorial-iniziale` | C | 100% | alba ≥ 1 |
| 37 | Segnali naturali e cronache | `vita-segue-il-suo-corso` | C · segnale | 100% | alba ≥ 1 |
| 38 | Cucitura delle pelli | `cucitura-pelli-primo-tentativo` | D | 100% | regione.esperienza_lavoro_storica [crafting] gte 24; regione.esperienza_lavoro_storica [crafting.animalMaterials] gte 12; regione.esperienza_lavoro_storica [crafting.fibers] gte 10; regione.esperienza_lavoro_recente [crafting] gte 3; regione.albe_pratica_lavoro [crafting.animalMaterials] gte 30; regione.albe_pratica_lavoro [crafting.fibers] gte 20; regione.attrezzature_artigiano_disponibili eq true; civ.tecnologia_conosciuta [cucitura-pelli] eq false; regione.tentativo_tecnologico_attivo [cucitura-pelli] eq false; regione.tentativo_tecnologico_da_raccontare [cucitura-pelli] eq false |
| 39 | Cucitura delle pelli | `cucitura-pelli-esito` | D | 100% | regione.tentativo_tecnologico_da_raccontare [cucitura-pelli] eq true; civ.tecnologia_conosciuta [cucitura-pelli] eq false |
| 40 | Cucitura delle pelli | `cucitura-pelli-consolidamento` | D | 100% | regione.evidenza_tecnologica [cucitura-pelli/cucitura-pelli-confirmed] gte 1; regione.tentativo_tecnologico_da_raccontare [cucitura-pelli] eq false; civ.tecnologia_conosciuta [cucitura-pelli] eq false |
| 41 | Prime abitazioni | `prime-abitazioni-osservazione-ripari` | D | 8% | civ.tecnologia_prime_abitazioni eq false; regione.esperienza_ripari_costruiti gte 30; regione.esperienza_ripari_albe_occupazione gte 120; regione.ripari_capacita gte 1 |
| 42 | Prime abitazioni | `prime-abitazioni-riparo-instabile` | D | 8% | civ.tecnologia_prime_abitazioni eq false; regione.esperienza_ripari_costruiti gte 20; regione.esperienza_ripari_albe_occupazione gte 60; regione.ripari_capacita gte 1 |
| 43 | Prime abitazioni | `prime-abitazioni-giunture` | D | 8% | civ.tecnologia_prime_abitazioni eq false; regione.esperienza_ripari_costruiti gte 40; regione.esperienza_ripari_lavoro gte 6; regione.ripari_capacita gte 1 |
| 44 | Prime abitazioni | `prime-abitazioni-prove` | D | 8% | civ.tecnologia_prime_abitazioni eq false; regione.esperienza_ripari_costruiti gte 35; regione.esperienza_ripari_albe_occupazione gte 180; regione.ripari_capacita gte 1 |
| 45 | Ripari durevoli | `ripari-durevoli-vento` | D | 8% | civ.tecnologia_ripari_durevoli eq false; regione.esperienza_ripari_costruiti gte 20; regione.esperienza_ripari_albe_occupazione gte 45; regione.ripari_capacita gte 1 |
| 46 | Ripari durevoli | `ripari-durevoli-trasporto` | D | 8% | civ.tecnologia_ripari_durevoli eq false; regione.esperienza_ripari_smontati gte 10; regione.esperienza_ripari_albe_smontaggio gte 2 |
| 47 | Ripari durevoli | `ripari-durevoli-pioggia` | D | 8% | civ.tecnologia_ripari_durevoli eq false; regione.esperienza_ripari_costruiti gte 25; regione.esperienza_ripari_albe_occupazione gte 90; regione.ripari_capacita gte 1 |
| 48 | Ripari durevoli | `ripari-durevoli-riuso` | D | 8% | civ.tecnologia_ripari_durevoli eq false; regione.esperienza_ripari_materiali_recuperati gte 1; regione.esperienza_ripari_albe_recupero gte 3 |
| 49 | Depositi | `depositi-dedicati-osservazione` | D | 100% | regione.esperienza_lavoro_storica [crafting] gte 16; regione.esperienza_lavoro_recente [crafting] gte 3; regione.albe_pratica_lavoro [crafting] gte 40; regione.esperienza_lavoro_storica [construction] gte 10; regione.albe_pratica_lavoro [construction] gte 25; regione.autonomia_alimentare_albe gte 30; regione.quota_scorte_protetta lt 0.4; civ.tecnologia_conosciuta [depositi-dedicati] eq false; regione.tentativo_tecnologico_attivo [depositi-dedicati] eq false; regione.tentativo_tecnologico_da_raccontare [depositi-dedicati] eq false; regione.tentativi_tecnologici_numero [depositi-dedicati] eq 0 |
| 50 | Depositi | `depositi-dedicati-secondo-tentativo` | D | 100% | regione.tentativo_tecnologico_da_raccontare [depositi-dedicati] eq true; civ.tecnologia_conosciuta [depositi-dedicati] eq false |
| 51 | Depositi | `depositi-dedicati-terzo-tentativo` | D | 100% | regione.tentativi_tecnologici_numero [depositi-dedicati] gte 2; regione.evidenza_tecnologica [depositi-dedicati/depositi-dedicati-confirmed] eq 0; regione.tentativo_tecnologico_attivo [depositi-dedicati] eq false; regione.tentativo_tecnologico_da_raccontare [depositi-dedicati] eq false; civ.tecnologia_conosciuta [depositi-dedicati] eq false |
| 52 | Depositi | `depositi-dedicati-consolidamento` | D | 100% | regione.evidenza_tecnologica [depositi-dedicati/depositi-dedicati-confirmed] gte 1; regione.tentativo_tecnologico_attivo [depositi-dedicati] eq false; regione.tentativo_tecnologico_da_raccontare [depositi-dedicati] eq false; civ.tecnologia_conosciuta [depositi-dedicati] eq false |
| 53 | Agricoltura | `semi-dimenticati` | D | 100% | civ.botanica_pronta eq true; civ.evento_completato [agri-germogli] eq true |
| 54 | Agricoltura | `agri-germogli` | D | 100% | civ.agri_reproduction_ready eq true |
| 55 | Agricoltura | `agri-germinazione-osservata` | S | 100% | civ.agri_germination_observed eq true |
| 56 | Agricoltura | `agri-piante-contese` | D | 100% | civ.agri_field_active eq true; civ.agri_field_pressure eq true |
| 57 | Agricoltura | `agri-acqua-terra` | D | 100% | civ.agri_water_soil_observed eq true |
| 58 | Agricoltura | `agri-scoperta-cure` | S | 100% | civ.agri_care_evidence eq true |
| 59 | Agricoltura | `agri-lavoro-ripetere` | D | 100% | civ.agri_care_evidence eq true |
| 60 | Agricoltura | `agri-sapere-coltivare` | S | 100% | civ.agri_cultivation_known eq true |
| 61 | Agricoltura | `agri-tempo-mietitura` | D | 100% | civ.agri_field_mature eq true |
| 62 | Agricoltura | `agri-mangiare-conservare` | D | 100% | civ.agri_completed_cycles gte 1; civ.agri_harvested_total gt 0 |
| 63 | Agricoltura | `agri-pratica-consolidata` | D | 100% | civ.agri_completed_cycles gte 3 |
| 64 | Conservazione degli alimenti | `conservazione-alimenti-primo-tentativo` | D | 100% | regione.esperienza_conservazione_albe gte 5; regione.tentativo_tecnologico_attivo [conservazione-alimenti] eq false; civ.conservazione_sperimentabile eq true; regione.tentativo_tecnologico_da_raccontare [conservazione-alimenti] eq false |
| 65 | Conservazione degli alimenti | `conservazione-alimenti-esito` | D | 100% | regione.tentativi_tecnologici_numero [conservazione-alimenti] gte 1; regione.tentativo_tecnologico_attivo [conservazione-alimenti] eq false; regione.tentativo_tecnologico_da_raccontare [conservazione-alimenti] eq true |
| 66 | Conservazione degli alimenti | `conservazione-consolidamento-essiccazione` | D | 100% | regione.evidenza_tecnologica [conservazione-alimenti/essiccazione-confirmed] gte 1; civ.tecnologia_conosciuta [essiccazione] eq false; regione.tentativo_tecnologico_da_raccontare [conservazione-alimenti] eq false |
| 67 | Conservazione degli alimenti | `conservazione-consolidamento-affumicatura` | D | 100% | regione.evidenza_tecnologica [conservazione-alimenti/affumicatura-confirmed] gte 1; civ.tecnologia_conosciuta [affumicatura] eq false; regione.tentativo_tecnologico_da_raccontare [conservazione-alimenti] eq false |
| 68 | Conservazione degli alimenti | `conservazione-consolidamento-fermentazione` | D | 100% | regione.evidenza_tecnologica [conservazione-alimenti/fermentazione-confirmed] gte 1; civ.tecnologia_conosciuta [fermentazione] eq false; regione.tentativo_tecnologico_da_raccontare [conservazione-alimenti] eq false |
| 69 | Sale | `sale-tracce-acqua` | D | 100% | civ.sale_source_known eq true; alba ≥ 2 |
| 70 | Sale | `sale-prove-acqua` | D | 100% | civ.sale_source_known eq true; civ.evento_completato [sale-tracce-acqua] eq true |
| 71 | Sale | `sale-residuo-prove` | D | 100% | civ.sale_trial_done eq true; civ.sale_trial_active eq false; civ.sale_technique_known eq false; civ.evento_completato [sale-prove-acqua] eq true |
| 72 | Sale | `sale-procedimento` | D | 100% | civ.sale_repeated eq true; civ.sale_technique_known eq false |
| 73 | Sale | `sale-nuova-pratica` | D | 100% | civ.sale_technique_known eq true |
| 74 | Scoperte tecnologiche | `scoperta-essiccazione` | S | 100% | civ.tecnologia_conosciuta [essiccazione] eq true |
| 75 | Scoperte tecnologiche | `scoperta-affumicatura` | S | 100% | civ.tecnologia_conosciuta [affumicatura] eq true |
| 76 | Scoperte tecnologiche | `scoperta-salatura` | S | 100% | civ.tecnologia_conosciuta [salatura] eq true |
| 77 | Scoperte tecnologiche | `scoperta-fermentazione` | S | 100% | civ.tecnologia_conosciuta [fermentazione] eq true |
| 78 | Scoperte tecnologiche | `scoperta-semina-intenzionale` | S | 100% | civ.tecnologia_conosciuta [semina-intenzionale] eq true |
| 79 | Scoperte tecnologiche | `scoperta-coltivazione-semplice` | S | 100% | civ.tecnologia_conosciuta [coltivazione-semplice] eq true |
| 80 | Scoperte tecnologiche | `scoperta-cucitura-pelli` | S | 100% | civ.tecnologia_conosciuta [cucitura-pelli] eq true |
| 81 | Scoperte tecnologiche | `scoperta-prime-abitazioni` | S | 100% | civ.tecnologia_conosciuta [prime-abitazioni] eq true |
| 82 | Scoperte tecnologiche | `scoperta-ripari-durevoli` | S | 100% | civ.tecnologia_conosciuta [ripari-durevoli] eq true |
| 83 | Scoperte tecnologiche | `scoperta-costruzione-terra-cruda` | S | 100% | civ.tecnologia_conosciuta [costruzione-terra-cruda] eq true |
| 84 | Scoperte tecnologiche | `scoperta-mattoni-crudi-standardizzati` | S | 100% | civ.tecnologia_conosciuta [mattoni-crudi-standardizzati] eq true |
| 85 | Scoperte tecnologiche | `scoperta-muratura-pietra` | S | 100% | civ.tecnologia_conosciuta [muratura-pietra] eq true |
| 86 | Scoperte tecnologiche | `scoperta-progettazione-edilizia` | S | 100% | civ.tecnologia_conosciuta [progettazione-edilizia] eq true |
| 87 | Scoperte tecnologiche | `scoperta-depositi-dedicati` | S | 100% | civ.tecnologia_conosciuta [depositi-dedicati] eq true |
| 88 | Scoperte tecnologiche | `scoperta-forni` | S | 100% | civ.tecnologia_conosciuta [forni] eq true |
| 89 | Scoperte tecnologiche | `scoperta-carbone-vegetale` | S | 100% | civ.tecnologia_conosciuta [carbone-vegetale] eq true |
| 90 | Scoperte tecnologiche | `scoperta-ceramica` | S | 100% | civ.tecnologia_conosciuta [ceramica] eq true |
| 91 | Scoperte tecnologiche | `scoperta-metallurgia-rame` | S | 100% | civ.tecnologia_conosciuta [metallurgia-rame] eq true |

## Confini dell'audit

Questa ricognizione è esaustiva **per il catalogo e le condizioni dichiarative** dello snapshot indicato. Non prova automaticamente che tutti i 91 eventi siano raggiungibili, che ogni `state.check` abbia un setter sicuro, che tutte le azioni funzionino, né che l'elenco copra ogni guardia implementativa del dispatcher. L'implementazione degli adapter richiederà un secondo audit mirato delle API e dei registri per ciascun motore.

**Questo ramo contiene solo il documento: nessuna modifica ai 282 frammenti, al catalogo, al manifest o all'HTML candidato.**
