# Copilot in Teams — guida operativa corrente (Fase 5)

**Aggiornata il 2 novembre 2026.** Questa guida sostituisce il vecchio metodo «allega un unico HTML e chiedi di modificarlo». Microsoft 365 Copilot in Teams **non ha accesso diretto al repository GitHub privato** in questo flusso.

## Due ambienti, una sola fonte autorevole

- **GitHub** `Mackfy1/mio-civ-le-prime-lune`, ramo `main`: archivio e fonte ufficiale. `MANIFEST.json` determina la versione; `ModularizzazioneFase5/src/` è la fonte del codice modificabile.
- **Copilot offline**: copia completa e identificata dei sorgenti, non repository remoto. Può affrontare **qualsiasi modifica** (interfaccia, motori, Atlante, eventi, salvataggi ecc.) scegliendo le parti coinvolte in autonomia.
- **ChatGPT / integrazione**: confronta il ritorno offline con il commit di partenza, esegue test e propone PR; il merge in `main` richiede verifica e approvazione.

L'HTML ufficiale è **un unico file Gioco + Atlante** in `Gioco/`, immutato finché non viene approvata una nuova versione. L'HTML compilato è un artefatto, non il sorgente di manutenzione.

## 1. Prima di iniziare una sessione Copilot

Richiedi a ChatGPT un **kit completo e aggiornato** di sviluppo offline, non un pacchetto di moduli preselezionati. Deve riportare il **commit GitHub completo** di `main` al momento della creazione e un inventario dei file inclusi.

Contenuto minimo:
- `MANIFEST.json`; `ModularizzazioneFase5/manifest.json`; **tutti** i file di `ModularizzazioneFase5/src/`; compilatore e strumenti/test di `ModularizzazioneFase5/tools/`.
- `Documentazione/` operativa (almeno `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MIOCIV_PRINCIPI_FONDAMENTALI_SCOPERTA_E_CONOSCENZA.md`, questa guida, `PASSAGGIO_TRA_IA.md`, `CHECKLIST_RILASCIO.md`).
- L'**HTML ufficiale di riferimento** Gioco + Atlante e, facoltativamente, il dist di baseline e i file di configurazione pertinenti.
- Un file `KIT_BASE.json` con `repository`, `base_commit`, `source_manifest`, `official_html_sha256` e data di esportazione; è un metadato del **kit**, non del gioco. Non inventare hash o commit: copiarli dai dati GitHub realmente verificati.

Un archivio ZIP non è automaticamente leggibile da ogni versione di Copilot Teams: se Copilot non può esplorarlo, estrai localmente la struttura e allega i file in gruppi **senza perdere i nomi e i percorsi**. Se ci sono limiti di allegati, mantieni la cartella locale completa e consegna a Copilot i file che richiede man mano: **nessun vincolo funzionale preventivo**, ma il contesto effettivamente disponibile va dichiarato. Non far credere a Copilot di aver visto sorgenti non forniti. Non trasferire file su strumenti aziendali senza verificarne l'ammissibilità.

## 2. Durante lo sviluppo

1. Copilot legge le istruzioni e l'inventario, poi individua autonomamente i sistemi pertinenti **in base alle richieste che emergeranno durante la sessione**.
2. Modifica `ModularizzazioneFase5/src/` e, se necessario, test, configurazioni e documentazione su **una copia di lavoro**. Non modificare `Gioco/` ufficiale, `dist/` o il manifest per nascondere una build incoerente.
3. Gli `*.jsfrag` sono frammenti classici in ordine fisso, non ES modules indipendenti; non riordinarli o cambiare scope globale senza analizzare le dipendenze.
4. Se gli strumenti locali consentono Python/Node/browser, esegui compilazione e test; se non sono disponibili, **non inventare risultati**. La verifica `--strict-baseline` serve solo quando la baseline è immutata: una modifica intenzionale produrrà necessariamente un hash diverso.
5. Conserva un diario delle modifiche; una sessione può contenere più interventi, ma ogni cambiamento deve essere rintracciabile e reversibile.

## 3. Ritorno da Copilot a ChatGPT

Preferibilmente restituisci **uno ZIP completo della copia di lavoro modificata**, conservando la struttura delle cartelle, con `KIT_BASE.json` originale, `COPILOT_CHANGELOG.md` e, se disponibile, `git diff`/patch locale. Il rapporto deve contenere file toccati, ragioni, test realmente eseguiti, limiti, eventuali JSON editoriali e rischi sui salvataggi.

Se Copilot riesce a restituire soltanto i file modificati, deve allegare **i file completi con il percorso relativo originale**, una lista esaustiva e il commit di partenza. L'HTML candidato può essere allegato come **anteprima**, ma non può sostituire i sorgenti modificati.

**Non caricare le modifiche direttamente su `main`** e non sovrascrivere il kit di partenza.

## 4. Integrazione su GitHub

ChatGPT controlla il commit base del kit rispetto al `main` **attuale** e calcola le differenze. Se `main` è avanzato, esegue una **riconciliazione a tre vie** (base kit, ritorno Copilot, main corrente) e segnala conflitti; non sovrascrive il codice più recente. Pubblica una candidata in una branch, ricompila l'HTML standalone, testa i sistemi coinvolti e apre una PR.

Dopo verifica e approvazione, integra la PR, aggiorna `MANIFEST.json`, `STATO_PROGETTO.md` e il registro quando pertinenti, e **genera un nuovo kit** per la prossima sessione Copilot. Non utilizzare il vecchio ZIP dopo un rilascio senza ricontrollarne la base.

## Testo da avviare in Copilot

```text
Stiamo sviluppando Mio Civ — Le Prime Lune OFFLINE, senza accesso a GitHub.
Il kit allegato deriva dal commit riportato in KIT_BASE.json: verifica prima di agire che il kit contenga i file necessari e che tu possa leggerli davvero.
Leggi MANIFEST.json e Documentazione/STATO_PROGETTO.md, ISTRUZIONI_IA.md, ARCHITETTURA.md e le istruzioni di passaggio.
La fonte modificabile è ModularizzazioneFase5/src/; l'HTML ufficiale è soltanto la baseline di riferimento.
Durante questa sessione potrò chiederti QUALSIASI modifica: esamina di volta in volta i sorgenti pertinenti, senza vincolare preventivamente l'ambito a uno o due eventi.
Non ricostruire parti mancanti, non cambiare i file dist a mano e non attribuire test o commit a GitHub.
Preserva le invarianti del gioco e i contratti Atlante–Gioco; documenta modifiche e rischi.
Alla fine restituisci la struttura sorgente modificata (o i file completi cambiati con percorsi relativi), KIT_BASE.json, COPILOT_CHANGELOG.md e i test realmente eseguiti.
Stato: CANDIDATA OFFLINE, non ufficiale.
```
