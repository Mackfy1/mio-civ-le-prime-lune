# P05.2-C FIX-01 RESUME — R01–R07
11 dicembre 2026. **Micro-collaudo positivo; candidata locale per retest del giocatore, non certificazione definitiva.**

## Identità e autorità
Partenza c2672d79d87657c418858cd74ebb952f5adb130b/tree7f9bc3314a0e293d652b7d0d49a966c3f408d950; base operativa99f904212dca1a9bbfcdc9bf9e254e3632cc4a91. Ramo locale `local/p052-c-fix01-resume`, worktree Linux separato e inizialmente pulito. Protocollo10c627cf2223d814c4e3f06c384acd7ea25dfa23; CHECKPOINT & HANDOVER LITE3839d261aaaa99f547e722515d54de9f1a48aead applicato nello stesso archivio. Riferimenti, sorgenti e hash dei documenti inclusi.

## Risultati R01–R07
| ID | Esito effettivo |
|---|---|
| R01 | Riprodotto su HTML file:// originale e copia immutata del salvataggio giorno61: a ×5 con commit IDB realmente in attesa, il clic ×3 lascia speed5, la pausa da tastiera lascia speed5; il clic Pausa produce speed0. Tracce pointerdown/up/mousedown/up/click/keydown/keyup/focus, timestamp e metodi di cancellazione inclusi. |
| R02 | Matrice sotto: nessuna esenzione generale della guardia. Interazioni temporali, solo layout, apertura modale, mutazioni, import/DEV e recovery distinti. |
| R03 | Guardie di ownership, lease e transazioni intatte. Ammessi input temporali espliciti e soli controlli layout esaminati. Apertura modale durante alba: richiesta di pausa, blocco esplicito dell’apertura e invito a ripetere dopo il confine sicuro, senza coda di comandi. |
| R04 | Pausa mouse e tastiera a ×1/×3/×5 recepita mentre il commit è pendente; l’alba già iniziata termina una sola volta, raw byte-identico alla baseline corrispondente. Ultima velocità richiesta conservata solo in RAM e applicata dopo rilascio del lease, una sola schedulazione nuova; pausa successiva cancella anche tale intento. Provate sequenze rapide1→3→5 e tastiera2→×3. Nessun recupero arretrati, intervalli1100/speed invariati. |
| R05 | Niente nomi interni nei messaggi al giocatore; stato «Passaggio a ×N al termine dell’alba». Per blocchi necessari: «L’alba è ancora in elaborazione. Riprova tra poco.» oppure messaggio di operazione/recovery. Toast deduplicato finché visibile per lo stesso owner, diagnostica tecnica conservata nelle tracce/status. |
| R06 | Blocco Direttive max640px centrato, etichette a sinistra, righe compatte e Conferma coerente. Verificate le5 professioni disponibili (Raccolta/Caccia/Artigianato/Estrazione/Costruzione), generali/regionali e sottosezioni aperte di Artigianato,1280×800 e900×800: centro entro2px, no overflow. Screenshot reali inclusi. Altre professioni non sbloccate artificialmente. |
| R07 |57 asserzioni positive nel primo segmento,34 nel completamento mirato,10 idle/tempo naturale/guardie manuali,4 sul percorso di errore inatteso (zero albe reali). Non è una seconda esecuzione integrale del lotto. Prove negative: priorità/avanzamento respinti durante lease; altro owner busy senza accettazione o coda; quota IDB effettiva con dato autorevole invariato e retry di un’alba sola; reload raw esatto. Strict-release/check,11 script JS e registro conservativo PASS. |

## Diagnosi e soluzione
La guardia capture precedente esentava esclusivamente il `click` su Pausa. Respingeva pointerdown e keydown, impedendo focus/tastiera corretti, e respingeva click su ×1/×3/×5. Non era soltanto un handler lento. Il costo dei listener non pertinenti individuato nel primo FIX resta una questione distinta: le loro asserzioni/purezze non sono state eliminate.

`TimeInput` conserva soltanto l’ultima velocità richiesta in una variabile UI volatile. Durante il solo owner `timer-asincrono`, l’input viene accettato, viene richiesto lo stop al coordinatore originale e la velocità viene applicata nel finally del timer **dopo** il rilascio del lease e il completamento atomico. Il vecchio finally non può rischedulare perché la generazione è invalidata; il percorso setSpeed originale crea un solo nuovo timer. Una pausa esplicita cancella l’intento. Se una decisione, una finestra o un errore rendono impossibile la ripresa, la richiesta è rifiutata con feedback: non viene accodata né eseguita dopo condizioni non più valide.

Non sono stati modificati il coordinatore, SaveManager, backend IDB, formato, schema S, tick/advance, dispatcher, motori, formule, RNG, calendario, memoria narrativa, retention, cataloghi o CI-OPT-01. Verifiche di identità delle chiusure protette in PROTECTED-CLOSURE.json. Il cambiamento in163 è limitato alla guardia di input; in189 a intent temporale, gestori UI/feedback e finally di schedulazione; in001 al centraggio.

## Matrice operativa
| Controllo/evento | Idle | Timer busy | Altro owner busy / recovery |
|---|---|---|---|
| Pausa mouse/focus/tastiera su pulsante | percorso originale | accettata, stop esplicito | pausa originaria conservata; nessun bypass di commit |
| ×1/×3/×5 e tasti1/2/3 | setSpeed originale | ultimo intento al confine sicuro, feedback visibile | rifiuto esplicito, niente coda; recovery richiede recupero |
| Spazio fuori input/controlli | toggle originario tramite API temporale | stop, senza autorepeat che riavvii | nessuna ripresa concorrente |
| Toggle pannelli, zoom esaminati | UI esistente | sola preferenza/geometria UI, nessun dato di partita | nessuna nuova esenzione |
| Apertura Archivio/schede esaminate | router originale | stop richiesto e apertura non applicata, ripetizione esplicita dopo fine alba | bloccata; nessuna lettura di candidato interrotto |
| Manuale +1/+7/+stagione | binding originale | respinto, non accodato | respinto; test negativo non esegue7/90 albe |
| Priorità/scelte/azioni, import e DEV | contratti originali | guardie e reconcile conservati | nessuna esenzione |
| Recovery | originale | esenzione già esistente | retry reale e protezioni originali |

