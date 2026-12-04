# PR #95 — Correzione del preparatore ripari dal percorso UI

Base `e870e43965fa0706b96ebf567e53566eaac6ce63`; ramo `candidate/ricerca03-prime-abitazioni`. PR in bozza, nessun merge.

## Causa verificata

Riprodotto con click effettivi: Atlante Studio → ricerca/selezione «Una struttura che resista» → Verifica → Prepara partita di test → Scenario predisposto → Conferma configurazione → Nuovo scenario di test → Crea mondo → Strumenti sviluppatore.

L'adattatore `dev-shelter-replay` era riconosciuto correttamente. Con la dotazione standard 18 legname / 12 materiali comuni non poteva raggiungere i 30 posti costruiti: la ricetta originale produce lotti da 4 posti, con 2 lavoro e 2 materiali/legname per lotto. Occorrono almeno otto lotti; inoltre l'allocatore originale richiede che l'intera richiesta giornaliera sia finanziabile. Le assegnazioni frazionarie possono quindi richiedere una dotazione superiore ai soli otto lotti completi. All'esaurimento il rollback annullava l'intera cronologia, facendo tornare all'alba 1 con zero adattatori riusciti e tre condizioni mancanti.

Il precedente test RICERCA-03 usava 200 legname/materiali e chiamava direttamente l'API del preparatore. Gli altri test dei ripari usavano scorte 100/200. Il percorso UI standard era verificato per la cucitura, non per questi nove bersagli. Il collaudo precedente era dunque insufficiente per rilevare questo errore di integrazione; non si trattava di una variazione delle condizioni canoniche.

## Correzione circoscritta

Unico frammento sorgente modificato: `196-mio_civ_save_before_restore.jsfrag`.

- Nuovo `dev-shelter-stocks`, solo negli scenari DEV predisposti degli inneschi RICERCA-03. La dotazione iniziale è calcolata dalla ricetta nativa: lotti necessari alle soglie, margine di un'allocazione giornaliera misurato con `EquipmentEngine.craft` su copia isolata, costo configurato di un contributo di ricerca a lavoro pieno. È un preventivo prudenziale, non una nuova formula del gioco.
- Le aggiunte sono dichiarate nel rapporto, entrano nelle scorte reali regionali e vengono poi consumate realmente dal replay. Nessun edificio, contatore di esperienza, progresso sperimentale o conoscenza viene impostato artificialmente.
- Le quantità personalizzate vengono preservate. Un importo positivo inferiore al preventivo può essere sufficiente e resta sottoposto al motore originale; non viene respinto soltanto perché inferiore alla stima. Uno zero incompatibile resta zero e viene spiegato senza inventare risorse. Le quantità non personalizzate possono ricevere la dotazione DEV dichiarata.
- Il replay originale continua a usare capacità lavorativa disponibile, lotti, costi, usura, `recordExperience` e albe distinte. Le direttive temporanee vengono ripristinate. I fallimenti riportano alba, lavoro e scorte osservati prima del rollback.
- Gli eventi informativi e l'annuncio selezionati in Atlante partono dall'innesco canonico. In seguito occorrono scelta, autorizzazione e ricerca ordinaria reale; non viene predisposto artificialmente il progresso richiesto dal bersaglio finale.
- Scenario naturale senza dotazione automatica o replay. Condizioni, catalogo, probabilità 8% degli inneschi, motori e meccaniche di ricerca invariati.

Nel caso standard di «Una struttura che resista»: dotazione proposta 21,991 legname / 21,941 materiali; aggiunti 3,991 / 9,941 rispetto a 18 / 12. Replay: 16,580903 lavoro, legname e materiali consumati; 32 posti costruiti, 120 albe di occupazione, capacità residua 20,628213. I saldi regionali coincidono con apertura meno consumi. La dotazione è sintetica DEV, mentre il lavoro, i consumi, i lotti e l'esperienza vengono registrati dai motori originali: non è una partita naturale.

## Collaudo effettivo dei nove ingressi UI

Comando: `python ModularizzazioneFase5/tools/test_dev_ripari_interfaccia.py`.

Nessuna chiamata alle funzioni interne del preparatore per creare o far avanzare lo scenario. Navigazione, configurazione, conferme, eventuale scelta canonica e accesso a Strumenti sviluppatore avvengono tramite click e campi reali. Gli evaluate leggono soltanto gli esiti. Contesti browser indipendenti, seed documentati nel JSON.

