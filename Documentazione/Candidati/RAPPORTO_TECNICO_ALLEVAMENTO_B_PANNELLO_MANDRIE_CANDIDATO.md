# Mio Civ — Allevamento B: pannello regionale delle mandrie
20 ottobre 2026 — **CANDIDATO NON APPROVATO**

## Base e candidata
- Base Gioco v1.62.40: blob `25728398621e2f53513dc04333702ba319c74e04`.
- Gioco v1.62.41: blob `706540a5a992b89139d96513f6243664f9e2eba5`, `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_41_Pannello_Mandrie_CANDIDATO.html`.
- Atlante v5.28 invariato. Gioco v1.61/Atlante v3.1 ufficiali non modificati.

## Modifiche
- Aggiunta funzione `renderHerdOverviewB(r)`, sola lettura.
- `renderDrawer()` richiama il pannello unicamente per insediamenti abitati.
- Il pannello è nascosto se `BreedingDiscovery.known()` è falso.
- Mostra mandrie esistenti, esperienza specifica `S.speciesExperience.breeding[name]`, grado `S.domestication.species[name].progress`, quota cura, pascolo, macellazione e quantità reale di capi.
- Mostra dati di alba solo se `r.civ.last.lastAlba===S.day`; assenza report -> non disponibile. Produzione, pastori, nascite, morti e contenimento sono esplicitamente totali **regionali**, non dati per singola specie.
- Non chiama `LivestockEngine.normalize`, `CivEngine.ensure` né altri mutatori durante il rendering; nessun nuovo sistema produttivo, controllo o effetto da eventi.
- Nessuna modifica di stato, `normalizeSave`, `EventAdapter`, economia, fauna, Atlante, schemi JSON.

## Verifiche effettivamente eseguite
- Parsing JavaScript e JSON dei quattro script incorporati: **4/4 PASS**.
- Test isolato di `renderHerdOverviewB`: pannello nascosto senza scoperta; visibile con mandria Capra; dati numerici presenti; nessuna mutazione del fixture; report di altra alba non mostrato: **PASS**.
- Rilettura blob completo pubblicato su GitHub e presenza del richiamo nel drawer: **PASS**.

## Non verificato
- Browser reale, layout responsive, apertura/click pannello, corretta posizione visuale nella drawer.
- Esecuzione completa della simulazione, import/export salvataggi, test con mandrie di più specie e nozione biologica specifica.
- Modello di resa per specie e avanzamento progressione (non sviluppati qui).
- Test end-to-end con Atlante e regressione complessiva.

## Rischi e passi successivi
- I dati delle mandrie di vecchi salvataggi possono convivere con progresso di domesticazione 0: il pannello rappresenta il registro esistente, non inventa un livello pregresso.
- Il pannello mostra gli animali già posseduti, non le specie selvatiche ancora non scoperte.
- Prossima fase: rendere modificabili pascolo, quota cura e macellazione con controlli di validità e rispetto delle consuetudini lavorative; separare la scoperta per specie prima di consentire nuovi animali.

## Rollback
Ritornare al Gioco v1.62.40, conservando un export del salvataggio. Nessun cambio dello schema di salvataggio in questa fase.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_41_Pannello_Mandrie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_41_Pannello_Mandrie_CANDIDATO.html)
