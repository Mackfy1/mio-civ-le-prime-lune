# Mio Civ — Rapporto tecnico candidato Atlante v5.9 / Gioco v1.62.21

**Data:** 19 ottobre 2026 · **Branch:** main · **CANDIDATI, NON PROMOSSI**

## Basi e provenienza

Consultati sul repository privato `Mackfy1/mio-civ-le-prime-lune`, prima dello sviluppo:
- `Documentazione/STATO_PROGETTO.md`
- `Documentazione/ISTRUZIONI_IA.md`
- `Documentazione/ARCHITETTURA.md`
- `MANIFEST.json`
- `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_8_Gioco_v1_62_20_CANDIDATO.md`

Base esatta: **Gioco v1.62.20** blob `e0be1fe13b62a8560d68dce882a36442e559874a`, **Atlante v5.8** blob `c40fd8a9abf1473f8976239eefdf54a04c8ddcd5`, cataloghi base ed esempio v5.8 prelevati su `main`. Nessuna ricostruzione da memoria.

## Schema dichiarativo 2.6

Nuovo schema `miociv-unified-events/2.6`: ogni evento `registry` presenta anche `activation`:
```json
"activation": {"mode":"repeat","chance":100,"cooldownDays":3,"maxOccurrences":3}
```

- `mode`: `once` oppure `repeat`.
- `chance`: intero da 0 a 100, probabilità per alba in cui le condizioni sono soddisfatte e la ricorrenza è permessa. 0% = mai, 100% = sempre.
- `cooldownDays`: intero da 0 a 365. Conta la distanza minima tra l'ultima **risoluzione** e la successiva attivazione. Non è mai possibile riattivare lo stesso evento nella stessa alba: con 0 si ammette l'alba successiva; con 3, tre albe dopo la risoluzione.
- `maxOccurrences`: intero da 1 a 50; per `once` dev'essere 1. L'interfaccia crea ricorrenze a partire da 2. Il limite conta anche un'occorrenza in sospeso.
- I quattro campi sono esatti e validati. Nessuna esecuzione da JSON. I 15 eventi `native-presentation` nel catalogo dimostrativo restano protetti e non ricevono questi controlli.
- **Retrocompatibilità:** cataloghi 2.0–2.5 normalizzati in 2.6 con `activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1}`, quindi non diventano improvvisamente ricorrenti. Morale, risorse regionali e demografia (2.3–2.5) conservano le precedenti semantiche.

## Motore Gioco

- **`EventSchedule59`**: contratto chiuso condiviso con l'Atlante, determinazione di eleggibilità e probabilità pseudo-casuale da seme mondo + ID + alba; nessun nuovo numero casuale per F5. Il sorteggio è indipendente dall'ordine dei candidati.
- **`EventLab.evaluateNow`**: esamina condizioni precedenti, limiti di frequenza, presenza di pending e probabilità. Tra gli eleggibili favorisce chi non è mai stato attivato e quelli attivati meno recentemente, evitando che una ricorrenza monopolizzi tutte le albe.
- **Registro delle occorrenze:** mantenuta la chiave principale del ledger per ID evento e aggiunti `count`, `lastTriggeredDay`, `lastResolvedDay` e `history` (massimo 50 voci). Ogni occorrenza ha una propria chiave `registry:<id>:<numero>`; le memorie di scelte passate conservano `choiceId`, `resourceChanges` e `demographicChanges`.
- **Decisioni e cronache:** inserimento atomico su una **copia dello stato**, inclusi feed, ledger e pending; `localStorage.setItem` avviene prima dell'assegnazione a `S`. Il `commit` verifica l'esatta chiave dell'occorrenza e rifiuta scelte già risolte, mantenendo gli effetti precedenti. Le cronache `delivery=chronicle` possono ricorrere senza creare un pending.
- **Migrazione del ledger:** un vecchio evento completato senza `count` vale come occorrenza n. 1. Lo storico legacy viene incorporato quando si crea una ricorrenza successiva. Il default `once` lo blocca come prima.
- **Interfaccia Gioco:** stato attivabile/in attesa, conteggio occorrenze, soglie e motivo del blocco nel pannello tecnico; resta il pannello per attivare/sospendere eventi nuovi.

## Atlante

- Editor guidato con menu `Una sola volta / Ripetibile`, probabilità, intervallo in albe e limite.
- Anteprima dell'attivazione con alba simulata, numero di attivazioni precedenti e giorno di ultima risoluzione; controllo dichiarativo e sorteggio dimostrativo deterministico. Il seme dell'anteprima non coincide necessariamente con quello della partita reale, quindi un esito numerico casuale non è una previsione sicura del Gioco.
- Salvata nuova chiave locale `miociv-atlante-catalogo-v59`; recupero conservativo delle precedenti v58, v57, v56, v44 senza cancellarle.
- Catalogo base: **16 eventi** (nativi e precedente registro). Dimostrazione: **24 eventi**, con nuovi `piogge-di-stagione-v59` (decisione ripetibile, 100%, intervallo 3 albe, massimo 3) e `tracce-nella-notte-v59` (cronaca ripetibile, 15%, intervallo 5 albe, massimo 4).

## Test realmente eseguiti

