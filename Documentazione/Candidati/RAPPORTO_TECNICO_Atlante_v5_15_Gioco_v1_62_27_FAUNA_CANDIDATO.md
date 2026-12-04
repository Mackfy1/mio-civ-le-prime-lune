# Mio Civ — Atlante v5.15 / Gioco v1.62.27 — Fauna e caccia
**19 ottobre 2026 · CANDIDATI NON PROMOSSI**

## Base esatta
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_26_Lavoro_Atlante_v5_14_CANDIDATO.html` (blob `41daf179dbc6df26492049f6a11bd4016e949ebb`).
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_14_Lavoro_CANDIDATO.html` (blob `29ad5ee9b2b4a5d0c84b05f76c199d3221c200a6`).
- `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json` e rapporto v5.14 consultati da main. Nessuna modifica agli ufficiali v1.61 / v3.1 né alle candidate precedenti.

## Contratto `miociv-unified-events/3.2`
- Nuova condizione `fauna.evidence` per campo abitato con parametri `target`, `species`, `metric`, `compare`, `value`. Metriche: specie identificata localmente, albe da un **avvistamento realmente registrato**, quantità simulata di cattura nell'ultima alba con lavoro di caccia effettivo, numero documentato di battute consecutive infruttuose, conteggio storico regionale di incontri con predatori / feriti / morti. I dati assenti valgono NON SODDISFATTO, anche con `lte`; la mera presenza di `faunaState.populations` non viene mai letta per attivare un evento.
- Solo livelli di `faunaKnowledge` da `avvistamento` in su autorizzano condizioni per specie; `tracce` non identifica la specie per il pubblico, quindi non viene rivelata. `faunaSightings.last` deve avere `kind=avvistamento`, giorno valido.
- `hunted` legge `last.huntBySpecies`, output continuo in *esemplari equivalenti*, non numero di animali effettivamente trovati o catturati. `missed` legge l'esperienza `HuntingWatch` notificata nella stessa alba; `predator-*` legge esclusivamente il registro `social.experiences.predatorIncidents.regions`, mai la pressione o il rischio simulato.
- Azione `fauna.hunt.priority` per una specie presente nell'elenco delle 23 specie del modello **ma localmente identificata** e in un campo abitato: imposta solo `r.local.hunt[species]` con priorità 0–4, seguendo la convenzione dei controlli regionali e pulendo l'avviso delle battute infruttuose attraverso `HuntingWatch.reset`. L'operazione agisce sulla copia transazionale dello stato e lascia intatte popolazioni, densità, predazioni, eventi nativi, cibo e lavoratori. L'effetto vale dalle albe successive.
- Vietati spawn di fauna, modifica delle popolazioni, forzatura di incidenti, cancellazione di feriti / morti, trasferimento di prede, modifica arbitraria di conoscenza. Le 43 schede native, incluse quelle dei predatori, mantengono il motore originale.

## Compatibilità
- `UnifiedCatalogRules44` valida schema 3.2 e converte cataloghi 2.0–3.1, mantenendo contratti sociali 2.9, salute 3.0 e lavoro 3.1.
- La chiave editoriale diventa `miociv-atlante-catalogo-v515` e recupera la v514.
- Demo: 50 eventi (5 esempi fauna); base: 16 eventi.
- Non importare cataloghi 3.2 nei candidati v5.14 / v1.62.26, poiché non supportano lo schema.

## Test preparatori eseguiti
51 verifiche di preparazione: sintassi JS, parsing JSON embedded, contratti positivi e negativi, condizioni su registri simulati, anti-leak delle tracce, date coerenti, letture non mutanti e uguaglianza byte del corpo di 16 moduli originali. **Non equivalgono a test di browser o simulazioni complete.**

## Verifica manuale raccomandata
1. Nell'Atlante v5.15 scegli `fauna.evidence` e una specie confermata dal campo. Esporta schema 3.2, importalo nel Gioco v1.62.27.
2. Sulla copia della partita prova `fauna.hunt.priority` per una specie avvistata e controlla la direttiva locale dopo la scelta, senza cambiare i valori globali. Usa F5 e verifica che non si riapplichi.
3. Una specie con sole tracce deve **non** soddisfare `identified` e non essere autorizzata per la direttiva.
4. Prova la condizione su caccia positiva dopo un'alba effettiva, e l'assenza di dati/storia/incidenti. Non devono apparire specie o predatori inventati.
5. Osserva i moduli originali di caccia, predatori, nutrizione e lavoro, e controlla che i valori reali restino coerenti.

## Limitazioni e rollback
Test interattivi HTML/F5, salvataggi personali, simulazione end-to-end di molte albe, concorrenza multi-tab e verifica completa delle catene evento **non eseguiti**.
Rollback alla coppia v5.14 / v1.62.26, eseguendo prima backup della partita.

## Addendum — test aggiuntivi eseguiti dopo la pubblicazione iniziale

**10 prove runtime isolate** dei corpi reali `HuntingWatch`, `UnifiedFaunaContract515`, `UnifiedFaunaEffects515` con dipendenze simulate circoscritte: cambio priorità locale; reset reale del contatore di battute infruttuose; priorità globale invariata; popolazioni di fauna invariata; stato `S` originale invariato e ripristinato; seconda scelta identica senza doppio effetto; specie nota solo da tracce non modificabile; destinazione inesistente rifiutata; attività caccia bloccata rifiutata; direttiva di specie non disponibile rifiutata. Tutti PASS.

**6 controlli sul validatore reale del catalogo** `UnifiedCatalogRules44.clean`: baseline 3.2 da 16 eventi accettata, demo 3.2 da 50 eventi accettata, demo storico 3.1 da 45 eventi migrato, effetti lavoro/salute/società presenti dopo migrazione, specie inventata rifiutata, parametro nascosto non consentito rifiutato. Tutti PASS.

**Totale di questo blocco: 51 controlli preliminari + 10 prove runtime isolate + 6 verifiche del catalogo = 67 controlli positivi.** Restano espressamente NON eseguiti il caricamento in browser reale, il click dell'editor, la simulazione completa attraverso più albe, test di salvataggi personali e ripresa F5, l'anti-doppia attivazione in due schede concorrenti. Il risultato non costituisce promozione ufficiale.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_14_Lavoro_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_14_Lavoro_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_26_Lavoro_Atlante_v5_14_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_26_Lavoro_Atlante_v5_14_CANDIDATO.html)
