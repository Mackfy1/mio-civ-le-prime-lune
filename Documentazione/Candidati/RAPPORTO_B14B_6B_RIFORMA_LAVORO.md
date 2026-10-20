# Mio Civ — B14B/6B — Parametri di riforma lavorativa da Atlante
Data: 20 ottobre 2026. Stato: **candidate collaudate, NON promosse**.

## Base e arrivo
- Gioco base: v1.62.77, `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_77_Consuetudini_Memoria_B14B6A_CANDIDATO.html`.
- Atlante base: v5.40, `Atlante/Candidati/MioCiv_Atlante_v5_40_Tutela_Locale_B14B_CANDIDATO.html`.
- Gioco candidato valido: **v1.62.79** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_79_Riforma_Binding_B14B6B_CANDIDATO.html`.
- Atlante candidato abbinato: **v5.42** `Atlante/Candidati/MioCiv_Atlante_v5_42_Riforma_Binding_B14B6B_CANDIDATO.html`.
- Candidate intermedie v1.62.78 e v5.41 non hanno il binding completo e **non devono essere promosse**.

## Collegamento e interventi mirati
- Inserito binding `native-presentation` `peso-riforma` nel catalogo unificato di Gioco e Atlante, con runtime `weight-of-traditions`, `SocialEngine` e quattro decisioni nativamente esistenti. L'evento originale resta proprietario della risoluzione.
- `UnifiedCatalogRules44.clean`: autorizza solo la proprietà `workReform` della scheda `peso-riforma`, con oggetto esatto `{adapt,reform}` e ciascuna modalità fra `tutti`, `maschi`, `femmine`, `nessuno`. Rifiuta attività arbitrarie e campi aggiuntivi.
- `SocialEngine.traditionChanges`: rilegge la configurazione validata dalla partita e costruisce anteprima e conseguenza per l'attività determinata dal contesto storico. Se il campo è assente conserva il comportamento nativo.
- `SocialEngine.adoptTradition`, già corretto in B14B/6A, applica il permesso mediante `WorkCustom.change`, che registra cronologia e memoria una sola volta.
- Editor Atlante: due selettori per le scelte Adattare e Riformare; distingue permessi da direttive numeriche e non offre lo sblocco di attività sconosciute.

## Collaudi eseguiti
Suite `Test/Candidati/COLLAUDO_B14B_6B.cjs`, workflow `.github/workflows/collaudo-b14b6b.yml`.
- Primo run https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39416045145 — **29 PASS / 2 FAIL**: mancava il record nativo `peso-riforma` nel catalogo; trovato e corretto.
- Run finale https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39416335303 — **SUCCESS: 31 PASS / 0 FAIL / 0 errori**, verificato dai log Chromium del job 118606158823.
- Copertura mirata: validazione e rifiuto di quattro payload illegali; permesso `femmine` dalla scelta `adattare`; testo anteprima; stato di `WorkCustom`; cronologia e chiusura formativa; nessuna modifica a direttive e regioni; replay non duplicato; salvataggio e ricarica.
- Le 28 prove precedenti, incluse regressioni da B14B/5 e B14B/6A, restano superate nella suite.

## Limiti e rischi documentati
- **Non ancora verificato con un test end-to-end UI che azioni fisicamente i due selettori Atlante, esporti il JSON e lo importi nel gioco**, né una prova completa della ripartizione `WorkCohorts` alla prossima alba dopo il permesso configurato. Le prove attuali installano il catalogo tramite API browser e testano meccanica, validazione e persistenza.
- La scelta della **attività** resta quella individuata dal contesto di `Il Peso delle Tradizioni` ed è intenzionalmente non editabile: modificarla arbitrariamente contraddirebbe il precedente realmente in discussione.
- Altri eventi e riforme, inclusi quelli non ancora rappresentati in un binding `native-presentation`, richiedono audit separato. Non dichiarare configurabilità completa dei 43 eventi.
- Il catalogo del Gioco e quello dell'Atlante includono il nuovo record; una verifica editor → export → import è il prossimo passaggio prima di promozione.

## Stato ufficiale
`MANIFEST.json`, HTML ufficiali e `STATO_PROGETTO.md` non modificati. Rollback: candidate v1.62.77 / v5.40 del B14B/6A.