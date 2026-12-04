# MIO CIV — Rapporto tecnico candidato Atlante v5.2 / Gioco v1.62.14

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune` / `main`. **Stato:** soltanto CANDIDATO; test manuali della nuova coppia ancora da eseguire.

## 1. Base verificata e conferma precedente

Atlante v5.1 (`1171a588d4108dd357210b2b8607335105533fd9`), Gioco v1.62.13 (`9c1e96d40e29faffe7667ff7d6a4b25b3c8133ae`), Catalogo v5.1 (`f77a9432aff7a2cf377a5455868f0ee4dc902bad`). L'utente ha confermato **superati tutti e sei i test manuali** di questa coppia, registrati nel suo rapporto tecnico, sezione 9, commit `839a217db3a630b1be16476dd010e15a14f52c26`. Tale conferma non equivale a una regressione completa.

Documenti ufficiali letti nella verifica precedente della base: `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`. **Ufficiali invariati: Gioco v1.61 e Atlante v3.1.** Nessuna promozione.

## 2. Nuovi file pubblicati (completi)

| Artefatto | Percorso | Git blob SHA |
|---|---|---|
| Atlante v5.2 | `Atlante/Candidati/MioCiv_Atlante_v5_2_Scelta_Fauna_CANDIDATO.html` | `a9e3957a6f1ec1637b4500d618de1a35fdd25b5e` |
| Gioco v1.62.14 | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_14_Scelta_Fauna_Atlante_v5_2_CANDIDATO.html` | `e8e46734cc3c8240ed607f552557e80da2e59a8b` |
| Catalogo v5.2 | `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_2_SPED_FAUNA_CANDIDATO.json` | `502396f9b14b87a1691eb17a7b47ba85ba2471f7` |

Schema `miociv-unified-events/2.0`: **15 definizioni `native-presentation` e 1 nuovo evento `registry` (`laboratorio-fuoco`)**. Restano **28 voci** su 43 prive di collegamento canonico; non è richiesto che diventino tutte eventi eseguibili. Tutte le candidate precedenti sono conservate.

## 3. Audit del nuovo evento `sped-fauna`

Evento nativo di spedizione: `EXP_EVENTS.fauna`, titolo originale **«Animali potenzialmente pericolosi»**. Tre scelte, ID del registro esistente:
1. `allontanarsi-senza-provocare-gli-an` — Allontanarsi senza provocare gli animali.
2. `osservare-da-una-distanza-prudente` — Osservare da una distanza prudente.
3. `tentare-di-passare-rapidamente` — Tentare di passare rapidamente.

**Attivazione originale**: `triggerExpeditionEvent(e,id)` richiede `ctx.aggressive.length > 0`, usa componente `comp.fauna` con peso `1.3`, pressione, RNG, limite delle decisioni, controllo dei duplicati e contesto territoriale. La specie più rilevante è scelta dal motore e conservata nel `pending.context.species`. Il catalogo non duplica tali condizioni.

**Testo dinamico**: `expeditionEventPresentation(p)` aggiunge al testo in fase nativa il riconoscimento di una specie quando `civilizationSpeciesRecognition(species)>=2`. Per non perdere questo contenuto dipendente dalla partita il default `text` nel JSON è `{{originale}}`. La visualizzazione della regione è separata e dipende dai dati reali della spedizione.

**Effetti nativi immutati**: `applyExpeditionEventChoice(e,p,index)` incrementa `predatorEncounters`, aggiorna `predatorSpecies` se disponibile e, a seconda dell'indice:
- 0: un'alba di ritardo, cronaca dell'allontanamento;
- 1: osservazione `fauna` (+5, associata alla specie) e `expeditionLoss(e,'osservazione ravvicinata di animali',.018,.17,47)`;
- 2: `expeditionLoss(e,'contatto con animali potenzialmente aggressivi',.13,.38,57)` e osservazione `pericoli` (+3).
Non vi sono varianti native specifiche per il ritorno nell'evento `fauna`. Non ne sono state inventate. L'handler è conservato e la risoluzione resta proprietà del `UnifiedEventDispatcher`.

## 4. Modifiche minime

Aggiunto un unico record `native-presentation` con `id:'sped-fauna'`, `kind:'expedition'`, `runtime:'fauna'`, tre scelte in ordine originario e `variants:[]`, `activation:{mode:'native',engine:'expeditionFlow',key:'fauna'}`, `resolution:{mode:'native',engine:'applyExpeditionEventChoice'}`. Titolo, testo, etichette e descrizioni di default `{{originale}}`. **Nessuna azione JSON**, nessuna regola di comparsa duplicata.

