# Stato ufficiale — Mio Civ — Le Prime Lune

## Architettura ufficiale dal 20 ottobre 2026

**Fonte tecnica per le modifiche future:** `Modularizzazione/src/` con ordinamento `Modularizzazione/config/`, generatore `Modularizzazione/tools/build.py` e HTML autonomi in `Modularizzazione/dist/`.

La base funzionale adottata per lo sviluppo e **Gioco v1.62.101** e **Atlante v5.64**: rispettivamente identici alle candidate B14B/12H v1.62.100 e v5.63 (tentativi B14B/12I ripristinati). La loro integrazione funzionale completa NON e ancora certificata.

Gioco: `Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html` (Git blob `92d918a9d4d5c7c9ed591075b19ce665f3c6887e`).
Atlante: `Modularizzazione/dist/MioCiv_Atlante_Modulare_CANDIDATO.html` (Git blob `031a1ad1d06ae0f18b9c30a061380a831847acdf`).
Entrambi HTML autonomi, senza risorse JS/CSS esterne. Il termine CANDIDATO nel filename mantiene esplicito lo stato funzionale non ancora collaudato esaustivamente.

**Test eseguiti:** ricostruzione byte per byte, parsing 6 script JS e 7 JSON, apertura Chromium offline, 13 sonde runtime, build CI. **Non eseguiti:** simulazioni complete di tutte le scelte native, vecchi salvataggi reali, parametrizzazione esaustiva delle 11 schede sociali.

I precedenti HTML ufficiali v1.61/v3.1 non vengono cancellati né modificati. I testi storici qui sotto sono lo snapshot precedente, NON la fonte per i futuri sviluppi.

## Prossima fase
Completare la parametrizzazione delle 11 schede sociali nei sorgenti modulari, poi predatori, spedizioni, ritorni, origini e segnali.

---

# Archivio — stato approvato al 18 ottobre 2026

**Snapshot:** 18 ottobre 2026  
**Versione gioco di riferimento:** **v1.61, Coorti, nutrizione e tradizioni**, HTML unificato con supporto a slot Atlante.  
**Versione Atlante di riferimento:** **v3.1, «L’Uno e i Molti» allineato**, ufficiale.  
**Ultima promozione:** 18 ottobre 2026 — Atlante v3.1 approvato dopo prova manuale dell'interfaccia, esportazione dei testi e importazione nel gioco; codice del gioco v1.61 non modificato.

## File ufficiali correnti

- `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`
- `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`

Gli hash esatti sono riportati in `MANIFEST.json` alla radice del repository. **Questo elenco va aggiornato a ogni nuova versione approvata.**

## Componenti presenti nel codice del gioco

| Sistema | Stato rilevato dalla sorgente |
|---|---|
| Mondo procedurale / scenario di riferimento | `WorldGen`, modelli regionali integrati e scenario Excel a 10 regioni |
| Fauna ed ecosistemi | `FaunaEngine`, rigenerazione/risorse, predazione e dispersione |
| Economia e lavoro | `EconomicVBA`, `WorkEngine`, raccolta, attrezzatura, agricoltura, allevamento, pesca |
| Coorti di lavoro | `WorkCohorts`, ripartizione per fascia d’età e sesso |
| Consuetudini del lavoro | `WorkCustom`, permessi per tipo di attività e sesso, senza professioni individuali |
| Nutrizione v1.61 | `NutritionCohorts`, debito medio per mese d’età × sesso; collegamento a lavoro, fertilità e rischio |
| Diritto alimentare | `FoodDistributionEngine`, regole precedenti e ramo di precedenza ai cacciatori effettivamente assegnati |
| Eventi sociali | `SocialEngine`, scelte formative e memoria |
| Nuovi eventi importati | `EventAdapter`, formato `miociv-event-pack/2.0` |
| Testi originali | `NativeSlots`, formato `miociv-native-slots/2.0` |
| Vecchi testi importati | `NativeNarratives`, formato `miociv-native-texts/1.0` |
| Partite | Stato applicativo `S`; esportazione/importazione JSON e salvataggio nel browser |

**Questa tabella attesta la presenza del codice, non una validazione esaustiva di tutte le combinazioni di gioco.**

## Verifica di coerenza e prove di rilascio

