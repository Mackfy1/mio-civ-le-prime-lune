# Mio Civ — Atlante v3.2 CANDIDATO — Blocco Allevamento
Data: 20 ottobre 2026. **CANDIDATO NON APPROVATO**.

## Versioni e provenienza
- Atlante ufficiale invariato: `Atlante/MioCiv_Atlante_degli_Eventi_v3_1_Uno_e_Molti.html`; blob Git `10044b146fc54f3ed641a738472ccdff08d40ffe`.
- Gioco ufficiale invariato: v1.61 (vedere STATO_PROGETTO.md e MANIFEST.json).
- Riferimento progettuale recente: candidata del gioco v1.62.54; dati delle 23 specie recuperati dalla costante `EXCEL_FAUNA_MODEL`.
- Nuova candidata: `Atlante/Candidati/MioCiv_Atlante_degli_Eventi_v3_2_Blocco_Allevamento_CANDIDATO.html`.
- Ultimo commit HTML: `60d6f7a302af775bf743407db7a4a24033b670f5`; blob Git verificato `e96034d6c9d4d50b5ac56b22d6af5e77ff07fab0`.
- Ufficiali, manifest e registro modifiche NON aggiornati; servono test e approvazione.

## Modifiche apportate
- Categoria editabile `Allevamento e domesticazione` (chiave `allevamento`).
- 24 nuove schede nel catalogo incorporato (`atlasData`): un hub `allevamento-percorsi-domesticazione` e una scheda di progettazione per ciascuna delle 23 specie (ID `allevamento-specie-<slug>`).
- 23 collegamenti `necessario` tra hub e singole specie, con nota espressa che i legami sono **editoriali**, non veri trigger implementati.
- In ogni scheda: addomesticabilità tratta da Excel, descrizione tecnica, percorsi plausibili selezionati tra `preda`, `commensale`, `diretta`, avvertenze biologiche, traccia del flusso da progettare, campi narrativi `intro` e `choices` vuoti per l'autore.
- 4 meccaniche di allevamento documentate nel registro, distinguendo `parziale` e `futuro`.
- 6 parametri di progetto e 3 azioni future espressamente NON eseguibili dal gioco ufficiale v1.61. Non aggiunti all'insieme dei parametri/azioni ammessi da EventAdapter.
- Migrazione conservativa sul caricamento da localStorage: il vecchio profilo v3.1 conserva tutte le modifiche; vengono solo aggiunte schede, collegamenti e meccaniche mancanti della nuova sezione. Non viene forzata la sostituzione dei testi delle schede esistenti.
- Le 43 schede native esistenti, ID del registro NativeSlots e JSON narrativi non sono state riprogettate.

## Principi editoriali
- Sblocchi delle 23 specie separati; il possesso della competenza generale non sblocca tutte le specie.
- Soglie di stato biologico: 0 selvatica, 10 gestita, 30 contenuta, 50 allevata, 80 domestica.
- Distinzione fra riconoscimento di specie, competenza degli allevatori, domesticazione biologica, generazioni equivalenti.
- L'unico attributo biologico specifico per domesticazione è l'addomesticabilità già presente nel simulatore. Nessuna nuova costante numerica creata.
- Vie difficili indicate con vincoli e cautele; non equiparare gestione di un singolo predatore a domesticazione ereditaria.
- Bozze editoriali: `status=proposta`, `editorialStatus=bozza`, `choices=[]`, `legacyRuntime=false`. Non sono eventi attivi.

## Collaudo realmente eseguito
- Recupero della candidata v3.2 dal repository dopo pubblicazione e aggiornamento; SHA verificato.
- Parsing di tutti gli script incorporati: 2 JavaScript e 1 JSON: PASS.
- Verifica dei 67 eventi totali: 43 originali + 24 nuovi: PASS.
- 23/23 schede di specie con tracciati di percorsi, 23 legami verso l'hub senza riferimenti mancanti: PASS.
- 24/24 nuove schede in bozza senza scelte o legacy runtime: PASS.
- 4 nuove meccaniche referenziate coerentemente: PASS.
- Controllo statico presenza del codice di fusione conservativa dei salvataggi locali: PASS.

## Limiti / test non eseguiti
- NON eseguito browser Chromium dell'Atlante completo: grafi, filtri, editing, esportazioni e recupero reale del localStorage da testare manualmente.
- Migrazione da profilo v3.1 con personalizzazioni non testata con salvataggio autentico: solo ispezione statica del codice di migrazione.
- I percorsi per specie sono **proposte biologiche editoriali**, non un dato della formula VBA o un elenco di opzioni tecniche già implementate. Da riesaminare durante la scrittura degli eventi.
- I parametri e le azioni inventariati sono etichettati futuri: gli effetti per specie non possono ancora essere eseguiti dall'EventAdapter.
- Nessuna modifica al gioco e nessuna promozione a v3.2 ufficiale.

## Uso consigliato
Aprire l'HTML candidato, filtrare la categoria Allevamento, selezionare una specie e progettare condizioni, testo, scelte e conseguenze. Salvare/esportare regolarmente il **progetto dell'Atlante**; l'esportazione di un pacchetto eseguibile va tentata solo dopo aver implementato e verificato gli effetti nell'EventAdapter senza duplicare meccaniche native.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_degli_Eventi_v3_2_Blocco_Allevamento_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_degli_Eventi_v3_2_Blocco_Allevamento_CANDIDATO.html)