Inserito il JSON canonico identico nel `unifiedCatalogData` di entrambi gli HTML. Baseline numerica del validatore da 14 a 15, con codice del validatore invariato. Solo riferimenti testuali di versione, titolo e file esportato aggiornati. Confronto normalizzato dei due HTML precedenti e successivi: **identico esclusi catalogo, baseline e riferimenti editoriali/di versione**. Nessun cambiamento a `EXP_EVENTS`, presentazione, attivazione, effetti, dispatcher, gestione della partita, `NativeSlots`, sistemi sociali, coorti, lavoro, nutrizione o distribuzione cibo.

## 5. Test tecnici REALMENTE eseguiti

| Controllo | Esito | Limite |
|---|---|---|
| Parsing JS tramite funzione V8 degli script embedded (Gioco: 1 JS, 3 JSON; Atlante: 5 JS, 4 JSON) | SUPERATO | Sintassi, non esecuzione browser |
| Validazione catalogo v5.2 tramite `UnifiedCatalogRules44.clean` | SUPERATO | 15 nativi e 1 `registry` |
| Identità del catalogo incorporato nei due HTML | SUPERATO | JSON confrontati |
| Importazione isolata del catalogo v5.1 nel validatore v5.2 | SUPERATO | 16 record risultanti, originali preservati |
| Mutazioni malevole: ID, owner, azioni arbitrarie, template, ordine, fase impossibile | 6/6 RESPINTE | Solo controllo validatore |
| Confronto normalizzato dei sorgenti prima/dopo | SUPERATO | Parti non editoriali inalterate |
| Lettura degli handler nativi per fauna, trigger e presentazione | ESEGUITA | Nessuna esecuzione end-to-end |

**Non eseguiti:** test manuali della nuova coppia, trigger in browser sotto RNG reale, ciclo completo di spedizione con conseguenze e salvataggi reali, test di idempotenza end-to-end, regressione completa, import da progetti personalizzati molto vecchi. Non dichiarare queste prove superate.

## 6. Sei test manuali richiesti per v5.2 / v1.62.14

1. **Atlante:** aprire `sped-fauna`, verificare tre scelte nell'ordine esatto, nessuna variante di ritorno inventata, esportazione con 15 nativi + 1 `registry`.
2. **Gioco:** provocare naturalmente un incontro `fauna` in spedizione con animali aggressivi realmente presenti; verificare pausa, regione, tre scelte, assenza di trigger duplicati. L'evento è probabilistico e non garantito.
3. **Specie dinamica:** quando la specie è riconosciuta dal gruppo, controllare che la frase di riconoscimento nativa resti nel testo; per specie non riconosciuta verificare che non sia inventato alcun riconoscimento. Ripetere in ritorno se possibile (nessuna variante di scelta `fauna` prevista).
4. **Personalizzazioni:** cambiare titolo, testo e una scelta nell'Atlante, importare il catalogo, verificare precedence `NativeSlots`, `{{originale}}`, ID stabili e nessun effetto meccanico aggiunto.
5. **Effetti e persistenza:** verificare ritardo scelta 1, osservazioni/rischio per 2 e 3, contabilizzazione predatori/specie, risoluzione unica, salvataggio e ricarica; controllare ledger `laboratorio-fuoco`.
6. **Compatibilità e regressione:** dopo backup importare catalogo v5.1 personalizzato; verificare 14 precedenti definizioni e `laboratorio-fuoco`; proseguire più albe monitorando nutrizione, lavoro, cibo, predatori, demografia e spedizioni.

## 7. Debito tecnico, rischi e rollback

La baseline ancora vincola `reference.length!==15`: aggiungere un contratto richiede una candidata aggiornata. Una successiva modifica architetturale isolata potrà introdurre una whitelist di contratti nativi preautorizzati indipendente dai dati narrativi, mantenendo validazione rigorosa ed esclusiva proprietà del motore. Non convertire in JSON gli effetti meccanici finché non siano disponibili fixture deterministiche, confronto side effect ed end-to-end.

Rischi: una personalizzazione senza `{{originale}}` può omettere la frase dinamica sulla specie; cataloghi vecchi importati possono sovrascrivere personalizzazioni più recenti, quindi esportare prima backup di partita e catalogo. **Rollback:** Atlante v5.1, Gioco v1.62.13, Catalogo v5.1 ai blob della sezione 1. **Non promuovere**: ufficiali Gioco v1.61 e Atlante v3.1, `MANIFEST.json` e `STATO_PROGETTO.md` intatti.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_2_Scelta_Fauna_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_2_Scelta_Fauna_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_14_Scelta_Fauna_Atlante_v5_2_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_14_Scelta_Fauna_Atlante_v5_2_CANDIDATO.html)