La distinzione è intenzionalmente conservativa: non tutte le schermate sono dichiarate read-only. I layout possono aggiornare preferenze UI già esistenti, non il salvataggio della simulazione. La lettura modale richiede confine stabile; un click respinto è spiegato, non dichiarato applicato.

## Condizioni e misure
Chromium/Playwright1.56 nell’ambiente WSL2 già qualificato, file://, input reali senza force click o invocazione JS usata come prova UX. La contesa IDB è un **controllo sintetico temporale dichiarato**: transazione nativa readwrite con sole richieste get ripetute, nessun dato modificato, commit del gioco realmente in attesa fino al rilascio esplicito. Non è un benchmark di latenza ordinaria. In ogni caso lo stop è richiesto prima di liberare il lock; cleanup sicuro anche su assert fallito. Campioni input→handler→frame e roundtrip del driver sono separati nei JSON, senza percentili da campione insufficiente.

Le6 pause controllate e i3 cambi di velocità non mostrano nuovi avvii dopo l’elaborazione della pausa. I frame di feedback osservati nei7 campioni disponibili sono1,1–16,2ms dall’handler; i campioni senza frame nella ricevuta non sono sostituiti con zero. Test aggiuntivo non conteso ×5: una sola alba e pausa da tastiera, nessuna successiva. Niente nuova certificazione delle prestazioni generali o di salvataggi avanzati.

13 albe registrate fra baseline, segmenti positivi e prova naturale, più al massimo1 nel cleanup del caso di visibilità fallito: limite superiore14 su16 pianificate. Nessuna campagna estesa, riapertura di B3/CORE/F3/EFG/F6/H01 o regressione cumulativa. La vecchia microprova phase-matched FAIL non è stata ritentata.

## FAIL preservato e riuso
Il primo segmento si è fermato sulla consultazione Archivio: il helper mouse aveva usato coordinate sotto la porzione visibile del feed. Lo scroll necessario mancava nel test. Dopo scroll_into_view_if_needed, input reale, guardia, richiesta di pausa e riapertura sono confermati dalle tracce. Sorgente/log del tentativo e le9 traiettorie già positive preservati; ripetuta soltanto la coda interessata e i negativi/layout ancora non eseguiti. Nessun timeout aumentato, click forzato, asserzione rimossa o correzione runtime speculativa per quel FAIL.

I44+33 precedenti restano riutilizzati nei soli perimetri non invalidati: motore narrativo/proiezioni/classificazione/ledger/retention e transazioni di priorità non cambiano. Lock UI e centraggio sono verificati da nuove prove. Non dichiarati77 nuovi PASS sull’HTML RESUME. Le riserve F01/F04/F06/F10 precedenti sono preservate, inclusi salvataggio avanzato assente, assenza di non-regressione prestazionale generale e professioni non disponibili. Il vecchio archivio completo e relativo FAIL rimangono immutati: riferimenti/hash nel pacchetto, senza duplicarne i megabyte.

## Consegna e prossima azione
HTML `ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_C_FIX_01_RESUME_CANDIDATO.html`,4.013.543 byte, SHA-256 `e5dc03ccd505725f9e1d19afbf498d1f4f7d44ef512189d0788a6a1d225a0428`.
Ramo esclusivamente locale, nessun push, hosted, merge o promozione. Main/candidate/ui-01 invariati. Shadow_only invariato, F6 sospesa/H01 aperta, P05.2-D non avviata. **Prossima azione: retest manuale del giocatore, soprattutto comandi rapidi ×5 e centraggio Direttive. Nessuna certificazione definitiva autonoma.**

CHECKPOINT & HANDOVER LITE: HANDOVER.md e bundle del delta dalla base GitHub99f9042, verificato in repository separato con tale base. Il percorso locale non è accessibile automaticamente a ChatGPT: per il trasferimento allegare lo ZIP. Le ricevute possono referenziare raw deduplicati per SHA-256; ogni dato originario resta ricostruibile dalle referenze, gli originali locali restano intatti. Non sono incluse cache, dipendenze reinstallabili o credenziali.

## Revisione finale del percorso di errore
Il finally del timer viene eseguito anche dopo un errore inatteso: un intento pendente deve essere cancellato, altrimenti potrebbe riavviare il tempo. Correzione minima nel catch tramite requestPause(false), senza cambiare l’errore originale o il backend. Microprova sintetica con proprietario reale timer-asincrono e reject controllato prima di qualsiasi tick: intento accettato, poi cancellato; speed0, nessun timer/retry, raw intatto.4 asserzioni PASS,0 albe. Nessun errore non gestito. Il console.error previsto è conservato.
I101 esiti positivi precedenti si riferiscono all’artefatto8e19...; il solo delta finale è questo percorso negativo e il parametro remember con default true invariato per tutte le chiamate normali. Riuso circoscritto motivato in FINAL-DELTA-REUSE.json, non nuova esecuzione integrale105/105 sullo stesso identico artefatto. Il checkpoint intermedio59ad2d resta nello storico locale; il bundle finale comprende l’intera catena dalla base99f9042.
