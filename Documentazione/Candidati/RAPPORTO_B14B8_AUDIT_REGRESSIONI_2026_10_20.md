# Mio Civ — Blocco 14B/8: audit iniziale e regressioni cumulative

**Data:** 20 ottobre 2026. **Stato:** verifiche automatiche superate; audit funzionale 43/43 ancora da completare. Nessuna promozione.

## Sorgenti e basi
- Gioco candidato: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_83_Riforme_Scorte_Tutela_B14B7DE_CANDIDATO.html`.
- Atlante candidato: `Atlante/Candidati/MioCiv_Atlante_v5_46_Riforme_Scorte_Tutela_B14B7DE_CANDIDATO.html`.
- Documenti letti: `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`, `MANIFEST.json`, `Documentazione/Candidati/INVENTARIO_43_EVENTI_ORIGINALI_v4_6_CANDIDATO.md`, rapporto B14B/7DE-7F.
- Suite autonoma: `Test/Candidati/COLLAUDO_B14B_8.cjs`. Workflow: `.github/workflows/collaudo-b14b8.yml`.

## Esito finale — effettivamente eseguito in Chromium
- https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39423295932
- Job Chromium `118629414507`: `completed/success`.
- Log controllato: `{"status":"passed","passed":47,"failed":0,"errors":0}`.
- 43 prove pregresse, più quattro nuove:
  1. Catalogo `native-presentation`: raccolta degli ID, assenza di duplicati e rilevazione dei record con configurazioni meccaniche.
  2. Politica riserve sconosciuta: `StockEngine.known` impedisce lo sblocco implicito, la riforma ripiega su `libero`, scorte, popolazione e tecniche note immutate.
  3. Tutela locale: priorità `0`, ripristino della direttiva generale con `null`, isolamento dalle altre regioni, blocco replay e nessuna creazione di popolazione.
  4. Salvataggio e riapertura: politica regionale `stagionale` persistente, numero di memorie coerente.
- Run intermedio https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39423059798: **FAIL 46/47**. La fixture creava `r.local={}` senza `priorities`; `normalizeSave` la interpretava come stato legacy e sostituiva l'intero oggetto locale, azzerando `policy`. Correzione: fixture con schema locale completo, analogo a quello creato dal motore nativo. Run finale verde. Questa osservazione resta un caso di robustezza della migrazione da approfondire.

## Audit 43 eventi: portata e limiti
- Inventario storico v4.6: 43 schede, 20 decisionali e 23 non decisionali; **questi valori sono storici**, non ancora una riclassificazione completa della coppia v1.62.83/v5.46.
- Nel catalogo corrente il test controlla che gli ID `native-presentation` non siano duplicati e individua le proprietà meccaniche note. **Non confronta ancora il set completo dei 43 ID storici con tutti gli effettivi produttori runtime**, né certifica la configurabilità meccanica delle 43 schede.
- Riforme effettivamente collaudate: SocialEngine, lavoro, diritto alle razioni, garanzia alimentare, precedenza cacciatori, scorte e tutela; la suite non dimostra il supporto meccanico configurabile a predatori, spedizioni, segnali, cronache, origini, tutorial e cambi di stagione.
- Le 23 schede non decisionali non devono diventare eventi decisionali o produttori autonomi di risorse.

## Attività residue 14B/8
1. Confrontare gli ID del registro a 43 voci, gli ID del catalogo corrente e i punti di produzione/attivazione dei motori; produrre matrice **per singolo evento** con meccaniche configurabili, solo narrativa, trigger, parametri non collegati e test mancanti.
2. Verificare dinamicamente le famiglie predatori, spedizioni e segnali con scenari realistici; ampliare gli adapter progressivamente, senza esecuzione di JSON come codice.
3. Aggiungere una fixture legacy mirata per `normalizeSave` con `r.local` parziale, decidendo esplicitamente quali campi validi preservare nel processo di migrazione; non assumere che un semplice oggetto vuoto equivalga a una partita reale.
4. Testare inoltre il salvataggio della tutela locale dopo reload e casi multipli regione/specie.
5. Nessun aggiornamento a `MANIFEST.json`, file ufficiali e `STATO_PROGETTO.md`; rollback alla precedente suite di test B14B/7DE e alle candidate v1.62.82/v5.45, se necessario.

**Nota sul rilascio:** questa sessione aggiunge collaudi e documentazione, non una nuova coppia HTML né una promozione ufficiale.
