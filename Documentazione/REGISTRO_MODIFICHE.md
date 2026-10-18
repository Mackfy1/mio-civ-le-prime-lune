# Registro delle modifiche — Mio Civ

Questa è la cronologia **a partire dal nuovo metodo di lavoro**. Le versioni storiche precedenti non vengono ricostruite a memoria come se il registro fosse esaustivo.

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
