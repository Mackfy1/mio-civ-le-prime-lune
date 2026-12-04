# Mio Civ — Blocco 12: correzione lettura condizioni dell'allevamento

**20 ottobre 2026 — CANDIDATO NON APPROVATO.**

## Difetto riprodotto
Nel Gioco v1.62.38 `EventAdapter.readParam()` controlla `key.startsWith('regione.allevamento_')` prima del ramo dedicato alle otto condizioni della parte 2 del Blocco 11. Il primo ramo restituisce `undefined` per tali chiavi e impedisce al secondo ramo di essere raggiunto. Test diretto del metodo reale estratto dal sorgente: con `pasture=4`, `fromStock=2`, `meatProduced=0`, `containmentCoverage=0.75`, tutte e quattro le letture hanno restituito `undefined`.

## Base e nuova candidata
- Base: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_38_Pascolo_Mandrie_CANDIDATO.html` — blob `af02dcb728023623c9a8ddede7157d5c35a7b5f9`.
- Corretta: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_39_Allevamento_Lettura_CANDIDATO.html` — blob `b790f868bccd9b252e00d75be0a2574d31ac0919`.
- Atlante v5.28 rimane invariato — blob `a7a3acab1c99d2f958aaeb5811595bdd7ef0aa48`.
- Versioni ufficiali Gioco v1.61 e Atlante v3.1 non modificate.

## Modifica effettiva
In `EventAdapter.readParam` è stato riordinato il solo ramo delle otto nuove condizioni prima del ramo generale `regione.allevamento_*`. Non sono introdotti nuovi effetti, parametri, motori o dati. Titolo/versione Gioco aggiornati a v1.62.39.

## Test effettivamente eseguiti
- Prima della correzione, metodo originale isolato: quattro letture nuove con dati validi restituiscono `undefined` (BUG RIPRODOTTO).
- Dopo la correzione, metodo originale riordinato, eseguito isolatamente in JavaScript: `pasture=4`, `fromStock=2`, `meatProduced=0`, `containmentCoverage=0.75`; vecchia condizione `contained=8`: PASS 5/5.
- Report vecchio (alba 8 con S.day=9), regione nota solo a livello 1 e report assente: respinti come previsto, PASS 3/3.
- Letture senza alterare il fixture: PASS.
- Rilettura dell'HTML GitHub pubblicato e del suo SHA: PASS.
- Compilazione sintattica dello script JavaScript principale con `new Function`; parsing JSON dei tre script di dati: 4/4 PASS.

## Test non effettuati
Nessun caricamento browser reale dei due HTML, nessun click sul flow chart, nessuna esportazione/importazione interattiva, nessuna simulazione completa dell'alba, scelta, conseguenza, salvataggio e ricaricamento. Nessun collaudo generale delle vecchie partite o dell'interfaccia.

## Compatibilità e rischi
Schema `miociv-unified-events/3.4` e Atlante v5.28 invariati. La correzione conserva il ramo delle sette condizioni precedenti; ne è stata provata una (`regione.allevamento_animali`). Le verifiche isolate non sostituiscono il test integrato. Rischi residui: regressioni non coperte, gestione eventi e salvataggi non verificati end-to-end.

## Rollback
Ripristinare la candidata Gioco v1.62.38 (blob sopra) oppure restare sulle versioni ufficiali. Non è stato alterato `MANIFEST.json`, `STATO_PROGETTO.md` o il catalogo Atlante.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_38_Pascolo_Mandrie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_38_Pascolo_Mandrie_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_39_Allevamento_Lettura_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_39_Allevamento_Lettura_CANDIDATO.html)
