# Mio Civ — Blocco 13: audit delle conseguenze già operative
Data: 20 ottobre 2026. Stato: analisi verificata dalla sorgente, **non implementazione approvata**.

## Base esatta
Gioco `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_64_Capacita_Coorti_CANDIDATO.html` (blob `620fa9cf98847bca4a56bb4c120074a32e2328c2`).
Atlante `Atlante/Candidati/MioCiv_Atlante_v5_30_Eventi_Vie_Coerenti_CANDIDATO.html` (blob `f26efdeffe25c41a400233e99b3caa7baf13a7f6`).
Versioni ufficiali e MANIFEST non modificati.

## Risultato principale
La mappatura della v5.10 è *storica*: non è corretto riproporre indiscriminatamente le stesse famiglie di conseguenze come mancanti.

Dal codice reale `UnifiedCatalogRules44.clean` e `EventLab.commit` risultano già gestiti:
- `morale.delta`, `chronicle.add`;
- `stock.food/wood/material/medicinal.delta` tramite `ResourceEventDelta57`;
- `population.delta` tramite `DemographicEventDelta58`;
- `social.morale`, `social.philosophy`, `social.remember`, `stock.policy.unlock`, `stock.policy.apply`, `food.rights.apply` tramite `UnifiedSocialContract512` e `UnifiedSocialEffects512`;
- conseguenze sanitarie tramite `UnifiedHealthContract513` / `UnifiedHealthEffects513`;
- `work.access.set`, `work.priority.set` tramite `UnifiedWorkContract514` / `UnifiedWorkEffects514`;
- conseguenze faunistiche tramite `UnifiedFaunaContract515` / `UnifiedFaunaEffects515`;
- `breeding.unlock` attraverso `EventSpeciesContract529` e il ramo di `EventLab.commit`, con filtro di specie e vincolo alla via biologica coerente.

Questa è **presenza verificata del codice**, non certificazione end-to-end di tutti gli effetti in ogni combinazione.

## Prima lacuna concreta individuata
La conoscenza condivisa di specie (`S.speciesExperience.knowledge[name]`) è gestita da `SpeciesExperience.raise(name,'knowledge',amount)` con progressione attenuata e limite 100. Non è attualmente presente, fra le azioni del catalogo unificato, un'operazione che traduca un incontro dichiarativo in un piccolo progresso di conoscenza tramite questo motore.

**Proposta incremento 13A:** azione tipizzata `species.knowledge.gain`, ammessa **solo** per evento con condizione `species.match`, quindi agisce esclusivamente sulla specie già selezionata dal motore. Importo numerico limitato e validato; rifiuto prima della mutazione se specie non identificata/idonea; in risoluzione, invocare `SpeciesExperience.raise` solo su stato provvisorio, ripristinando il puntatore `S` in `finally`. Nessuna cattura, abilità allevamento, sblocco o specie inventata.

La validazione deve essere coerente in Gioco e Atlante e lo schema/migrazione deve essere progettato prima della pubblicazione. I test devono includere: incremento reale attenuato, limite massimo, input malevoli, selezione corretta fra più specie, rifiuto specie non idonea, atomicità di altre azioni della stessa scelta, replay duplicato, salvataggio e ricarica, vecchi cataloghi, prove Chromium.

## Ulteriori lacune da mappare e trattare distintamente
- Apprendimento/conoscenze del territorio: usare handler esistenti, non simulare esplorazioni dal JSON.
- Pratica delle abilità: rispettare i coefficienti reali di `SkillsEngine`; non aggiungere `skills += n` come scorciatoia.
- Tentativo volontario di avvicinamento: non confondere `breeding.unlock` (sblocco via) con la procedura di `DirectBreedingAttempt557` che richiede lavoro di un'alba e materiali verificati.
- Effetti differiti, catene e correlazioni fra eventi: rinviare al blocco 14, con registro e idempotenza autonomi.

## Vincoli
- Non duplicare `EventAdapter` e `EventLab`; preservare il singolo owner dell'azione.
- Nessun `eval` o JS da JSON.
- `NativeSlots`, vecchi JSON, coorti e nutrizione restano intatti.
- Non promuovere un catalogo che non è stato provato end-to-end.

## Stato 13
**Audit completato, implementazione 13A da sviluppare e collaudare.** Non esiste ancora una candidata Blocco 13 di Gioco o Atlante.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_30_Eventi_Vie_Coerenti_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_30_Eventi_Vie_Coerenti_CANDIDATO.html)
