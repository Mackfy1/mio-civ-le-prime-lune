# Checklist di rilascio — Mio Civ Fase 5 unificata

Spuntare solo controlli **effettivamente eseguiti**. Per ogni controllo non eseguito indicare ragione e rischio residuo.

## Base e provenienza

- [ ] `main` e `MANIFEST.json` verificati; commit base annotato.
- [ ] Se provenienza Copilot offline: `KIT_BASE.json` e percorsi dei file presenti, contenuto confrontato col commit base.
- [ ] Se `main` è cambiato dall'esportazione del kit: riconciliazione a tre vie e conflitti documentati.
- [ ] HTML ufficiale di riferimento salvaguardato e hash verificato.
- [ ] Distinte modifiche a codice, dati Atlante, interfaccia, stato partita e documentazione.

## Sorgenti e build

- [ ] Modificati soltanto sorgenti sotto `ModularizzazioneFase5/src/` e file di build/test/configurazione pertinenti, non HTML dist/ufficiali a mano.
- [ ] Ordine del manifest e dipendenze condivise rispettati; nessuna trasformazione arbitraria in ESM.
- [ ] Build dell'HTML standalone unico riproducibile.
- [ ] La Fase 5 **immutata** supera `--strict-baseline --check`; se la modifica è intenzionale, prodotto candidato con nuovo hash, manifest/test di release aggiornati senza alterare la baseline storica.
- [ ] Sintassi e validazione dei JSON/JS dei contesti incorporati verificate.
- [ ] Differenze rispetto alla base e rispetto al main corrente analizzate; nessuna perdita di motori o dati.

## Regressioni e compatibilità

- [ ] Nuova partita, tempo, decisioni e sistemi modificati testati nel browser quando possibile.
- [ ] Almeno 100 albe per modifiche a ciclo, scheduler o attivazione eventi; se non eseguibili dichiararlo.
- [ ] Salvataggio e ricaricamento; migrazione dei salvataggi coinvolti.
- [ ] Atlante editoriale, registri, eventi, scelte ed effetti applicati una sola volta.
- [ ] Progetti attivi/sospesi, `EventLab.commit` e persistenza verificati quando pertinenti.
- [ ] Coorti età/sesso, `WorkCustom`, `WorkCohorts`, `NutritionCohorts`, razioni e precedenza cacciatori preservati.
- [ ] Nessuna esecuzione di codice proveniente da JSON narrativi.
- [ ] Interfaccia unico HTML Gioco + Atlante preservata.

## Promozione e tracciamento

- [ ] Changelog completo e test eseguiti/mancanti documentati.
- [ ] Branch e PR verificati da GitHub Actions; rischi residui dichiarati.
- [ ] Nessuna scrittura automatica sui vecchi HTML a due file.
- [ ] Utente ha approvato la promozione; merge su main e verifica post-merge.
- [ ] `MANIFEST.json`, `STATO_PROGETTO.md`, `REGISTRO_MODIFICHE.md` aggiornati se cambiano versione o fonte tecnica.
- [ ] Nuovo kit Copilot esportato dal `main` aggiornato e vecchio kit contrassegnato come storico.

**Nota:** la certificazione browser di una fixture tecnologica non equivale a certificare progressione naturale, economica o tutte le migrazioni.
