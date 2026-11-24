# Audit tecnico — Introduzione dell'attività autonoma Produzione

**Stato:** analisi preventiva; nessuna modifica al codice eseguibile.  
**Base verificata:** commit `0e6b88dc0e6733587e6a364d2dddecf3f510efc8`, ramo `sviluppo/ricerca02-evaporazione-sale`, PR #92.  
**Decisione approvata:** `Documentazione/Candidati/PROGETTAZIONE_DIRETTIVA_PRODUZIONE_2026-11-24.md`.

## Mappa confermata delle dipendenze

| Livello | File | Stato corrente | Modifica prevista |
|---|---|---|---|
| Professioni canoniche | `026-work_names.jsfrag` | 7 chiavi, niente `produzione` | Ottava chiave |
| Etichette attività | `089-activities.jsfrag` | Manca Produzione | Etichetta e icona |
| Quote macro | `028-economicvba.jsfrag` | Quote da `WORK_NAMES`, peso = `1/priorità` | Inserimento automatico dopo elenco, formula invariata |
| Consuetudini | `040-workcustom.jsfrag` | Validazione su `WORK_NAMES`, `S.unlocked[k]` | Controllare abilitazione/visibilità al nuovo sblocco |
| Coorti | `041-workcohorts.jsfrag` | `assign`, `rebalanceHerd`, `totals` da `WORK_NAMES`, filtri per sesso | Integra automaticamente ma testare bilancio e restrizioni |
| Piano generale | `043-workengine.jsfrag` | `active.estrazione` include richiesta evaporazione; produzione contabilizzata come sottrazione a Estrazione | Attivare `active.produzione` solo con lavoro producibile; rimuovere evaporazione da Estrazione; nuova contabilizzazione |
| Evaporazione | `086-saltevaporationengine.jsfrag` | Produzione richiede quota assegnata, lavoro 3 al fuoco/1+0,2 al sole | Preservare costi/esiti e spostare soltanto assegnazione lavorativa |
| Simulazione alba | `087-civengine.jsfrag` | `evaporationBudget` da `shares.estrazione`, pesi condivisi; `workByActivity` include `evaporazioneSale` | Usare quota Produzione autonoma; separare pianificato/effettivo, contare solo una volta lavoro eseguito |
| Priorità locali | `165-seasonalplanning.jsfrag` | `effectivePriorities` combina globali e override regionali; `localDirectivesHtml` usa `allowedActions()` | Assicurare nuova professione anche in scope locale |
| Guida lavoro | `168-worktutorial.jsfrag` | `rows('activity')` usa `allowedActions`, ma `results()` ha elenco fisso delle sette attività | Includere Produzione nel tutorial e resoconti |
| Dashboard | `186-workdashboard.jsfrag` | `WorkMetricsEngine.keys` e `formatProduction(k)` costruiscono elenco/risultati | Nuova riga e risultato reale di Produzione |
| Storico | `185-workmetricsengine.jsfrag` | `keys` e grafici contengono liste fisse | Registrare `act_produzione`, adeguare grafici e evitare doppio conteggio |
| Contratto Atlante | `139-unifiedworkcontract514.jsfrag` | Lista attività esplicita in `activities` per azioni/condizioni | Aggiungere Produzione con prerequisiti appropriati |
| Effetti Atlante | `140-unifiedworkeffects514.jsfrag` | Modifica priorità solo se `S.unlocked[k]` e `S.priorities` contiene la chiave | Estendere inizializzazione e sblocco senza bypass |
| UI estrazione | `176-tech_pie_colors.jsfrag` | Riquadro evaporazione dentro Estrazione | Spostare in nuova Direttiva Produzione, senza duplicare le impostazioni |

## Questioni critiche prima della modifica

