# Collaudo integrato B13A + B13B — Mio Civ v1.62.67

Data: 20 ottobre 2026. Stato: **collaudo integrato superato; candidata non ufficiale**.

## File e versioni
- Gioco input: v1.62.66 `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_66_Foraggio_B13B_CANDIDATO.html`, blob `6238b30a4162d791d634ada8fd17d058f41fd385`.
- Gioco collaudato: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_67_Ordine_Eventi_B13_CANDIDATO.html`, commit `69ca1e7f61c8727227bed5ac828537d7c50fef1f`.
- Atlante compatibile: `Atlante/Candidati/MioCiv_Atlante_v5_32_Foraggio_B13B_CANDIDATO.html` (nessuna modifica in questa correzione).
- Suite riproducibile: `Test/Candidati/COLLAUDO_B13A_B13B.cjs`.
- Workflow: `.github/workflows/collaudo-b13a-b13b.yml`.
- [Esecuzione conclusiva PASS, GitHub Actions #39399972035](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39399972035).

## Problema reale rilevato durante la diagnosi
L'attivazione degli eventi dichiarativi `EventLab.evaluateNow()` leggeva `st.pack.drafts` più volte. Il getter `st.pack` rigenerava il pacchetto e le relative istanze evento a ogni accesso. Il confronto `st.pack.drafts.indexOf(a.e)` e `.indexOf(b.e)` restituiva quindi `-1`, causando priorità scorrette. Un evento sul foraggio veniva attivato prima dell'evento sulla specie che precedeva nel catalogo, a parità di condizioni.

**Modifica meccanica:** in `EventLab.evaluateNow()` viene catturato una sola volta `const st=this.state(),pack=st.pack`; tutte le operazioni di ordinamento e selezione usano `pack.drafts`. Nessuna formula economica, demografica, zootecnica o narrativa alterata.

## Verifiche realmente eseguite
Il primo run ha fallito perché la fixture non aveva la popolazione faunistica selezionata. Il secondo run ha richiesto di dichiarare noto anche il territorio. La diagnosi successiva ha provato che la specie era idonea e la programmazione corretta, facendo emergere il vero difetto nell'ordinamento. Dopo il fix, il run #39399972035 ha superato **6 test su 6** con zero errori:

1. Validazione schema v3.5 del catalogo e rifiuto di `species.knowledge.gain` fuori contratto.
2. Nuova partita in Chromium e installazione di un catalogo con due eventi nuovi.
3. Attivazione e risoluzione effettiva dell'evento B13A, aumento calcolato da `SpeciesExperience.raise()` senza mutare il foraggio, rifiuto del replay della stessa scelta.
4. Attivazione e risoluzione effettiva dell'evento B13B, diminuzione di 3 unità reali di `r.forage`.
5. Reload del browser e confronto identico di alba, foraggio, conoscenze delle specie e registro eventi.
6. Consumo eccedente rifiutato senza mutazione del foraggio, delle scorte alimentari né del cibo protetto.

Browser: Chromium headless su runner GitHub Ubuntu, Node.js 22, Playwright 1.58.2. Il workflow riporta `success` e i log registrano: `passed: 6, failed: 0, errors: 0`.

## Limiti residui
- I due eventi sono **test realmente eseguiti nel browser**, ma i prerequisiti della fauna vengono predisposti con uno stato controllato: non è stato simulato il raggiungimento naturale della conoscenza dopo centinaia di albe.
- Non sono stati ancora provati: UI interattiva dell'Atlante v5.32 per costruire ed esportare il JSON, import/export di archivi storici, simulazione ripetuta con più specie e più regioni, catene di eventi, tutte le combinazioni di conseguenze e migrazione di una partita ufficiale v1.61.
- La modifica conserva il JSON e il formato salvataggio, ma la compatibilità retroattiva non è certificata integralmente.
- Atlante e Gioco **restano candidati**; nessuna promozione nel MANIFEST o nelle copie ufficiali.

## Pianificazione
Effettuare test UI Atlante v5.32 di creazione/esportazione/importazione e una regressione multi-alba più ampia prima della promozione; poi procedere al successivo incremento del Blocco 13 solo su una lacuna verificata.
