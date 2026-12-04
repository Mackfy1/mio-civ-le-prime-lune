# Mio Civ — rapporto tecnico incremento candidato Atlante v5.6 / Gioco v1.62.18

**19 ottobre 2026 — SOLO CANDIDATI.** Branch `main` del repository privato `Mackfy1/mio-civ-le-prime-lune`.

## Decisione operativa
Su richiesta dell'utente si **sospendono i test integrati da 100 e 360 albe**, senza bloccare lo sviluppo incrementale. La simulazione di 30 albe precedente e i 63 test isolati restano documentati negli altri rapporti; le anomalie di stato di GitHub Actions non vengono qui interpretate come approvazione ufficiale.

## Documenti e basi
Letti su `main` prima delle modifiche: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`.
- Base Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_17_Condizioni_Risorse_Atlante_v5_5_CANDIDATO.html`, blob `7224f2b09f4b890f8fb1e455708a56f4651ff405`.
- Base Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_5_Condizioni_Risorse_CANDIDATO.html`, blob `2a7cb5f3054e4d104a0d9eabc9f214824637d755`.
- Catalogo v5.5: `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_5_CONDIZIONI_RISORSE_CANDIDATO.json`.
- Nessun HTML ufficiale né il file `STATO_PROGETTO.md` né `MANIFEST.json` è stato modificato: **ufficiali Gioco v1.61 e Atlante v3.1**.

## Nuovi file completi

| Tipo | Percorso |
|---|---|
| Gioco | `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_18_Effetti_Risorse_Atlante_v5_6_CANDIDATO.html` |
| Atlante | `Atlante/Candidati/MioCiv_Atlante_v5_6_Effetti_Risorse_CANDIDATO.html` |
| Catalogo base | `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_6_EFFETTI_RISORSE_CANDIDATO.json` |
| Dimostrazione | `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_6_EFFETTI_RISORSE_CANDIDATO.json` |

## Nuovo contratto tipizzato
Schema canonico **`miociv-unified-events/2.3`**, retrocompatibile in importazione con schemi `2.0`, `2.1`, `2.2`. Le 14 condizioni esistenti e tutti i vincoli sui collegamenti agli eventi nativi restano invariati.

**Nuove azioni valide sulle sole scelte di eventi `registry` in cataloghi v2.3:**
- `stock.food.delta`
- `stock.wood.delta`
- `stock.material.delta`
- `stock.medicinal.delta`

Ogni operazione contiene `{op, value}`, con `value` numero **intero non nullo tra -1000 e +1000**. Segno positivo = aggiunta, negativo = consumo. Restano `morale.delta` (da -5 a +5) e `chronicle.add` (massimo 180 caratteri); massimo quattro azioni per scelta. Operazioni sconosciute vengono ora rifiutate esplicitamente dalla validazione unificata (la precedente validazione lasciava transitare alcuni valori sconosciuti, pur bloccati al momento del commit). Non è ammessa alcuna esecuzione di codice dal JSON.

## Motore risorse: `ResourceEventDelta56`
- Applica le conseguenze **soltanto a magazzini regionali reali** (`food`, `wood`, `material`, `medicinal` in `S.regions`).
- Si considerano gli insediamenti con popolazione maggiore di zero, ordinati per popolazione decrescente e ID come criterio di spareggio. Le **aggiunte** vanno al campo più popoloso. I **consumi** scalano le scorte accessibili degli insediamenti abitati in ordine deterministico, senza utilizzare magazzini di regioni abbandonate.
- Il **cibo protetto** (`protectedFood`) è escluso dai consumi automatici. Nessuna razione, priorità del lavoro o diritto alimentare viene alterato da una modifica diretta delle scorte.
- Se la quantità accessibile non basta o non esistono insediamenti abitati, la scelta viene rifiutata: **nessuna azione viene confermata**, neppure morale e cronaca. È possibile selezionare un'altra opzione della decisione. Condizioni sulle scorte globali non garantiscono da sole la disponibilità accessibile, in particolare con cibo riservato.
- `EventLab.commit` applica ogni azione su **copia integrale dello stato**, poi salva **una volta**; solo dopo il successo sostituisce lo stato attivo. Il `ledger` conserva la proprietà di applicazione una volta sola.

Questo primo incremento definisce le operazioni di risorsa su **scala globale aggregata**: non espone ancora, nell'editor, un campo per un insediamento regionale specifico. È un limite esplicito, non un'assegnazione casuale.

## Atlante v5.6
Nel catalogo guidato degli eventi programmabili:
- nuovo pulsante **`＋ Risorsa`** nelle azioni di una scelta;
- menu con i quattro tipi di scorta (aggiungere/consumare), quantità positiva o negativa;
- limiti di quattro azioni rispettati nell'interfaccia;
- **anteprima** con variazioni numeriche delle scorte in stato di prova, senza modificare la partita; avvertenza sul cibo protetto e sulla verifica delle risorse accessibili reale;
- salvataggio locale separato `miociv-atlante-catalogo-v56`, lettura conservativa del precedente `miociv-atlante-catalogo-v44` senza cancellarlo;
- esportazione v5.6 del catalogo unificato. Validator `UnifiedCatalogRules44` identico in Atlante e Gioco.

Catalogo demo di 18 eventi: 16 precedenti + **`deposito-scorte-v56`** (scelta: -3 cibo, +8 legname, cronaca; alternativa senza effetti) + **`rifugio-v56`** (scelta: -4 legname, +2 materiali; alternativa senza effetti). Sono demo di meccaniche, non definizioni canoniche del gioco.

## Verifiche realmente svolte

**24/24 controlli mirati V8 superati**, eseguiti caricando direttamente i moduli JavaScript estratti dall'HTML candidato pubblicato. Tra i casi: identità delle validazioni Atlante/Gioco; schemi 2.3/2.2; importazione del vecchio catalogo dimostrativo v2.2 con 20 eventi (verifica aggiuntiva); rifiuto di operazioni sconosciute e valori illegali; addizione e consumo su regioni abitate, preservazione delle scorte protette e rifiuto senza mutazioni; commit completo (cibo, legname e cronaca), non duplicazione, stato invariato per insufficienza e fallimento localStorage. Tutti gli script JavaScript non-JSON degli HTML di Gioco e Atlante hanno superato il parsing V8.

**19/19 moduli fondamentali del Gioco invariati testualmente rispetto alla candidata v1.62.17:** `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `HungerEngine`, `SocialEngine`, `PredatorIncidentEngine`, `EventAdapter`, `NativeSlots`, `NativeNarratives`, `UnifiedEventDispatcher`, `CivEngine`, `DemographyV119`, `DemographySex`, `FaunaEngine`, `WorkEngine`, `RegionEngine`, `OriginEngine`, `NativeContracts53`.

