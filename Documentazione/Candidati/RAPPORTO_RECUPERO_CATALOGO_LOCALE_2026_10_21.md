# Recupero del catalogo locale incompleto — 21 ottobre 2026

## Diagnosi
Screenshot utente: mappa **43**, elenco destro **18/18**, **17 nativi**. La mappa legge le 43 schede `atlasData.json`, mentre il pannello legge il primo catalogo valido da `localStorage('miociv-atlante-catalogo-v529')` e dalle chiavi più vecchie. Il validatore `UnifiedCatalogRules44.clean` accetta un catalogo con schede native mancanti e reintroduce soltanto le voci del riferimento obbligatorio; non tutte le 43. Pertanto aggiornare l'HTML non sostituisce automaticamente il catalogo parziale del browser.

## Correzione (PR #15)
Base esatta: PR #14 commit `dcff550f21c5fd6fa36586e091f51ae2abe6fe10`.
`Modularizzazione/src/atlante/js/12-validatore-catalogo.js` carica e valida prima il catalogo locale. Se mancano schede `native-presentation`, inserisce **solo** le definizioni native mancanti dall'HTML canonico incorporato e rivalida l'insieme. Testi e parametri presenti nel catalogo dell'utente restano invariati; gli eventi `registry` dell'utente rimangono. Una voce `registry` mancante non viene aggiunta forzosamente (la sua eliminazione può essere intenzionale). Le chiavi locali storiche non vengono cancellate e il codice non riscrive automaticamente il salvataggio prima di un'azione esplicita. In pagina appare un avviso con il numero di schede recuperate e invito all'esportazione di backup.

Nessuna modifica a SocialEngine, EventAdapter, NativeSlots, NativeNarratives, WorkCustom/Cohorts, Nutrizione, fauna, origini, Gioco o catalogo canonico.

## Test realmente eseguiti
[GitHub Actions 39508860666 — SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39508860666):
- `build.py --check`, parsing statici, invarianti e build riproducibile: PASS.
- Chromium apertura offline Atlante e Gioco: PASS.
- Browser probe completo, inclusi clic sulla mappa ed elenco 45 del catalogo iniziale: PASS.
- E2E nuovo evento Atlante → export → import Gioco → scelta → conseguenze → save/load → reimport: PASS.
- Nuovo test `test_catalogo_locale_parziale.py`: fixture Chromium di **18 eventi locali** (17 nativi + 1 nuovo, testo nativo di `prima-voce` personalizzato); verifica **43 nativi recuperati**, **1 evento nuovo preservato**, **nessun duplicato**, **44/44** correttamente mostrati, **selezione diretta**, **testo personalizzato conservato**: tutti PASS.

## Limiti
Il profilo reale del browser dell'utente non è disponibile: la diagnosi è confermata per un profilo riprodotto artificialmente con lo stesso conteggio, non per gli specifici byte del suo `localStorage`. Non eliminare dati utente né ripristinare il catalogo manualmente. Questa rimane una candidata non promossa su `main`.
