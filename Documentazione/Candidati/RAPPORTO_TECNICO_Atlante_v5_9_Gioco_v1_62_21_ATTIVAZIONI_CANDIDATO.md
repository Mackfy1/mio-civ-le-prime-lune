# Rapporto tecnico — variante candidata v5.9 / v1.62.21 — ATTIVAZIONI

**19 ottobre 2026 · Branch main · Non promossa.**

> **Attenzione:** al momento della pubblicazione esiste già sul branch main un diverso rapporto tecnico `RAPPORTO_TECNICO_Atlante_v5_9_Gioco_v1_62_21_CANDIDATO.md` che descrive un'altra implementazione (campo `activation`, cooldown dalla risoluzione e 24 eventi dimostrativi). Questa variante, creata separatamente, usa il campo `activationPolicy`, cooldown dall'attivazione e 25 eventi dimostrativi. **Non trattare le due implementazioni come intercambiabili, né fondere i relativi HTML e JSON.** In attesa di una riconciliazione tecnica, entrambe restano candidate non ufficiali.

## Fonti

Letti prima delle modifiche: `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json` e rapporto della coppia v5.8/v1.62.20.

Base Atlante v5.8: `Atlante/Candidati/MioCiv_Atlante_v5_8_Demografia_CANDIDATO.html`, blob `c40fd8a9abf1473f8976239eefdf54a04c8ddcd5`.

Base Gioco v1.62.20: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_20_Demografia_Atlante_v5_8_CANDIDATO.html`, blob `e0be1fe13b62a8560d68dce882a36442e559874a`.

## Contratto

Schema `miociv-unified-events/2.6`, per eventi nuovi:

```json
{"activationPolicy":{"repeat":"repeat","probability":25,"intervalDays":3,"maxOccurrences":5}}
```

`repeat`: `once` o `repeat`. `probability`: intero 0–100. `intervalDays`: intero 0–7200, **dall'ultima alba di attivazione**. `maxOccurrences`: intero 1–1000 o `null` per ripetizioni illimitate. Un evento unico richiede intervallo 0 e massimo 1.

Cataloghi 2.0–2.5 normalizzati come **unici, probabilità 100%, intervallo 0, massimo 1**. Eventi nativi protetti invariati.

## Interventi

- Validatore `UnifiedCatalogRules44` sincronizzato in entrambi gli HTML.
- `EventLab.history`, `EventLab.eligibility`, `EventLab.probability`, `EventLab.evaluateNow`, `EventLab.event`, `EventLab.commit` modificati nel Gioco. Generazione deterministica da `WorldGen.rng` con sottoseme mondo/evento/alba, senza consumare RNG della simulazione. Rotazione dell'ordine di valutazione per alba. Massimo un evento del laboratorio per alba. Chiavi storiche `registry:<id>:<n>` dopo la prima occorrenza, mantenendo il primo record legacy per ID.
- Attivazione e feed preparati su copia dello stato e scritti su `localStorage`; in caso di errore ripristinato l'oggetto `S`. Il commit conserva l'applicazione atomica delle conseguenze su copia e salva prima dell'assegnazione a `S`. La decisione viene associata a `registryOccurrenceKey`.
- `normalizeSave`: pending recuperato tramite chiave occorrenza.
- Interfaccia Atlante: ripetibilità, probabilità, intervallo, limite massimo, anteprima ipotetica. Chiave nuova `miociv-atlante-catalogo-v59` con recupero da v58.
- Catalogo base 16 eventi; dimostrazione 25 eventi. Demo aggiunti: `ciclo-braci-v59` (cronaca ricorrente, 100%, 3 albe, illimitata), `segno-raro-v59` (decisione ricorrente, 5%, 2 albe), `assemblea-limitata-v59` (decisione ricorrente, 75%, 4 albe, massimo 3). `laboratorio-fuoco` resta unico.

## Verifiche eseguite

**PASS:** parsing JavaScript di ogni script non JSON dei due HTML, parsing di ogni JSON incorporato, 18 test JavaScript isolati: schemi base/demo 2.6, 6 conversioni dichiarative storiche 2.0–2.5, 4 rifiuti di parametri illegali, 4 controlli di esempi, sincronizzazione dei validatori e conteggio degli script.

**NON ESEGUITI:** apertura in browser, F5 reale su pending e occorrenza successiva, test runtime delle routine `EventLab.evaluateNow/commit` estratte, rollback forzato del salvataggio, regressioni dei moduli di economia/nutrizione/demografia, confronto automatico di ogni modulo preservato e test con più schede. I 62 PASS della precedente coppia non sono attribuiti a questa.

La variante **non è certificata per l'uso con partite importanti** senza test manuali. Il ledger resta legato a localStorage della scheda/origine, senza transazioni cross-tab. Un evento raro può rimanere inattivo per molte albe. La modifica del catalogo non azzera lo storico.

## File della variante

- `Atlante/Candidati/MioCiv_Atlante_v5_9_Attivazioni_CANDIDATO.html`
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Attivazioni_Atlante_v5_9_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_9_ATTIVAZIONI_CANDIDATO.json`
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_9_ATTIVAZIONI_CANDIDATO.json`

## Mini test manuale

Su copia di partita: nell'Atlante importare il JSON dimostrativo, verificare `La cura delle braci` (100%, intervallo 3) e la configurazione di `Il patto delle tre assemblee` (75%, massimo 3). Esportare il JSON, importarlo nel Gioco, attivare gli eventi nuovi. Proseguire e verificare che nessuna cronaca ricorrente compaia due volte nella stessa alba. Alla decisione pendente, premere F5, risolvere una sola volta, premere di nuovo F5 e verificare assenza di doppia applicazione. Controllare che una seconda occorrenza non sostituisca la scelta storica precedente.

**Rollback:** tornare alla coppia v5.8/v1.62.20 e relativo catalogo 2.5. Nessuna modifica alle versioni ufficiali v1.61/v3.1, a `STATO_PROGETTO.md` o `MANIFEST.json`.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_8_Demografia_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_8_Demografia_CANDIDATO.html)
- [MioCiv_Atlante_v5_9_Attivazioni_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_9_Attivazioni_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_20_Demografia_Atlante_v5_8_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_20_Demografia_Atlante_v5_8_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_21_Attivazioni_Atlante_v5_9_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_21_Attivazioni_Atlante_v5_9_CANDIDATO.html)
