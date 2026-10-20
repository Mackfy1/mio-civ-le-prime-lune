# Mio Civ — B14B/10E · Migrazione automatica via tick()

**Data:** 20 ottobre 2026. **Esito:** 74 PASS / 0 FAIL / 0 errori Chromium.
**Run:** https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39444923886
**Job:** 118704171185, completed/success, log verificato `{"status":"passed","passed":74,"failed":0,"errors":0}`.

## Base e metodo
- Gioco candidato `v1.62.88`, Atlante candidato `v5.51`, senza modifiche.
- Suite `Test/Candidati/COLLAUDO_B14B_10E.cjs`, workflow `.github/workflows/collaudo-b14b10e.yml`.
- Test cumulativi fino a B14B/10D conservati.
- Nuovo test: scelta nativa «Raggiungere la comunità» su una rotta reale, registrazione migrazione, avanzamento delle albe mediante **vero `tick()`** fino alla data di consegna, controllo eliminazione della migrazione e consegna dei superstiti, coerenza coorti, `save(true)` e `page.reload()`.
- Disabilitati nel test gli eventi accessori del laboratorio e i pacchetti importati per isolare la consegna, non il motore di migrazione.

## Limiti per accettazione
- La copertura delle 43 schede resta contrattuale/editoriale; non tutti gli eventi e le opzioni sono stati simulati in ogni combinazione.
- Servono ancora esame umano dei testi e dell'ergonomia dell'Atlante, dati storici autentici, e matrice completa delle proprietà editabili, del supporto nativo e delle limitazioni.
- Il test di ritorno al campo non verifica manifesti espliciti di età/sesso e tutti i possibili carichi di strumenti.

## Esito tecnico
**Candidato Atlante v5.51 tecnicamente idoneo a valutazione finale di accettazione; ATLANTE NON ANCORA PRONTO per la promozione senza chiusura dei gate editoriali, manuali e di compatibilità storica autentica.**
File ufficiali, `MANIFEST.json`, `STATO_PROGETTO.md`, HTML candidati e motori invariati. Rollback: suite B14B/10D.
