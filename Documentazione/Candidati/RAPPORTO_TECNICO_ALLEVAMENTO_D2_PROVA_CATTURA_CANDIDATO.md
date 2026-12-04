# Mio Civ — Allevamento D2: formula e tentativo di cattura
20 ottobre 2026 — CANDIDATO, NON APPROVATO

## Base
- Gioco v1.62.43 blob `250a803f3bc840e0856f45c2417d220833b11751`.
- Gioco v1.62.44 blob `0c381b509b4454e28827b1f51f0f3f2f919f8412`; `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_44_Prova_Cattura_CANDIDATO.html`.
- Versioni ufficiali e Atlante non modificati.

## Fonte e funzioni
- `Riferimenti/Simulatore Mio Civ.xlsm`, foglio `Azioni`, cella B2: `ConoscenzaSpecie*Caccia*Addomesticabilità*Accessibilità`.
- `LivestockAcquisitionD.captureChance(regionId,name)`: fattori di conoscenza specie, abilità locale Caccia, addomesticabilità e accessibilità ottenuta tramite `FaunaEngine.accessibility`, ciascuno limitato a [0,1].
- `LivestockAcquisitionD.attempt(regionId,name,roll)`: richiede sblocco della specie, progresso >=30, esperienza zootecnica >0, fauna >=1, nessuna scelta obbligatoria pendente, non più di un tentativo per specie e regione nella stessa alba.
- Su successo trasferisce esattamente un animale attraverso `transfer()` e registra l'alba; su fallimento registra soltanto l'alba. Il registro `S.captureAttempts` è aggiunto dinamicamente; i vecchi salvataggi senza registro sono ammessi.
- `save()` fallito: recupera il registro precedente; il trasferimento D1 recupera i numeri fauna/mandria.
- Nessun nuovo tipo di risorsa, nessuna assegnazione automatica di competenza, nessuna variazione delle formule giornaliere `LivestockEngine`.

## Test effettuati
- Parser inline: tre JSON più uno script JS: 4/4 PASS.
- Calcolo probabilità sintetica (.95 × 1 × .80 × 1 = .76): PASS.
- Successo sottrae 1 animale selvatico e aggiunge 1 alla mandria: PASS.
- Doppio tentativo nella stessa alba respinto: PASS.
- Fallimento con probabilità inferiore all'estrazione consuma il tentativo senza creare animali: PASS.
- Simulazione di salvataggio fallito: registro e numeri invariati: PASS.
- File HTML completo pubblicato su GitHub: PASS.

## Rischi e limiti
- **Non eseguito:** test browser, ciclo alba integrale, save/load reale, collaudo Atlante, rischio ferite cattura, costo in lavoratori o materiali, interfaccia.
- La limitazione di un tentativo per alba è una salvaguardia di gameplay scelta per impedire tentativi gratuiti illimitati, NON un parametro o una frequenza confermati dal foglio Excel. Richiede valutazione prima di esporre la funzione.
- La probabilità derivata direttamente dalla moltiplicazione può diventare estremamente ridotta con abilità basse: bilanciamento ancora da testare contro simulatore VBA.
- `captureChance` non applica ancora i gradi delle tre vie: la cattura necessita di sblocco assegnato da eventi futuri.
- In questa fase animali catturati entrano ancora in `c.herds` e possono usare l'attuale motore produttivo: manca il gate effettivo della distinzione `Contenuta/Allevata`. **Non classificare l'allevamento come giocabile/completo**.
- `S.captureAttempts` non ha ancora una migrazione esplicita nella normalizzazione, perché la sua assenza equivale a zero tentativi.

## Rollback
Tornare a Gioco v1.62.43; fare un export del salvataggio prima di provare candidate.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_44_Prova_Cattura_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_44_Prova_Cattura_CANDIDATO.html)
