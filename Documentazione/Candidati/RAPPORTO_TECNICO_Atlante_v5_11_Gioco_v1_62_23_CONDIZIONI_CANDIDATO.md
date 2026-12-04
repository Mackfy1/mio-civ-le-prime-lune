# Mio Civ — Rapporto tecnico: blocco condizioni guidate
**19 ottobre 2026 · Atlante v5.11 / Gioco v1.62.23 · solo CANDIDATI, nessuna promozione**

## Obiettivo

Riutilizzare direttamente le letture reali di `EventAdapter.readParam` del Gioco già implementate, anziché duplicare le regole di calcolo delle condizioni nell'Atlante. Il nuovo editor offre menu guidati e formato strettamente dichiarativo `miociv-unified-events/2.8`.

**Sorgenti ufficiali lette su GitHub:** `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, rapporto tecnico v5.10/v1.62.22 e `MAPPATURA_MECCANICHE_GIOCO_ATLANTE_v5_10_CANDIDATO.md`.

**Base esatta:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html` (blob `56ab61e213e46a1d26c811e408c51b2801e47f58`) e `Atlante/Candidati/MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html`. Nessuna modifica a versioni ufficiali o candidate precedenti.

## Implementazione

- Nuovo `UnifiedConditionBridge511`, **identico in Gioco e Atlante**, limitato a **54 parametri** autorizzati dalle whitelist reali dell'`EventAdapter`. Per ogni parametro impone tipo numerico, booleano, enumerazione o insieme; ambito globale/regionale; operatore appropriato; target ammesso e limite alla magnitudine numerica.
- Il Gioco legge i parametri con `EventAdapter.readParam`, già esistente, senza copiarne le formule nel JSON. Se manca il valore, una regione selezionata non è abitata o la conoscenza non è disponibile, la condizione non passa (**fail closed**, anche per `ne` e `not_contains`).
- Nuova condizione `state.check` con sei campi esatti `op`, `param`, `compare`, `target`, `value`, `context`; `context` è riservato ed è attualmente la stringa vuota. Nessun codice JavaScript può essere importato come azione.
- `UnifiedCatalogRules44.clean` valida i nuovi tipi **solo** nello schema `miociv-unified-events/2.8`, impedisce ripetizioni della stessa combinazione parametro/target/confronto e continua a migrare i cataloghi `2.0–2.7`.
- `EventLabRules.preview` valuta nel Gioco le condizioni nuove e quelle legacy all'interno dello stesso evento. `EventLab.evaluateNow` continua a verificare condizioni, probabilità, decisioni pendenti e limite di una nuova attivazione per alba.
- Editor Atlante: scelta del parametro per nome e gruppo, confronto, destinazione, valore numerico o scelta guidata; supporta simultaneamente più condizioni di tipo `state.check`.
- Anteprima Atlante: i nuovi valori che dipendono dalla partita sono dichiarati «solo nella partita» e **non** sono simulati arbitrariamente tramite i vecchi campi di prova. Anteprima mostrata come *parziale* quando il risultato non è disponibile.
- Nuova chiave locale `miociv-atlante-catalogo-v511`, con recupero da v510 e versioni precedenti. Le chiavi storiche non sono eliminate.
- Cataloghi: base **16** eventi, dimostrativo **30** eventi, con cinque nuovi esempi su stagione, lavoro, feriti, decisione alimentare e conoscenza territoriale.

## Parametri non ancora esposti

La ricognizione v5.10 individuava 65 parametri autorizzati dall'adattatore. Per questo incremento ne vengono esposti 54. **Non sono ancora guidati**: `civ.evento_pendente` (banale durante la risoluzione), `civ.evento_completato` e `regione.fauna_conosciuta` (richiedono un contesto ID/specie), `civ.carestie_registrate`, `civ.esperienze_registrate`, `regione.cibo_accessibile`, `regione.autonomia` (letture con derivazioni/stato di supporto da verificare), più quattro enumerazioni prive di un contratto completo per i valori: `civ.cure`, `civ.istituzione`, `regione.terreno`, `regione.clima`.

**Le 54 condizioni nuove non sono 54 nuove meccaniche del Gioco:** sono accessi sicuri a parametri reali già previsti da `EventAdapter`. Non sono stati creati nuovi effetti. Le 25 schede native ancora non integrate nel nuovo catalogo restano fuori da questo incremento.

## Verifiche eseguite — 62/62 controlli positivi

**A. 34 test dichiarativi e strutturali (PASS):** cataloghi base/demo schema 2.8; migrazioni schemi 2.0–2.7; whitelist dei parametri e degli ambiti; tipi numerici, booleani ed enum; rifiuto di parametri non autorizzati, coercizioni, operatori incompatibili e target regionali impossibili; valutazione comparatori con assenza dei dati; controllo di 14 moduli preservati testualmente inalterati rispetto al Gioco v1.62.22.

