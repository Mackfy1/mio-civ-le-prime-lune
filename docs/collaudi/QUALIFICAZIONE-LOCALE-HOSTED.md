# Qualificazione unificata locale / hosted

Registro operativo: [QUALIFICAZIONE-LOCALE-HOSTED.json](QUALIFICAZIONE-LOCALE-HOSTED.json).
Ratifica: P05.3 FIX-03, 14 dicembre 2026. Non attiva il selettore e non modifica CI-OPT-01.

Prima di una pubblicazione, registrare ogni invocazione canonica con comando e cwd
originali, perimetro, veri artefatti/baseline, dipendenze, candidato, ricevuta/hash,
ambiente, esito e motivazione del riuso. Verificare anche i gate esclusivamente
hosted. La presenza in L4 non dimostra l'equivalenza con una cumulativa diversa.

Ammettere il riuso solo con identità verificata degli input e della chiusura
pertinente, preservando il perimetro e l'ambiente della ricevuta originale.
Distinguere nuove esecuzioni locali, riusi locali e riusi hosted; un riuso hosted
non è una nuova esecuzione locale. Dipendenze o contesti ignoti restano mancanti:
nessuna esclusione automatica, generalizzazione delle proiezioni o deroga ai gate.
Conservare riferimenti e hash delle evidenze esterne invece di duplicare archivi.

FIX-03: 17 nuove esecuzioni nei 49 ingressi, 9 riusi locali e 23 riusi hosted
con dipendenze immutate. Il contratto narrativo invalidato è qualificato a parte.
Le 49 righe hanno evidenze individuali ammissibili; **nessun nuovo workflow 49/49
è stato eseguito**. Rimangono da autorizzare il preflight remoto e la cumulativa
conclusiva. Gli ingressi P02 fissati a due vecchi HTML conservano quel perimetro;
non costituiscono un replay del runtime corrente.

Le proiezioni dello schema Avvisi sono permesse soltanto negli otto consumer
esplicitamente associati ai veri hash legacy e al compilato corrente. Prima
verificare le fonti canoniche, l'intera sequenza di metadati e la coerenza live/raw;
solo poi isolare il membro top-level nelle copie di confronto. Nessuna proiezione
per confronti same-version, purezza, rollback/retry, reload, RNG o storage nativo.
