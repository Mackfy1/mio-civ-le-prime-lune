# PR #89 — Popup e rinvio delle decisioni tecnologiche

EventLab conserva la decisione pendente e ProjectCenter non intercetta più l'attivazione. Il popup ordinario mostra tutte le opzioni tecnologiche. Le condizioni dichiarative non soddisfatte sono indicate, le ricette mostrano i controlli verificabili sulle scorte e gli altri effetti restano affidati a EventLab.commit. Un tentativo rifiutato conserva il popup e la motivazione del motore.

Il rinvio tecnologico salva l'intera decisione senza choiceId, non consuma risorse e libera il blocco delle albe dopo la scrittura. La ripresa salva nuovamente il pending, mantiene il promemoria fino al commit e riapre il popup. Un secondo rinvio sostituisce lo stesso promemoria. L'abbandono chiude l'occorrenza senza scelta. I salvataggi storici con choiceId sono leggibili. Per i rinvii tecnologici l'identificatore storico viene ignorato alla ripresa e rimosso al successivo rinvio. Un activeProject storico può aprire lo stesso popup e resta tracciato fino a scelta o rinvio. Le sospensioni non tecnologiche conservano il comportamento precedente.

## Collaudo

- Chromium, partita naturale con seme MC-MW186KXB-1WDD5. Alimenti che cambiano si apre all'alba 6 con cinque opzioni e nessun progetto attivo. Ricaricamento del popup, rinvio senza consumi né effetti, avanzamento all'alba 7, ricaricamento del rinvio, ripresa con cinque opzioni e scelta dell'aria tramite commit reale. Un'unica occorrenza nel ledger.
- Fixture di scorte insufficienti dopo l'attivazione naturale. La scelta del sole viene rifiutata senza consumi. Popup ancora utilizzabile e rinvio riuscito. Ricaricamento di un rinvio con choiceId storico, ripresa libera, secondo rinvio senza duplicato, abbandono registrato e avanzamento.
- Fixture Chromium della PR C: bersaglio tecnologico con popup normale, decisione unica, ricaricamento e risoluzione. Cucitura canonica resta inattiva con esperienza mancante. Verificati anche esito di probabilità non superata, decisione esistente, ID assente e categoria non supportata.
- Build e integrità da 282 frammenti, pipeline con mutazione, contratti, integrazione con 27 asserzioni e Chromium persistente 18/18 superati. Il test di integrazione esercita anche apertura di un activeProject storico e mancata persistenza della ripresa. Catalogo canonico di 91 eventi identico alla PR C.
- Restano il collaudo manuale e la copertura esaustiva delle combinazioni di salvataggi storici e degli eventi non tecnologici.

HTML candidato: ModularizzazioneFase5/dist/MioCiv_Fase5_POPUP_RINVIO_EVENTI_CANDIDATO.html.
SHA-256: 718f7dd11a07b468e67d1b12d6cb523926e63ced521b5864cec764b1458d0074.
