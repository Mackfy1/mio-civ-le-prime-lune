# Mio Civ — 14B/9E · Effetti reali e persistenza

**20 ottobre 2026 — candidato, non ufficiale.**

## Base
Gioco v1.62.88 e Atlante v5.51; Chromium precedente 61 PASS. I sorgenti effettivi e il dispatcher sono stati letti tramite GitHub blob SHA.

## Interventi
Aggiunti `Test/Candidati/COLLAUDO_B14B_9E.cjs` e `.github/workflows/collaudo-b14b9e.yml`. I due nuovi test verificano la risoluzione reale della prima scelta dell'evento spedizione `sentiero` (ritardo +2, memoria dell'evento, blocco replay), la conservazione degli effetti dopo serializzazione JSON e `normalizeSave`, la stabilità delle componenti principali dello stato e le 43 schede native. Test cumulativi Chromium avviati; risultato da riportare leggendo il log.

## Limiti
La persistenza simulata con JSON e `normalizeSave` non equivale ancora a reload completo del browser. Non sono stati esercitati tutti i rami con rischio casuale, né tutti i 20 eventi decisionali. Non modificati HTML, motori, ufficiali, `MANIFEST.json` e stato ufficiale. Rollback semplice alla suite 9D.

## Collaudo finale verificato
- Primo run `39437562160`: **62 PASS / 1 FAIL**, fixture inizialmente confrontava tutto lo schema normalizzato byte per byte, nonostante la migrazione legittima del salvataggio. Nessuna prova di perdita reale di risorse.
- Corretto il test per verificare conservazione delle popolazioni e delle scorte di cibo nelle regioni, anziché imporre identità a campi migrati.
- Run finale https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39437782906 ; job `118679290424` `completed/success`. Log verificato: `{"status":"passed","passed":63,"failed":0,"errors":0}`.
- La prova della spedizione `sentiero` ha confermato: ritardo +2, singola registrazione, replay respinto e conservazione nel ciclo JSON/`normalizeSave`.
- **Limite esplicito:** non eseguito reload browser completo per questo caso, né tutti gli esiti dei 20 eventi decisionali. Questa suite è una verifica ulteriore, non l'audit end-to-end conclusivo.
