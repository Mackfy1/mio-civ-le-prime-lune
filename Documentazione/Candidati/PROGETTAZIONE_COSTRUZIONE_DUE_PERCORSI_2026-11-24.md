# Mio Civ — Riprogettazione della direttiva Costruzione: costruire e riparare senza ambiguità

**Data:** 24 novembre 2026. **Stato:** proposta progettuale derivata dal confronto con l'utente; **implementata nella candidata**.
**Base ispezionata:** candidata `c3e9251003a34c3ab2df292d39efb9ae2a38865d`, PR #92 in bozza. Non effettuare merge.

Implementazione e verifiche: [rapporto dei due percorsi](COLLAUDO_COSTRUZIONE_DUE_PERCORSI_2026-11-24.md). I riscontri seguenti descrivono la base precedente e motivano la modifica.

## Problema osservato

La schermata espone tre blocchi: ripartizione del lavoro; priorità dei gruppi per opere nuove; priorità dei singoli edifici. L'ultimo valore `EquipmentEngine.setting(c,'infrastructure',k)` viene impiegato sia per costruire una nuova struttura sia per decidere quali strutture usurate riparare. Non è chiaro al giocatore; non permette di vietare nuove costruzioni di un tipo mantenendone la manutenzione.

**Regola di esperienza approvata nel dialogo:** giocatore deve poter scegliere «non costruire nuove abitazioni, ma riparare quelle esistenti», con due preferenze indipendenti.

## Riscontri nel codice

- `EquipmentEngine.construct()`: `constructionPolicy.new` e `.maintenance` ripartiscono la quota Costruzione con pesi 1/p tra attività eseguibili; il lavoro delle riparazioni non consumato può finanziare nuove opere.
- `EquipmentEngine.craft(...scope='construction')`: le nuove opere formano task con `priority=this.setting(c,'constructionGroups',group)` e `secondary=this.setting(c,'infrastructure',key)`, processati prima per gruppo p 1..4 poi secondaria 1..4; a parità si distribuisce in funzione del fabbisogno/materiali.
- `EquipmentEngine.repair()`: ordina tipi di danno per **lo stesso** `this.setting(c,'infrastructure',key)`, ignorando `constructionGroups` (la priorità 0 esclude le riparazioni del tipo).
- `EquipmentEngine.directiveDefaults(), globalSetting(), setting(), setDirective()`: già offrono vera ereditarietà generale `S.workDirectives` e override per campo in `c.directiveOverrides`; estendere il pattern senza creare una seconda fonte di verità.
- `professionInternalControls('costruzione')` in `176-tech_pie_colors.jsfrag`: attualmente le tre sezioni esistenti. Mantenere altre nove direttive intatte.

## Nuovo modello: due percorsi separati, una sola quota professionale

`Priorità generale Costruzione` resta nel pannello Lavori. All'interno della direttiva Costruzione:

### A — Ripartizione del lavoro: «Cosa devono fare i costruttori?»

Due valori 0–4 già esistenti, **non duplicarli**:
- **Costruire e ampliare** (ex `constructionPolicy.new`)
- **Riparare e mantenere** (ex `constructionPolicy.maintenance`)

La quota viene divisa secondo pesi e sola domanda eseguibile. Se entrambi a 0, nessun incarico ordinario; evitare lavoro fantasma. Mostrare stato della professione 0 e messaggi quando non ci sono lavori.

### B — Nuove costruzioni: «Quali opere realizzare?»

Una sezione dedicata con gruppo e relativi edifici **nidificati**, senza un terzo pannello separato:
- **Ripari**
  - Ripari elementari (solo se noti)
- **Abitazioni**
  - Abitazioni ordinarie
  - Abitazioni consolidate
  - Abitazioni specializzate
- **Depositi e contenimento**
  - Depositi
  - Strutture di contenimento

Ogni gruppo ha la sua priorità 0–4 (la preesistente `constructionGroups`); ogni edificio ha una **priorità di nuova costruzione** 0–4, dall'attuale `infrastructure` rinominata preferibilmente `newBuildings` o `constructionTargets`. Lo 0 su un gruppo disattiva le nuove opere del gruppo; lo 0 su un edificio impedisce **soltanto nuove costruzioni/conversioni** di quel tipo, non riparazioni. Mostrare soltanto tipi e tecniche già scoperti. Il raggruppamento nidificato rende chiara la relazione fra priorità del gruppo e della singola struttura.

### C — Manutenzione: «Quali edifici riparare?»

Una sezione separata, ben distinta:
- priorità **di riparazione per tipo di edificio** 0–4, indipendente dalle nuove costruzioni;
- mostrare **danni osservati** per ogni tipo, e se la riparazione è eseguibile o mancano risorse, senza costringere il giocatore a inserire numeri su edifici mai costruiti;
- un'opzione esplicita può mostrare `Tutti i tipi conosciuti` anche se non danneggiati, ma senza aggiungere falsi obiettivi;
- lo 0 su un edificio **impedisce la riparazione** del tipo anche quando nuove costruzioni restano abilitate.

Esempio: `Abitazioni: Nuove opere - / Riparazioni 1` non genera nuove abitazioni, ma conserva quelle esistenti se danneggiate e riparabili.

### D — Direttive globali e regionali

Sezione generale in alto; regioni con `details` inizialmente chiusi sotto. Usare valori generali `-/1/2/3/4`, regionali `↳/-/1/2/3/4`, legenda comune. `↳` significa eredità **dinamica** della singola chiave, distinta da 0. I gruppi e le nuove priorità di riparazione devono supportare le stesse semantiche.

## Cambiamenti ai dati consigliati

