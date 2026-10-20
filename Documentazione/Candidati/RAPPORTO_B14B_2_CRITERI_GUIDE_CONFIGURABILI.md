# Mio Civ — Blocco 14B/2: effetti culturali dei criteri di guida

Data 20 ottobre 2026. Chromium GitHub Actions #39407678609: 23 PASS, 0 FAIL, 0 errori.
Run: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39407678609

## Candidate
- Gioco/Candidati/MioCiv_LePrimeLune_v1_62_69_Criteri_Guide_B14B_CANDIDATO.html
- Atlante/Candidati/MioCiv_Atlante_v5_35_Criteri_Guide_B14B_CANDIDATO.html

## Modifiche
Il record nativo `prima-voce` può includere in `foundation` una mappa facoltativa `criteria` raggruppata per istituzione e ID scelta, con `deltas` sugli assi culturali consentiti e `learningFactor` fra 1 e 1.05. La validazione condivisa controlla struttura, gruppi di istituzione, assi di filosofia e intervalli. L'editor propone i campi numerici per criteri selezionati di capo, consiglio e assemblea. Le guide temporanee e altri criteri non hanno ancora copertura completa dell'interfaccia.

SocialEngine.adoptInstitutionSelection continua a possedere l'unica risoluzione della scelta; utilizza i delta del catalogo ove presenti, salva la scelta formativa, aggiorna memoria e cronaca, impedisce l'applicazione ripetuta della stessa scelta. In assenza di configurazione conserva i valori originali.

## Prova Chromium
Modifica via editor `chief / forza / force` da -1 a -2, esportazione JSON, import nel gioco, fondazione del capo e selezione del criterio. Riscontro: force da 0 a -2, ripetizione della selezione lascia force a -2. La suite completa ha restituito 23 PASS.

## Limiti
Non tutte le scelte storiche e i loro parametri sono ancora esposti in interfaccia. In questa candidata il validatore controlla i gruppi e gli assi ma non verifica ancora che ciascun ID di criterio appartenga al gruppo effettivo: va irrobustito prima di ampliare il sistema. I campi UI nuovi al momento inseriscono la sola coppia asse/valore del criterio selezionato e possono quindi richiedere un editor più articolato per gli effetti multipli. L'influenza culturale viene applicata dal motore originale, ma la preview descrittiva `institutionSelectionEvent` mostra ancora i valori statici dell'opzione iniziale: è da allineare. Retrocompatibilità storica differita per richiesta dell'utente.

Non modificate versioni ufficiali o MANIFEST.json. Candidate non promosse.
