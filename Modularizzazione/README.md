# Mio Civ — sorgenti modulari e build offline

Questa directory e una **candidata architetturale**, separata dagli HTML ufficiali.
Le due distribuzioni in dist/ sono HTML autonomi, senza risorse JS o CSS esterne.
Non usare direttamente i template o i file JS: i template contengono segnaposto
e i JS sono frammenti concatenati **nell'ordine originale** in un unico script.
Non sono moduli ESM: il file:// offline non deve caricare moduli esterni.

## Iniziare

Da radice repository (Python 3.9+ per pathlib.is_relative_to; Python 3.11 consigliato):

    python3 Modularizzazione/tools/build.py --check
    python3 Modularizzazione/tools/build.py
    node Modularizzazione/tools/test_static.mjs

Nessun pacchetto pip/npm e nessuna rete sono richiesti per la build. Python
ricompone CSS, JSON e JS mantenendo l'ordine di apertura e inizializzazione.
Il controllo --check confronta byte per byte i due HTML gia pubblicati.
Il controllo Git blob SHA-1 e la dimensione garantiscono che il risultato sia
identico alle candidate congelate all'origine del lavoro.

## Sorgenti

- src/gioco/template.html: interfaccia HTML e posizione di inserimento delle sezioni.
- src/gioco/css: CSS integrato.
- src/gioco/dati: cataloghi ed eventi JSON incorporati.
- src/gioco/js: motori, stato, eventi, societa, interfaccia, salvataggi.
- src/atlante/template.html: pagina Atlante.
- src/atlante/css: stili Atlante.
- src/atlante/dati: archivio editoriale, eventi e cataloghi.
- src/atlante/js: navigazione, editor, laboratorio, contratti e validatori.
- config/gioco.json e config/atlante.json: ordine esatto delle inserzioni e hash base.
- dist: due HTML finali distribuiti (candidati, NON ufficiali).

I nomi dei frammenti servono a individuare il codice, non sostituiscono le
dipendenze: il loro ordine in config e vincolante. Le sezioni estratte sono
contigue, quindi parte di una funzione puo richiamare simboli definiti altrove
senza import/export JS. Non riordinare senza validazione runtime.

## Modifica successiva

1. Creare una nuova branch da una candidata approvata e conservare il riferimento
   al vecchio blob; intervenire solo sul sorgente pertinente.
2. Eseguire prima test statici, poi browser, import/export, salvataggi, scelte
   sociali, dati legacy e simulazioni; non confondere i livelli di collaudo.
3. Se la modifica e intenzionale, ricostruire con --allow-changes e produrre
   un **nuovo** nome candidato, aggiornando config/output e i riferimenti base
   solo dopo aver documentato la nuova versione e le prove.
4. Non utilizzare --allow-changes come scorciatoia per superare regressioni.
5. Non sovrascrivere gli ufficiali o MANIFEST senza autorizzazione esplicita.

## Limiti della candidata

La build identica evita modifiche meccaniche, ma non equivale a un test
end-to-end Chromium o a una prova dei JSON di vecchie partite. Gli effetti
esistenti e gli errori preesistenti nella coppia B14B/12H restano gli stessi.
Il grande blocco grafico/mappa e il nucleo dell'editor Atlante sono ancora
sezioni ampie: suddividerli in sottofunzioni muterebbe il codice e richiederebbe
una fase successiva separata. Le 11 schede sociali non sono parametrizzate qui.
