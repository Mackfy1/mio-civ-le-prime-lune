# Mio Civ — Blocco 14B/8D — Integrazione dei 16 eventi storici residui

**Data:** 20 ottobre 2026. **Stato:** nuove candidate pubblicate, collaudo Chromium cumulativo superato; non promosse.

## Basi e nuovi file
- Base Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_86_Quattro_Decisioni_B14B8C_CANDIDATO.html`.
- Base Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_49_Quattro_Decisioni_B14B8C_CANDIDATO.html`.
- Nuovo Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_87_Sedici_Eventi_B14B8D_CANDIDATO.html`.
- Nuovo Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_50_Sedici_Eventi_B14B8D_CANDIDATO.html`.
- Suite: `Test/Candidati/COLLAUDO_B14B_8D.cjs`, workflow `.github/workflows/collaudo-b14b8d.yml`.

## Modifiche
Sono state incorporate nei dati JSON `unifiedCatalogData` e nella whitelist `NativeContracts53.approved` le **16** schede che mancavano all'inventario storico, portando la copertura teorica a **43/43**. Un solo evento contiene scelte: `campo-abbandonato` (2); le altre 15 sono slot narrativi a 0 scelte.

ID integrati: `campo-abbandonato`, `origine-esploratori`, `origine-mandrie`, `origine-nuove-terre`, `origine-oltre-orizzonte`, `tutorial-lavoro`, `condizioni-avverse`, `tracce-nel-territorio`, `materiali-superficiali-osservati`, `resoconto-spedizione`, `la-fame-si-avvicina`, `il-cambio-di-stagione`, `situazioni-correnti-v1-41`, `arrivi-ritorni-trasferimenti`, `prede-non-trovate`, `prede-tornate`.

I campi di attivazione e risoluzione sono descrittivi e **non eseguono** motori. Le scelte e i runtime sono copiati dal registro stabile esistente; nessun nuovo produttore di eventi o effetto duplicato è stato introdotto.

## Verifiche e limiti
La suite accumula le 52 prove pregresse e una verifica per presenza, identità delle scelte e unicità delle 43 schede; il workflow viene eseguito su GitHub Actions in Chromium. L'effettivo risultato va annotato dopo lettura dei log. La sola copertura del catalogo non certifica che ogni testo venga intercettato o che le conseguenze meccaniche siano configurabili: i motori nativi conservano il controllo. Necessarie prove runtime su segnali e cronache.

**Compatibilità:** invariati ufficiali, `MANIFEST.json`, `STATO_PROGETTO.md`, schema JSON esterno, salvataggi e motori reali. **Rollback:** candidate B14B/8C v1.62.86/v5.49.

## Collaudo finale verificato
- Run GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39430515425
- Job Chromium `118654048675`: `completed/success`.
- Log letto: `{"status":"passed","passed":53,"failed":0,"errors":0}`.
- La nuova verifica 43/43 passa: nessuna scheda mancante, nessuna duplicazione e numeri di scelte nativi invariati.
- Resta necessario un collaudo dei singoli produttori runtime e dei salvataggi storici; il conteggio PASS non documenta queste prove.
