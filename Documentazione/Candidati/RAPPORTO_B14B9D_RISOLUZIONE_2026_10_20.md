# Mio Civ — Blocco 14B/9D: correzione contratti della risoluzione nativa

**Data:** 20 ottobre 2026. **Stato:** candidate pubblicate e collaudo Chromium cumulativo superato; non promosse.

## Basi
- Gioco candidato v1.62.87, Atlante candidato v5.50, con 43/43 schede catalogate.
- Collaudo precedente 14B/9C: 59 PASS / 0 FAIL.
- Sorgenti HTML letti integralmente per blob SHA GitHub e confrontati prima della modifica.

## Difetto funzionale rilevato
Le schede aggiunte nei blocchi 14B/8B e 14B/8C indicavano `resolution.engine=SocialEngine`, mentre `UnifiedEventDispatcher.resolve` accetta esattamente `SocialEngine.resolve`. La scheda `campo-abbandonato` dichiarava `abandonedReturnEvent` come risolutore, ma il codice invoca `resolveAbandonedReturn` e mancava la voce `abandoned-return` in `UnifiedEventDispatcher.owners`. Risultato potenziale: rifiuto di scelte native nonostante presentazione e catalogo corretti.

## Correzioni candidate
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_88_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- `Atlante/Candidati/MioCiv_Atlante_v5_51_Contratti_Risoluzione_B14B9D_CANDIDATO.html`

In entrambi gli HTML aggiornati gli stessi campi di contratto sono corretti sia nel catalogo JSON incorporato sia in `NativeContracts53.approved`. Nel Gioco è aggiunto `'abandoned-return':'resolveAbandonedReturn'` alla whitelist del dispatcher. Non si alterano le funzioni che calcolano le conseguenze o le risorse reali. Nessun JSON diventa eseguibile.

## Verifiche pubblicate
- `Test/Candidati/COLLAUDO_B14B_9D.cjs`, regressioni cumulative e due nuovi controlli: contratti di tutte le decisioni native e risoluzione social con richiamo duplicato.
- `.github/workflows/collaudo-b14b9d.yml`.

## Limiti residui
I nuovi test non equivalgono a una prova di tutte le 20 decisioni con ogni opzione, né certificano ancora salvataggi/reload di ogni stato. Va approfondita in particolare la risoluzione di `campo-abbandonato` con gruppi in transito e lo stato delle spedizioni nei vari momenti del turno. File ufficiali, `MANIFEST.json` e `STATO_PROGETTO.md` immutati. Rollback: candidate v1.62.87/v5.50.

## Collaudo finale effettivamente eseguito
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39435224079
- Job Chromium `118670370018`: `completed/success`.
- Log letto: `{"status":"passed","passed":61,"failed":0,"errors":0}`.
- Le due nuove prove B14B/9D risultano PASS. Il test sociale sostituisce temporaneamente il risolutore con una funzione di conteggio in memoria per verificare dispatch e replay, non simula tutte le conseguenze reali di una scelta.
