# Rapporto tecnico — Atlante v5.12 / Gioco v1.62.24 (CANDIDATI)
**19 ottobre 2026 · Non promossi.**

## Base esatta e fonti
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html` (blob `a91afde34ddb4258371e793abbec5bccbf23d2a4`).
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html` (blob `600671362b665100dfbf969cfded7da706dc65f2`).
- Letti `STATO_PROGETTO.md`, `ISTRUZIONI_IA.md`, `ARCHITETTURA.md`, `MANIFEST.json`, mappatura v5.10 e rapporto v5.11.
- Ufficiali immutate: Gioco v1.61, Atlante v3.1. Nessuna modifica ai manifest o alle candidate pregresse.

## Nuovo contratto `miociv-unified-events/2.9`
Le azioni guidate aggiunte sono `social.morale` → `morale_varia`, `social.philosophy` → `filosofia_varia`, `social.remember` → `ricorda`, `stock.policy.unlock` → `scorte_sblocca`, `stock.policy.apply` → `scorte_applica` e `food.rights.apply` → `razioni_applica`.
Gli identificativi di filosofie, politiche, diritti e memorie sono dedotti dal codice reale. Il valore di morale storico `morale.delta` resta invariato (modifica `S.morale`); `social.morale` invoca `SocialEngine.adjustMorale` (modifica morales regionali, aggrega e memorizza). È vietato mescolarli nella medesima scelta.
La compatibilità di importazione con cataloghi 2.0–2.8 è conservata. Lo schema cambia a 2.9 perché le operazioni hanno una nuova forma dichiarativa.

## Atomicità
`UnifiedSocialEffects512.apply(next,a)` verifica ogni azione con il contratto condiviso e `EventAdapter.validateAction`, quindi riutilizza `EventAdapter.apply` **sulla copia `next`** con riferimento `S` temporaneamente sostituito in una chiamata sincrona; il `finally` ripristina sempre il riferimento globale originale, incluso in caso di errore. `stock.policy.apply` fallisce se la politica non è stata prima sbloccata nel medesimo stato provvisorio. Qualunque rifiuto annulla il commit. La persistenza avviene solo dopo l'applicazione di tutte le azioni, sullo stesso percorso atomico e con lo stesso ledger anticollisioni esistente.
Questa soluzione assume che i sei handler rimangano **sincroni e senza effetti esterni a S**: dovrà essere verificata anche con prove in browser e se cambiano gli handler. Non si è introdotta alcuna esecuzione dinamica di JSON.

## Interfaccia e anteprima
L'Atlante espone i sei effetti con menu appropriati e i soli campi previsti; il progetto editoriale locale usa la nuova chiave v512 e recupera la v511. L'anteprima Atlante identifica le conseguenze sociali/economiche come **valutabili solo nella partita**, senza inventare uno stato culturale. L'anteprima del gestore Gioco le applica invece su copie reali della partita.
Il catalogo dimostrativo contiene 5 nuovi esempi, per memoria, orientamento, morale, sblocco e applicazione politica, diritto alimentare.

## Test effettivamente eseguiti
42 controlli automatici nel runtime JavaScript di preparazione: parsing sintattico degli script dei due HTML, parsing dei JSON incorporati, validazione positiva delle azioni dimostrative, rifiuti di valori arbitrari/stringhe numeriche, controlli testuali dei collegamenti transazionali e presenza degli invarianti. **I controlli di presenza dei moduli non dimostrano che siano byte per byte immutati**, né che tutte le loro interazioni funzionino.
**Non eseguiti**: test browser reale/F5, click dell'editor, caricamento e migrazione di salvataggi personali, simulazione end-to-end delle 6 conseguenze tramite i motori reali e regressioni delle economie regionali. Non sono dichiarati 62 o più test precedenti ri-eseguiti.

## Funzioni ancora fuori copertura
`cibo_consuma`, `medicinali_consuma`, `ferita_aggiungi` restano volutamente escluse finché non saranno provate le riserve protette e i vincoli su ferite. Restano i blocchi di salute/nutrizione, lavoro, fauna/caccia, spedizioni/conoscenze, produzione, schede native e catene di eventi. Le 25 schede native non autorizzate restano native.

## Verifica manuale breve
1. Apri Atlante 5.12, crea o importa un evento e scegli «＋ Sociale / economia». Seleziona ad esempio «Orientamento filosofico», modifica asse e delta, esporta e reimporta JSON 2.9.
2. Nel demo, prova «Imparare a conservare»: lo sblocco precede l'applicazione della politica.
3. Nel Gioco 1.62.24 importa il catalogo demo, abilita il laboratorio, completa una decisione e verifica il cambio di politica/filosofia nelle schede, quindi F5. Ripeti F5 e controlla che non si riapplichi.
4. Prova una scelta con politica non sbloccata: deve essere rifiutata senza conseguenze. Controlla una scelta con `social.morale` e il morale dei campi.
5. Verifica che «L’Uno e i Molti» e la precedenza alimentare ai cacciatori realmente assegnati continuino a operare.

## Rollback
Ritorna alla coppia v5.11 / v1.62.23, facendo prima un backup delle partite; i cataloghi 2.9 non sono importabili nei candidati precedenti.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_11_Condizioni_Guidate_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_23_Condizioni_Atlante_v5_11_CANDIDATO.html)
