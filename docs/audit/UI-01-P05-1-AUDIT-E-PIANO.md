# UI-01 — P05.1: audit aggiornato e specifica attuativa UX.1–8

4 dicembre 2026. **Progettazione grafica 8/8 approvata. Audit statico di riconciliazione eseguito; chiusura tecnica subordinata alle misure e verifiche residue esplicitate sotto. Nessuna implementazione P05, nessuna certificazione runtime.** Base immutata: `d4c021e0bd4fdc1779c892b62492b5a07e8f994a` su candidate/ui-01. Gate P04 `023ace743708b6201caa99d59fadec4a05b027ed`: confronto GitHub 3 commit avanti, 8 soli Markdown modificati, nessuna differenza in sorgenti, HTML, manifest, test e workflow. Manifest Fase 5: 285 parti, SHA256 HTML dichiarato `068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2` (non ricalcolato in questa sessione). Main rilevato `7bd8abf65f88648c9b97aefebe170268668eb05d`, non oggetto di scrittura.

Fonti: [stato](../../Documentazione/STATO_PROGETTO.md), [istruzioni](../../Documentazione/ISTRUZIONI_IA.md), [architettura](../../Documentazione/ARCHITETTURA.md), [manifest](../../MANIFEST.json), [specifica D/E/MEM](../specifiche/UI-01.md), [piano](../specifiche/UI-01-PIANO-IMPLEMENTATIVO.md), [inventario originale](UI-01-INVENTARIO-EVENTI.md). Prevalgono D01–D12 e i vincoli canonici, salvo esplicita rifinitura approvata; esempi UX non sono nuovi eventi, soglie, opzioni o regole.

## Approvazioni giocatore (registrazione delle conferme in chat)
| UX | Specifica attuativa approvata |
|---|---|
| 1 | Memorie e presagi a destra, tre schede, riepilogo solo se utile, accessi e contatori separati anche a pannello compresso; niente contatore totale Cronaca; stile gestionale scuro. |
| 2 | Data, titolo e breve anteprima narrativa sempre visibili (circa due righe), intero riquadro cliccabile, niente «Vedi evento», racconto completo in pergamena. |
| 3 | Archivio fondamentale selettivo, ricerca e filtri combinabili per periodo/categoria/territorio storico, ordinamento, periodi inizialmente chiusi, caricamento progressivo, ritorno con filtri/scroll, pausa E11. Raggruppamenti per lune illustrativi; calendario noto all'epoca. |
| 4 | Soli avvisi attivi, gravità/novità/recenza, filtro per gravità in una barra compatta: icona, numero, etichetta sulla stessa riga. Densità compatta facoltativa, separazione territori. |
| 5 | Dettaglio inline espandibile, dati pertinenti, collegamenti esatti, «Prendi visione» esplicito, non risolve né riduce gravità, peggioramento rilevante richiama attenzione. |
| 6 | Notifica grave non bloccante, durata reale 8 s, riepilogo unico per simultanee, X/scadenza non riconoscono né risolvono; posizione proposta e approvata in basso a destra presso mappa/pannello (rifinitura della posizione superiore testuale D08, da recepire nella specifica). Feedback informativi preesistenti invariati. |
| 7 | Decisioni solo realmente pendenti, accesso sempre disponibile, chiusura non risolve, consultazione protetta, ripristino velocità solo quando consentito; informativi non contati come decisioni. |
| 8 | Pergamena narrativa, scelte/requisiti effettivi conosciuti, consultazione protetta; comandi mutanti visibili ma disabilitati quando pertinenti, guardie nel codice; distinguere decisione, scoperta, esito. Nessuna nuova schermata di esito obbligatoria se non prevista dal percorso. |

