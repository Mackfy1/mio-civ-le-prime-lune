# MIO CIV — Rapporto tecnico candidato Atlante v5.1 / Gioco v1.62.13

**Data:** 19 ottobre 2026 · **Repository:** `Mackfy1/mio-civ-le-prime-lune` (`main`)  
**Stato:** solo candidato; controlli statici e isolati superati, test manuali della nuova coppia ancora da eseguire.  
**Ufficiali invariati:** Gioco **v1.61**, Atlante **v3.1**. Nessuna promozione né aggiornamento a `MANIFEST.json` o `Documentazione/STATO_PROGETTO.md`.

## 1. Conferma dei test precedenti

L'utente conferma **superati tutti e sei i test manuali** della coppia **Atlante v5.0 / Gioco v1.62.12**. Registrato nel rapporto `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_0_Gioco_v1_62_12_CANDIDATO.md`, §8, commit `dc23fb3639d9c0d33766149482dbd07a1498f1a0`. La conferma è una **dichiarazione di test manuali** e non una regressione automatizzata completa. Nessuna promozione effettuata.

## 2. Provenienza e nuovi artefatti

Prima dell'intervento recuperati direttamente i quattro documenti ufficiali di avvio (`STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`), inventario originale dei 43 eventi, precedente rapporto e tre file candidati v5.0/v1.62.12. La base è stata letta **dal contenuto Git**.

