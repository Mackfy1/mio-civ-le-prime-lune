# REPO-CLEAN-01 — avvio controllato
Base: `fdbfe9f2c449adc76a4ef59fe1fed02058cc038a` (candidate/ui-01). Ramo di manutenzione indipendente, nessuna promozione main.
## Censimento iniziale
- 1.382 file, 564.807.308 byte non compressi; 288 HTML.
- 113 branch prima di questo ramo.
- 1.080 artefatti Actions, 268.530.224 byte al censimento precedente (misura separata da Git).
- Il run cumulativo 47392655327 risultava in corso; audit mirato 47392655592 PASS.
- Esistono duplicati HTML ma alcuni sono riferimenti canonici: non deduplicare automaticamente.
## Primo intervento
Rimozione del solo bytecode Python generato (3.837 byte) e prevenzione di nuovi cache Python versionati. Inventario letterale di dipendenze HTML, classificazione prudente, verifica build strict. L'inventario non costituisce autorizzazione alla rimozione automatica: occorre controllare riferimenti dinamici, manifest, test storici, collegamenti documentali, consumatori esterni e prove di certificazione.
## Vincoli
Nessun cambio a sorgenti runtime, HTML, manifest, test, gate o storico Git. Nessuna cancellazione di branch o artefatti Actions tramite il connettore, che non espone tali operazioni. Nessun avvio P05.2. Eventuali rimozioni successive devono essere in commit reversibili, con verifica delle dipendenze e riferimenti ai commit storici.
