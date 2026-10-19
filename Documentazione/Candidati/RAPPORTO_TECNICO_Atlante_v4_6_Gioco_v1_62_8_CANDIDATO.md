# Rapporto tecnico — Atlante v4.6 / Gioco v1.62.8 — CANDIDATI

**Data verifica:** 19 ottobre 2026  
**Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`  
**Esito:** verifica statica e test isolati positivi nelle aree dichiarate; conferma manuale positiva dell'utente; **nessuna regressione completa del gioco**.  
**Promozione:** NON autorizzata. Gli ufficiali restano Gioco v1.61 e Atlante v3.1.

## 1. Fonti reali e integrità Git

Letti prima dell'audit: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, inventario dei 43 eventi v4.5 (MD e JSON). Verificata la presenza dei tre artefatti su `main`:

| Artefatto | Percorso | Git blob SHA |
|---|---|---|
| Atlante 4.6 | `Atlante/Candidati/MioCiv_Atlante_v4_6_Segnali_Nativi_CANDIDATO.html` | `f9777690ffe7e8e57a7d6ab3ffb20ca3c6f38ad5` |
| Gioco 1.62.8 | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_8_Segnali_Nativi_Atlante_v4_6_CANDIDATO.html` | `cbf1a83206a28252668459e88a917225c1d28711` |
| Catalogo 4.6 | `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_6_SEGNALI_NATIVE_CANDIDATO.json` | `aeaa89bc3a187c45444f0c9b0094778641c680bc` |

**Baseline per differenze:** Gioco v1.62.7 blob `f6bc74849569a725ac1fd040e6b188865e082bf0`; Atlante v4.5 blob `aa3fb3fe7256264ed6e6bf7aad56a20e272b662c`; catalogo v4.5 blob `e72e24dae034fe403ffa8207974c6f3604ede739`.

## 2. Contratti e catalogo canonico

- L'HTML completo dell'Atlante e quello del Gioco incorporano nello script `unifiedCatalogData` lo **stesso JSON** del file esterno, confrontato mediante parsing e confronto strutturale integrale.
- Schema `miociv-unified-events/2.0`, 9 record `native-presentation` e 1 `registry` (`laboratorio-fuoco`); nessun codice JavaScript nel JSON.
- I nove ID (`prima-voce`, `uno-molti`, `predatore-caccia`, `sped-sentiero`, `un-animale-nei-dintorni`, `la-vita-segue-il-suo-corso`, `prelievo-scorte-spedizione`, `rimedi-insufficienti`, `morale-fragile`) sono tutti presenti nel registro `NativeSlotRegistry` e coincidono per `kind`, `runtime`, ordine e ID delle scelte.
- Eseguita **realmente** la funzione `UnifiedCatalogRules44.clean` isolata sul catalogo v4.6: accettato, 10 record. Mutazioni negative separate (runtime alterato, ID duplicato, scelta/azione aggiunta a un segnale, template non ammesso, ID sconosciuto): tutte respinte correttamente.
- Il numero di baseline richiesto è 9 in Gioco e Atlante; le definizioni con `mode: native-presentation` non sono eseguite come eventi aggiuntivi.

## 3. Segnali `CommunitySignals`

Nel sorgente del Gioco, `CommunitySignals.current()` costruisce i messaggi nativi, poi effettua `items.map(item=>UnifiedEvents.bulletin(item,NativeSlots.bulletin(item)))`. Gli ID nativi sono determinati dalla corrispondenza con il titolo **originale**, prima delle eventuali modifiche dei testi legacy.

- `rimedi-insufficienti`: titolo originario «Rimedi insufficienti per i feriti»; generato da `CommunitySignals.health()` per feriti con rimedi locali insufficienti; gravità e contesto dipendono da `HealthEngine`, medicinale disponibile e fabbisogno.
- `morale-fragile`: titolo originario «Lo spirito della comunità è fragile»; `CommunitySignals.morale()` legge il morale reale, conta mancate razioni e perdite recenti; soglia reale `S.morale < 43`; categoria di gravità distinta quando `S.morale < 30`.

Il catalogo fornisce solo `title` e `text` con `{{originale}}`. I due contratti hanno `activation.mode=native`, `activation.engine=CommunitySignals.current`, `resolution.mode=none`, `choices=[]`. Nessuna azione o condizione parallela in JSON.

