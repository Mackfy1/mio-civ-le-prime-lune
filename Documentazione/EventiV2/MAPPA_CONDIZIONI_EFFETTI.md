# Mappa condizioni → conseguenze originali

**Stato PARZIALE (16 di 43: tre eventi sociali approfonditi in questa tabella e altre 13 schede individuali); valori da lettura codice, non da simulazioni.** Consultare le schede individuali per i testi letterali e i dati delle scelte.

| ID | Trigger, blocchi e precedenza | Azione nativa | Proprietà S scritte in commit |
|---|---|---|---|
| memoria-scorte | SocialEngine.tick: no pending/report, pop>0, !stockTradition.originDone, day>=nativeStartDay||3; primo nella sequenza | StockEngine.choose(policy) | S.stockTradition.*; S.policy; S.social.customs/memory; S.feed; poi pannello Politiche |
| prima-voce | SocialEngine.tick: blocchi globali, già superato stock-memory, !social.formative.institution, day>=nativeStartDay||12, day<=3600 | SocialEngine.adoptInstitution(ch[2]) | S.social.institution; S.social.philosophy.authority, philosophyScores.authority; formative.institution=true, institutionSelection=false; social.memory/feed; pending seguente |
| criteri-guide | Dopo prima-voce con institution.id, selection non conclusa, oppure SocialEngine.tick con formative.institution=true e selection non conclusa; no soglia giorno specifica | SocialEngine.adoptInstitutionSelection(ch[2]) | institution.selection; formative.institutionSelection=true; score dei 5 assi clamp -9..9; memory/feed; possibile moltiplicatore SkillsEngine futuro |

## Parametri di fabbrica

- StockEngine.days: stagionale 15; inverno 45; emergenza 30 albe, override catalogo [1..90]; **la narrativa nativa resta hardcoded ai default**.
- Prima Voce: punti authority chief -3, council +1, assembly +2, guides +3; foundation.authorityPoints override per quattro chiavi intere -9..9.
- Criteri: tre alternative di learningFactor=1.02 (chief abilita, council capacita, guides esperienza), altre default 1; deltas specificati nella scheda criteri-guide. Override da prima-voce.foundation.criteria con delta -3..3 e fattore 1..1.05.
- SkillsEngine: nessun aumento istantaneo alla scelta, solo moltiplicazione di guadagno netto positivo nei futuri turni di lavoro; valori skill 0..100.

## Derivazione grafica della catena iniziale

stock-first-memory (priorità nelle decisioni sociali; soglia giorno 3) → first-voice (soglia giorno 12, non necessariamente quel giorno esatto) → institution-selection (immediato dopo scelta, oppure recupero da tick su legacy).

Non equivalgono a eventi in tre file eseguibili indipendenti: i proprietari originali restano StockEngine, SocialEngine e SkillsEngine.

## Aree non mappate

27 contratti principali e tutte le emissioni ulteriori; non esistono ancora in questi documenti formule certificate per salute, demografia, distribuzione alimentare, rischio predatori o perdite spedizioni. Non inventarle fino a lettura del codice e test.
