# Mio Civ — Allevamento D3: vincolo contenimento e produzione
20 ottobre 2026 — CANDIDATO NON APPROVATO.

## Versioni
- Base Gioco v1.62.44 SHA blob `0c381b509b4454e28827b1f51f0f3f2f919f8412`.
- Nuovo Gioco v1.62.45 SHA blob `4297a284582e339cd8da711ac7ead451e3056a31`: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_45_Contenimento_Produzione_CANDIDATO.html`.
- Atlante v5.28 invariato; versioni ufficiali inalterate.

## Modifiche
- In `LivestockAcquisitionD.transfer`, ogni *nuova* mandria creata da un trasferimento controllato riceve `domesticationGate:true`.
- In `LivestockEngine.plantCycle`, quando `domesticationGate===true` e `S.domestication.species[name].progress<50`, si azzerano solo le componenti `birth` e `production`. Restano morti naturali, mortalità per fame, fabbisogno, fughe e costi.
- Al raggiungimento di 50 (Allevata), nascite e produzione tornano ad essere calcolate con le formule preesistenti.
- Per le mandrie dei vecchi salvataggi e le mandrie esistenti senza `domesticationGate`, il comportamento storico resta invariato.
- Nessun aggiornamento di `SpeciesExperience`, `FaunaEngine`, `WorkCohorts`, `EventAdapter` o Atlante.

## Test svolti
- Parsing inline: 3 JSON + 1 JavaScript: 4/4 PASS.
- Test isolato `plantCycle` con mandria nuova a progress 30: birth=0, production=0, next=10: PASS.
- Stessa mandria a progress 50: birth>0 e production>0: PASS.
- Mandria senza marcatore: mantiene birth>0 e production>0: PASS.
- Nuovo HTML completo pubblicato su GitHub: PASS.

## Limitazioni reali
- **Non** testato nel browser, né ciclo giornaliero completo né salvataggi reali e flusso Atlante.
- Nessun incremento automatico del grado di domesticazione; progress 50 non è ancora ottenibile dal normale percorso eventi.
- Il flag di limitazione non limita il prelievo di carne per macellazione se la relativa direttiva è autorizzata: questo può essere coerente con una cattività finalizzata al consumo, ma va deciso esplicitamente.
- I singoli animali acquisiti in un allevamento storico già attivo non vengono tenuti in coorti separate: condividono la mandria preesistente, che resta nel regime legacy. Sarebbe necessaria una modellazione più fine per separare capi selvatici appena introdotti da linee domestiche.
- Una mandria che nasce in regime contenuto usa `domesticationGate`; un salvataggio storico senza flag conserva la produzione anche se il nuovo registro segna progresso zero. È una compatibilità conservativa deliberata.
- Il nuovo vincolo non richiede ancora prova riproduttiva per l'accesso alla soglia 50; tale requisito resta da implementare senza blocco circolare.
- Mancano le verifiche su regressione del progresso, addomesticabilità, rischio di cattura e generazioni controllate.

## Rollback
Tornare al Gioco v1.62.44; fare backup JSON del salvataggio prima di utilizzare candidate.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_45_Contenimento_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_45_Contenimento_Produzione_CANDIDATO.html)
