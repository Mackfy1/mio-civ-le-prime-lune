# Mio Civ — Catalogo Unificato v4.4.1 / Gioco v1.62.6 — RAPPORTO CANDIDATO

**Data:** 19 ottobre 2026. **Repository:** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`. **Stato:** NON UFFICIALE.

## Fonti controllate

- `Documentazione/STATO_PROGETTO.md` (blob `6a70f9ef17fa35303091b69303265b4f08e19397`).
- `Documentazione/ISTRUZIONI_IA.md` (blob `96f1a122cf365bc8ce5d4be46f0fbe0e129f65e2`).
- `Documentazione/ARCHITETTURA.md` (blob `0d4eb6e706d84ad2ec34fb3768045d3707058a2a`).
- `MANIFEST.json` (blob `3e8671a23a7f9a073b8965112e2de49f74f3d180`).

**Ufficiali invariati:** gioco v1.61, Atlante v3.1 e manifest. **Nessuna promozione.**

## Stato effettivo delle candidate precedenti

Sono stati recuperati dal repository i file che nella chat precedente risultavano ancora in lavorazione, e quindi non considerati automaticamente collaudati:

- Atlante v4.4: `Atlante/Candidati/MioCiv_Atlante_v4_4_Catalogo_Unificato_CANDIDATO.html` — blob `be409c13258fda66a14e5ed9a4237f8a78736e8c`.
- Gioco v1.62.5: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_5_Catalogo_Unificato_v4_4_CANDIDATO.html` — blob `c44de88e0d6aca12bceb66758a451e206a7ada86`.
- Catalogo canonico v4.4: `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_4_CATALOGO_CANDIDATO.json` — blob `22ec7f8e03e5268faf3583e97372031fdd036e9f`.

Il catalogo contiene **6 eventi**: cinque native-presentation (`prima-voce`, `uno-molti`, `predatore-caccia`, `sped-sentiero`, `un-animale-nei-dintorni`) e un evento registry (`laboratorio-fuoco`). I 5 eventi mantengono i rispettivi handler nativi, i contratti, il numero, gli ID tecnici e l'ordine delle scelte.

## Nuova revisione e hash

