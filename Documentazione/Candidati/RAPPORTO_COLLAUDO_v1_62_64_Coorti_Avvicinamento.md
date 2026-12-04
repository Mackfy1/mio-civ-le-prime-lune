# Rapporto tecnico — Mio Civ v1.62.64 CANDIDATO
Data: 20 ottobre 2026
Stato: candidata pubblicata; NON promossa a versione ufficiale.

## Base effettiva
- Repository: `Mackfy1/mio-civ-le-prime-lune`, `main`.
- Input: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_63_Coorti_Riserve_Integre_CANDIDATO.html`
- Blob Git SHA-1 base: `1e7a761c098ea57cfd51c746ddc3ac22646f6989`.
- Output: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_64_Capacita_Coorti_CANDIDATO.html`.
- Blob Git SHA-1 output: `620fa9cf98847bca4a56bb4c120074a32e2328c2`.
- Commit di pubblicazione: `e74853619cb2c993dea00719538323bb4edc646c`.
- L'Atlante resta alla candidata v5.29 già referenziata dal gioco; i file ufficiali di `MANIFEST.json` non sono stati modificati.

## Difetto riprodotto su v1.62.63
La riserva di `avvicinamentoDiretto` sottraeva capacità a `g.capacity` prima della distribuzione. La correzione v1.62.63 conservava la riserva in `g.jobs`, ma `WorkCohorts.snapshot()` esportava la sola capacità residua insieme a tutti i lavori, inclusa la riserva. Esempio: 5 unità originarie, 1 prenotata, 4 distribuite: capacità riportata 4, somma lavori 5. Il medesimo `g.capacity` è usato da `FoodDistributionEngine` per stimare la frazione dei cacciatori effettivi, quindi il rapporto era sovrastimato.

## Modifica applicata
**Un solo punto meccanico:** `WorkCohorts.snapshot(groups)`. Nel campo `capacity` esporta `g.capacity + max(0, Number(g.jobs?.avvicinamentoDiretto)||0)` e conserva `jobs` identico. La riserva resta sottratta alla disponibilità produttiva prima di `WorkCohorts.assign`; nessun lavoro è creato e nessun permesso modificato.

Altra modifica: solo il titolo dell'HTML per identificare v1.62.64. Confronto del contenuto completo con la v1.62.63: esattamente queste due sostituzioni e nessun'altra differenza.

## Collaudi realmente eseguiti
Esecuzione JS in motore V8 su funzioni **estratte dal file HTML**, con sostituzione controllata delle dipendenze circostanti e stati/coorti di prova; non è un test integrato di partita nel browser.

- **113 asserzioni superate su 113**: riserva per coorti `tutti`, `maschi`, `femmine` e `nessuno`; lavoro con sesso assente; permesso non soddisfatto; capacità totale insufficiente; restituzione delle riserve parziali; lavoro senza azioni produttive; partita senza prenotazione; presenza dell'allevamento.
- Conservazione per coorte: `sum(jobs) <= capacity`; conservazione globale: lavoro produttivo + riserva + residuo = disponibilità dell'alba, entro tolleranza numerica.
- Riserva inclusa nel registro delle coorti; nessuna riserva attribuita al sesso vietato.
- `DirectBreedingAttempt557.eligible/attempt` originali: successo e fallimento deterministici; costo materiale effettivo per entrambi, nessun animale creato, sblocco solo in caso di successo, limite a un tentativo per specie/regione/alba; rifiuto dei prerequisiti mancanti senza addebito.
- Parsing sintattico con `new Function` dello script JS applicativo completo dell'HTML candidato: superato. Tre script JSON non valutati come JS.
- **3 controlli supplementari** sul vero `FoodDistributionEngine.plan()/hunterPlan()` estratto dall'HTML, con stato nutrizionale e coorti simulati: con stessa assegnazione il dato storico errato stimava 6 cacciatori, mentre con capacità ripristinata ne stima 5; le razioni restano limitate alle 4 unità realmente disponibili. Tutti i controlli superati.
- Dopo la pubblicazione: recuperato l'oggetto completo dal nuovo blob GitHub; identità del contenuto confermata contro la v1.62.63 più le due sostituzioni previste.

