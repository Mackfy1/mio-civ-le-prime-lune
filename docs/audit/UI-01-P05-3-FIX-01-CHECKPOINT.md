# P05.3 FIX-01 — Episode lifecycle e ripresa B–D

13 dicembre 2026. **FIX-01 del ciclo degli episodi verificato; ripresa B–D arrestata su un nuovo errore della fixture. Candidata compilata ma NON qualificata.** Nessun push o workflow hosted; main invariato. Baseline P05.2 `acb2f417fbcc3b0145571dd6bf28fdc1657211ec`, consolidamento `155a2106` e checkpoint fallito `b80b2bc53ff468cd04e7af82f52ac16367f65dd2` preservati.

## Correzione autorizzata

In `167b-alertepisodes.jsfrag`, il ramo non attivo chiudeva soltanto un precedente `active`: dopo `unknown` eliminava la riga. Inoltre, l'ingresso nell'incertezza impostava impropriamente ack=revision. Ora sia `active` sia `unknown` conservano integralmente i metadati fino a una transizione attestata; l'incertezza non prende visione al posto del giocatore. I marcatori terminali vengono eliminati al successivo commit e non diventano archivio permanente.

AV08 è stato ampliato, senza rimuovere l'asserzione fallita: incertezza ripetuta, identità/revisione/ack conservati, ritorno attivo dello stesso episodio, risoluzione attestata, rimozione terminale, ricomparsa e cessata pertinenza. Un contatore scalare minimo assegna identità distinta anche alle ricomparse nella stessa alba; non conserva uno storico di avvisi. Sono stati rieseguiti soltanto AV06–09, interessati dal completamento dell'identità/persistenza; AV01–05 storici restano acquisiti nei propri perimetri.

## Completamento presente nei sorgenti

- UX.4–5: elenco di soli attivi, conteggio indipendente dalla presa visione, indicatori distinti, filtro gravità compatto, ordinamento gravità/novità/recenza, dettaglio inline e conservazione dell'apertura durante il rendering; niente storico indiscriminato nella scheda Avvisi.
- Raccordo dei nuovi collegamenti ad AutoPauseNavigation/NavigationRouter esistenti; spedizione tramite ID del diario specifico; nessun secondo router.
- Unica lettura della finestra canonica in SeasonalPlanning.inWindow, riusata dall'adattatore senza duplicare la soglia del catalogo. Nessuna variazione al predicato o alle formule.
- Metadati SAVE-01, comando esplicito Prendi visione, toast grave aggregato post-commit di 8 secondi. Nessun effetto di gioco aggiunto.

## Risultati realmente acquisiti

| Perimetro | Esito |
|---|---|
| AV01–05 | PASS precedenti riutilizzati nei perimetri VM dichiarati, non nuova certificazione dei motori reali |
| AV06–07 | PASS rieseguiti sul contratto aggiornato |
| AV08 | PASS rafforzato, difetto originario chiuso nel perimetro dimostrato |
| AV09 | PASS, preparazione pura e nessun nuovo episodio da save/reload/retry |
| AV10 | PASS osservati su IndexedDB reale: fallo quota controllato, nessuna pubblicazione fallita, retry con candidato completo, metadati realmente persistiti, modifica della sola sezione avvisi per presa visione, reload |
| AV11 | PASS osservati: contatore attivi, filtro/espansione puri, presa visione senza decremento, collegamento reale e autopausa ×1/×3/×5 |
| AV12 | PASS osservati: nessun toast sul commit fallito, aggregazione soltanto dopo commit riuscito, basso-destra non modale, scadenza reale senza presa visione, nessun nuovo toast al reload |
| Browser complessivo | **FAIL della fixture successiva**, dopo 16 asserzioni positive, nessun pageerror osservato; verifiche finali non raggiunte |

I quattro gruppi VM finali sono in `lifecycle-identity.log`; la prima prova AV08–09 positiva in `AV08-09.log`. Integrazione file:// Chromium/Playwright nell'ambiente WSL2 già qualificato, senza installazioni: 13,780 s osservati; attesa residua della notifica 8,375 s. I log completi e il JSON delle ricevute sono conservati nel pacchetto. Nessuna nuova campagna naturale; gli stati controllati sono fixture sintetiche esplicite, non fatti autentici della partita.

## Nuovo STOP e causa circoscritta

La fase di predisposizione di otto famiglie nel test `test_ui01_p05_3_alerts_browser.py` assume erroneamente che `baseState()` abbia già creato `technologyProgress`. La fixture iniziale usa baseState, non il percorso completo di normalizzazione; il successivo assegnamento `n.technologyProgress[tech]=...` genera:

`Frame.evaluate: TypeError: Cannot set properties of undefined (setting 'prime-abitazioni')`.

Errore del banco, **non prova di un difetto applicativo**. La fixture a otto famiglie non viene committata. STOP applicato: nessuna correzione della fixture, nessun retry, nessuna esecuzione dei passi dipendenti. La quota sintetica precedente è invece un esito negativo atteso, non il FAIL del collaudo.

Resta da predisporre correttamente il contenitore della fixture di ricerca usando lo schema effettivo, conservando tutte le asserzioni e senza aggiungere fallback al runtime. Poi completare la copertura con tutte le otto fonti reali, il controllo finale browser/screenshot desktop-tablet e l'esplicita chiusura X della notifica. Il passaggio al prossimo caso deve essere autorizzato nel rispetto dello STOP, non eseguito automaticamente.

## Artefatto e gate residui

HTML completo Gioco + Atlante: `ModularizzazioneFase5/dist/MioCiv_UI01_P05_3_FIX01_CANDIDATO.html`, **4.042.722 byte**, SHA-256 `d41eb082e9ce7cf150991d60c7336b6bcb3a64a49d2cb79d58febcf64bf25328`, 287 frammenti. Manifest Fase 5 e riferimento candidato nel manifest principale aggiornati; identità della release ufficiale intatta. L'HTML certificato P05.2 conserva 4.027.074 byte e SHA-256 `672322928e7ee0b361ac6fc336f59f676ccf7c3275d0085360d6f3230ba5ab51`.

Due compilazioni durante il completamento: la seconda è necessaria dopo il raccordo della conservazione dei dettagli inline; nessuna ricompilazione dopo il FAIL. Il primo comando di lancio WSL non aveva avviato Python/Chromium per un errore di redirezione esterna del log; è stato corretto il solo percorso esterno. Il browser è stato eseguito una sola volta.

A causa dello STOP non sono stati eseguiti strict-release/check, integrità, pipeline, contratti, SAVE-01B e regressione mirata Router sul candidato finale; aggiornamento/binding TEST-01 ancora da completare. Nessuna esclusione, aumento timeout o indebolimento di asserzioni. Le certificazioni P05.2 e gli altri gate precedenti restano validi per le rispettive identità, non certificano la nuova candidata. Nessun residuo hosted precedente riutilizzato come stanziamento.

## HANDOVER LITE

Worktree `C:\Users\Mackfy\.codex\worktrees\p052-chiusura-p053-a\mio-civ-le-prime-lune`, ramo solo locale `local/p053-b-d`. Il pacchetto unico contiene checkpoint, diff e bundle incrementale da `b80b2bc5`, HTML non qualificato, log e ricevute, manifest SHA-256. Nessuna duplicazione degli archivi P05.2 o del precedente STOP AV08. Istruzioni manuali predisposte ma non equivalenti ad accettazione: prima completare gli automatici mancanti. P05.4–6/Fase 6 e F6/H01 restano sospese; nessuna promozione o attivazione adattiva.