- `Atlante/Candidati/MioCiv_Atlante_v4_4_1_Catalogo_Unificato_CANDIDATO.html` — blob `718a88ac519337245aae938822dbe748f08c5511`.
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_6_Catalogo_Unificato_Atlante_v4_4_1_CANDIDATO.html` — blob `dc52090de1df253738179841669d2adf9ac2442a`.
- **JSON canonico immutato**: `Atlante/Unificati/MioCiv_Eventi_Unificati_v4_4_CATALOGO_CANDIDATO.json` — blob `22ec7f8e03e5268faf3583e97372031fdd036e9f`.

La revisione usa soltanto file candidati nuovi, senza sovrascrivere i precedenti. Il catalogo è incorporato nell'Atlante e nel gioco e può essere esportato come documento autonomo (modifiche successive nell'editor browser NON modificano automaticamente il file sul repository).

## Correzioni mirate

1. **Unico formato canonico** `miociv-unified-events/2.0`: `S.unifiedCatalog` contiene le definizioni native e registry; `S.eventLab` conserva soltanto `enabled` e `ledger`. Le viste `UnifiedCatalogRules44.asNative` e `asRegistry` sono derivate, non sorgenti persistenti concorrenti.
2. **Niente archivio parallelo della presentazione**: `UnifiedEvents.current()` deriva sempre dal catalogo della partita; `UnifiedEvents.manager()` rimanda al catalogo; i vecchi toggle, reset e salvataggi separati non sono più un secondo percorso attivo. `UnifiedEvents.install()`, se invocato da un vecchio flusso, converte/install(a) nel catalogo unico.
3. **Importazione legacy esplicita e non automatica**: `UnifiedCatalog44.importable()` accetta lo schema canonico v2. Può convertire `miociv-unified-events/1.0` e `/1.1` aggiornando i cinque nativi senza cancellare gli eventi registry; `miociv-event-lab/0.2` viene convertito/accorpato per ID, preservando i nativi. L'utente deve confermare; la conversione disabilita nuove attivazioni fino al toggle manuale. Il vecchio laboratorio `0.1` preview-only viene rifiutato, insieme a JSON arbitrari (progetti editor, salvataggi ecc.). Le operazioni restano whitelist e non si esegue JavaScript da JSON.
4. **Eliminata la falsa soglia di otto eventi**: il validatore identico di Atlante e gioco accetta ora fino a 95 eventi registry oltre alle cinque native-presentation. I limiti di importazione a 400 KB e le restrizioni sulle operazioni rimangono.
5. **Collisioni fra pacchetti**: l'import del vecchio `miociv-event-pack/2.0` rifiuta ID già presenti nel catalogo o nel ledger; il sistema legacy resta disponibile per compatibilità e richiede conferma separata. Il suo motore storico non è stato riscritto.
6. **Cronaca associata all'identificativo reale**: al momento della creazione di una decisione registry il feed registra `registryEventId`. La risoluzione trova prioritariamente quel record e non soltanto un titolo potenzialmente duplicato. È mantenuto un fallback per decisioni pendenti già create senza questa proprietà.
7. **Interfaccia di anteprima del laboratorio**: il pannello storico ora rinvia al nuovo catalogo per l'importazione; i dati simulati provengono dalla vista registry di `S.unifiedCatalog`. Nessun effetto della simulazione modifica lo stato.
8. **Conservazione ledger**: aggiornare/importare un nuovo catalogo non azzera `S.eventLab.ledger`; `UnifiedCatalog44.install()` e il commit continuano a gestire scritture fallite con rollback, blocco degli eventi pendenti ed effetto una volta per occorrenza.

## Esiti dei test tecnici

**Sulla coppia originale v4.4/v1.62.5**: 17/17 controlli statici e isolati superati, tra cui correttezza JSON incorporati, validatori equivalenti, coerenza con il registro delle 43 schede native, rifiuto contratti alterati/operazioni non consentite, sintassi script.

**Sulla nuova revisione v4.4.1/v1.62.6**: 23/23 prove statiche e isolate superate, con funzioni reali `UnifiedCatalogRules44`, `UnifiedCatalog44`, `EventLabRules`, `EventLab` e `UnifiedEvents` eseguite in V8 con stato/localStorage simulati:

- Sintassi degli script HTML (5 dell'Atlante, 1 del gioco).
- Catalogo incorporato identico nei due HTML e nel JSON del repository.
- Validatori identici fra editor e gioco; ID/ordine delle scelte native coerenti.
- 20 eventi registry accettati; oltre 95 respinti.
- Import v2, conversione legacy native 1.1 e laboratorio 0.2, esclusione del 0.1 e di JSON estranei.
- Operazioni estranee rifiutate.
- Aggiornamento catalogo preserva `ledger`, disabilita nuove attivazioni, salva; rollback se localStorage fallisce.
- `UnifiedEvents.current()` restituisce la vista del catalogo.
- Alba sotto soglia: nessuna attivazione; alba idonea: pending registrato.
- Feed con `registryEventId`; scelta ascoltare: morale 53→55, ledger done, pending null.
- Seconda risoluzione stesso ID negata; ricaricamento snapshot non riattiva.
- Fallimento scrittura durante commit lascia in memoria morale e pending invariati.
- Confronto esatto fra versione di partenza e nuova nei blocchi `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, `FoodDistributionEngine`, `SocialEngine`, `PredatorIncidentEngine`, `WorldGen`, `FaunaEngine`.

**Da NON attribuire ai test**: avvio browser e navigazione reale dell'editor, selettore file e download, prova manuale completa nel gioco, più finestre concorrenti, regressioni lunghe di tutti i sistemi economici, fauna, demografia, spedizioni e nutrizione. Test V8 isolati non equivalgono a browser reale o regressione esaustiva.

## Limiti architetturali e rischi

