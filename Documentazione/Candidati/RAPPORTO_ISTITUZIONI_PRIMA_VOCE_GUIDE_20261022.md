# Certificazione candidata — Catalogo Istituzioni e prima catena storica

Data: 22 ottobre 2026. Base ufficiale precedente: `main` dopo PR #20; origine dei testi: `Documentazione/EventiV2` nella branch storica `feat/eventi-v2-documentazione-20261021`.

## Dipendenze e ordine di integrazione
- PR #21: `feat/catalogo-istituzioni-configurabili-20261021`, Catalogo Istituzioni, 6 caratteristiche, contratti, persistenza e SocialEngine.
- PR #22: `feat/eventi-prima-voce-guide-20261021`, derivata esattamente dalla branch #21 (ahead 16, behind 0, riscontro del 22 ottobre).
- Prima integrare #21, poi #22 senza ripristinare i cataloghi nativi.

## Funzionamento
- `Documentazione/Candidati/CATALOGO_PRIMA_VOCE_GUIDE_20261021.json`: due eventi `registry`, `governo-fondazione` e `governo-riconoscimento`; quattro istituzioni storiche e sedici scelte di leadership condizionate dal governo.
- Le istituzioni personalizzate si dichiarano nel Catalogo delle Istituzioni, separato dagli eventi. La prima catena può essere ampliata oltre quattro governi; la scelta valida viene applicata da `UnifiedSocialEffects512` e `SocialEngine`, senza effetti duplicati.
- `La Prima Voce`: introduzione basata sui dati reali di `ExperienceEngine.ensure().work`; fallback se assenti.
- `Il riconoscimento delle guide`: testo introduttivo storico per governo oppure fallback con il nome dell'istituzione personalizzata; l'evento segue immediatamente la scelta di governo senza avanzamento del giorno.
- Persistenza istituzione, criterio e assi culturali nello stato della partita. Nessun evento storico nativo viene riattivato; i vecchi ID delle istituzioni rimangono solo come compatibilità del motore.
- Le caratteristiche intrinseche descrittive non creano automaticamente nuove meccaniche.
- **Limitazione attuale:** catalogo istituzioni ed eventi sono importati separatamente, non esiste ancora un pacchetto congiunto.
- **Limitazione attuale:** la superficie di editing istituzionale è un pannello JSON, non ancora un editor visuale con singoli campi personalizzati.

## Test eseguiti
- PR #21, commit `83e7ebbf662c18c6ca1181c6bcbbee59eeb4016f`: tre workflow Actions superati, compreso test quinto governo e riconoscimento della guida.
- PR #22, commit `598d39aa3d41dfa08a0906e5504f87bf09c3434c`: workflow Studio e browser concluso con successo; prova reale `test_first_voice_guides.mjs` su chief, council, assembly, guides e consiglio-anziani, collegamento immediato, introduzioni, 4 scelte per governo, variazione assi e normalizzazione salvataggio.
- Sullo stesso commit #22, controllo separato `build modulare candidata` non superato per file dist non aggiornati. Serve generare e versionare entrambi gli HTML e verificare nuovamente prima dell'integrazione.

## Vincoli da preservare
Nessun ritorno dei cataloghi `native-presentation` e nessuna modifica a Origini o Tutorial. Mantenere coorti, lavoro, Nutrizione, Distribuzione Alimentare, SocialEngine, salvataggi e le verifiche di sicurezza del catalogo. Non dichiarare test non eseguiti.
