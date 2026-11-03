# PR #82 — Diagnosi della sopravvivenza, albe 300–360

## Metodo

Riferimento `fb7ad8cc8b10c2ab92279850d1c4c672729fe6f8`, stesso HTML collaudato nel rapporto precedente. Chromium, seme `MC-MW186KXB-1WDD5`. Riprodotto il percorso C con le stesse scelte ordinarie e le scelte STEP12 forare, distanti e regolari. Per ciascun confronto sono state create due sessioni dallo stesso snapshot del localStorage all'alba 300. Le sessioni usano i normali comandi del giocatore. Nessuna modifica al codice o alle estrazioni casuali. I dati numerici provengono dal motore reale. Il test non fissa il generatore casuale.

## Esito del controllo

Le cifre del lavoro sono unità effettive registrate, anche frazionarie. Popolazione e scorte sono di fine alba. Il fabbisogno riguarda le razioni calcolate durante l'alba.

| Alba | Abitanti | Fabbisogno | Cibo prodotto e consumato | Raccolta / caccia | Artigianato residuo / estrazione | Lavoro sperimentale |
|---:|---:|---:|---:|---:|---:|---:|
| 301 | 40 | 6,71 | 4,91 | 8,30 / 8,30 | 2,77 / 2,07 | 0 |
| 310 | 40 | 6,71 | 4,78 | 7,24 / 7,24 | 2,41 / 1,81 | 0 |
| 320 | 38 | 6,31 | 3,90 | 5,44 / 5,44 | 1,81 / 1,36 | 0 |
| 328 | 33 | 5,63 | 2,43 | 3,39 / 3,39 | 1,13 / 0,85 | 0 |
| 334 | 25 | 4,56 | 1,03 | 1,43 / 1,43 | 0,48 / 0,36 | 0 |
| 348 | 14 | 2,46 | 0,21 | 0,29 / 0,29 | 0,012 / 0,073 | 0,086 |
| 360 | 0 | 0,20 | 0,02 | 0,028 / 0,028 | 0 / 0,007 | 0,009 |

Nel controllo si registrano **40 morti per fame**, zero naturali o da esposizione, zero nascite. Cibo e riserva a zero, politica `libero`, nessuna restrizione di riserva e nessuno scarto quantitativo da deterioramento. La produzione complessiva è 33,20 unità di raccolta e 102,19 di caccia. Pesca, coltivazione e allevamento non contribuivano. All'alba 301 il lavoro totale è già all'81% del teorico, alla 328 al 40%, dalla 348 al 7,8% nei campioni. Il debito alimentare aumenta prima della prima prova. La minore capacità lavorativa riduce la produzione più rapidamente del fabbisogno, mentre le morti riducono ulteriormente la forza lavoro.

Non è stata prodotta alcuna attrezzatura nel controllo. Gli attrezzi artigiani scendono da 3,388 a 3,337 per usura. All'alba 301 la copertura è 8,47%. All'alba 328 supera il 10% perché 3,343 attrezzi sono rapportati a 33 abitanti. La sperimentazione compete per il lavoro artigianale residuo, ma il disavanzo alimentare precede l'evento e il campione di cucitura consuma materiali animali e fibre. Nessun addebito alimentare della ricetta osservato.

## Effetto delle scelte e dei vincoli

**Rettifica al rapporto precedente.** Le direttive delle attività sono ordinali: 1 è la precedenza massima, 4 la minima, 0 disattiva. Il peso è 1/priorità. Anche la produzione delle attrezzature visita priorità di gruppo e ricetta in ordine crescente. I valori alti usati nei percorsi A e B non aumentavano la precedenza alimentare. Il valore 4 per gli attrezzi non era un potenziamento.

- Portando raccolta/caccia da 1 a 2 ed estrazione da 4 a 2 allo stesso checkpoint, all'alba 301 raccolta e caccia scendono da 8,30 a 5,85 unità ciascuna ed estrazione sale da 2,07 a 5,85. Il cibo scende da 4,91 a 4,19. All'alba 335 restano 9 abitanti, con 31 morti per fame fino a quel punto. La finestra termina lì, senza inferire l'esito successivo.
- Mantenendo raccolta e caccia a 1, riducendo artigianato da 3 a 4 e disattivando estrazione, all'alba 301 raccolta e caccia salgono a 9,53 unità ciascuna. La raccolta passa da 1,38 a 1,58, mentre la resa della caccia resta 3,53. All'alba 360 rimangono 3 abitanti contro 0 nel controllo. La produzione complessiva sale da 135,39 a 167,67 unità, ma le scorte restano a zero e si registrano 37 morti per fame. La reazione tardiva attenua il collasso nella finestra osservata.
- Le direttive generali e locali sono modificabili. Il giocatore può anche cambiare risorse da raccogliere, specie cacciate, razioni e gestione di eventuali riserve. Il motore rispetta i vincoli del campo, del territorio e delle consuetudini. L'aumento del lavoro di caccia senza aumento immediato della resa mostra un limite oltre la sola allocazione. La prova non isola disponibilità di ciascuna specie, accessibilità, stagionalità o saturazione come causa specifica. Liberare riserve non avrebbe fornito cibo in questi stati perché la riserva era vuota.

## Valutazione

- **Errori tecnici dimostrati:** nessun difetto del motore isolato. È dimostrato un errore di lettura della scala nelle prove precedenti.
- **Bilanciamento plausibile:** su questo seme, senza fonti alternative attive, la spirale fame–lavoro–resa è severa. Il rapporto attrezzi/abitanti può abilitare la prova quando la comunità perde forza lavoro. Entrambi i meccanismi seguono le regole attuali.
- **Scelte del giocatore:** mantenere le direttive durante il deficit ha lasciato lavoro non alimentare. La riallocazione corretta ha migliorato produzione e sopravvivenza nella finestra, senza colmare il deficit.
- **Non determinabile:** se un intervento più precoce, razioni diverse, altre fonti alimentari o un altro campo avrebbero evitato l'estinzione. Non è stato misurato il contributo causale di ogni specie o risorsa ecologica.

**Conclusione:** nessuna correzione tecnica è giustificata dai dati. L'estinzione osservata è coerente con le regole attuali e con il deficit alimentare registrato. La scoperta naturale completa e l'eventuale valutazione di bilanciamento restano aperte. PR in bozza.
