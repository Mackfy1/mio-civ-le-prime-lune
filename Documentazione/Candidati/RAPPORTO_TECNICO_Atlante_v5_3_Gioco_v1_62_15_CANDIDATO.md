# MIO CIV — Rapporto tecnico candidato Atlante v5.3 / Gioco v1.62.15

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune` — ramo `main`. **Obiettivo:** primo incremento dell'architettura dei contratti nativi preautorizzati con editor intuitivo per tipologia. **STATO: SOLO CANDIDATO, NON APPROVATO MANUALMENTE.**

## 1. Baseline e precauzione sui test

Base esatta usata: Atlante v5.2, blob `a9e3957a6f1ec1637b4500d618de1a35fdd25b5e`; Gioco v1.62.14, blob `e8e46734cc3c8240ed607f552557e80da2e59a8b`; Catalogo v5.2, blob `502396f9b14b87a1691eb17a7b47ba85ba2471f7`.

**IMPORTANTE:** i sei test manuali della coppia **v5.2/v1.62.14 NON risultano confermati dall'utente**. L'ultima coppia confermata manualmente è **Atlante v5.1 / Gioco v1.62.13**, registrata nel rapporto v5.1, commit `839a217db3a630b1be16476dd010e15a14f52c26`. Pertanto questa candidata architetturale eredita le verifiche ancora pendenti della v5.2; non interpretare la nuova pubblicazione come approvazione o regressione completa.

Letti `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, rapporto v5.2, registri nativi reali del Gioco e dell'Atlante. I 43 slot dei due registri risultano identici nelle sorgenti verificate.

## 2. Nuovi artefatti completi

