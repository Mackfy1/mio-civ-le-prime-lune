# Catalogo canonico condiviso — 20 ottobre 2026

## Confronto empirico
Il Gioco aveva 44 eventi, schema 3.4; Atlante 45 eventi, schema 3.5. I 44 ID in comune sono identici anche nei dati e nelle scelte, senza alcuna differenza nei campi. Unico record aggiuntivo solo Atlante: `presenza-ormai-familiare` (mode=registry, conditions=species.match, 3 scelte con osservazione/gestione/caccia). Si differenziavano anche le etichette `version`.

## Architettura corretta
Unica sorgente: `Modularizzazione/src/condivisi/catalogo-eventi-canonico.json` con 45 definizioni. Ciascuna configurazione dichiara schema (identico 3.5), etichetta di build e ID esclusi. L'Atlante espone tutti i 45; il Gioco continua a partire dai medesimi 44 di prima ed esclude ESPLICITAMENTE `presenza-ormai-familiare` per non introdurre una nuova attivazione inavvertitamente. La differenza e' ora tracciata e controllabile, non una divergenza nascosta.

La build incorpora il JSON risultante direttamente nei due HTML offline senza fetch esterno. Non esistono nuove azioni eseguibili da JSON. Vecchi cataloghi v3.4 restano accettabili attraverso la migrazione gia presente nel validatore; differenze nei salvataggi storici richiedono ancora prove end-to-end. Non sono state aggiunte nuove meccaniche native.

## Test
Verificare le Actions della PR: ricostruzione, V8, Chromium e probe runtime. I risultati specifici NON sono dichiarati qui finche' CI non termina.
