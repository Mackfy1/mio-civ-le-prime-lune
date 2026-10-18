# Passaggio di lavoro tra ChatGPT e Copilot in Teams

**Procedura rapida aggiornata (GitHub + Microsoft 365 Copilot in Teams):** vedi [COPILOT_TEAMS_GUIDA.md](COPILOT_TEAMS_GUIDA.md). Le versioni candidate vanno in `Gioco/Candidati/` o `Atlante/Candidati/`, mai direttamente nelle cartelle ufficiali.

Usa questi testi direttamente nelle conversazioni. **Compila le parti fra parentesi quadre** e allega i file citati: un’IA non può presumere di aver ricevuto i documenti dell’altra.

## A. Incarico da inviare a Copilot (o ChatGPT)

> Sto sviluppando **Mio Civ — Le Prime Lune**, un simulatore HTML autonomo.  
> La **sola sorgente autorizzata** per questa modifica è l’HTML che allego ora: `[NOME FILE E VERSIONE]`.  
> Leggi anche `ISTRUZIONI_IA.md` e `STATO_PROGETTO.md`.  
> **Modifica richiesta:** `[DESCRIZIONE PUNTUALE]`.  
> **Cosa non deve cambiare:** `[MECCANICHE E COMPORTAMENTI DA PRESERVARE]`.  
> Prima individua le funzioni reali, poi applica solo gli interventi necessari. Non riscrivere altre parti. Preserva coorti, nutrizione v1.61, diritti alimentari, scelte native e schema Atlante v3.1, salvo esplicita richiesta.  
> **Restituiscimi l’intero file HTML modificato** con un nuovo nome e un rapporto contenente: base usata; funzioni cambiate; meccaniche preservate; test realmente eseguiti; test non eseguiti; rischi; eventuali necessità di aggiornare l’Atlante.  
> Non dichiarare riuscite prove che non hai effettuato. Se ti mancano informazioni o file, chiedili.

## B. Quando recuperi il lavoro dall'altra IA

Allega l’HTML restituito e invia questo messaggio:

> Questo file è una **versione candidata prodotta da [ChatGPT/Copilot]**, partendo da `[NOME BASE]`.  
> Obiettivo: `[RICHIESTA]`.  
> Rapporto precedente: `[INCOLLA IL RIEPILOGO]`.  
> Verifica che le modifiche richieste siano realmente nel codice, confronta con la versione ufficiale, e controlla che non siano spariti o regrediti coorti, nutrizione, precedenze alimentari, salvataggi, Atlante v3.1 e altri moduli non coinvolti.  
> **Non continuare a sviluppare da questa candidata prima della revisione.** Segnalami esattamente cosa è stato verificato e cosa resta da testare.

## C. Scheda di consegna (da chiedere sempre)

```text
PROGETTO: Mio Civ — Le Prime Lune
IA USATA:
FILE DI PARTENZA:
NUOVO FILE:
RICHIESTA:
FUNZIONI/MODULI MODIFICATI:
MECCANICHE PRESERVATE (COME VERIFICATE):
SCHEMI DATI / EVENTI / ATLANTE:
TEST ESEGUITI E RISULTATI:
TEST NON ESEGUITI:
PROBLEMI NOTI:
AZIONE RACCOMANDATA:
STATO: CANDIDATA (non ufficiale finché non approvata)
```

## D. Caso particolare: modifica dei testi narrativi

> Voglio cambiare **soltanto la narrazione** degli eventi nativi. Ti allego il JSON `miociv-native-slots/2.0` esportato dall’Atlante. Mantieni intatti le condizioni, le scelte disponibili, gli effetti e le memorie meccaniche. Se ti chiedo di incorporare permanentemente i testi nell’HTML, aggiorna i valori iniziali del gioco in modo esplicito; **l’importazione locale nel browser non conta** come modifica permanente del sorgente.

**Prima di lavorare su “L’Uno e i Molti”**, consulta `STATO_PROGETTO.md`: la terza scelta dell’Atlante v3.0 è da riallineare alla nuova meccanica della v1.61.

## E. Regola anti-conflitto

Se ChatGPT e Copilot ricevono copie diverse e producono modifiche contemporaneamente, **non decidere in automatico che il file con il numero di versione maggiore sia quello giusto**. Serve confrontare i due codici e unire consapevolmente le differenze, senza perdere effetti né applicarli due volte.
