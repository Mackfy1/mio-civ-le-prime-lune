# UI-01 — P05.1-E — Esito gate mirato 47248973050

4 dicembre 2026. **FAIL — finding E15 riprodotto; P05.1 aperta, P05.2 non autorizzata.** Runtime verificato immutato rispetto a P04. Commit collaudato a66566513e1114052a432def931bde693c9c7dc7. [Run](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47248973050), [job audit 144759446561](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47248973050/job/144759446561), [artifact 15798515340](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/47248973050/artifacts/15798515340), SHA256 ZIP dichiarato dal runner 449e569f782981320d0ac0607569a4178bed5df0b0f880cf59cd21e85fa9b414 (non ricalcolato). Analisi del log completo del job concluso, non riesecuzione del test. Setup, identità P04, Chromium e upload artifact PASS. Build 285 frammenti, 3911697 byte, SHA256 068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2.

## Esiti
| Suite | Controlli dichiarati | Exit |
|---|---:|---:|
| p05-1-e-browser | 16/17 | 1 |
| test_ui01_p01_3_browser | 8/8 | 0 |
| test_ui01_p01_4_browser | 24/24 | 0 |
| test_operation_gate_browser | 43/43 | 0 |
| test_save01c26_paths | 14/14 | 0 |
| test_save01c25b_browser | 17/17 | 0 |
| Totale aritmetico, non copertura unica | 122/123 | 1 |

E01–E14 PASS secondo script: liveSame/rawSame true, rngCalls 0, pending p051e:1, day 1, wood 20. E04/E05/E08 ritornano false, error null; E07 rifiuto esplicito «Completa prima la decisione corrente». E16 costo una volta e E17 reload in pausa PASS. E08 verifica il blocco attuale, non il futuro contratto di salvataggio Q05.1-D. Nuovo audit pageErrors []; P01.3, P01.4 e SAVE01C25B riportano nessun errore JS. Warning runner sulle azioni Node 20 forzate a 24 e deprecazioni Node (punycode/url.parse) non causa del fallimento.

## Finding P05.1-E15 — importazione asincrona con decisione sopravvenuta
Log Q051E_REPORT: unchanged=false, liveSame=false, rawSame=false, rngCalls=0, pending=null, day=1, wood=77, returned=true, error=null. Prima: pending p051e:1, wood=20. Riproduzione browser con callback reale importFile.onchange e lettura f.text ritardata artificialmente; la decisione è predisposta e salvata dalla fixture durante l'attesa, non generata da una campagna naturale. Non è attestata frequenza reale o accessibilità della sequenza dalla normale UI.

Causa statica riconciliata: 189-eventactivationinspectorfix4.jsfrag:453–457 attende f.text(), passa a Operations.requireIdle e GameInitialization.importGame; il controllo sul pulsante iniziale non copre il tempo di attesa. 189:628–656 verifica ready e safety, acquisisce lease importazione, ma non rivalida il blocco decisionale/catena sotto lease prima di pause/normalizing/persist. Serializzazione della concorrenza non equivale ad autorizzazione del comando. Perdita della decisione e sostituzione persistente osservate, non doppia applicazione del costo o RNG.

## Raccomandazione di correzione (non implementata)
FIX-01 circoscritta a importazione della singola partita: rivalidare autorizzazione prima della lettura e dopo await, nonché all'ingresso sotto lease di GameInitialization.importGame prima di pause, modifiche UI, normalizzazione e scrittura. Riusare il predicato canonico per sostituzione partita (canSave e ready/safety, incluse catene), non alterare SAVE-01, ripristino portabile, caricamento/retry o importazione legittima di un file che contiene un pendente quando la partita corrente non è bloccata. Messaggio naturale di rifiuto, nessuna sostituzione stato corrente. Non mascherare E15. Verifiche: E15 invariata, ingresso diretto con pendente, catena, import normale e file contenente pendente, retry autorizzato dopo errore, backup/restore invariati. Build coerente e gate pertinenti; eventuali workflow cumulativi attivati da modifica sorgenti secondo regole esistenti, nessuna esclusione arbitraria.

## Limiti e decisione di chiusura
Il test usa fixture sintetiche e controlli delegati generati; non prova tutte le visibilità né copre 472 siti e 252 radici interproceduralmente. E01–E14 controllano uguaglianza degli snapshot e chiamate Math.random, non tutte le forme di RNG o ogni scrittura transitoria. Il probe intercetta eccezioni: i prossimi test devono richiedere il risultato/errore atteso oltre all'invarianza (E07 rifiuto previsto; E04/E05/E08 false). E06 su fixture priva di una prova sospesa valida non prova ogni variante; E16 non simula doppio clic, riuso test dispatcher già PASS. Registrare copertura e residui per famiglie; non equiparare 122/123 a certificazione globale. Delta di memoria P05 misurabile dopo implementazione. Q05.1-A–E e UX.1–8 rimangono approvate; Q05.1-E non superata. Nessuna nuova regola o modifica runtime in questa pubblicazione. P05.1 resta aperta almeno fino a correzione E15, verifica mirata riuscita e riconciliazione della copertura residua. P04 certificata nel suo perimetro storico, non invalidata retroattivamente; finding esplicito da risolvere sul candidato. Main invariato.
