# MIO CIV — COLLAUDO CATALOGO BLOCCHI 8–9
**19 ottobre 2026 — VERIFICA PARZIALE, NON COLLAUDO BROWSER END-TO-END.**

## Sorgenti
- Gioco v1.62.34: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html`, blob `2e823d2c59ed850e839419030dfa14a674274fa0`.
- Atlante v5.24: `Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html`, blob `be11fab154dccc8e227442fadc2ecda45f2b51f3`.
- Nessun nuovo HTML: non è emersa una correzione del codice giustificata dai test isolati svolti. Versioni ufficiali inalterate.

## Percorso effettivo verificato per lettura
`tick()` incrementa l'alba, aggiorna produzioni e report, poi chiama `EventAdapter.evaluateNow()` e `EventLab.evaluateNow()`. `EventLabRules.preview()` gestisce `state.check` delegando a `UnifiedConditionBridge511.observe(c, readGame)`; `readGame()` seleziona una regione realmente abitata e consulta `EventAdapter.readParam()`. Se il valore è sconosciuto/assente il confronto non passa, neppure con l'operatore `ne`.
`EventLab.evaluateNow()` imposta l'occorrenza pendente e salva il nuovo stato. `EventLab.commit()` verifica ID, chiave occorrenza, stato pendente, opzione scelta e autorizzazione; applica su copia dello stato, aggiorna ledger con `EventSchedule59.done()`, poi salva. Una seconda chiamata con stessa chiave non dovrebbe superare il controllo; questo è ancora un accertamento statico, non un test runtime dell'intero handler.

## Test isolati effettivi
- Sei prove sul bridge `UnifiedConditionBridge511` estratto dalla sorgente reale, con un `EventAdapter.readParam()` simulato: raccolta positiva, pescato positivo, soglia ecologica positiva, confronto ecologico negativo, regione con `known=1` e operatore `ne` fallisce, regione disabitata fallisce: **6/6 PASS**.
- `EventSchedule59` reale estratto ed eseguito su stato sintetico: `pending → done`, inserimento di una voce nella storia, conteggio 1, politica `once` rifiutata sia nella stessa alba sia nell'alba successiva: **PASS**.
- Ispezione statica del codice `EventLab.commit()` per difesa da doppia scelta e atomicità locale condizionata a `localStorage.setItem`: **presente**, NON test transazionale o concorrenza multitab.

## Limiti essenziali
NON eseguiti: browser reale, import/export di catalogo dall'Atlante al Gioco, click flow chart, navigazione nodo-scheda, pan e zoom, risoluzione interattiva della scelta, simulazione completa di un evento custom con effetto reale, verifica multitab, persistenza vera dopo F5, migrazioni di vecchi JSON. Non dichiarare queste attività completate.
Attenzione: `localStorage` garantisce qui la scrittura sulla singola scheda, non una transazione tra due schede concorrenti. I mock testano il bridge e la pianificazione, NON il motore globale di produzione né `EventLab.commit()` integrato.

## Proposta collaudo manuale necessario
1. Aprire Atlante v5.24; scegliere un evento registry modificabile tramite nodo del flow chart, preservando 43 schede e 26 archi; configurare `regione.lavoro_raccolta >= 0` per r1 e una conseguenza narrativa `chronicle.add` o scelta con effetto consentito.
2. Esportare schema `miociv-unified-events/3.4`; importare in Gioco v1.62.34; verificare conteggi e autorizzazioni.
3. Avanzare un'alba e verificare che il report `r.civ.last.lastAlba` coincida con `S.day`; verificare attivazione dell'evento.
4. Se decisionale, scegliere una volta, controllare cronaca, ledger, scorte e morale; ripetere il click e verificare nessuna seconda applicazione.
5. Salvare, ricaricare, controllare storico e cronologia. Controllare anche un territorio ignoto e uno disabitato, e ripetibilità su date successive.
6. Navigare il flow chart, pan/zoom, filtri, archivio, corsia eventi nuovi e collegamento nodi-schede. Verificare import di un progetto storico personalizzato.

## Rollback
Le candidate Gioco v1.62.34 e Atlante v5.24 restano immutate. Per tornare indietro usare Gioco v1.62.33 (con errore temporale documentato) e Atlante v5.24 oppure la coppia v1.62.32/v5.23. Esportare prima il progetto Atlante poiché le chiavi di salvataggio cambiano tra versioni. Non promuovere ad ufficiale senza collaudo browser reale e approvazione.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html)