**B. 17 test isolati di lettura reale (PASS):** estratti i corpi di `EventAdapter`, `UnifiedConditionBridge511`, `EventLabRules` dalla candidata pubblicata. Contesti sintetici: stagione corretta/errata, priorità di caccia, soglie feriti e morale regionali, diritto alimentare deciso, stato formativo, politiche di scorte e membership, condizioni miste legacy/nuove, insediamento non abitato, valori non disponibili e nessuna mutazione dell'oggetto `S` nelle letture provate.

**C. 11 test runtime isolati di attivazione/scelta (PASS):** estratti dalla candidata pubblicata gli stessi moduli con `EventLab.evaluateNow`, `EventLab.commit` e `EventSchedule59`; con dipendenze esterne simulate è stata verificata l'attivazione condizionata alla stagione, il blocco quando non è corretta, il pending conservato dopo serializzazione/ricaricamento simulati, una sola applicazione del morale, il divieto di due attivazioni nella stessa alba, la seconda occorrenza, il vincolo su feriti e regioni abitate, il rollback su errore di persistenza.

**D. Parsing completo (PASS):** analisi sintattica JavaScript degli script applicativi dei due HTML e parsing dei blocchi JSON incorporati prima della pubblicazione.

### Test non eseguiti

- **F5 in browser reale**, importazione ed esportazione attraverso finestre e file scaricati, e test completo UI con click.
- Simulazione integrata di una partita con tutti i sistemi economici, demografici, faunistici, lavorativi e le decisioni native.
- Salvataggi reali personali e letture esaustive di **ogni** parametro nelle proprie circostanze operative.
- Verifiche tra più schede browser; 100 e 360 albe rimangono volontariamente sospese.

I controlli isolati non certificano un collaudo end-to-end.

## Rischi, compatibilità e prossimi blocchi

1. I parametri effettivamente letti da `EventAdapter.readParam` mantengono i loro significati nativi. Nessuna assegnazione o modifica delle politiche avviene alla semplice lettura. È necessario continuare a verificare la purezza di ogni ramo del lettore prima di abilitarlo.
2. Le condizioni che richiedono dati non osservabili o target non abitati non si attivano: ciò evita eventi basati su informazioni mancanti ma richiede una comunicazione chiara nell'editor.
3. Alcuni parametri enumerati non hanno ancora il dominio completo modellato: sono volutamente esclusi, non sostituiti con input libero potenzialmente errato.
4. Il percorso legacy `miociv-event-pack/2.0` continua ad esistere, ma **questo incremento non lo fonde con il nuovo sistema di esecuzione**. Si riutilizza soltanto la sua capacità di leggere stato.
5. I cataloghi 2.7 vengono normalizzati a 2.8 al caricamento, senza attivare in loro nome nuovi eventi. Storico delle decisioni resta legato al Gioco e non al catalogo editoriale.
6. La prossima fase architetturale dovrebbe portare nel catalogo unificato azioni sociali/culturali già autorizzate e testarle su copie di stato prima di collegare lavoro e nutrizione.

## Prova manuale breve, su copia della partita

1. Aprire Atlante v5.11, importare il catalogo demo e aprire `Le priorità della caccia`: condizione `Priorità caccia almeno 2`.
2. Cambiare il confronto o il parametro usando i menu, poi esportare e reimportare il JSON schema 2.8.
3. Importare nel Gioco v1.62.23, abilitare il laboratorio e verificare gli eventi in relazione allo stato reale, senza duplicare scelte.
4. Per una decisione pendente, F5 prima e dopo la scelta: l'effetto deve essere applicato una sola volta.

## Artefatti

- `Atlante/Candidati/MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html`
- `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html`
- `Atlante/Unificati/MioCiv_Eventi_Unificati_v5_11_CONDIZIONI_CANDIDATO.json`
- `Documentazione/Candidati/ESEMPIO_CATALOGO_v5_11_CONDIZIONI_CANDIDATO.json`
- `Documentazione/Candidati/RAPPORTO_TECNICO_Atlante_v5_11_Gioco_v1_62_23_CONDIZIONI_CANDIDATO.md`

**Rollback:** utilizzare la coppia candidata v5.10/v1.62.22 e il relativo catalogo 2.7, previa copia dei salvataggi. Versioni ufficiali Gioco v1.61 / Atlante v3.1, `STATO_PROGETTO.md`, `MANIFEST.json` e candidate precedenti non modificate.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_10_Conciliazione_CANDIDATO.html)
- [MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_22_Conciliazione_Atlante_v5_10_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html)