| Bersaglio selezionato in Atlante | Ingresso effettivo predisposto | Alba | Posti costruiti cumulativi | Albe occupate | Capacità residua | Tiro iniziale |
| --- | --- | --- | --- | --- | --- | --- |
| `prime-abitazioni-osservazione-ripari` | `prime-abitazioni-osservazione-ripari` | 123 | 32 | 120 | 20.628213 | not-eligible |
| `prime-abitazioni-riparo-instabile` | `prime-abitazioni-riparo-instabile` | 63 | 20 | 60 | 16.135470 | not-eligible |
| `prime-abitazioni-giunture` | `prime-abitazioni-giunture` | 28 | 40 | 25 | 38.139505 | not-eligible |
| `prime-abitazioni-prove` | `prime-abitazioni-prove` | 183 | 36 | 180 | 18.342337 | not-eligible |
| `prime-abitazioni-rami` | `prime-abitazioni-osservazione-ripari` | 123 | 32 | 120 | 20.628213 | not-eligible |
| `prime-abitazioni-copertura` | `prime-abitazioni-osservazione-ripari` | 123 | 32 | 120 | 20.628213 | not-eligible |
| `prime-abitazioni-sostegni` | `prime-abitazioni-osservazione-ripari` | 123 | 32 | 120 | 20.628213 | not-eligible |
| `prime-abitazioni-imitare` | `prime-abitazioni-osservazione-ripari` | 123 | 32 | 120 | 20.628213 | activated |
| `scoperta-prime-abitazioni` | `prime-abitazioni-osservazione-ripari` | 123 | 32 | 120 | 20.628213 | not-eligible |

Tutti i nove ingressi hanno prerequisiti dell'innesco soddisfatti. Nei quattro eventi iniziali viene mantenuto quello selezionato; nei cinque bersagli successivi viene predisposta l'osservazione iniziale. «activated» nella riga di «Una struttura da imitare» significa che è stato aperto il popup iniziale, **non** l'evento informativo o la scoperta. Nessun tiro o risultato è forzato: sono osservati esiti favorevoli e sfavorevoli della probabilità originale.

Per tutti i nove casi: albe senza duplicazioni, esperienza edilizia uguale ai lavori/lotti realmente registrati, consumi riconciliati, direttive ripristinate, catalogo 99 eventi, progresso sperimentale pagato 0 e tecnologia sconosciuta. Se compare il popup iniziale, il test esegue la scelta favorevole canonica; «Cerca decisione canonica» non salta le fasi successive.

Altri tre scenari UI PASS:

1. Materiali manuali 0: conservati; nessuna cronologia o dotazione aggiunta, impedimento esplicito.
2. Materiali manuali 18 e legname 19: conservati senza aggiunte, replay completato; il preventivo prudenziale non diventa un falso requisito.
3. Scenario naturale: alba 1, dotazione ordinaria 12 materiali, zero adattatori, nessuna esperienza o infrastruttura inventata.

Totale: **12 scenari UI PASS**, nessun errore JavaScript. Dati misurati, requisiti, seed, saldi e riepiloghi delle albe in `ModularizzazioneFase5/reports/ricerca03_dev_ripari_ui.json`. Le storie complete vengono verificate dal test e sintetizzate nel file per evitare duplicazioni.

## Altri controlli eseguiti

- PASS build dai 282 frammenti, strict-release/check, integrità, audit e sintassi dei 10 script.
- PASS contratti dei motori e pipeline in copia temporanea.
- PASS `test_ricerca03_progressiva.py`: sei gruppi, 105 confronti LAB-08, motore di ricerca, quattro cronache, scoperta, costi e persistenza.
- PASS `test_associazioni_annunci_atlante.py`: 71 tecnologie, 53 collegamenti aperti, 13 annunci; Prime abitazioni resta a nove associazioni.
- PASS contratto famiglie alimentari e sincronizzazione Atlante–Gioco, 99 eventi.
- Confermato dal diff: nessuna modifica del catalogo canonico, di TechnologyEngine, WorkEngine, EquipmentEngine o delle formule ordinarie. Il cambiamento è nel preparatore DEV.
- Il nuovo test UI è inserito nel workflow Fase 5. Esito della nuova esecuzione GitHub Actions riportato nella PR e nella consegna finale.

## Limiti e artefatto

Questa verifica certifica i nove percorsi di selezione/preparazione e il loro ingresso reale. Non dichiara attivati artificialmente i cinque eventi successivi; l'intera ricerca deve continuare con le sue regole. Non è stata ripetuta una campagna naturale lunga, né il collaudo estetico generale. Altre configurazioni demografiche o direttive che rendano materialmente irraggiungibili i requisiti possono ancora essere rifiutate con diagnosi e rollback.

`ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html

**3,330,957 byte** — SHA-256 `bbcecbe869877fc6f4553a77f206540695820d6992a7d92632229d6e48453628`.

Per il collaudo manuale: ripetere la selezione dell'evento con Scenario predisposto e parametri standard, verificare due adattatori riusciti e i tre requisiti dei ripari soddisfatti. Un tiro 8% sfavorevole è un esito normale: si può usare «Cerca decisione canonica» quando eleggibile o avanzare le albe. Dopo la scelta favorevole, autorizzare lo studio e assegnare Costruzione; nessuna osservazione avanzata o tecnologia è garantita.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html)
