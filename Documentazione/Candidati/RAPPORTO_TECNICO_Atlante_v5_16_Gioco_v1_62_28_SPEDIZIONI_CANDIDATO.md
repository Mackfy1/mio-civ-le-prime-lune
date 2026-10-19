# Mio Civ — Atlante v5.16 / Gioco v1.62.28 — CANDIDATI
19 ottobre 2026. Basi GitHub: Gioco c29069c39e3cb98e5d08b7438c014a59fa817f29; Atlante 8f32358e2939170c79dd78e3f1dc20ae7d6fa992. Documentazione ufficiale e rapporto v5.15 consultati.

Nuovo contratto expedition.evidence, schema 3.3; letture da region.knowledge, spedizioni attive, fino agli ultimi 120 rapporti di expeditionArchive. Metriche knowledge, reports, returns, casualties, injured, advances, recent, active. Solo i sei capitoli di conoscenza non faunistica. Nessuna nuova azione JSON, nessun risultato inventato. I motori startExpedition, resolveExpedition, advanceKnowledgeFromExpedition, fauna, demografia, lavoro e nutrizione restano originali.

Modificati: UnifiedExpeditionContract516, UnifiedCatalogRules44.clean, EventLabRules.preview, UnifiedCatalog44.importable e l'editor Atlante. Compatibilità schema 3.2 preservata, chiave Atlante v516 legge v515. Catalogo base: 16 eventi; demo: 55 con cinque nuove cronache.

Test: 4 script del Gioco, 9 dell'Atlante parsati in V8 (JS e JSON), 8 prove runtime isolate del contratto superate. NON effettuati collaudi browser, importazione e decisione in partita reale, F5, test vecchi salvataggi e regressioni multi-alba. Per rollback fare backup partita/JSON 3.2, tornare alla coppia v5.15/v1.62.27. Non promuovere prima dei test. STATO_PROGETTO.md e MANIFEST.json invariati.

Prossimo blocco suggerito: insediamenti, migrazioni e collegamenti tra regioni.
