# Mio Civ — Blocco 14B/12A · Punteggi degli orientamenti sociali

Data: 20 ottobre 2026. Implementazione candidata, collaudi delle nuove versioni ancora da effettuare.

## Candidate pubblicate
- Gioco v1.62.93: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_93_Sociali_Punteggi_B14B12A_CANDIDATO.html`; commit `cf09be9a699c79a7206456a8c30a3d9e2569ca81`.
- Atlante v5.56: `Atlante/Candidati/MioCiv_Atlante_v5_56_Sociali_Punteggi_B14B12A_CANDIDATO.html`; commit `551847799d30d6562582163905c8d015dafbe903`.

## Modifiche
Nuovo attributo facoltativo `philosophyPoints` con valori interi [-3, 3], validato in entrambi gli schemi, mostrato nell'editor per tre eventi:
- `uno-molti`: `comune:2, autonomia:-2, reciprocita:0, aperto:0`; consumato da `SocialEngine.adoptCollective`.
- `via-forza`: `determinazione:-2, mediazione:2, misura:0, aperto:0`; consumato da `SocialEngine.adoptForce`.
- `confini`: `apertura:2, prudenza:0, chiusura:-2, aperto:0`; consumato da `SocialEngine.adoptForeign`.

Chiavi delle scelte immutate. Assenza del nuovo attributo: fallback esatto agli originari. Conseguenze applicate una sola volta dai proprietari nativi. Nessun motore parallelo.

## Stato delle 11 schede
Questo sottoblocco aggiunge controlli di punteggio a tre eventi, **non completa ancora l'integrazione di tutti i parametri degli 11 eventi sociali**. `prima-voce`, `primo-patto` e `peso-riforma` conservano le precedenti opzioni; altri eventi richiedono ulteriori analisi delle regole native.

## Verifiche e promozione
Il comando GitHub create_file è stato eseguito con successo per entrambi gli HTML. Non è stato eseguito un collaudo browser, né verifica sintattica della nuova coppia; i precedenti 76 PASS valgono soltanto per Gioco v1.62.88 / Atlante v5.51. Non promuovere.

File ufficiali, MANIFEST.json, STATO_PROGETTO.md invariati. Rollback: v1.62.92 / v5.55 (a loro volta non collaudate).


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_56_Sociali_Punteggi_B14B12A_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_56_Sociali_Punteggi_B14B12A_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_93_Sociali_Punteggi_B14B12A_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_93_Sociali_Punteggi_B14B12A_CANDIDATO.html)
