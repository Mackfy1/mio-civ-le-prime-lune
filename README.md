# MioCiv — Le Prime Lune

**An open-source prehistoric civilization simulation with an integrated narrative event editor.**

![License](https://img.shields.io/badge/License-GPL--3.0--only-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES-yellow)
![Python](https://img.shields.io/badge/Tooling-Python-blue)
![Testing](https://img.shields.io/badge/Testing-Playwright-green)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-blue)
![Release](https://img.shields.io/badge/Stable-RICERCA--03-green)
![Platform](https://img.shields.io/badge/Platform-Web_Browser-orange)

[English](#english) · [Italiano](#italiano)

## English

### About the project

MioCiv — Le Prime Lune is an independently developed prehistoric civilization simulator exploring the emergence, survival and evolution of early human communities.

Rather than relying exclusively on predefined progression paths, MioCiv combines interconnected demographic, economic, environmental, technological and social systems. Community development is shaped by available resources, accumulated knowledge, environmental conditions and player decisions.

The project includes the **Atlas of Events (Atlante degli Eventi)**, an integrated narrative editor and event management environment, alongside the simulation itself.

### Core features

- **Population and demographics:** age cohorts, fertility, mortality, nutrition, health and workforce management.
- **Environment and ecology:** regional conditions, seasonal variation, flora, fauna and natural resources.
- **Economy and survival:** gathering, hunting, fishing, agriculture, livestock, food preservation and resource management.
- **Technology and knowledge:** research, experimentation, practical experience and progressive discoveries.
- **Society and institutions:** collective decisions, social organization, traditions and institutional development.
- **Territory and infrastructure:** expeditions, migration, construction and settlement development.
- **Narrative event system:** configurable events, conditions, consequences and simulation integration.
- **Local persistence:** browser-based save management using IndexedDB, with backup and restoration facilities.

### Project at a glance

| Metric | Stable release |
|---|---:|
| Canonical source fragments | 282 |
| Catalogued events | 99 |
| Technologies | 71 |
| Canonical regression checks | 39/39 passed |
| EFG contract checks | 28/28 passed |
| Initial L1 DOM checks | 3/3 passed |
| Standalone distribution | 3.58 MB |

These figures refer to the documented RICERCA-03 release, not to community adoption or exhaustive simulation coverage.

### Quick start

MioCiv runs locally in a modern web browser. No API key, external account or hosted game server is required.

1. Download the repository using **Code → Download ZIP**, or clone it:

   `git clone https://github.com/Mackfy1/mio-civ-le-prime-lune.git`

2. Extract the archive if necessary.
3. Locate the [official standalone game](Gioco/MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html).
4. Open the downloaded HTML file in your browser.

The standalone distribution includes both the game and the Atlas of Events.

Keep backups of your saves. Browser storage is not automatically included in the HTML distribution and may depend on the browser and local file location.

### Architecture

MioCiv separates its editable source fragments from the generated standalone distribution.

The current architecture uses ordered HTML, CSS and JavaScript fragments assembled through Python tooling. It preserves a self-contained browser application while enabling focused development and regression testing of individual simulation systems.

| Component | Location |
|---|---|
| Canonical source | [ModularizzazioneFase5/src](ModularizzazioneFase5/src/) |
| Game runtime | [Simulation engines](ModularizzazioneFase5/src/gioco/runtime/) |
| Atlas editor | [Atlas source](ModularizzazioneFase5/src/atlante/) |
| Build and development tools | [Python tooling](ModularizzazioneFase5/tools/) |
| Source manifest | [Build manifest](ModularizzazioneFase5/manifest.json) |
| Automated workflows | [GitHub Actions workflows](.github/workflows/) |
| Technical documentation | [Documentation](Documentazione/) |
| Validation evidence | [Test evidence](docs/collaudi/evidenze/) |

The source architecture uses ordered classic-script fragments rather than isolated ES modules.

Historical builds and candidate versions are retained for development traceability. The root manifest identifies the official stable distribution.

### Engineering and quality assurance

MioCiv follows an evidence-based development process that includes:

- Source-level changes and generated candidate builds.
- Automated regression and integration checks.
- Browser-based testing with Playwright and Chromium.
- GitHub Actions validation.
- Documented release acceptance and manual testing.
- SHA-256 integrity verification of official distributions.
- Separation between stable releases and experimental development.

#### Stable release validation

**RICERCA-03 — November 27, 2026**

| Validation | Recorded result |
|---|---|
| Canonical regression suite | [39/39 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006813031) |
| EFG contracts | [28/28 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812866) |
| Initial L1 DOM checks | 3/3 PASS |
| Targeted validation | [SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812993) |
| Manual release acceptance | PASS |

[Release evidence](docs/collaudi/evidenze/final-polish-01-f3af186.json) · [Official manifest](MANIFEST.json) · [Integration PR #99](https://github.com/Mackfy1/mio-civ-le-prime-lune/pull/99)

Validation is scoped to the documented test cases. It does not imply exhaustive coverage of every possible simulation trajectory or compatibility with all historical saves.

### Development roadmap

The project remains under active development, with an emphasis on simulation consistency, maintainability and player experience.

The documented development direction includes:

- Improving interface clarity and technical visualizations.
- Improving infrastructure and settlement information.
- Refining community needs and information presentation.
- Improving the historical chronicle.
- Preserving simulation integrity through targeted regression testing.

See the [official roadmap](Documentazione/ROADMAP.md) and [project status](Documentazione/STATO_PROGETTO.md) for documented milestones.

### Contributing

MioCiv is newly public and independently maintained.

Bug reports, reproducible issues, technical feedback and design proposals are welcome.

External code contributions are not currently accepted for merge pending the establishment of an explicit contribution agreement.

Please consult:

- [Contribution guidelines](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Credits](CREDITS.md)

### License

The original software code is licensed under **GNU General Public License v3.0 only (GPL-3.0-only)**.

Third-party components retain their respective licenses. Independently protectable artistic and narrative assets, logos and branding are subject to the separate scope described in the licensing documentation, without restricting rights granted by the GPL for covered works.

See [LICENSE](LICENSE) and [LICENSE-SCOPE.md](LICENSE-SCOPE.md).

---

## Italiano

### Il progetto

MioCiv — Le Prime Lune è un simulatore indipendente di civiltà preistorica dedicato alla nascita, alla sopravvivenza e all'evoluzione delle prime comunità umane.

Il progetto combina sistemi demografici, economici, ambientali, tecnologici e sociali interconnessi. Lo sviluppo della comunità è influenzato dalle risorse disponibili, dalle conoscenze acquisite, dalle condizioni ambientali e dalle decisioni del giocatore.

Il simulatore comprende inoltre l'**Atlante degli Eventi**, un ambiente integrato per la configurazione e la gestione degli eventi narrativi.

### Funzionalità principali

- **Demografia:** coorti, natalità, mortalità, nutrizione, salute e forza lavoro.
- **Ambiente ed ecologia:** condizioni regionali, stagioni, flora, fauna e risorse naturali.
- **Economia e sopravvivenza:** raccolta, caccia, pesca, agricoltura, allevamento e conservazione alimentare.
- **Tecnologia e conoscenze:** ricerca, sperimentazione, esperienza e scoperte progressive.
- **Società e istituzioni:** decisioni collettive, organizzazione sociale e tradizioni.
- **Territorio e infrastrutture:** spedizioni, migrazioni, costruzione e insediamenti.
- **Eventi narrativi:** condizioni, conseguenze e integrazione con i sistemi di simulazione.
- **Persistenza locale:** salvataggi tramite IndexedDB, backup e ripristino.

### Il progetto in numeri

| Indicatore | Versione stabile |
|---|---:|
| Frammenti sorgente canonici | 282 |
| Eventi catalogati | 99 |
| Tecnologie | 71 |
| Controlli regressivi canonici | 39/39 PASS |
| Contratti EFG | 28/28 PASS |
| Controlli DOM L1 iniziali | 3/3 PASS |
| Distribuzione standalone | 3,58 MB |

I dati si riferiscono alla release documentata RICERCA-03 e non rappresentano statistiche di diffusione o una copertura esaustiva della simulazione.

### Come giocare

Non sono necessari account esterni, chiavi API o server di gioco.

1. Scarica il repository tramite **Code → Download ZIP** oppure clonalo:

   `git clone https://github.com/Mackfy1/mio-civ-le-prime-lune.git`

2. Estrai l'archivio, se necessario.
3. Individua il [file HTML ufficiale](Gioco/MioCiv_Le_Prime_Lune_RICERCA03_DEFINITIVO_2026-11-27.html).
4. Apri il file scaricato nel browser.

La distribuzione standalone comprende il Gioco e l'Atlante degli Eventi.

Conserva copie dei salvataggi: i dati del browser non sono automaticamente inclusi nel file HTML e possono dipendere dal browser e dal percorso locale.

### Architettura e sviluppo

MioCiv separa i sorgenti modificabili dalla distribuzione HTML compilata.

L'architettura utilizza frammenti ordinati HTML, CSS e JavaScript, assemblati mediante strumenti Python. I frammenti non costituiscono moduli ES indipendenti.

| Componente | Percorso |
|---|---|
| Sorgenti canonici | [ModularizzazioneFase5/src](ModularizzazioneFase5/src/) |
| Motori di simulazione | [Runtime Gioco](ModularizzazioneFase5/src/gioco/runtime/) |
| Editor narrativo | [Sorgenti Atlante](ModularizzazioneFase5/src/atlante/) |
| Strumenti di sviluppo | [Tools](ModularizzazioneFase5/tools/) |
| Manifest | [Manifest dei sorgenti](ModularizzazioneFase5/manifest.json) |
| Automazione | [GitHub Actions](.github/workflows/) |
| Documentazione | [Documentazione tecnica](Documentazione/) |
| Evidenze | [Evidenze di collaudo](docs/collaudi/evidenze/) |

### Qualità e collaudi

Lo sviluppo prevede modifiche ai sorgenti, compilazioni candidate, regressioni automatiche, prove di integrazione, collaudi browser, verifiche di integrità SHA-256 e accettazione manuale delle release.

**Versione stabile: RICERCA-03 — 27 novembre 2026.**

| Verifica | Esito documentato |
|---|---|
| Regressione canonica | [39/39 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006813031) |
| Contratti EFG | [28/28 PASS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812866) |
| Controlli DOM L1 iniziali | 3/3 PASS |
| Verifiche mirate | [SUCCESS](https://github.com/Mackfy1/mio-civ-le-prime-lune/actions/runs/46006812993) |
| Accettazione manuale | PASS |

Consulta il [manifest ufficiale](MANIFEST.json), le [evidenze di rilascio](docs/collaudi/evidenze/final-polish-01-f3af186.json) e la [PR di integrazione #99](https://github.com/Mackfy1/mio-civ-le-prime-lune/pull/99).

Le verifiche riguardano i casi documentati e non certificano ogni possibile traiettoria della simulazione o la compatibilità con tutti i salvataggi storici.

### Roadmap

Il progetto è in sviluppo attivo, con particolare attenzione alla coerenza della simulazione, alla manutenibilità e all'esperienza del giocatore.

Le priorità documentate comprendono il miglioramento dell'interfaccia, dei grafici tecnici, delle informazioni sulle infrastrutture, dei bisogni della comunità e della Cronaca.

Consulta la [roadmap ufficiale](Documentazione/ROADMAP.md) e lo [stato del progetto](Documentazione/STATO_PROGETTO.md).

### Contribuire

MioCiv è un progetto indipendente recentemente reso pubblico.

Sono benvenute segnalazioni di problemi, riproduzioni di difetti, osservazioni tecniche e proposte progettuali.

L'integrazione di contributi esterni al codice è temporaneamente sospesa in attesa della definizione di un accordo esplicito di contribuzione.

- [Linee guida per contribuire](CONTRIBUTING.md)
- [Politica di sicurezza](SECURITY.md)
- [Registro delle modifiche](CHANGELOG.md)
- [Crediti](CREDITS.md)

### Licenza

Il codice software originale è distribuito con licenza **GNU General Public License v3.0 only (GPL-3.0-only)**.

I componenti di terzi mantengono le rispettive licenze. Gli asset artistici e narrativi autonomamente tutelabili, i loghi e l'identità visiva seguono il perimetro definito nella documentazione della licenza, senza limitare i diritti GPL sulle opere coperte.

Consulta [LICENSE](LICENSE) e [LICENSE-SCOPE.md](LICENSE-SCOPE.md).
