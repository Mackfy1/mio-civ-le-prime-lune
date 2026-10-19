# Mio Civ — Progettazione gestionale dell'allevamento per specie

**20 ottobre 2026 — PROPOSTA DI DESIGN, NON IMPLEMENTAZIONE APPROVATA**

## Decisioni confermate
- Realismo alternativo: consentire esperimenti difficili, senza annullare limiti biologici.
- Ogni specie si sblocca individualmente.
- Sapere zootecnico condiviso dalla civiltà **per specie**, distinto dalla capacità locale di una mandria.
- Tre vie degli eventi: preda, commensale, diretta; una specie può consentirne zero, una o più, con difficoltà differenti.
- Prima il sistema gestionale nel Gioco, poi il collegamento degli eventi nell'Atlante.
- Nessun nuovo motore produttivo: estendere LivestockEngine e gli altri motori reali.

## Evidenze presenti nel Gioco candidato v1.62.39
Blob esatto: `b790f868bccd9b252e00d75be0a2574d31ac0919`.
- `EXCEL_FAUNA_MODEL.species`: 23 specie; attributi `consumo`, `quotaAnimale`, `riproduzioneAnnua`, `mortalitaAnnua`, `aggressivita`, `addomesticabilita`, produzione e altri.
- `LivestockEngine.normalize/active/herdLoad/allocateCare/prepare/beforeHumans/afterHumans`: gestione matematica e integrazione nel ciclo produttivo.
- `c.herds[name]`: `count`, `knowledge`, `breedingSkill`, `careShare`, `grazing`, `slaughter`, `historicMax`.
- `SpeciesExperience.breeding(name)`: apprendimento condiviso per specie.
- `BreedingDiscovery.known/normalize/mark`: meccanismo esistente di scoperta generale; non equivale a sblocco universale di tutte le specie.
- Presente una prova tecnica di trasferimento di 10 mucche dalla fauna alla mandria. Non è una meccanica di cattura giocabile e non deve diventarlo automaticamente.
- `c.herds={}` allo stato iniziale.
- La classificazione sotto è **nuova progettazione**, non stato già implementato.

## Modello concettuale
**Stato biologico** separato da **conoscenza**:
1. Selvatico: popolazione nell'ecosistema.
2. Cattivo/in cattività: animali vivi mantenuti senza selezione riproduttiva.
3. Gestito/addestrato: convivenza e/o produzione limitata; non significa domestico.
4. Domestico: riproduzione ripetuta e selezione di più generazioni in un gruppo sotto controllo umano.

Distinguere a livello dati `speciesUnlocks[name]` (possibilità di gestire la specie) da `speciesExperience.breeding[name]` (competenza). Evitare che l'esperienza numerica da sola conceda automaticamente ogni funzione. Memorizzare la via storica della prima scoperta soltanto come metadato narrativo/di progressione, senza usare testi come codice.

### Profili specie statici (bozza concettuale)
Registro statico `DOMESTICATION_SPECIES_RULES` keyed esattamente con i nomi di `EXCEL_FAUNA_MODEL.species`.
Campi:
- `routes`: `prey|commensal|directed` -> `primary|experimental|forbidden` (solo possibilità; nessun trigger automatico).
- `maxOutcome`: `association|captivity|managed|domestic`.
- `difficulty`: indice relativo da bilanciare con test, non probabilità fittizia.
- `generationMin`, `controlledBreedingRequired`, `minimumBreeders`, `stressSensitivity`, `containmentDemand`, `handlingRisk`, `dietConstraints`.
- `archeologicalStatus`: `documented|historical-management|hypothetical`, per mantenere chiaro cosa è alternativo.
L'uso di `addomesticabilita` deve essere uno dei fattori, non un permesso sufficiente.

