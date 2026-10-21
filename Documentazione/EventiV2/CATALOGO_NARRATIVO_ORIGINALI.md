# Catalogo narrativo originale — inventario di testi recuperati

**Stato: PARZIALE, verificato su sorgente main per sedici contratti.** Questo file è un indice del testo originale, non un sostituto delle schede A–K. Non introdurre il segnaposto originale al posto di narrazioni autentiche.

| Contratto | Luogo della narrativa ORIGINALE | Testi e varianti recuperati |
|---|---|---|
| memoria-scorte / stock-first-memory | 14-razioni-scorte.js:61-76 | Introduzione in 6 capoversi, 4 scelte, descrizioni e quarta colonna tecnica, esiti di scelta; scheda eventi/memoria-scorte.md |
| prima-voce / first-voice | 20-societa.js:200-204 e :205-208 | 2 varianti del primo capoverso, secondo capoverso fisso, dizionario attività e 4 scelte; scheda eventi/prima-voce.md |
| criteri-guide / institution-selection | 17-rischi-spedizioni.js:250-275; 20-societa.js:209-231 | 4 titoli e 4 intro, 16 scelte e testi, 16 effetti culturali, risposte dinamiche; scheda eventi/criteri-guide.md |
| origine-esploratori / esploratori | 15-origini.js:73-105 | Apertura ambientale dinamica + prologo completo e cronaca/memoria; scheda origini/origine-esploratori.md |
| origine-mandrie / mandrie | 15-origini.js:73-105 | Apertura dinamica con interpolazione della specie trasferita, prologo, cronaca e memoria; origini/origine-mandrie.md |
| origine-nuove-terre / nuove-terre | 15-origini.js:73-105 | Apertura ambientale, prologo originale, fallback da ramo esploratori; origini/origine-nuove-terre.md |
| origine-oltre-orizzonte / oltre-orizzonte | 15-origini.js:73-105 | Apertura dinamica, testo della curiosità, avviso e conferma; origini/origine-oltre-orizzonte.md |
| tutorial-lavoro / WorkTutorial.show | 29-politiche-interfaccia.js:306-422 | Tutti e sei gli step e la schermata risultati, testo HTML sorgente integrale in appendice; tutorial/tutorial-lavoro.md |

### Sistema dei testi non equivalenti

Il runtime può applicare successivamente modifiche NativeNarratives, NativeSlots e UnifiedEvents alla visualizzazione e all'esito (33-decisioni-eventi.js:1-8; 26-eventi-unificati.js:49-65; 23-registro-slot-nativi.js:53-65). I campi catalogo con segnaposto non contengono da soli il testo originale. Le personalizzazioni locali di un utente possono non essere presenti nel sorgente Git: non inventare testi per riprodurle.

### Inventario da recuperare

Testi completi e tutte le varianti di altri **27** contratti, inclusi spedizioni, predatori, ritornati, cronache automatiche e segnali; inoltre tutte le emissioni fuori catalogo dopo classificazione nel registro extra. Il censimento dei testi NON è chiuso.

## Schede narrative sociali aggiuntive già verificate sul codice (21 ottobre 2026)

| Contratto | Testi preservati | Scheda |
|---|---|---|
| oltre-visibile | Dieci scene basate su mondo reale, 40 nomi culturali e quattro interpretazioni; sorgente integrale | [oltre-visibile](eventi/oltre-visibile.md) |
| primo-patto | Tre scene contestuali, cinque o sei scelte, tutela opzionale, conseguenze e override; sorgente integrale | [primo-patto](eventi/primo-patto.md) |
| primo-boccone | Due intro condizionali e quattro diritti alimentari con mapping a regole reali | [primo-boccone](eventi/primo-boccone.md) |
| uno-molti | Scene lavoro/Patto/scarsità, quattro scelte e risultati; sorgente integrale | [uno-molti](eventi/uno-molti.md) |
| confini | Viaggi e migrazioni reali, cinque scene, quattro propositi e varianti originali | [confini](eventi/confini.md) |
| via-forza | Nove scenari da rischi realmente osservati, quattro scelte, risposte e varianti | [via-forza](eventi/via-forza.md) |
| peso-scelta | Scelte dinamiche fino a quindici candidati reali e testo originale | [peso-scelta](eventi/peso-scelta.md) |
| peso-riforma | Narrativa e conseguenze effettive di riforma per tipologie di consuetudini | [peso-riforma](eventi/peso-riforma.md) |

Nota: nessuna di queste schede è certificata mediante esecuzione browser o replay di salvataggi. I 27 contratti non ancora descritti restano **fuori** dal catalogo narrativo completo.
