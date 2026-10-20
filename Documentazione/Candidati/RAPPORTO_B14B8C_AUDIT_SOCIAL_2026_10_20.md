# Mio Civ — B14B/8C · Audit preventivo decisioni sociali residue

**Data:** 20 ottobre 2026. **Stato:** audit preliminare collaudato in Chromium; nuove candidate HTML non prodotte. **Non è una candidata HTML né una promozione.**

## Base realmente verificata
- Gioco candidato v1.62.85 e Atlante candidato v5.48, blocco B14B/8B, rapporto `RAPPORTO_B14B8B_TRE_CONSUETUDINI_2026_10_20.md`.
- Ultimo collaudo precedente documentato: 50 PASS, 0 FAIL; workflow https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39426989488 .
- Registro di riferimento: 43 eventi originali, 23 schede native incorporate, 20 ancora a slot (stato B14B/8B).

## Nuovo lavoro pubblicato
- `Test/Candidati/COLLAUDO_B14B_8C.cjs`: suite cumulativa derivata dalla 8B con due verifiche aggiuntive.
- `.github/workflows/collaudo-b14b8c.yml`: avvio Chromium su push pertinente o manuale.
- Eventi sotto audit: `confini`, `via-forza`, `peso-scelta` (quattro scelte ciascuno) e `criteri-guide` (sedici opzioni storiche).
- Controlli: presenza nel registro, associazione al runtime proprietario, assenza di contratti presentazionali duplicati, accordo tra contratto e catalogo se presente, sola lettura senza alterare regioni, demografia, alimentazione o memoria sociale.
- La prova non garantisce tutti i rami di risoluzione; verifica preventiva e non sostituisce integrazione HTML, test delle scelte effettive e prova di salvataggio/reload.

## Limitazione operativa
Il connettore restituisce metadati e SHA delle due candidate HTML monolitiche, ma contenuto vuoto per `fetch_file`; `fetch` raw rifiuta il contenuto per dimensione. Per evitare ricostruzioni o sovrascritture non verificabili, **nessun HTML è stato modificato**, nessuna nuova coppia HTML è stata creata e nessuna meccanica è stata cambiata. Una nuova candidata completa richiede accesso al sorgente integrale mediante ambiente adatto.

## Compatibilità e rollback
File ufficiali, manifest, documentazione di stato ufficiale, coorti, motori alimentari e JSON invariati. Rollback semplice: mantenere la suite B14B/8B e ignorare/rimuovere i soli nuovi file 8C. L'audit deve essere considerato incompleto fino a controllo verde della nuova pipeline e verifica dinamica delle scelte.

## Addendum — Chromium verificato
- Run: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39427890782
- Job: `118644965483`, `completed/success`.
- Log letto: `{"status":"passed","passed":52,"failed":0,"errors":0}`.
- Entrambe le nuove prove B14B8C passano. Il successo non modifica la limitazione sugli HTML e non comprova l'esecuzione di tutte le ramificazioni.
