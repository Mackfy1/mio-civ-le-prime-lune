# Mio Civ — Le Prime Lune
## Principi fondamentali: scoperta, conoscenza, tecnologie ed eventi

**Stato:** principi progettuali approvati dall'utente — 27 ottobre 2026.

### 1. Il giocatore impara insieme alla civiltà
Il giocatore non possiede un sapere enciclopedico sul mondo o un percorso di sviluppo precostituito. Scopre fenomeni, possibilità e limiti attraverso le osservazioni e le esperienze della comunità. Le conoscenze non ancora acquisite non vanno presentate come certezze.

### 2. Il mondo segue regole indipendenti dalle conoscenze della comunità
I motori simulano fenomeni e conseguenze reali anche quando nessuno li comprende. Il sistema distingue esplicitamente ciò che *è vero nel mondo* da ciò che la comunità *osserva, ipotizza o conosce*.

### 3. Distinzione fra osservazione, ipotesi, esperienza, conoscenza e tecnologia
- **Osservazione:** un fenomeno effettivamente percepito.
- **Ipotesi:** spiegazione elaborata dalla comunità, anche errata.
- **Esperienza:** risultati accumulati attraverso tentativi e osservazioni.
- **Conoscenza:** comprensione sufficientemente consolidata per orientare le azioni.
- **Tecnologia:** capacità pratica resa possibile da conoscenze, risorse e lavoro.

### 4. Scoperte emergenti, non ricompense automatiche
La progressione indicativa è **fenomeno osservabile → interpretazione → sperimentazione → risultati → consolidamento → capacità pratica**, ma non è una catena obbligatoria. Più percorsi possono convergere sulla medesima conoscenza. Un singolo evento o la scelta di una risposta non deve necessariamente sbloccare una tecnologia.

### 5. Interfaccia coerente con il sapere disponibile
Evitare alberi tecnologici onniscienti, percentuali di successo e nomi di tecnologie sconosciute presentati in anticipo. Mostrare descrizioni, osservazioni e informazioni più precise solo quando la comunità le acquisisce. Il giocatore non deve conoscere formule o variabili nascoste prima della loro scoperta.

### 6. Eventi come indizi e decisioni, non soluzioni rivelate
Gli eventi devono esprimere situazioni, ipotesi, scelte plausibili e conseguenze nella prospettiva della comunità. Evitare opzioni del tipo «sblocca tecnologia» o «+10 progresso» quando rivelano conoscenze non possedute. Le conseguenze possono essere differite, incerte e ambigue.

### 7. È possibile sbagliare e imparare
Le interpretazioni della comunità possono essere false o incomplete. Esperimenti falliti possono comunque fornire osservazioni utili. Scoperte successive possono confermare, correggere o smentire le credenze precedenti.

### 8. Mistero senza opacità frustrante
Non rivelare le risposte non significa nascondere ogni indizio. Fallimenti e risultati devono lasciare tracce osservabili e interpretabili, così che il giocatore possa migliorare le decisioni attraverso l'esperienza, senza leggere formule interne.

### 9. Nessun percorso di civiltà obbligatorio
Agricoltura, sedentarietà e specifiche tecnologie non costituiscono una progressione obbligata. Comunità nomadi, cacciatrici, raccoglitrici o miste possono seguire traiettorie diverse e vitali in ambienti appropriati.

### 10. Separazione fra Atlante e Gioco
L'**Atlante** definisce contenuti dichiarativi e completamente modificabili: testi, eventi, condizioni, scelte, collegamenti, tecnologie e operazioni tipizzate supportate. Il **Gioco** verifica le condizioni ed esegue le conseguenze attraverso i motori responsabili; l'Atlante non contiene codice eseguibile né duplica la simulazione. Operazioni non supportate vanno segnalate esplicitamente.

### 11. Nessun effetto duplicato
Ogni conseguenza meccanica deve avere un punto unico di applicazione nel motore competente (per esempio il deterioramento in `FoodLotEngine`). Le tecnologie modificano capacità o parametri tramite adattatori validati, non attraverso formule concorrenti.

### 12. Metodo di progettazione tecnologia per tecnologia
Per ciascuna tecnologia: analizzare la scheda originale nell'Atlante; verificare prerequisiti, fenomeni osservabili e conoscenze; individuare motori e operazioni disponibili o mancanti; progettare con l'utente una rete non obbligatoria di eventi, scelte ed esiti; integrare e collaudare nel Gioco prima di considerarla completata. Le nuove meccaniche richiedono sviluppo dei motori, non scorciatoie nel JSON.
