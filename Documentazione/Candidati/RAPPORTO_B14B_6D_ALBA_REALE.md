# Mio Civ — B14B/6D — Collaudo dell'alba effettiva dopo consuetudine lavorativa

Data: 20 ottobre 2026. Stato: collaudo Chromium riuscito, software candidato non promosso.

## Basi
- Gioco: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_79_Riforma_Binding_B14B6B_CANDIDATO.html`
- Atlante: `Atlante/Candidati/MioCiv_Atlante_v5_42_Riforma_Binding_B14B6B_CANDIDATO.html`
- Nessuna modifica agli HTML in B14B/6D; test e workflow nuovi.

## Implementazione di test
- Suite `Test/Candidati/COLLAUDO_B14B_6D.cjs`.
- Workflow `.github/workflows/collaudo-b14b6d.yml`.
- Nuova prova Chromium: partita reale `baseState`, permesso `caccia=femmine` impostato da `WorkCustom.change`, avanzamento reale tramite `tick()`, lettura delle coorti e del lavoro effettivamente svolto dal resoconto `r.civ.last`.
- Controlli: `lastAlba===S.day`, nessuna assegnazione maschile a caccia, direttive numeriche invarianti durante l'alba, risorse finite non negative, persistenza di permesso, popolazione, resoconto delle coorti e lavoro svolto dopo `save(true)` e ricarica.

## Collaudi
- Prima esecuzione: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39418311154 — 33 PASS, 1 FAIL. Il confronto del salvataggio vedeva valori di priorità zero per attività inattive aggiunti da `normalizeSave`. Nessuna differenza significativa nelle assegnazioni risultava da tale confronto.
- Esecuzione corretta: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39418484761 — **SUCCESS, 34 PASS, 0 FAIL, 0 errori**, verificato nei log del job GitHub Actions `118613239346`.

## Limiti
- La prova dell'alba configura il permesso tramite il motore `WorkCustom`; il collegamento editor Atlante → esportazione → installazione → riforma è verificato separatamente nella suite B14B/6C, non nello stesso singolo test di avanzamento alba.
- Nessuna prova generale delle 43 schede è implicata; il percorso copre la specifica consuetudine lavorativa e il binding `peso-riforma`.
- L'alba può modificare naturalmente la popolazione: la prova non richiede che resti numericamente identica ma controlla che i dati persistano e che `WorkCustom` non crei abitanti in fase di impostazione.
- Versioni ufficiali, `MANIFEST.json` e `STATO_PROGETTO.md` invariati. Rollback alle candidate v1.62.77 / v5.40 se necessario.
