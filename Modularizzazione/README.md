# Mio Civ — build e sviluppo con sorgenti modulari

L'architettura dei sorgenti modulari è ufficiale dal 20 ottobre 2026; gli HTML funzionali in `dist/` restano **candidati**, non promossi.
I due HTML dist sono autonomi: servono solo al giocatore, senza server né JS/CSS esterni.

## Comandi (da radice repository)

    python3 Modularizzazione/tools/build.py --check
    python3 Modularizzazione/tools/build.py
    node Modularizzazione/tools/test_static.mjs
    python3 Modularizzazione/tools/browser_probe.py
    node Modularizzazione/tools/test_readers.mjs
    node Modularizzazione/tools/test_editor.mjs

Requisiti: Python 3.9+ e Node.js per test statici. Nessuna dipendenza npm/pip.
Il browser test richiede Chrome/Chromium installato; non e un test esaustivo.
Il build --check non scrive file e confronta l'HTML generato con quello distribuito,
compresi byte, dimensioni e Git blob SHA degli snapshot congelati. Il comando
senza opzioni rigenera i dist ma rifiuta cambiamenti inattesi.

## Struttura

- src/gioco/template.html: HTML dell'interfaccia del Gioco e segnaposto.
- src/gioco/css/: foglio stile incorporato.
- src/gioco/dati/: i tre JSON storici incorporati.
- src/condivisi/registro-universale.json: fonte comune di 125 parametri e 22 operazioni.
- src/gioco/js/: motori esistenti più il modulo non mutante `26a-registro-universale.js`.
- src/atlante/template.html: HTML dell'interfaccia Atlante.
- src/atlante/css/: cinque fogli stile.
- src/atlante/dati/: quattro JSON incorporati (archivio, cataloghi, eventi).
- src/atlante/js/: editor, validatori e la consultazione `13-registro-universale.js`.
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

## Editor dichiarativo del catalogo — PR #17

L'editor unico del catalogo e' accessibile dalla mappa dell'Atlante.
Gli eventi nuovi sono in modalita registry; i contratti nativi non sono alterati.
Nuovo/Importa/Esporta/Ripristina lavorano sul catalogo persistito e validato.

- **125/125 lettori** disponibili come condizioni state.check con numeri, booleani,
  enum, insiemi e testo. Alcuni richiedono una chiave contestuale esplicita.
  I dati assenti e i territori non abitati non soddisfano i confronti.
- **22/22 operazioni** proposte dal menu condiviso con il Gioco; gli argomenti
  vengono controllati dai validatori reali prima dell'esportazione.
- Eventi con probabilita', ricorrenza, massimi e testi personalizzabili.
  Ogni scelta puo' avere fino a tre requisiti opzionali; il Gioco li controlla
  prima di mostrare ed eseguire le scelte.
- I prerequisiti di completamento riconoscono i nuovi eventi nel ledger.
  La sintassi id-evento#id-scelta consente di subordinare l'attivazione
  a un preciso esito, verificato sulle occorrenze concluse e salvate.
  I cicli dichiarativi fra eventi nuovi sono rifiutati e i collegamenti
  fra nuovi nodi sono disegnati sulla mappa.
- Il test Chromium test_editor.mjs crea **due eventi concatenati** tramite
  i controlli dell'Atlante, esporta il catalogo JSON, lo installa nel Gioco,
  risolve entrambe le scelte e verifica le scorte reali sotto 50, il morale,
  i vincoli sul ramo della scelta, il salvataggio e la non duplicazione.
- Gli HTML vengono aggiornati soltanto dopo successo nella branch candidata;
  main rimane invariato.

**Parti non ancora sviluppate/certificate**: conseguenze differite,
modello universale delle norme socioculturali e relativi conflitti,
destinatari al di fuori dei contratti esistenti, completa archiviazione dei
vecchi eventi nativi, migrazioni reali dei salvataggi storici e regressioni
esaustive sulle interazioni fra i motori. Non creare l'evento canonico
«La Prima Voce» prima della certificazione di queste parti.

## Registro Universale candidato v0.1 — PR #17

Il Gioco usa Impostazioni → Registro Universale per consultare i lettori e scaricare
il manifesto JSON. L'Atlante offre Registro Universale dalla mappa e dall'editor,
con ricerca dei parametri e dei contratti operativi. Il JSON è incorporato in
entrambe le build. Le letture passano per `EventAdapter.readParam`; i validatori
delle operazioni sono quelli già esistenti. Nessuna conseguenza è applicata dal registro.

- Runtime verificato: 125 parametri (45 globali e 80 regionali), non 116.
- Chromium all'alba 2: 124 disponibili, `regione.riserve_locali` assente legittimamente,
  zero mutazioni, dieci correzioni della PR #16 confermate.
- Test: parsing, export, save/load smoke, apertura/ricerca della UI Atlante e
  corrispondenza esatta dei due registri.
- Non certificati: vere migrazioni complesse, tutti gli eventi sociali, interprete
  universale, collegamenti differiti e creazione del nuovo evento «La Prima Voce».
- Build e hash candidati congelati solo sul ramo PR #17, mai su `main`.
