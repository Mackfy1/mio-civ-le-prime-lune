# Mio Civ — B14B/10F · Verifica manifesti demografici, attrezzature e 43 editor

Data: 20 ottobre 2026.

## Riferimenti
- Gioco candidato: v1.62.88, HTML `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_88_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Atlante candidato: v5.51, HTML `Atlante/Candidati/MioCiv_Atlante_v5_51_Contratti_Risoluzione_B14B9D_CANDIDATO.html`
- Suite cumulativa: `Test/Candidati/COLLAUDO_B14B_10F.cjs`
- Workflow: `.github/workflows/collaudo-b14b10f.yml`
- GitHub Actions: https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39445961007
- Job 118707813744, completed/success. Log verificato: `{"status":"passed","passed":76,"failed":0,"errors":0}`.

## Risultati effettivi
1. 76 test cumulativi superati, inclusi i 74 precedenti.
2. Ritorno nativo al campo con manifesto di tre persone: due femmine all'età mensile 240 e un maschio al mese 480; dopo la risoluzione, popolazione, matrici di sesso/età e attrezzature (`raccolta +2`) coincidono con l'atteso.
3. `DemographyV119.total` e `DemographySex.total` coerenti con la popolazione regionale.
4. Dopo `save(true)` e `page.reload()`, conteggi di sesso/età e attrezzature invariati.
5. Chromium apre via `AtlasBridge519.openNative` ciascuna delle 43 schede native del catalogo; 43 ID distinti.

## Limiti residui per dichiarare pienamente pronto
- L'apertura di 43 editor non verifica tutte le risoluzioni native e tutte le scelte associate.
- Non sono stati provati con dati reali tutti i permessi editoriali e le operazioni consentite del catalogo.
- Necessari ulteriori test con veri archivi storici personalizzati e accettazione manuale di interfaccia e qualità narrativa.
- Non inferire che 43/43 schede abbiano 43/43 meccaniche configurabili.

## Integrità
Nessuna modifica ai motori, agli HTML candidati o ai file ufficiali; `MANIFEST.json` e `Documentazione/STATO_PROGETTO.md` restano invariati. Rollback: suite 10E. Valutazione: Atlante v5.51 tecnicamente sempre più verificato, **non ancora pronto alla promozione definitiva senza i gate residui**.
