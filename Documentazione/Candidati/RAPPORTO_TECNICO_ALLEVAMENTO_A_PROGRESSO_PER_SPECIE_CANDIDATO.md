# Mio Civ — Allevamento A: registro domesticazione per specie
20 ottobre 2026 — **CANDIDATO NON APPROVATO**

## Basi e hash
- Gioco v1.62.39, blob `b790f868bccd9b252e00d75be0a2574d31ac0919`.
- Gioco v1.62.40, blob `25728398621e2f53513dc04333702ba319c74e04`: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_40_Progressione_Specie_CANDIDATO.html`.
- Atlante v5.28 invariato. Gioco v1.61 e Atlante v3.1 ufficiali invariati.

## Funzioni introdotte e modifiche
- Nuovo `DomesticationProgressA`: `initial`, `normalize`, `get`, `stage`.
- `baseState`: inizializza `domestication` con 23 specie tutte bloccate e progresso zero.
- `normalizeSave`: migrazione del nuovo registro dopo `SpeciesExperience.normalize`.
- Non modificati `LivestockEngine`, `SpeciesExperience`, `FaunaEngine`, `BreedingDiscovery`, `EventAdapter`, `FoodDistributionEngine`, `WorkCohorts`, `NutritionCohorts` o Atlante.
- Cinque soglie originali del simulatore: selvatica 0, gestita 10, contenuta 30, allevata 50, domestica 80.
- Valore `addomesticabilita` del modello fauna invariato: nessun nuovo coefficiente biologico.
- Registro memorizza sblocco, progress, route, completedRoutes, controlledGenerations; non applica ancora effetti né incremento giornaliero.
- Migrazione conserva permesso di accesso (`unlocked`) per le specie con mandrie storiche, anche se la progressione storica resta zero e non viene inventata retroattivamente.

## Test effettuati
- Parsing di 3 script JSON e 1 JavaScript: 4/4 PASS.
- Metodo di normalizzazione isolato: 23 specie, zero di default, mandria legacy Capra preservata nello stato di sblocco; altra specie Cavallo non sbloccata: PASS.
- Verifica soglie 0/10/30/50/80: PASS.
- Idempotenza normalizzazione: PASS.
- Pubblicazione GitHub del file HTML completo: PASS.

## Limitazioni e rischi
Nessuna prova browser, niente click UI o test ciclo alba / salvataggio effettivo / vecchi file reali. La nuova struttura viene migrata quando `normalizeSave` è invocata, non c'è ancora un'interfaccia per visualizzarla né un sistema di eventi che assegni la prima competenza. Per i legacy con animali posseduti lo sblocco è preservato, ma non è inventata una domesticazione raggiunta. Il calcolo produttivo resta quello precedente, quindi il nuovo progresso non modifica ancora il funzionamento delle mandrie. Nessun test end-to-end con Atlante. Non dichiarare il Blocco allevamento completato.

## Rollback
Ripristinare Gioco v1.62.39. Il campo aggiuntivo `domestication` non viene interpretato dalla versione precedente. Esportare sempre una copia del salvataggio prima di usare una candidata.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_40_Progressione_Specie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_40_Progressione_Specie_CANDIDATO.html)