| Componente | Base candidata precedente (blob SHA) | Nuovo candidato completo (blob SHA) |
|---|---|---|
| Atlante | `6fba0ae89a8cc83a704a9e8768ac0fb9fd533b4c` | `Atlante/Candidati/MioCiv_Atlante_v5_1_Scelta_Orientamento_CANDIDATO.html` · `1171a588d4108dd357210b2b8607335105533fd9` |
| Gioco | `ea9079b37833a8e45602521f3b588bd58ce8ce8a` | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_13_Scelta_Orientamento_Atlante_v5_1_CANDIDATO.html` · `9c1e96d40e29faffe7667ff7d6a4b25b3c8133ae` |
| Catalogo | `fda81f92374e4bdb6d7a6a0e6ed7d48825273ef7` | `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_1_SPED_ORIENTAMENTO_CANDIDATO.json` · `f77a9432aff7a2cf377a5455868f0ee4dc902bad` |

Il catalogo canonico usa `miociv-unified-events/2.0`: **14 definizioni native `native-presentation` + 1 evento `registry` (`laboratorio-fuoco`)**. Sono 29 le voci dell'inventario originale ancora prive di collegamento canonico; non sono automaticamente 29 eventi attivabili. Le candidate precedenti rimangono disponibili per rollback.

## 3. Nuova migrazione: `sped-orientamento`

**ID storico:** `sped-orientamento`; **kind:** `expedition`; **runtime:** `orientamento`; **titolo originario:** «Riferimenti incerti». Tre scelte native con ordine e ID verificati nel `NativeSlotRegistry` e in `EXP_EVENTS.orientamento`:

1. `fermarsi-e-ricostruire-la-direzione` → «Fermarsi e ricostruire la direzione».
2. `continuare-cercando-di-orientarsi` → «Continuare cercando di orientarsi».
3. `rinunciare-alla-ricerca-e-rientrare` → «Rinunciare alla ricerca e rientrare».

**Generazione:** `triggerExpeditionEvent(e,id)`, a seguito di `expeditionEventContext`. La candidatura `orientamento` è consentita solo se `ctx.r.knowledge?.percorsi?.level < 2` e `ctx.terrain.esplorabilita < .92`; il peso reale è `Math.max(0,comp.orientamento)*.75`. Sono inoltre richiesti pressione minima, selezione casuale, limite degli eventi decisionali e mancata presenza di identico ID in `e.triggered`. La funzione nativa crea `S.pending`, registra la decisione richiesta, mette in pausa e salva. **Nessun trigger è nel JSON**.

**Presentazione:** `expeditionEventPresentation(p)` genera titolo, testo e tre scelte. Se la fase è `return`, la terza scelta visualizza «Procedere con maggiore cautela» con descrizione «Si impiegano altre albe per affrontare il viaggio di ritorno». Il suo **indice resta 2**. La posizione della spedizione viene presentata separatamente da `expeditionEventLocationMarkup(p)` in base alla regione reale, non a nomi inventati.

**Effetti nativi:** `UnifiedEventDispatcher` mantiene l'owner `expedition:'applyExpeditionEventChoice'` e conserva un solo claim per lo stesso `pending`. Il ramo `applyExpeditionEventChoice(e,p,index)` per `orientamento` esegue:
- **0:** due albe di ritardo, osservazione `percorsi` con progresso 5, cronaca;
- **1:** sorteggio nativo (`expeditionEventRand(e,243)<.55`): ritardo di due albe oppure rischio calcolato da `expeditionLoss(e,'percorso incerto',.025,.16,31)`;
- **2:** in ritorno tre albe di ritardo; nelle altre fasi `requestReturn` per rinunciare alla ricerca.

Il catalogo **non** implementa né richiama questi effetti: contiene solamente narrazione e contratti descrittivi.

## 4. Differenze precise rispetto alla base candidata

- Aggiunto **un solo record `native-presentation`** con `id:'sped-orientamento'`, `kind:'expedition'`, `runtime:'orientamento'`, tre ID di scelta nell'ordine storico.
- Default di `title`, `text`, `label` e `description`: `{{originale}}`; una variante per `phase:'return'` sulla **terza scelta** con lo stesso placeholder. Conserva la presentazione originaria, compreso `NativeSlots`.
- `activation:{mode:'native',engine:'expeditionFlow',key:'orientamento'}`, `resolution:{mode:'native',engine:'applyExpeditionEventChoice'}`, confrontati col contratto sicuro del validatore. Nessun elenco di `actions`.
- Copiato lo stesso JSON canonico in `unifiedCatalogData` in entrambi gli HTML completi.
- Aggiornato esclusivamente il conteggio della baseline del validatore da **13 a 14** nei due HTML (corpi del validatore identici). Aggiornati titolo/versione e nome di esportazione JSON nell'Atlante.
- Nessuna modifica intenzionale al codice di `EXP_EVENTS`, `NativeSlotRegistry`, `expeditionEventPresentation`, `triggerExpeditionEvent`, `applyExpeditionEventChoice`, `UnifiedEventDispatcher`, `normalizeSave`, `NutritionCohorts`, `WorkCustom`, `WorkCohorts`, `FoodDistributionEngine`, salvataggi o ledger.

## 5. Test tecnici REALMENTE eseguiti

| Controllo | Esito | Ambito/limite |
|---|---|---|
| Parsing V8 HTML | **SUPERATO** | 1 script JS del Gioco, 5 dell'Atlante e JSON incorporati; **non** runtime browser |
| Identità del JSON canonico | **SUPERATO** | File JSON esterno strutturalmente identico ai due `unifiedCatalogData` |
| Parità del codice del validatore | **SUPERATO** | Corpi `UnifiedCatalogRules44` identici tra Gioco e Atlante |
| `UnifiedCatalogRules44.clean` sulla v5.1 | **SUPERATO** | 14 nativi + 1 `registry` validati |
| Cataloghi precedenti v5.0 e v4.9 | **SUPERATO (isolato)** | Accettati, con 15 record dopo normalizzazione; record originari conservati integralmente, mancanti completati dalla baseline |
| Test negativi sul JSON | **7/7 respinti** | ID scelta errato, ordine scelte, owner errato, azioni arbitrarie, template vietato, fase invalida, duplicazione ID |
| Presentazione `outbound`, `search`, `return` | **3/3 superati** | `expeditionEventPresentation` + `NativeSlots.present` + `UnifiedEvents.present` isolati; valori predefiniti identici all'originale |
| Precedenza personalizzazioni | **SUPERATO** | `NativeSlots`, `{{originale}}`, override titolo, prima scelta e terza scelta in ritorno |
| **Effetti originali in isolamento**, con stubs delle dipendenze e RNG controllato | **5/5 superati** | I tre indici; entrambi i rami del secondo; uscita anticipata e ritorno. **Non è una prova end-to-end della partita** |
| `UnifiedEventDispatcher.resolve` con handler reale ma dipendenze simulate | **SUPERATO** | Rifiuto del secondo tentativo sul medesimo pending e rifiuto di owner alterato |
| Confronto di sezioni native prima/dopo | **SUPERATO** | Registro, definizioni native, presentazione, generazione, applicazione effetti, dispatcher e normalizzazione dei salvataggi invariate nei blocchi confrontati |

**Non eseguiti:** browser effettivo, RNG reale lungo una partita, risoluzione completa con tutti i motori non simulati, salvataggio/riapertura fra sessioni, regressione totale su molte albe e compatibilità con salvataggi molto vecchi. I test sulle conseguenze sono **isolati**, non una dimostrazione della simulazione completa.

## 6. Sei prove MANUALI della nuova coppia (non ancora confermate)

1. **Atlante v5.1:** verificare evento `sped-orientamento`, ordine delle tre scelte, variante della terza in fase ritorno ed esportazione `MioCiv_Eventi_Unificati_v5_1_SPED_ORIENTAMENTO_CANDIDATO.json` (14 nativi, 1 `registry`).
2. **Gioco v1.62.13:** in un viaggio idoneo con conoscenza dei percorsi inferiore a livello 2 e terreno difficilmente esplorabile, osservare il trigger reale (dipende da rischio e casualità), pausa e tre scelte, senza duplicazioni.
3. **Variante di ritorno:** quando il pending nasce nella fase `return`, verificare la dicitura «Procedere con maggiore cautela» alla terza scelta e il ritardo originale di tre albe. Non alterare a mano dati di partita importanti per forzare il test.
4. **Personalizzazioni:** cambiare titolo, descrizione e scelte dell'evento nell'Atlante, importare il JSON nel Gioco e verificare `{{originale}}`, `NativeSlots`, ID stabili, ordine e terza variante del ritorno.
5. **Conseguenze e salvataggi:** risolvere le scelte native controllando ritardi, osservazioni o rischi, ricaricare e controllare che non si ripeta la medesima risoluzione. Verificare che il ledger preesistente di `laboratorio-fuoco` rimanga integro.
6. **Compatibilità e regressione mirata:** esportare backup e importare un catalogo v5.0 personalizzato, controllare dati ed eventi preesistenti. Far procedere alcune albe verificando lavoro, nutrizione, scorte, predatori, demografia e altre spedizioni senza variazioni inattese.

Perché i trigger dipendono da RNG e condizioni specifiche, può servire una partita di prova prolungata. Segnalare un test come non osservato se non si è potuto riprodurlo: nessuna falsa conferma.

## 7. Strategia evolutiva per le decisioni

La migrazione dei **testi** di un evento con scelte non equivale alla migrazione della **risoluzione**. Si potrà progettare una conversione di `applyExpeditionEventChoice` in operazioni tipizzate soltanto con fixture riproducibili che dimostrino stessa attivazione, esiti, RNG, registri, scorte, perdite e idempotenza, senza più di un owner. **Nessun effetto JSON introdotto.**

Resta il debito architetturale della baseline numerica (`reference.length!==14`): un nuovo binding nativo necessita tuttora di una candidata HTML aggiornata. La validazione whitelist/pre-autorizzazione di contratti deve essere sperimentata in una versione architetturale dedicata e non mescolata a questa singola migrazione.

## 8. Limitazioni, rollback e stato ufficiale

- Cambiare testi senza `{{originale}}` può celare dettagli narrativi dinamici senza modificare la meccanica.
- Importare vecchi JSON conserva i loro record ma può rimpiazzare personalizzazioni successive non presenti nell'import: prima esportare sempre partita e catalogo.
- **Rollback:** riprendere Atlante **v5.0**, Gioco **v1.62.12**, catalogo **v5.0** ai blob del §2. Mantenere tutti i precedenti file candidati.
- **Ufficiali non modificati**: Gioco v1.61 e Atlante v3.1; `MANIFEST.json` e `STATO_PROGETTO.md` invariati. Nessuna promozione senza conferma specifica dell'utente.


## 9. Conferma successiva dei test manuali — 19 ottobre 2026

L'utente ha confermato esplicitamente che **tutti e sei i test manuali** della coppia candidata **Atlante v5.1 / Gioco v1.62.13** elencati nel §6 sono stati **superati**. La registrazione riguarda una **conferma manuale riferita dall'utente**, non ulteriori verifiche automatiche né una regressione completa su tutte le meccaniche. Le prove tecniche del §5 rimangono distinte dalle prove manuali.

**Decisione:** Atlante v5.1 / Gioco v1.62.13 è la **base candidata confermata manualmente** per il successivo sviluppo incrementale. **Nessuna promozione**: le versioni ufficiali rimangono **Gioco v1.61** e **Atlante v3.1**. Gli HTML ufficiali, `Documentazione/STATO_PROGETTO.md` e `MANIFEST.json` non vengono modificati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_1_Scelta_Orientamento_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_1_Scelta_Orientamento_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_13_Scelta_Orientamento_Atlante_v5_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_13_Scelta_Orientamento_Atlante_v5_1_CANDIDATO.html)
