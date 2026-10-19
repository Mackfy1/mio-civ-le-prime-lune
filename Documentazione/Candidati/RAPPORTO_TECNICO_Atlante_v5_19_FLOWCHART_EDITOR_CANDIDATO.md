# Mio Civ — Atlante v5.19 — Flow chart ed editor unificato integrati
19 ottobre 2026. **CANDIDATO NON APPROVATO.**

Base: Atlante v5.18 SHA blob `89a957e33e8038ff0ce9834c728204d16934ad96` nel repository ufficiale `Mackfy1/mio-civ-le-prime-lune`. Gioco v1.62.29 invariato. Documentazione STATO_PROGETTO.md, ISTRUZIONI_IA.md, ARCHITETTURA.md, MANIFEST.json, rapporto v5.18 letti. Ufficiali invariati: Gioco v1.61 e Atlante v3.1.

## Regressione corretta
La v5.18 nascondeva la shell storica. La v5.19 **ripristina il flow chart originale come schermata iniziale**, mantenendo 43 schede e 26 collegamenti identici in `atlasData`. Restano navigazione pan/zoom, filtri, cronologia, archivio, meccaniche e parametri. Il catalogo unificato (schema 3.4) si apre in un pannello a destra; può espandersi e tornare alla mappa. I nodi con binding nativo autorizzato espongono il comando «Modifica nel catalogo» nel dettaglio; tre contratti opzionali restano collegabili soltanto tramite l'operazione esplicita. Nodi puramente documentali non simulano effetti. I nuovi eventi registry sono mostrati in una corsia separata del diagramma, senza creare archi fittizi.

## Integrità e compatibilità
La UI usa l'unico catalogo validato; nessuna seconda simulazione o copia degli eventi. `atlasData` (43 schede/26 archi) e `unifiedCatalogData` (schema 3.4, 16 eventi) sono invariati byte per byte. Tre soli controller JS modificati: rendering grafo/zoom, selezione nell'inspector storico senza fullscreen forzato, controller catalogo per sincronizzazione e apertura. Persistenza `miociv-atlante-catalogo-v519`, recupera v518/v517 e precedenti senza cancellare le chiavi. Esportazione nominata v5.19. Gioco non modificato. Limite: i nuovi nodi non sono legati automaticamente al grafo, in mancanza di un contratto validato di relazioni.

## Prove eseguite
Parsing V8 di tutti i 9 script HTML/JSON, PASS. Verifica ID HTML univoci (123), PASS. Diff dei blocchi script: solo 3 JS di interfaccia cambiati, nessun JSON, PASS. Preservazione byte dei 43 nodi/26 archi del flow chart e dei 16 eventi nel catalogo, PASS. Presenza CSS della shell iniziale, collegamento per ID, corsia registry, recupero v518 e controllo apertura/chiusura: controlli statici PASS.

**Non eseguiti:** browser effettivo, tap/navigazione grafo, zoom e pan reali, editing su partite personali, importazione nel Gioco, F5, regressioni end-to-end e multi-tab. Non promuovere prima del collaudo.

## Test e rollback
Aprire l'Atlante v5.19: deve essere visibile immediatamente il grafo originale; selezionare `prima-voce`, cliccare «Modifica nel catalogo», provare editor affiancato e a tutto schermo; chiudere e usare zoom/pan. Selezionare `tutorial-lavoro`, che deve essere dichiarato documentale senza falso collegamento. Creare evento registry, tornare alla mappa, verificare nodo in sezione eventi nuovi; esportare JSON schema 3.4, ricaricare (F5) e importare nel Gioco v1.62.29. Backup del catalogo; rollback Atlante v5.17 o v5.18, Gioco v1.62.29. Non modificati MANIFEST.json e STATO_PROGETTO.md.

## Addendum — test runtime isolati dopo la pubblicazione

L'HTML v5.19 è stato riletto dal repository (blob `92a8d064eaff5e355acd97d756b6ae2f38880ce4`) ed è stato estratto il **corpo effettivo** del ponte `bridge519`. Sette prove V8 isolate sul catalogo e sui 43 eventi storici embedded hanno avuto esito positivo:
1. **15** schede storiche riconosciute per ID come native collegate.
2. **3** schede riconosciute come contratti già autorizzati ma non collegati.
3. **25** schede classificate correttamente come documentali, senza pulsante di applicazione nativa.
4. **1** evento registry del catalogo base proiettato sulla mappa.
5. Identificatore registry originale `laboratorio-fuoco` mantenuto.
6. Nodo nuovo collocato sotto le corsie storiche esistenti, senza creare archi fittizi.
7. I **26** collegamenti dell'archivio storico rimangono intatti.

Queste prove sono **isolate**, non simulano click e DOM in un browser reale. I collaudi manuali e il passaggio completo Atlante → Gioco → F5 rimangono obbligatori prima di qualsiasi promozione.
