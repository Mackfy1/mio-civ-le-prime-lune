# Mio Civ — B14B/8A: migrazione cumulativa di tre eventi decisionali

**Data:** 20 ottobre 2026. **Stato:** candidate collaudate ma non promosse.

## Base e candidate

- Base gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_83_Riforme_Scorte_Tutela_B14B7DE_CANDIDATO.html`.
- Base Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_46_Riforme_Scorte_Tutela_B14B7DE_CANDIDATO.html`.
- Nuovo gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_84_Tre_Eventi_Decisionali_B14B8A_CANDIDATO.html`.
- Nuovo Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_47_Tre_Eventi_Decisionali_B14B8A_CANDIDATO.html`.

## Migrazioni attuate

Aggiunti ai JSON `unifiedCatalogData` di entrambi gli HTML tre record `native-presentation`, tutti costruiti dagli esistenti contratti `NativeContracts53.approved`:

1. `sped-isolamento` — tre scelte, owner `expeditionFlow / applyExpeditionEventChoice`.
2. `predatore-campo` — tre scelte, owner `PredatorIncidentEngine.resolve`.
3. `predatore-raccolta` — tre scelte, owner `PredatorIncidentEngine.resolve`.

Il record mantiene soltanto i campi già autorizzati `id, mode, kind, runtime, title, text, choices, variants, activation, resolution` e usa `{{originale}}` per non perdere narrazione e opzioni native. **Nessuna nuova azione JSON eseguibile** e nessun cambiamento agli algoritmi di predazione o di spedizione.

**Correzione di compatibilità:** le tre schede appartengono al registro dei contratti autorizzati e non devono simultaneamente trovarsi nella `baseline` di convalida. I due HTML escludono `NativeContracts53.approved` dal sottoinsieme di record incorporati che costituiscono la baseline, lasciando i tre record autorizzati nella lista `authorized`. In questo modo non sono contati due volte.

## Collaudi

- Workflow: `.github/workflows/collaudo-b14b8a.yml`.
- Suite: `Test/Candidati/COLLAUDO_B14B_8A.cjs`.
- Run finale: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39425640870
- Job: `118637377979`, `success`.
- Log finale verificato: `{"status":"passed","passed":49,"failed":0,"errors":0}`.
- I 48 test cumulativi preesistenti sono superati; il nuovo test verifica contratti nativi esatti, tre ID visibili nel catalogo validato, assenza di effetti collaterali al caricamento, apertura dell'editor per ciascun evento, esportazione dell'Atlante senza duplicati.
- Le precedenti esecuzioni fallite avevano due cause distinte: duplicazione fra baseline e autorizzazioni (errore nel catalogo), quindi conteggio del test audit basato sulla baseline vecchia anziché sul catalogo effettivamente validato. Entrambe corrette prima dell'esecuzione verde.

## Stato audit storico

- Tutti i 43 ID restano presenti negli HTML e nel registro `NativeSlotRegistry`.
- Ora 20 schede `native-presentation` nel catalogo corrente di gioco/Atlante, 23 ID senza record autonomo incorporato.
- Questi 20 record NON dichiarano 20 eventi meccanicamente configurabili: molti sono solo presentazionali.

## Limiti e prossimi passi

- È collaudata apertura editor, esportazione e corretto contratto dei tre eventi; non è stata simulata in questo lotto ogni possibile risoluzione del predatore o dell'isolamento in spedizione.
- La matrice storica 43 ID pubblicata nel ciclo precedente documenta la coppia **v1.62.83/v5.46** (17/26). Non modificarne retroattivamente le conclusioni: questa è la fotografia **v1.62.84/v5.47** (20/23).
- Proseguire con altre famiglie con contratti verificati; evitare lo sblocco massivo senza verifiche.
- `MANIFEST.json`, versioni ufficiali e `Documentazione/STATO_PROGETTO.md` invariati. Nessuna promozione.
