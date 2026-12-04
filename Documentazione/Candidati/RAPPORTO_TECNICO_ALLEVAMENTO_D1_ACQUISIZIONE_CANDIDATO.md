# Mio Civ — Allevamento D1: acquisizione atomica fauna → mandria
20 ottobre 2026 — **CANDIDATO NON APPROVATO; D NON COMPLETO**

## Base
- Gioco v1.62.42: blob `098587c0316656d4425494a620f90410014c855a`
- Gioco v1.62.43: blob `250a803f3bc840e0856f45c2417d220833b11751`, `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_43_Acquisizione_Controllata_CANDIDATO.html`
- Atlante e versioni ufficiali invariati.

## Nuova funzionalità
`LivestockAcquisitionD.transfer(regionId,name,amount)` è una API interna non esposta nella UI e non ancora collegata all'Atlante.
Condizioni: specie realmente presente nel modello, numero intero positivo, regione abitata, `S.domestication.species[name].unlocked===true`, esperienza `S.speciesExperience.breeding[name]>0`, progresso `>=30` (Contenuta), popolazione selvatica locale sufficiente, nessuna decisione pendente tramite `canSave()`.
Operazione: sottrae dalla fauna di `r.faunaState.populations[name].value` ed aggiunge a `r.civ.herds[name].count`; aggiorna massimo storico e salva. Se `save()` fallisce ripristina i valori locali.
Non introduce animali da risorse immaginarie e non modifica le formule di `LivestockEngine`, le priorità o le infrastrutture. Non assegna automaticamente competenza iniziale.

## Test eseguiti
- Parsing 3 JSON + 1 JavaScript: 4/4 PASS.
- Trasferimento 5 su 30 animali -> fauna 25, mandria 5: PASS.
- Rifiuto quantità maggiore della fauna e assenza di mutazioni: PASS.
- Simulazione di fallimento salvataggio con rollback: PASS.
- Rifiuto progressione sotto 30: PASS.
- Blocco da `canSave`: PASS.
- Versione completa pubblicata in repository: PASS.

## Limitazioni e rischi
- Nessun collaudo browser, simulazione albe, test salvataggio reale in localStorage.
- Il valore 30 è la soglia originale per 'Contenuta', ma il collegamento che assegna progresso tramite eventi non è ancora disponibile; dunque la funzione non è raggiungibile dal gameplay ordinario.
- Nessuna probabilità, spesa di lavoratori, strumenti, struttura o rischio di cattura applicati. Non interpretare la funzione come cattura gratuita consentita al giocatore.
- Da verificare il workflow previsto nel foglio Excel Azioni e nel VBA prima di esporre l'acquisizione; questo candidato rappresenta solo il trasferimento materiale verificabile.
- Non ancora implementati generazioni, regressione, esiti della domesticazione o divisione fra cattività e allevamento produttivo.
- Possibile necessità di controlli aggiuntivi per specie carnivore/aggressive, politiche di lavoro e capacità di contenimento prima dell'esposizione al gameplay.
- `S.domestication` non è attualmente aggiornato dal ciclo zootecnico; il motore produttivo continua invariato.

## Rollback
Ripristinare Gioco v1.62.42; nessuna modifica dei file ufficiali. Conservare esportazione JSON preventiva.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_43_Acquisizione_Controllata_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_43_Acquisizione_Controllata_CANDIDATO.html)
