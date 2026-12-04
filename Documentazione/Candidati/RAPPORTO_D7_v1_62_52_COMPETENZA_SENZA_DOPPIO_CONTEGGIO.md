# Mio Civ — Rapporto D7 v1.62.52
Data: 20 ottobre 2026. CANDIDATA NON APPROVATA.
HTML verificato: Gioco/Candidati/MioCiv_LePrimeLune_v1_62_52_Competenza_Senza_Doppio_Conteggio_CANDIDATO.html; blob 84ff4c731a393ff127d141697046a8f2ad94af5f.

## Correzione
allocateCare aggiunge parametro recordPractice=false: nelle chiamate di pianificazione non altera l'esperienza. prepare richiama allocateCare con recordPractice=true, unico punto regionale di attribuzione della cura.

## Test reali
Parsing JS e JSON 4/4 PASS.
Chromium: avvio HTML completo senza eccezioni; 23 specie e popolazione iniziale 42.
Due invocazioni reali allocateCare in sola pianificazione: nessun incremento competenza o conoscenza.
Un'invocazione di cura effettiva: conoscenza mandria +0.0025, breedingSkill mandria +0.0015, conoscenza globale specie +0.00468, 4 lavoratori impiegati.
Chromium: alba 1 -> 2; alba 2 -> 3 con decisione obbligatoria, blocco regolare dell'ulteriore avanzamento.
Serializzazione JSON della partita al giorno 3 circa 211 KB; normalizzazione copia conferma 23 record domestication.
GitHub: file candidato pubblicato e riletto.

## Limitazioni
Non verificati salvataggi persistenti mediante localStorage: ambiente browser impedisce origini file:// e localhost; il test usa set_content.
Non verificati importazione salvataggi storici, intero ciclo multi-regione, 23 specie per lunghi periodi, UI post-decisione o confronto 1:1 con VBA.
La pratica sugli animali selvatici del VBA non e inclusa; generazioni equivalenti e formula domesticazione provvisoria ancora da validare.

## Decisione
Doppio conteggio della pratica durante la pianificazione risolto nella candidata, non promuovere a ufficiale.

---

**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.

- [MioCiv_LePrimeLune_v1_62_52_Competenza_Senza_Doppio_Conteggio_CANDIDATO.html](https://github.com/Mackfy1/mio-civ-le-prime-lune/blob/fdbfe9f2c449adc76a4ef59fe1fed02058cc038a/Gioco/Candidati/MioCiv_LePrimeLune_v1_62_52_Competenza_Senza_Doppio_Conteggio_CANDIDATO.html)
