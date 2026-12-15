# UI-01 P05.4 — accettazione locale definitiva FIX-12

Il 15 dicembre 2026 l'utente ha ratificato integralmente l'accettazione locale del candidato FIX-10. Il collaudo M01–M05 è stato riferito dall'utente, 5/5 PASS, nessuna osservazione. La voce manuale pendente nella matrice FIX-12 rimane una fotografia precedente alla ratifica.

HTML accettato in ModularizzazioneFase5/dist/MioCiv_UI01_P05_4_CANDIDATO.html, 4.060.319 byte, SHA-256 98bdcdb45e71a07dc44ad60269ee7b477b0130af791d0674dfbebf2bea72198e. Nessuna ricompilazione per la chiusura. Parent be87e5a5f838ab1e33c9d72d1da074457fe05235. Baseline P05.3 a80d0be0d84234eba4aeb43856ccd8d68a40f793 preservata.

## Risultati acquisiti

Matrice 49/49 PASS con due esecuzioni FIX-12, 36 risultati locali FIX-11, una verifica FIX-10 e dieci evidenze storiche nel perimetro di origine. DEC01–DEC12 42/42, ripristino DEC09 43/43, otto replay storici su otto, audit E/F 44/44, gate 48 completo 184/184. STOP precedenti conservati. La ricevuta positiva dell'audit 4 non registrava stable_inputs. Il confronto retrospettivo dei 307 input comuni e delle due dipendenze resta distinto da una misura a fine processo. Recupero qualificato nella stessa sessione. Resta escluso il reload fra le due scritture della prosecuzione.

## Revisioni indipendenti riportate dall'utente

- FIX-09, 30 CRC e sette impronte. Confermate perdita del settimo argomento nel wrapper 196 e possibilità di esito positivo errato nella prosecuzione. Le prove isolate di SaveManager non certificano la persistenza della callback al reload.
- FIX-10, 43 CRC, 17 impronte, 63 gruppi con 235 confronti, ripristino 43/43, ricostruzione dell'HTML e 18 frammenti, 25 prove isolate. Rilevati overlay, Promise pendente e impronte obsolete.
- FIX-11, 505 CRC, 92 impronte, 307 input, 38 ricevute locali e 38 associazioni storiche. Ricostruita la baseline 176. Il vincolo storico non comprendeva le modifiche autorizzate P05.4, incluse due modifiche anteriori a FIX-09.
- FIX-12, prova indipendente del gate 48 184/184 e sette controlli positivi e negativi dell'oracolo. Le patch originali FIX-11 e FIX-12 applicate sono conservate con le ricevute nell'archivio locale MioCiv_P054_FINAL_ACCEPTANCE.zip.

## Perimetro

POL01–08 permanenti, nessun budget locale cumulativo, timeout per processo e tetto hosted conservati. Nessun push o avvio autorizzato. Il residuo P05.3 di 891 job-secondi non è trasferibile. La pubblicazione richiede specifica autorizzazione e stanziamento P05.4. CI-OPT-01 invariato, cumulativa integrale richiesta. Main, certificazioni precedenti e TECH-AUDIT-01 preservati. P05.5, P05.6 e Fase 6 sospese.
