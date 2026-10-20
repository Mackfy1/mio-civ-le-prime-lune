# Mio Civ — B14B/6C — Collaudo editor e ripartizione per coorti

Data: 20 ottobre 2026. Stato: verifiche aggiuntive superate; candidate NON promosse.

## Versioni
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_79_Riforma_Binding_B14B6B_CANDIDATO.html`
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_42_Riforma_Binding_B14B6B_CANDIDATO.html`
- Non sono state modificate le due candidate HTML in questo sotto-blocco.

## Test pubblicati
- Suite: `Test/Candidati/COLLAUDO_B14B_6C.cjs` (33 test browser Chromium)
- Workflow: `.github/workflows/collaudo-b14b6c.yml`.
- Primo collaudo: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39416859939 — 31 PASS / 2 FAIL. Un test faceva riferimento a variabile non definita; il secondo assumeva una capacità femminile positiva non assicurata dalla partita iniziale. Non erano difetti software dimostrati.
- Collaudo corretto: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39417032676 — **SUCCESS, 33 PASS, 0 FAIL, 0 errori**, confermato dai log GitHub Actions job 118608446708.

## Percorso verificato in Chromium
- Apertura Atlante v5.42, `AtlasBridge519.openNative('peso-riforma')`.
- Uso effettivo dei selettori `Adattare · permesso lavorativo` e `Riformare · permesso lavorativo`.
- Esportazione tramite pulsante dell'Atlante e lettura del JSON scaricato.
- Installazione del JSON in Gioco via `UnifiedCatalog44.install`.
- Risoluzione nativa `SocialEngine.adoptTradition` su consuetudine di caccia preesistente, applicazione del permesso `femmine` mediante `WorkCustom`.
- Verifica dei permessi persistenti, della cronologia, dei conteggi demografici e delle priorità non alterate, seguita da ricarica.
- Prova di `WorkCohorts.assign` con fixture esplicita di due gruppi adulti, m/f, capacità positiva. Nessun uomo assegnato a caccia con modalità `femmine`; capacità e persone dei gruppi inalterate.

## Limiti
- La prova di WorkCohorts usa una fixture controllata. Occorre ancora verificare l'**effettiva alba simulata**, inclusi `WorkEngine`, `EconomicVBA`, distribuzione reale della caccia e salvataggio delle statistiche dell'ultima alba.
- L'importazione del JSON è eseguita mediante API interna di installazione nel browser, non tramite un controllo file-input del gioco.
- Il test non prova che tutte le 43 schede siano configurabili. Il binding aggiunto riguarda `peso-riforma` e non rende editabile la scelta arbitraria dell'attività: l'attività deve venire dal contesto storico.
- Non promuovere prima dell'audit complessivo e dei test mancanti.
- Documentazione ufficiale, file ufficiali e `MANIFEST.json` invariati.
