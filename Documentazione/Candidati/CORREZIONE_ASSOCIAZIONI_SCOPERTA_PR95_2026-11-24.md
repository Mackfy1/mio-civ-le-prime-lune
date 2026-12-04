# PR #95 — Associazioni degli annunci di scoperta

Base `da02399248080acfe85c2c1b4438167fb0e1fd82`, ramo `candidate/ricerca03-prime-abitazioni`. Correzione solo editoriale: `linkedEvents()` in `src/atlante/061-part.jsfrag` non riconosceva l'annuncio originale `scoperta-prime-abitazioni`.

## Modifica

Riconoscimento generale quando l'evento ha delivery `discovery` e almeno una condizione `state.check` con parametro `civ.tecnologia_conosciuta`, comparatore `eq`, valore strettamente `true` e `context` uguale all'ID tecnologico. Ruolo: **Annuncio della scoperta già acquisita**. Le associazioni per operazioni, famiglie e acquisizioni effettive restano intatte. Un unico elemento per evento, ruoli deduplicati dal Set esistente.

Prime abitazioni passa da 8 a **9 eventi**, incluso «Un riparo che rimane». Essiccazione, affumicatura e fermentazione conservano i tre collegamenti precedenti e aggiungono il rispettivo annuncio di conoscenza già acquisita. Salatura mantiene i cinque collegamenti; evaporazione ne mantiene quattro. L'evento di acquisizione e l'annuncio successivo hanno ruoli distinti.

## Controlli eseguiti — PASS

- Confronto differenziale con la funzione del commit base su tutte le **71 tecnologie**: il nuovo elenco equivale esattamente ai collegamenti precedenti più gli annunci che soddisfano il contratto richiesto.
- `python ModularizzazioneFase5/tools/test_associazioni_annunci_atlante.py`: positivo, **9 casi negativi** (operazione, parametro, comparatore, valore falso/non booleano, contesto diverso, delivery e assenza di condizioni), associazione unica con condizioni duplicate e azioni già collegate.
- Nello stesso test Chromium: **71 schede**, **53 collegamenti realmente aperti**, **13 annunci** con il ruolo corretto. Prime abitazioni esattamente nove; elenchi alimentari attesi, nessun duplicato o ruolo improprio. Navigazione senza modifica del progetto esportato, nessun errore JavaScript osservato. Il test è aggiunto alla CI esistente.
- Compilazione dai **282 frammenti**, `build.py --strict-release --check`, `test_integrita.py` e sintassi del frammento Atlante.
- Fonte canonica invariata a **99 eventi**; nessun sorgente del Gioco modificato. Matrice degli eventi e meccaniche non interessate.

Nessuna simulazione naturale o suite cumulativa ripetuta. Collaudo estetico completo non eseguito; i collegamenti sono stati verificati nel browser reale. PR in bozza, nessun merge in main.

## Artefatto

`ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html`

**3,326,996 byte** — SHA-256 `4961f7539719203fa3c8b7b547bb8e9be73bce407adb2f688a227ea5c03fab76`.

Per il controllo manuale: Atlante → Tecnologie → Costruzione delle prime abitazioni → Eventi associati. Devono comparire nove riferimenti; «Un riparo che rimane» mostra il ruolo «Annuncio della scoperta già acquisita» e apre la scheda canonica.


---

**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.

- [MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/ModularizzazioneFase5/dist/MioCiv_RICERCA03_PRIME_ABITAZIONI_CANDIDATO_2026-11-24.html)
