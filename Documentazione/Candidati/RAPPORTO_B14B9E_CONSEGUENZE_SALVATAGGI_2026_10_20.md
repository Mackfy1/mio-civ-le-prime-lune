# Mio Civ — 14B/9E · Effetti reali e persistenza

**20 ottobre 2026 — candidato, non ufficiale.**

## Base
Gioco v1.62.88 e Atlante v5.51; Chromium precedente 61 PASS. I sorgenti effettivi e il dispatcher sono stati letti tramite GitHub blob SHA.

## Interventi
Aggiunti `Test/Candidati/COLLAUDO_B14B_9E.cjs` e `.github/workflows/collaudo-b14b9e.yml`. I due nuovi test verificano la risoluzione reale della prima scelta dell'evento spedizione `sentiero` (ritardo +2, memoria dell'evento, blocco replay), la conservazione degli effetti dopo serializzazione JSON e `normalizeSave`, la stabilità delle componenti principali dello stato e le 43 schede native. Test cumulativi Chromium avviati; risultato da riportare leggendo il log.

## Limiti
La persistenza simulata con JSON e `normalizeSave` non equivale ancora a reload completo del browser. Non sono stati esercitati tutti i rami con rischio casuale, né tutti i 20 eventi decisionali. Non modificati HTML, motori, ufficiali, `MANIFEST.json` e stato ufficiale. Rollback semplice alla suite 9D.
