# Blocco 14B/5 — Tutela locale delle specie
Data: 20 ottobre 2026.

## Candidate pubblicate
- Gioco: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_74_Tutela_Locale_B14B_CANDIDATO.html
- Atlante: Atlante/Candidati/MioCiv_Atlante_v5_40_Tutela_Locale_B14B_CANDIDATO.html

Sorgenti: Gioco v1.62.73 e Atlante v5.39 già collaudati (25/0). Script di costruzione: Test/Candidati/BUILD_B14B_5_TUTELA_LOCALE.cjs.

## Intervento
Campo opzionale del binding nativo primo-patto: tutelaPriority, intero fra 0 e 4. Editor dedicato e convalida stretta condivisa. Il motore SocialEngine applica la priorità all'override locale della caccia di specie e regione già determinati dal contesto sacro; nessun altro territorio o diritto alimentare è modificato. Le regole preesistenti continuano a valere se il campo è assente (0). Effetto persistente e audit/riferimenti alle riforme leggono la priorità configurata.

## Test realmente eseguiti
GitHub Actions https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39412260276: SUCCESS. Le due candidate sono state generate, controllate per la presenza del campo e validatore, ed effettivamente pubblicate solo dopo 25 test Chromium di regressione superati (0 falliti).

## Copertura da completare
La suite di 25 test non contiene ancora un collaudo mirato dell'applicazione con tutelaPriority non-zero, del rifiuto dei valori fuori 0-4, né del caso della riforma successiva. Non dichiarare completo B14B/5 fino a tali prove. Tentativo di pubblicare il test integrativo bloccato dall'ambiente; nessun PASS è stato inventato. Versioni ufficiali e MANIFEST.json invariati.

## Verifica mirata successiva — 20 ottobre 2026
GitHub Actions [run 39413285669](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39413285669) **SUCCESS: 26 PASS, 0 FAIL**. Suite `Test/Candidati/COLLAUDO_B14B_5_TUTELA.cjs` (25 regressioni + prova dedicata): apertura editor e selezione priorità 3, esportazione/importazione, applicazione override territoriale, effetto persistente, idempotenza, audit su modifica successiva, rifiuto di priorità -1/5/2.5/stringa/null.
**Limite narrativo residuo:** per priorità non zero la descrizione originale della scelta `tutela_locale` parla ancora di «rinunciare alla caccia», mentre l'anteprima meccanica esplicita correttamente la priorità impostata. Allineare la descrizione in una candidata successiva prima di promozione.
Le candidate restano **non ufficiali**; MANIFEST invariato.


## Chiusura B14B/5 — candidata narrativa corretta e collaudo conclusivo
- **Gioco candidato finale:** `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_75_Tutela_Testi_Coerenti_B14B_CANDIDATO.html`.
- **Atlante candidato abbinato:** `Atlante/Candidati/MioCiv_Atlante_v5_40_Tutela_Locale_B14B_CANDIDATO.html`.
- Correzione mirata nella descrizione della scelta `tutela_locale`: se `tutelaPriority===0` la caccia è vietata localmente; per priorità 1–4 la narrazione indica correttamente una limitazione locale, non un divieto completo.
- Suite finale: `Test/Candidati/COLLAUDO_B14B_5_FINAL.cjs`, workflow `.github/workflows/collaudo-b14b5-finale.yml`.
- **GitHub Actions run https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39414429502: SUCCESS, 26 PASS, 0 FAIL, 0 errori.** Include regressioni e test mirato di selettore, esportazione/importazione, priorità nativa reale, anteprima con descrizione corretta, effetto persistente, esecuzione unica, audit e rifiuto di valori illegali.
- B14B/5 concluso come candidata **non ufficiale**; non promuovere senza procedura di revisione/promozione. `MANIFEST.json` e ufficiali invariati.

## Prossimo blocco raccomandato: B14B/6
Adeguare le **consuetudini del lavoro** e il rapporto fra eventi storici e `WorkCustom`, mantenendo `WorkCohorts`, tutte le coorti per sesso/età e le assegnazioni reali. Prima verificare quali eventi del catalogo inizializzano o modificano i permessi di lavoro; evitare duplicazioni degli effetti nativi. Poi affrontare in un blocco successivo le riforme de «Il Peso delle Tradizioni» e continuare verso la parametrizzazione effettiva dei 43 eventi storici.
