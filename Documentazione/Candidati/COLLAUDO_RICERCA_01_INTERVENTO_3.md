# RICERCA-01 — Intervento 3

Base della PR #91 `906041309a3c850a5939b65cce6472254f7f8bb8`. Candidata da 282 frammenti, 3.209.718 byte, SHA-256 `e9432ad82d00b7afbd18dd2592c93988c59e1309262d01a750e3f4e371847954`.

## Assegnazione e deterioramento

- `048-dedicatedstorageengine.jsfrag` normalizza `r.storagePriorities`. L'ordine iniziale è pesce, latte e derivati, carne, frutti e vegetali, radici e tuberi, frutti secchi e semi oleosi, semi e cereali. Segue il deterioramento di base decrescente, dato che il criterio precedente non definiva un ordine fisso per categoria. La normalizzazione mantiene le categorie valide nell'ordine scelto e aggiunge quelle mancanti.
- `DedicatedStorageEngine.allocate` assegna prima la sola quota riservata delle sementi. Poi segue le categorie, il rischio effettivo e l'alba di origine. Le parità residue mantengono l'ordine dei lotti. Il foraggio occupa solo la capacità che resta. La capacità costruita continua a sostituire quella domestica quando è superiore.
- `087-civengine.jsfrag` assegna lo spazio dopo i trattamenti e passa la mappa al deterioramento. `081-foodlotengine.jsfrag` usa i lotti esatti della mappa. Se le due esposizioni sono diverse, una protezione parziale produce porzioni distinte. La divisione conserva quantità, riserva, vitalità, specie, tecnica, provenienza, alba e flag di trattamento. Le porzioni usano i fattori ambientali già esistenti. Il replay DEV in `196-mio_civ_save_before_restore.jsfrag` riusa lo stesso contratto.
- `168-worktutorial.jsfrag` integra il selettore regionale, la modifica dell'ordine, capienza occupata e totale, foraggio, quantità protette ed esposte. Il prospetto corrente usa lo stesso allocatore. La Vista tecnica distingue i valori effettivi dell'ultima alba prima del deterioramento. La mappa per lotto vive solo durante il calcolo. Nei dati della partita rimane il riepilogo aggregato dell'ultima alba.
- `163-eventlab.jsfrag` inizializza e normalizza le priorità. `184-cargo_steps.jsfrag` le copia dall'origine al primo arrivo in un campo vuoto. I rinforzi di un campo abitato preservano l'ordine locale.

## Collaudo

I contratti verificano l'allocazione 20 carne e 10 pesce su 60 unità con capienza 30, priorità indipendenti, riserva di 8 unità su 20 con capienza 10, scarto della sola porzione esposta in condizioni controllate, ripartizione con il foraggio e riconciliazione di consumi, trattamento e deterioramento. Il test Chromium esercita modifiche dall'interfaccia, colonia e rinforzi controllati, esportazione, importazione, ricaricamento e backup completo delle priorità. I test dei trattamenti e delle osservazioni regionali e globali restano nella suite.

Trasporto dei lotti e regioni abbandonate restano nelle fasi dedicate. La prova di fondazione usa il percorso reale di arrivo con un viaggio controllato.

## Checklist manuale

1. Aprire Politiche, scegliere due campi e impostare ordini diversi. Verificare protetto, esposto e capienza occupata.
2. Con capienza limitata, riservare parte dei semi e mettere carne prima dei cereali. Verificare che la riserva abbia precedenza.
3. Proseguire un'alba con trattamento e clima caldo e umido. Confrontare l'assegnazione dell'ultima alba nella Vista tecnica.
4. Ripristinare un backup completo e ricontrollare l'ordine in entrambi i campi.