## Matrice audit P05-A01–17
| ID | Evidenza statica / lacuna | Tranche |
|---|---|---|
| A01 | 165 note e inserimenti diretti 163: feed condiviso, cap 180 voci; non 180 albe | 2 |
| A02 | 168 renderRight: slice(0,50); manca archivio esteso | 2/5 |
| A03 | 168: avvisi correnti e segnalazioni passate nello stesso tab | 3/5 |
| A04 | 167/166/165: attention/critical; nessun terzo livello grave canonico definito per tutti | 3 |
| A05 | 167 current/recordCurrent distinti; nessun riconoscimento persistente generale nel renderer; 188a identity helper non produttore | 3 |
| A06 | 168 contatore Decisioni usa S.pending o vecchie righe decisioni; shell usa S.pending | 4/5 |
| A07 | 176 resolveEventFlow ricerca decisionEntry per titolo, non ID; collisione possibile | 4 |
| A08 | 163 resultInformationOnly/passiveInformation e informationQueue; 176 modalEvent discovery e risultati: delivery non equivale a decisione | 4 |
| A09 | 168 data-attention generico; 198 collegamenti ricerca più precisi; 174 NavigationRouter riusabile | 5 |
| A10 | 188a fundamental legge technologyProgress, social.institution e passaggi demografici; non archivio narrativo D04 completo | 2 |
| A11 | Tipi note avviso/successo non coincidono con uguaglianza tab; non convertire indiscriminatamente in avvisi | 2 |
| A12 | 165 announce 3500 ms generico; canale grave 8 s distinto, non alterare feedback | 5 |
| A13 | 189 PauseCoordinator e 163 OrdinaryCommands guardano parte dei comandi; audit copertura diretti/delegati/shell/DEV ancora richiesto | 4 |
| A14 | 163 canSave blocca S.pending e decisionChainActive; D09 richiede salva/esporta secondo SAVE-01: distinguere esportazione snapshot già confermato da scrittura manuale, non allentare fence o lease | 4 |
| A15 | 149 UnifiedEventDispatcher claim WeakMap + EventLab commit/ledger; memoria nel confine causale, niente secondo resolver, prova retry/reload e doppio clic | 2/4 |
| A16 | 188a ObservationRetention 360 albe e passaggi permanenti; distinto da memoria temporanea D04, peso reale non ancora misurato | 1 residuo/2 |
| A17 | 198 avvisi aggregati per tecnologia; 167 segnali spedizione privi di ID esplicito nell'item restituito e caccia perde species nella proiezione; 165 stagione sintetizza più campi: non usare titolo come chiave, conservare contesto reale | 3 |

## Catalogo: 99/99 ID riconciliati
Sorgente `ModularizzazioneFase5/src/02-script.htmlpart`, canonicalInitialProject.catalog.events, blob `5e7a304032feb2ccc967ba1e6d054a86465c0470`. 99 ID univoci, 46 decision, 26 chronicle, 27 discovery, zero discordanti con l'inventario storico, 27 triggerSource valorizzati. La tabella riporta la classificazione preesistente riconciliata, NON una whitelist permanente definitiva. D02/D04 impongono verifiche contestuali e selezione effettiva. Per ogni ID il trattamento è vincolato al tipo effettivo e al fatto registrato; nessun cambio delivery. Per `conservazione-alimenti-esito`, `cucitura-pelli-esito`, `depositi-dedicati-secondo-tentativo` il predicato resultReviewTechnology e resultInformationOnly distingue una sola azione di revisione da scelta reale. `salatura-alimenti-esito` ha percorso discovery/feedback distinto, non forzare stessa semantica. I 9 sociali sono candidati fondamentali solo se trasformazione effettiva; i 18 acquisizioni candidate non sono promosse tutte automaticamente.

