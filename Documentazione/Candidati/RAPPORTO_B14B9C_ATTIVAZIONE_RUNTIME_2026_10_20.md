# Mio Civ — Blocco 14B/9C · Attivazione effettiva e anti-replay

**Data:** 20 ottobre 2026. **Stato:** collaudo Chromium cumulativo completato con successo; nessuna promozione.

## Baseline
Gioco candidato v1.62.87; Atlante candidato v5.50. Suite precedente B14B/9B (57 PASS, 0 FAIL). Nessuna modifica agli HTML o agli ufficiali.

## Nuovi interventi
- `Test/Candidati/COLLAUDO_B14B_9C.cjs`, test cumulativi con due casi aggiuntivi.
- `.github/workflows/collaudo-b14b9c.yml`, Chromium in GitHub Actions.

## Contratti verificati
1. `PredatorIncidentEngine.tick`: scenario isolato con un campo abitato, pressione predatoria deterministica e specie di prova. Il motore deve aprire la decisione `predator-incident`, non crearne una seconda mentre `S.pending` esiste, e presentare tre scelte native.
2. `pendingEventData`: decisione expedition/sentiero già aperta visualizzata attraverso il flusso reale; devono rimanere le tre scelte e i dati sociali/regionali non devono cambiare per una semplice lettura.

I test ripristinano lo stato iniziale dopo l'esecuzione. L'iniezione della probabilità serve soltanto a creare condizioni riproducibili, non a modificare gli HTML distribuiti o i motori.

## Copertura incompleta
Non prova il ciclo completo delle albe, gli esiti di tutte le decisioni o la configurabilità meccanica. Per estendere i test occorre predisporre fixture di spedizioni e degli altri produttori con fattori di rischio reali e verificare persistenza/reload. Le 43 schede nel catalogo rimangono 43, ma non sono 43 prove end-to-end.

Compatibilità: file ufficiali, manifest, schema salvataggi, alimentazione, coorti e Atlante non modificati. Rollback: suite 14B/9B.

## Collaudo finale verificato
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39433258977
- Job Chromium `118663515132`: `completed/success`.
- Log: `{"status":"passed","passed":59,"failed":0,"errors":0}`.
- Entrambi i nuovi test B14B/9C superati. I limiti di copertura sopra indicati restano validi.