### Proposta iniziale di classificazione (soggetta a revisione scientifica e gameplay)
| Specie | Via/e da valutare | Massimo previsto e note |
|---|---|---|
| Capra | preda principale | domestico |
| Mucca | preda principale | domestico; rappresentare progenitore selvatico nella preistoria |
| Cinghiale | preda / commensale | domestico, rischio elevato |
| Renna | preda | gestione, eventuale domesticazione graduale |
| Cavallo | diretta (anche gestione della preda preliminare) | domestico, difficile |
| Cammello | diretta | domestico, difficile |
| Lupo | commensale | popolazione proto-canina/domestica dopo molte generazioni |
| Gatto selvatico | commensale | domestico/associato, percorso lungo |
| Coniglio | diretta sperimentale | domestico alternativo, tardivo/difficile |
| Bisonte | preda sperimentale | gestione; domesticazione alternativa molto difficile |
| Cervo | preda sperimentale | gestione; domesticazione alternativa molto difficile |
| Gazzella | preda sperimentale | cattività/gestione molto instabile |
| Volpe | commensale / diretta sperimentale | associazione; domesticazione alternativa molto difficile |
| Topo | commensale | associazione/infestazione, non comune risorsa zootecnica |
| Elefante | diretta sperimentale | addestramento/cattività; non automaticamente domesticazione |
| Ghepardo | diretta sperimentale | addestramento individuale, non allevamento domestico automatico |
| Mammut | preda sperimentale | gestione alternativa estrema, alta mortalità/rischio e riproduzione lenta |
| Lepre Artica | nessuna ordinaria | non comune mandria allevabile |
| Orso | nessuna ordinaria | non domesticabile nel sistema ordinario |
| Leone | nessuna ordinaria | non domesticabile nel sistema ordinario |
| Leopardo | nessuna ordinaria | non domesticabile nel sistema ordinario |
| Tigre | nessuna ordinaria | non domesticabile nel sistema ordinario |
| Tigre dai Denti a Sciabola | nessuna ordinaria | non domesticabile nel sistema ordinario |

NON usare questa tabella per aggiornare i parametri fauna o alterare la simulazione senza successiva approvazione. Per specie fossili, affermazioni di possibilità sono game design controfattuale, non fatti storici.

## Stato persistente proposto
Usare una struttura nuova versionata **solo per progressione e autorizzazioni**, preservando `c.herds` e `speciesExperience`:
```json
{
  "domestication": {
    "version": 1,
    "species": {
      "Capra": {
        "unlocked": false,
        "relationship": "wild",
        "activeRoute": null,
        "completedRoutes": [],
        "controlledGenerations": 0,
        "selectionProgress": 0
      }
    }
  }
}
```
Questa è un'illustrazione dello schema, non un pacchetto eventi importabile. Non attribuire la progressione a una regione quando è conoscenza condivisa della civiltà. Le mandrie e i loro capi rimangono regionali, con migrazioni/trasferimenti in transazioni esplicite.

## Interfaccia gestionale proposta
- Nascosta finché non è stata scoperta almeno una relazione gestibile con una specie; nessuna anticipazione di specie ignote.
- Schermata per insediamento, elenco mandrie già esistenti e dettagli per specie: numero, competenza condivisa e locale, cura richiesta/assegnata, dieta/foraggio, pascolo, contenimento, salute, nascite, morti e fughe registrate nell'ultima alba.
- Opzioni per mandria: ripartizione del lavoro `careShare`, pascolo `grazing`, macellazione `slaughter` con permessi e rischio; inserire prima comandi readonly, poi azioni effettive autorizzate.
- Ogni nuova acquisizione deve essere una transazione atomica con sottrazione dalla fauna regionale e aggiunta a una mandria della stessa specie, previa verifica di consistenza, disponibilità, sblocco e limiti; nessuna duplicazione né numeri negativi.
- Animali non domesticati: distinguere presenza in cattività da mandria produttiva; non applicare automaticamente tutte le rese di una specie domestica a individui catturati.
- Conversione cattività -> gestione -> domesticazione dipende da generazioni, riproduzione effettiva, dimensione minima del nucleo fertile, risorse e rischio; non da semplice trascorrere di giorni o clic.
- Non mostrare indicatori tecnici nascosti in descrizioni narrative se la civiltà non possiede la relativa conoscenza.

