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

## Secondo lotto 8C — superato limite di recupero degli HTML
La lettura delle candidate complete è stata ottenuta tramite `fetch_blob` sugli SHA GitHub, anziché `fetch_file`. Nuove candidate **realmente create**:
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_86_Quattro_Decisioni_B14B8C_CANDIDATO.html`
- `Atlante/Candidati/MioCiv_Atlante_v5_49_Quattro_Decisioni_B14B8C_CANDIDATO.html`

Nel `NativeContracts53.approved` di entrambi gli HTML sono stati aggiunti quattro contratti `native-presentation` costruiti dal `NativeSlotRegistry` del Gioco: `confini` (4), `via-forza` (4), `peso-scelta` (4), `criteri-guide` (16). Il runtime dichiarato e gli ID delle scelte vengono dal registro; `activation` e `resolution` indicano `SocialEngine` come proprietario nativo. Le nuove schede non introducono motori né operazioni arbitrarie.

La suite 8C è stata aggiornata affinché carichi esattamente queste candidate e richieda **27 schede su 43**. Il workflow fa ora riferimento ai nomi dei nuovi HTML. Il run Chromium sul nuovo codice deve essere verificato prima di affermarne il successo.

**Nota:** l'integrazione della scheda è presentazionale: non implica di per sé configurabilità dei calcoli meccanici o copertura completa dei percorsi decisionali, che rimangono controllati dal motore esistente. Manifest, ufficiali e STATO_PROGETTO restano invariati.

## Collaudo finale delle candidate HTML 8C
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39429807775
- Job Chromium `118651588896`: `completed/success`.
- Log verificato: `{"status":"passed","passed":52,"failed":0,"errors":0}`.
- Prima correzione: il catalogo incorporato `unifiedCatalogData` non conteneva ancora le quattro schede, benché autorizzate in `NativeContracts53`; integrati i record JSON di entrambe le candidate con identità e scelte originali.
- Run intermedi non verdi: `39429480842` per catalogo non popolato e `39429773436` per aggiornamento transitorio del solo Gioco. Il run finale comprende entrambe le candidate corrette e risulta verde.
- Copertura finale: **27/43 schede native catalogate**, restano 16 schede storiche da integrare.
- Limiti: test cumulativi browser e catalogo, non collaudo esaustivo di ciascuna diramazione decisionale; nessuna promozione ufficiale, nessuna modifica manifest.