### Esempio numerico
Caso: due coorti adulte (5 maschi + 5 femmine), 10 unità lavoro, 1 unità di avvicinamento diretto riservata al primo gruppo; 4,5 in raccolta e 4,5 in caccia. La prima coorte registra **capacità 5**, lavori **1 avvicinamento + 2 raccolta + 2 caccia**; la seconda registra capacità 5, lavori 2,5 raccolta + 2,5 caccia. Nessuna eccedenza.

## NON verificato / limitazioni
- Non eseguito un browser interattivo né un ciclo completo della partita con salvataggio/caricamento.
- Non eseguiti test end-to-end degli eventi dell'Atlante v5.29 o delle tre vie di allevamento.
- Eseguito test isolato del metodo reale `FoodDistributionEngine.hunterPlan()` con coorti simulate; **non** ancora verificata l'intera filiera alimentare nella partita completa.
- Non eseguita una matrice di regressione completa su `NutritionCohorts`, `WorkCustom`, `WorkEngine`, `WorkCohorts`, `NativeSlots`, `EventAdapter`, `SocialEngine`, `FaunaEngine`, `LivestockEngine`, import/export.
- Lo storico dell'ultima alba eventualmente presente in un vecchio salvataggio resta quello originariamente registrato; la capacità nuova viene prodotta nel successivo ciclo di lavoro.
- Nessuna modifica ai formati di salvataggio o JSON; compatibilità attesa per modifica additiva del valore contabilizzato nel registro, **non ancora verificata in browser**.

## Pianificazione di completamento
1. Aprire la v1.62.64 in browser reale e verificare l'interfaccia dei gruppi lavorativi prima/dopo un'alba.
2. Provare tentativo diretto con coorti per sesso, lavoro scarso, materiale scarso, successo e fallimento, verificando salvataggio e cronaca.
3. Collaudare `FoodDistributionEngine` con precedenza dei cacciatori, con e senza riserva diretta, e tutti i percorsi `NutritionCohorts`.
4. Verificare import/export di vecchi salvataggi e pacchetti dell'Atlante.
5. Solo dopo la verifica/approvazione dell'utente: aggiornare `STATO_PROGETTO.md`, `REGISTRO_MODIFICHE.md` e `MANIFEST.json`; mantenere precedente candidata per rollback.

## Rollback
Per tornare al comportamento precedente usare `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_63_Coorti_Riserve_Integre_CANDIDATO.html` (immutato). Non è stato toccato alcun HTML approvato.

## Collaudo Chromium / Playwright reale del 20 ottobre 2026

**Workflow eseguito:** [Collaudo browser v1.62.64](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39396356489) (run ID `39396356489`, conclusione GitHub Actions: **success**).

**Suite riproducibile:** `Test/Candidati/COLLAUDO_GIOCO_v1_62_64.cjs`; workflow `.github/workflows/collaudo-v1-62-64.yml`. Esecuzione su `ubuntu-latest` con Node 22, Playwright 1.58.2 e Chromium in modalità headless. Il codice del Gioco non è stato modificato.

Risultati **effettivi dai log di GitHub Actions**: 5 test superati su 5, nessun errore raccolto dalla suite.
1. Apertura HTML in Chromium e creazione di nuova partita: PASS.
2. Pianificazione `WorkEngine.plan()` nel contesto reale del browser, regole per sesso e conservazione capacità/coorti: PASS.
3. Cinque avanzamenti di alba nel browser con controlli dei registri delle coorti: PASS.
4. Ricarica della pagina con confronto dei valori di popolazione, cibo, materiali e giorno: PASS.
5. Controllo disponibilità dei moduli essenziali di salvataggio, lavoro, tentativi diretti, nutrizione, eventi e slot: PASS.

**Avvertenze:** la suite non ha forzato un esito positivo o negativo di avvicinamento diretto all'interno di un'alba; questi percorsi sono coperti dai precedenti test isolati del metodo reale, non da un test end-to-end in Chromium. La prova delle cinque albe non costituisce test esaustivo di 100 o 360 albe; non copre import di vecchi salvataggi reali, né la totalità delle vie dell'Atlante. La semplice presenza dei moduli non verifica tutte le loro funzioni. La candidata non è automaticamente ufficiale.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_63_Coorti_Riserve_Integre_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_63_Coorti_Riserve_Integre_CANDIDATO.html)
