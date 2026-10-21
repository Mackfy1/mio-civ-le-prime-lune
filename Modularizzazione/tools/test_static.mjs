// Controlli statici riproducibili, senza dipendenze npm.
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

for (const [name, filename] of [
  ["Gioco", "src/gioco/dati/unifiedCatalogData.json"],
  ["Atlante", "src/atlante/dati/unifiedCatalogData.json"],
  ["Atlante storico", "src/atlante/dati/atlasData.json"],
  ["Gioco pilota", "src/gioco/dati/unifiedEventsData.json"],
  ["Atlante pilota", "src/atlante/dati/unifiedV4Data.json"],
]) {
  const d = JSON.parse(fs.readFileSync(path.join(root, filename), "utf8"));
  assert.ok(Array.isArray(d.events), name + ": manca events");
  assert.equal(d.events.length, 0, name + ": presenti eventi predefiniti");
  console.log("PASS catalogo vuoto: " + name);
}

for (const name of ["gioco","atlante"]) {
  const d=JSON.parse(fs.readFileSync(path.join(root,"src",name,"dati/eventLabData.json"),"utf8"));
  assert.ok(Array.isArray(d.drafts) && d.drafts.length===0, name+": laboratorio non vuoto");
  console.log("PASS laboratorio vuoto: "+name);
}

const manifests = ["config/gioco.json", "config/atlante.json"];
for (const filename of manifests) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, filename), "utf8"));
  const file = path.join(root, cfg.output);
  const html = fs.readFileSync(file, "utf8");
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  assert.ok(scripts.length > 0, cfg.name + ": nessuno script");
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=/i, "Script esterno");
  assert.doesNotMatch(html, /<link\b[^>]*\brel\s*=\s*["']?stylesheet\b/i, "CSS esterno");
  assert.doesNotMatch(html, /@import\s*(?:url\s*\()?/i, "Import CSS");
  assert.doesNotMatch(html, /<img\b[^>]*\bsrc\s*=\s*["']https?:\/\//i, "Immagine remota");
  const code = [];
  let nJson = 0;
  for (const [, attrs, body] of scripts) {
    if (/\btype\s*=\s*["']application\/json["']/i.test(attrs)) {
      JSON.parse(body);
      nJson++;
    } else {
      new vm.Script(body, {filename: cfg.name + "-script-" + (code.length + 1) + ".js"});
      code.push(body);
    }
  }
  assert.ok(nJson >= (cfg.name === "gioco" ? 3 : 4), "JSON incorporati mancanti");
  assert.ok(code.length >= (cfg.name === "gioco" ? 1 : 5), "Script applicativi mancanti");
  const application = code.join("\n");
  if (cfg.name === "gioco") {
    for (const engine of [
      "SocialEngine", "FoodDistributionEngine", "StockEngine", "WorkCustom",
      "WorkCohorts", "NutritionCohorts", "ExperienceEngine", "NativeSlots",
      "NativeNarratives", "EventAdapter", "UnifiedCatalogRules44",
      "NativeContracts53", "DemographySex", "FaunaEngine", "WorldGen"
    ]) {
      assert.ok(new RegExp("\\b" + engine + "\\b").test(application),
        "Motore mancante: " + engine);
    }
    assert.ok(application.indexOf("const WorkCustom=") <
              application.indexOf("const WorkCohorts="), "Ordine lavoro/coorti");
    assert.ok(application.indexOf("const NutritionCohorts=") <
              application.indexOf("const FoodDistributionEngine="), "Ordine nutrizione");
  } else {
    for (const term of ["AtlasEditor", "NativeContracts53", "UnifiedCatalogRules44", "NATIVE_SLOT_REGISTRY"]) {
      assert.ok(application.includes(term), "Atlante componente assente: " + term);
    }
  }
  console.log("PASS " + cfg.name + ": parsing " + code.length +
    " script JS e " + nJson + " JSON; niente JS/CSS esterni; motori attesi presenti");
}
