# Origini — meccaniche condivise, mondo e prologo

**Verificato staticamente su main al 21/10/2026; test runtime NON eseguiti.** Documento di supporto alle quattro schede individuali delle Origini. Codice: Modularizzazione/src/gioco/js/15-origini.js:1-105 (OriginEngine), 28-stato-salvataggi.js:2 (baseState), 39-laboratorio-regioni.js:53 (bootstrap), 32-interfaccia-regione.js:22-30 (chiusura prologo).

## Assegnazione in creazione mondo

OriginEngine.assign(world, requested='auto') opera **prima dell'inizio della partita**. Per mondo non procedurale restituisce id nuove-terre, titolo La ricerca di nuove terre e target nullo, senza l'ordinaria struttura completa dell'origine. Per mondo procedurale parte da due candidati sempre possibili: nuove-terre e oltre-orizzonte. Aggiunge esploratori se vi è una regione vicina con hazard >=0.25, e mandrie se vi sono specie iniziali della patria con conteggio >=50, non carnivore, quotaAnimale<=0, resaCibo>=0.9 e destinazione confinante con clima compatibile. OriginEngine.eligible è a 15-origini.js:41-51.

L'ID richiesto è accettato solo se eleggibile; altrimenti viene sorteggiato uniformemente sulle opzioni con RNG deterministico WorldGen.rng(seed+'|origini|2'). La struttura procedurale è {id,target:null,species:null,transfer:0,seen:false}. Origine esploratori sceglie target fra regioni vicine pericolose. Origine mandrie trasferisce fin dalla generazione del mondo una quantità reale di fauna: max(1,floor(herd.count*(0.25+r()*0.15))), limitata a from[species]-1, aggiornando faunaInitial patria/destinazione e le liste fauna territoriali. **Non duplicare questo trasferimento nel futuro interprete di eventi.**

OriginEngine.chooseHomeland (15-origini.js:2-19) usa scorte, rinnovo, legname, acqua, clima e collegamenti per trovare una patria sostenibile e campionarla. prepareWorld (20-40) rinumera patria a r1, riscrive i riferimenti di regioni, fauna, pericoli e fiumi, e registra homelandSource. baseState() inizializza poi S.origin=world.origin, 40 persone nel campo iniziale, 160 cibo, 18 legname, 12 materiali e 0 medicinali. Queste sono **meccaniche di WorldGen/baseState** da conservare, non effetti da rieseguire all'apertura del prologo.

## Narrazione composta e comportamento UI

OriginEngine.title (15-origini.js:73) seleziona quattro titoli oppure il fallback «La terra dei primi fuochi». description (74-81) compone apertura dal terreno/clima della r1:

> Da molte stagioni il popolo vive in queste terre di [bioma in minuscolo], sotto un clima [clima in minuscolo]. Conosce i luoghi attorno ai suoi fuochi e ha imparato a trarne sostentamento.

Le parentesi sono descrittive, non testo letterale. I fallback sono «territorio» e «mutevole». Il suffisso è diverso per ciascuna origine e viene trascritto nella scheda individuale.

OriginEngine.activate (15-origini.js:82-101) è chiamata dopo S=load() all'avvio del Gioco (39-laboratorio-regioni.js:53). Se origin assente o activated già true termina; altrimenti imposta activated=true, gestisce **solo per esploratori** la spedizione iniziale concreta, registra una cronaca con titolo/descrizione e una memoria social di tipo origine. OriginEngine.show (102-104) al giorno 1 presenta la finestra «LE ORIGINI DEL POPOLO», il titolo, la descrizione e l'avviso fisso:

> Il cammino non è obbligatorio. Solo le terre già conosciute compaiono con informazioni attendibili; quelle oltre i confini richiedono esplorazione.

Il solo pulsante «Comincia il cammino» non è una scelta di destino: la Origine è già stata determinata. Chiudendo il prologo, closeModal in 32-interfaccia-regione.js:26 imposta S.origin.seen=true, salva e lancia WorkTutorial.start se giorno 1 e tutorial non visto. Il bootstrap dà precedenza a rapporti e decisioni pendenti rispetto al prologo.

## Persistenza, limiti e separazione dei sistemi

Il JSON della partita conserva S.origin, S.world.origin, regioni e faune, eventuale spedizione iniziale, memoria sociale, feed, seen e activated. seen indica la visualizzazione, activated l'applicazione: **non sono intercambiabili**. Impostare activated prima delle azioni non dimostra di per sé una transazione atomica; testare reload/interruzioni. Non rimuovere WorldGen, OriginEngine.assign/activate, CivEngine.receivePeople/takePeople, expeditionPlan, normalizzazione di coorti e spedizioni. Il nuovo sistema dichiarativo potrà sostituire i testi e la presentazione, ma non deve applicare nuovamente spostamenti faunistici o persone a partita già creata.

## Test richiesti, ancora NON eseguiti

Seed fisso e requested esplicito, tutte le opzioni valide/invalidi, modalità excel, eleggibilità delle regioni e branch mandrie/esploratori; confronto completo di world.origin, faunaInitial, coorti, equipaggiamento, cibo, spedizioni, memory, feed. Prova apertura/chiusura del prologo e avvio del Tutorial, riapertura di salvataggi legacy con activated/seen combinati e assenza di doppi effetti. **Eseguita qui solo ispezione statica**, non gameplay.
