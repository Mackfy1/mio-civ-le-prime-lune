# Mio Civ — Rapporto tecnico Atlante v5.13 / Gioco v1.62.25
**19 ottobre 2026 · Coppia candidata, nessuna promozione.**

## Sorgenti verificate
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_24_Sociale_Atlante_v5_12_CANDIDATO.html` (blob `e96c8c045007c2846063c3e634c89f9b4c703bff`).
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_12_Sociale_Economia_CANDIDATO.html` (blob `3b00ea49859e39d6a51294f48e00d8b2599ae1ef`).
- Consultati `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, rapporto v5.12 e mappatura v5.10.
- Ufficiali v1.61/v3.1, candidate precedenti e manifest non modificati.

## Blocco integrato
Schema nuovo `miociv-unified-events/3.0`, con tre conseguenze guidate:
- `health.food.consume` → `EventAdapter.apply(cibo_consuma)`: consumo locale, solo cibo non protetto, quantità 1–1000.
- `health.medicinal.consume` → `EventAdapter.apply(medicinali_consuma)`: consumo locale, quantità 1–1000, riserva reale obbligatoria.
- `health.wound.add` → `EventAdapter.apply(ferita_aggiungi)` → `HealthEngine.add`: una ferita lieve/seria/grave con causa e destinazione, adulti disponibili.
- Nuova condizione `nutrition.debt`, lettura di `civ.hungerDebt` aggregato per una delle sei fasce v1.19, in un insediamento realmente abitato (0–80, gte/lte). Non altera `NutritionCohorts`, `HungerEngine` o l'allocazione del cibo. Le condizioni feriti regionali del ponte v5.11 restano disponibili.

## Atomicità e rischi
`UnifiedHealthEffects513.apply(next,a)` verifica la disponibilità sullo stato clonato corrente (incluse le azioni precedenti), richiama il vero `EventAdapter.apply` con `S=next` solo durante l'operazione sincrona e ripristina `S` con `finally`. Prima del prelievo di cibo verifica `protectedFood`, coerente con `ResourceEventDelta57.free`. Per le ferite verifica adulti da coorti valide e ricontrolla l'aumento di una unità, perché `HealthEngine.add` può restituire `false`.
Se un effetto fallisce la copia `next` viene scartata. Il commit precedente salva su localStorage prima di sostituire `S`; questa atomicità riguarda una scheda, non la concorrenza fra schede.

## Editor e compatibilità
L'Atlante presenta nuovi menu e campi per le operazioni e la condizione. L'anteprima dichiara chiaramente che le condizioni nutrizionali e gli effetti salute richiedono stato reale, mentre il gestore del Gioco prova gli effetti su copie di partita.
Nuova chiave locale `miociv-atlante-catalogo-v513`, recupera la v512. Importazione compatibile con schemi 2.0–2.9: gli effetti sociali introdotti con 2.9 continuano a essere validi. Demo passa da 35 a 40 eventi con 5 esempi. I cataloghi 3.0 NON sono importabili nel precedente Gioco v1.62.24.

## Controlli eseguiti
46 controlli di preparazione reali: parsing degli script dei due HTML e dei JSON incorporati, validatori tipizzati, condizioni nutrizionali con casi positivi/negativi, interfaccia e collegamenti, uguaglianza testuale di 17 moduli fondamentali (corpo testuale).
Non eseguiti: click UI e F5 in browser reale, test integrato dell'intero ciclo di gioco, salvataggi personali, concorrenza multi-tab, simulazioni 100 e 360 albe. Il test sintattico non dimostra il comportamento interattivo.

## Prova manuale consigliata
1. Atlante: aggiungi «Salute / nutrizione» e scegli prelievo o ferita, salva, esporta JSON 3.0 e reimporta.
2. Nel Gioco importa il demo e abilita laboratorio; prova consumo cibo su campo con cibo libero, e verifica scorte prima/dopo.
3. Tenta consumo maggiore del cibo non protetto: deve respingere intera scelta, incluse le cronache.
4. Tenta medicinali assenti e più ferite del numero di adulti: devono essere respinti senza mutazioni.
5. Imposta una condizione `nutrition.debt`, confronta col debito reale nelle statistiche e verifica F5 e nessun commit duplicato.

## Successivo
Lavoro, assegnazioni e produttività, poi fauna/caccia, spedizioni/conoscenze, produzione/attrezzature, schede native e catene. Nessuna guarigione o cura nutrizionale artificiale è stata introdotta.
**Rollback:** coppia candidata v5.12/v1.62.24 dopo backup di sicurezza.

## Addendum — verifica runtime isolata dopo la pubblicazione iniziale

Sono stati effettuati **14 controlli ulteriori di comportamento**, valutando il codice effettivamente pubblicato (`EventAdapter`, `HealthEngine`, `ResourceEventDelta57`, `UnifiedHealthEffects513` e `UnifiedHealthContract513`), con implementazioni simulate soltanto per le dipendenze demografiche e di contesto strettamente necessarie. Esiti PASS:

1. Consumo cibo libero e tutela integrale di `protectedFood`.
2. Nessuna mutazione dello stato vivo prima del commit.
3. Rifiuto cibo superiore alla parte libera.
4. Rifiuto di un secondo prelievo cumulativamente eccessivo.
5. Prelievo medicinali solo sulla copia.
6. Blocco di medicinali insufficienti dopo un primo consumo.
7. Registrazione reale di ferita seria da `HealthEngine.add` (20 albe).
8. Registrazione della seconda ferita nel limite adulti.
9. Rifiuto della terza ferita oltre il limite.
10. Verifica che le ferite non entrino nello stato vivo prima del commit.
11. Eccezione forzata nell'handler e ripristino dello stato vivo.
12. Condizione nutrizionale positiva su debito aggregato.
13. Condizione nutrizionale negativa sotto soglia.
14. Lettura del debito senza modifica.

**Tre ulteriori test runtime del validatore reale** `UnifiedCatalogRules44.clean`: accetta catalogo base 3.0 con 16 eventi, catalogo demo 3.0 con 40 eventi, e migrazione di un catalogo 2.9 con 35 eventi che conserva le azioni sociali. Tutti PASS.

Totale cumulato verificato per questo incremento: **46 controlli di preparazione + 14 controlli runtime isolati + 3 controlli del catalogo = 63 controlli riusciti**. Restano NON testati: browser effettivo e F5, integrazione di una partita completa, salvataggi utente, esecuzione delle reali dipendenze demografiche con ferite e concorrenza fra schede. I 63 controlli non vanno descritti come 63 test end-to-end.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_12_Sociale_Economia_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_12_Sociale_Economia_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_24_Sociale_Atlante_v5_12_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_24_Sociale_Atlante_v5_12_CANDIDATO.html)
