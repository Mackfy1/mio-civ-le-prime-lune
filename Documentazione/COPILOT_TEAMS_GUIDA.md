# Copilot in Teams — Procedura rapida Mio Civ

**Obiettivo:** continuare lo sviluppo in ufficio e riportare le modifiche a ChatGPT senza divergenze. Il repository GitHub privato `Mackfy1/mio-civ-le-prime-lune`, ramo `main`, è l'archivio ufficiale.

## Da ChatGPT/Casa a Copilot/Teams — 3 minuti

1. In GitHub apri [STATO_PROGETTO.md](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/main/Documentazione/STATO_PROGETTO.md). Leggi **File ufficiali correnti**: indica l'HTML corretto, che può cambiare nel tempo.
2. Apri il file della cartella `Gioco/` indicato nello stato, premi **Download raw file** (oppure **Raw** e salva il file sul PC). **Non usare** un HTML precedente salvato in Teams.
3. Apri **Microsoft 365 Copilot in Teams**, allega l'HTML scaricato e incolla il messaggio qui sotto, sostituendo soltanto `[MODIFICA RICHIESTA]`. In questa modalità Copilot non è tenuto a poter aprire GitHub: *il file allegato è l'unica sorgente su cui deve lavorare*. Se la modifica richiede dati originali non inclusi nell'HTML, allega anche il riferimento necessario da `Riferimenti/`.

### Messaggio da copiare in Copilot

```text
Sto sviluppando Mio Civ — Le Prime Lune. Lavora ESCLUSIVAMENTE sull'HTML che ti allego: è la base ufficiale recuperata oggi dal repository GitHub privato Mackfy1/mio-civ-le-prime-lune.

MODIFICA RICHIESTA:
[MODIFICA RICHIESTA]

Prima di intervenire, identifica le funzioni e le dipendenze reali nel file. Apporta soltanto le modifiche richieste, senza ricostruire il gioco, omettere parti o riscrivere moduli estranei.

Preserva coorti età/sesso; WorkCustom, WorkCohorts, NutritionCohorts v1.61, FoodDistributionEngine (compresa la precedenza ai cacciatori realmente assegnati), SocialEngine, EventAdapter, NativeSlots e NativeNarratives, Atlante v3.1, compatibilità dei JSON e salvataggi, salvo richiesta esplicita e verificata. Non duplicare effetti degli eventi e non eseguire codice dai testi importati. La terza scelta di "L'Uno e i Molti" è allineata nell'Atlante v3.1, ma mantiene un vecchio ID editoriale collegato per posizione al motore: non cambiarne ID, ordine o significato senza un'analisi di compatibilità.

Restituisci un NUOVO FILE HTML COMPLETO e realmente scaricabile. Il nome deve contenere "Candidato_Copilot" e un riferimento alla modifica; non sovrascrivere il file originale. Se non riesci a elaborare o restituire l'intero HTML, dillo esplicitamente: non sostituirlo con un estratto o uno pseudocodice.

Inoltre forniscimi un RAPPORTO DI CONSEGNA con:
- Nome esatto dell'HTML ricevuto come base
- Modifica richiesta e funzioni realmente modificate
- Moduli lasciati invariati e verifiche svolte
- Test eseguiti DAVVERO e relativo esito
- Test NON eseguiti, possibili regressioni e compatibilità con salvataggi/Atlante
- Indicazioni per il confronto con l'originale
- STATO: CANDIDATA, NON UFFICIALE

Non dichiarare eseguiti test non svolti.
```

## Da Copilot/Teams a ChatGPT — 2 minuti

1. Scarica da Copilot **il file HTML completo** restituito e copia il suo rapporto di consegna.
2. Su GitHub apri `Gioco/Candidati/` per un nuovo HTML del gioco oppure `Atlante/Candidati/` per una modifica all'editor → **Add file → Upload files**. Non sostituire nulla nelle cartelle ufficiali e non aggiornare il manifest né lo stato per una candidata.
3. In una chat del **Progetto ChatGPT Mio Civ** invia:

```text
Controlla la nuova candidata Copilot presente nel repository GitHub Mackfy1/mio-civ-le-prime-lune, cartella Gioco/Candidati/ oppure Atlante/Candidati/, file: [NOME_ESATTO.html].

Confrontala con il file ufficiale indicato in Documentazione/STATO_PROGETTO.md (ramo main). Verifica la modifica richiesta e le eventuali regressioni, soprattutto in nutrizione, coorti, distribuzione alimentare, eventi, Atlante e salvataggi.

Richiesta originale a Copilot: [DESCRIZIONE]
Rapporto di Copilot: [INCOLLA RAPPORTO]

Non rendere ufficiale la candidata senza prima mostrarmi l'esito della verifica e aver ottenuto la mia approvazione. Specifica test eseguiti e test mancanti.
```

4. ChatGPT analizzerà il confronto. **Solo dopo tua approvazione esplicita** si pubblica la nuova versione ufficiale in `Gioco/` (o `Atlante/` se pertinente) aggiornando `MANIFEST.json`, `Documentazione/STATO_PROGETTO.md` e `Documentazione/REGISTRO_MODIFICHE.md`. La vecchia versione resta recuperabile nella cronologia GitHub.

## Accorgimenti

- **Una IA alla volta** modifica una determinata versione ufficiale. Se nel frattempo cambia la base, la candidata va confrontata e adattata.
- Copilot in Teams **non vede automaticamente** gli allegati, la memoria o i Progetti ChatGPT, né è garantito che possa aprire i file di un repository GitHub privato.
- Un repository privato resta uno spazio personale; rispetta le regole aziendali prima di caricare HTML o altri dati sul Copilot di Teams.
- Il nuovo HTML **non contiene automaticamente** testi personalizzati o salvataggi importati nel browser. Esporta separatamente i JSON pertinenti quando servono.
- Se preferisci, in alternativa puoi allegare l'HTML candidato direttamente nella chat ChatGPT anziché caricarlo su GitHub, ma le cartelle `Gioco/Candidati/` e `Atlante/Candidati/` rendono più semplice riprenderlo anche da nuove conversazioni.
