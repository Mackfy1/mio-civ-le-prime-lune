# Mio Civ — B14B/10D · Collaudo migrazione e pre-rilascio Atlante

**Data:** 20 ottobre 2026. **Stato:** 73 PASS / 0 FAIL / 0 errori Chromium; non promuovere automaticamente.

## Basi
- Gioco candidato v1.62.88: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_88_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Atlante candidato v5.51: `Atlante/Candidati/MioCiv_Atlante_v5_51_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Suite: `Test/Candidati/COLLAUDO_B14B_10D.cjs`
- Workflow: `.github/workflows/collaudo-b14b10d.yml`
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39444577007
- Job `118702962826`: completed/success; log effettivamente letto, `{"status":"passed","passed":73,"failed":0,"errors":0}`.

## Copertura aggiunta
1. Decisione reale «Raggiungere la comunità» del dispatcher, sulla prima rotta percorribile dello scenario Excel, senza stub di `resolveAbandonedReturn`.
2. Migrazione nativa registrata una volta, verifica provenienza/destinazione/persone/superstiti/consumo del cibo e anti-replay.
3. Primo `save(true)` e `page.reload()`: il viaggio ancora in transito sopravvive.
4. Arrivo applicato mediante **vero `deliverMigration`**, controllo incremento demografico, coorti e scorte destinazione; eliminazione della migrazione consegnata, salvataggio e secondo `page.reload()`.
5. `normalizeSave` di una partita parziale con campi legacy mancanti: restauro degli schemi e popolazione/cibo invariati nella regione verificata.
6. Confermati tutti i 71 test preesistenti senza fallimenti.

## Distinzione delle garanzie
L'arrivo è stato invocato sul vero `deliverMigration` dopo aver portato il giorno all'istante di arrivo, **non** tramite l'intero ciclo automatico `tick()` fino a scadenza. Non asserire che il scheduler di consegna sia stato coperto end-to-end in questa nuova prova. La validazione ha usato un manifesto demografico non specificato, non una matrice esplicita età/sesso.

## Residui per release
- Migrazione percorsa automaticamente attraverso le albe e suoi possibili eventi concorrenti.
- Manifesti reali di età/sesso, strumenti e risorse con casistiche limite.
- Test end-to-end di tutti i 43 eventi: ad oggi 43/43 nel catalogo e compatibilità contrattuale, ma non 43/43 risoluzioni native individualmente esercitate.
- Esame umano dell'editor e dei testi, test con veri progetti/salvataggi storici importati, matrice dei permessi di modifica delle meccaniche.
- Nessuna dimostrazione di piena configurabilità di tutte le 43 schede: le modifiche narrative rimangono distinte dai parametri autorizzati del motore.

## Valutazione
**ATLANTE NON ANCORA PRONTO alla promozione ufficiale**; candidato v5.51 tecnicamente solido e pronto per una prova di accettazione finale, ma i gate sopra non sono tutti chiusi.

## Integrità
Invariati file HTML candidati, HTML ufficiali, `MANIFEST.json`, `Documentazione/STATO_PROGETTO.md`. Nessuna promozione o nuova versione HTML necessaria. Rollback suite: B14B/10C, HTML candidati invariati.
