# MIO CIV — BLOCCO 10 — Estrazione, artigianato e infrastrutture
**19 ottobre 2026 — CANDIDATI NON APPROVATI**

## Sorgenti verificate
- Gioco base `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html`, blob `2e823d2c59ed850e839419030dfa14a674274fa0`.
- Atlante base `Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html`, blob `be11fab154dccc8e227442fadc2ecda45f2b51f3`.
- Gioco nuovo `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_35_Artigianato_Infrastrutture_CANDIDATO.html`, blob `c329453c349cf83c269307fcdd4c7abbbab587f1`.
- Atlante nuovo `Atlante/Candidati/MioCiv_Atlante_v5_25_Artigianato_Infrastrutture_CANDIDATO.html`, blob `72e6aef714eb1ef2507f8e5dc6c369b8d106ab68`.
- Consultati: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json` e rapporto del collaudo Blocchi 8–9.
- Gli ufficiali (Gioco v1.61 e Atlante v3.1), lo stato ufficiale e il manifest NON sono stati modificati.

## Ricognizione
- `CivEngine.workRegion()` conserva in `r.civ.last` il resoconto dell'alba già elaborata: `workPlan.planned`, `extracted`, `toolProduction`, `construction`, `lastAlba`.
- `EquipmentEngine` usa e modifica `r.civ.tools` e `r.civ.infrastructure`: letti soltanto i campi persistenti. Nessuna chiamata a `EquipmentEngine.ensure`, `craft`, `WorkEngine.plan` o motori di produzione è stata aggiunta.
- Nessuna nuova risorsa, infrastruttura, capacità produttiva o formula è stata introdotta.

## Nuovo contratto a sola lettura
Aggiunti 9 parametri regionali `state.check`:
- `regione.lavoro_estrazione`: assegnazioni a estrazione registrate nell'alba corrente.
- `regione.lavoro_artigianato`: assegnazioni ad artigianato registrate nell'alba corrente.
- `regione.materiali_estratti_alba`: `last.extracted`.
- `regione.strumenti_prodotti_alba`: `last.toolProduction`.
- `regione.costruzione_alba`: `last.construction`.
- `regione.strumenti_raccolta`: `civ.tools.raccolta` (persistente).
- `regione.strumenti_pesca`: `civ.tools.pesca` (persistente).
- `regione.infrastruttura_abitazioni`: `civ.infrastructure.abitazioni` (persistente).
- `regione.infrastruttura_stoccaggio`: `civ.infrastructure.stoccaggio` (persistente).
Le letture richiedono `known>=2`, valore numerico finito non negativo e regione abitata nella selezione del bridge. Per i cinque indicatori dell'alba è obbligatorio `last.lastAlba===S.day` (sequenza `tick` confermata nel collaudo precedente). Se il campo manca non si usa uno zero inventato: il confronto non passa.

## Modifiche
- Gioco: `EventAdapter.readParam`, whitelist `regionalParams`, `paramTypes`, `UnifiedConditionBridge511.specs`, titolo HTML.
- Atlante: `UnifiedConditionBridge511.specs`; cambio chiave di persistenza `miociv-atlante-catalogo-v525` con fallback alla `v524` e precedenti; titoli HTML.
- Editor guidato preesistente usa automaticamente le nuove specifiche e il gruppo **Artigianato e infrastrutture**; schema JSON `miociv-unified-events/3.4` invariato.
- Flow chart storico, pan e zoom, registro, archivi, salvataggi Gioco e motori economici non modificati.

## Test eseguiti
- Parsing V8 di 4 blocchi script del Gioco e 9 dell'Atlante, distinguendo JSON incorporati e JavaScript: **13/13 PASS**.
- Specifiche del bridge identiche nei due HTML: **93 parametri**, **PASS**.
- Test di lettura isolata: lavoratori estrazione=3, materiali estratti=7, attrezzi pesca=0, infrastruttura abitazioni=4, report alba precedente non utilizzato, regione conosciuta insufficientemente non utilizzata, oggetto letto non mutato: **7/7 PASS**.
- Candidate pubblicate e blob riletti da GitHub.

## Test mancanti e rischi
- NON eseguiti: browser reale, navigazione flow chart, test interattivi di import/export JSON, prova evento con scelta e conseguenza, salvataggio/ricarica, transazioni multitab, avanzamento reale delle albe, regressione integrale.
- `toolProduction` e `construction` sono valori di report, non necessariamente conteggi interi di unità infrastrutturali finite. Mantenere la semantica originale.
- I valori tecnici non dimostrano da soli consapevolezza narrativa dettagliata: conoscenza regionale 2 è una soglia minima, non un'indagine dedicata.
- La precedente mancata verifica end-to-end dei Blocchi 8–9 rimane aperta; non promuovere questa candidata in assenza di prove browser.

## Compatibilità e rollback
Restano intatti `WorldGen`, `RegionEngine`, `FaunaEngine`, `RaccoltaEngine`, `AgricultureEngine`, `FishingEngine`, `EquipmentEngine`, `WorkEngine`, `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `SocialEngine`, `EventSchedule59`, `NativeSlots`, `NativeNarratives`, flow chart, 43 schede storiche e corsia separata degli eventi nuovi.
Per rollback utilizzare Gioco v1.62.34 e Atlante v5.24; esportare prima l'archivio dell'Atlante v5.25, perché la v5.24 non legge automaticamente la chiave `v525`.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_24_Lavoro_Produzione_CANDIDATO.html)
- [MioCiv_Atlante_v5_25_Artigianato_Infrastrutture_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_25_Artigianato_Infrastrutture_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_34_Collaudo_Alba_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_35_Artigianato_Infrastrutture_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_35_Artigianato_Infrastrutture_CANDIDATO.html)
