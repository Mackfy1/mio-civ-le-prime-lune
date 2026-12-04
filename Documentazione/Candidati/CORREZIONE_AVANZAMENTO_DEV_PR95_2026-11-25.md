# PR #95 — Avanzamento ordinario DEV dal pannello strumenti

25 novembre 2026. Base `c49163cdd9381077fa1a017c3ff4b458f19c8e4e`; ramo `candidate/ricerca03-prime-abitazioni`. PR in bozza, nessun merge.

## Diagnosi riprodotta con clic reale

Atlante → «Una struttura che resista» → Verifica → Prepara partita di test → Scenario predisposto → Nuovo scenario di test → Strumenti sviluppatore. Seed `PR95-UI-prime-abitazioni-osservazione-ripari`, dotazione standard.

Prima della correzione: alba 123, nessuna decisione pendente, `canSave()=true`, `ui.modal='action'`, pulsante DOM abilitato. Il clic non avanzava neppure un'alba. L'ID `devAdvanceOrdinary` non era incluso nel selettore `closest()` del listener delegato in `189-eventactivationinspectorfix4.jsfrag`: il listener usciva prima del ramo che chiama `advanceAgriculture()`.

Non era un blocco di fase o del salvataggio: la famiglia `progressive` era già supportata da `advanceAgriculture()` e `awaiting-start` non ne impediva l'uso. Il pannello strumenti, da solo, non rende falso `canSave()`.

## Correzione minima

- Collegati al listener i quattro comandi DEV già esistenti: avanzamento ordinario, attesa del raccolto, avanzamento di prova e ricerca della decisione canonica. I rispettivi handler e motori originali rimangono i proprietari delle azioni.
- Unica funzione di diagnosi `ordinaryAdvanceBlock()`, condivisa da renderer, clic e `advanceAgriculture()`: contesto DEV supportato, decisioni o sequenza decisionale pendenti, disponibilità al salvataggio, rapporti di spedizione da leggere e comunità abitata.
- Nessun blocco basato su `awaiting-start` o autorizzazione. Anche con ricerca sospesa o materiali insufficienti le albe ordinarie possono scorrere: è il motore della ricerca a decidere se esista lavoro sperimentale pagato.
- Pulsante disabilitato solo in presenza di un impedimento effettivo, con motivo visibile e collegato da `aria-describedby`. Le guardie vengono ripetute al clic; eventuali errori di salvataggio sono distinti dall'assenza di avanzamento.
- Il handler chiude il pannello, mette in pausa l'automatismo e chiama il ciclo originale di massimo sette tick. Appena compare una decisione o un rapporto il gruppo si ferma e viene mostrata la finestra normale. Le condizioni agricole di arresto alla maturazione rimangono specifiche della famiglia agricola, senza tagliare le albe della famiglia progressiva.

Frammenti coinvolti: `188-metricsengine.jsfrag` (rendering), `189-eventactivationinspectorfix4.jsfrag` (delegazione del clic), `196-mio_civ_save_before_restore.jsfrag` (diagnosi e helper DEV). Nessuna modifica di `tick()`, TechnologyEngine, WorkEngine, EquipmentEngine, condizioni canoniche o probabilità.

## Test realmente eseguiti

`python ModularizzazioneFase5/tools/test_dev_avanzamento_ordinario_ui.py` — PASS:

- Riproduzione completa attraverso UI reale, senza chiamare le funzioni interne di preparazione o avanzamento. Gli evaluate nel percorso browser leggono lo stato; priorità e autorizzazione vengono cambiate con i controlli ordinari.
- Primo clic: **123 → 124**, arresto su «La Prima Voce», popup decisionale visibile e `canSave()` falso per la decisione reale. Nessun progresso sperimentale.
- Decisioni successive risolte con scelte canoniche; nessun salto al bersaglio o override RNG. Lo scheduler offre «Il riparo che cede» all'alba **131**; la scelta favorevole apre soltanto la disponibilità dello studio.
- Assegnata priorità 1 a Costruzione e autorizzato lo studio nel pannello originale. Clic **131 → 132**, contributo pagato reale e incremento sperimentale **0,09836726106941575**; arresto sul successivo evento alimentare, senza conoscenza acquisita.
- Dopo la decisione, clic **132 → 139**: sette albe reali senza interruzione. In questo blocco il progresso sperimentale non cresce ulteriormente: l'autorizzazione non viene confusa con lavoro o risorse disponibili e l'avanzamento non inventa progresso.
- Tutte le probabilità canoniche dei quattro inneschi restano **8%**. Nessun seed o esito probabilistico viene modificato durante l'esecuzione; il seed documentato serve alla riproducibilità.
- Sei casi sintetici isolati verificano la funzione di guardia e il renderer reali: decisione, sequenza decisionale, rapporto, comunità assente, indisponibilità al salvataggio e contesto non supportato. Per ciascuno, pulsante disabilitato e motivo esplicito. Le fasi iniziale e autorizzata, con pannello `action`, restano abilitate. Questi casi sono fixture di contratto, distinti dal percorso browser autentico.
- Nessun errore JavaScript osservato. Traccia in `ModularizzazioneFase5/reports/ricerca03_avanzamento_ui.json`.

Ulteriori PASS locali:

- Dodici scenari UI del preparatore ripari (nove bersagli, quantità manuali e naturale), inclusi i clic del comando «Cerca decisione canonica» ora realmente collegato.
- Sei gruppi RICERCA-03 e 105 confronti LAB-08; integrazione quattro motori (27 asserzioni).
- Build 282 frammenti, strict-release/check, integrità e audit/sintassi di 10 script.
- Test evaporazione: sei gruppi e 200 lotti, contratti lavorativi e catalogo preservati. Il confronto delle funzioni DEV non coinvolte resta integrale; il renderer `developerChainPanel`, deliberatamente modificato qui, è coperto dai nuovi test specifici anziché confrontato byte per byte con la sua versione storica.

Il nuovo test del clic è incluso nella pipeline Fase 5. Esito GitHub Actions del commit pubblicato nella PR e nella consegna finale. Nessuna nuova campagna naturale lunga o certificazione statistica.

## Artefatto e controllo manuale

`ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html

**3,332,306 byte** — SHA-256 `a8912a216fd2943100304e33e06f725a81b89e93693c21b8ff05baa7450d5514`.

Ripetere il percorso standard fino all'alba 123, poi premere «Avanza fino a sette albe ordinarie». Il giorno deve aumentare; una decisione qualsiasi del catalogo interrompe immediatamente il gruppo e va risolta. Una volta aperta la ricerca, autorizzarla in Costruzione e assegnare lavoro: lo stesso comando deve continuare a funzionare senza garantire risultati. Se un impedimento è presente, leggere il motivo accanto al pulsante. Nessun merge in main.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html)
