# Mio Civ — Allevamento C: direttive delle mandrie (candidato)
20 ottobre 2026 — **NON APPROVATO**

## Base e nuova versione
- Base: Gioco v1.62.41 blob `706540a5a992b89139d96513f6243664f9e2eba5`.
- Nuova candidata v1.62.42 `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_42_Direttive_Mandrie_CANDIDATO.html` blob `098587c0316656d4425494a620f90410014c855a`.
- Atlante v5.28 invariato. Versioni ufficiali Gioco v1.61 e Atlante v3.1 inalterate.

## Codice modificato
- Nuova funzione `setHerdDirectiveC(regionId,name,field,raw)`: applica esclusivamente `grazing`, `careShare`, `slaughter` su mandrie possedute e specie già note al modello.
- `renderHerdOverviewB`: tre campi select nel pannello delle mandrie già esistenti; la cura si seleziona fra 0, 0.25, 0.5, 0.75 e 1.
- `bind`: gestore delegato di `change` per i tre select; render della drawer, ripristino posizione scroll e avviso.
- Vietate modifiche se una scelta è pendente (`canSave` falso), allevamento non scoperto, regione disabitata, mandria assente, nome specie invalido, numero zero o valore non valido.
- `WorkCustom.rule('allevamento')==='nessuno'`: vieta modifica della quota di cura; il divieto effettivo del lavoro resta gestito dal motore esistente.
- Salvataggio con `save()`; rollback locale del singolo campo se fallisce.
- `LivestockEngine`, `FaunaEngine`, `WorkCohorts`, `NutritionCohorts`, `EventAdapter`, schemi JSON, Atlante e flow chart non modificati.

## Prove eseguite
- Parsing di 3 blocchi JSON e 1 JS nel nuovo HTML: **4/4 PASS**.
- Test isolato del setter: pascolo true, cura 0.5 e macellazione true: **3/3 PASS**.
- Input quota cura non valido respinto: PASS.
- Blocco delle modifiche quando `canSave()` è falso: PASS.
- Simulazione di fallimento del salvataggio e ripristino dello stato: PASS.
- Rilettura del blob candidato pubblicato da GitHub: hash riportato sopra.

## Test NON eseguiti e rischi
- Nessuna verifica browser reale: interazione visiva, rendering select e layout mobile da collaudare.
- Nessuna alba completa, assegnazione reale WorkCohorts, report di produzione, import/export, vecchio salvataggio, regressione multi-specie o sincronizzazione fra schede.
- Per quote preesistenti non multiple di 0.25 il vecchio valore è preservato fino a nuova scelta; l'interfaccia a scatti richiede un raffinamento futuro.
- La modifica delle direttive non sblocca specie né cattura animali, e non garantisce che la lavorazione venga effettivamente eseguita se mancano addetti o permessi.
- Invarianti economici e idempotenza da provare in simulazione browser prima della promozione.

## Rollback
Usare Gioco v1.62.41 e conservare un backup JSON del salvataggio. Non sono stati alterati i file ufficiali.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_42_Direttive_Mandrie_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_42_Direttive_Mandrie_CANDIDATO.html)