| ID | Delivery invariata | Destinazione / criterio storico riconciliato |
|---|---|---|
| governo-fondazione | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| governo-riconoscimento | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| primo-patto | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| uno-molti | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| confini-gruppo | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| via-forza | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| peso-tradizione | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| origine-sacro | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| primo-rito | decision | Decisione pendente; memoria fondamentale solo per esito fondativo significativo |
| caccia-battute-infruttuose | chronicle | Registro attività/fauna; recente solo se cambiamento rilevante, avviso solo se condizione attiva |
| prede-tornate | chronicle | Registro attività/fauna; recente solo se cambiamento rilevante, avviso solo se condizione attiva |
| avvistamento-fauna | chronicle | Registro attività/fauna; recente solo se cambiamento rilevante, avviso solo se condizione attiva |
| predatore-presso-campo | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| predatore-durante-caccia | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| predatore-durante-raccolta | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| spedizione-ostacolo-sentiero | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| spedizione-difficolta-acqua | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| spedizione-perdita-orientamento | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| spedizione-incontro-fauna | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| spedizione-isolamento | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| spedizione-richiede-attenzione | chronicle | Avviso di spedizione se condizione attiva; non duplicare con riepilogo |
| condizioni-avverse | chronicle | Avviso di spedizione se condizione attiva; non duplicare con riepilogo |
| tracce-nel-territorio | chronicle | Registro conoscenze/esplorazione; recente se scoperta significativa |
| materiali-superficiali-osservati | chronicle | Registro conoscenze/esplorazione; recente se scoperta significativa |
| resoconto-spedizione | chronicle | Registro spedizioni/migrazione; recente per esiti rilevanti |
| campo-abbandonato | decision | Decisione pendente; esito nel registro pertinente, Cronaca recente se rilevante |
| arrivi-ritorni-trasferimenti | chronicle | Registro spedizioni/migrazione; recente per esiti rilevanti |
| la-fame-si-avvicina | chronicle | Avviso attivo se condizione reale; risoluzione e riconoscimento distinti |
| razioni-ostacolate-riserve | chronicle | Avviso attivo se condizione reale; risoluzione e riconoscimento distinti |
| rimedi-insufficienti-feriti | chronicle | Avviso attivo se condizione reale; risoluzione e riconoscimento distinti |
| cambio-stagione | chronicle | Cronaca recente solo se significativo, calendario e condizioni nel contesto |
| lunghi-freddi-si-avvicinano | chronicle | Avviso attivo stagionale se pertinente |
| spirito-comunita-fragile | chronicle | Avviso morale se condizione reale, dettagli Comunità |
| provviste-aperte-viaggio | chronicle | Registro risorse/viaggio, non archivio fondamentale automatico |
| situazioni-correnti | chronicle | Proiezione condizioni correnti, non storico duplicato |
| tutorial-iniziale | chronicle | Informazione iniziale; non episodio persistente ripetuto |
| vita-segue-il-suo-corso | chronicle | Registro demografico; Cronaca recente solo se esito rilevante |
| cucitura-pelli-primo-tentativo | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| cucitura-pelli-esito | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| cucitura-pelli-consolidamento | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| prime-abitazioni-osservazione-ripari | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| prime-abitazioni-riparo-instabile | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| prime-abitazioni-giunture | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| prime-abitazioni-prove | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| ripari-durevoli-vento | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| ripari-durevoli-trasporto | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| ripari-durevoli-pioggia | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| ripari-durevoli-riuso | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| depositi-dedicati-osservazione | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| depositi-dedicati-secondo-tentativo | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| depositi-dedicati-terzo-tentativo | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| depositi-dedicati-consolidamento | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| semi-dimenticati | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-germogli | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-germinazione-osservata | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| agri-piante-contese | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-acqua-terra | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-scoperta-cure | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| agri-lavoro-ripetere | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-sapere-coltivare | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| agri-tempo-mietitura | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-mangiare-conservare | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| agri-pratica-consolidata | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| conservazione-alimenti-primo-tentativo | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| conservazione-alimenti-esito | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| conservazione-consolidamento-essiccazione | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| conservazione-consolidamento-affumicatura | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| conservazione-consolidamento-fermentazione | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| sale-tracce-acqua | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |
| sale-prove-acqua | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| sale-residuo-prove | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| sale-procedimento | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| sale-nuova-pratica | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| scoperta-essiccazione | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-affumicatura | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-salatura | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-fermentazione | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-semina-intenzionale | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-coltivazione-semplice | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-cucitura-pelli | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-prime-abitazioni | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-ripari-durevoli | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-costruzione-terra-cruda | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-mattoni-crudi-standardizzati | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-muratura-pietra | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-progettazione-edilizia | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-depositi-dedicati | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-forni | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-carbone-vegetale | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-ceramica | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| scoperta-metallurgia-rame | discovery | Prima acquisizione effettiva: candidato a memoria fondamentale secondo D04; deduplicare annuncio ed esito, non cambiare conferma |
| salatura-osservazione | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |
| salatura-primo-tentativo | decision | Decisione o informazione secondo comportamento effettivo; diario Progetti, non archivio permanente automatico |
| salatura-alimenti-esito | discovery | Diario ricerca; recente se passaggio importante, mantenere conferma attuale |
| sale-sapore-nuovo | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |
| prime-abitazioni-rami | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |
| prime-abitazioni-copertura | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |
| prime-abitazioni-sostegni | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |
| prime-abitazioni-imitare | chronicle | Diario conoscenze/Progetti, recente per prima osservazione significativa |

## Comunicazioni motori
Inventario precedente: 302 siti sintattici (non eventi) su f95d9b4. GitHub compare verso base corrente: 37 file src modificati, fra cui CSS e frammenti di vista. Ricognizione lessicale mirata dei frammenti cambiati e dei punti canonici (note, announce, expLog, movementNotice, queueInformation, feed push/unshift, segnali) eseguita; non nuova enumerazione AST esaustiva né prova di tutti i callback. 188c contiene un helper locale note di presentazione: non è emissione del feed, non conteggiarlo come tale. Non trasferire vecchi numeri di riga senza verifica.

