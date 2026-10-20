# Mio Civ — Blocco 13C: collaudo dell'atomicità e smoke test Atlante
Data: 20 ottobre 2026. Stato: test integrati di base superati; blocco 13C non ancora esaurito.

## Base controllata
- Gioco v1.62.67: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_67_Ordine_Eventi_B13_CANDIDATO.html — blob f984b1f87814adcc797c914d61b491a6948a5ff0
- Atlante v5.32: Atlante/Candidati/MioCiv_Atlante_v5_32_Foraggio_B13B_CANDIDATO.html — blob d0a9479e6adf504f17a1a271b1dc388d17c7f65a
- Suite aggiornata: Test/Candidati/COLLAUDO_B13A_B13B.cjs
- Workflow: .github/workflows/collaudo-b13a-b13b.yml
- GitHub Actions conclusiva SUCCESS: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39401444344

## Test eseguiti nel browser
Chromium headless, Playwright 1.58.2, Node 22. Risultato finale: 10 PASS, 0 FAIL, 0 errors.
Le sei prove originali sono rimaste verdi: catalogo, installazione, eventi 13A e 13B, persistenza e rifiuto di consumo eccedente.
Nuove prove:
1. Due conseguenze valide nella stessa scelta: conoscenza reale aumentata, foraggio realmente diminuito.
2. Conoscenza aumentata provvisoriamente e seconda azione di consumo impossibile: commit fallito, nessuna modifica a conoscenza, foraggio, pending e registro.
3. Specie non più identificata fra attivazione e scelta: conseguenza rifiutata e stato conservato.
4. Atlante v5.32 aperto realmente in Chromium: progetto D disponibile, editor inizializzato, controlli presenti, lettura senza mutazioni del progetto.

## Difetto di test e correzione
Una prima prova Atlante supponeva che la variabile UnifiedCatalog44 fosse globale nell'editor: falso. Run #39401324482: 9 PASS, 1 FAIL del test, non prova di difetto del gioco. La suite è stata adeguata alle variabili effettivamente accessibili dell'Atlante; run #39401444344 PASS 10/10.

## Invarianti e limiti
Nessuna modifica agli HTML dei motori o dell'editor, nessuna promozione, nessun aggiornamento di MANIFEST.json. I test multi-azione invocano EventLab.commit con pending e ledger controllati; la selezione reale dell'evento era già provata dai test B13A/B.
Il controllo Atlante è uno smoke test dell'apertura e non-mutazione, **non** una certificazione di scelta delle operazioni attraverso UI, esportazione JSON e importazione effettiva nel Gioco. Ancora da svolgere: export/import UI completo, progressione conoscenza vicina a 100, regressione cataloghi storici, salvataggi legacy, scenari multi-regione/multi-alba.
