# P05.2-C — Cronaca e Archivio, candidata locale

## Autorizzazione e identità
Ripresa condizionata da CONSERVATIVE EXIT: E01–E04 positive, evidenze separate in `MioCiv-TEST01-CONSERVATIVE-EXIT-EVIDENZE.zip` (SHA-256 `91bf179b2c1bc3a908d75e750199a63144dec2b64f1ad7eeccf94bdb4029dd14`). Base99f904212dca1a9bbfcdc9bf9e254e3632cc4a91/tree99247f6f429f10980476783b7a8d271c96f883f1; ramo esclusivamente locale `local/p052-c-conservative`, worktree separato. F6 sospesa, H01 aperta, shadow_only invariato. Nessuna importazione F5/F6.

## Perimetro implementato
D02–D05/UX.2–3: Cronaca da `MioCivNarrativeMemoryCore.store.project(S)`, 12 racconti iniziali e incrementi12, data/titolo/anteprima a due righe e intero riquadro cliccabile. Archivio fondamentale da unica fonte persistente, 24 racconti e incrementi24; periodi chiusi, raggruppamento di12 periodi attestati per cronologie lunghe senza inventare anni. Ricerca e filtri combinabili per categoria effettivamente presente, luogo storico e periodo; ordine ascendente/discendente, conteggio, azzeramento e zero risultati. Lettura completa nella pergamena esistente, router canonico per pausa e ritorno con filtri/espansioni/scroll. Nessun link al patrimonio attuale di territori abbandonati. Nomi, calendario e testo derivano dagli snapshot storici, non dallo stato odierno.

`S.feed` e tutti i suoi lookup tecnici restano integri: nessuna migrazione, copia persistente, nuova classificazione, modifica di produttori o registri. Modificati solo CSS della nuova vista, renderer Cronaca e riconoscimento del percorso Archivio nel layout gestionale. Motori, RNG, calendario, risorse, retention180/360, SAVE-01, dispatcher e CI-OPT-01 immutati. Registro TEST-01: sola nuova scheda conservativa del test, minimum_level4 e selection_eligible=false; nessuna esclusione.

## Test effettivi
- Build canonica da286 frammenti, strict-release/check PASS, artefatto identico al compilato.
- Node22 --check sugli11 script shell/Gioco/Atlante estratti dal parser canonico: PASS. Nessun audit generale.
- Nuovo `test_ui01_p05_2_c_browser.py`: **33 controlli PASS**, zero pageErrors, 5,796s nell'ultima esecuzione. Chromium/Playwright1.56 nell'ambiente WSL2 già qualificato, HTML assemblato reale via origine HTTP locale intercettata, nessun accesso esterno. Non è una nuova certificazione file://.
- Fixture narrativa dichiaratamente sintetica e validata dal memory-store reale:58 fondamentali e18 recenti. Nessun evento autentico inventato, nessun tick o simulazione. Clic effettivi, mai forzati; ritorno/scroll verificati tramite router effettivo. Stato completo, raw persistito e RNG invariati durante consultazione. Decisione pendente: sola fixture UI, non collaudo di risoluzione/ledger.
- Registro: funzioni discover/validate esistenti in sola lettura, nuova voce/hash verificati, zero errori di registrazione. Nessuna nuova qualificazione CORE o attivazione.
- git diff --check PASS; confronto col99 conferma produttori, motori, sorgenti embedded, workflow, policy TEST-01 e CI-OPT-01 invariati.

Durante lo sviluppo tre errori del nuovo test sono stati corretti senza cambiare il runtime: menu iniziale non chiuso dalla fixture, oracolo ricerca (6 risultati effettivi invece di5), conteggio details esteso erroneamente al cassetto regionale. Le evidenze sono conservate. Aggiunto controllo pergamena/palette dopo correzione CSS circoscritta prima del PASS finale. Nessuna asserzione storica modificata o timeout aumentato.

## Artefatto
`ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_C_CRONACA_ARCHIVIO_CANDIDATO.html`

4.005.887 byte — SHA-256 `b74fa68a91fe7faf9edad5dfa69765d1d6e82dde15c4bddc13f35bff48fa6850`.
Manifest candidato aggiornato; release ufficiale/root MANIFEST e HTML B3 certificato97bd... preservati. La compilazione precedente intermedia non è una release certificata.

## Limiti e prossimi controlli
Candidata **non certificata**, non pubblicata. Necessaria approvazione visiva del giocatore. P05.2-D, cumulativa UI01 e L4 canonica di consolidamento non eseguite, non dispensate. Nessuna nuova prova naturale, B3, EFG, CORE, F3 o gate legacy. La guardia della decisione è verificata come consultazione UI, non nuova certificazione di tutti i resolver. Nessuna modifica a main/candidate/ui-01 o workflow hosted; nessuna promozione. TEST-01 rimane sospesa a F6. Non avviate P05.3–6.
