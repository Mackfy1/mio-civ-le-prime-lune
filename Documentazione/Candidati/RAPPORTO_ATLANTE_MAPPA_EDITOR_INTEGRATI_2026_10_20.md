# Atlante integrato: clic sulla mappa → editor diretto — 20 ottobre 2026

## Candidata e base
- PR #13; branch `candidata/atlante-mappa-editor-integrati-20261020`.
- Base esatta: PR #12, commit `020ca95c6ea3dbeb0e729be2c4b567c8586418d0`.
- Nessuna modifica a `main`, `MANIFEST.json` o `STATO_PROGETTO.md`. Origini non toccate.

## Difetto di usabilità risolto
La precedente candidata esponeva due esperienze distinte: la mappa storica con vecchio ispettore e un catalogo separato aperto tramite «Modifica nel catalogo». Il test dell'evento nuovo non verificava la continuità d'uso.

Adesso:
1. La toolbar **Gestisci eventi** è visibile sotto l'intestazione sull'intera larghezza della pagina. Contiene `Nuovo evento`, `Importa catalogo JSON`, `Esporta JSON per il Gioco`, `Ripristina` e il tipo del nuovo evento.
2. Il pannello destro mostra **sempre l'editor del catalogo canonico**, non l'ispettore storico. L'elenco interno è facoltativo/richiudibile.
3. Un clic su un nodo nativo della mappa seleziona immediatamente nell'editor le proprietà autorizzate della stessa scheda. I nodi degli eventi creati usano lo stesso editor. Il vecchio modulo documentale, i dati storici e le migrazioni restano in codice ma non costituiscono un secondo percorso visibile.
4. Per gli eventi nativi `{{originale}}` resta nel catalogo JSON come compatibilità **solo interna**: nel modulo non compare come testo da compilare. Il campo `Narrazione personalizzata (vuota = originale)` è modificabile; se vuoto preserva il racconto dinamico; se compilato lo sostituisce. Un tasto ripristina la narrazione originale.
5. Un riferimento storico `D.events[id].intro` è mostrato in un dettaglio apribile chiaramente denominato «riferimento narrativo storico» e **non** scambiato per testo runtime completo: la narrazione nativa può dipendere da popolazione, situazione e altre condizioni della partita.

**Importante:** non è stata aggiunta la possibilità di editare letteralmente tutte le varianti del testo dinamico originale dei motori native; ciò richiederebbe un lavoro specifico sui template di `SocialEngine` e altri motori. L'intervento consente di sostituire il testo principale, non di ricostruire/parametrizzare tutte le frasi del motore.

## File e build
- `Modularizzazione/src/atlante/template.html`: toolbar globale, pannello catalogo persistente e directory richiudibile.
- `Modularizzazione/src/atlante/css/stile-05.css`: layout unico mappa + editor, adattamento mobile (il pannello si apre alla selezione dell'evento).
- `Modularizzazione/src/atlante/js/01-atlante-editor.js`: selezione mappe instradata al catalogo; nessun clic intermediario.
- `Modularizzazione/src/atlante/js/12-validatore-catalogo.js`: UI del testo nativo e selezione diretta dal grafo, senza modificare `UnifiedCatalogRules44`.
- `Modularizzazione/dist/MioCiv_Atlante_Catalogo_Canonico_CANDIDATO.html`: HTML autonomo ricostruito.
- `Modularizzazione/config/atlante.json`: checksum della build.

Il Gioco e il suo HTML della PR #12 restano invariati.

## Test effettivamente eseguiti
[CI GitHub Actions run 39506259754 — SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39506259754):
- Identità della build Atlante e Gioco: PASS.
- Parsing e invarianti statici: PASS.
- Compilazione riproducibile in cartella pulita: PASS.
- Chromium headless apertura di entrambi gli HTML offline: PASS.
- Browser probe dell'Atlante: toolbar con quattro comandi principali visibili, editor destro persistente, vecchio ispettore nascosto: PASS.
- Browser probe: clic effettivo sul nodo «La Prima Voce», campo narrazione leggibile (senza token) e modifica salvata nel catalogo, successivo ripristino del testo dinamico originale: PASS.
- Browser probe regressione delle 39 schede native: PASS.
- Test end-to-end «La scelta del focolare» con importazione nel Gioco, trigger, scelta, effetti, ledger, load e reimportazione: 34/34 PASS.

## Limiti
- La verifica d'interfaccia riguarda Chromium headless, non un collaudo visivo manuale su tutti i dispositivi e risoluzioni.
- Salvataggi personali storici non provati; quattro origini mantenute ma non riparametrizzate.
- Il testo dinamico nativo non può essere visualizzato integralmente fuori dallo stato corrente del Gioco; il riferimento storico non è una copia esatta.
- Nessuna promozione automatica su `main`.
