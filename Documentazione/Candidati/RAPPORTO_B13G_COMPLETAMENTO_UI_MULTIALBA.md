# Mio Civ — B13G: collaudo UI e multi-alba

**Data:** 20 ottobre 2026. **Esito:** 20 PASS, 0 FAIL, 0 errori, Chromium Playwright.
Esecuzione verificata: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39404372479

## Basi
Gioco candidato v1.62.67 e Atlante candidato v5.32, nessuna modifica agli HTML. Suite: Test/Candidati/COLLAUDO_B13A_B13B.cjs.

## Ulteriori prove
1. **Interfaccia Atlante:** apertura editor, creazione evento, scelta condizione specie, inserimento azione species.knowledge.gain; il selettore offre fino a 5, non il valore illegale 6, e accetta 5.
2. **Esecuzione multi-alba:** installazione catalogo isolato con evento cronaca repeat, chance 100, cooldown 2, maxOccurrences 3. Invocazione EventLab.evaluateNow() per sette giorni successivi, verificando registro [1,1,2,2,3,3,3], senza pending o doppie attivazioni.

## Fallimento intermedio
Run #39404264764: 19 PASS, 1 FAIL. Il fixture iniziale lasciava attivi altri eventi registry, selezionati prima dell'evento di prova. Il catalogo del test è stato isolato conservando soltanto gli eventi nativi obbligatori e l'evento in esame. Run #39404372479: 20 PASS.

## Copertura e limiti
La simulazione multi-alba incrementa il contatore giorno nel fixture ed esegue direttamente EventLab.evaluateNow(), **non** simula tutte le attività di una partita con il pulsante avanzamento alba. I precedenti test controllano le conseguenze reali di specie e foraggio e un salvataggio legacy sintetico. Non sono ancora stati collaudati caricamenti di autentici salvataggi delle versioni storiche (nessun fixture originale allegato), né una campagna lunga con tutti i sistemi operativi attivati.
Non sono stati cambiati Gioco, Atlante, MANIFEST.json o le versioni ufficiali, e nessuna candidata è stata promossa.
