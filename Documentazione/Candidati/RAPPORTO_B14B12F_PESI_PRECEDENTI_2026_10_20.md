# Mio Civ — B14B/12F: ponderazione dei precedenti reali
Data: 20 ottobre 2026.

## Versioni pubblicate (candidate non collaudate)
- Gioco v1.62.98: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_98_Pesi_Precedenti_B14B12F_CANDIDATO.html; commit d5d427f087e09190a3e0b4cf50ebec80f9a3e955.
- Atlante v5.61: Atlante/Candidati/MioCiv_Atlante_v5_61_Pesi_Precedenti_B14B12F_CANDIDATO.html; commit e5411353cee1390587079b78f5f45fb39f9c9d21.
- Base v1.62.97/v5.60; tutte le integrazioni 12A–12E conservate.

## Nuova integrazione reale
- La scheda `peso-scelta` espone `traditionWeights` come sei interi tra -5 e +5, default 0: razioni, garanzia, cacciatori, accesso_lavoro, scorte e tutela.
- Il proprietario SocialEngine.traditionCandidates aggiunge la correzione soltanto ai precedenti **già emersi** da lavoro, politiche, accordi e memoria effettivi. Non crea né elimina candidati; non rende possibili riforme prive di un target reale. Con valori assenti o nulli, ordine storico invariato.
- Aggiornato il validatore UnifiedCatalogRules44.clean in entrambi gli HTML; editor Atlante e normale percorso catalogo esistente, nessuna seconda API, ID scelte invariati.

## Stato delle altre dieci schede
- `prima-voce` e `criteri-guide`: matrice foundation condivisa (autorità, cinque assi, learningFactor).
- `primo-patto`: customRules e tutelaPriority native.
- `primo-boccone`: foodChoiceRules, quattro regole nativamente eseguite, testo finale obbligatorio nella finestra di decisione.
- `uno-molti`: philosophyPoints e collectiveGuaranteePercent, cacciatori realmente assegnati invariati.
- `memoria-scorte`: reserveDays nella StockEngine.
- `oltre-visibile`: costituzione culturale di credenza e memoria, nessun effetto materiale reale da parametrizzare senza introdurre nuova meccanica.
- `confini`, `via-forza`: philosophyPoints, fatti futuri non generati artificialmente.
- `peso-riforma`: le sei famiglie di riforma preesistenti (work/ration/guarantee/hunter/stock/protection).

## Verifiche e rischi
Verificata la presenza univoca degli ancoraggi di modifica nella base; due HTML completi pubblicati mediante create_file. **Non sono stati eseguiti parsing JavaScript completo, test Chromium, import/export, partita simulata, regressioni dei vecchi salvataggi.** Quindi la copertura funzionale e i limiti di ogni sotto-ramo NON sono certificati. Non promuovere.
Gli ufficiali, MANIFEST e STATO_PROGETTO restano invariati. Famiglie future: predatori, spedizioni, ritorni, origini e segnali.


---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_Atlante_v5_61_Pesi_Precedenti_B14B12F_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Atlante/Candidati/MioCiv_Atlante_v5_61_Pesi_Precedenti_B14B12F_CANDIDATO.html)
- [MioCiv_LePrimeLune_v1_62_98_Pesi_Precedenti_B14B12F_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_98_Pesi_Precedenti_B14B12F_CANDIDATO.html)
