# Mio Civ — B14B/3: famiglia criteri di guida completata

Data 20 ottobre 2026. **GitHub Actions #39408337398 SUCCESS: 24 PASS, 0 FAIL, 0 errori.**
https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39408337398

## Candidate
- Gioco/Candidati/MioCiv_LePrimeLune_v1_62_70_Criteri_Completi_B14B_CANDIDATO.html
- Atlante/Candidati/MioCiv_Atlante_v5_36_Criteri_Completi_B14B_CANDIDATO.html

## Modifiche effettive
- Editor della scheda nativa **prima-voce**: 16 criteri delle quattro forme istituzionali, con controllo per i cinque assi culturali e fattore di apprendimento. Default derivati dall'implementazione reale di SOCIAL_LEADERSHIP_CRITERIA, inclusa `guides.rotazione` che modifica due assi.
- L'editor mantiene i valori personalizzati degli altri assi quando si cambia un solo campo e conserva il valore predefinito degli altri criteri finché non vengono modificati.
- Validazione condivisa Gioco/Atlante: le chiavi dei criteri devono appartenere al gruppo istituzionale corretto. I delta restano interi da -3 a +3, learningFactor tra 1 e 1.05. Nessuna chiave arbitraria dello stato.
- L'anteprima nativa `institutionSelectionEvent` usa adesso i delta e il fattore di apprendimento configurati; `adoptInstitutionSelection` resta l'unico responsabile dell'applicazione e impedisce la seconda scelta.

## Test aggiunto e superato
Playwright modifica `guides.rotazione.authority=2`, `guides.rotazione.tradition=-2`, `guides.esperienza.learningFactor=1.04` dall'editor. Esporta il JSON, installa il catalogo nel Gioco; verifica anteprima personalizzata, effetto sullo stato persistente, mancato doppio conteggio e rifiuto di un ID di criterio inventato. Suite totale 24 PASS.

## Limiti
Famiglia dei **16 criteri di riconoscimento delle guide** coperta, ma non significa che tutte le altre proprietà degli eventi sociali storici siano configurabili. Le precondizioni temporali degli eventi formativi, la fondazione di consuetudini, le credenze e i diritti alimentari sono altri blocchi. La UI utilizza molti campi numerici, da valutare successivamente in termini di ergonomia. Non è stata promossa alcuna candidata; ufficiali, salvataggi e MANIFEST.json invariati. Retrocompatibilità con archivi storici non prioritaria per indicazione dell'utente.
