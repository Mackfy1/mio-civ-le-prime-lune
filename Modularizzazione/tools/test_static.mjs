// Controlli statici riproducibili, senza dipendenze npm.
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const emptyData=[
 ["Gioco", "src/gioco/dati/unifiedCatalogData.json","events"],
 ["Atlante Studio", "src/atlante/dati/unifiedCatalogData.json","events"],
 ["Atlante storico", "src/atlante/dati/atlasData.json","events"],
 ["Gioco pilota", "src/gioco/dati/unifiedEventsData.json","events"],
 ["Atlante pilota", "src/atlante/dati/unifiedV4Data.json","events"],
 ["Gioco laboratorio", "src/gioco/dati/eventLabData.json","drafts"],
 ["Atlante laboratorio", "src/atlante/dati/eventLabData.json","drafts"]
];
for(const [name,file,key] of emptyData){
 const d=JSON.parse(fs.readFileSync(path.join(root,file),"utf8"));
 assert.ok(Array.isArray(d[key]),name+" non ha "+key);
 assert.equal(d[key].length,0,name+" non parte vuoto");
 console.log("PASS pacchetto eventi vuoto: "+name);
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
  assert.ok(code.length >= (cfg.name === "gioco" ? 1 : 3), "Script applicativi mancanti");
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
    for (const term of ["AtlasCatalogAPI", "NativeContracts53", "UnifiedCatalogRules44", "AtlasUniversalRegistry"]) {
      assert.ok(application.includes(term), "Atlante componente assente: " + term);
    }
  }
  console.log("PASS " + cfg.name + ": parsing " + code.length +
    " script JS e " + nJson + " JSON; niente JS/CSS esterni; motori attesi presenti");
}

const sharedRegistry = [];
for (const app of ["gioco","atlante"]) {
  const cfg=JSON.parse(fs.readFileSync(path.join(root,"config",app+".json"),"utf8"));
  const html=fs.readFileSync(path.join(root,cfg.output),"utf8");
  const matches=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const script=matches.find(([,attrs])=>/\bid=["']universalRegistryData["']/.test(attrs));
  assert.ok(script,app+": manca il registro universale incorporato");
  const data=JSON.parse(script[2]);
  assert.equal(data.schema,"miociv-universal-registry/0.1");
  assert.equal(data.parameters.length,128);
  assert.equal(data.operations.length,32);
  assert.equal(new Set(data.parameters.map(p=>p.id)).size,128);
  assert.equal(new Set(data.operations.map(o=>o.id)).size,32);
  sharedRegistry.push(data);
}
assert.deepEqual(sharedRegistry[0],sharedRegistry[1],"Gioco e Atlante hanno registri universali divergenti");
console.log("PASS condiviso: 128 parametri e 32 operazioni identici in Gioco e Atlante");
