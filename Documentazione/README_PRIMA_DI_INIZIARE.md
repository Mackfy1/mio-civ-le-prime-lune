# Mio Civ — Kit di sviluppo condiviso

> **Istruzioni correnti (2 novembre 2026):** la Fase 5 unificata dispone di sorgenti riproducibili in `ModularizzazioneFase5/src/`. Controllare sempre `MANIFEST.json` per distinguere la fonte tecnica ufficiale dall'HTML standalone ufficiale; la precedente struttura a due HTML in `Modularizzazione/` e l'albero illustrato più sotto sono **storici**. Prima di qualsiasi modifica leggere `Documentazione/ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `STATO_PROGETTO.md` e il README della cartella sorgenti.


**Edizione dell'archivio di sviluppo:** 1.1 · **Data dello snapshot:** 18 ottobre 2026  
**Gioco di riferimento:** v1.61, *Coorti, nutrizione e tradizioni*, compatibile con l’Atlante v3.1.  
**Atlante di riferimento:** v3.1, *L’Uno e i Molti allineato*, con ID stabili.  
**Stato:** repository ufficiale condiviso tra ChatGPT e Microsoft 365 Copilot in Teams; il motore del gioco rimane v1.61.

## Da dove si parte

La **fonte di verità** è il file ufficiale indicato in `Documentazione/STATO_PROGETTO.md`, non il primo HTML trovato nelle cartelle. Le candidate sono in `Gioco/Candidati/` e `Atlante/Candidati/`; le versioni superate sono nella cronologia GitHub. I riferimenti completi sono in `STATO_PROGETTO.md`. Non ripartire da un HTML di una chat precedente perché ha un numero di versione apparentemente simile.

```text
mio-civ-le-prime-lune/
├── Gioco/
│   ├── MioCiv_LePrimeLune_v1_61_Coorti_Nutrizione_Tradizioni_Atlante_v3_0.html
│   └── Candidati/
├── Atlante/
│   ├── MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html
│   └── Candidati/
├── Documentazione/
│   ├── README_PRIMA_DI_INIZIARE.md
│   ├── ISTRUZIONI_IA.md
│   ├── ISTRUZIONI_PROGETTO_CHATGPT.txt
│   ├── STATO_PROGETTO.md
│   ├── ARCHITETTURA.md
│   ├── REGISTRO_MODIFICHE.md
│   ├── PASSAGGIO_TRA_IA.md
│   └── CHECKLIST_RILASCIO.md
├── Riferimenti/
├── Strumenti/
│   └── verifica_base.py
└── MANIFEST.json
```

## Workflow alternativo, senza GitHub

1. Mantieni **un’unica cartella ufficiale** accessibile ai tuoi dispositivi secondo le regole aziendali; per l’ufficio, usa solo servizi e file autorizzati.
2. Quando chiedi un cambiamento a ChatGPT o Copilot, allega **l’HTML ufficiale più recente** e `ISTRUZIONI_IA.md`, oppure usa una configurazione che dia realmente accesso a quei file. Per modifiche importanti allega anche `STATO_PROGETTO.md` e il capitolo pertinente di `ARCHITETTURA.md`.
3. Chiedi all’IA di restituire **l’intero HTML aggiornato** più un rapporto di consegna: modifiche, sistemi preservati, test eseguiti e test non eseguiti. Lo schema si trova in `PASSAGGIO_TRA_IA.md`.
4. Non promuovere automaticamente il file: controlla il risultato con `CHECKLIST_RILASCIO.md`, conservando una copia del precedente.
5. Dopo l’approvazione, **una sola nuova versione diventa ufficiale**. Aggiorna il percorso nel `STATO_PROGETTO.md` e aggiungi la riga nel `REGISTRO_MODIFICHE.md`.
6. La prossima IA riceve quella versione approvata, non l’ultima bozza trovata nella cronologia delle chat.

### Repository GitHub attivo

L'archivio ufficiale è il repository privato `Mackfy1/mio-civ-le-prime-lune`, ramo `main`. Le cartelle sono `Gioco/`, `Atlante/`, `Documentazione/`, `Riferimenti/` e `Strumenti/`. GitHub conserva la cronologia: prima di modificare il gioco recupera sempre il file indicato in `Documentazione/STATO_PROGETTO.md`. Il collegamento con Copilot *in Teams* non va dato per scontato: senza accesso diretto al repository, continua a passare l'HTML e le istruzioni come allegati. Pubblica soltanto versioni verificate.

### Come usare un Progetto ChatGPT

Crea un **Progetto ChatGPT dedicato a Mio Civ**. Carica i documenti di questa cartella e i due HTML ufficiali come riferimenti del progetto. Incolla il contenuto di `ISTRUZIONI_PROGETTO_CHATGPT.txt` nelle **istruzioni del progetto**; mantieni `ISTRUZIONI_IA.md` fra i file di riferimento. Puoi aprire conversazioni distinte per nutrizione, eventi, interfaccia e test.

**Importante:** un Progetto ChatGPT non sincronizza automaticamente il contenuto degli HTML quando l’altra IA produce una versione nuova. Quando cambia la versione ufficiale, **aggiorna/sostituisci il file nel progetto**; segnala nel registro quale build è corrente. La memoria conversazionale non è un controllo di versione.

### Copilot in Teams

Se il tuo account Copilot consente gli allegati HTML, carica l’HTML ufficiale, `ISTRUZIONI_IA.md` e il testo dell’incarico. Quando restituisce una modifica, scarica il nuovo HTML, chiedigli il rapporto di consegna e trasferisci **entrambi** nel tuo archivio ufficiale dopo la verifica. Non dare per scontato che Copilot possa vedere i documenti di ChatGPT o il repository privato.

## Dati delle partite e testi personalizzati

I **salvataggi del browser non sono il codice HTML**. Le importazioni JSON narrative e le modifiche editoriali conservate nel browser possono non essere incorporate nel file del gioco o dell’Atlante. Prima di cambiare versione, salva/esporta la partita quando l’interfaccia lo permette, esporta dall’Atlante il **Progetto JSON** e conserva anche il JSON **Testi collegati al gioco** se ne hai prodotto uno.

## Cosa NON contiene il kit

Non include il file Excel/VBA originale `Simulatore Mio Civ.xlsm` citato nei commenti del motore, né eventuali dati di partita, né JSON di testi personalizzati non consegnati. Non ricostruire quei dati per supposizione. I due HTML qui allegati contengono però modelli e valori già incorporati nel codice.
