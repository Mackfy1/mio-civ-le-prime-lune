# Mio Civ — rapporto finale CANDIDATO modularizzazione lossless
Data: 20 ottobre 2026

## Provenienza e tutela degli ufficiali
- Repository Mackfy1/mio-civ-le-prime-lune, base main e42762d2ec083baa473e21faef108a7264026021.
- Gioco candidato v1.62.101 (B14B/12I, ripristino a B14B/12H), Git blob SHA 92d918a9d4d5c7c9ed591075b19ce665f3c6887e, 1.566.843 byte.
- Atlante candidato v5.64 (B14B/12I, ripristino a B14B/12H), Git blob SHA 031a1ad1d06ae0f18b9c30a061380a831847acdf, 1.151.621 byte.
- Le due candidate coincidono nei blob con Gioco v1.62.100 e Atlante v5.63 B14B/12H rispettivamente. Nessun nuovo fix del validatore B14B/12I e stato conservato.
- Branch di sviluppo: candidata/modularizzazione-lossless-20261020; PR draft #1.
- Gli HTML ufficiali v1.61/v3.1, MANIFEST.json, STATO_PROGETTO.md non sono stati modificati.

## Struttura
- Modularizzazione/src/gioco/js/: 40 frammenti di JS contigui, ordinati secondo i confini di dichiarazioni del monolite.
- Modularizzazione/src/atlante/js/: 13 frammenti (4 script interi + 9 porzioni ordinate dei contratti/cataloghi finali).
- CSS: 1 stile Gioco e 5 Atlante.
- JSON incorporati: 3 Gioco e 4 Atlante.
- Template HTML: 1 per ciascuna applicazione.
- Configurazioni: Modularizzazione/config/{gioco,atlante}.json, elenco ordinato dei file e delle inserzioni.
- Build: Modularizzazione/tools/build.py, Python standard library, senza servizi o dipendenze npm/pip.
- Dist: Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html e MioCiv_Atlante_Modulare_CANDIDATO.html.
- Due file distinti e autonomi, ciascuno apribile file:// offline. Non e richiesta alcuna cartella di sorgenti al giocatore.
- L'ordine JS e mantenuto all'interno degli script originari, NON viene cambiato in ESM o in moduli runtime.

## Verifiche realmente eseguite
1. Confronto letterale senza differenze delle stringhe di origine e ricostruzione durante la segmentazione.
2. CI GitHub Actions: build --check e verifica Git blob SHA-1 / dimensioni: PASS entrambi gli HTML.
3. Nuova build in directory pulita, confronto cmp con dist pubblicata: PASS entrambi.
4. Parsing V8 via Node vm.Script: PASS 1 script Gioco, 5 script Atlante.
5. Parsing JSON: PASS 3 Gioco, 4 Atlante.
6. Controlli statici assenza JS/CSS esterni, imports CSS, immagini HTTPS, presenza motori e vincoli di ordine selezionati: PASS.
7. Chromium headless: apertura offline file:// di entrambi gli HTML dist, DOM acquisito senza errori JS Uncaught TypeError/ReferenceError/SyntaxError registrati: PASS.
8. Chromium su copie temporanee strumentate (non sui file distribuiti):
   - Gioco: stato S; motori e coorti; normalizzazione sociale; validazione JSON NativeSlots vuoto;
     43+ voci nel registro; scrittura/lettura localStorage; caricamento da CHIAVE legacy con
     contenuto JSON corrente; intercettazione dell'esportazione JSON: 8 PASS.
   - Atlante: dati incorporati; API editor; 43+ ID nativi; localStorage; intercettazione
     dell'esportazione progetto JSON: 5 PASS.
9. Esecuzioni CI completate con successo sul commit 365e0a0a6d8f63b7e844663d3ebffda31198def0:
   push run 39468102391 e pull request run 39468110229.

## Limiti / non testato
- Non simulati interi cicli di alba, scelte native, ogni famiglia di eventi o combinazioni
  delle 11 schede sociali. Non equivale a un collaudo funzionale esaustivo.
- La prova della chiave legacy usa uno snapshot JSON generato dall'attuale candidata,
  NON un autentico file salvato con v1.61. La migrazione di un vecchio salvataggio reale
  richiede un fixture storico.
- Esportazioni verificate nell'avvio dell'azione/filename con anchor intercettato:
  non sono stati importati i file scaricati in un secondo profilo reale.
- Non verificati i casi di aggiornamento simultaneo dei parametri sociali al di la dei
  validatori e delle meccaniche preesistenti; nessuna nuova parametrizzazione in questa fase.
- Il grande blocco grafico/mappa Gioco e l'editor Atlante restano macrosezioni: suddividerli
  ulteriormente richiede analisi sintattica/refactoring, non necessario per la build autonoma.
- Gli errori preesistenti B14B/12H, se presenti, non sono corretti dalla modularizzazione.

## Rollback e prossimo sviluppo
- Tutti i blob sorgenti sono ancora presenti nei rispettivi percorsi Gioco/Candidati e
  Atlante/Candidati. Main non e stato modificato.
- Non promuovere la PR a main o gli HTML ufficiali senza approvazione esplicita.
- Seguire Modularizzazione/README.md; modificare le parti, build con --allow-changes
  solo per nuove candidate consapevoli, rieseguire CI e collaudi.
- Fase successiva: parametrizzare completamente le 11 schede sociali native,
  verificando lettori, default, validatori, attivazioni, effetti, import/export e legacy.
