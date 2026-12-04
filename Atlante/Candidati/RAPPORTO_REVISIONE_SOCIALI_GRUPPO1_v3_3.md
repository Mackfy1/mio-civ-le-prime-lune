# Mio Civ — Atlante v3.3 CANDIDATO · revisione sociali, gruppo 1

**Data:** 19 ottobre 2026  
**Gioco ufficiale non modificato:** `Gioco/MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html`  
**Atlante ufficiale non modificato:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`  
**Base candidata:** `Atlante/Candidati/MioCiv_Atlante_v3_2_Ricognizione_43_Schede_CANDIDATO.html`  
**Nuova candidata:** `Atlante/Candidati/MioCiv_Atlante_v3_3_Sociali_Gruppo1_CANDIDATO.html`  
**Rapporto preliminare conservato:** `Atlante/Candidati/RAPPORTO_RICOGNIZIONE_43_SCHEDE_v3_2.md`

## Ambito effettivamente revisionato

Sono state esaminate in dettaglio **2 schede su 43**, iniziando dagli eventi sociali con molti frammenti storici:

| Scheda | Estratti storici esaminati | Rami e passaggi di incipit | Descrizioni delle scelte | Esiti post-scelta | Frammenti conservati per revisione |
|---|---:|---:|---:|---:|---:|
| `confini` — Oltre i Nostri Confini | 33 | 9 | 4 | 4 | 16 |
| `via-forza` — La Via della Forza | 34 | 10 | 4 | 4 | 16 |
| **Totale** | **67** | **19** | **8** | **8** | **32** |

**Significato:** tutti i 67 frammenti sono stati annotati con metadati editoriali. Nessuno è stato cancellato, né associato automaticamente a una patch. Le categorie non attestano che l'utente abbia visto il relativo testo in una partita.

## Flusso verificato nel codice v1.61

`SocialEngine.tick()` impedisce questi eventi quando esiste `S.pending`, una relazione di spedizione in attesa o la popolazione è assente. **Confini** nasce se la scelta collettiva è completata, il relativo orientamento verso l'esterno non è già stato deciso e l'alba è tra `max(1800, social.collectiveChoice.day + 90)` e 3600. **Forza** nasce dopo Confini, se l'orientamento forza manca e l'alba è tra `max(2880, social.foreignChoice.day + 90)` e 3600.

`SocialEngine.foreignContext()` distingue migrazioni, spedizioni rientrate, spedizioni senza ritorno, territori conosciuti e orizzonte. `SocialEngine.foreignEvent()` compone la scena usando i dati di memoria. `SocialEngine.adoptForeign()` registra l'orientamento e restituisce un resoconto narrativo senza simulare altre tribù. Analogamente `forceContext()` seleziona esperienze di fauna, pericoli, viaggi e controversie; `forceEvent()` può usare l'istituzione già riconosciuta; `adoptForce()` registra un orientamento, senza creare armi o milizie.

`pendingEventData()` costruisce la decisione; `NativeSlots.present()` applica il titolo, l'incipit e i campi `ch[0]` (etichetta) e `ch[1]` (descrizione); `modalEvent()` li visualizza. In modalità tecnica il quarto elemento `ch[3]` viene mostrato a parte, **senza slot dedicato**. `resolveEvent()` invoca `SocialEngine.resolve()` e `NativeSlots.result()` per il resoconto successivo alla decisione.

## Collegamenti identificati e limiti

Per ciascuna delle due schede sono state verificate staticamente quattro posizioni di scelta e i corrispondenti identificativi di `NativeSlotRegistry`. Le descrizioni dei quattro pulsanti e i quattro esiti restituiti sono stati riconosciuti nel sorgente. I campi editoriali stabili già disponibili in v3.2 rimangono l'unico mezzo per modificare il gioco: `<id>/title`, `<id>/intro`, `<id>/choice/<choiceId>/label`, `.../description`, `.../outcome`.

**Attenzione:** una marcatura `editorRole: choice` o `editorRole: outcome` su un estratto storico non esporta quel frammento come testo collegato. La candidata v3.3 aggiunge nomi editoriali e contesti ai frammenti; non precompila le patch e non altera il meccanismo di esportazione già presente.

Gli incipit contengono rami dinamici. Se si sostituisce `/intro` senza `{{originale}}`, si può cancellare il racconto delle esperienze effettive. Alcuni estratti del catalogo sono spezzoni di codice e non frasi autonome. In `confini`, il frammento storico con la sequenza anomala `&®` resta preservato ma non utilizzato.

Gli estratti di modalità tecnica sono **documentali**: non devono essere confusi con l'esito post-scelta. Per modificare in modo autonomo ciascun ramo dinamico dell'incipit o il dettaglio `ch[3]`, serviranno nuovi punti di aggancio nel motore, con verifica e migrazione separate. Non è stato modificato il gioco.

## Modifiche alla candidata

- Nel blocco dati `atlasData`: soltanto titolo/catasto versione e metadati editoriale `editorRole`, `editorCondition`, `editorTitle`, `editorChoiceId` e `editorialAudit` delle due schede, più le note documentali. Restano 43 eventi; i 335 testi `completeNarratives[].text` non sono stati riscritti.
- **Funzioni JavaScript dell'Atlante modificate:** nessuna. Tutti gli script applicativi sono stati conservati rispetto alla candidata v3.2. L'interfaccia preesistente mostra i ruoli, i titoli e le condizioni annotati; le note `editorialAudit` sono dati di progetto, non un nuovo pannello.
- **Funzioni del gioco modificate:** nessuna.
- Nessun ID, effetto, ordine delle scelte, schema JSON, sistema nutrizionale, lavoro, salvataggio o `MANIFEST.json` modificato.

**Nota compatibilità editor:** la candidata conserva la chiave locale v3.2 (`miociv_atlante_eventi_v3_2_candidato`). Chi ha già aperto la v3.2 e salvato un progetto nel browser può vedere una versione locale precedente, che prevale sul catalogo incorporato. Per verificare le nuove annotazioni senza perdere le proprie modifiche, prima esportare il progetto locale e provarle in profilo/browser separato. Non è stata eseguita una migrazione autonoma dei metadati della v3.3.

## Test realmente eseguiti

1. Recupero di documentazione, report v3.2, Atlante v3.1, HTML candidato v3.2 e sorgente v1.61 da GitHub: riuscito.
2. Parsing JSON del nuovo blocco `atlasData` recuperato da GitHub: riuscito, 43 schede.
3. Confronto durante la generazione: ID e array `choices` identici rispetto alla candidata v3.2.
4. Conferma che gli script dell'editor sono stati conservati senza modifiche (il nuovo HTML modifica solo il blocco dati e il titolo della pagina).
5. Verifica della distribuzione editoriale degli estratti sul file pubblicato: `confini` = 9 intro / 4 choice / 4 outcome / 16 review; `via-forza` = 10 intro / 4 choice / 4 outcome / 16 review.
6. Lettura diretta delle funzioni `SocialEngine`, `NativeSlots`, `pendingEventData`, `modalEvent` e `resolveEvent` nella v1.61. Verifica per ricognizione statica, **non esecuzione di partita**.

## Test ancora mancanti e rischi

- Parsing JavaScript indipendente dell'HTML candidato pubblicato; gli script non sono stati alterati rispetto alla v3.2 che aveva superato il parsing nella precedente ricognizione.
- Prova della candidata nel browser: consultazione delle due schede, salvataggio locale, esportazione progetto e pacchetto testi.
- Prova in gioco delle due decisioni in condizioni riproducibili e dei rami narrativi alternativi.
- Prova reale della migrazione di un progetto v3.2 con modifiche editoriali personali.
- Il test in partita de **«L'Uno e i Molti»** è ancora in corso a cura dell'utente; nessun esito è stato presunto.
- Le **altre 41 schede** rimangono da revisionare in dettaglio; la precedente ricognizione dei 43 ID non è una validazione narrativa completa.
- Questa revisione non ha inserito nuove patch nei campi stabili: **0 collegamenti runtime nuovi**, **0 modifiche delle meccaniche**.

**Stato di pubblicazione:** candidata non ufficiale; v3.1 e v1.61 restano i riferimenti. Ripristino editoriale possibile riaprendo il file v3.2 o la v3.1 ufficiale.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v3_3_Sociali_Gruppo1_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v3_3_Sociali_Gruppo1_CANDIDATO.html)
