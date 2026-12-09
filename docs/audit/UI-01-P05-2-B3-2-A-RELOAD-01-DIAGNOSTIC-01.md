# P05.2-B3.2-A — RELOAD-01 DIAGNOSTIC-01
9 dicembre 2026. Approvata l'acquisizione delle evidenze positive A01–A05, A07–A08; A06 FAIL, certificazione sospesa. Nessuna promozione, nessun B/C/D/E anticipato.
## Evidenze
Commit pilot 8efaf7a3e439b800eb6f8941146bd5488efd6e4b; [growth 48195141840](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48195141840), 2083/2101, 810 tick, 819 stati, 45 checkpoint, 6426 campioni, 180 decisioni, 6/6 comparazioni e 3/3 replay, 18/18 reload FAIL, zero errori di pagina/sonda. [Regressione 48195141763](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/48195141763), tutti i 3 job PASS (assemble, classifier, cumulative). [Evidenze consolidate dai log](UI-01-P05-2-B3-2-A-EVIDENZE-PARZIALI.json); artifact growth 16234433522, SHA256 69c6d5d0e5fc4a97d78ec740effb664a4e11741b470827ff938f86ea2a35f32f, CSV raw non acquisito nel consolidato. A100 B2 4 memorie (1 recente, 3 fondamentali), 2078 byte totali, temporanee 643 byte, delta raw +2099 byte/0,117%; nessuna review budget. Tick mediane ms P04 163,41, P05.1 159,67, B2 157,87; P95 239,11/231,52/238,96. Segnale B3.1 non confermato nel pilot, non prova di equivalenza generale. RNG zero estrazioni, solo route decision. Sostenibilità 818 non certificata.
## Diagnosi autorizzata
Primo reload 9/9 cambia byte e revision 114→115; secondo 9/9 hash e revisione stabili rispetto al precedente, ma confronto originale A06 fallisce. JSON raw senza differenze semantiche riportate; identità live/raw/native post boot non isolata. Nessuna causa o correzione presunta.
| ID | Evidenza richiesta |
|---|---|
| D01 | Una traiettoria M02 per ciascuna release pin, giorno100 SHA/revisione identici al pilot |
| D02 | Payload raw/live/native completi prima/dopo, offset primo byte, hash e dimensione |
| D03 | Ordine proprietà ricorsivo e confronto canonico, nessuna normalizzazione delle prove |
| D04 | Uguaglianze live/raw/authority separate, backend, stato world/blocked |
| D05 | normalizeSave su clone isolato pre primo e post secondo reload; prova di assenza mutazione live/native |
| D06 | Traccia delle put/add/delete/clear IDB native del database autorevole, esiti transazione |
| D07 | Stack del produttore current/metadata, revisione e sidecar precedente; identificazione da log e sorgenti dopo acquisizione |
| D08 | Due reload reali, A06 originale e identità rispetto al precedente riportate separatamente |
| D09 | Ricerca consecutiva 10..100 della prima deviazione di boot in contesto clone: Playwright storage_state IDB, copia nativa completa verificata prima del boot in documento vuoto; traiettoria primaria intatta. Non equiparare clone boot a reload in stessa pagina; eventuale conferma mirata necessaria |
| D10 | Hash/confronto canonico dell'intero archivio, validazione prima e payload post reload; eventuali differenze non accettate automaticamente |
Workflow diagnostico read-only sul ramo separato candidate/ui-01-b32a-reload-diagnostic (base identica al pilot); test originario e HTML immutati. Marker P052_B32R_DIAGNOSTIC01_ACQUIRED significa acquisizione, NON A06 PASS. In caso di mancata riproduzione, copia nativa non esatta, traccia incompleta, errore o assenza di evidenza fermarsi; nessuna correzione funzionale. Timeout 60 minuti per diagnosi, non stima garantita. Niente nuova soglia prestazionale. Non ripetere la cumulativa salvo necessità: runtime, sorgenti applicativi e gate originali immutati. Regressione integrale già acquisita sul commit base; nuovo TEST-01 e build strict obbligatori.
