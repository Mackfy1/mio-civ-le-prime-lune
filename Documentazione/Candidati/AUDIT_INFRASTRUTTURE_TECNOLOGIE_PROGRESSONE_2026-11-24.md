# Audit infrastrutture, tecnologie e raggiungibilità — RICERCA-02

**Data:** 24 novembre 2026. **Base esaminata:** `346b45545982d5d7ab1856f22a850fc53fc66045`, PR #92 in bozza.  
**Perimetro:** audit statico dei frammenti sorgenti presenti nel manifest, degli eventi incorporati in `src/atlante/015-part.jsfrag` (12 eventi) e `src/atlante/019-part.jsfrag` (34 eventi), dei motori di tecnologia/costruzione, condizioni UI e integrazione con lavoro. **Non si tratta di collaudo naturale end-to-end.**

## 1. Esito sintetico

**Non è corretto dire che il gioco abbia soltanto i Ripari.** `EquipmentEngine.infra` prevede **sei** tipi: `ripari`, `abitazioni`, `consolidate`, `specializzate`, `stoccaggio`, `contenimento`. La UI mostra intenzionalmente solo i tipi conosciuti. Il catalogo tecnologico definisce già `prime-abitazioni`, `ripari-durevoli`, `costruzione-terra-cruda`, `mattoni-crudi-standardizzati`, `muratura-pietra`, `progettazione-edilizia`, `depositi-dedicati`.

**Problema di progressione da approfondire con priorità:** tre tipi (`consolidate`, `specializzate`, `contenimento`) dipendono rispettivamente da `S.unlocked.abitazioniConsolidate`, `S.unlocked.abitazioniSpecializzate`, `S.unlocked.infrastrutture`. Nei percorsi di scoperta e di normalizzazione esaminati **non è stato individuato un effetto che assegni questi flag**. Le relative tecnologie non figurano come tecnologie dedicate nel `TechnologyEngine.definitions`. Il fatto che esistano ricette e valori di default **non dimostra** la disponibilità naturale. Occorre verificare il catalogo canonico integrale e, se confermato, progettare la catena prima di implementarla.

**Secondo problema di progressione:** le tecniche terra cruda, mattoni, pietra e progettazione edilizia hanno definizioni ed effetti, ma il sistema di eventi `UnifiedCatalogRules44` non ammette tali ID per `technology.experiment.unlock` o `technology.progress.gain` (vedi `147-unifiedcatalogrules44.jsfrag`, circa righe 192-201). La scoperta probabilistica di `TechnologyEngine.finishDay` richiede prove autorizzate e lavoro effettivo: il percorso naturale di attivazione di queste sperimentazioni **non è stato certificato**. `technology.discover` accetta invece qualsiasi ID definito: un futuro evento valido potrebbe acquisirle direttamente, ma nei due blocchi catalogo esaminati appaiono soltanto eventi narrativi `scoperta-*` condizionati a conoscenza **già acquisita**.

## 2. Matrice delle sei infrastrutture

| Tipo | Controllo di visibilità / costruibilità | Evidenze di acquisizione | Valutazione statica |
| --- | --- | --- | --- |
| **Ripari elementari** (`ripari`) | Disponibili inizialmente; nessuna tecnologia obbligatoria | `EquipmentEngine.craft` ammette sempre la chiave, salvo policy e fabbisogno; lavoro e materiale effettivi | **Implementato, disponibile all'inizio** |
| **Abitazioni rudimentali** (`abitazioni`) | `TechnologyEngine.known('prime-abitazioni')` | `TechnologyEngine.discover('prime-abitazioni')` attiva `unlocked.abitazioniRudimentali`; `CivEngine` accumula esperienza lavorando ai ripari; `TechnologyEngine` può scoprire dopo prove autorizzate. La classificazione narrativa cita eventi di osservazione/prove; la definizione integrale dell'innesco non è stata ancora verificata nel catalogo canonico completo | **Collegamento tecnologia→UI→motore confermato; percorso iniziale da certificare** |
| **Abitazioni consolidate** (`consolidate`) | `S.unlocked.abitazioniConsolidate` | Modello, ricetta e priorità esistono; non individuata assegnazione naturale del flag nei percorsi ispezionati | **Potenziale sblocco orfano; non dichiarare raggiungibile** |
| **Abitazioni specializzate** (`specializzate`) | `S.unlocked.abitazioniSpecializzate` | Modello, ricetta e priorità esistono; non individuata assegnazione naturale del flag nei percorsi ispezionati | **Potenziale sblocco orfano; non dichiarare raggiungibile** |
| **Depositi dedicati** (`stoccaggio`) | `DedicatedStorageEngine.unlocked() === TechnologyEngine.known('depositi-dedicati')` | `depositi-dedicati-osservazione` → tentativi con materiali e lavoro → revisione → `depositi-dedicati-terzo-tentativo` con prova di spazio rialzato/coperto → `depositi-dedicati-consolidamento` con `technology.discover`. Almeno due prove utili e prova `dedicated-raised-covered-space`; requisiti di esperienza, scorte e autonomia | **Catena dichiarativa e consumo reale predisposti; resta prova naturale** |
| **Strutture di contenimento** (`contenimento`) | `S.unlocked.infrastrutture` | Capacità fisica, tipo tecnica `containment`, costi, domanda legata al fabbisogno del bestiame e direttive esistono; non individuata assegnazione naturale del flag | **Potenziale sblocco orfano; non dichiarare raggiungibile** |

