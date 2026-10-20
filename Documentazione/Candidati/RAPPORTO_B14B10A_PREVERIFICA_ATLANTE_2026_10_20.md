# Mio Civ — Blocco 14B/10A · Pre-verifica Atlante candidato

**Data:** 20 ottobre 2026. **Target:** Atlante v5.51 e Gioco v1.62.88. **Nessuna promozione.**

## Obiettivo e prove
L'Atlante deve aprirsi in Chromium, mantenere 43 schede storiche native senza duplicati, condividere runtime e ID di scelta con il Gioco, fornire contratti identici e produrre un catalogo che il Gioco validi e che respinga manomissioni ai motori e agli ID di scelta.

Sono stati aggiunti `Test/Candidati/COLLAUDO_B14B_10A.cjs` e `.github/workflows/collaudo-b14b10a.yml`, mantenendo la suite cumulativa precedente (65 test).

## Risultati intermedi
Il run `39440055225` ha mostrato tre errori di test dovuti a variabili interne Atlante non esposte globalmente. Corretto il prelievo dei contratti dal sorgente JS incorporato. Il run `39440280251` ha rilevato un'espressione regolare malformata nel test, poi corretta. Il run `39440482116` ha superato tutte e tre le nuove prove Atlante, ma ha fallito un test storico per una sostituzione automatica non intenzionale del codice di verifica precedente; questa è stata ripristinata nel successivo commit. Il risultato cumulativo finale va letto dal workflow in esecuzione.

## Limiti
Si tratta di una pre-verifica tecnica dell'Atlante, non di autorizzazione al rilascio. Restano prove manuali complete dei flussi di lavoro editoriale, conservazione dati e esportazione/importazione di tutte le famiglie e di tutte le alternative decisionali. Le meccaniche native restano non completamente configurabili e i 43 record non implicano 43 percorsi end-to-end provati. Manifest, gioco ufficiale, Atlante ufficiale e STATO_PROGETTO invariati.

## Collaudo 10A concluso
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39440729181
- Job `118689533886`: `completed/success`; log `{"status":"passed","passed":68,"failed":0,"errors":0}`.
- Le tre nuove prove sono PASS: caricamento Atlante, contratti condivisi e validazione antimanomissione con il Gioco. Le correzioni ai test intermedi sono registrate nei commit della suite.
- Avviata fase 10B: esportazione reale delle 43 schede tramite UI e riapertura editor in Chromium. I risultati sono nel rapporto 10B separato.
