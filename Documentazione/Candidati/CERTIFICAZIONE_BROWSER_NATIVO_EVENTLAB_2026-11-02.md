# Certificazione mirata — EventLab, persistenza nativa e sincronizzazione editor (2 novembre 2026)

**Ramo:** `candidate/modularizzazione-fase5-20261102`. **Nessuna modifica a `main`.**

## Base verificata
- HTML compilato dalla cartella `ModularizzazioneFase5/`, byte-identico a Fase 5 ufficiale; SHA-256 `c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee`.
- CI GitHub Actions `Mio Civ - verifica sorgenti Fase 5`, **run 41520037772, SUCCESS**: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/41520037772.
- Script `ModularizzazioneFase5/tools/test_browser_nativo.py`, artefatto `collaudo-browser-nativo-fase5` (report JSON).
- Chromium Playwright su **Ubuntu 24.04**, file servito realmente da HTTP localhost e `localStorage` nativo senza shim; Chromium chiuso completamente e rilanciato con lo stesso profilo persistente.

## Risultati (18/18)
1. Origine HTTP reale e `localStorage` nativo accessibile — PASS.
2. Nuova partita e 30 regioni — PASS.
3. Titolo evento modificato usando l'editor Atlante reale e applicato al Gioco — PASS.
4. Evento tecnologico attivato da `EventLab.evaluateNow` e trasferito da `ProjectCenter.onActivate` — PASS.
5. Sospensione scelta reale `rinviare` dall'interfaccia Progetti tramite `SuspendedTrials.suspend` — PASS.
6. Modifica protetta dell'evento mentre la prova è sospesa: **sincronizzazione rinviata**, testo nuovo conservato nell'Atlante, catalogo precedente invariato nel Gioco — PASS.
7. Partita scritta realmente in `localStorage`, poi browser chiuso e riaperto: alba, regioni, prova sospesa, **titolo del contratto originale** ed editor persistono — PASS.
8. Dopo il riavvio, la shell segnala correttamente `Sincronizzazione rinviata` — PASS.
9. Ripresa tramite pulsante Progetti ed **EventLab.commit originale**, senza mock: prova rimossa, ledger `count=1`, un solo risultato `projectResults` — PASS.
10. Passaggio Atlante → Gioco dopo la risoluzione: applicazione del titolo nuovo, ledger ancora `count=1`, storico risultati ancora 1 — PASS.
11. Errori JavaScript — **zero**.

I singoli 18 check del rapporto comprendono inoltre le precondizioni di interfaccia, presenza del salvataggio e del pulsante di ripresa. Tutti riportano `true`.

## Limiti metodologici espliciti
- Per raggiungere il caso senza attendere naturalmente i prerequisiti, il test **clona un evento ufficiale** di Cucitura delle pelli, sostituisce soltanto le condizioni con una condizione sempre vera **validata da `UnifiedCatalog44.clean`**, cambia titolo e attivazione e mantiene **tutte le scelte originali**, compresa `rinviare` senza costi. Non è una certificazione della naturale attivazione della tecnologia o dei consumi dei tentativi materiali.
- Non verifica la persistenza su dispositivi/browser diversi o la migrazione di tutti i salvataggi storici.
- Il test non dimostra che i motori siano moduli ES isolati: resta una compilazione lossless di frammenti classici, con dipendenze globali.
- I fallimenti dei run precedenti erano causati, rispettivamente, da runtime Playwright non supportato su Ubuntu 26.04 e da una **fixture non valida** scartata dal normalizzatore; non sono evidenze di difetti del codice ufficiale. La versione corretta esegue una validazione esplicita del catalogo **prima** della serializzazione, prevenendo falsi allarmi.

## Decisione di rilascio
**I tre percorsi richiesti sono certificati nel perimetro testato.** Il ramo candidato può avanzare alla revisione della fonte tecnica ufficiale. Prima di promuovere a `main`, conservare l'HTML Fase 5 come baseline e formalizzare quali modifiche sono consentite sui frammenti classici, test di regressione necessari e politica di versionamento. Non affermare API isolate o copertura completa del gameplay.