La UI `constructionDirectiveControls()` (`176-tech_pie_colors.jsfrag`) applica correttamente gli stessi filtri di `EquipmentEngine.craft()` (`052-equipmentengine.jsfrag`): se un tipo non compare, verificare prima conoscenza/flag, poi priorità, risorse e fabbisogno. I tipi presenti nell'anteprima con tutti gli sblocchi non garantiscono che il giocatore possa ottenerli con una partita naturale.

## 3. Tecnologie edilizie e fasi realmente separate

| Tecnologia | Consumatore verificato | Attivazione naturale |
| --- | --- | --- |
| `prime-abitazioni` | Sblocca abitazioni rudimentali; esperienza di costruzione dei ripari in `087-civengine.jsfrag` | **Parziale**: manca certificazione integrale dell'evento che autorizza gli esperimenti |
| `ripari-durevoli` | `EquipmentEngine.wearHousing` riduce usura dei ripari; esperienza da costruzione/smontaggio in `052-equipmentengine.jsfrag` | **Parziale**: esperienza presente; attivazione e prove da certificare |
| `costruzione-terra-cruda` | `ConstructionTechniqueEngine.choose`: tecnica `rawEarth` per abitazioni/depositi se disponibili argilla e risorse | **Non certificata**: nessun innesco di sperimentazione verificato |
| `mattoni-crudi-standardizzati` | `ConstructionTechniqueEngine.choose`: `standardizedEarthBrick` per abitazioni/depositi | **Non certificata** |
| `muratura-pietra` | `ConstructionTechniqueEngine.choose`: `stone` (tipo e risorse idonei) | **Non certificata** |
| `progettazione-edilizia` | `ConstructionPlanningEngine.apply`: sconti su lavoro/materiali nel calcolo delle ricette | **Non certificata** |
| `depositi-dedicati` | `DedicatedStorageEngine.unlocked`, stoccaggio reale; `EquipmentEngine.craft` | **Catena dichiarativa completa individuata, collaudo naturale mancante** |

**Nota chiave:** terra cruda, mattoni standardizzati e pietra sono **tecniche per tipologie già esistenti**, non nuove voci di priorità `infrastructure`. `InfrastructureTechniqueEngine` registra capacità per `elementary`, `rawEarth`, `standardizedEarthBrick`, `stone`; `ConstructionTechniqueEngine` seleziona una tecnica compatibile e conserva costi/conversioni. Non aggiungere indiscriminatamente quattro «edifici» alla UI.

## 4. Il significato degli eventi «scoperta-*»

Nel `unifiedCatalogData` esaminato (`src/atlante/019-part.jsfrag`) sono presenti: `scoperta-prime-abitazioni`, `scoperta-ripari-durevoli`, `scoperta-costruzione-terra-cruda`, `scoperta-mattoni-crudi-standardizzati`, `scoperta-muratura-pietra`, `scoperta-progettazione-edilizia`, `scoperta-depositi-dedicati`. Tutti hanno `delivery:'discovery'`, `choices:[]` e condizione `civ.tecnologia_conosciuta = true` per il rispettivo ID. **Non sono la causa della scoperta**, ma il successivo resoconto narrativo.

Per `depositi-dedicati`, invece, la scelta `adottare` di `depositi-dedicati-consolidamento` contiene effettivamente `{op:'technology.discover',technology:'depositi-dedicati'}`. Questa è una vera azione di acquisizione, condizionata al consolidamento del motore. Confondere «notifica» e «innesco» porterebbe a un falso PASS.

