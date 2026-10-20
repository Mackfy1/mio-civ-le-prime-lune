# Mio Civ — Blocco 14B/10C: ritorno al campo con effetti demografici reali

**Data:** 20 ottobre 2026. **Stato:** suite cumulativa superata in Chromium, nessuna promozione ufficiale.

## Versioni esatte
- Gioco candidato: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_88_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Atlante candidato: `Atlante/Candidati/MioCiv_Atlante_v5_51_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Test: `Test/Candidati/COLLAUDO_B14B_10C.cjs`
- Workflow: `.github/workflows/collaudo-b14b10c.yml`

## Test effettivamente eseguiti
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39442899926
- Job `118697129964`: completed/success, log letto, `{"status":"passed","passed":71,"failed":0,"errors":0}`.
- Aggiunto test con `UnifiedEventDispatcher.resolve` che usa il vero handler `resolveAbandonedReturn` e `CivEngine.receivePeople`, **senza stub del risolutore**.
- Sul ramo «Ristabilire il campo»: la popolazione regionale e globale cresce di due persone effettive; `DemographyV119.total(CivEngine.ensure(r))` corrisponde alla popolazione della regione.
- Senza carico di cibo nel gruppo, la risorsa alimentare della regione non cambia.
- Una seconda chiamata sul medesimo evento è respinta dal dispatcher senza duplicare la popolazione.
- Dopo `save(true)` e `page.reload()` reali, popolazione regionale, popolazione totale, cibo, giorno e totalizzazione demografica sono coerenti con quelli precedenti il reload.
- Confermati i 70 test cumulativi delle suite precedenti, inclusa l'esportazione UI di 43 schede e la validazione del catalogo lato Gioco.

## Limiti e prossimi gate
1. Il ramo alternativo «Raggiungere la comunità» deve ancora essere provato con una rotta realmente percorribile, consumi di cibo, migranti e arrivo effettivo.
2. Il test di ristabilimento usa un gruppo di due persone con manifesto demografico non specificato: resta da testare il trasferimento di una distribuzione reale di età e sesso e delle attrezzature.
3. La verifica delle 43 schede è contrattuale/editoriale, non una prova end-to-end di tutti i percorsi nativi né della piena configurabilità delle loro meccaniche.
4. Restano da svolgere accettazione manuale dell'interfaccia, controllo editoriale umano, matrice esaustiva dei permessi e test con salvataggi storici autentici.

## Integrità e rollback
Nessuna modifica agli HTML del Gioco/Atlante, ai file ufficiali, allo stato ufficiale o al manifest. Nessuna modifica ai motori. Per rollback dei collaudi usare `COLLAUDO_B14B_10B.cjs`; candidate v1.62.88 e v5.51 invariate.

**Valutazione:** ATLANTE NON ANCORA PRONTO per promozione ufficiale; candidato tecnicamente avanzato, idoneo alla successiva accettazione finale condizionata ai gate residui.