**Non eseguito:** percorso manuale browser Atlante v5.6 → esportazione JSON → importazione nel Gioco v1.62.18 → decisione in partita → controllo grafico del magazzino → F5; test di tutte le combinazioni di regioni, salvataggi storici personalizzati, e simulazione end-to-end 100/360 albe (espressamente esclusa per ora). Non dichiarare questi controlli superati.

## Rischi e compatibilità
- Le condizioni `stock.food.gte/lte` misurano la scorta complessiva, non le scorte accessibili; se una scelta richiede più cibo disponibile rispetto al magazzino spendibile la decisione viene rifiutata e permane. Inserire sempre un'alternativa praticabile nelle decisioni con consumo.
- Il sistema non genera cibo quando una scelta richiede una spesa e non lo trova; il funzionamento è deliberatamente atomico.
- Le candidate v5.5 e v1.62.17 rimangono archiviate e utilizzabili per rollback. Le versioni ufficiali non cambiano.
- L'importazione di un catalogo nel Gioco disabilita automaticamente i nuovi eventi sino alla loro attivazione manuale; la loro riattivazione non riapplica eventi consumati registrati nel ledger.

## Mini prova manuale consigliata
1. Aprire Atlante v5.6, catalogo unificato; importare il JSON dimostrativo v5.6, osservare `deposito-scorte-v56` e la sua anteprima sulle risorse.
2. Esportare JSON da Atlante; nel Gioco v1.62.18 importarlo tramite Impostazioni → Gestisci catalogo unico eventi → Importa JSON e **attivare eventi nuovi**.
3. Avanzare fino alla decisione `Il deposito condiviso`, scegliere `Organizzare il lavoro`. A parità di altri eventi/meccaniche, verificare che la decisione applichi **-3 cibo e +8 legname**, oltre alla cronaca. La produzione/consumo quotidiani possono cambiare le scorte durante l'alba: leggere i valori **immediatamente prima e dopo la scelta**, non fra due albe differenti.
4. Ricaricare la pagina (F5): stessa situazione persistente e niente doppia applicazione.

**Conclusione:** incremento candidato pronto alla verifica manuale mirata, non ufficiale.

## Aggiornamento prove manuali — 19 ottobre 2026 (riscontro dell'utente)

In seguito alla mini prova suggerita per la coppia **Atlante v5.6 / Gioco v1.62.18**, l'utente ha risposto **«ok funziona»**. Registriamo pertanto un **riscontro manuale positivo dichiarato dall'utente** sul funzionamento del nuovo incremento relativo alle risorse.

**Limiti della conferma:** la risposta non fornisce valori misurati prima/dopo la decisione, una verifica separata di ogni passaggio import/export, né una dichiarazione esplicita sui risultati del test F5 e dell'assenza di duplicati. Non trasformiamo questa conferma sintetica in un'attestazione quantitativa di tutti i sottocasi; le verifiche non eseguite e i rischi elencati sopra rimangono aperti.

**Stato del rilascio invariato:** coppia v5.6/v1.62.18 ancora **CANDIDATA**. Ufficiali Gioco v1.61 e Atlante v3.1 inalterati. Nessuna promozione, nessuna modifica a `STATO_PROGETTO.md` o `MANIFEST.json`.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_5_Condizioni_Risorse_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_5_Condizioni_Risorse_CANDIDATO.html)
- [MioCiv_Atlante_v5_6_Effetti_Risorse_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_6_Effetti_Risorse_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_18_Effetti_Risorse_Atlante_v5_6_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_18_Effetti_Risorse_Atlante_v5_6_CANDIDATO.html)