| Famiglia e fonte | Destinazione |
|---|---|
| 039 colture / 087 attività e semina / 189 raccolto | registri tematici; prima acquisizione reale candidata fondamentale; tentativi e feedback non avvisi automatici |
| 040,073,093,126 consuetudini e sociale | diario/politiche; fondamentale solo per trasformazione effettiva; revisione ordinaria tematica |
| 074 guarigioni/perdite, 123 incidenti | salute/demografia, recente per esito rilevante; morte passata non avviso attivo |
| 166 caccia | segnale unico per campo/specie e condizione riconosciuta; ritorno fauna/esito ordinario tematico |
| 164/165 stagione | calendario; attenzione per fragilità effettiva, non previsione |
| 167 alimentazione/salute/morale/spedizioni | proiezione del fatto corrente; non duplicare con storico |
| 174/176/178/180/184/189 viaggio, migrazione, logistica | registro tematico; fondazione/abbandono/rioccupazione effettivi candidati; partenza non arrivo |
| 163/134/149 ledger, coda, risoluzione | fonte causale canonica; no copia persistente di ledger o effetti |
| 198/197 progetti, prove e sospensioni | diario ricerca e impedimenti attuali, non archivio di ogni prova |
| 05-script SAVE, announce dei comandi | feedback/sicurezza, non memoria automatica |

## Condizioni: criteri esistenti, da non cambiare
| Fonte | Condizione corrente verificata | Trattamento P05 |
|---|---|---|
| 167 food | bisogno positivo, cibo al netto protetto, soglia catalogo/fallback 3 albe su osservazione corrente oppure razione insufficiente; hungry = critical, altrimenti attention | chiave condizione+campo; protezione riserve causa distinta quando attestata, nessuna penalità nuova; livello grave da approvare su conseguenza effettiva |
| 167 health | ferite e bisogno di rimedi da HealthEngine, grave o shortage = critical | convalescenza ordinaria in Salute; carenza e ferite gravi su dati reali, non inferire persone distinte da conteggio ferite |
| 167 morale | soglia catalogo/fallback 43, critical sotto 30 | mantenere criteri correnti, cause osservate non ribellione |
| 167 expedition | feriti, fame, provviste rispetto a necessità viaggio; soglia catalogo/fallback 85%; fame o scarsità critical | ID spedizione, non solo destinazione |
| 166 HuntingWatch | campo abitato, lavoro caccia >0.01, specie selezionata, row.notified, missed >= soglia e tentativo entro 14 albe; critical se unica specie | preservare criterio esistente, chiave campo/specie |
| 165 SeasonalPlanning.signal | inverno prossimo entro soglia catalogo/fallback 21 albe e provviste accessibili sotto min(12, albe restanti); attention | preservare precondizioni, distinguere confronto da previsione; località effettive |
| 198 ProjectCenter.currentWarnings | ricerca progressiva autorizzata senza territorio idoneo oppure tentativo Ostacolata | identità progetto/tentativo/territorio effettivo, nessuna segnalazione per sospensione volontaria da sola |

Protezione, combustibile, infrastrutture, produzione, migrazione: UI dimostrative non autorizzano nuovi rilevatori o soglie; mappare prima predicati/lettori già esistenti (P02–P04), attivare avvisi soltanto con criterio specifico verificato e approvato. Nessun avviso operativo per patrimonio abbandonato. Distingue cessata pertinenza da vera risoluzione. Severità grave, peggioramento, stabilizzazione e casi di ricomparsa da definire per condizione; non applicare una soglia universale.