- Il registro degli slot stabili compare **in entrambi i file** ed elenca **43 schede**; in questo snapshot le due strutture coincidono.
- Il gioco impiega il salvataggio locale `miociv-v110-social-local`; le personalizzazioni degli slot usano inoltre `miociv-native-slots-global-v2`.
- L’Atlante v3.1 salva il lavoro editoriale in `miociv_atlante_eventi_v3_1`, con lettura/migrazione conservativa degli archivi v3.1 candidati, v3.0 e delle precedenti chiavi legacy; i vecchi salvataggi non vengono cancellati.
- L’esportazione **“Testi collegati al gioco”** dell’Atlante usa il formato `miociv-native-slots/2.0`, importabile dal gestore **“Testi con ID stabili”** del gioco.
- Test statici: registri coincidenti (43 schede), JSON valido e sintassi JavaScript dei due script Atlante controllata con parsing V8; hash e dimensioni dell'HTML ufficiale registrati nel manifest.
- Test manuali svolti dall'utente sulla candidata: apertura dell'Atlante e visualizzazione della terza scelta «Nutrire prima chi va a caccia»; esportazione di un JSON `miociv-native-slots/2.0` con **1 patch** e nessun avviso; importazione del JSON nel gioco v1.61 con conferma **«1 collegamento stabile»**.
- **Non eseguiti:** test della terza scelta visualizzata durante una partita effettiva, recupero di un autentico vecchio progetto JSON v3.0 con modifiche personalizzate, test interattivo separato dell'HTML finale dopo il cambio dei soli riferimenti di versione/chiave di salvataggio.

## Problemi aperti / rischi documentati

**P2 — Copertura degli slot non uniforme.** Le 43 schede hanno una voce di registro, ma non tutti i frammenti storici estratti dall’Atlante sono collegati a una posizione effettivamente modificabile del gioco. Le schede vecchie e i campi “testi da identificare” non garantiscono sostituzioni visibili.

**P3 — Dati narrativi del browser separati dal codice.** I testi personalizzati tramite import e le modifiche editoriali dell’Atlante non sono automaticamente inclusi negli HTML di questa cartella. Nessun JSON personale definitivo è incluso nello snapshot.

**P4 — Compatibilità futura.** La lettura di vecchie partite e dei JSON esterni va verificata dopo qualsiasi intervento su schema di stato, sistemi nutrizionali, eventi o salvataggi. Non è sufficiente la sola sintassi valida.

## P1 — Disallineamento narrativo «L’Uno e i Molti»: risolto nell'Atlante v3.1

La terza scelta editoriale ora descrive «Nutrire prima chi va a caccia» e mantiene l'ID storico `garantire-un-primo-aiuto-senza-impo` per il collegamento posizionale col motore v1.61 (`reciprocita`, effetto `priorita_cacciatori`). Il JSON esportato è stato accettato dal motore con un collegamento stabile. Il testo predefinito dell'esito mantiene i dettagli dinamici del diritto alimentare tramite `{{originale}}`.

**Approvazione:** Atlante v3.1 pubblicato in `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`; Atlante v3.0 conservato nella cronologia GitHub (versione precedente). Candidata revisionata conservata in `Atlante/Candidati/`. Il gioco v1.61 resta invariato; il suffisso `Atlante_v3_0` del suo nome è storico e non indica che occorra usare l'editor v3.0.

**Limitazioni residue:** la compatibilità degli ID è statica e la verifica manuale di importazione non dimostra che ogni sostituzione appaia nel momento corretto del gioco. Rimangono da verificare il comportamento dinamico nell'evento, la migrazione con un vero progetto storico personalizzato e l'interfaccia del file finale in un browser.

## Prossima attività consigliata

Testare la visualizzazione dell'evento «L’Uno e i Molti» in una partita di prova e la migrazione di un autentico progetto editoriale v3.0 con personalizzazioni. Successivamente ampliare la copertura degli altri slot e le prove di regressione, senza alterare le meccaniche nutrizionali del gioco v1.61.

## Da aggiornare alla prossima consegna

```text
Ultima versione candidata:
Versione approvata:
File ufficiale gioco:
File ufficiale Atlante:
Documento aggiornato da:
Data:
Test eseguiti:
Problemi aperti:
```
