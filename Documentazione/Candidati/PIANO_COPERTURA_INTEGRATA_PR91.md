# PR #91 — Incremento integrato di copertura per i 91 eventi

**Base tecnica:** commit `d69c26ca4ef41fef2e6f613fedd95ba2a808d752`, stessa PR draft, stesso ramo `sviluppo/preparatore-scenari-dev-fase1`. Nessun merge in `main`, nessuna nuova PR.

## Obiettivo e metrica

Aumentare significativamente, **in un'unica tranche di implementazione modulare**, la copertura del preparatore degli eventi canonici, attualmente classificati nella matrice come 5 completamente predisponibili, 6 parzialmente, 52 dipendenti dalla progressione naturale, 27 da segnali nativi, 1 non supportato (tutorial). La classificazione NON misura quanti eventi sono stati effettivamente attivati: distinguere requisito valutabile, requisito predisponibile, evento eleggibile, guardia superata e popup/ledger verificati.

Lavorare **per famiglia di stato canonico e API dei motori**, non per ID evento. Conservare possibilità di classificare alcuni eventi come dipendenti da vera progressione: non sacrificare correttezza per massimizzare il numero.

## Preparazione e risparmio token

Leggere `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `STATO_PROGETTO.md`, `MANIFEST.json`, `Documentazione/Candidati/AUDIT_REQUISITI_91_EVENTI_2026-11-04.md`, `Documentazione/Candidati/MATRICE_COPERTURA_PR91.md`, `Documentazione/Candidati/COLLAUDO_PREPARATORE_SCENARI_PR91.md`. Usare direttamente l'audit già disponibile e la base implementata; non riesaminare sistematicamente ogni file del repo. Individuare per ricerca mirata i lettori e produttori dei parametri oggi senza adattatore. Eseguire prima test mirati per famiglia e una sola regressione/build completa a integrazione conclusa, salvo failure. Riportare i limiti senza consumare l'intera sessione su un singolo blocco.

## Moduli da estendere insieme

1. **Inventario DEV e materiali.** Collegare materiali animali, fibre, legname e altre scorte ai campi/lot inventory reali degli engine. Preparazione sintetica dichiarata e verificata, senza sovrascrivere quantità esplicitamente fissate dall'utente. Priorità: rendere preparabile dal configuratore standard la cucitura già collaudata su fixture esplicita. Non inventare produzione storica o consumi non simulati. Distinguere risorse iniziali della fixture da approvvigionamento naturale.
2. **Costruzioni e ripari.** Verificare API originali per strutture costruite, capacità, occupazione, smontaggio e recupero. Costruire solo fixture DEV con strutture, durata e registri coerenti tra loro, oppure usare replay controllato del motore dove indispensabile; niente valori isolati in metriche derivate. Test per prime abitazioni/ripari durevoli, probabilità canonica 8% invariata. L'esperienza `construction` non equivale automaticamente a strutture costruite.
3. **Deterioramento e conservazione.** Verificare generazione originale delle osservazioni. Se una fixture DEV di alimenti, lotti, qualità, tempo e dati storici può essere resa coerente, predisporla; altrimenti test in tick reali a partire da configurazione predisposta. Non attribuire risultati o tecnologia automaticamente. Test `Alimenti che cambiano` distinto tra predisposizione e cinque tick naturali.
4. **Agricoltura.** Verificare le API di campi, specie e conoscenze botaniche, semina, germinazione, maturazione, cure e raccolti. Predisporre stati sintetici validati del ciclo o replay del dominio; non creare raccolti senza semina/campo/ciclo compatibile. Controllare stagione e disponibilità specie.
5. **Sale e geologia.** Distinguere fonte salina naturale, accessibilità, osservazione, estrazione, evaporazione e conoscenza. Riutilizzare i generatori e registri veri; non spostare fonti geologiche o anticipare al giocatore conoscenze assenti. Separare stato tecnico DEV e narrazione.
6. **Tentativi tecnologici e catene sociali.** Riutilizzare TechnologyAttemptEngine/SocialEngine e le API canoniche di progresso; non scrivere falsi ledger di scelte precedenti. Dove un evento richiede un esito precedente, preferire fixture di partita costruita tramite veri transition/commit in isolamento; se non praticabile, lasciare non supportato con spiegazione.
7. **Segnali nativi.** Per i 27 `triggerSource` non inserire un finto EventLab trigger. Mappare il motore produttore e, se possibile, predisporre stati che lo inducano a emettere il segnale in un tick reale; riportare distintamente la copertura nativa. Tutorial non è una decisione EventLab: mantenere la classificazione appropriata.

## Contratto di esecuzione

- Modalità predisposta: configurazione manuale **prima**, adattatori DEV sul clone in ordine di dipendenze, lettori originali **dopo** ogni intervento, conservare interventi indipendenti validati, rollback senza stato parziale quando falliscono. Modalità naturale: nessuna mutazione sintetica.
- Non cambiare le probabilità `EventSchedule59` o `SewingProbabilityEngine`, l'ordine dei tick ordinari, le soglie degli eventi, le coorti, nutrition, work, FoodDistributionEngine, SocialEngine, EventAdapter o i 91 eventi.
- Non aggiungere decine di input tecnici al configuratore. Quando necessario, offrire preset DEV dichiarati e modificabili solo nei parametri pertinenti; le preferenze manuali devono prevalere su automatismi incompatibili.
- I salvataggi devono sopravvivere al reload senza replay, doppio trigger, ripetizione di ledger o perdita di scelte.
- **Data fittizia:** allineare stato dipendente da calendario, durata della cronologia e indicatori; non attribuire ai giorni sintetici eventi, invecchiamento, consumi, osservazioni o tick che non sono stati simulati. Un limite verificato deve essere riportato invece di essere aggirato.

## Verifiche e consegna

1. Generare matrice completa su **91 ID / 176 condizioni**, includendo per ciascun evento requisiti soddisfatti, predisponibili, non supportati, guardie aggiuntive, test di attivazione effettivamente eseguito e classificazione motivata. La copertura finale deve essere il risultato dei lettori/verifiche e non semplici etichette hardcoded.
2. Almeno un caso positivo e uno negativo per ogni famiglia nuova, inclusi confini o invariante di rollback; testare la prevalenza di input manuali. Eseguire almeno un flusso evento canonico con popup, scelta, ledger ed effetti dopo salvataggio/ricarica **con catalogo completo**, se tecnicamente possibile, e documentare collisioni con decisioni concorrenti.
3. Confrontare la base `d69c26c` e il nuovo risultato, spiegando quali eventi passano di categoria e perché. NON presentare come «completamente predisponibile» chi necessita di una guardia o di un produttore non preparato.
4. Build strict 282 frammenti, integrità, contratti, 27 asserzioni integrazione, 18 Chromium, suite mirate, pipeline remota. Nuovo HTML integrale nel dist esistente, manifest, matrice e rapporto aggiornati con SHA e link repo corretti.
5. Conservare PR #91 draft e `main` immutato. Un solo aggiornamento complessivo; non servono resoconti intermedi lunghi. Se il perimetro eccede la sessione, implementare i moduli indipendenti sicuri, segnalare chiaramente i restanti come non eseguiti e non dichiarare il lavoro concluso.

**Accettazione:** aumento dimostrabile di copertura *effettivamente predisponibile*, senza regressioni, e distinzione netta fra predisposizione di dati DEV, reale progressione dei motori, probabilità ed eventi attivati.