## Contratti implementativi e decisioni aperte
- Proiezioni di lettura pure; transazioni SAVE-01 tramite Operations/PersistenceFlow, fatti/identità nello stesso commit causale; eventuale minima persistenza versionata per memoria narrativa e metadati avvisi non ricostruibili, non copie stato/ledger; ID stabile non testo o render time. Episodio = condizione+ambito+identità di inizio effettivo; no reset ad ogni alba. Consultazione separata dalla risoluzione, acknowledgement non mutazione simulativa ma metadato da salvare con sicurezza.
- Legacy: mantenere tutto ciò che serve ai motori, non ricostruire epoche, titoli storici, identità o date mancanti; distinguere copertura ignota da zero. Non inventare durata di episodi legacy; non rinotificare condizioni note al solo reload.
- Ordine e guardie: preservare coda, claim, rivalidazione, cause pausa e risultati informativi; non modificare X delle discovery preesistenti per analogia con decisioni. Il ripristino velocità deve rispettare anche recovery che forza pausa. Audit completo dei controlli, incluse esportazione e scrittura manuale, da completare prima di modificare relativo percorso.
- Notifica grave 8 s tempo reale, indipendente da velocità; un riepilogo per condizioni simultanee nello stesso commit/ciclo, solo dopo commit riuscito; niente timer persistente, niente side effect da render. X e scadenza chiudono solo toast. Presa visione chiude notifica relativa; risoluzione rimuove condizione. Non duplicare feedback generico.
- Q05.1-A (da approvare): whitelist storico per esito effettivo, per ID e contesto, selezione stretta di trasformazioni fondative, passaggi territoriali realmente significativi, acquisizioni di svolta; eventi ordinari solo tematici. Nessuna promozione automatica di tutti i 18 candidati.
- Q05.1-B (da misurare e poi approvare): durata/numero Cronaca, dimensioni periodi/pagine archivio e budget byte. Non usare automaticamente 180 voci o 360 albe. Misurare baseline e delta in byte UTF-8 del JSON canonico e scrittura/lettura IndexedDB, tempo render/filtri, crescita su più orizzonti e legacy; fixture reali e riproducibili, confronto stesso seed e azioni. Nessuna misura eseguita qui.
- Q05.1-C (da approvare): tabella per singolo segnale di gravità grave, peggioramento significativo e cessazione/risoluzione, usando dati riconosciuti e senza variazione trigger/effect. Nessun nuovo segnale in base a esempi UX.
- Q05.1-D (da verificare/approvare se cambia contratto): comportamento salva/esporta durante pendente stabile, catene, retry, discovery, riconoscimento avvisi in consultazione protetta, senza aggirare SAVE-01. Nessun nuovo rinvio.
- Q05.1-E (da verificare): audit AST differenziale rispetto ai 302 siti originali e matrice completa comandi mutanti/non mutanti, inclusi accessi indiretti. Non è stato eseguito un parser AST o browser in questa sessione. Le lacune A13/A14/A16 non sono dichiarate risolte.

## Tranche attuative (ordine definitivo proposto, attuazione dopo prerequisiti)
| Tranche | Ambito | Gate specifico |
|---|---|---|
| P05.1 — residuo | completare inventario AST/diff e mutazioni; misurare baseline, approvare Q05.1-A/B/C/D pertinenti prima del relativo lavoro; UX1–8 già approvate | 99 ID + comunicazioni, criteri specifici, misure e decisioni registrate; nessuna modifica runtime |
| P05.2 | classificatore per ID/contesto, aggregazione tematica, memoria recente/fondamentale e relativa persistenza/migrazione; UX.2–3 | TD02–05, TD10, TD12 pertinenti; guarigioni ordinarie non saturano, nessuna duplicazione, fatti storici fedeli, legacy, crescita misurata |
| P05.3 | avvisi: fonti canoniche, identità, gravità, riconoscimento e vita episodi; UX.4–5 | TD06–08/TD12; persistenza, worsening, risoluzione, ricomparsa, più ambiti, ricerca, no trigger/effect nuovi |
| P05.4 | decisioni e informativi, dispatcher/identità, pause, consultazione protetta, save/export/retry; UX.7–8 | TD09–10/TD12, dispatcher_async, EFG e SAVE; doppio clic, catene, blocchi, reload, nessuna perdita o duplicazione |
| P05.5 | integrazione grafica UX.1–8, archivio e filtri, contatori, filtri compatti, notifiche 8 s, link bidirezionali, vista tecnica/DEV distinta | TD01–12 pertinenti, TE07/TE09/TE11/TF03, test_associazioni_annunci_atlante; collaudo giocatore e correzioni mirate |
| P05.6 | integrazione e certificazione P05 | cumulativa UI-01, L4 full, registro TEST-01, build strict, integrità, differenziale simulazione/RNG/stato, migrazione, peso/prestazioni, accettazione giocatore; P06 solo dopo gate |

Numeri di test sono riferimenti canonici, non prove già superate. Ogni tranche deve mantenere regressione cumulativa e confronti appropriati al rischio; non riusare i gate P04 come prova di runtime P05 modificato. PERF-02 resta separato e monitorato, PR.12 su fixture, STOCCAGGIO-01 separata. Nessuna nuova meccanica, nessuna promozione main, niente [cert-full] per questo rapporto.

## Stato finale e limiti
Il confronto catalogo 99/99, la ricognizione statica, le otto approvazioni e il piano sono documentati. Restano aperti inventario AST aggiornato completo, verifica mutazioni completa, misure reali dei salvataggi/prestazioni e decisioni tecniche puntuali. Non dichiarare P05.1 chiusa in senso tecnico o avviare P05.2 prima dei prerequisiti canonici pertinenti. Nessuna build, test runtime o workflow richiesto da questa attività. Questo rapporto documenta lo stato P05.1 in corso; aggiornamento dei documenti di stato canonici alla chiusura effettiva.