- Lasciare `constructionPolicy` e `constructionGroups` come sono.
- Introdurre `repairBuildings` (nome tecnico proposto) mappa `ripari/abitazioni/consolidate/specializzate/stoccaggio/contenimento`, con default coerenti espliciti (inizialmente stessa priorità edilizia di base, così quando il giocatore attiva Manutenzione e non configura ulteriormente non subisce blocchi inattesi).
- Separare la chiave effettiva delle **nuove opere** dalla vecchia `infrastructure` solo se utile a chiarezza di semantica; una soluzione meno invasiva è **mantenere `infrastructure` esclusivamente per nuove opere** e aggiungere `repairBuildings` per le riparazioni. In entrambi i casi, `repair()` usa solo `repairBuildings`; `craft()` e conversioni rimangono legate al percorso nuove opere.
- Migrazione candidata corrente: inizializzare i valori generali `repairBuildings[k]` dalle priorità `infrastructure[k]` effettive al punto di migrazione, preservando l'eventuale differenza per regione; non perdere il fatto che lo 0 precedente disattivava anche le riparazioni. Dopo migrazione, valori separati e sovrascrivibili; marker unico per evitare re-migrazione che cancellerebbe i nuovi override. **Controllare compatibilità dei salvataggi candidati**; vecchissimi salvataggi non prioritari.
- Stato fisico (`infrastructureDamage`, `infrastructureByTechnique`, `buildProgress`, risorse, costi) immutato.

## UX proposta (testi concisi)

**Costruzione**

**Come utilizzare il lavoro**  
«Ripartisci il lavoro dei costruttori tra opere nuove e riparazioni.»  
`Costruire e ampliare  [1]` · `Riparare e mantenere [-]`

**Nuove costruzioni**  
«Scegli cosa costruire. La priorità del gruppo viene prima di quella del singolo edificio.»  
`Ripari [1]`  
  `Ripari elementari [1]`  
`Abitazioni [1]`  
  `Abitazioni ordinarie [2]`  
  `Abitazioni consolidate [1]`  
`Depositi e contenimento [1]`  
  `Depositi [2]`

**Manutenzione degli edifici**  
«Scegli cosa riparare quando presenta danni. Queste priorità non provocano nuove costruzioni.»  
`Ripari elementari [1] — Danni presenti/assenti`  
`Abitazioni ordinarie [1] — Danni presenti/assenti`

**Direttive regionali** (chiuse)  
`Silenzio Bianco ▾` · `Il Passo Silenzioso ▾`, solo campi con override, o elenco completo con `↳` e indicatori override per capire a colpo d'occhio le eccezioni. Evitare che il pannello generi una duplicazione interminabile dei singoli edifici quando cresce il catalogo; sottosezioni espandibili.

## Regole di motore e casi di bordo

1. `constructionPolicy.maintenance=0` => nessuna riparazione; `new=0` => niente nuove opere. Entrambi a 0 => niente lavoro ordinario.
2. Edificio con priorità nuove opere 0 / riparazione 1: non costruisce, ma può riparare danni già presenti. Viceversa nuove opere 1 / riparazione 0: può costruire ma non ripara.
3. Gruppo nuove opere 0 blocca solo nuove opere, non riparazioni del tipo.
4. Se non esistono danni realmente riparabili, lavoro non deve restare allocato a manutenzione inutilizzata, e i lavori nuovi abilitati possono usare la quota utile; non trasferire verso altre professioni contraddicendo le priorità.
5. Le conversioni edilizie sono parte del ramo nuove opere e non devono essere abilitate da una priorità positiva di riparazione.
6. Il motore non deve consumare più lavoro o materiali rispetto alla capacità assegnata; `repair()` preview deve consultare le stesse priorità reali del lavoro effettivo.
7. Mantieni sblocco tecnologico; no anteprime edilizie nuove non conosciute; esperienza, statistiche e registri coerenti.
8. Salvataggio, ricaricamento, regione con override 0 e impostazione generale cambiata.
9. Non cambiare formule delle priorità, usura, costi, ricette o lavorazioni diverse dalla costruzione.
10. Verificare percorso eccezionale smontaggio/ripari d'emergenza già distinto dalla ripartizione ordinaria; non convertirlo tacitamente in nuova riparazione.

## Collaudo richiesto

- Test mirati con costruire=1/riparare=0, costruire=0/riparare=1, entrambi attivi, entrambi inattivi; soprattutto casi incrociati **priorità edificio nuova opera=0, riparazione=1** e inverso, e **gruppo nuove opere=0, riparazione positiva**.
- Due regioni; generale e override `↳` vs `-`; ripristino singolo; salvataggio e caricamento; migrazione candidata precedente; danni reali e materiali limitati; lotto costruzione in corso; nessun bonus gratuito.
- UI: scelte brevi leggibili a 480px, gerarchia visiva e menu compact, sezioni regionali chiuse, informazioni danno pertinenti; niente accessibilità sacrificata.
- Seguire `Documentazione/PROTOCOLLO_COLLAUDO_ESSENZIALE.md`; niente campagne naturali lunghe o suite cumulative inutili; collaudo visivo all'utente.

## Stato delle decisioni

**Confermato:** esigenza di due preferenze separate per nuove costruzioni e riparazioni per tipo di edificio; interfaccia più chiara, priorità professionali e regionali 0–4, manutenzione affidata ai Costruttori.

**Proposto da consolidare:** nomenclatura tecnica `repairBuildings`, valori iniziali, strategia di migrazione, disposizione nidificata e testi. Sono raccomandazioni motivate, non codice già modificato.

**Il documento non autorizza modifiche ad altre professioni o alle tecnologie di scoperta; nessun codice è cambiato.**
