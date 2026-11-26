# SAVE-02E — Gate manuale e consolidamento

Stato: gate manuale superato; consolidamento autorizzato dall'utente il 26 novembre 2026. Baseline prodotto `698ca72d29da3545dc360450061bbd16ea58ebd1`. SHA-256 `999125ce678f3d4797d308c2687906e96a5cff3224d069cc8ee294ea9d7cf98f`.

| ID | Prova | Risultato atteso | Esito |
|---|---|---|---|
| M01 | Nuova partita, apertura gioco | Avvio senza errori o schermate bloccate | PASS |
| M02 | Singola alba e blocco di albe | Giorni coerenti, arresto in caso di decisione | PASS |
| M03 | Cambiare velocità e mettere in pausa | Nessun avanzamento dopo completamento dell'eventuale alba in corso | PASS |
| M04 | Cambiare direttiva e politica disponibile | Modifiche applicate correttamente | PASS |
| M05 | Aprire/chiudere costruzione, produzione, politiche | Consultazione neutrale rispetto a scorte, progressi e cronologia | PASS |
| M06 | Risolvere un evento quando disponibile | Scelta ed effetti una sola volta | PASS |
| M07 | Chiudere e riaprire lo stesso file, stesso percorso e profilo | Ultima alba confermata, scorte, popolazione, direttive, scelte recuperate; partita in pausa | PASS |
| M08 | Atlante, simulatore tecnologico, ritorno al gioco | Simulatore funzionante e stato conservato | PASS |

Non serve attendere una scoperta rara per M06: registrare non osservato se nessun evento compare e valutarne la necessità. Esito comunicato direttamente dall'utente: M01–M08 PASS, nessuna osservazione. Il collaudo manuale è attestato dall'utente, non dall'automazione. Prima del merge: registrare esito, verificare differenza rispetto a main e stato del ramo, controllare che il prodotto non sia cambiato, usare PR e controlli obbligatori; non sovrascrivere cambiamenti concorrenti.

## Consolidamento

Confronto prima della chiusura: main `eeb9ff9125ecdc0f147d4ca4334de429fae4e5f5`, candidato `095c621a97d023407ff437d8fcc2d8e66c90bdfe`: 92 commit avanti, zero indietro, 189 file modificati. Il ramo incorpora anche RICERCA-03 e le precedenti lavorazioni SAVE-01, Atlante e territorio. Nessuna modifica runtime necessaria per SAVE-02E. Merge autorizzato dopo M01–M08 PASS. Verificare esito PR e integrità della release in main dopo il merge.