| File | Percorso | Git blob SHA |
|---|---|---|
| Atlante v5.3 | `Atlante/Candidati/MioCiv_Atlante_v5_3_Contratti_Nativi_CANDIDATO.html` | `80244957a80f1b5446b29e15e83bbd6de914fc98` |
| Gioco v1.62.15 | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_15_Contratti_Nativi_Atlante_v5_3_CANDIDATO.html` | `d549aa8618bc95b702e233694adc1cc22bb08530` |
| Catalogo canonico v5.3 | `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_3_CONTRATTI_NATIVI_CANDIDATO.json` | `8533407004195e2c4190c4126f3cb9e122482d73` |
| Esempio d'importazione a tre nuovi contratti | `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_3_TRE_CONTRATTI_NATIVE_CANDIDATO.json` | `fbced69d8843457f569ed169df5f0cb67e673fea` |
| Proposta architetturale | `Documentazione/Candidati/ARCHITETTURA_ATLANTE_DICHIARATIVO_v0_1_CANDIDATO.md` | Leggere file GitHub |

**Schema:** `miociv-unified-events/2.0`; il catalogo predefinito v5.3 mantiene **15 definizioni native + 1 `registry`**. L'esempio abilitato contiene **18 native + 1 `registry`**. Il numero di 43 slot originari resta un inventario, non 43 trigger creati dal catalogo.

## 3. Modifiche introdotte

### Registro `NativeContracts53`

Nei due HTML compare un registro **locale, preautorizzato nel programma**, con definizioni verificabili per tre ID già presenti nei registri storici:

- `sped-isolamento`: `kind:'expedition'`, `runtime:'isolamento'`, tre scelte stabili; attivazione nativa `expeditionFlow`, risoluzione nativa `applyExpeditionEventChoice`.
- `predatore-campo`: `kind:'predator'`, `runtime:'campo'`, tre scelte stabili; `PredatorIncidentEngine` e `PredatorIncidentEngine.resolve`.
- `predatore-raccolta`: `kind:'predator'`, `runtime:'raccolta'`, tre scelte stabili; stesso owner nativo.

I contratti generati hanno `title`, `text`, `label`, `description` tutti pari a `{{originale}}` e `variants:[]`. Il JSON non contiene `actions` native, non può creare nuovi owner, RNG, condizioni di comparsa, o chiavi di evento nativo arbitrarie. **Non sono state migrate conseguenze meccaniche**.

### Validatore e compatibilità

`UnifiedCatalogRules44.clean(raw,reference,restricted,authorized=[])` ora unisce, **solo a fini di convalida**, la baseline precedente (15 contratti) con la whitelist locale di tre contratti aggiuntivi. I controlli precedenti su owner, kind, runtime, id e ordine delle scelte restano; l'assenza dei nuovi binding non ne causa l'aggiunta automatica. Eliminato il vincolo numerico rigido `reference.length!==15`, conservando limiti e unicità sul set autorizzato. La stessa funzione è presente sia nel Gioco sia nell'Atlante.

Quindi si possono aggiungere dall'Atlante questi tre eventi, uno o più a scelta, **senza rigenerare ulteriormente l'HTML del Gioco v1.62.15**. Questo non significa che qualunque evento immaginabile sia già interpretato: nuove famiglie di condizioni, operazioni o proprietari devono prima essere sviluppate e autorizzate in versione dedicata.

### Interfaccia

Aggiunti selettore **«Evento nativo»** e pulsante **«Collega nativo»** al Catalogo Unificato. La colonna degli eventi è raggruppata per decisioni sociali, predatori, spedizioni, segnali, cronache ed eventi programmabili. Per nativi: distinzione esplicita tra testi editabili ed effetti non editabili, con suggerimento di preservare `{{originale}}`. Le tipologie di evento futuro e i modelli specifici sono pianificati nel documento architetturale, non dichiarati tutti implementati oggi.

## 4. Meccaniche NON cambiate

Nessuna modifica intenzionale a `EXP_EVENTS`, `triggerExpeditionEvent`, `expeditionEventPresentation`, `applyExpeditionEventChoice`, `PredatorIncidentEngine`, `SocialEngine`, `UnifiedEventDispatcher`, `NativeSlots`, `NativeNarratives`, `FoodDistributionEngine`, `NutritionCohorts`, `WorkCustom`, `WorkCohorts`, demografia, risorse, salvataggi, struttura dei ledger o origine degli eventi. I campi personali nel browser restano distinti dall'HTML e dai file JSON del repository.

## 5. Test tecnici REALMENTE eseguiti

| Controllo | Esito | Limite |
|---|---|---|
| Parsing JS degli script HTML | SUPERATO | 1 JS e 3 JSON Gioco; 5 JS e 4 JSON Atlante; nessun browser |
| `NativeSlotRegistry` Gioco vs `NATIVE_SLOT_REGISTRY` Atlante | IDENTICI | 43 record a confronto |
| Confronto dei tre ID, kind, runtime, choiceIds con registro nativo | SUPERATO | Contratti auditati prima della generazione |
| `UnifiedCatalogRules44.clean` sul catalogo di base (15 native + 1 registry) | SUPERATO | Baseline conservata |
| Importazione isolata del catalogo ampliato (18 native + 1 registry) | SUPERATO | Nuove definizioni opzionali riconosciute |
| Validatore Gioco e Atlante sul catalogo esteso | IDENTICI | Esito strutturale identico |
| Importazione della vecchia v5.2 nel nuovo validatore | SUPERATO | Nessuna aggiunta implicita |
| Mutazioni negative: runtime contraffatto, ordine, owner, azioni native, ID inventato | RESPINTE 5/5 | Validatore isolato |
| Presentazione nativa con `UnifiedEvents.present`, mock dei dati S e NativeSlots | SUPERATO | `{{originale}}` preservato, override titolo e prima scelta, originale intatto, risultato ripetibile; non motore reale |
| Parità del codice del validatore e del registro nei due HTML | SUPERATO | Corrispondenza letterale |
| Raggruppamento UI e parser dopo modifica finale | SINTASSI SUPERATA | DOM/browser non testato |

**NON ESEGUITI:** UI aperta in un browser reale; export/import realmente cliccati, attivazione di `sped-isolamento`, `predatore-campo`, `predatore-raccolta` con RNG reale, applicazione completa degli effetti predatori/spedizioni, salvataggi durante/tra sessioni, prove con cataloghi storici personalizzati, regressione su molte albe.

## 6. Sei prove MANUALI richieste prima dell'approvazione candidata

1. **Atlante v5.3:** aprire il Catalogo Unificato e verificare gruppi per tipo, selettore «Evento nativo», aggiunta uno per volta dei tre contratti, impossibilità di duplicarli, validazione e esportazione di 18 native + 1 registry dopo averli aggiunti tutti.
2. **Import nel Gioco v1.62.15:** importare il JSON dell'esempio con tre binding autorizzati, controllare conteggi, owner protetti e compatibilità del catalogo base v5.2. Esportare backup del catalogo e della partita prima dei test.
3. **Spedizione isolamento:** in una partita di prova idonea, osservare un evento `isolamento` nativo, verificare testo e scelte e una risoluzione soltanto. La comparsa dipende da scarsità/rischio/RNG e non è immediata.
4. **Predatori campo/raccolta:** osservare gli eventi nativi nel giusto contesto di attività/luogo, verificare tre scelte e reali conseguenze native, senza duplicazioni.
5. **Testi dinamici / salvataggi:** modificare nell'Atlante titolo, narrazione e scelte usando `{{originale}}`; verificare il contenuto originale e l'override in gioco, persistenza dopo save/load, precedente `NativeSlots`, e ledger del laboratorio.
6. **Regressione e rollback:** provare salvataggi e cataloghi v5.2/v5.1 con backup, controllare spedizioni, lavoro, coorti, nutrizione, cibo, predatori, cronache, demografia su più albe. Verificare che tornare alla v5.2 con catalogo/partita salvati consenta di continuare i test sulla precedente candidata.

**Nota:** prima di dichiarare stabile la v5.3, completare anche i test manuali ancora aperti della v5.2: questa candidata discende da una base non ancora manualmente confermata.

## 7. Rischi e prossimi sviluppi

L'architettura completa **non è ancora terminata**: 3 autorizzazioni in codice sono un prototipo di eliminazione del ciclo «un evento → una nuova coppia HTML», non un interprete universale. Alcune voci del registro hanno presentazione irregolare, scelte variabili o non sono vere decisioni; richiedono fixture e binding per tipologia. Ancora pochi operatori `registry` realmente disponibili. Le personalizzazioni senza `{{originale}}` possono occultare informazioni dinamiche. L'import di cataloghi vecchi può sostituire modifiche più recenti: backup prima di import.

**Rollback immediato:** usare Atlante v5.2, Gioco v1.62.14 e catalogo v5.2, preservati integralmente. NON modificati gli HTML ufficiali, `STATO_PROGETTO.md`, `MANIFEST.json`; versioni ufficiali rimangono **Gioco v1.61 / Atlante v3.1**. Nessuna promozione senza autorizzazione esplicita dell'utente.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_3_Contratti_Nativi_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_3_Contratti_Nativi_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_15_Contratti_Nativi_Atlante_v5_3_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_15_Contratti_Nativi_Atlante_v5_3_CANDIDATO.html)
