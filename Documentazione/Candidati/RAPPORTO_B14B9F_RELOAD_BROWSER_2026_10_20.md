# Mio Civ — Blocco 14B/9F: reload Chromium e ritorno anti-replay

**Data:** 20 ottobre 2026. **Stato:** test cumulativi superati, candidate HTML invariate, nessuna promozione.

## Base e artefatti
- Gioco candidato v1.62.88, Atlante candidato v5.51.
- Suite precedente B14B/9E 63 PASS / 0 FAIL.
- Pubblicati `Test/Candidati/COLLAUDO_B14B_9F.cjs` e `.github/workflows/collaudo-b14b9f.yml`.

## Test realmente eseguiti
- Chromium GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39439137624
- Job `118684032335`: `completed/success`, log verificato `{"status":"passed","passed":65,"failed":0,"errors":0}`.
- Persistenza effettiva: la decisione della spedizione `sentiero` produce ritardo +2 e marcatura dell'evento; salvata con `save(true)`, dopo `page.reload()` il motore recupera ritardo, giorno e lista `triggered`.
- Ritorno al campo: il dispatcher `abandoned-return` chiama una sola volta il risolutore e blocca il secondo richiamo; **per verificare il routing, il risolutore è sostituito temporaneamente da uno stub di conteggio**, perciò non è una verifica materiale di `CivEngine.receivePeople` o delle migrazioni reali.

## Limiti residui e prossime priorità
1. Scelta di ritorno al campo con gruppi/coorti reali: confrontare persone e risorse prima/dopo e verificare il salvataggio.
2. Espandere test di decisioni sociali e predatori senza sostituire l'handler applicativo.
3. Verificare anche gli scenari di perdita risorse e salvataggi legacy con regioni parziali.
4. Evitare di concludere che tutte le meccaniche delle 43 schede siano configurabili: la copertura è editoriale e i motori restano proprietari dell'esecuzione.

## Compatibilità e rollback
Nessuna modifica ai file HTML, motori, file ufficiali, `MANIFEST.json` o `STATO_PROGETTO.md`. Rollback alla suite B14B/9E; ultime candidate disponibili v1.62.88 e v5.51.
