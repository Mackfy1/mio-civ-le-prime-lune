# Mio Civ — Blocco 14A: coerenza editoriale Atlante

20 ottobre 2026 — candidata Atlante v5.33, non promossa.

## Problema verificato
La precedente candidata Atlante v5.32 includeva ancora intestazioni visibili riferite a v5.29, una descrizione di gioco v1.62.29/schema 3.4 e un nome file export riferito a v5.21/schema 3.4, mentre il catalogo corrente è miociv-unified-events/3.5 e il gioco candidato di riferimento è v1.62.67.

## Modifiche
Nuova candidata Atlante/Candidati/MioCiv_Atlante_v5_33_Etichette_Catalogo_B14A_CANDIDATO.html.
Sei sostituzioni univoche riguardano solo il title, intestazioni del pannello, etichette di compatibilità, conferma ripristino e nome del file JSON esportato. Nessuna mutazione di funzioni meccaniche, catalogo, strutture di salvataggio o codice del motore. I riferimenti storici nei commenti JS sono rimasti immutati.

## Verifiche
La suite integrata Test/Candidati/COLLAUDO_B13A_B13B.cjs punta ora all'Atlante v5.33. GitHub Actions https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39405480079 conclusa SUCCESS, **21 test superati, 0 falliti, 0 errori**. Include creazione evento, export JSON scaricato in Chromium, import nel gioco v1.62.67, effetti reali, attivazione automatica, controlli regionali, migrazione sintetica e avanzamento 30 albe.

## Limiti
Si tratta di correzione delle etichette, non di nuove meccaniche del Blocco 14. L'identificatore schema 3.5 non è stato cambiato. La documentazione ufficiale STATO_PROGETTO.md e MANIFEST.json rimangono invariati perché la v5.33 non è stata promossa. Non è stata verificata una versione ufficiale nuova.
