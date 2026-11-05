# RICERCA-01 — Intervento 4

Base PR #91 `bee6c90a08028487d3221d3b70346e31ab55e8bc`. Candidata da 282 frammenti, 3.212.928 byte, SHA-256 `6b4dae9445ac5b99eee2675e822ea59d4dd729c4440384a82f5d5e995d3ebf2d`.

## Contratto dei viaggi

- `081-foodlotengine.jsfrag` usa `travelAvailable` e `takeTravelFood` per verificare e prelevare le quantità dai lotti. Il prelievo usa l'ordine già adottato dal consumo senza registrare un pasto. La quantità disponibile rispetta entrambi i limiti esistenti, i lotti non riservati e le scorte accessibili a StockEngine. In caso di rifiuto non cambia né l'inventario né lo stato dei viaggiatori.
- Migrazioni e trasferimenti salvano `foodManifest` accanto a `cargo.food`. La distinta aggrega quantità con proprietà identiche e conserva categoria, provenienza, tecnica, stato trattato, qualità, danno, specie, vitalità e alba. Nessuna riserva è trasportata. Alla consegna `receiveTravelFood` distribuisce il residuo proporzionalmente alle quantità dei gruppi. Il consumo di viaggio resta aggregato e la distinta non viene modificata durante il percorso.
- `184-cargo_steps.jsfrag` collega partenza, migrazione totale, arrivo e trasferimento. Le consegne già registrate non si ripetono. `176-tech_pie_colors.jsfrag` usa lo stesso prelievo per i gruppi rientrati in un campo abbandonato che ripartono. La raccolta lungo il percorso mantiene il calcolo precedente. L'eredità di direttive e priorità resta nel percorso di fondazione.
- `178-routeengine.jsfrag` preleva i lotti delle spedizioni e conserva l'autorizzazione esplicita tramite StockEngine. La spedizione continua a consumare e raccogliere in forma aggregata. Il percorso preesistente di rientro restituisce persone e attrezzature, senza accredito di provviste residue al campo.
- Manifest, HTML generato, contratti Node e suite Chromium aggiornati.

## Compatibilità e collaudo

I viaggi partiti con questa candidata conservano la distinta nei normali salvataggi, esportazioni e backup. Un viaggio precedente con solo il totale non contiene dati sufficienti per ricostruire composizione e stato. Il residuo alimentare senza distinta viene segnalato in cronaca e non accreditato. Persone, attrezzature e altri carichi seguono i percorsi esistenti. Nessuna ricostruzione retroattiva dei lotti già disallineati.

Superati build strict, integrità, pipeline locale, audit JavaScript, contratti cumulativi, 27 asserzioni d'integrazione e 18 controlli Chromium nativi. Il contratto numerico verifica 100 meno 30 all'origine e 30 meno 12 uguale 18 alla consegna, con riserve e proprietà intatte. La prova Chromium esercita partenza effettiva, esportazione/importazione, ripristino del backup completo e ricarica durante il viaggio, colonia, trasferimento con consegna ripetuta respinta, partenza di spedizione con autorizzazione e consumo, e partenza della migrazione totale. Le fixture controllano rotte e scorte. Il backup reale dell'alba 147 ha superato la regressione di importazione e consolidamento con la direttiva regionale. Il backup reale non conteneva il viaggio creato dal nuovo collaudo.

## Checklist manuale

1. Con 100 unità e una riserva protetta, avviare un viaggio con 30 unità. Verificare 70 unità nel campo e 30 in viaggio.
2. Esportare e ripristinare mentre il viaggio è in corso. Alla consegna, confrontare il residuo con il consumo previsto dalla rotta.
3. Trasportare alimenti conservati o già trattati senza successo. Controllare tecnica, qualità e stato dopo l'arrivo.
4. Tentare una spedizione che richiede di aprire la riserva. Verificare il rifiuto iniziale, autorizzare il prelievo e verificare il nuovo bilancio.
