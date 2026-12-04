# Mio Civ — Blocco lavoro: Atlante v5.14 / Gioco v1.62.26
**19 ottobre 2026 · SOLO CANDIDATI, NON PROMOSSI**

## Base esatta
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_25_Salute_Nutrizione_Atlante_v5_13_CANDIDATO.html` (blob `25cf283c4e86f76286e4aa301cbbcf6dee9eaa4e`).
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_13_Salute_Nutrizione_CANDIDATO.html` (blob `9ea777f4ba6883889773437e72f79dc0dfdf5e53`).
- Letti `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, rapporto v5.13; ufficiali v1.61/v3.1 immutate.

## Collegamenti reali
Schema `miociv-unified-events/3.1` e contratto condiviso `UnifiedWorkContract514`:
1. `work.access.set` → vero `WorkCustom.change` con autorizzazione **soltanto interna** per la decisione pendente. Non salta il controllo attività nota, produce la stessa consuetudine, memoria sociale e cronaca del pannello di lavoro. La firma `WorkCustom.change(kind,rule,fromEvent=false)` conserva il blocco `S.pending` per tutti gli altri chiamanti, con eccezione esplicita unicamente per l'evento.
2. `work.priority.set` → aggiorna `S.priorities[activity]` con valori 0–4 del pannello originale e solo per attività sbloccate. Gli override regionali esistenti prevalgono e non sono cancellati.
3. `work.observed` → condizione sulla **stessa alba corrente già simulata** di `r.civ.last` con `lastAlba===S.day`: `workPlan.planned` (pianificato), `workByActivity` (svolto), `unusedWork` (non usato). Filtri per insediamento abitato e attività; stato o metrica assenti = condizione falsa, anche con confronto LTE. Unità: lavoratori equivalenti, non persone distinte.

**Importante:** non viene assegnato direttamente alcun lavoratore, inventata produttività, o modificato `WorkCohorts`/`WorkEngine`. Le decisioni influenzano le prossime albe tramite i moduli nativi, rispettando limiti di salute, età, fame, sesso, attrezzature, disponibilità e direttive locali. Nessuna produttività artificiale è stata aggiunta.

## Atomicità e compatibilità
`UnifiedWorkEffects514.apply(next,a)` usa `S=next` temporaneamente e ripristina `S` in `finally`; l'esecuzione e le note si accumulano sulla sola copia di stato. Il percorso `EventLab.commit` resta a salvataggio atomico per singola scheda, con storico per occorrenza, non a prova di modifiche concorrenti in due schede.
I cataloghi 2.0–3.0 si migrano nello schema 3.1, incluse le azioni sociali 2.9 e sanitarie 3.0. La v3.1 non è importabile nella versione precedente del Gioco.
L'Atlante usa la chiave locale `miociv-atlante-catalogo-v514` e recupera v513 e precedenti. Demo: 45 eventi, di cui 5 nuovi relativi al lavoro; catalogo base: 16 eventi.

## Test eseguiti
44 verifiche di composizione/strutturali prima della pubblicazione: parsing JS/JSON dei due HTML, campi e autorizzazioni dei contratti, letture contestuali positive/negative sulle ultime albe, verifica migrazione statica, e identità testuale dei 12 moduli principali non interessati. Questi non sostituiscono test end-to-end.
Non eseguiti al momento del primo commit: click nel browser, F5, salvataggi personali, verifiche complete di produttività nelle albe, simulazione 100 o 360 albe, multi-scheda.

## Prova manuale suggerita
1. Esporta un backup della partita. Nell'Atlante v5.14 crea una scelta `work.access.set` su Raccolta con accesso `nessuno`, esporta e importa schema 3.1 nel Gioco v1.62.26.
2. Attiva il laboratorio, risolvi la scelta. Verifica la consuetudine e la cronaca, poi procedi a un'alba e controlla che raccolta sia zero e le altre attività non scompaiano.
3. Verifica F5 prima e dopo la scelta: la stessa occorrenza non deve ripetersi.
4. Prova `work.priority.set` su Caccia; verifica il valore globale e l'eventuale eccezione regionale.
5. Prova `work.observed` con soglia sul lavoro realmente svolto, prima e dopo l'alba, e su una regione disabitata (sempre falsa).
6. Verifica la precedenza alimentare dei cacciatori **realmente assegnati**: il cambiamento di lavoro non deve alterare direttamente `FoodDistributionEngine`.

## Rollback
Tornare ai candidati v5.13 / v1.62.25 con backup dei salvataggi, senza alterare le versioni ufficiali.

## Addendum — prove isolate aggiuntive dopo la pubblicazione

**18 verifiche runtime isolate (PASS)** eseguite con i corpi reali `WorkCustom`, `UnifiedWorkContract514`, `UnifiedWorkEffects514` e dipendenze simulate circoscritte:
- `WorkCustom.change` del pannello continua a bloccare modifiche durante `S.pending`.
- `work.access.set` interno riesce invece a modificare la copia `next`, produce lo storico nativo, una memoria sociale e una cronaca.
- Stato vivo non toccato, chiamata `S` ripristinata, ripetizione identica senza doppio storico, attività bloccata rifiutata.
- `work.priority.set` aggiorna solo il valore globale nella copia (compreso zero), senza sovrascrivere un override locale, con rifiuto dei valori fuori scala.
- Le condizioni leggono `planned`, `performed` e `unused` da un `last` reale nella stessa alba; rifiutano valori mancanti e dati di albe precedenti anche per soglie zero e operatori `lte`.

**6 verifiche effettive di `WorkCohorts.assign` + `EconomicVBA.shares` (PASS)** con corpi di codice reali e gruppi simulati: quota proporzionale iniziale; divieto Raccolta = quota Raccolta zero e redistribuzione alla Caccia; limitazione ai maschi rispettata; totale invariato; ripristino accesso = quote iniziali; priorità modificata = quote relative diverse senza inventare capacità.

**6 verifiche sul catalogo (PASS):** accettazione base 3.1 (16 eventi), demo 3.1 (45 eventi), migrazione del demo 3.0 (40 eventi) verso 3.1, preservazione effetti sociali e sanitari nella migrazione, rifiuto di una priorità 7 importata (scala ammessa 0–4).

**Riepilogo:** 44 verifiche di preparazione + 18 runtime del nuovo collegamento + 6 test isolati delle coorti + 6 verifiche di catalogo = **74 controlli positivi**. Nessuna di queste prove equivale a un test completo in browser/F5. Il funzionamento su una partita reale, le altre famiglie di motori e la concorrenza fra schede rimangono non certificati.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_13_Salute_Nutrizione_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_13_Salute_Nutrizione_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_25_Salute_Nutrizione_Atlante_v5_13_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_25_Salute_Nutrizione_Atlante_v5_13_CANDIDATO.html)
