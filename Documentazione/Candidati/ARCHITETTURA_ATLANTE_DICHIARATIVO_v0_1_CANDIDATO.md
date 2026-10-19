# Mio Civ — Atlante dichiarativo: architettura proposta v0.1 (NON UFFICIALE)

**Data:** 19 ottobre 2026. **Base:** candidata Atlante v5.2 / Gioco v1.62.14 (test manuali v5.2 non ancora confermati). **Prima prova:** candidata Atlante v5.3 / Gioco v1.62.15. Questo documento descrive **la direzione architetturale**, non dichiara che tutte le funzioni siano già operative.

## Obiettivo

Consentire a una persona di creare e modificare **ogni tipologia di evento riconosciuta da Mio Civ** tramite interfaccia nell'Atlante, usando schede, opzioni e anteprime in italiano; il Gioco convalida le definizioni e interpreta esclusivamente istruzioni e operazioni tipizzate autorizzate. **Nessun JavaScript in JSON, nessun `eval`, nessuna seconda copia delle meccaniche native.**

## Separazione delle responsabilità

| Strato | Responsabilità |
|---|---|
| Atlante editor | Definizione, editor con campi contestuali, relazione tra condizioni/scelte/esiti, anteprime, controllo semantico e export/import |
| Catalogo dati | ID immutabili, tipo, testo/varianti, trigger e condizioni dichiarative solo quando supportate, scelte e operazioni tipizzate, metadati di compatibilità |
| Registro dei contratti del Gioco | Whitelist di slot/owner/handler e tipi ammessi, indipendente dalle istruzioni importate |
| Interprete Gioco | Validazione, contestualizzazione, controllo trigger, presentazione, dispatch e conseguenze autorizzate, log, salvataggi e idempotenza |
| Sistemi originali | Stato reale: demografia, risorse, coorti, nutrizione, economia, società, predazione e spedizioni |

**Vincolo:** un evento nativo già implementato continua a comparire quando lo decide il suo motore originale; una definizione `native-presentation` non può aggiungere azioni JSON né generare un secondo trigger. I nuovi eventi dichiarativi potranno usare solo operazioni con handler esplicitamente approvati dal Gioco.

## Tipologie da gestire nell'interfaccia finale

1. **Decisione sociale:** scena, scelte, eventuali variazioni, esiti narrativi; motore SocialEngine proprietario degli eventi nativi.
2. **Incontro con predatore:** località, fauna effettiva, rischio, scelte; motore PredatorIncidentEngine per nativi.
3. **Decisione di spedizione:** regione e fase reali, scelte, fase di ricerca/viaggio/ritorno, pericoli; motore expeditionFlow per nativi.
4. **Evento automatico di spedizione:** narrazione/cronaca e conoscenze, senza opzioni inventate; motore nativo.
5. **Avviso o segnale:** condizioni reali, gravità/contesto, template dinamici; un segnale nativo non è una decisione.
6. **Cronaca:** testo dinamico, mittente/contesto e riferimenti, senza duplicare emissioni.
7. **Prologo / origine:** varianti di presentazione, dati del mondo e della scelta d'origine immutati.
8. **Resoconto:** aggregazione dai dati effettivi e parametri di visualizzazione, nessuna generazione di valori inventati.
9. **Tutorial:** sequenza e spiegazioni, senza ricreare il sistema a cui si riferisce.
10. **Evento nuovo programmabile:** trigger e condizioni dichiarative, scelte, operazioni autorizzate, anteprima, ledger e persistenza.

I vecchi **43 record del registro** non sono tutti eventi attivabili. Ogni voce può essere collegata con un contratto **di presentazione** oppure rimanere documentale se manca un punto runtime sicuro; l'interfaccia deve segnalarlo chiaramente.

## Contratto e runtime

