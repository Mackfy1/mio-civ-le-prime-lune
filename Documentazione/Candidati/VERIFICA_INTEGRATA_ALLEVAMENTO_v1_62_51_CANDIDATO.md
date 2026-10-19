# Verifica integrata allevamento — v1.62.51
Data: 20 ottobre 2026. STATO: candidata non approvata.
Base HTML: SHA blob 69d6582e87db36bc15c9ec98d1ae668f1dd74087.

## Controlli svolti
- Parsing dei tre JSON incorporati e del codice JavaScript: 4/4 PASS.
- Undici prove aritmetiche isolate delle formule, ricostruite con gli stessi operatori: 11/11 PASS.
- Casi verificati: nessun avanzamento prima dello sblocco o prima di progresso 30; progressione da 30 con cura/competenza/addomesticabilita positive; blocco senza cura o addomesticabilita; saturazione a 100; apprendimento con uso, lieve perdita in assenza di pratica, zero stabile senza pratica; ricambio percentualmente equivalente in mandrie di 10 e 100 capi; completamento di una generazione equivalente a soglia.
- Ispezione statica del ciclo: in tick(), beginBreedingDay precede lavoro regionale e finishBreedingDay segue tutto il lavoro delle regioni.
- Nessuna prova end-to-end in browser effettuata. Le prove aritmetiche NON invocano l'HTML integrale.

## Criticita aperte
1. controlledGenerations e calcolato sul ricambio normalizzato e non dimostra la maturazione biologica o la sopravvivenza dei singoli nati.
2. La pratica condivisa deriva da un adattamento dell'uso regionale VBA; non e ancora dimostrata equivalenza numerica, e l'aggregazione usa il massimo regionale, non una media.
3. L'esperienza specifica viene aggiornata a fine alba: il fattore riproduttivo della stessa alba usa il livello preesistente e l'esperienza maturata fino a quel punto. Verificare ordine desiderato contro VBA.
4. Progressione biologica da generazioni: formula nuova, non ricavata dal VBA, e ancora da bilanciare sulle 23 specie.
5. Mancano prove di reale salvataggio/caricamento, mandrie miste, estinzione/ricostituzione, browser e coorti.
6. Nessuna verifica della congruenza dei tassi originali di pratica con valori limite di lavoratori/scorte.

## Decisione
Non promuovere la v1.62.51. Nessun HTML ufficiale modificato. Prossimo passo: eseguire test del ciclo reale con simulazioni multi-regione e ricontrollare formula della pratica nel VBA.