# Rapporto cumulativo — Mio Civ B14B/7D, 7E e 7F

**Data:** 20 ottobre 2026. **Stato:** candidate collaudate, NON promosse.

## Basi e nuove candidate
- Gioco di partenza `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_82_Riforma_Cacciatori_B14B7C_CANDIDATO.html`.
- Atlante di partenza `Atlante/Candidati/MioCiv_Atlante_v5_45_Riforma_Cacciatori_B14B7C_CANDIDATO.html`.
- Gioco nuovo `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_83_Riforme_Scorte_Tutela_B14B7DE_CANDIDATO.html`.
- Atlante nuovo `Atlante/Candidati/MioCiv_Atlante_v5_46_Riforme_Scorte_Tutela_B14B7DE_CANDIDATO.html`.
- Suite `Test/Candidati/COLLAUDO_B14B_7DE.cjs`, workflow `.github/workflows/collaudo-b14b7de.yml`.

## Modifiche effettive
- **B14B/7D — Scorte:** `peso-riforma.stockReform={adapt,reform}` con valori ammessi `libero`, `stagionale`, `inverno`, `emergenza`. `SocialEngine.traditionChanges` prepara le alternative; solo politiche già conosciute tramite `StockEngine.known` sono operative (una configurazione sconosciuta usa `libero`). `SocialEngine.adoptTradition` modifica la politica locale in «Adattare» e quella generale in «Riformare», senza inventare quantità, cancellare `protectedFood` né alterare le eccezioni regionali.
- **B14B/7E — Tutela locale:** `peso-riforma.protectionReform={adapt,reform}` accetta priorità intere da 0 a 4 o `null` per ereditare la direttiva generale. Il target è limitato a specie e regione del Primo Patto. `SocialEngine.adoptTradition` resta proprietario unico del commit su `r.local.hunt[species]`. Il testo dell'anteprima e il risultato riportano il valore effettivo e la possibilità di ereditarlo.
- I validatori `UnifiedCatalogRules44.clean` del Gioco e dell'Atlante sono stati estesi con gli stessi contratti esatti, senza introdurre esecuzione di codice dal JSON. Editor Atlante con selettori dedicati, esportazione e installazione del catalogo.
- **B14B/7F — Nutrizione:** aggiunta prova numerica con fasce giovani/adulti/anziani, cacciatori assegnati e cibo pari al 25% del fabbisogno. Confrontate `FoodDistributionEngine.plan` con `priorita_cacciatori` e con `garanzia_razione` al 35%, sotto condizioni iniziali identiche; conservazione del totale disponibile, quote limitate al bisogno, nessun negativo, distribuzione differente e nessuna mutazione delle scorte o della popolazione durante il solo calcolo.

## Collaudo Chromium effettivamente eseguito
- **Run finale:** https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/39422498371
- **Job:** `118626714781` — conclusion `success`.
- Log verificati direttamente: `{"status":"passed","passed":43,"failed":0,"errors":0}`.
- Suite comprensiva delle **40 regressioni precedenti** e dei tre nuovi casi B14B7DE/7F.
- Workflow installa Playwright 1.58.2 e Chromium tramite GitHub Actions, verifica sintassi del test e usa pagine Chromium reali.
- Commit del codice finale del Gioco `8a02d4c01dabb8a421a432326bf695299876af42`, Atlante `4d89e460928558f2de3be7e259f480f1aecf3d46`, ultimo commit del test `56b7b9ebf490bac5f399969946a819a2edc2e73e`.
- Gli intermediate run `39422007556` e `39422296766` sono **falliti**: il primo per una fixture senza la tecnica delle scorte conosciuta, il secondo per un confronto alimentare con coorti non rappresentative. Le fixture sono state corrette; il run finale è interamente verde. Non confondere risultati intermedi con un run positivo.

## Conservazione e limiti
- `MANIFEST.json`, `STATO_PROGETTO.md`, versioni ufficiali e HTML precedenti invariati.
- Un catalogo può dichiarare una politica di scorta valida ma **non ancora conosciuta nella partita**: l'anteprima la ripiega su `libero`; miglioramento futuro: rendere questo vincolo più evidente nell'editor a seconda dello stato di gioco.
- Le nuove suite non guidano manualmente il selettore file d'importazione: esportazione reale Atlante e installazione tramite API nativa browser.
- Il collaudo verifica un esempio quantitativo significativo, **non** tutte le combinazioni di rapporti demografici, disponibilità di cibo, riserve ed età; restano scenari numerici da ampliare.
- L'intero inventario dei 43 eventi configurabili richiede un audit separato: non si dichiara completato il Blocco 14B/8.
- Nessun effetto nuovo in `NutritionCohorts` o `StockEngine`: le riforme cambiano parametri delle regole native, senza creare un motore parallelo.

## Prossimi passaggi
1. Audit tecnico 14B/8: catalogare tutti i 43 eventi ed evidenziare per ciascuno campi eseguibili, solo editoriali e mancanti, priorità d'intervento.
2. Test aggiuntivo dei casi `protectionReform.adapt=null`, politiche delle scorte non conosciute, priorità 0, e persistenza dopo reload di entrambe le riforme.
3. Validazione editoriale della politica non conosciuta, ampliamento test con più tipi di scarsità e simulazione di alba.
4. Rollback immediato alle candidate v1.62.82/v5.45; nessuna promozione ufficiale senza autorizzazione.
