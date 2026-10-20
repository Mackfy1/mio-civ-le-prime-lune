# Mio Civ — build e sviluppo con sorgenti modulari

La nuova architettura e **candidata** e non sostituisce il codice ufficiale.
I due HTML dist sono autonomi: servono solo al giocatore, senza server né JS/CSS esterni.

## Comandi (da radice repository)

    python3 Modularizzazione/tools/build.py --check
    python3 Modularizzazione/tools/build.py
    node Modularizzazione/tools/test_static.mjs
    python3 Modularizzazione/tools/browser_probe.py

Requisiti: Python 3.9+ e Node.js per test statici. Nessuna dipendenza npm/pip.
Il browser test richiede Chrome/Chromium installato; non e un test esaustivo.
Il build --check non scrive file e confronta l'HTML generato con quello distribuito,
compresi byte, dimensioni e Git blob SHA degli snapshot congelati. Il comando
senza opzioni rigenera i dist ma rifiuta cambiamenti inattesi.

## Struttura

- src/gioco/template.html: HTML dell'interfaccia del Gioco e segnaposto.
- src/gioco/css/: foglio stile incorporato.
- src/gioco/dati/: i tre JSON incorporati.
- src/gioco/js/: 40 sezioni ordinate di motori, eventi, dati visivi e interfaccia.
- src/atlante/template.html: HTML dell'interfaccia Atlante.
- src/atlante/css/: cinque fogli stile.
- src/atlante/dati/: quattro JSON incorporati (archivio, cataloghi, eventi).
- src/atlante/js/: 13 sezioni per editor, navigazione, contratti e validatori.
- config/: mappe dei segnaposto e ordine vincolante dei frammenti.
- tools/: generatore, test statici, probe Chromium su copie temporanee.
- dist/: i due file HTML completi candidati.

I frammenti JavaScript sono sorgenti organizzati, **non ESM e non file autonomi**.
La build li inserisce nel singolo script originale, nello stesso ordine; alcuni
frammenti Atlante appartengono al medesimo IIFE e non possono essere eseguiti da soli.
Non caricare file JS esterni dall'HTML: la distribuzione deve rimanere offline.

## Aggiornamenti successivi

1. Creare una branch da questa candidata, identificare la base esatta, conservare
   i blob originali e modificare solo le sezioni pertinenti.
2. Eseguire i controlli e il confronto regressivo. Quando le differenze sono
   intenzionali, generare un NUOVO output con --allow-changes e rinominarlo
   modificando config/output, lasciando intatti gli artefatti approvati.
3. Aggiornare il riferimento SHA base della nuova candidata soltanto dopo
   il collaudo, e documentare tutti i nuovi test eseguiti e i mancanti.
4. Verificare in browser import/export, salvataggi veri v1.61, eventi, decisioni
   e coorti prima di promuovere una nuova versione ufficiale.
5. Non sovrascrivere gli HTML ufficiali, MANIFEST.json e STATO_PROGETTO.md
   senza autorizzazione esplicita.

Vedi Documentazione/Candidati/RAPPORTO_MODULARIZZAZIONE_LOSSLESS_2026_10_20.md
per prove concrete, rischi e limitazioni. Non considerare automaticamente
completata la parametrizzazione delle 11 schede sociali.
