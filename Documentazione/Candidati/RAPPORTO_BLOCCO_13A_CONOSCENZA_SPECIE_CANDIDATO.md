# Blocco 13A — Conseguenza sulla conoscenza delle specie
20 ottobre 2026 · CANDIDATA, NON APPROVATA.

## Base e file prodotti
- Gioco da v1.62.64, blob `620fa9cf98847bca4a56bb4c120074a32e2328c2`, a `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_65_Conoscenza_Specie_B13A_CANDIDATO.html`, blob `6a489b70878011067d3b59c2c7f34c27b455c33b`.
- Atlante da v5.30, blob `f26efdeffe25c41a400233e99b3caa7baf13a7f6`, a `Atlante/Candidati/MioCiv_Atlante_v5_31_Conoscenza_Specie_B13A_CANDIDATO.html`, blob `54be21881d866822a9d27ea0e82afb96dcde4542`.
- Schema del catalogo unificato invariato `miociv-unified-events/3.5`, con azione opzionale nella whitelist. Altre azioni e vecchi cataloghi non sono riscritti.

## Funzioni modificate
- Nuovo `SpeciesKnowledgeContract13` condiviso: `{op:'species.knowledge.gain',value:1..5}`, interi soltanto e struttura esatta.
- `UnifiedCatalogRules44.clean`: autorizza l'azione soltanto con condizione `species.match`, nei due HTML.
- Gioco `EventLab.commit`: rivalida specie e condizione sullo stato transazionale `next` e chiama `SpeciesExperience.raise(specie,'knowledge',value)` col puntatore `S` temporaneamente riferito a `next`; `finally` ripristina `S`.
- Gioco `EventLab.manager`: anteprima non applicativa della conseguenza.
- Atlante: nuova opzione nell'editor di azioni e selettore guidato valore 1–5.

## Test eseguiti
- Rilettura completa dei due blob pubblicati, parsing JavaScript e dei blocchi JSON incorporati: nessun errore.
- 14 controlli isolati sulle implementazioni reali `SpeciesKnowledgeContract13` / `SpeciesExperience`: valori validi/invalidi, default, attenuazione dell'aumento, limite massimo 100, nessuna modifica a un'altra specie. Risultato: 14/14 PASS. Da conoscenza 80, aumento nominale 5 porta a 83, secondo formula del gioco.

## Limiti e prossimi test obbligatori
- Non sono stati ancora eseguiti test browser sull'editor v5.31 né sulla scelta end-to-end v1.62.65.
- Da testare: import/cataloghi precedenti, eventi con specie multiple, rifiuto del criterio divenuto invalido, azioni miste e atomicità, replay, reload e comportamento dopo più albe.
- Schema 3.5 esteso in modo additivo, senza nuovo numero di schema: verificare esplicitamente che le versioni antecedenti del Gioco rifiutino in modo sicuro l'azione nuova, non che la ignorino.
- Nessuna modifica a file ufficiali, manifest, altre versioni candidate o stato progetto.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_31_Conoscenza_Specie_B13A_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_31_Conoscenza_Specie_B13A_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_65_Conoscenza_Specie_B13A_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_65_Conoscenza_Specie_B13A_CANDIDATO.html)