**Confronto sorgente v1.62.7 → v1.62.8:** nella sezione `CommunitySignals` la sola differenza rilevata è la sostituzione della mappatura finale `NativeSlots.bulletin(item)` con `UnifiedEvents.bulletin(item,NativeSlots.bulletin(item))`. La funzione `UnifiedEventDispatcher` è testualmente identica. Il registro dei 43 slot e `normalizeSave()` sono identici.

## 4. Precedenza delle personalizzazioni

Test isolati **realmente eseguiti** sul metodo `UnifiedEvents.bulletin` estratto dal Gioco e su dati simulati:
1. Con catalogo di default `{{originale}}`, un precedente titolo personalizzato tramite `NativeSlots` viene preservato.
2. Un titolo volutamente differente nel catalogo prevale sul titolo legacy; `Segnale: {{originale}}` conserva il testo dinamico già ricevuto.
3. Un altro segnale non vincolato al catalogo rimane invariato, incluse categoria e gravità.
   
Il test non è una prova della persistenza effettiva tra sessioni di browser.

## 5. Catalogo v4.5 e partite

Il catalogo precedente v4.5 è stato recuperato dal repository e passato **realmente** alla funzione `UnifiedCatalogRules44.clean` del Gioco v1.62.8: accettato e normalizzato a 10 record, preservando integralmente i suoi 8 record originali, aggiungendo i due segnali nuovi dal baseline v4.6. Questo **non** prova da solo l'intero percorso UI di importazione.

`normalizeSave(o)` conserva `o.eventLab.ledger` se valido, verifica lo stato `pending` per eventi laboratorio e non ricrea decisioni già completate; `UnifiedCatalog44.install` sostituisce il catalogo e sospende i nuovi eventi, senza azzerare esplicitamente il ledger. `UnifiedEventDispatcher` resta invariato. **Verifica statica, non salvataggio/ripristino manuale completo**.

## 6. Sintassi e preservazione delle meccaniche

- Parsing V8 tramite `new Function` dello script applicativo completo del Gioco v1.62.8: superato (**compilazione soltanto**).
- Parsing V8 di tutti e cinque gli script eseguibili dell'Atlante v4.6: superato.
- `NativeSlotRegistry`, `UnifiedEventDispatcher`, `normalizeSave` e frammenti di lavoro/nutrizione confrontati con il Gioco v1.62.7: nessun cambiamento nei blocchi controllati.
- Nessuna prova di esecuzione di albe reali o di meccaniche complesse in un browser: **non attestata** equivalenza completa di nutrizione, lavoro, predatori, eventi sociali, demografia o spedizioni.

## 7. Prove manuali riferite dall'utente

Il 19 ottobre 2026 l'utente **conferma l'esito positivo dei test richiesti per la coppia v4.6/v1.62.8**. Questa dichiarazione viene registrata come *test manuali riferiti, superati* senza trasformarla artificiosamente in: prova automatica, verifica di tutte le combinazioni, test degli scenari di regressione, oppure autorizzazione alla promozione ufficiale. Non sono stati trasmessi qui log dettagliati o un test sistematico di partita lunga.

## 8. Rischi residui e prossimi passi

- Il catalogo precedente, se importato sopra personalizzazioni **più recenti**, conserva i dati inclusi nel file importato ma può sostituire customizzazioni non esportate della versione corrente: esportare un backup prima di importare.
- La lettura di cataloghi non validi durante `normalizeSave` torna al default: controllare con salvataggi reali per rilevare perdite di personalizzazioni.
- Le descrizioni dinamiche richiedono `{{originale}}`, altrimenti i dettagli variabili possono essere nascosti.
- Rimangono da provare: riapertura HTML nel browser, reale import/export v4.5 e v4.6, continuazione di una partita salvata con ledger completato, effetti delle decisioni native, più albe simulate, salvataggio cross-sessione e regressione generale.
- Prossimo gruppo raccomandato: **un solo segnale nativo** `spedizione-richiede-attenzione` sotto `CommunitySignals.current`, per mantenere il cambiamento strettamente presentazionale.

## 9. Rollback / ufficiali

Per tornare alla situazione precedente usare i tre file candidati v4.5/v1.62.7 archiviati, oppure i blob Git documentati sopra. Non cancellare file precedenti né azzerare i dati locali automaticamente. `STATO_PROGETTO.md` e `MANIFEST.json` rimangono invariati: ufficiali **Gioco v1.61 / Atlante v3.1**.
