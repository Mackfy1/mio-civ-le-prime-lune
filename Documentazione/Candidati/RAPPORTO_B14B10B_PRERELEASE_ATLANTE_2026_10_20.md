# Mio Civ — Atlante v5.51 · Pre-release tecnico B14B/10B

**Data:** 20 ottobre 2026. **Esito:** 70 PASS / 0 FAIL in Chromium. **Stato: candidato pronto per prova finale di accettazione, non ancora ufficiale.**

## Basi collaudate
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_88_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_51_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Suite: `Test/Candidati/COLLAUDO_B14B_10B.cjs`
- Workflow: `.github/workflows/collaudo-b14b10b.yml`

## Collaudi effettivamente superati
- **70 PASS, 0 FAIL, 0 errori**. GitHub Actions https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39441024285, job `118690571990` `completed/success`. Log verificato: `{"status":"passed","passed":70,"failed":0,"errors":0}`.
- Tutte le 65 prove cumulative fino a B14B/9F: compatibilità delle tradizioni, importazione/esportazione catalogo, gestione eventi, scelta e anti-replay, reload browser con conseguenza di spedizione.
- Blocco 10A: apertura Atlante reale, **43/43** ID di slot nativi coerenti con quelli del Gioco; contratti `NativeContracts53` condivisi, controllo dei 43 eventi in catalogo, rifiuto della modifica arbitraria del motore, perdita di una scelta o falsificazione di ID.
- Blocco 10B: download effettivo tramite pulsante di esportazione dell'Atlante, parsing del file scaricato, 43 schede native univoche, validazione diretta tramite `UnifiedCatalog44.clean()` del Gioco; reload Atlante Chromium e conservazione del catalogo incorporato e disponibilità editor.

## Errori incontrati e corretti nel collaudo
Le prime iterazioni della suite 10A hanno fallito perché il test leggeva variabili interne Atlante fuori scope, poi per sintassi errata nel parser e per sostituzione involontaria di codice in un test storico. Sono stati corretti solo i test; i run finali 10A e 10B sono verdi.

## Limiti espliciti e gate di rilascio
**Non promuovere automaticamente.** Il collaudo verifica API, flussi di export, contratti, scenari decisionali campionati e compatibilità, non una simulazione esaustiva di tutte le 43 famiglie di eventi o tutte le opzioni degli eventi con scelte. Mancano inoltre la prova manuale d'accettazione dell'interfaccia Atlante, un controllo umano della qualità testuale e una matrice completa dei permessi di modifica meccanica. Il catalogo contiene 43 schede storiche, ma solo un sottoinsieme dei parametri dei motori è configurabile. La compatibilità con i salvataggi storici è oggetto di prove campionate, non esaustive.

## Files invariati
Nessun cambiamento a HTML ufficiali, `MANIFEST.json`, `Documentazione/STATO_PROGETTO.md`, engine core o allo schema salvataggi. Nessuna promozione, nessuna modifica meccanica basata su dati JSON.