**Prove statiche e di contratto:**
- Parsing V8 di tutti gli script JS e JSON incorporati degli HTML effettivamente pubblicati — PASS.
- Identità testuale del validatore e dello scheduler nei due HTML — PASS.
- Convalida catalogo base 16 eventi, demo 24 eventi e importazione conservativa degli schemi 2.0–2.5 — PASS.
- Probabilità 0/100, sorteggio deterministico dopo reload, cooldown, limite, pending, migrazione ledger, rifiuto di configurazioni non valide — PASS.
- **19/19 moduli fondamentali originali invariati** confrontati con la base Gioco v1.62.20: WorkCustom, WorkCohorts, NutritionCohorts, FoodDistributionEngine, HungerEngine, SocialEngine, PredatorIncidentEngine, EventAdapter, NativeSlots, NativeNarratives, UnifiedEventDispatcher, CivEngine, DemographyV119, DemographySex, FaunaEngine, WorkEngine, RegionEngine, OriginEngine, NativeContracts53. Un primo test a delimitazione larga segnalava NativeContracts53 erroneamente, perché includeva il nuovo scheduler subito dopo; delimitando esattamente il corpo del modulo il confronto è risultato uguale. Totale controlli corretti: **50/50 PASS**.

**26/26 test di runtime V8 sulla routine reale `EventLab.evaluateNow` e `EventLab.commit` estratta dal Gioco candidato pubblicato**, con mock espliciti soltanto per salvataggio/browser e dipendenze circostanti:
- tre cicli di decisione 1→2→3, contabilità delle scorte 10→12→14→16, chiavi progressive, storico fino a tre voci;
- blocco nella stessa alba, cooldown di due albe, limite e modalità evento singolo;
- cronaca automatica fino al limite, senza attivazione di pending;
- priorità agli eventi ancora ineseguiti, per prevenire monopolio dei ricorrenti;
- un pending impedisce nuove scelte;
- evento iniziale e decisione con salvataggio fallito non mutano `S`;
- ricaricamento simulato del salvataggio e rifiuto del secondo commit;
- conversione di un ledger storico senza contatore a occorrenza 2.

**Totale: 76/76 controlli statici/isolati e runtime V8 con fixture superati.**

**NON ESEGUITI:** test di apertura HTML completo nel browser e interazione automatica con i menu, F5 su salvataggi reali personalizzati, tutte le combinazioni di evento predator/expedition, simulazione integrata sulla nuova versione, stress su più centinaia di albe. Le prove da 100 e 360 albe restano sospese su richiesta dell'utente.

## Rischi, limiti e compatibilità

1. La probabilità viene valutata nelle albe eleggibili, non impone una frequenza temporale garantita. Le cronache rare possono non apparire per molte albe.
2. Il ciclo standard valuta un nuovo evento `registry` per alba. In caso di più eventi eleggibili seleziona il più arretrato; non promette di mostrarli tutti nella stessa alba.
3. Storico limitato a 50 occorrenze per ID. Il limite è coerente col massimo configurabile: non cresce indefinitamente con una partita.
4. Le decisioni ricorrenti devono concludersi prima che il Gioco possa avanzare, secondo la regola già esistente.
5. Il ledger in singolo salvataggio impedisce doppi commit; non ci sono transazioni concorrenti fra schede differenti che modificano lo stesso `localStorage`.
6. Per il nome di un evento/ID già esistente la storia precedente resta registrata: modificare i testi del catalogo non azzera il contatore. Per ottenere un evento distinto usare un ID distinto.
7. Nessuna variazione a coorti, debito nutrizionale, cacciatori, riserve protette, lavoro, fauna, spedizioni o handler nativi.

## Prova manuale minima consigliata

1. Scaricare Atlante v5.9, importare JSON dimostrativo 2.6, selezionare «Piogge sulla valle». Verificare 100%, limite 3, intervallo 3 albe nell'editor e anteprima con `Attivazioni precedenti`.
2. Esportare il JSON, importarlo in Gioco v1.62.21, attivare gli eventi nuovi.
3. Durante le albe, risolvere **tre** volte la scelta «Raccogliere legname»: per ogni singola risoluzione il legname dell'insediamento principale aumenta di **+2**. La seconda occorrenza non può partire prima di tre albe dalla risoluzione della prima; terza nello stesso modo. Dopo la terza non deve più apparire.
4. Ricaricare con F5 fra due occorrenze e verificare che count e cooldown siano mantenuti. Provare anche le «Tracce nella notte» ma **non** attendersi un giorno predeterminato, essendo al 15%. Se si vogliono provare più rapidamente le ricorrenze, importare una copia di catalogo con probabilità 100%, limite 2 e cooldown 0, usando l'editor (senza codice).
5. Su una copia del salvataggio, caricare un vecchio catalogo 2.5 e verificare che non inizi a ripetere automaticamente gli eventi già conclusi.

## Artefatti GitHub

- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Ricorrenze_Atlante_v5_9_CANDIDATO.html`
- `Atlante/Candidati/MioCiv_Atlante_v5_9_Ricorrenze_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_9_RICORRENZE_CANDIDATO.json`
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_9_RICORRENZE_CANDIDATO.json`
- `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_9_Gioco_v1_62_21_CANDIDATO.md`

Rollback: tornare ad Atlante v5.8 e Gioco v1.62.20. I cataloghi 2.6 non devono essere importati nelle versioni candidate precedenti.

**Versioni ufficiali inalterate: Gioco v1.61, Atlante v3.1. Non modificati `STATO_PROGETTO.md`, `MANIFEST.json`, file ufficiali. Nessuna promozione.**


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_9_Ricorrenze_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_9_Ricorrenze_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_21_Ricorrenze_Atlante_v5_9_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Ricorrenze_Atlante_v5_9_CANDIDATO.html)
