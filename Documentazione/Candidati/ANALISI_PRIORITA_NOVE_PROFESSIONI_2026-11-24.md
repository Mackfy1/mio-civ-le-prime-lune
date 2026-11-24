# Analisi — Sistema delle priorità con nove professioni

**Data:** 24 novembre 2026. **Stato:** audit e raccomandazione; nessuna modifica al motore.  
**Riferimento:** ramo `sviluppo/ricerca02-evaporazione-sale`, decisioni in `PROGETTAZIONE_DIRETTIVA_PRODUZIONE_2026-11-24.md`.

## Dati verificati nel codice

- `028-economicvba.jsfrag`: `priority(p)` normalizza valori positivi, `weight(p)=1/p`; `shares` normalizza i pesi delle professioni attive di `WORK_NAMES`.
- `041-workcohorts.jsfrag`: in presenza di consuetudini e prenotazioni il riparto avviene per ogni coorte e rispetta `WorkCustom.allows`, poi confluisce nei totali.
- `043-workengine.jsfrag`: esclusione professioni inattive, redistribuzione lavoro allevamento/coltivazione; i valori della priorità sono relativi, **non un ordinamento esclusivo**. I filtri di domanda vanno estesi per Produzione/Costruzione.
- `086-saltevaporationengine.jsfrag`: avvio lotto sale al fuoco richiede **3 unità di lavoro nella stessa alba**; se il budget è inferiore non si avvia, e non vengono spesi lavoro o legna. Metodo sole: 1 all'avvio + 0,2 alla raccolta.

## Simulazioni aritmetiche del riparto nominale

Formula: `quota_i = (1/p_i) / Σ(1/p_j)`, fra professioni attive con `p>0`. Prima delle restrizioni coorti, riserve, limiti domanda ed eventi.

| Scenario | Quota professione scelta | Capacità 18 | Capacità 27 |
|---|---:|---:|---:|
| 7 professioni tutte con priorità 1 | 14,286% | 2,571 | 3,857 |
| 9 professioni tutte con priorità 1 | 11,111% | 2,000 | 3,000 |
| 9 professioni tutte con priorità 4 | 11,111% | 2,000 | 3,000 |
| 9: una priorità 1, altre otto priorità 4 | 33,333% (prima) | 6,000 | 9,000 |
| 9: una priorità 4, altre otto priorità 1 | 3,030% (ultima) | 0,545 | 0,818 |

Una professione con priorità 1 ha peso 4 volte quello di una con priorità 4, ma la **quota percentuale assoluta varia con il numero e le priorità delle altre professioni**. Non c'è vincolo di unicità dei numeri.

## Problemi effettivi individuati

1. **Frammentazione:** più attività contemporanee diminuiscono la quota di ciascuna. Piccoli insediamenti possono non raggiungere soglie atomiche (es. 3 lavoro per sale al fuoco).
2. **Indisponibilità e domanda variabile:** se una professione senza ordini effettivi trattiene una quota, sottrae lavoro alle altre. Produzione deve risultare attiva soltanto quando richiede davvero lavoro; per Costruzione distinguere nuove opere, manutenzione necessaria, riparazioni, materiali disponibili e attesa.
3. **Manutenzione:** assegna Costruzione al mantenimento delle strutture quando è necessario, rispettando priorità generale, senza generare lavoro gratuito; evitare che una manutenzione minima impedisca sempre progetti strutturali o viceversa. Politica di precedenza interna da progettare separatamente.
4. **Comprensibilità:** il giocatore deve poter leggere lavoro richiesto, quota assegnata, motivo del blocco e quale priorità modificare.
5. **Professioni inattive/sconosciute:** non devono entrare nella normalizzazione; nuove professioni non vanno abilitate con priorità positiva di nascosto.
6. **Consuetudini e coorti:** la quota reale può differire dalla formula nominale per limitazioni e riserve; UI deve distinguere stima e consuntivo.

## Valutazione delle alternative

**A. Conservare 0–4, con 1 massima e 4 minima — RACCOMANDATO per la prima implementazione.**
- Pro: retrocompatibilità concettuale, pochi controlli per il giocatore, motore e pesi esistenti invariati, confronti collaudabili.
- Contro: solo quattro intensità distinte, possono prodursi colli di bottiglia per lotti indivisibili.
- Mitigazioni necessarie: allocazione demand-aware, diagnostica quote e soglie, nessuna riallocazione occulta contro le priorità, avvisi contestuali e test con 9 attività.

**B. Estendere a 0–5 o 0–9 — NON raccomandato ora.**
- Non elimina la frammentazione: nove priorità tutte uguali produrrebbero sempre 1/9 ciascuna.
- Con peso `1/p`, estendere fino a 9 rende semplicemente più ampia la differenza di intensità e il numero di opzioni da gestire; non è una correzione alle attività atomiche.

**C. Percentuali o assegnazione manuale di lavoratori — da valutare solo se emergono necessità dopo il collaudo.**
- Massimo controllo ma complessità elevata: coorti, restrizioni, salute/fame e avanzamento simultaneo renderebbero più difficile sia l'UI sia la coerenza del bilancio.

**D. Forzare in automatico la soglia minima per tutti i lotti — sconsigliato.**
- Contraddirebbe le direttive esplicite; rischierebbe di sottrarre lavoro a raccolta e sostentamento senza consenso. Valutare eventuale meccanica di prenotazione o accumulo solo con design separato, non implicitamente.

## Raccomandazione

**Mantenere 0–4** in occasione dell'introduzione delle professioni Produzione e Costruzione. Non estendere la scala come intervento preventivo; **aggiornare invece diagnosi, visibilità della domanda e test di bilancio**.

Criteri:
- Tutte e 9 a priorità uguale: esattamente 1/9 nominale ciascuna, con le condizioni dichiarate.
- Priorità 1 vs 4: rapporto dei pesi 4:1 invariato.
- Professione 0, non sbloccata, senza ordini o bloccata: nessuna quota improduttiva riservata.
- Sale al fuoco con quota sotto 3: non consumare risorse e mostrare motivo; con quota >=3: comportamento originario.
- Nessun lavoro di manutenzione automatico privo di quota Costruzione; deterioramento passivo resta distinto.
- Per coorti: totale assegnato e totale effettivo non eccedono capacità disponibile, nessuna somma doppia per sottoprocessi.
- Verificare almeno tre scenari demografici (capacità scarsa, media, ampia) e priorità differenziate, con consuetudini attive.

**Nessuna modifica approvata alle formule:** questa analisi suggerisce il mantenimento dell'attuale scala e condizioni da verificare nella fase di progettazione/implementazione.
