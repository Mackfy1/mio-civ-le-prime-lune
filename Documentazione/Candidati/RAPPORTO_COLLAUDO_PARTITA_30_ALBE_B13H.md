# Mio Civ — B13H: collaudo di avanzamento partita (30 albe)

Data: 20 ottobre 2026. **GitHub Actions SUCCESS — 21 PASS, 0 FAIL, 0 errori.**
Esecuzione: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39404886580

## Test aggiunto
Suite: Test/Candidati/COLLAUDO_B13A_B13B.cjs, prova B13H.
La suite usa Chromium/Playwright, invoca trenta volte l'handler installato sul pulsante #dayBtn tramite dispatchEvent('click') (anziché chiamare tick() direttamente), misura il progresso effettivo del giorno, la finitezza e non-negatività di cibo, foraggio e popolazione negli insediamenti abitati e verifica persistenza di giorno, popolazione, cibo e foraggio dopo reload della pagina.

## Contesto importante
Per mantenere continuo il test, il fixture disabilita EventLab e l'eventPack ed elimina pending e rapporti di spedizione; durante il test, se compare una nuova scelta o un rapporto, la routine di isolamento tenta di risolverla e, in ultima istanza, svuota pending/rapporti. **Non** considerare questa procedura equivalente al percorso reale dell'utente nelle decisioni obbligatorie. Gli altri motori dell'alba continuano ad essere richiamati dal normale gestore. L'overlay iniziale intercettava i clic fisici: il primo run #39404692395 ha avuto 20 PASS e un timeout dell'interfaccia; il successivo utilizza dispatchEvent sullo stesso bottone e ha 21 PASS.

## Cosa non dimostra
Non copre 30 albe con tutti gli eventi attivi, interazioni manuali delle decisioni obbligatorie, né una partita di lunga durata (100+ albe). Non copre la migrazione di un autentico file di salvataggio di una versione storica. Il test verifica gli invarianti di base, non tutti gli invarianti ecologici, economici e delle coorti; la prima parte della suite contiene verifiche funzionali più mirate.

Nessun HTML del Gioco/Atlante modificato, nessuna versione candidata promossa e MANIFEST.json invariato.
