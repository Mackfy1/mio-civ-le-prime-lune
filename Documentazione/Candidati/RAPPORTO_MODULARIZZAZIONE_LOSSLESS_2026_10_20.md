# Rapporto di candidata — modularizzazione lossless, 20 ottobre 2026

## Baseline identificata
- Repository main al commit e42762d2ec083baa473e21faef108a7264026021.
- Gioco v1.62.101, blob 92d918a9d4d5c7c9ed591075b19ce665f3c6887e (1.566.843 byte).
- Atlante v5.64, blob 031a1ad1d06ae0f18b9c30a061380a831847acdf (1.151.621 byte).
- Entrambi i blob coincidono rispettivamente con v1.62.100 e v5.63 B14B/12H:
  i tentativi B14B/12I hanno ripristinato i contenuti B14B/12H.
- Ufficiali invariati: Gioco v1.61, Atlante v3.1, STATO_PROGETTO.md, MANIFEST.json.

## Lavoro
- Segmentazione in frammenti contigui e nominati, senza correzioni o refactor
  semantici. CSS, JSON, script e template separati per applicazione.
- Ricomposizione del testo nel medesimo ordine con Python standard library.
- Confronto lossless gia effettuato in memoria sulle due sorgenti prima della
  pubblicazione. I file dist puntano agli stessi identici blob SHA della base.
- Copie candidate storiche del repository conservate senza modifiche.
- Nessun nuovo effetto sociale o meccanica. L'integrazione delle 11 schede
  sociali e esplicitamente rimandata alla fase successiva.

## Verifiche e stato
- EFFETTUATO: confronto letterale completo dei due HTML ricomposti e delle
  rispettive sorgenti, tramite stringhe in memoria; nessuna differenza.
- EFFETTUATO: confronto SHA Git dei due dist con i blob candidati originali.
- IMPLEMENTATO: build.py --check, test_static.mjs e workflow CI.
- DA ESEGUIRE E DOCUMENTARE: esito del workflow, eventuale parsing V8 reale,
  Chromium, import/export, compatibilita salvataggi, interazioni e simulazioni.

## Rischi
- Blocchi JS di notevole dimensione restano atomici ove una suddivisione a livello
  di statement non era garantibile senza mutare la struttura del codice.
- Ogni frammento JS NON e autonomamente caricabile: la concatenazione nello stesso
  script e necessaria per mantenere scope e ordine delle dichiarazioni.
- Le candidate di partenza non sono versioni approvate e potrebbero gia
  contenere difetti funzionali; la modularizzazione non li corregge.
- Rollback: eliminare/ignorare branch candidata; main rimane invariato.
