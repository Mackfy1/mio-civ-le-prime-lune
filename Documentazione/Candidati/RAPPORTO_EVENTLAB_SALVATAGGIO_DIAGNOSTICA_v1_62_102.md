# Diagnostica salvataggio eventi v1.62.102 — candidata
Data: 20 ottobre 2026

Il messaggio «Evento non registrato: salvataggio fallito» proviene da EventLab.evaluateNow in src/gioco/js/27-laboratorio-eventi.js. Il vecchio catch nascondeva la causa di localStorage.setItem, che puo fallire per quota esaurita, permessi o altri errori del browser.

La modifica si limita al catch: comunica il tipo di errore e lo registra in console, non cancella dati e non applica effetti se la scrittura fallisce. Nessuna nuova meccanica. Il comportamento dei save/commit preesistenti resta invariato.

Output nuovo: Modularizzazione/dist/MioCiv_Gioco_v1_62_102_Salvataggio_Eventi_Diagnostica_CANDIDATO.html. Atlante invariato. Prima di vedere l'eccezione reale nel browser del giocatore non e possibile determinare la causa precisa; il fix migliora la diagnosi ma NON ripristina automaticamente uno storage non scrivibile. Test CI da verificare separatamente.
