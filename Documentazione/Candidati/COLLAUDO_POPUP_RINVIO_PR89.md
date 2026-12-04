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

## Rifinitura grafica del popup e dei Progetti

Il popup tecnologico raggruppa titolo, testo Atlante, costo e disponibilità nella stessa scheda cliccabile. Le etichette distinguono risorse sufficienti, mancanti e disponibilità da verificare. Una nota unica rimanda alla verifica definitiva di EventLab. Le quantità mostrate provengono dalla ricetta e dalle scorte correnti.

Progetti usa In corso, In attesa e Conclusi. Le schede distinguono materiali impiegati, lavoro necessario, osservazione, decisione eseguita, risultato ed eventuale acquisizione. Gli esiti da esaminare non vengono anticipati. I nomi vengono risolti con officialRegionName al momento del rendering. Per le decisioni storiche o globali prive di regione registrata si usa una denominazione neutra. Nessun campo è stato aggiunto al salvataggio.

Collaudo Chromium: Alimenti che cambiano all'alba 6, cinque opzioni, rifiuto con fibre insufficienti senza mutazione dello stato, rinvio e ripresa dopo ricaricamento, scelta dell'aria e tre viste dei Progetti. Rinomina mediante comando del gioco e verifica del nome dopo ricaricamento. Nel confronto sulla stessa partita con la build precedente, lotti, consumi, tentativo, ledger e risultati del commit dell'aria sono identici. Verifica geometrica a 1440, 768 e 390 px su popup e schede senza overflow orizzontale. Build, integrità, pipeline, contratti, 27 asserzioni d'integrazione e 18/18 Chromium superati. Catalogo canonico identico. Nessun errore JS osservato.

SHA-256 della build grafica: 9cad56a0311c00d65e3423fa6f4d3e6b14db0b6dcd83c8931f931490a43805cb.

## Rifinitura narrativa dopo il collaudo manuale

Il popup mostra le scelte che EventLab rende disponibili per prerequisiti dichiarativi. Le possibilità escluse hanno una nota unica e nessun pulsante disabilitato. Il rendering conserva gli indici originali per il commit. Descrizione e titolo precedono i costi, tipograficamente più discreti. Le carenze note si esprimono come disponibile / richiesto o come requisito mancante, senza un'etichetta positiva. Una ricetta con risorse insufficienti può ancora essere confermata e rifiutata dal motore senza consumi.

In corso e In attesa conservano le informazioni operative. Conclusi mostra luogo, alba, esito e osservazioni, senza ripetere materiali o lavoro. Il nome si risolve al rendering e gli esiti da esaminare restano protetti.

Verifiche Chromium: evento naturale all’alba 6, rinvio, salvataggio, ripresa e scelta. Fixture separata con prima scelta esclusa e fibre insufficienti: nessun pulsante disabilitato, deficit visibile e scelta successiva indirizzata al commit corretto. Verificate le tre viste, la rinomina con ricaricamento e la scheda conclusa tramite fixture di presentazione. Controlli geometrici a 1440 e 768 px, con controllo informativo a 390 px. Build dai 282 frammenti, integrità, pipeline locale, contratti, 27 asserzioni d’integrazione e Chromium 18/18 superati. Catalogo canonico identico e nessun errore JS osservato.

SHA-256: 8e43160c4a8fc6ae60ddf3e2f886467b15b208e24a325170eb27645bf5fe669f.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_Fase5_POPUP_RINVIO_EVENTI_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_Fase5_POPUP_RINVIO_EVENTI_CANDIDATO.html)