La mappa delle categorie dell'Atlante (`src/atlante/013-part.jsfrag`) elenca anche `prime-abitazioni-osservazione-ripari`, `prime-abitazioni-riparo-instabile`, `prime-abitazioni-giunture`, `prime-abitazioni-prove`, più quattro `ripari-durevoli-*`. **Una classificazione per ID non prova che la definizione attiva dell'evento e le sue condizioni siano ancora presenti nel catalogo canonico**. Controllare in seguito l'artefatto di catalogo completo effettivamente distribuito.

## 5. Lavoro e condizioni necessarie: attenzione a falsi negativi

1. Anche una tecnologia già conosciuta può non produrre opere se la priorità della professione Costruzione è `-` nel pannello Lavori, o se la consuetudine blocca il lavoro.
2. `constructionPolicy.new=0` disattiva nuove opere, indipendentemente dalla priorità dei gruppi/edifici.
3. `constructionGroups[group]=0` disattiva nuove opere in quel gruppo; `infrastructure[key]=0` disattiva nuove opere del tipo.
4. `repairBuildings[key]` è indipendente, agisce solo sulla riparazione di danni già registrati; non sblocca costruzioni.
5. La domanda è calcolata su popolazione, posti/coperture/stock e carico di contenimento, non sulla semplice preferenza 1–4. Risorse, materiali e lavoro effettivo devono essere presenti.
6. `TechnologyEngine.finishDay` è probabilistico anche oltre progresso 8, non un'acquisizione automaticamente garantita; richiede `experimentAvailable`, `experimentEnabled`, effettivo lavoro artigiano e progressi.
7. La nuova UI usa correttamente filtri per tecnologie/flag; non appare un errore di presentazione nelle schermate iniziali. **Un eventuale blocco di avanzamento tecnologico deve essere corretto a monte, non aggirato mostrando edifici sconosciuti.**

## 6. Diagnosi prioritaria e controlli successivi

### Priorità alta — raggiungibilità degli sblocchi edilizi
- Cercare **nel catalogo canonico attivo complessivo** tutte le azioni che impostano `S.unlocked.abitazioniConsolidate`, `S.unlocked.abitazioniSpecializzate`, `S.unlocked.infrastrutture`. Se assenti, segnalare le tre tipologie come **predisposte ma non raggiungibili** e progettare acquisizioni narrative appropriate **prima** di implementare un nuovo motore.
- Ricostruire le catene originali `prime-abitazioni-*` e `ripari-durevoli-*`, verificando evento completo, trigger, op `technology.experiment.unlock`, progressi, autorizzazione Artigianato, acquisizione, comparsa nelle direttive e lavoro reale.

### Priorità alta — tecniche edilizie già presenti
- Per `costruzione-terra-cruda`, `mattoni-crudi-standardizzati`, `muratura-pietra`, `progettazione-edilizia`: distinguere definizione tecnologica, esposizione alla sperimentazione e causa della scoperta. Il whitelist nel contratto eventi non ammette gli ID per `technology.experiment.unlock` / `technology.progress.gain`; verificare altra via di attivazione, oppure considerare il percorso **incompleto**.
- Testare conseguenze **solo dopo** un'acquisizione ottenuta legittimamente; nessuna forzatura DEV può certificare la scoperta naturale.

### Priorità media — collaudo dei depositi
- Eseguire una partita naturale mirata sulla catena `Provviste esposte` → prove → `Un luogo per le scorte`, con esperienze e scorte reali. La ricetta `dedicated-raised-covered-space` deve confermare l'evidenza, insieme a due risultati utili. Verificare comparsa **Depositi**, lavoro/materiali, aumenti di capacità e salvataggio/caricamento.

### Priorità media — presentazione dopo gli sblocchi
- Verificare con una **fixture controllata** di UI (non da spacciarsi per scoperta naturale) la finestra con tutte le sei tipologie: annidamento gruppi, preferenze nuove/riparazioni indipendenti, danni per regione, visibilità coerente.
- La necessità di semplificazioni UI va giudicata dopo una prova con più tipi, non dalle schermate con i soli ripari.

## 7. Stato di certificazione

**Confermato staticamente:** definizioni, ricette, consumatori, UI e flag di gating, catena di eventi dei depositi, regole generali di lavoro e di conoscenza.  
**Non certificato:** completezza del catalogo canonico incorporato nei candidati, raggiungibilità naturale di tutte le tecnologie, simulazione naturale di scoperta/produzione per sei tipi.  
**Non attuata alcuna correzione:** né codice, né catalogo, né `main`.

**Decisione consigliata:** audit mirato *del catalogo canonico eseguibile* come prossimo passo tecnico, poi eventuale incarico Codex circoscritto ai collegamenti di scoperta mancanti. Nessuna nuova tecnologia va inventata sulla base di questo audit.
