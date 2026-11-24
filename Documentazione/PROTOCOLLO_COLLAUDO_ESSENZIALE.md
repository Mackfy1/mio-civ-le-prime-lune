# Mio Civ — Protocollo di collaudo essenziale e risparmio token

**Stato:** protocollo di sviluppo approvato il 24 novembre 2026.  
**Scopo:** verificare modifiche candidate con controlli mirati e ripetibili, delegando al giocatore il collaudo manuale dell'interfaccia.  
**Dove si applica:** sviluppo di Mio Civ su rami candidati; protocollo predefinito per RICERCA-02 e successive modifiche, salvo nuove indicazioni dell'utente.

## Principio

Minimizzare l'uso di token e le esecuzioni ridondanti, **non** la sicurezza funzionale. Separare:
- **Esecuzione in shell:** costo prevalentemente computazionale, token generalmente bassi se non si incollano log completi nel contesto.
- **Costruzione e manutenzione di test:** costo token variabile.
- **Diagnosi e correzione di fallimenti:** potenzialmente il costo maggiore; limitare le analisi al difetto e al codice coinvolto.
- **Collaudo UI manuale:** svolto dall'utente con l'HTML candidato; non automatizzarlo ordinariamente.

Non presentare le stime in token come misure effettive o garanzie.

## Sequenza automatica obbligatoria per cambiamenti al motore

1. **Build e manifest:** ricompilare dai sorgenti canonici Fase 5; verificare sintassi, correttezza del manifest, HTML standalone e check release. Non toccare baseline ufficiale.
2. **Integrità e contratti esistenti:** `tools/test_integrita.py` e `tools/test_contratti_motori.cjs`; usare gli altri contratti già presenti solo se toccano la funzionalità modificata.
3. **Test deterministici mirati:** 3–6 gruppi di test pertinenti alla modifica; coprire valori limite, risorse reali, idempotenza, ripetibilità, condizioni di errore, assenza di effetti duplicati. Preferire test parametrizzati.
4. **Almeno un percorso di integrazione:** dall'evento dell'Atlante al motore, alla registrazione dell'esito e all'effetto nel gioco; scenari artificiali controllati sono accettabili, senza lunga simulazione naturale.
5. **Non-regressione mirata:** un numero minimo di test sui sistemi direttamente connessi che non devono cambiare.
6. **Report breve:** base/commit, file toccati, numeri dei test passati/falliti/non eseguiti, anomalie residue, artefatto HTML e hash; riportare solo estratti d'errore utili.

Non attestare test non eseguiti. Se falliscono, correggere la causa ed eseguire nuovamente **il test interessato**; ripetere poi una sola verifica conclusiva sintetica della suite essenziale. Non stampare in chat eccessivi log, HTML o manifest completi.

## Specifica RICERCA-02: controlli mirati indispensabili

**A. Sperimentazione** — durate fisse 5/2/8/3 albe per sole/fuoco/ombra/terra, nessuna durata variabile col meteo; impegno di lavoro e risorse una volta sola, nessun lavoro di attesa al sole o all'ombra; prove non avviate senza risorse non consumano nulla.

**B. Scoperta** — due prove utili dello stesso metodo in occasioni distinte => una scoperta automatica; `sole+fuoco` non conferma; prove fallite non contano; revisione di ogni resoconto obbligatoria; nessuna scoperta doppia.

**C. Produzione** — lotti sole 10 albe / 1,2 lavoro / 0 legna, fuoco 2 albe / 3,0 lavoro / 0,8 legna; resa nominale 0,60 sale per lotto, influenzata dal clima ma non nella durata; `r.salt` cresce secondo produzione; fonte salmastra non viene consumata; mancata disponibilità di legna non fa passare automaticamente al sole.

**D. Non-regressione** — raccolta sale solido distinta, consumo del sale nei pasti e salatura alimentare, contabilità lavoro e legna senza doppie assegnazioni, visibilità scorte giocatore e laboratorio regionale DEV completo.

**E. Integrazione ridotta** — almeno un flusso deterministico completo: condizioni osservazione -> prova -> resoconto -> seconda prova confermante -> tecnologia -> lotto -> stock; preservare acquisizione dal registro Tecnologie del gioco.

Questi controlli possono essere implementati in test parametrizzati o in poche sceneggiature automatizzate: non è necessario un file test per ciascuno dei dieci criteri dell'altra specifica.

## Test da NON eseguire di default (demandati o rinviati)

- Batterie Chromium / Playwright per layout, testi e interazioni UI: **collaudo manuale dell'utente** sulla candidata. Automatizzare solo su richiesta o se il difetto è specifico del browser e non diagnosticabile altrimenti.
- Simulazioni naturali lunghe (60, 100, 360+ albe, campagne multiple/seeds): riservarle a anomalie o rilascio finale e soltanto se autorizzate.
- Matrici estese di climi e stagioni: usare 2–3 casi di confine deterministici mirati se il cambiamento coinvolge il clima; niente esplorazione esaustiva.
- Vecchi salvataggi: non prioritari, salvo richiesta esplicita.
- Collaudi complessivi di meccaniche non coinvolte: non eseguirli solo per abitudine.
- Doppie build e cicli ripetitivi superflui; se GitHub Actions ha compilato lo stesso identico commit, riutilizzarne i risultati verificandone lo SHA.

## Politica di escalation

Aggiungere test SOLO se un controllo minimo fallisce, emerge rischio contabile o di blocco eventi, l'utente richiede copertura più ampia, oppure si prepara una promozione ufficiale in `main`. La promozione ufficiale richiede un giudizio dedicato dei rischi: questo protocollo essenziale da solo **non è una certificazione definitiva**.

## Divisione del lavoro

**IA/Codex:** implementazione, build, integrità, contratti, test deterministici e integrazione minima, report sintetico.  
**Utente:** collaudo manuale dell'HTML in browser, usabilità, visibilità, narrativa, scelta e risoluzione degli eventi, flussi UI.  
Dopo il feedback manuale, l'IA corregge i bug mirati e ripete solo i controlli pertinenti.

## Uso nelle future chat

1. Identificare il ramo candidato e l'HEAD effettivo su GitHub.
2. Leggere **questo documento** `Documentazione/PROTOCOLLO_COLLAUDO_ESSENZIALE.md` dal repository, insieme a `Documentazione/ISTRUZIONI_IA.md` e alla specifica della funzionalità.
3. Applicare il protocollo in ogni intervento, senza dipendere dalla memoria della conversazione.
4. In caso di divergenza con checklist storiche più pesanti contenute in specifiche precedenti, applicare questo documento **alla fase di sviluppo candidata**; non sostituire i requisiti funzionali, né dichiarare la release finale approvata.
5. Per modifiche al protocollo, aggiornare questo file nel repository, non soltanto un messaggio della chat.
