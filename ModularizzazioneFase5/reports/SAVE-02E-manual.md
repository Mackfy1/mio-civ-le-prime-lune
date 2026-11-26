# SAVE-02E — Gate manuale e consolidamento

Stato: predisposto, esito manuale non ancora acquisito. Baseline prodotto `698ca72d29da3545dc360450061bbd16ea58ebd1`. SHA-256 `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`.

| ID | Prova | Risultato atteso | Esito |
|---|---|---|---|
| M01 | Nuova partita, apertura gioco | Avvio senza errori o schermate bloccate | Da eseguire |
| M02 | Singola alba e blocco di albe | Giorni coerenti, arresto in caso di decisione | Da eseguire |
| M03 | Cambiare velocità e mettere in pausa | Nessun avanzamento dopo completamento dell'eventuale alba in corso | Da eseguire |
| M04 | Cambiare direttiva e politica disponibile | Modifiche applicate correttamente | Da eseguire |
| M05 | Aprire/chiudere costruzione, produzione, politiche | Consultazione neutrale rispetto a scorte, progressi e cronologia | Da eseguire |
| M06 | Risolvere un evento quando disponibile | Scelta ed effetti una sola volta | Da eseguire |
| M07 | Chiudere e riaprire lo stesso file, stesso percorso e profilo | Ultima alba confermata, scorte, popolazione, direttive, scelte recuperate; partita in pausa | Da eseguire |
| M08 | Atlante, simulatore tecnologico, ritorno al gioco | Simulatore funzionante e stato conservato | Da eseguire |

Non serve attendere una scoperta rara per M06: registrare non osservato se nessun evento compare e valutarne la necessità. Nessuna prova manuale viene dichiarata eseguita finché non è comunicato il risultato. Prima del merge: registrare esito, verificare differenza rispetto a main e stato del ramo, controllare che il prodotto non sia cambiato, usare PR e controlli obbligatori; non sovrascrivere cambiamenti concorrenti.