## Invarianti e test
- Fauna selvatica + animali gestiti: nessuna creazione non autorizzata in un trasferimento (nascite/morti separate e registrate).
- Allocazione pastori rispetta `WorkCohorts` e `WorkCustom`.
- Pascolo usa `RegionEngine.consume`, scorte di foraggio e cibo rimangono contabilità distinte.
- `FoodDistributionEngine`, `NutritionCohorts`, `NativeSlots`, salvataggi e `EventAdapter` invariati finché non serve un adattatore autorizzato.
- Vietato ricavare azioni eseguibili da descrizioni JSON.
- Test previsti: sblocco singola specie, isolamento di altre 22; acquisizione atomica; fallimenti per vincoli, predatori; ciclo alba; alimentazione/pascolo, riproduzione, mortalità, fughe; serializzazione/migrazione; idempotenza delle conseguenze Atlante; UI e flow chart.
- Test NON eseguiti in questa progettazione: nessun nuovo codice HTML implementato, nessun browser, nessuna simulazione integrata.

## Sequenza di implementazione raccomandata
1. **A**: configurazione statica per le 23 specie, migrazione sicura `normalizeSave`, stato individuale e validazioni, senza attivare nuovi comportamenti produttivi.
2. **B**: pagina gestione in sola lettura che espone dati effettivi delle mandrie e limita la conoscenza prima dello sblocco.
3. **C**: comandi interattivi `grazing`, `slaughter`, `careShare` con controlli di autorizzazione e test del ciclo alba.
4. **D**: acquisizione controllata, cattività e progressione generazionale; integrazione con fauna e infrastrutture.
5. **E**: collegamento sicuro delle tre vie all'Atlante mediante conseguenze nominate e approvate; mai un motore duplicato di domesticazione.
Ogni fase produce una candidata completa e un rapporto test, senza promozione automatica.

## Riferimenti scientifici per verifiche successive
- Melinda A. Zeder (2012), *Pathways to Animal Domestication*, Cambridge University Press.
- Driscoll et al. (2009), *From wild animals to domestic pets, an evolutionary view of domestication*, PNAS.
La tabella delle specie è una proposta progettuale e richiede verifica puntuale prima di diventare regola codificata.

## Decisioni aggiuntive confermate — 20 ottobre 2026
- **Zero iniziale intenzionale:** la competenza specifica per specie parte da 0. Nessun bonus minimo o offset artificiale nella formula. I primi punti di competenza provengono esclusivamente da eventi autorizzati delle vie preda, commensale e diretta; senza evento iniziale il progresso non parte.
- **Addomesticabilità già esistente:** riutilizzare esclusivamente `EXCEL_FAUNA_MODEL.species[name].addomesticabilita` quale parametro biologico di domesticazione; NON introdurre parametri aggiuntivi di stress, socialità, rischio, difficoltà o simili. Gli altri attributi di fauna esistenti possono conservare i propri effetti gestionali.
- **Esperienza ≠ domesticazione:** `SpeciesExperience.breeding(name)` rappresenta il sapere della civiltà sulla specie; il grado di domesticazione della popolazione va distinto. La conoscenza non si azzera alla perdita delle mandrie.
- **Soglie operative originali dell'Excel:** Selvatica 0, Gestita 10, Contenuta 30, Allevata 50, Domestica 80. Applicare prerequisiti materiali effettivi (es. riproduzione documentata) prima di passaggi avanzati.
- **Fallimenti e regressioni:** possibili per la popolazione gestita, senza cancellare automaticamente l'esperienza collettiva.
- **Vie non necessariamente esclusive:** consentire più vie realisticamente compatibili per la stessa specie, senza duplicare le conseguenze.
- **Dimensione mandria:** evitare progressi lineari illimitati per il mero numero di capi; considerare il solo numero effettivamente gestito con resa marginale decrescente, mantenendo la formula originale come riferimento da verificare nel VBA.
- **Fonte matematica:** `Riferimenti/Simulatore Mio Civ.xlsm`. Le formule di gioco si aggiornano soltanto dopo confronto puntuale con fogli/VBA, non tramite formule inventate.
- Questa sezione aggiorna le precedenti proposte dove divergono. **Nessuna implementazione HTML è attestata da questo documento.**
