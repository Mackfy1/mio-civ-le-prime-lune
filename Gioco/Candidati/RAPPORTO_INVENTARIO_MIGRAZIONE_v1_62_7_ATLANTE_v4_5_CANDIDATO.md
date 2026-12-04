# Mio Civ — inventario 43 eventi e prima migrazione nativa · Atlante v4.5 / Gioco v1.62.7 · CANDIDATO

**Data:** 19 ottobre 2026 · **Repository:** `Mackfy1/mio-civ-le-prime-lune` ramo `main` · **NON UFFICIALE**.

## Conferma ricevuta dall'utente

L'utente riferisce **6/6 test manuali superati** sulla coppia candidata precedente **Atlante v4.4.1 / Gioco v1.62.6**. Questo riscontro riguarda la precedente coppia e non costituisce una prova browser della v4.5/v1.62.7. Non sono stati modificati `Documentazione/STATO_PROGETTO.md`, `MANIFEST.json` o gli HTML ufficiali. Ufficiali invariati: **Gioco v1.61, Atlante v3.1**.

## Fonti autorevoli ricontrollate

- `Documentazione/STATO_PROGETTO.md`, blob `6a70f9ef17fa35303091b69303265b4f08e19397`.
- `Documentazione/ISTRUZIONI_IA.md`, blob `96f1a122cf365bc8ce5d4be46f0fbe0e129f65e2`.
- `Documentazione/ARCHITETTURA.md`, blob `0d4eb6e706d84ad2ec34fb3768045d3707058a2a`.
- `MANIFEST.json`, blob `3e8671a23a7f9a073b8965112e2de49f74f3d180`.

**Base esatta del lavoro:** Atlante v4.4.1 `Atlante/Candidati/MioCiv_Atlante_v4_4_1_Catalogo_Unificato_CANDIDATO.html`, blob `718a88ac519337245aae938822dbe748f08c5511`; Gioco v1.62.6 `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_6_Catalogo_Unificato_Atlante_v4_4_1_CANDIDATO.html`, blob `dc52090de1df253738179841669d2adf9ac2442a`; JSON v4.4 `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_4_CATALOGO_CANDIDATO.json`, blob `22ec7f8e03e5268faf3583e97372031fdd036e9f`.

## Nuove candidate complete su GitHub

