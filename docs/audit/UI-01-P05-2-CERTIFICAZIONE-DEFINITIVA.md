# P05.2 — Certificazione definitiva e chiusura FINAL ACCEPTANCE-01

Consolidamento documentale del 13 dicembre 2026, su ratifica esplicita del giocatore. P05.2 è definitivamente chiusa nel perimetro dimostrato e con le riserve conservate. Non è una promozione della release su main.

## Identità certificata

- Commit eseguibile: `acb2f417fbcc3b0145571dd6bf28fdc1657211ec`.
- Tree: `a46a062ea6cf951817dfcc01ad047d3bb879cc14`.
- HTML: `ModularizzazioneFase5/dist/MioCiv_UI01_P05_2_D_HOSTED_ALIGN_02_CANDIDATO.html`.
- Dimensione: **4.027.074 byte**; SHA-256: `672322928e7ee0b361ac6fc336f59f676ccf7c3275d0085360d6f3230ba5ab51`.
- 286 frammenti, 99 eventi, 71 tecnologie. Il commit di questo consolidamento è esclusivamente documentale e non sostituisce l'identità eseguibile.

## Evidenze acquisite, senza nuove esecuzioni

| Perimetro | Esito acquisito |
|---|---|
| Verifica indipendente | 48 evidenze e identità binaria acquisite dal giocatore |
| Recovery | 10/10 asserzioni positive; 56 precedenti preservate senza ripetizione |
| L4 canonica nuova | 39/39 PASS, 722,888 s netti |
| Audit dinamico | 44/44 PASS; nessun finding/pageError |
| Audit complementare | 106/106 PASS: 74 locali + 32 hosted (8 Pausa, 24 Router) |
| Cumulativa canonica | 49/49 PASS, [run 49046496580](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/49046496580), attempt 1 |
| Pubblicazione autorizzata | Unico fast-forward sul candidato; main invariato |

Archivio conclusivo originale: `MioCiv-UI01-P05-2-D-FINAL-ACCEPTANCE-01-RESUME-CONCLUSIVO-EVIDENZE.zip`, 2.872.163 byte, SHA-256 `9412e3d673591034dea68fab0bffb4592579d8c1c65fe5ac2a557bbc1a1aef08`, conservato in `C:\Users\Mackfy\AppData\Local\MioCiv-CI-OPT01\evidence`. Comprende rapporto, ricevute, log, matrice P052-01–10, contabilità e HANDOVER LITE. Si referenzia, senza duplicarlo o riscriverlo: la proposta di certificazione contenuta nel rapporto storico è ora ratificata dal giocatore.

Il protocollo originale resta immutato: SHA-256 `bfcb399b39634b800b2c94c6665e3841beaf24822027b4628361e678c33cd2df`. POL01–08 sono integrazione permanente: contabilità locale storica preservata, nessun tetto cumulativo locale bloccante; timeout e STOP su FAIL effettivi invariati. Hosted contabilizzato: **697/1.735 s** (235 storici + 462 nuovi), non autorizzazione a consumare il residuo.

## Riserve preservate

- P052-09: confronto phase-matched A/C con tre albe per cella e contesa IndexedDB controllata; non prova universale delle prestazioni ordinarie. I 900 campioni UI conservano la riserva sul punto `domEnd`/microtask: 709 zeri non significano CPU nulla.
- Salvataggio avanzato autentico assente; nessuna memoria retroattiva inventata. Limiti F01/F04/F06/F10 e movimento B3 oltre alba 360 restano quelli accettati; B3 non riaperta.
- Rapporto ausiliario `audit_dipendenze.json` con suffisso letterale backslash-n conservato integralmente: prevalgono exit code e ricevute canoniche, nessuna normalizzazione delle evidenze.
- Mismatch storico delle impronte `test_evaporazione_sale` nel registro/policy resta segnalato; fallback full conservativo, nessuna attivazione adattiva.
- FAIL infrastrutturale RUNNER_TEMP e FAIL hosted `48847808510`/`48865793172` preservati, non convertiti retroattivamente in PASS. Il launcher esterno è stato corretto senza cambiare il runner per riusare artificiosamente ricevute.
- F6/H01 infrastrutturale resta sospesa/aperta; CI-OPT-01 e `shadow_only` preservati. La cumulativa finale non costituisce riapertura di H01.
- Le diciture storiche pendenti nei manifest non vengono riscritte: si preserva l'identità dell'artefatto congelato. Nessuna promozione main, P05.4–6 o Fase 6.

## Prosecuzione

Autorizzata soltanto la [ricognizione P05.3-A e proposta attuativa](UI-01-P05-3-A-RICOGNIZIONE-E-PIANO.md). Nessun nuovo test, build o workflow per questo consolidamento. Le precedenti certificazioni non invalidate restano valide nei rispettivi perimetri.
