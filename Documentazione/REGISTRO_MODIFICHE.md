# Registro delle modifiche — Mio Civ

Questa è la cronologia **a partire dal nuovo metodo di lavoro**. Le versioni storiche precedenti non vengono ricostruite a memoria come se il registro fosse esaustivo.

## 2026-10-18 — Rilascio ufficiale Atlante v3.1 «L’Uno e i Molti»

- **IA / operatore:** Copilot (prima candidata), ChatGPT (revisione e pubblicazione), utente (test browser / esportazione / importazione).
- **File sorgente esatto:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_0_Slot_Stabili.html` e candidata revisionata in `Atlante/Candidati/`.
- **File approvato:** `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html` (SHA-256 nel `MANIFEST.json`).
- **Modifiche:** terza scelta dell'evento «L’Uno e i Molti» allineata al motore v1.61 (`priorita_cacciatori`); identità degli ID stabili mantenuta; testo di esito dinamico tramite `{{originale}}`; metadati, nomi JSON e salvataggi locali allineati alla versione v3.1 con fallback sui precedenti archivi.
- **Moduli invariati:** HTML del gioco v1.61 e le sue meccaniche; tutte le altre 42 schede dell'Atlante; schema `miociv-native-slots/2.0` e `miociv-atlas/2.0`.
- **Test eseguiti:** confronto dei 43 eventi e dei registri; JSON incorporato e sintassi JS validi; simulazione mirata della migrazione degli standard v3.0; utente ha confermato apertura e terza scelta corretta nell'Atlante candidato; JSON di testo collegato analizzato (1 patch valida, 0 avvisi), importazione nel gioco v1.61 confermata con «1 collegamento stabile».
- **Test non eseguiti:** visualizzazione della scelta in una partita con evento effettivamente attivato; prova di migrazione di un vero progetto v3.0 personalizzato; apertura e prova dei comandi del file ufficiale finale dopo il cambio dei metadati.
- **Esito:** approvata come versione ufficiale dell'editor sulla base dei test disponibili, con le limitazioni sopra documentate.
- **Reversibilità:** precedente editor v3.0 recuperabile dalla cronologia GitHub; candidata v3.1 rimasta in `Atlante/Candidati/`. Il gioco v1.61 non è cambiato.

---

## 2026-10-18 — Revisione candidata Atlante v3.1 «L’Uno e i Molti»

**Tipo:** revisione ChatGPT della candidata consegnata da Copilot, non nuova versione ufficiale.

**Percorso:** `Atlante/Candidati/MioCiv_Atlante_v3_1_Allineamento_Uno_e_Molti_REVISIONATO_CANDIDATO.html`

**Modifiche:** preservati i 43 ID delle schede; corrette le etichette v1.61 delle esportazioni; mantenuto il risultato dinamico già presente nel gioco mediante `{{originale}}`; allineato l'estratto di codice dell'evento al motore v1.61; isolata la memoria locale della candidata e predisposta una migrazione non distruttiva dei campi predefiniti v3.0.

**Controlli svolti:** lettura del repository; confronto con l'Atlante v3.0 e il gioco v1.61; parsing JSON e sintassi JavaScript con V8; simulazione della migrazione dei valori standard e della conservazione di un titolo personalizzato.

**Controlli non svolti:** test nell'interfaccia browser, esportazione/importazione reale dei JSON, prova dell'evento giocando. Nessuna modifica ai due HTML ufficiali.

**Esito:** candidata in verifica, non approvata.

---

## 2026-10-18 — Allineamento iniziale del repository GitHub

**Tipo:** manutenzione di documentazione e controlli, senza modifiche al gioco o all'Atlante.

**Operazioni:** adeguati i percorsi del manifest e dei documenti alle cartelle con iniziale maiuscola su GitHub; aggiornate le istruzioni del repository; aggiunta la verifica SHA-256/dimensioni dei due HTML allo script `Strumenti/verifica_base.py`.

**Verifiche eseguite:** su una copia locale con la struttura GitHub, integrità SHA-256 e dimensioni di entrambi gli HTML, corrispondenza dei 43 registri narrativi, sintassi degli script JavaScript con Node.js. **Nessun nuovo test interattivo di gameplay.**

**Stato:** manutenzione del kit; la baseline ufficiale rimane v1.61 e Atlante v3.0.

---

## 2026-10-18 — Baseline documentale · Kit 1.0

**Tipo:** organizzazione del progetto.  
**Base ufficiale:** gioco v1.61 unificato con Atlante v3.0; Atlante v3.0 con slot stabili.

**Operazioni:** creati il kit di documentazione, l’inventario e il controllo statico di riferimento. I due HTML sono stati **copiati senza cambiamenti**.

**Controlli:** confrontati i registri dei 43 eventi; verificata la sintassi degli script JavaScript. Non sono stati svolti nuovi test interattivi completi: l’ambiente di test blocca la navigazione Chromium ai file locali e agli indirizzi di prova.

**Problema rilevato:** nell’Atlante la terza scelta de «L’Uno e i Molti» fa ancora riferimento a una garanzia del 15%, mentre nel motore v1.61 quella posizione applica `priorita_cacciatori`.

**Stato:** base iniziale per futuri passaggi fra IA.

---

## Modello per ogni futura versione

```markdown
## AAAA-MM-GG — vX.YY — Titolo

- **IA / operatore:** ChatGPT, Copilot o manuale
- **File sorgente esatto:**
- **File prodotto:**
- **Obiettivo della modifica:**
- **Moduli / funzioni toccate:**
- **Meccaniche preservate:**
- **Compatibilità (partite, Atlante, JSON):**
- **Test realmente eseguiti e risultati:**
- **Test non eseguiti / rischi residui:**
- **Esito:** candidata / approvata / rifiutata
- **Reversibilità:** nome della versione precedente da ripristinare
```

Non scrivere «tutti i test superati» quando è stata verificata soltanto la sintassi.
