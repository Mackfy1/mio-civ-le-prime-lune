# Mio Civ — Blocco 13D: esportazione Atlante e installazione nel Gioco

Data: 20 ottobre 2026. Stato: **prova di esportazione/importazione superata, collaudo di azioni editoriali ancora incompleto**.

## Basi effettivamente utilizzate
- Gioco: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_67_Ordine_Eventi_B13_CANDIDATO.html (blob f984b1f87814adcc797c914d61b491a6948a5ff0).
- Atlante: Atlante/Candidati/MioCiv_Atlante_v5_32_Foraggio_B13B_CANDIDATO.html (blob d0a9479e6adf504f17a1a271b1dc388d17c7f65a).
- Suite: Test/Candidati/COLLAUDO_B13A_B13B.cjs.
- Workflow: .github/workflows/collaudo-b13a-b13b.yml.
- Esecuzione conclusiva: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39402133072 — SUCCESS, 11 test superati, 0 falliti, 0 errori.

## Test nuovo
Playwright apre l'Atlante v5.32 in Chromium, apre l'editor, preme il pulsante *Nuovo evento*, verifica il messaggio di validazione, preme *Esporta JSON per il Gioco*, recupera il download reale e lo interpreta come JSON. La suite verifica lo schema miociv-unified-events/3.5 e la presenza di evento-atlante-1. Trasmette il catalogo esportato a UnifiedCatalog44.install() del Gioco e controlla che EventLab.current().drafts comprenda l'evento.

## Fallimenti intermedi
- Run #39401920450: 10 PASS, 1 FAIL: il pulsante Nuovo evento era nascosto perché l'editor non era aperto. Corretto aprendo l'interfaccia con AtlasBridge519.open(). Questo non è un bug del motore.
- Run conclusivo #39402133072: 11 PASS, 0 FAIL, 0 errors.

## Confini della prova
Questa prova **non** accerta ancora che un autore selezioni attraverso la UI species.knowledge.gain e stock.forage.delta, ne esporti una scelta completa, e la risolva nella partita. Le conseguenze reali erano state collaudate indipendentemente nel B13C. Non confondere i due livelli di copertura.
Non sono stati modificati gli HTML Gioco/Atlante, i motori, le candidate esistenti né MANIFEST.json. Non è stata promossa alcuna versione.
Ancora da eseguire: selezione dei campi delle nuove azioni nell'editor, controllo dei limiti e di target globale proibito, prova dall'evento esportato fino alla conseguenza reale, incremento conoscenza vicino a 100, cataloghi/salvataggi legacy.
