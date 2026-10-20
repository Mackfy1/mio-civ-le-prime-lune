# Mio Civ — Blocco 14B/9A: audit funzionale multi-famiglia

**Data:** 20 ottobre 2026. **Stato:** collaudo Chromium cumulativo superato, candidate 8D non modificate, nessuna promozione.

## Basi
Gioco v1.62.87 e Atlante v5.50, entrambe in cartelle candidate. Registro di 43 schede native coperto in B14B/8D (53 PASS/0 FAIL). File letti tramite GitHub blob SHA per evitare il limite della lettura integrale via path.

## Interventi pubblicati
- `Test/Candidati/COLLAUDO_B14B_9A.cjs`: 53 prove cumulative e due nuovi casi.
- `.github/workflows/collaudo-b14b9a.yml`: Chromium in Actions.

## Copertura dei nuovi test
1. Routing tramite `NativeSlots.eventId` e trasformazione `NativeSlots.present` per sei eventi: `confini`, `via-forza`, `peso-scelta`, `campo-abbandonato`, `predatore-campo`, `sped-isolamento`. La prova installa temporaneamente una patch al titolo nello stato in memoria, controlla il risultato e l'immutabilità dell'evento originale e ripristina la configurazione al termine.
2. Controllo delle schede senza scelte per origini, tutorial, spedizioni automatiche, segnali e caccia: slot `intro` valido e nessuna alterazione di regioni, demografia, regole alimentari e stato sociale durante l'ispezione.

## Contratti e rischi
La presenza di `native-presentation` nel catalogo non garantisce che il produttore nativo attraversi il punto `NativeSlots`. Questi test iniziano a misurarlo per le scelte, ma **non** dimostrano ancora il percorso end-to-end di tutti i segnali/cronache né verificano l'applicazione meccanica di ogni opzione. In particolare le 15 schede non decisionali inserite in 8D devono conservare la proprietà dei motori esistenti, senza nuovi tick o duplicazioni.

Nessun codice HTML modificato in questo sotto-blocco e nessun cambio a file ufficiali, `MANIFEST.json`, schema salvataggi o motori alimentari. Rollback: suite 8D e candidate v1.62.87/v5.50.

## Esito verificato
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39431125424
- Job Chromium `118656153178`: `completed/success`.
- Log verificato: `{"status":"passed","passed":55,"failed":0,"errors":0}`.
- Entrambi i nuovi test B14B/9A superati. Non equivale a collaudo di ogni produttore o conseguenza in gioco.