- Solo **5 dei 43 eventi originali** hanno un contratto nativo nel nuovo catalogo. Gli altri 38 non sono migrati, e la baseline è volutamente bloccata a 5; serve una migrazione incrementale, non un incremento automatico del numero di handler.
- Gli eventi registry supportano per ora `day.gte`, `population.gte`, `morale.lte`; conseguenze `morale.delta` e `chronicle.add`. Varianti registry e collegamenti condizionali fra eventi non sono ancora implementati. Le varianti di fase per la spedizione nativa restano presentazionali.
- Il laboratorio dell'Atlante simula condizioni con valori di esempio, non con una partita collegata in tempo reale.
- I cinque eventi originari continuano ad applicare le loro conseguenze tramite gli handler originali: il catalogo ne possiede la presentazione ma **non** la meccanica arbitraria. Nessuna duplicazione delle conseguenze native è consentita.
- `EventAdapter` e import legacy restano percorsi di compatibilità espliciti. Esistono potenzialmente più formati storici leggibili, ma non più due archivi v4 indipendenti per le sei definizioni del nuovo catalogo. I pacchetti legacy con ID diversi sono ancora eseguibili dopo conferma: una loro migrazione completa è un'attività distinta.
- Scrittura singola localStorage non protegge l'uso simultaneo da schede/browser concorrenti; testare sempre con una sola partita aperta.
- Il salvataggio partita `miociv-v162-unified-pilot-local` è condiviso con la linea candidata precedente, non con v1.61; per prove pulite iniziare nuova partita e conservare un export di backup.
- Importare un nuovo catalogo preserva ID risolti nel ledger; riusare l'ID non deve riattivare conseguenze già eseguite.

## Test browser consigliato

1. Aprire **Atlante v4.4.1**, scegliere un evento nativo, cambiare solo un titolo; poi selezionare un evento registry e cambiare la condizione `day.gte`.
2. Salvare e usare **Esporta JSON unico**. Verificare schema `miociv-unified-events/2.0` con 6 o più eventi.
3. Aprire **Gioco v1.62.6** su nuova partita, Impostazioni → **Gestisci catalogo unico eventi v4.4** → **Importa catalogo unificato JSON**. Verificare conferma di importazione e cinque nativi / almeno un nuovo evento.
4. Premere **Attiva eventi nuovi in partita**, avanzare finché tutte le condizioni sono vere, chiudendo prima eventuali eventi nativi obbligatori.
5. Scegliere «Ascoltare»: attendersi `morale +2` (soglia 100) e cronaca una volta. Ricaricare, verificare mancata ripetizione e ledger done.
6. Modificare solo il testo del medesimo ID nell'Atlante, reimportare il catalogo, riabilitarlo e avanzare: lo stesso evento **non** deve riapparire; il ledger è preservato.
7. Importare come prova un vecchio `miociv-event-lab/0.2`: conversione esplicita con conferma, mai attivazione implicita. Un `0.1` deve essere rifiutato.
8. Verificare almeno una decisione nativa (es. La Prima Voce), una spedizione (viaggio/ritorno) e un'interazione con nutrizione e assegnazione reale dei cacciatori.

## Prossimo intervento consigliato

Confermare manualmente la coppia **v4.4.1/v1.62.6**. Poi predisporre un inventario tecnico di tutti i 43 eventi per motore, ID, condizioni, varianti, conseguenze e punti di chiamata, e migrare **un piccolo gruppo per volta** partendo dagli eventi narrativi di rischio minimo. Non rimuovere `NativeSlots`, `NativeNarratives` e gli handler finché la regressione non abbia dimostrato parità funzionale.

**Rollback:** Atlante v4.4 / Gioco v1.62.5 restano disponibili sotto i percorsi precedenti; per test già validati manualmente rimane la coppia Atlante v4.3 / Gioco v1.62.4. Nessuna versione ufficiale è stata modificata.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v4_4_1_Catalogo_Unificato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_4_1_Catalogo_Unificato_CANDIDATO.html)
- [MioCiv_Atlante_v4_4_Catalogo_Unificato_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v4_4_Catalogo_Unificato_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_5_Catalogo_Unificato_v4_4_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_5_Catalogo_Unificato_v4_4_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_6_Catalogo_Unificato_Atlante_v4_4_1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_6_Catalogo_Unificato_Atlante_v4_4_1_CANDIDATO.html)
