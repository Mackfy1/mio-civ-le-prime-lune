# Passaggio di lavoro ChatGPT ↔ Copilot — Fase 5 unificata

**Protocollo corrente (2 novembre 2026).** Copilot in Teams non accede a GitHub; il repository privato `Mackfy1/mio-civ-le-prime-lune`, branch `main`, è l'unica fonte ufficiale. Guida dettagliata: [COPILOT_TEAMS_GUIDA.md](COPILOT_TEAMS_GUIDA.md).

## A. Consegna del kit

La consegna iniziale è una **copia completa dei sorgenti** `ModularizzazioneFase5/src/`, degli strumenti, del manifest, della documentazione e dell'HTML Fase 5 di riferimento, insieme a `KIT_BASE.json` con commit GitHub esatto e SHA-256 ufficiale. La copia offline è una candidata, non un secondo repository ufficiale.

Copilot può occuparsi **di qualsiasi parte del progetto** senza elencare le modifiche in anticipo. Deve individuare le dipendenze in base alle richieste della sessione.

## B. Consegna di Copilot

Preferito: ZIP con l'intera struttura modificata, `KIT_BASE.json` originale e `COPILOT_CHANGELOG.md`. Alternativa: tutti i file completi effettivamente modificati e il loro **percorso relativo**, con riferimento al commit base. Patch Git locali consigliate se possibili.

La consegna deve distinguere:
- Sorgenti e dati modificati; motivazione; effetti meccanici, narrativi e di interfaccia.
- Test eseguiti realmente, test non eseguiti, rischi, compatibilità dei salvataggi.
- File aggiunti, eliminati e rinominati; eventuali JSON Atlante esportati.
- HTML ricompilato, se prodotto, **solo come artefatto aggiuntivo**.

Senza file sorgenti modificati, un HTML prodotto da Copilot non è sufficiente per una integrazione modulare affidabile: va prima ricostruito un diff verificabile, altrimenti rimane candidata non integrabile.

## C. Rientro su GitHub

1. Accertare `base_commit` nel kit e stato corrente di `main`.
2. Confrontare i file restituiti **sia con il commit base sia con il `main` corrente**; se la base è superata, riconciliare esplicitamente differenze e conflitti.
3. Pubblicare soltanto su branch candidata, preservando i sistemi non coinvolti e la compilazione ufficiale.
4. Ricompilare l'HTML unico, usare nuovi hash/nome per una release modificata, eseguire CI e test browser pertinenti. `--strict-baseline` certifica solo la Fase 5 **immutata**.
5. Dopo revisione e approvazione, integrare la PR in `main`. Generare il prossimo kit solo dalla nuova versione ufficiale.

## D. Modulo di consegna

```text
PROGETTO: Mio Civ — Le Prime Lune
IA: Copilot / ChatGPT
BASE KIT (commit SHA GitHub):
MANIFEST / versione:
SORGENTI MODIFICATI (percorsi esatti):
FILE AGGIUNTI / RIMOSSI / RINOMINATI:
OBIETTIVI E COMPORTAMENTI MODIFICATI:
INVARIANTI PRESERVATE E COME VERIFICATE:
CATALOGHI / ATLANTE / JSON / SALVATAGGI:
HTML COMPILATO (eventuale, artefatto):
TEST ESEGUITI CON RISULTATI:
TEST NON ESEGUITI:
RISCHI E CONFLITTI NOTI:
STATO: CANDIDATA OFFLINE — NON UFFICIALE
```

## E. Compatibilità narrativa e salvataggi

Atlante e Gioco sono incorporati nello **stesso HTML**. L'Atlante conserva dati dichiarativi e la simulazione appartiene ai motori; non applicare effetti due volte. I salvataggi, i progetti editoriali del browser e l'HTML distribuito sono oggetti diversi. I JSON importati localmente non cambiano automaticamente il sorgente. Preservare ID/ordine delle scelte collegate, inclusa la terza scelta storica di «L'Uno e i Molti», senza migrazione esplicita.

## F. Anticonflitto

Nessuna IA presume di avere visto il GitHub remoto se non vi accede. La versione con numero più alto o data più recente non prevale sul confronto dei contenuti. Non copiare indiscriminatamente lo ZIP offline su `main`: fare merge dei cambiamenti verificati, con rollback disponibile.
