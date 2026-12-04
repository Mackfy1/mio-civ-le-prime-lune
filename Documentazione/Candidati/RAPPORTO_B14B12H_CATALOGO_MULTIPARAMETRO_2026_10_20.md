# Mio Civ — B14B/12H: correzione congiunta dei parametri sociali
Data: 20 ottobre 2026

## Base
- Gioco v1.62.99, blob 10b2ced2a53e9550af6c70d41988b55949ce9cd5.
- Atlante v5.62, blob 24b15761835249f78daa9d01397ed58c75a8ff3c.
- Documenti letti: STATO_PROGETTO, ISTRUZIONI_IA, ARCHITETTURA, MANIFEST, rapporti B14B12E e B14B12F.
- Il repository rimane fonte unica, HTML ufficiali e manifest non promossi.

## Difetto accertato
Nel ramo `UnifiedCatalogRules44.clean` relativo a `native-presentation`, la verifica dei nomi dei campi ammessi usava una lunga catena di condizioni ternarie esclusive. Se una scheda aveva più proprietà configurabili (per esempio `uno-molti.philosophyPoints`, `collectiveGuaranteePercent` e `nativeStartDay`), veniva selezionato un solo insieme di chiavi, e le altre proprietà rendevano il record illegale. Il problema interessava anche `prima-voce`, `primo-patto`, `primo-boccone`, `memoria-scorte`, `confini`, `via-forza`, `peso-riforma`.

## Correzione B14B/12H
Il controllo dei campi ammessi mantiene la compatibilità con la precedente catena (comprese le famiglie non sociali), aggiungendo in modo cumulativo e senza duplicati tutti i campi **presenti** che sono autorizzati per l'ID sociale specifico. Non si creano nuove proprietà se assenti: i vecchi JSON continuano a usare i default storici. Restano attivi i successivi controlli di tipo e intervallo già presenti in `clean`.

Applicato identico intervento nei due HTML completi:
- Gioco v1.62.100: `Gioco/Candidati/MioCiv_LePrimeLune_v1_62_100_Catalogo_Sociale_Multiparametro_B14B12H_CANDIDATO.html`
  - commit e4d3a624476c1be54d2da701f65c9c47b3e7bfc2
  - blob verificato 92d918a9d4d5c7c9ed591075b19ce665f3c6887e
- Atlante v5.63: `Atlante/Candidati/MioCiv_Atlante_v5_63_Catalogo_Sociale_Multiparametro_B14B12H_CANDIDATO.html`
  - commit 533cba8b9abf516976c95a17f9c29cffd31a0b8d
  - blob verificato 031a1ad1d06ae0f18b9c30a061380a831847acdf

## Verifiche svolte
- Lettura integrale via GitHub blob di entrambi gli HTML precedenti alla modifica.
- Verifica puntuale del ramo `UnifiedCatalogRules44.clean` in entrambi.
- Pubblicazione e successiva rilettura dei due nuovi blob da GitHub, verifica presenza modifica e ancoraggi dell'editor/attivazioni.
- Nessun browser Chromium avviato, nessun parsing V8 completo, nessun import/export effettuato realmente e nessuna simulazione dell'intero ciclo delle decisioni. I 76 PASS storici non sono attribuibili alle nuove candidate.

## Limiti e rischi ancora aperti
Questa correzione è importante, ma NON certifica la parametrizzazione completa delle 11 schede. Rimangono da verificare sistematicamente il comportamento dei parametri nei motori nativi, gli editor, i percorsi import/export, le combinazioni simultanee, i dati legacy e gli eventi a fine finestra temporale. È richiesta una matrice per ogni proprietà con lettore, default, validatore e conseguenza effettiva. Non dichiarare lavoro concluso; non promuovere gli ufficiali prima di collaudo e approvazione. Rollback alle candidate v1.62.99/v5.62.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_63_Catalogo_Sociale_Multiparametro_B14B12H_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_63_Catalogo_Sociale_Multiparametro_B14B12H_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_100_Catalogo_Sociale_Multiparametro_B14B12H_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_100_Catalogo_Sociale_Multiparametro_B14B12H_CANDIDATO.html)
