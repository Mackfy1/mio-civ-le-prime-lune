# Mio Civ — Blocco 14B/9B · Percorsi dinamici di segnali, cronache e spedizioni

**Data:** 20 ottobre 2026. **Stato:** collaudo Chromium cumulativo superato; blocco di test completato. **Nessuna promozione.**

## Base
- Gioco candidato v1.62.87, Atlante candidato v5.50 (blocco 14B/8D).
- Suite precedente: B14B/9A, 55 PASS / 0 FAIL.
- Fonte effettiva: HTML del Gioco recuperato tramite blob SHA `c1080acbf718b256922d3ece6ec6d7bec5b289cd`. Verificati i metodi `NativeSlots.bulletin`, `NativeSlots.chronicle` ed `expeditionEventPresentation`.

## Nuovo intervento
- `Test/Candidati/COLLAUDO_B14B_9B.cjs`: suite cumulativa con due nuove prove.
- `.github/workflows/collaudo-b14b9b.yml`: Chromium automatico con caricamento delle candidate 8D.

### Percorsi controllati
- Segnalazioni: `rimedi-insufficienti` e `la-fame-si-avvicina` passando da `NativeSlots.bulletin`, inclusa composizione del segnale comune `situazioni-correnti-v1-41`.
- Cronache: `prede-non-trovate`, `prede-tornate`, `arrivi-ritorni-trasferimenti` passando da `NativeSlots.chronicle`.
- Spedizioni: `sentiero`, `acqua`, `orientamento`, `fauna`, `isolamento` tramite `expeditionEventPresentation` e `NativeSlots.present`; controllo di tre opzioni native ciascuna.
- Invarianti: consultazione e sostituzione testuale non devono modificare popolazione, riserve, strutture sociali o spedizioni.

## Limiti
I test attraversano le funzioni effettive di presentazione, ma non riproducono ogni condizione ambientale che scatena l'evento nel loop dell'alba; non certificano l'intera configurabilità delle meccaniche. Il testo resta dato, senza callback o codice JSON. Le candidate HTML non sono state modificate: non serve una nuova versione del Gioco o Atlante per la sola estensione dei collaudi. File ufficiali, manifest e documenti ufficiali invariati.

## Risultato Chromium finale
- GitHub Actions https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39432192568
- Job `118659796488`: `completed/success`.
- Log verificato: `{"status":"passed","passed":57,"failed":0,"errors":0}`.
- Entrambe le nuove prove B14B/9B superate. Nessun HTML è stato cambiato e resta aperta la verifica di attivazione end-to-end in una partita reale.
