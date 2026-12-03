# UI-01 P04.2 — GUI-COMPACT-01

Candidata locale, non pubblicata e non certificata. Base GitHub cde9f70a1324b4e5d4b841c21364797684456d4a. HTML precedente FINAL-POLISH-02 verificato byte per byte, SHA-256 e2b2611b7bcf0b320eda8f630fe34360f849cea43a94832e2a83d2a7b77828a5.

## Intervento
- Intestazione comune alle viste gestionali con titolo, Indietro, chiusura in una riga responsiva, contenuto a scorrimento indipendente. I controlli esistenti e l'ID del titolo accessibile sono conservati. Router: cattura/ripristino della superficie di scorrimento effettiva; mappa e finestre non gestionali mantengono il proprio comportamento. Nessun nuovo router.
- Riquadri di navigazione e margini gestionali più compatti. Toolbar Comunità con schede, territorio e data affiancati quando possibile. Rimossi testi introduttivi ridondanti in Comunità/Bisogni e Risorse e attività, senza anticipare il rifacimento P04.5. Le altre schermate beneficiano del contenitore comune; la revisione dei loro contenuti rimane nelle tranche pertinenti.
- Riquadri numerici chiari e gruppi dei bisogni preservati. Bordo degli avvisi arancione. Corretto accordo grammaticale morale; copertura ripari per campo senza compensazione interterritoriale, eccedenze esplicite; zero parziale del riscaldamento non interpretato come assenza globale di necessità. Nessuna variazione ai produttori o alle formule.
- Regola permanente annotata in ISTRUZIONI_IA.md. Riallineati i soli riferimenti alla superficie di scorrimento e la geometria visibile nei test browser P01.4/P03.4; hash aggiornati in TEST-01, senza rimuovere verifiche. Le evidenze storiche restano riferite ai commit precedenti.

## Verifiche effettive
- Build 285 frammenti, strict-release e check PASS. 3832224 byte, SHA-256 `30464ecdd3b71d356c662fa2563712417e413335b02f8a1391a2e0cfc3c78b69`.
- P01.4 router: 10/10; P01.5B overview: 6/6; P04.2 view: 14/14, incluse due verifiche di testo/toolbar e differenziale integrale su tre albe native.
- Sintassi Python dei due test browser modificati: PASS.
- Smoke browser tentato con Chromium di sistema: bloccato all'apertura `ERR_BLOCKED_BY_ADMINISTRATOR`. Layout effettivo, scroll e controlli reali da verificare manualmente. Le regressioni browser aggiornate non sono state eseguite. Cumulativa e L4 non eseguite.
- Nessuna pubblicazione GitHub, nessuna modifica a main. Motori invariati nel diff e nel perimetro del differenziale. Non attestata certificazione P04.2 o P04.