1. **Sblocco/inizializzazione delle priorità:** identificare definizioni di `baseState`, `S.unlocked`, `allowedActions`, `renderPriorities`, default `S.priorities` e preferenze locali, verificandone punti di lettura/salvataggio. Non sono ancora stati localizzati *tutti* in questo audit: passaggio obbligatorio nell'implementazione, non dare per chiusa la mappatura.
2. **Lavoro non produttivo:** `active.produzione` deve essere falso se tecnologia o fonte non disponibili, priorità interna disattiva, materiale mancante o nessuna fase lavorativa richiesta. Se è falso, la quota viene ridistribuita senza sottrarre capacità alle altre professioni.
3. **Lavoro atomico:** avvio fuoco = 3 unità nella stessa alba; raccolta sole = 0,2. Se la quota Produzione < domanda, il motore non deve consumare legna/lavoro e deve rendere visibile il motivo.
4. **Doppio conteggio:** `CivEngine` oggi modifica `shares.estrazione` e aggiunge separatamente `workByActivity.evaporazioneSale`. Occorre distinguere chiaramente *quota pianificata*, *lavoro davvero eseguito* e *dettaglio processo*, evitando di sommare sia `produzione` sia `evaporazioneSale` come lavori indipendenti. `WorkMetricsEngine.capture()` e `WorkDashboard.show()` sommano attualmente tutti i valori di `workByActivity`, quindi una semplice aggiunta duplicherà l'attività.
5. **Coorti:** verificare invarianti `Σ lavori delle coorti <= capacità utilizzabile` tenendo conto di prenotazioni (prova sperimentale, avvicinamento diretto), restrizioni di sesso, cura mandrie, eventi predatori, emergenze.
6. **Esperimenti:** il motore riserva le **prove sperimentali** di evaporazione attraverso la quota Artigianato; la migrazione richiesta riguarda la **produzione ordinaria**, non necessariamente l'avvio delle prove già collaudate. Non cambiare questo percorso per effetto collaterale.
7. **Persistenza:** priorità generale Produzione, priorità interne e metodo devono sopravvivere a salvataggio/ricaricamento; vecchi salvataggi non prioritari, ma le partite candidate correnti non devono generare eccezioni.

## Strategia di implementazione suggerita

A. Completare la ricognizione delle definizioni e dei punti di stato/priorità; predisporre un test di baseline sul lavoro globale e per coorte.  
B. Aggiungere la professione a elenco, etichette, stato iniziale e sblocco; prima nessuna lavorazione automaticamente attiva.  
C. Integrare la quota in `WorkEngine` e passare `shares.produzione` al motore dell'evaporazione, togliendo l'evaporazione dal calcolo interno di Estrazione.  
D. Modificare la contabilizzazione delle coorti e dei consuntivi per rappresentare `produzione` una sola volta; dettagli `evaporazioneSale` come sotto-metrica **non additiva**.  
E. Spostare la UI in Direttiva Produzione e aggiornare preferenze locali, consuetudini, tutorial, contratto eventi, dashboard e grafici.  
F. Test secondo `PROTOCOLLO_COLLAUDO_ESSENZIALE.md`.

## Test deterministici imprescindibili

1. Tecnologia non acquisita: Produzione non sottrae lavoro; nessuna direttiva indebita.
2. Tecnologia acquisita e fonte disponibile, Produzione=1, Estrazione=0: avvio e completamento lotto; caso inverso Produzione=0 ed Estrazione=1 non avvia evaporazione.
3. Produzione attiva con quota <3,0 per fuoco: nessun lotto, nessuna legna consumata, diagnosi comprensibile.
4. Produzione 3,0 o maggiore: consumo 3,0 lavoro e 0,8 legna, output 0,6 dopo due albe, nessun consumo in attesa.
5. Sole: costo 1,0 all'avvio e 0,2 alla raccolta, 10 albe fisse.
6. Professioni con restrizioni e più coorti: `Σ lavoro effettivo <= capacità` e contabilità senza doppie somme tra macroattività/sottoprocessi; verifica con e senza incidenti e prenotazioni.
7. Due regioni: priorità globali/locali, stato indipendente lotti e risorse, nessuna condivisione automatica.
8. Diario lavoro, grafici, consuetudini, Atlante e salvataggio/ricaricamento: produzione presente e coerente, nessuna regressione in estrazione o artigianato.

**Risultato di questo audit:** architettura compatibile con l'estensione, ma **implementazione non autorizzata a presumere che bastino tre file**. La modifica è trasversale e riguarda la contabilità, i contratti dichiarativi e i filtri di sblocco.
