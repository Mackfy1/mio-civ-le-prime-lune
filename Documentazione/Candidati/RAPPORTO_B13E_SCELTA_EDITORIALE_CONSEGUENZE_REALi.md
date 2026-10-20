# Mio Civ — Blocco 13E: due azioni create nell'Atlante, risolte nel Gioco

Data: 20 ottobre 2026. Stato: **collaudo del percorso editoriale fino al commit superato**, senza promozione.

## Sorgenti immutate
- Gioco v1.62.67: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_67_Ordine_Eventi_B13_CANDIDATO.html — blob f984b1f87814adcc797c914d61b491a6948a5ff0
- Atlante v5.32: Atlante/Candidati/MioCiv_Atlante_v5_32_Foraggio_B13B_CANDIDATO.html — blob d0a9479e6adf504f17a1a271b1dc388d17c7f65a
- Suite: Test/Candidati/COLLAUDO_B13A_B13B.cjs

## Prova Chromium effettiva
Run conclusivo: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39402647029 — SUCCESS, **12 superati, 0 falliti, 0 errori**.

La suite apre l'editor reale dell'Atlante, crea un evento, sceglie species.match e configura i suoi requisiti mediante i controlli UI. Nella scelta inserisce attraverso l'interfaccia due operazioni, species.knowledge.gain e stock.forage.delta. Esporta il catalogo tramite il pulsante, intercetta il download Playwright e verifica il JSON scaricato. Poi lo installa nel Gioco con UnifiedCatalog44.install(), predispone una specie idonea e una decisione pendente nel fixture e la risolve con EventLab.commit(). Il risultato deve avere conoscenza aumentata e foraggio aumentato, entrambi realmente nello stato di partita.

## Errori intermedi e diagnosi
- Run #39402513009: 11 PASS, 1 FAIL. Il fixture non soddisfaceva alcuni prerequisiti predefiniti species.match (fra cui cattura storica); il motore ha correttamente rifiutato di applicare effetti. Il test è stato corretto tramite la UI dell'Atlante, disattivando il requisito di cattura storica e quello di allevamento bloccato e impostando addomesticabilità minima 0. Le regole del Gioco non sono state modificate.
- Run #39402647029: 12 PASS, 0 FAIL.

## Limiti di copertura
La nuova prova testa il percorso editor -> JSON realmente scaricato -> importazione del catalogo -> commit effettivo con pending e ledger **predisposti nel fixture**. Non testa la selezione autonoma dello stesso evento con EventLab.evaluateNow(). L'aumento di foraggio è il valore positivo predefinito dell'operazione; il consumo negativo era già verificato dalla prova 13B. Rimangono il collaudo di attivazione autonoma dell'evento esportato, i limiti conoscenza vicino a 100, validazione negativa tramite UI, compatibilità storica completa e una regressione multi-alba.

Nessuna modifica agli HTML Gioco/Atlante, ai motori o al MANIFEST; versioni candidate non promosse.
