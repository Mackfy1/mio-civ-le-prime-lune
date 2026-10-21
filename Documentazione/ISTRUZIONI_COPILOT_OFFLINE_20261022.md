# Mio Civ — passaggio offline su Copilot
Data: 22 ottobre 2026. Preparato dalla branch consolidata e da verificare sul commit main riportato nel kit.

## Materiale da portare in ufficio
1. **Tutta la cartella del progetto** contenuta nel kit, inclusi `Modularizzazione/src/`, `Modularizzazione/config/`, `Modularizzazione/tools/`, `Documentazione/` e i file `Modularizzazione/dist/`; NON soltanto l’HTML. Conservare l’organizzazione delle sottocartelle.
2. `MioCiv_Atlante_Modulare_CANDIDATO.html` e `MioCiv_Gioco_Modulare_CANDIDATO.html` nella cartella `Modularizzazione/dist`, entrambi della **stessa versione**.
3. `Documentazione/Candidati/MioCiv_Progetto_Primi_Eventi_Istituzioni.json` per importare il progetto con La Prima Voce, Il riconoscimento delle guide e le quattro istituzioni.
4. Un editor con Copilot (VS Code, o editor equivalente), Python 3 e Node.js; Chrome/Chromium per prove offline. Git è consigliato anche senza accesso a GitHub.

## Prima di modificare
Leggi `Documentazione/STATO_PROGETTO.md`, `Documentazione/ISTRUZIONI_IA.md`, `Documentazione/ARCHITETTURA.md`. Le vecchie sezioni archiviate non sostituiscono i sorgenti modulari.
La fonte tecnica è `Modularizzazione/src/`; non lavorare direttamente sui file `dist` e non riscrivere tutto l’HTML con una IA. La build è `python Modularizzazione/tools/build.py --allow-changes` dalla radice del progetto; il controllo è `python Modularizzazione/tools/build.py --check` se i fingerprint sono aggiornati.
Crea una copia della cartella e, se Git è disponibile, una nuova branch locale, per esempio `offline/copilot-ufficio-20261023`.
Non attivare vecchi eventi nativi: Origini e Tutorial restano fuori dal catalogo personalizzabile. Conserva tutte le meccaniche originali (coorti, nutrition, distribuzione alimentare, lavoro, SocialEngine, salvataggi).

## Flusso di lavoro
- Affronta **1–2 eventi per volta**. Prima ricostruisci condizioni, scelte, conseguenze e compatibilità usando la documentazione storica.
- Modifica i file modulari in `src`, i test in `tools`, ed eventualmente i file JSON in `Documentazione/Candidati`.
- Usa l'Atlante per configurare eventi e istituzioni. Esporta il progetto completo in JSON: il JSON non contiene codice eseguibile.
- Ricostruisci il Gioco/Atlante tramite la build, esegui test sintattici e test browser realmente possibili. Riporta separatamente quelli non eseguiti.
- Dopo ogni blocco, salva un CHANGELOG locale contenente file modificati, motivo, test, esito, eventuali bug, e rischio compatibilità. Esporta inoltre il JSON del progetto dall’Atlante e la copia HTML salvata.
- Conserva la copia originale intatta; non sovrascrivere il kit di partenza.

## Prompt da incollare in Copilot
«Stai lavorando OFFLINE sul progetto Mio Civ — Le Prime Lune. Non hai accesso a GitHub né puoi consultare la versione remota. La sola base autorizzata è questa cartella locale; non inventare nuovi file o meccaniche. Leggi nell’ordine Documentazione/STATO_PROGETTO.md, ISTRUZIONI_IA.md e ARCHITETTURA.md, poi ispeziona il codice modulare e i test. Non riattivare eventi nativi; Origini e Tutorial restano separati. Il Gioco mantiene tutte le regole, l'Atlante fornisce eventi e istituzioni dichiarativi; evitare doppi effetti e codici eseguiti da JSON. Lavora su 1–2 eventi per volta, senza riscritture integrali. Prima spiega i file che tocchi e i test che farai; dopo le modifiche esegui i test disponibili. Mantieni compatibili coorti, nutrizione, salute, lavoro, scorte, sistemi sociali e salvataggi. Non modificare direttamente dist se puoi usare la build. Produci sempre un riepilogo delle differenze, i file completi modificati e l'elenco dei test eseguiti/non eseguiti. NON attribuire modifiche o test al repository remoto. Il compito ora è: [INSERISCI QUI LA RICHIESTA].»

## Come riportare qui il lavoro
1. Prima di cambiare PC, copia su chiavetta/drive autorizzato la **cartella completa modificata**, non solo gli HTML.
2. Crea anche un archivio ZIP contenente: sorgenti modulari, configurazioni, test, documentazione aggiornata, JSON dell'Atlante, HTML finali, CHANGELOG e possibilmente `git diff` o patch locali.
3. In ChatGPT, carica lo ZIP, indica la branch/commit originale del kit e specifica cosa Copilot ha modificato. Non serve copiare una conversazione lunghissima se hai i file e il CHANGELOG.
4. Qui confronteremo il risultato offline con il nuovo `main` del repository, integrando solo le modifiche collaudate, senza sovrascrivere novità intervenute nel frattempo.

## Avvertenze
- Salvataggi locali del browser non viaggiano automaticamente con gli HTML. Esporta JSON e, se necessario, i salvataggi tramite i comandi dell'app.
- Se un HTML salvato non si apre, NON cancellare il file: contiene potenzialmente dati recuperabili.
- La presenza in un JSON non significa attivazione automatica nel Gioco: verifica l'importazione del progetto e il protocollo di abilitazione degli eventi.
- Non dichiarare un comportamento certificato soltanto perché il file viene generato: prova il clic reale, salva e riapri HTML, e verifica l'esecuzione degli eventi.
