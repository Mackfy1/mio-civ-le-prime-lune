# P05.2-B2.3-A — Certificazione definitiva
8 dicembre 2026. Chiusura tecnica autorizzata dal giocatore nel perimetro ordinario. Base SIMPLIFICATION-01 certificata 06d2dc0a0f1930b1812260020af32d2fda779e45. Sorgenti/FIX-01 1b51165a77e6ad3f63d2219dd5e202114ba56724; release c1f250f8764b27f546b01697b4544375ff811104; 286 parti, 3.992.786 byte, SHA256 d6eab497cb393fa8318f8fe74658672b40fcbdd9226f9524cb98006567fec563. [Workflow 47939994047](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47939994047): assemble 147050698015 18/18 step, cumulative 147053430101 44/44 step; SHA atteso identico alla pubblicazione. [Evidenze](UI-01-P05-2-B2-3-A-EVIDENZE.json), [rapporto](../collaudi/UI-01-P05-2-B2-3-A-SPEDIZIONI.md).

| Ambito | Esito |
|---|---|
| A01–02 partenza/rientro nome | PASS browser |
| A03–04 livelli/fauna/tracce | PASS adapter isolato, non end-to-end |
| A05–09 no novità/perdite/due ritorni/DEV/dedup | PASS browser |
| A10–12 differenziale, guasto quota, retry/reload | PASS browser, stesso live/raw/authority/RNG nel perimetro, un tentativo fallito, candidata emergenza esatta, retry senza nuova elaborazione |
| FIX-01 perdite | 40→37, 3 eventi journey con identità e causa, unknown 0, report 0 superstiti, zero memoria, parità baseline/candidata |
| A13 regressioni | PASS 44/44 step sullo SHA pubblicato |
| Gate precedenti | B2.1 13/13, B2.2 84/84, NR.04 48/48 e 96/96 invocazioni, 17 negativi storici attesi; FINAL ALIGN PASS; B1, SIMPLIFICATION 24/24, residual 6 nuove verifiche PASS |
| Cumulativa | P01–P04, PERF01 818 albe, P04 184 VM/157 browser, TEST-01 zero drift/scansione/sintassi/comandi irrisolti |

41/41 asserzioni browser B2.3-A, zero page errors; quattro differenziali, una memoria nuova nel caso nome, zero per già noto/perduta/DEV, due rientri un solo fatto. Log e metadati artefatti consolidati, non contenuto ZIP scaricato. Avviso Node20 non bloccante. Non attestati: raggiungibilità naturale completa, ogni tipo di novità end-to-end, ritorni abbandonati/differiti, sync/restore; B2.4, B3, C, D e L4 full complessivo restano aperti. Nessuna modifica runtime/test/workflow/dist/manifest nella certificazione. Fast-forward candidato operativo autorizzato; main invariato. B2.3-B avvio audit di proporzionalità: se attribuzione delle conoscenze differite richiede nuovo schema o modifiche ai motori, preferire trattamento tematico e sottoporre scelta al giocatore. Nessuna integrazione non attestata.