- **Atlante v4.5**: `Atlante/Candidati/MioCiv_Atlante_v4_5_Cronache_Native_CANDIDATO.html`, blob `aa3fb3fe7256264ed6e6bf7aad56a20e272b662c`.
- **Gioco v1.62.7**: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_7_Cronache_Native_Atlante_v4_5_CANDIDATO.html`, blob `f6bc74849569a725ac1fd040e6b188865e082bf0`.
- **Catalogo v4.5**: `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_5_CRONACHE_NATIVE_CANDIDATO.json`, blob `e72e24dae034fe403ffa8207974c6f3604ede739`.
- **Inventario in JSON di sola documentazione**: `Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_5_CANDIDATO.json`.
- **Inventario leggibile in Markdown**: `Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_5_CANDIDATO.md`.

## Inventario: che cosa sono davvero le 43 voci

I registri `NATIVE_SLOT_REGISTRY` dell'Atlante e `NativeSlotRegistry` del gioco risultano **identici** e contengono 43 ID. Di questi, **20 hanno almeno una scelta**, **23 non hanno scelte** (segnali, cronache, prologhi, tutorial, osservazioni automatiche, resoconti). Non tutti sono eventi risolvibili tramite il dispatcher. Il JSON d'inventario è `miociv-native-inventory/1.0`, dichiarato audit-only e **non** importabile nel gioco.

Il gruppo nuovo migra soltanto due eventi **narrativi** senza scelte:
- `la-vita-segue-il-suo-corso` — cronaca che il ciclo nativo scrive alle albe multiple di 28;
- `prelievo-scorte-spedizione` — cronaca generata dopo l'apertura di scorte per una spedizione.

Questi due ID sono aggiunti al catalogo nel modo `native-presentation`, con `choices:[]`, `resolution.mode:'none'` e contratto `activation: {mode:'native',engine:'note',key:<titolo originale>}`. **La dichiarazione del contratto non programma alcuna nuova attivazione.** Il motore continua a decidere quando nasce la cronaca e a gestire scorte, spedizioni e alimentazione.

Totale del catalogo: **7 voci native presentazionali** (5 vecchie + 2 nuove) e **1 evento registry eseguibile** (`laboratorio-fuoco`). Rimangono **36 voci native** da migrare, non tutte come eventi decisionali.

## Modifiche applicate

1. **Atlante:** i due record sono aggiunti al JSON canonico incorporato e all'editor esistente. Il titolo predefinito `{{originale}}` conserva eventuali personalizzazioni `NativeSlots`; l'elenco editor mostra il nome runtime leggibile. Non sono stati introdotti nuovi comandi o un secondo editor.
2. **Gioco:** `UnifiedEvents.chronicle(type,title,value,region,originalTitle)` identifica genericamente le cronache native presenti nel catalogo mediante il titolo runtime originale (non quello già alterato da NativeSlots) e applica soltanto titolo/testo. `note()` passa il titolo originale come quinto argomento, poi continua a scrivere nel medesimo feed e applica `NativeNarratives.chronicle`. Il resto di `note()` è invariato.
3. **Validatore v2 condiviso:** baseline dei cinque nativi storici sempre obbligatoria; le due nuove cronache sono aggiunte automaticamente se si importa un catalogo 2.0 precedente che ne era privo. Le nuove definizioni sono protette da `kind`, `runtime`, `activation`, `resolution`, ID ed eventuale ordine delle scelte. Si preservano versioni e testi personalizzati dei primi cinque. Il limite esplicito rimane **massimo 95 nuovi eventi registry**. L'eventuale assenza dei due record nel vecchio catalogo non cancella l'unico evento registry già definito.
4. **Compatibilità:** `unifiedEventsData` con i cinque contratti v1.1 rimane invariato per convertire i vecchi file tramite `UnifiedCatalog44.importable`. L'input canonico resta `miociv-unified-events/2.0`, JSON di soli dati. Le implementazioni `NativeSlots`, `EventLab`, `UnifiedEventDispatcher` e `EventAdapter` non sono riscritte.

## Test realmente eseguiti

**23/23 test statici e isolati superati** sulla nuova revisione, con il vero validatore e il codice reale di `UnifiedEvents` eseguiti in isolamento JS:

- JSON incorporato in Atlante, Gioco e file canonico esattamente identico.
- Sintassi JavaScript degli script HTML valida (5 Atlante + 1 Gioco).
- I 43 ID nel registro restano intatti; le 5 definizioni native precedenti risultano identiche ai record v4.4.
- Catalogo 7 native / 1 registry valido; vecchio JSON 5 native / 1 registry accettato e arricchito, mantenendo testi preesistenti.
- Rifiuto della manipolazione dei contratti native, di ID duplicati e dell'assenza di uno dei cinque contratti storici.
- Entrambe le nuove cronache hanno comportamento predefinito trasparente: stesso titolo e stesso testo.
- Il titolo già personalizzato dal vecchio `NativeSlots` non viene sovrascritto dal default `{{originale}}`.
- Modifiche al titolo o testo della nuova cronaca nel catalogo cambiano il contenuto presentato, non la logica di emissione.
- Una cronaca con titolo non riconosciuto e un avviso di altro tipo rimangono invariati.
- Controllati gli handler/registry storici, presenza della precedente catena `NativeSlots.chronicle` / `NativeNarratives.chronicle` e assenza di nuove operazioni registry.

**Non eseguiti:** prova completa in browser della nuova coppia, download/import reali, simulazione integrata del calendario fino all'alba 28, creazione di una spedizione con apertura scorte, regressione lunga delle popolazioni, prove fra tab concorrenti, confronto visivo. La serie V8 è isolamento parziale: non certifica tutti i flussi del gioco. Per la nuova candidata **nessun test manuale può essere segnato come superato** finché non è svolto.

## Collaudo manuale consigliato, rapido

1. Aprire **Atlante v4.5**; nel catalogo sono disponibili `La vita segue il suo corso` e `Provviste aperte per un viaggio`. Modificare il testo della prima inserendo una frase riconoscibile e lasciando `{{originale}}` dove necessario.
2. Esportare l'unico JSON e verificare **8 record** (7 nativi e 1 registry).
3. Aprire **Gioco v1.62.7** con una nuova partita, importare il catalogo da **Impostazioni → Gestisci catalogo unico eventi**. Non è necessario attivare gli eventi registry per visualizzare la personalizzazione delle cronache.
4. Superare il giorno 28, completando eventuali decisioni pendenti: la cronaca `La vita segue il suo corso` deve usare il testo personalizzato **una sola volta per ciascuna emissione nativa**; non deve apparire come decisione obbligatoria.
5. Se possibile, aprire le scorte per una spedizione e verificare la cronaca `Provviste aperte per un viaggio` con la versione originale (nessuna modifica a risorse/decisioni); poi personalizzare il titolo e verificare.
6. Reimportare, per controllo di compatibilità, il catalogo v4.4 della versione precedente e verificare che il gioco aggiunga i due record predefiniti, preservando il ledger delle scelte già concluse e senza rieseguire il consiglio del fuoco.
7. Controllare un caso nativo `La Prima Voce` e un giorno ordinario senza cronache speciali, per intercettare regressioni di presentazione.

## Rischi, alternative e rollback

- Il cambiamento agisce solo al momento della **nuova emissione**: i record già scritti nel feed non vengono riscritti.
- Una personalizzazione esplicita del nuovo catalogo avrà precedenza sui testi `NativeSlots`; il **default** `{{originale}}` rimane non invasivo.
- La partita salvata nello stesso profilo browser può contenere versioni diverse del catalogo candidate. Per una prova pulita usare una nuova partita e fare un backup del salvataggio precedente.
- Schede del gioco concorrenti sul medesimo localStorage restano un rischio.
- Le 36 voci residue non vanno convertite automaticamente: segnali dinamici, tutorial e osservazioni di spedizione devono restare sotto i motori che li generano. Il gruppo successivo consigliato è un piccolo sottogruppo di segnali non decisionali, **solo dopo il collaudo della v4.5**.

**Rollback:** tornare ai file candidati `Atlante v4.4.1` / `Gioco v1.62.6`, conservati su GitHub, ed eventualmente reimportare il JSON v4.4. L'ufficiale resta fermo a Gioco v1.61 e Atlante v3.1; nessuna promozione.

## Controllo aggiuntivo dopo il primo audit

Corretto in `UnifiedEvents.chronicle` il caso del titolo storico già personalizzato da `NativeSlots`: se il titolo del catalogo è ancora quello originale, non deve sovrascrivere il titolo ricevuto dal bridge stabile. Se il catalogo contiene invece un titolo esplicitamente diverso, prevale l’Atlante. **Sette ulteriori test isolati PASS**: cronaca predefinita, patch su vecchia cronaca, prevalenza della modifica esplicita del catalogo, precedenza sulla nuova cronaca, assenza di mutazioni di stato e sintassi script. **Blob finale del gioco:** `f6bc74849569a725ac1fd040e6b188865e082bf0`.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_4_1_Catalogo_Unificato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_4_1_Catalogo_Unificato_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_6_Catalogo_Unificato_Atlante_v4_4_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_6_Catalogo_Unificato_Atlante_v4_4_1_CANDIDATO.html)
