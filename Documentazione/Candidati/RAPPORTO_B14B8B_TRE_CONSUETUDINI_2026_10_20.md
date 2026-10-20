# Mio Civ — B14B/8B · Tre consuetudini sociali nel catalogo candidato

**20 ottobre 2026. Stato: candidate collaudate, non promosse.**

## File prodotti
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_85_Tre_Consuetudini_B14B8B_CANDIDATO.html`
- `Atlante/Candidati/MioCiv_Atlante_v5_48_Tre_Consuetudini_B14B8B_CANDIDATO.html`
- `Test/Candidati/COLLAUDO_B14B_8B.cjs`
- `.github/workflows/collaudo-b14b8b.yml`

## Tre collegamenti nativi
1. `memoria-scorte` — runtime `stock-first-memory`, 4 scelte.
2. `oltre-visibile` — runtime `beyond-visible`, 4 scelte.
3. `primo-boccone` — runtime `food-rights`, 4 scelte.

Le identità, il numero di scelte e gli ID delle scelte provengono dal registro `NativeSlotRegistry` esistente. I tre record sono `native-presentation` con campi esatti, nessuna operazione JSON arbitraria e nessuna modifica alle implementazioni native dei calcoli sociali o alimentari. Il loro contratto di attivazione è dichiarativo con `SocialEngine` quale proprietario; la scelta effettiva resta governata dal flusso nativo delle decisioni e non viene risolta dalla registrazione del record.

I contratti vengono aggiunti all'elenco `NativeContracts53.approved` e le schede al catalogo incorporato sia nel gioco sia nell'Atlante, riutilizzando il filtro che evita la duplicazione baseline/contratti introdotto in B14B/8A.

## Collaudo Chromium
- Run finale sul commit del workflow corretto: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39426989488
- Job `118641928736`: `completed/success`.
- Log verificato: `{"status":"passed","passed":50,"failed":0,"errors":0}`.
- Secondo run positivo: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39426950590 — `50 PASS`.
- La suite cumulativa include 49 prove precedenti; la nuova verifica controlla presenza e identità esatta dei tre contratti, quattro scelte native per evento, rifiuto ID non autorizzati, apertura editor Atlante, esportazione senza duplicati e installazione del pacchetto nel gioco.

## Bilancio inventario
- Inventario storico: 43 ID; tutti continuano a essere presenti nel registro.
- Copertura mediante schede `native-presentation` pubblicate: **23/43**.
- ID ancora gestiti tramite slot/producer ma senza scheda incorporata: **20/43**.
- La copertura editoriale NON dimostra configurazione delle conseguenze meccaniche. Questo lotto è presentazionale, non una migrazione di proprietà economiche o sociali.

## Limitazioni e vincoli
- Non sono stati eseguiti scenari completi per tutte le ramificazioni narrative delle tre decisioni; l'installazione del pacchetto e i contratti esatti non sostituiscono queste prove.
- Gli ID dei parametri `activation.engine` e `resolution.engine` sono metadati vincolati al contratto; il vero dispatch avviene sempre tramite `SocialEngine` / flusso nativo già esistente.
- Non modificare gli HTML ufficiali, `STATO_PROGETTO.md` o `MANIFEST.json` senza approvazione. Nessuna promozione effettuata.
- Prossimo lotto consigliato: altri eventi sociali decisionali rimasti a slot, previa verifica dettagliata del dispatch e delle conseguenze native; ampliare prove di replay e persistenza quando l'effetto delle scelte è significativo.