- Manteniamo `miociv-unified-events/2.0` per questa fase. Eventuali nuove tipologie e operatori dovranno essere introdotti con evoluzione di schema e migrazioni versionate, non accettati silenziosamente.
- Un `native-presentation` contiene **soltanto** ID, owner nativo autorizzato, titolo/testo/scelte/varianti; identificativo di scelta e ordine non sono liberamente editabili.
- Una definizione `registry` può contenere soltanto condizioni e azioni whitelist. **Oggi**: condizioni `day.gte`, `population.gte`, `morale.lte`; azioni `morale.delta`, `chronicle.add`. Non descrivere altre operazioni come già implementate.
- **Proposta futura**, da aggiungere una famiglia alla volta con test di side effect: filtri su stagione, conoscenza, risorse e regione; azioni sulle conoscenze, ritardi, risorse e memorie, con precondizioni, limiti, rollback e log verificabili. Non spostare `SocialEngine` o `FoodDistributionEngine` nel JSON.
- **Interfaccia intuitiva:** scelta del tipo → modello appropriato → condizioni guidate → scelte/varianti → anteprima in contesti concreti → diagnostica → JSON. Modalità avanzata separata e mai basata sull'esecuzione di script.
- **Anteprima:** sempre distinta dalla simulazione effettiva. Mostrare provenienza di ogni valore (`{{originale}}`, `{{giorno}}`, `{{regione}}`, `{{specie}}`) e avvisare quando un testo esplicito nasconde una parte generata dal motore.

## Prima implementazione della direzione — v5.3/v1.62.15, CANDIDATA

Questa candidata introduce `NativeContracts53`: tre binding aggiuntivi **preautorizzati nel codice distribuito**, non definibili o riscrivibili nel JSON importato: `sped-isolamento`, `predatore-campo`, `predatore-raccolta`. Il registro degli slot nativi preesistente indica i rispettivi ID/choiceIds e la fonte runtime; i tre contratti mantengono owner e meccaniche native.

L'Atlante offre il comando **«Collega nativo»** per aggiungere questi eventi al catalogo ed esportarli; il Gioco v1.62.15 li può importare direttamente senza dover generare una nuova versione HTML per ciascuno. È un **primo lotto protetto**, non ancora l'autorizzazione generale dei 43 ID o di tutte le nuove operazioni. L'editor distingue i nuovi eventi programmabili dagli eventi nativi ed espone la natura protetta dei secondi.

Il validatore condiviso non usa più la cifra fissa `reference.length!==15`: verifica una baseline di contratti esistenti più la whitelist opzionale, senza affidare al file importato il potere di inventare owner, choiceIds o handler. I contratti in più non sono aggiunti automaticamente al catalogo: è una scelta editoriale esplicita. Il Catalogo v5.3 di default contiene ancora 15 nativi e 1 `registry`; l'esempio addizionale contiene 18 nativi e 1 `registry`.

## Fasi successive — ordine proposto, per lavorare più velocemente senza regressioni

A. **Conferma manuale della v5.2, poi verifica della v5.3.** Non accumulare implementazioni non verificate come se fossero stabili.
B. **Estendere il registro dei contratti a lotti per owner**, seguendo l'inventario e testando automaticamente ID, ordine, placeholder, emissione, dispatcher e testo prima/dopo. Gli ID con presentazioni complesse (`primo-patto`, `criteri-guide`) hanno fixture dedicate.
C. **Editor per tipologia**, con schermate specifiche e avvisi di compatibilità, non un unico formulario generico per tutti.
D. **Ampliare progressivamente condizioni e operazioni tipizzate** dei nuovi eventi. Per ogni nuova famiglia: test unitari, test negativi, scenari deterministici, test sul salvataggio e sui doppioni.
E. **Consolidare come interfaccia di produzione**: test browser/end-to-end, migration kit per JSON vecchi, documentazione utente, promozione ufficiale solo su autorizzazione.

## Regole di sicurezza e rollback

Un JSON importato è sempre input non attendibile. Proteggere i tipi, gli handler, i vincoli di popolazione e risorse, il ledger delle decisioni, la versione dello schema e la compatibilità dei vecchi salvataggi. Non sovrascrivere HTML ufficiali, manifest o stato ufficiale per candidate. Ogni versione deve conservare i file completi precedenti, il rapporto e la checklist di prove manuali.
