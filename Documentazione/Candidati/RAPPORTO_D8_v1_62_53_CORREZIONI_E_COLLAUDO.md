# Mio Civ — Rapporto D8, candidata v1.62.53
Data: 20 ottobre 2026. Stato: **candidata non approvata**.

## Sorgenti
Base: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_52_Competenza_Senza_Doppio_Conteggio_CANDIDATO.html (blob 84ff4c731a393ff127d141697046a8f2ad94af5f).
Candidata: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_53_Correzioni_Ricambio_Salvataggi_CANDIDATO.html (blob e6a692ef905458d2dfb56a7410e5dfe52bc7fa11, SHA-256 0f89d0f451f381a963dbbfedde9a7d1c6492dda273f2a12ac00eb123417bf298).
Il file pubblicato e il file locale collaudato hanno lo stesso SHA Git.

## Correzioni
- Il ricambio equivalente viene accumulato per specie e calcolato una volta per alba, non sommato come generazione indipendente per regione.
- Nelle quote demografiche si contano anche le mandrie curate ma senza nascite.
- Le nascite sono controllate solo se la mandria permane, riceve cure e dispone di contenimento; si tiene conto della copertura parziale e delle perdite.
- Il credito generazionale frazionario e azzerato quando nessuna mandria viva della specie rimane; lo storico non e cancellato.
- La funzione load recupera in sola lettura i salvataggi ufficiali sotto miociv-v110-social-local se manca o e invalido quello candidato miociv-v162-unified-pilot-local. save continua a scrivere soltanto nella chiave candidata.
- E mantenuto il fix del doppio conteggio della competenza nella pianificazione, introdotto nella v1.62.52.

## Prove realmente eseguite
- JavaScript e tre JSON incorporati: 4/4 parsing positivo.
- Chromium, HTML integrale: 16/16 verifiche integrate superate su avvio, 23 specie, coerenza di initial state, formula reale plantCycle di tutte le specie, competenze, ricambio due regioni, estinzione, assenza di contenimento, fallback save/load con archivio simulato, e 365 albe con 5 decisioni obbligatorie; nessuna eccezione JS.
- 180 albe aggiuntive con mandrie Capra, Lupo, Mucca inserite come scenario di test, 3 decisioni obbligatorie e nessuna eccezione o valore numerico invalido.
- Prova su mandrie senza nascite: baseline con 5/20 = 0.25, nessun avanzamento aggiuntivo in assenza di nascite.
- normalizeSave su stato simulato privo dei campi recenti recupera 23 registri e lascia la popolazione finita.
- Confronto con v1.62.52: 7 blocchi modificati soltanto; invariati WorldGen, FaunaEngine, WorkCustom, WorkCohorts, NutritionCohorts, FoodDistributionEngine, SocialEngine, EventAdapter, NativeSlots, NativeNarratives e file Atlante.

## Non ancora validato
- I ricambi equivalenti non dimostrano generazioni biologiche complete; formula D5 di progressione domestica nuova e non derivata dal VBA.
- Nel VBA la pratica sulla fauna selvatica contribuisce all'abilita: questo ramo non e implementato nel gioco finche non siano collegati gestione, lavoro ed eventi di sblocco.
- Verifica persistente realistica con localStorage: browser isolato impedisce l'origine di navigazione; sono stati collaudati i metodi con archivio simulato, non il riavvio sotto un'origine reale.
- Compatibilita con autentici vecchi salvataggi personalizzati, test di import Atlante e confronto 1:1 di intere partite VBA ancora da fare.

**Non promuovere a versione ufficiale.** Game v1.61 e Atlas v3.1 invariati.

---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_52_Competenza_Senza_Doppio_Conteggio_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_52_Competenza_Senza_Doppio_Conteggio_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_53_Correzioni_Ricambio_Salvataggi_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_53_Correzioni_Ricambio_Salvataggi_CANDIDATO.html)
