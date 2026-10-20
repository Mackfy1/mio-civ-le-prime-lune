# Mio Civ — B14B/4 · Consuetudini fondative: Primo Patto
Data: 20 ottobre 2026. **Candidate non ufficiali, collaudo Chromium non ancora confermato.**

## Sorgenti esatte
- Gioco: v1.62.70, blob b40ed57e83fc2f2d077647d821baffb9d6d15495.
- Atlante: v5.36, blob 97356187c5e63591f1d57e2049d8b7c0e28c5520.
- Nuove candidate: Gioco v1.62.71 e Atlante v5.37, entrambe in cartelle Candidati.

## Modifiche
- Primo Patto (`primo-patto`): nuova proprietà opzionale `customRules` nel record `native-presentation`. Le sole quattro chiavi legali sono `scorte_comuni`, `sostegno_giovani`, `sostegno_adulti`, `sostegno_fragili`. Ogni chiave ammette solo `pari`, `giovani`, `adulti`, `fragili`.
- Editor Atlante: quattro selettori espliciti nel catalogo unificato, con descrizioni delle conseguenze. Nessuna nuova azione registry.
- `UnifiedCatalog44.clean` in Gioco e Atlante: stessi vincoli stretti su chiavi e valori, senza codici o stringhe arbitrarie.
- `SocialEngine.firstPactEvent`: anteprima del diritto alimentare effettivamente configurato; nessun commit durante l'anteprima.
- `SocialEngine.adoptFirstPact`: rimane unico proprietario del commit. Scrive la regola su `S.foodCustom.rule` e nell'effetto persistente `social.firstPact.effect.rule`; mantiene il blocco `social.formative.customs` contro le applicazioni ripetute.
- Le scelte `tutela_locale` e `autonomia` restano native, senza modifica. Nessun cambiamento a politica delle scorte, razioni volontarie, coorti, nutrizione o consuetudini lavorative.

## Collaudo
- Suite creata: `Test/Candidati/COLLAUDO_B14B_4.cjs`, basata sulla suite già verificata nel blocco precedente e integrata con quattro casi applicativi e rifiuto di input illegali.
- Workflow pubblicato: `.github/workflows/collaudo-b14b4.yml`.
- **Non dichiarare PASS finché non viene verificato l'esito di GitHub Actions.** La creazione dei file non è una prova browser.
- Verifiche ancora richieste: esecuzione e analisi Chromium, editor → export → import effettivo delle nuove select, salvataggio/ripristino completo di una partita e regressione.
- Nota editoriale: la descrizione originaria delle scelte rimane modificabile e può divergere dal diritto selezionato; la descrizione degli effetti viene aggiornata dal motore. Valutare una sincronizzazione editoriale prima della promozione.

## Passi successivi
1. Correggere le eventuali anomalie segnalate dal workflow, senza promuovere prematuramente queste versioni.
2. Parametrizzare in blocchi distinti la tutela locale, WorkCustom e le riforme di «Il Peso delle Tradizioni» dopo la ricognizione dei vincoli reali.
3. Conservare `MANIFEST.json` e gli ufficiali invariati.
