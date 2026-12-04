# Mio Civ — B14B/11B · Integrazione nativa Ritorno al campo

**Data:** 20 ottobre 2026. **Fase:** implementazione prima dei test richiesti dall'utente.

## Nuove candidate realmente pubblicate
- Gioco `v1.62.89`: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_89_Ritorno_Parametrico_B14B11B_CANDIDATO.html`.
- Atlante `v5.52`: `Atlante/Candidati/MioCiv_Atlante_v5_52_Ritorno_Parametrico_B14B11B_CANDIDATO.html`.

## Modifica
- Evento nativo `campo-abbandonato`: campo opzionale `returnSurvival.minimumPercent`, intero 0–100.
- Validazione dichiarativa identica nel `UnifiedCatalogRules44.clean` di Atlante e Gioco, ammissione esclusivamente sull'ID originale.
- Nuovo controllo numerico nell'editor Atlante, con valore storico 35%.
- Le due formule native dell'anteprima e della risoluzione del ricongiungimento consumano lo stesso valore da `S.unifiedCatalog`.
- Formula invariata quando il campo è assente: sopravvivenza `floor(persone * (0.35 + 0.65 * rapporto_scorte))`; con campo presente diventa `floor(persone * (minimo/100 + (1-minimo/100) * rapporto_scorte))`.
- Non vengono introdotti nuovi eventi, dispatcher, motori paralleli, consumi alimentari o cambiamenti di ID.
- Scheda senza scelte aggiuntive, salvataggi e cataloghi preesistenti senza nuova proprietà mantengono il comportamento storico.

## Fonte e quadro dei 43
La mappa completa dei collegamenti è `Documentazione/Candidati/MATRICE_B14B11A_43_EVENTI_INTEGRAZIONE_2026_10_20.md`. La base v5.51 concedeva parametri meccanici solo su tre schede; B14B/11B estende una quarta scheda, **non completa tutti i 43 contratti**. Gli altri collegamenti nativi narrativi non equivalgono a controlli meccanici.

## Test
**Non ancora eseguiti su queste nuove candidate**, per richiesta di completare l'integrazione prima della fase di collaudo. I precedenti 76 PASS riguardano esclusivamente Gioco v1.62.88 / Atlante v5.51. La nuova integrazione deve essere provata per sintassi, import/export, anteprima/routing, configurazione 0/35/100, valori illegali e retrocompatibilità.

## Sicurezza e rollback
L'assenza del nuovo campo usa il default storico. Manifests, file ufficiali e STATO_PROGETTO invariati. Rollback: Gioco v1.62.88 / Atlante v5.51. Candidate **non approvate**, non distribuire come stabili.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_52_Ritorno_Parametrico_B14B11B_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_52_Ritorno_Parametrico_B14B11B_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_89_Ritorno_Parametrico_B14B11B_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_89_Ritorno_Parametrico_B14B11B_CANDIDATO.html)
