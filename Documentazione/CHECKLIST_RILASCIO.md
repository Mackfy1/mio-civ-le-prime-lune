# Checklist di rilascio — Mio Civ

Spunta solo ciò che è stato **davvero verificato**. Se manca la possibilità tecnica di eseguire un controllo, segna *non eseguito* nel rapporto.

## Prima della modifica

- [ ] Ho identificato il file ufficiale di partenza e la versione dell’Atlante.
- [ ] Ho conservato una copia immutata della versione precedente.
- [ ] È chiaro se sto modificando meccaniche, narrazione o interfaccia.
- [ ] Ho annotato eventuali campi di stato/JSON interessati.

## Controllo del codice

- [ ] L’HTML prodotto è completo e apribile come file singolo.
- [ ] La sintassi di **tutti** gli script JavaScript è valida.
- [ ] Ho confrontato il file nuovo con quello vecchio.
- [ ] Non sono scomparsi moduli non coinvolti nell'intervento.
- [ ] Non sono stati introdotti `eval`/esecuzioni di JSON narrativi.
- [ ] Sono rimasti coerenti `S`, `normalizeSave()` e i campi dei salvataggi.

## Prove di gioco pertinenti (se accessibili)

- [ ] Il gioco si avvia e permette una nuova partita.
- [ ] Il tempo avanza e le decisioni obbligatorie lo interrompono.
- [ ] Il salvataggio e il successivo caricamento funzionano.
- [ ] Esportazione e importazione della partita funzionano.
- [ ] La funzionalità modificata opera nel caso richiesto.
- [ ] Nessun evento originale applica la stessa conseguenza due volte.
- [ ] Le consuetudini del lavoro e le coorti non subiscono regressioni.
- [ ] La distribuzione del cibo rimane reale; se attiva, la precedenza ai cacciatori usa gli assegnati effettivi.

## Prove di integrazione narrativa

- [ ] Il gioco accetta il JSON `miociv-native-slots/2.0` dell’Atlante.
- [ ] Una modifica di testo si vede nel **campo corretto** al verificarsi dell’evento.
- [ ] Importare un testo non modifica gli effetti della scelta.
- [ ] Le vecchie importazioni `miociv-native-texts/1.0` non sono state interrotte accidentalmente.
- [ ] Se è stato modificato «L’Uno e i Molti», è stata risolta/documentata la divergenza della terza scelta.

## Promozione

- [ ] Ho ricevuto HTML completo e rapporto di consegna.
- [ ] Ho aggiornato `STATO_PROGETTO.md` e `REGISTRO_MODIFICHE.md`.
- [ ] La versione precedente resta recuperabile.
- [ ] Le copie ufficiali consultabili da ChatGPT e Copilot sono allineate.
- [ ] Ho conservato i backup JSON del browser e dell’Atlante quando necessario.

**Attenzione:** l’apertura del file in un browser è un controllo, non una prova che tutte le meccaniche siano corrette. Serve verificare i casi pertinenti all’intervento.
