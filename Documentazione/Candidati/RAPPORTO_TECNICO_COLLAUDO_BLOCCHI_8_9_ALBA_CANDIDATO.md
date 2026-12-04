# MIO CIV — COLLAUDO INTEGRATO BLOCCHI 8–9 — Correzione ciclo dell'alba
**19 ottobre 2026 — CANDIDATO NON APPROVATO**

## Sorgenti
- Gioco base v1.62.33: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_33_Lavoro_Produzione_CANDIDATO.html`, blob `89f89fce86a2a482bab9a23213860e639aec8a00`.
- Gioco corretto v1.62.34: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html`, blob `2e823d2c59ed850e839419030dfa14a674274fa0`.
- Atlante **invariato**, continua a essere v5.24: `Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html`, blob `be11fab154dccc8e227442fadc2ecda45f2b51f3`.
- Nessun file ufficiale, `MANIFEST.json` o `STATO_PROGETTO.md` modificato.

## Anomalia confermata da lettura sorgente
Nella funzione `tick()`, `S.day++` avviene prima dell'elaborazione delle regioni; `CivEngine.workRegion` salva `c.last.lastAlba=S.day`; solo dopo vengono invocati `EventAdapter.evaluateNow()` e `EventLab.evaluateNow()`.
Il reader dei dieci indicatori introdotti nella v1.62.33 richiedeva erratamente `r.civ.last.lastAlba===S.day-1`, rendendo indisponibile il dato durante l'ordinaria valutazione dell'evento.

## Correzione mirata
Nella diramazione di `EventAdapter.readParam()` dedicata a `regione.lavoro_*`, `regione.produzione_*` e ai tre indicatori di raccolta/pesca/raccolto è stata sostituita **soltanto** la condizione temporale:
- Prima: `r.civ.last.lastAlba!==S.day-1`.
- Dopo: `r.civ.last.lastAlba!==S.day`.
Il controllo `known>=2`, la lettura numerica finita non negativa e i parametri restano immutati; non viene alterata la registrazione giornaliera, il lavoro, la produzione, la rigenerazione o il catalogo. La denominazione narrativa corretta è **produzione registrata nell'alba corrente appena elaborata**, non alba precedente.
L'Atlante non richiede modifiche perché il contratto `state.check` non cambia.

## Verifiche effettivamente eseguite
- Ispezione statica della sequenza `tick() → workRegion() → lastAlba:S.day → EventAdapter.evaluateNow() → EventLab.evaluateNow()`.
- Parsing V8 di 4 blocchi script del Gioco (JSON incorporati e JavaScript): **4/4 PASS**.
- Reader isolato: report `lastAlba=10` con `S.day=10` legge 3 lavoratori; pesca a 0 resta zero; con `S.day=11` il dato vecchio viene rifiutato; regione `known=1` rifiutata. **4 casi PASS**.
- File HTML completo pubblicato su GitHub, blob riletto: `2e823d2c59ed850e839419030dfa14a674274fa0`.

## Limiti e test non svolti
Non è stata eseguita una partita in browser, né un test end-to-end di click sul flow chart, di importazione di cataloghi o di simulazione di decine di albe. La correzione è confermata da analisi del codice e test isolati, non da collaudo manuale integrale. Da verificare in partita gli eventi durante albe senza popolazione, carenze di risorse, cambi di stagione, carichi salvati e combinazioni con altri eventi pendenti.

## Compatibilità e rollback
Le 84 specifiche condivise con Atlante v5.24 restano identiche al precedente Gioco v1.62.33, così come `miociv-unified-events/3.4`; salvataggi, motori di lavoro, nutrizione, fauna, ecologia e flow chart non modificati. Per rollback utilizzare Gioco v1.62.33 e Atlante v5.24, tenendo presente il bug temporale ripristinato. Per una regressione a prima dell'incremento produttivo utilizzare Gioco v1.62.32 e Atlante v5.23, esportando prima il progetto editoriale. Non promuovere candidati senza approvazione.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_33_Lavoro_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_33_Lavoro_Produzione_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html)
